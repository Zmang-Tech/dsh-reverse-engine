/**
 * Small shared helpers for the dsh-reverse-engine Host half.
 *
 * The plugin keeps its own state as plain JSON under the DSH home directory and
 * spawns only the external `rea` engine; nothing here imports DSH internals.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

/** A plugin-owned failure with a stable code the page and the tools can branch on. */
export class ReaError extends Error {
  constructor(code, message, details) {
    super(message)
    this.name = 'ReaError'
    this.code = code
    this.details = details
  }
}

/** JSON response with no caching. */
export function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

/** One error envelope for every route: `{ ok: false, error: { code, message } }`. */
export function errorResponse(error) {
  const code = typeof error?.code === 'string' ? error.code : 'failed'
  const message = error instanceof Error ? error.message : String(error)
  let status = 400
  if (code === 'body-too-large') status = 413
  else if (code === 'not-found') status = 404
  else if (code === 'method-not-allowed') status = 405
  else if (code === 'engine-not-ready' || code === 'runtime-missing') status = 409
  else if (code === 'engine-timeout' || code === 'engine-stopped') status = 503
  return json({ ok: false, error: { code, message, details: safeDetails(error?.details) } }, status)
}

function safeDetails(details) {
  if (details === undefined || details === null) return undefined
  try {
    JSON.stringify(details)
    return details
  } catch {
    return String(details)
  }
}

/** Read a JSON request body with an explicit size bound. */
export async function readJsonBody(request, limit = 256 * 1024) {
  const text = await request.text()
  if (text.length > limit) throw new ReaError('body-too-large', 'Request body is too large.')
  if (!text.trim()) return {}
  let value
  try {
    value = JSON.parse(text)
  } catch {
    throw new ReaError('invalid-json', 'Request body must be valid JSON.')
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ReaError('invalid-json', 'Request body must be a JSON object.')
  }
  return value
}

/** Read and parse a JSON file, returning `fallback` for a missing or invalid file. */
export async function readJsonFile(file, fallback = undefined) {
  try {
    return JSON.parse(await fsp.readFile(file, 'utf8'))
  } catch {
    return fallback
  }
}

/** Read a JSON file synchronously, returning `fallback` on any failure. */
export function readJsonFileSync(file, fallback = undefined) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

/** Write JSON atomically (temp file in the same directory, then rename). */
export async function writeJsonAtomic(file, value) {
  await fsp.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`
  await fsp.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  try {
    await fsp.rename(temporary, file)
  } catch (error) {
    // Some Windows workspace volumes report EXDEV for a same-directory rename.
    // Fall back to a replacement copy so settings still persist.
    if (error?.code !== 'EXDEV' && error?.code !== 'EPERM') throw error
    await fsp.copyFile(temporary, file)
    await fsp.unlink(temporary).catch(() => {})
  }
}

/** Coerce to a bounded string. */
export function text(value, max = 4096) {
  const string = typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)
  return string.length > max ? `${string.slice(0, max)}…` : string
}

/** Clamp an integer option. */
export function clampInteger(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(number)))
}

/** First line of an error, for status cells. */
export function shortError(error) {
  return text(error instanceof Error ? error.message : String(error), 400).split('\n')[0]
}

/** Expand a leading `~` and resolve relative paths against `base`. */
export function resolveUserPath(value, base = process.cwd()) {
  if (typeof value !== 'string' || !value.trim()) return null
  let candidate = value.trim()
  if (candidate === '~') candidate = os.homedir()
  else if (candidate.startsWith('~/') || candidate.startsWith('~\\')) candidate = path.join(os.homedir(), candidate.slice(2))
  return path.resolve(base, candidate)
}

export function existsSync(file) {
  try {
    fs.accessSync(file)
    return true
  } catch {
    return false
  }
}

export function isDirectorySync(file) {
  try {
    return fs.statSync(file).isDirectory()
  } catch {
    return false
  }
}

/** Parse a `vX.Y.Z` or `X.Y.Z` version into numeric parts. */
export function parseVersion(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/.exec(String(value ?? '').trim())
  if (!match) return null
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] ?? null }
}

export function compareVersions(left, right) {
  const a = typeof left === 'string' ? parseVersion(left) : left
  const b = typeof right === 'string' ? parseVersion(right) : right
  if (!a || !b) return 0
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1
  }
  return 0
}

/**
 * REA 7.x accepts Node 22.23.4+, 24.22.1+, or 26.12.1+. Keep this in one place:
 * both runtime discovery and the page warning use it.
 */
export function nodeSupport(version) {
  const parsed = parseVersion(version)
  if (!parsed) return { supported: false, reason: `Unknown Node.js version: ${version ?? 'none'}` }
  const { major, minor, patch } = parsed
  const atLeast = (maj, min, pat) => major === maj && (minor > min || (minor === min && patch >= pat))
  if (major === 22) return atLeast(22, 23, 4) ? { supported: true } : { supported: false, reason: 'REA needs Node.js 22.23.4 or newer on the 22.x line.' }
  if (major === 24) return atLeast(24, 22, 1) ? { supported: true } : { supported: false, reason: 'REA needs Node.js 24.22.1 or newer on the 24.x line.' }
  if (major >= 26) return major === 26 && (minor > 12 || (minor === 12 && patch >= 1)) ? { supported: true } : major > 26 ? { supported: true } : { supported: false, reason: 'REA needs Node.js 26.12.1 or newer on the 26.x line.' }
  return { supported: false, reason: `REA does not support Node.js ${version}; use 22.23.4+, 24.22.1+, or 26.12.1+.` }
}

/** Windows .cmd/.bat launchers need cmd.exe; other platforms execute directly. */
export function isWindowsBatch(file) {
  return process.platform === 'win32' && /\.(cmd|bat)$/i.test(file)
}

function quoteWindowsArgument(value) {
  const string = String(value)
  if (string === '') return '""'
  if (!/[\s"&|<>^()]/.test(string)) return string
  return `"${string.replace(/"/g, '\\"')}"`
}

/**
 * Run one child process and capture bounded output. Direct executables are
 * spawned without a shell; `.cmd`/`.bat` launchers go through cmd.exe because
 * Windows cannot execute them directly.
 */
export function runCommand(file, args = [], options = {}) {
  const {
    cwd,
    env,
    timeoutMs = 120_000,
    signal,
    onStdout,
    onStderr,
    maxOutputBytes = 4 * 1024 * 1024,
    input,
  } = options

  const useShell = isWindowsBatch(file)
  const command = useShell ? process.env.ComSpec || 'cmd.exe' : file
  const commandArgs = useShell
    ? ['/d', '/s', '/c', [file, ...args].map(quoteWindowsArgument).join(' ')]
    : args

  return new Promise((resolve, reject) => {
    let child
    try {
      child = spawn(command, commandArgs, {
        cwd,
        env,
        stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch (error) {
      reject(new ReaError('spawn-failed', `Cannot start ${path.basename(file)}: ${error.message}`))
      return
    }

    let stdout = ''
    let stderr = ''
    let stdoutBytes = 0
    let stderrBytes = 0
    let settled = false
    const finish = (error, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (signal) signal.removeEventListener?.('abort', abort)
      if (error) reject(error)
      else resolve(value)
    }
    const kill = () => {
      try {
        child.kill('SIGTERM')
      } catch {
        /* ignore */
      }
    }
    const abort = () => {
      kill()
      finish(new ReaError('aborted', 'The command was cancelled.'))
    }
    const timer = setTimeout(() => {
      kill()
      finish(new ReaError('timeout', `The command timed out after ${Math.round(timeoutMs / 1000)} seconds.`))
    }, Math.max(1, timeoutMs))
    timer.unref?.()

    if (signal) {
      if (signal.aborted) {
        abort()
        return
      }
      signal.addEventListener('abort', abort, { once: true })
    }

    const take = (buffer, chunk) => {
      const remaining = maxOutputBytes - Buffer.byteLength(buffer, 'utf8')
      if (remaining <= 0) return buffer
      const decoded = chunk.toString('utf8')
      return buffer + (Buffer.byteLength(decoded, 'utf8') > remaining ? decoded.slice(0, remaining) : decoded)
    }
    child.stdout?.on('data', chunk => {
      stdout = take(stdout, chunk)
      stdoutBytes += chunk.length
      onStdout?.(chunk.toString('utf8'))
    })
    child.stderr?.on('data', chunk => {
      stderr = take(stderr, chunk)
      stderrBytes += chunk.length
      onStderr?.(chunk.toString('utf8'))
    })
    child.once('error', error => finish(new ReaError('spawn-failed', `Cannot start ${path.basename(file)}: ${error.message}`)))
    child.once('close', (code, signalName) => finish(null, { code: code ?? -1, signal: signalName, stdout, stderr }))
    if (input !== undefined) {
      child.stdin.on('error', () => {})
      child.stdin.end(input)
    }
  })
}

/** Locate an executable without a shell (`where` / `which`). */
export async function which(name) {
  const file = process.platform === 'win32' ? 'where.exe' : 'which'
  try {
    const result = await runCommand(file, [name], { timeoutMs: 10_000, maxOutputBytes: 64 * 1024 })
    if (result.code !== 0) return null
    const first = result.stdout.split(/\r?\n/).map(line => line.trim()).find(Boolean)
    return first || null
  } catch {
    return null
  }
}

/** Quote a path for an npm command line shown to the user. */
export function quoteCommandPath(file) {
  return /\s/.test(file) ? `"${file}"` : file
}
