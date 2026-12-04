/**
 * Locate the two external pieces the plugin needs at runtime: a Node.js binary
 * REA supports and the `rea-agents` package that exposes `scripts/rea.mjs`.
 *
 * REA 7.x requires Node.js 22.23.4+, 24.22.1+, or 26.12.1+. The Node.js embedded
 * in DSH Desktop does not satisfy that range, so the plugin deliberately prefers
 * a supported system Node.js instead of `process.execPath`.
 */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  compareVersions,
  existsSync,
  isDirectorySync,
  nodeSupport,
  parseVersion,
  ReaError,
  resolveUserPath,
  runCommand,
  shortError,
  which,
} from './util.js'

export const REA_PACKAGE = 'rea-agents'
export const SUPPORTED_REA_MAJOR = 7
export const REA_REQUIREMENT = 'Node.js 22.23.4+, 24.22.1+, or 26.12.1+'

const require = createRequire(import.meta.url)

function unique(values) {
  return [...new Set(values.filter(Boolean))]
}

async function nodeVersion(file) {
  try {
    const result = await runCommand(file, ['--version'], { timeoutMs: 8_000, maxOutputBytes: 16 * 1024 })
    if (result.code !== 0) return null
    return result.stdout.trim().replace(/^v/i, '')
  } catch {
    return null
  }
}

function dshRuntimeNodes() {
  const roots = [
    path.join(process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh'), 'dsh-runtimes'),
  ]
  const found = []
  for (const root of roots) {
    if (!isDirectorySync(root)) continue
    let entries = []
    try {
      entries = fs.readdirSync(root)
    } catch {
      continue
    }
    for (const entry of entries) {
      const base = path.join(root, entry, 'dependencies', 'node')
      found.push(path.join(base, 'bin', process.platform === 'win32' ? 'node.exe' : 'node'))
      found.push(path.join(base, process.platform === 'win32' ? 'node.exe' : 'bin/node'))
    }
  }
  return found
}

function commonNodePaths() {
  if (process.platform === 'win32') {
    const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs')]
    return roots.filter(Boolean).map(root => path.join(root, 'nodejs', 'node.exe'))
  }
  return ['/opt/homebrew/bin/node', '/usr/local/bin/node', '/usr/bin/node']
}

async function npmExecutable() {
  const found = await which(process.platform === 'win32' ? 'npm.cmd' : 'npm')
  if (found) return found
  for (const candidate of process.platform === 'win32'
    ? [path.join(process.env.ProgramFiles ?? 'C:\\Program Files', 'nodejs', 'npm.cmd'), path.join(path.dirname(process.execPath), 'npm.cmd')]
    : [path.join(path.dirname(process.execPath), 'npm'), '/usr/local/bin/npm', '/usr/bin/npm']) {
    if (existsSync(candidate)) return candidate
  }
  return null
}

/**
 * Resolve one supported Node.js runtime.
 * @returns {Promise<{path: string, version: string, source: string, supported: boolean, candidates: Array<object>}>}
 */
export async function findNodeRuntime(settings = {}) {
  const candidates = []
  const add = (file, source) => {
    if (file && existsSync(file)) candidates.push({ path: file, source })
  }
  add(resolveUserPath(settings.nodePath), 'settings')
  add(resolveUserPath(process.env.DSH_REA_NODE), 'DSH_REA_NODE')
  add(resolveUserPath(process.env.REA_NODE_BINARY), 'REA_NODE_BINARY')
  add(await which('node'), 'PATH')
  for (const file of dshRuntimeNodes()) add(file, 'dsh-runtime')
  for (const file of commonNodePaths()) add(file, 'common')
  if (!process.versions.electron) add(process.execPath, 'host')

  const seen = new Set()
  const inspected = []
  for (const candidate of unique(candidates.map(item => `${item.path}\u0000${item.source}`)).map(key => {
    const [file, source] = key.split('\u0000')
    return { path: file, source }
  })) {
    const key = candidate.path.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const version = await nodeVersion(candidate.path)
    const support = nodeSupport(version)
    inspected.push({ ...candidate, version, supported: support.supported, reason: support.supported ? null : support.reason })
    if (support.supported) {
      return { ...candidate, version, supported: true, candidates: inspected }
    }
  }
  const rejected = inspected.map(item => `${item.path} (${item.version ?? 'unreadable'})`).join(', ')
  throw new ReaError(
    'runtime-missing',
    `No supported Node.js runtime found. ${REA_REQUIREMENT} is required${rejected ? `; inspected ${rejected}` : ''}.`,
    { candidates: inspected },
  )
}

function packageRootFromPath(value) {
  const resolved = resolveUserPath(value)
  if (!resolved) return null
  if (isDirectorySync(resolved)) {
    if (existsSync(path.join(resolved, 'package.json'))) return resolved
    if (existsSync(path.join(resolved, 'scripts', 'rea.mjs'))) return path.dirname(resolved)
    return null
  }
  if (/rea\.mjs$/i.test(resolved)) return path.dirname(path.dirname(resolved))
  if (/package\.json$/i.test(resolved)) return path.dirname(resolved)
  return null
}

function inspectPackage(root, source) {
  if (!root) return null
  const script = path.join(root, 'scripts', 'rea.mjs')
  if (!existsSync(script)) return null
  let version = null
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
    if (manifest.name !== REA_PACKAGE) return null
    version = typeof manifest.version === 'string' ? manifest.version : null
  } catch {
    // Some managed Windows volumes hand an unreadable manifest to this
    // process while the engine's own Node can still read it. Accept the
    // directory only when its layout is unambiguous; the engine's
    // `initialize` reply supplies the authoritative version.
    if (path.basename(root) !== REA_PACKAGE) return null
  }
  return { dir: root, script, version, source }
}

async function npmRootGlobal() {
  const npm = await npmExecutable()
  if (!npm) return null
  try {
    const result = await runCommand(npm, ['root', '-g'], { timeoutMs: 20_000, maxOutputBytes: 64 * 1024 })
    if (result.code !== 0) return null
    return result.stdout.split(/\r?\n/).map(line => line.trim()).find(Boolean) ?? null
  } catch {
    return null
  }
}

/**
 * Resolve `rea-agents` without importing its internals. Order: explicit setting,
 * the plugin's own dependency (normal npm install), an auto-installed runtime
 * under the plugin data directory, then a global npm installation.
 */
export async function findReaPackage(settings = {}, dataDirectory) {
  const attempts = []
  const custom = packageRootFromPath(settings.reaPackagePath)
  if (custom) {
    const found = inspectPackage(custom, 'settings')
    if (found) return found
    attempts.push(`settings path ${settings.reaPackagePath} is not a ${REA_PACKAGE} package`)
  }

  // Manual sibling lookups come first so a manifest this process cannot read
  // does not make `require.resolve` fail the whole resolution.
  const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  for (const candidate of [
    path.join(pluginRoot, 'node_modules', REA_PACKAGE),
    path.resolve(pluginRoot, '..', REA_PACKAGE),
    path.resolve(pluginRoot, '..', '..', REA_PACKAGE),
  ]) {
    const found = inspectPackage(candidate, 'dependency')
    if (found) return found
  }

  try {
    const manifestPath = require.resolve(`${REA_PACKAGE}/package.json`)
    const found = inspectPackage(path.dirname(manifestPath), 'dependency')
    if (found) return found
  } catch {
    // Not installed next to the plugin; fall through to the other locations.
  }

  if (dataDirectory) {
    const found = inspectPackage(path.join(dataDirectory, 'runtime', 'node_modules', REA_PACKAGE), 'installed')
    if (found) return found
  }

  const globalRoot = await npmRootGlobal()
  if (globalRoot) {
    const found = inspectPackage(path.join(globalRoot, REA_PACKAGE), 'global')
    if (found) return found
  }

  throw new ReaError(
    'runtime-missing',
    `The ${REA_PACKAGE} package was not found. Install the plugin from npm, or run the console action that installs REA into the plugin data directory.`,
    { attempts },
  )
}

/** Probe both runtime halves without starting the engine. */
export async function inspectRuntime(settings, dataDirectory) {
  const result = { node: null, rea: null, errors: [] }
  try {
    result.node = await findNodeRuntime(settings)
  } catch (error) {
    result.errors.push({ part: 'node', code: error.code ?? 'runtime-missing', message: shortError(error), details: error.details })
  }
  try {
    result.rea = await findReaPackage(settings, dataDirectory)
    if (result.rea && result.rea.version && parseVersion(result.rea.version)?.major !== SUPPORTED_REA_MAJOR) {
      result.errors.push({
        part: 'rea',
        code: 'version-mismatch',
        message: `Found ${REA_PACKAGE} ${result.rea.version}; this plugin is built for ${REA_PACKAGE} ${SUPPORTED_REA_MAJOR}.x.`,
      })
    }
  } catch (error) {
    result.errors.push({ part: 'rea', code: error.code ?? 'runtime-missing', message: shortError(error), details: error.details })
  }
  return result
}

/**
 * Install the pinned engine into `<dataDir>/runtime`. This is the fallback for
 * linked local checkouts, where the profile install does not resolve the
 * plugin's own dependency tree.
 */
export async function installReaPackage(dataDirectory, version, options = {}) {
  const npm = await npmExecutable()
  if (!npm) {
    throw new ReaError('npm-missing', 'npm was not found. Install Node.js with npm, or set a plugin dependency path in Settings.')
  }
  const runtimeDirectory = path.join(dataDirectory, 'runtime')
  await fs.promises.mkdir(runtimeDirectory, { recursive: true })
  const manifest = path.join(runtimeDirectory, 'package.json')
  if (!existsSync(manifest)) {
    await fs.promises.writeFile(manifest, `${JSON.stringify({ name: 'dsh-reverse-engine-runtime', private: true }, null, 2)}\n`, 'utf8')
  }
  options.onLog?.(`Installing ${REA_PACKAGE}@${version} into ${runtimeDirectory}\n`)
  const result = await runCommand(
    npm,
    ['install', `${REA_PACKAGE}@${version}`, '--no-audit', '--no-fund', '--loglevel=error', '--save-exact'],
    {
      cwd: runtimeDirectory,
      timeoutMs: 15 * 60_000,
      signal: options.signal,
      onStdout: options.onLog,
      onStderr: options.onLog,
    },
  )
  if (result.code !== 0) {
    throw new ReaError('install-failed', `npm install ${REA_PACKAGE}@${version} failed with exit code ${result.code}.`, {
      output: (result.stderr || result.stdout).slice(-8000),
    })
  }
  const found = inspectPackage(path.join(runtimeDirectory, 'node_modules', REA_PACKAGE), 'installed')
  if (!found) throw new ReaError('install-failed', 'npm finished but the installed package could not be resolved.')
  return found
}

/** The launcher command other MCP clients should use for the same engine. */
export function mcpCommand(node, rea) {
  return { command: node.path, args: [rea.script, 'mcp'] }
}

/** Whether the found package is older/newer than the pinned release. */
export function versionNotice(reaVersion, pinned = '7.0.0') {
  if (!reaVersion) return null
  const comparison = compareVersions(reaVersion, pinned)
  if (comparison === 0) return null
  return comparison < 0
    ? `Installed ${REA_PACKAGE} ${reaVersion} is older than the pinned ${pinned}; some console operations may be missing.`
    : `Installed ${REA_PACKAGE} ${reaVersion} is newer than the pinned ${pinned}; the catalog is read live, so most operations keep working.`
}
