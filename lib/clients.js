/**
 * Agent-client integrations. REA already owns per-client registration for 43
 * vendors, including backups and config formats; the console previews the exact
 * plan and then asks REA to apply it, instead of writing those files itself.
 */
import { readJsonFileSync, ReaError, runCommand, shortError } from './util.js'

const DATA = readJsonFileSync(new URL('./rea-clients.json', import.meta.url), { clients: [] })

/** Clients that `rea setup --client <id>` knows, in documentation order. */
export const CLIENTS = Array.isArray(DATA.clients) ? DATA.clients : []

/** DSH itself is wired by this plugin, so its vendor registration is informational. */
export const BUILTIN_CLIENT_ID = 'dsh'

const REGISTERED_STATES = new Set(['registered', 'ok', 'healthy'])
const DETECTED_STATES = new Set(['registered', 'ok', 'healthy', 'missing', 'stale', 'invalid', 'drifted', 'outdated'])

function commandFor(runtime, args) {
  return { file: runtime.node.path, args: [runtime.rea.script, ...args], env: undefined }
}

/**
 * @param {object} options
 * @param {() => Promise<{node: object, rea: object, env: object}>} options.resolveRuntime
 */
export class ClientManager {
  #resolveRuntime
  #logger
  #doctorCache = null
  #doctorAt = 0
  #running = null

  constructor(options) {
    this.#resolveRuntime = options.resolveRuntime
    this.#logger = options.logger ?? {}
  }

  /** Every supported client with its last known registration state. */
  async list(options = {}) {
    const doctor = await this.#doctor({ force: options.refresh === true }).catch(error => ({ error }))
    const states = new Map()
    if (doctor && !doctor.error) {
      for (const registration of doctor.identity?.registrations ?? []) {
        if (registration?.client) states.set(registration.client, registration)
      }
      for (const check of doctor.checks ?? []) {
        if (typeof check?.name !== 'string' || !check.name.startsWith('registration:')) continue
        const client = check.name.slice('registration:'.length)
        if (!states.has(client) && check.ok === true) states.set(client, { client, state: 'registered' })
      }
    }
    return {
      total: CLIENTS.length,
      builtin: BUILTIN_CLIENT_ID,
      detection: doctor?.error ? { ok: false, message: shortError(doctor.error) } : { ok: true, checkedAt: this.#doctorAt ? new Date(this.#doctorAt).toISOString() : null },
      skill: doctor?.error ? null : (doctor.identity?.skill ?? null),
      clients: CLIENTS.map(client => {
        const registration = states.get(client.id)
        const state = registration ? (REGISTERED_STATES.has(registration.state) ? 'registered' : DETECTED_STATES.has(registration.state) ? registration.state : 'unknown') : 'not-detected'
        return {
          id: client.id,
          label: client.label,
          builtin: client.id === BUILTIN_CLIENT_ID,
          state,
          detected: Boolean(registration),
          configPath: registration?.config_path ?? null,
          remediation: registration?.remediation ?? null,
        }
      }),
    }
  }

  /** `rea doctor --json` with a short cache; also used by the provider panel. */
  async #doctor(options = {}) {
    const now = Date.now()
    if (!options.force && this.#doctorCache && now - this.#doctorAt < 120_000) return this.#doctorCache
    const runtime = await this.#resolveRuntime()
    const result = await runCommand(runtime.node.path, [runtime.rea.script, 'doctor', '--json'], {
      env: runtime.env,
      timeoutMs: 180_000,
      maxOutputBytes: 16 * 1024 * 1024,
    })
    let parsed = null
    try {
      parsed = parseJsonOutput(result.stdout)
    } catch {
      parsed = null
    }
    // `rea doctor` exits 1 for an unhealthy audit while still printing the
    // complete JSON report; only a missing report is a failure here.
    if (!parsed || typeof parsed !== 'object' || (!parsed.identity && !Array.isArray(parsed.checks))) {
      throw new ReaError('doctor-failed', `rea doctor exited with code ${result.code} without a JSON report.`, {
        output: (result.stderr || result.stdout).slice(-4000),
      })
    }
    this.#doctorCache = parsed
    this.#doctorAt = now
    return parsed
  }

  /** Full doctor result for the provider panel; the payload is large but complete. */
  async doctor(options = {}) {
    return this.#doctor(options)
  }

  /** Preview `rea setup` for one client without writing anything. */
  async preview(clientId) {
    return this.#setup(['--dry-run', '--json', '--client', assertClient(clientId)], 120_000)
  }

  /** Apply `rea setup` for one client. Callers must have shown the preview first. */
  async register(clientId, options = {}) {
    this.#assertIdle()
    const id = assertClient(clientId)
    this.#running = { client: id, startedAt: Date.now(), action: 'register' }
    try {
      const result = await this.#setup(['--yes', '--json', '--client', id], 300_000, options.signal)
      this.#doctorCache = null
      return result
    } finally {
      this.#running = null
    }
  }

  /** Apply `rea setup --all-detected`: this is what the "register detected" action runs. */
  async registerDetected(options = {}) {
    this.#assertIdle()
    this.#running = { client: null, startedAt: Date.now(), action: 'register-detected' }
    try {
      const result = await this.#setup(['--yes', '--json', '--all-detected'], 600_000, options.signal)
      this.#doctorCache = null
      return result
    } finally {
      this.#running = null
    }
  }

  /** Install or refresh REA's bundled `reverse-engineer-anything` skill. */
  async installSkill(options = {}) {
    this.#assertIdle()
    this.#running = { client: null, startedAt: Date.now(), action: 'skill' }
    try {
      const result = await this.#setup(['--yes', '--json', '--skill'], 300_000, options.signal)
      this.#doctorCache = null
      return result
    } finally {
      this.#running = null
    }
  }

  get running() {
    return this.#running
  }

  #assertIdle() {
    if (this.#running) {
      throw new ReaError('busy', 'Another setup or skill action is still running; wait for it to finish.')
    }
  }

  async #setup(args, timeoutMs, signal) {
    const runtime = await this.#resolveRuntime()
    const result = await runCommand(runtime.node.path, [runtime.rea.script, 'setup', ...args], {
      env: runtime.env,
      timeoutMs,
      signal,
      maxOutputBytes: 8 * 1024 * 1024,
    })
    const stdout = result.stdout.trim()
    const parsed = stdout ? parseJsonOutput(stdout) : null
    if (result.code !== 0) {
      throw new ReaError('setup-failed', `rea setup exited with code ${result.code}.`, {
        output: (result.stderr || stdout).slice(-6000),
        plan: parsed,
      })
    }
    return { ok: true, output: parsed ?? stdout, stderr: result.stderr.trim().slice(-4000) || null }
  }
}

function assertClient(clientId) {
  const id = String(clientId ?? '').trim()
  if (!CLIENTS.some(client => client.id === id)) {
    throw new ReaError('unknown-client', `Unknown agent client: ${id || '(empty)'}.`)
  }
  return id
}

function parseJsonOutput(stdout) {
  const trimmed = stdout.trim()
  try {
    return JSON.parse(trimmed)
  } catch {
    const first = trimmed.indexOf('{')
    const last = trimmed.lastIndexOf('}')
    if (first >= 0 && last > first) {
      try {
        return JSON.parse(trimmed.slice(first, last + 1))
      } catch {
        // fall through
      }
    }
    return { text: trimmed.slice(0, 20_000) }
  }
}
