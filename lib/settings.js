/**
 * Persisted plugin settings. The DSH profile patch owns plugin activation, so
 * mutable console settings live in the plugin data directory instead: users
 * change them in the sidebar and they survive plugin upgrades.
 */
import path from 'node:path'
import { clampInteger, readJsonFile, ReaError, resolveUserPath, writeJsonAtomic } from './util.js'

/**
 * Tools registered directly on `ctx.tools` in the default `core` exposure. They
 * cover the first hop of every investigation workflow; `rea_tools` searches the
 * rest of the catalog and `rea_call` runs any tool, so the context cost stays
 * bounded while every REA operation remains reachable.
 */
export const CORE_TOOLS = [
  'binary_session',
  'open_binary',
  'close_binary',
  'inspect_artifact',
  'analyze_javascript_application',
  'analyze_function',
  'inspect_analysis_view',
  'list_procedures',
  'procedure_pseudo_code',
  'search_strings',
  'get_evidence_bundle',
]

export const TOOL_EXPOSURES = ['core', 'families', 'all']

/** Environment names a user may set from the console. Provider paths and REA_* knobs only. */
export const ENV_ALLOWLIST = [
  'REA_ANALYSIS_PROVIDER',
  'REA_MCP_OUTPUT_SCHEMA_PROFILE',
  'REA_MCP_MAX_RESPONSE_BYTES',
  'REA_MCP_TOOL_CATALOG_PROFILE',
  'REA_MCP_TOOL_FAMILIES',
  'REA_GHIDRA_PROJECT_PATH',
  'REA_GHIDRA_CHECKPOINT_DIR',
  'REA_GHIDRA_DECOMPILE_TIMEOUT_SECONDS',
  'REA_KUNA_COMMAND',
  'REA_IDA_MCP_CONFIG',
  'REA_JADX_MCP_JAR',
  'REA_FRIDA_COMMAND',
  'REA_ANDROID_SDK_ROOT',
  'REA_APKTOOL_JAR',
  'REA_JEB_PATH',
  'GHIDRA_INSTALL_DIR',
  'HOPPER_LAUNCHER_PATH',
  'JAVA_HOME',
]

export function defaultSettings(dataDirectory) {
  return {
    version: 1,
    reaPackagePath: '',
    nodePath: '',
    toolExposure: 'core',
    toolFamilies: [],
    toolCallTimeoutMs: 450_000,
    startupTimeoutMs: 120_000,
    connectOnStart: true,
    httpEnabled: false,
    httpHost: '127.0.0.1',
    httpPort: 0,
    env: {},
    dataDirectory,
  }
}

function normalizeEnv(input) {
  const env = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) return env
  for (const [key, value] of Object.entries(input)) {
    if (!ENV_ALLOWLIST.includes(key)) continue
    if (typeof value !== 'string') continue
    const trimmed = value.trim()
    if (!trimmed) continue
    env[key] = trimmed.slice(0, 4096)
  }
  return env
}

export function normalizeSettings(input, dataDirectory) {
  const defaults = defaultSettings(dataDirectory)
  const value = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const families = Array.isArray(value.toolFamilies)
    ? [...new Set(value.toolFamilies.filter(item => typeof item === 'string' && /^[a-z][a-z-]{1,31}$/.test(item)))].slice(0, 32)
    : []
  return {
    version: 1,
    reaPackagePath: typeof value.reaPackagePath === 'string' ? value.reaPackagePath.trim().slice(0, 4096) : '',
    nodePath: typeof value.nodePath === 'string' ? value.nodePath.trim().slice(0, 4096) : '',
    toolExposure: TOOL_EXPOSURES.includes(value.toolExposure) ? value.toolExposure : 'core',
    toolFamilies: families,
    toolCallTimeoutMs: clampInteger(value.toolCallTimeoutMs, 5_000, 3_600_000, defaults.toolCallTimeoutMs),
    startupTimeoutMs: clampInteger(value.startupTimeoutMs, 10_000, 600_000, defaults.startupTimeoutMs),
    connectOnStart: value.connectOnStart !== false,
    httpEnabled: value.httpEnabled === true,
    httpHost: typeof value.httpHost === 'string' && value.httpHost.trim() ? value.httpHost.trim().slice(0, 255) : '127.0.0.1',
    httpPort: clampInteger(value.httpPort, 0, 65_535, 0),
    env: normalizeEnv(value.env),
    dataDirectory,
  }
}

/** The provider/runtime environment the engine child inherits in addition to the process environment. */
export function engineEnvironment(settings) {
  const env = { ...process.env }
  for (const [key, value] of Object.entries(settings.env ?? {})) env[key] = value
  // The engine is a plain Node.js program. When the plugin runs inside Electron,
  // ELECTRON_RUN_AS_NODE must be cleared for a separately resolved Node binary.
  delete env.ELECTRON_RUN_AS_NODE
  return env
}

export class SettingsStore {
  #file
  #dataDirectory
  #logger
  #value

  constructor(dataDirectory, options = {}) {
    this.#dataDirectory = dataDirectory
    this.#file = path.join(dataDirectory, 'settings.json')
    this.#logger = options.logger ?? {}
    this.#value = null
  }

  get file() {
    return this.#file
  }

  async load() {
    const stored = await readJsonFile(this.#file, null)
    this.#value = normalizeSettings(stored, this.#dataDirectory)
    return this.#value
  }

  get current() {
    if (!this.#value) this.#value = normalizeSettings(null, this.#dataDirectory)
    return this.#value
  }

  async save(patch) {
    const candidate = { ...this.current, ...patch }
    // Never let the console move the data directory that stores this file.
    candidate.dataDirectory = this.#dataDirectory
    const next = normalizeSettings(candidate, this.#dataDirectory)
    validatePaths(next)
    await writeJsonAtomic(this.#file, next)
    this.#value = next
    this.#logger.info?.('[dsh-reverse-engine] settings saved')
    return next
  }
}

function validatePaths(settings) {
  for (const key of ['reaPackagePath', 'nodePath']) {
    if (!settings[key]) continue
    const resolved = resolveUserPath(settings[key])
    if (!resolved) throw new ReaError('invalid-path', `${key} is not a valid path.`)
    settings[key] = resolved
  }
}
