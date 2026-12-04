/**
 * Orchestration shared by the JSON routes and the agent tools: one engine, one
 * settings store, one runtime installer, and one HTTP endpoint.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { ClientManager } from './clients.js'
import { familiesOf, familyOf, searchTools, schemaBytes, exposedToolNames } from './catalog.js'
import { ReaEngine } from './engine.js'
import { HttpEndpoint, isLoopback } from './http-endpoint.js'
import { engineEnvironment, normalizeSettings } from './settings.js'
import { findNodeRuntime, findReaPackage, inspectRuntime, installReaPackage, mcpCommand, REA_REQUIREMENT, versionNotice } from './runtime.js'
import { ReaError, readJsonFile, runCommand, shortError, text } from './util.js'
import { readJsonFileSync } from './util.js'

const CLI_CACHE_MS = 5 * 60_000
const CAPABILITY_CACHE_MS = 60_000
const PROVIDER_GUIDES = readJsonFileSync(new URL('./provider-guides.json', import.meta.url), { version: 1, providers: {} })

export class ReaService {
  #logger
  #store
  #dataDirectory
  #engine
  #http
  #clients
  #runtime = null
  #runtimeError = null
  #install = { running: false, log: [], error: null, startedAt: null, finishedAt: null }
  #capabilities = null
  #capabilitiesAt = 0
  #cli = null
  #cliAt = 0
  #clientsSummary = null
  #onToolsChanged = null

  constructor(options) {
    this.#logger = options.logger ?? {}
    this.#store = options.store
    this.#dataDirectory = options.dataDirectory
    this.#engine = new ReaEngine({
      settings: this.settings,
      logger: this.#logger,
      dataDirectory: this.#dataDirectory,
    })
    this.#http = new HttpEndpoint({
      settings: this.settings,
      logger: this.#logger,
      resolveRuntime: () => this.resolveRuntime(),
    })
    this.#clients = new ClientManager({
      logger: this.#logger,
      resolveRuntime: () => this.resolveRuntime(),
    })
    this.#engine.on('catalog', () => this.#onToolsChanged?.())
  }

  get settings() {
    return this.#store.current
  }

  get engine() {
    return this.#engine
  }

  get dataDirectory() {
    return this.#dataDirectory
  }

  onToolsChanged(callback) {
    this.#onToolsChanged = callback
  }

  async init() {
    await this.#store.load()
    this.#engine.setSettings(this.settings)
    this.#http.setSettings(this.settings)
    this.#runtime = await inspectRuntime(this.settings, this.#dataDirectory)
    this.#runtimeError = this.#runtime.errors[0]?.message ?? null
    this.#logger.info?.(`[dsh-reverse-engine] data: ${this.#dataDirectory}`)
    if (this.settings.connectOnStart && !this.#runtime.errors.length) {
      this.startEngine().catch(error => this.#logger.warn?.(`[dsh-reverse-engine] engine start failed: ${shortError(error)}`))
    }
    if (!this.#runtime.errors.length) {
      this.clients().catch(error => this.#logger.warn?.(`[dsh-reverse-engine] client detection failed: ${shortError(error)}`))
    }
  }

  /** Resolve the engine runtime for one-off commands (setup, doctor, capabilities). */
  async resolveRuntime() {
    const current = this.#engine.runtime
    if (current && this.#engine.status === 'ready') {
      return { ...current, env: engineEnvironment(this.settings) }
    }
    const [node, rea] = await Promise.all([
      findNodeRuntime(this.settings),
      findReaPackage(this.settings, this.#dataDirectory),
    ])
    this.#runtime = { node, rea, errors: [] }
    return { node, rea, env: engineEnvironment(this.settings) }
  }

  async startEngine() {
    return this.#engine.start()
  }

  async restartEngine() {
    return this.#engine.restart()
  }

  async stopEngine() {
    await this.#engine.stop()
  }

  async state() {
    const settings = this.settings
    const runtime = this.#runtime ?? { node: null, rea: null, errors: [] }
    const clientsSummary = this.#clientsSummary
    return {
      ok: true,
      engine: this.#engine.snapshot(),
      runtime: {
        requirement: REA_REQUIREMENT,
        node: runtime.node
          ? { path: runtime.node.path, version: runtime.node.version, source: runtime.node.source, supported: true }
          : null,
        rea: runtime.rea
          ? { path: runtime.rea.dir, script: runtime.rea.script, version: runtime.rea.version, source: runtime.rea.source, notice: versionNotice(runtime.rea.version) }
          : null,
        errors: runtime.errors ?? [],
      },
      settings: this.publicSettings(),
      catalog: {
        tools: this.#engine.tools.length,
        prompts: this.#engine.prompts.length,
        families: familiesOf(this.#engine.tools),
        exposed: this.exposedToolNames(),
        exposedSchemaBytes: schemaBytes(this.#engine.tools, this.exposedToolNames()),
      },
      http: this.#http.snapshot(),
      install: this.#installSnapshot(),
      clients: clientsSummary,
      installSkill: runtime.rea
        ? {
            target: path.join(process.env.DSH_AGENTS_HOME?.trim() || path.join(os.homedir(), '.agents'), 'skills', 'reverse-engineer-anything'),
            installed: fs.existsSync(path.join(process.env.DSH_AGENTS_HOME?.trim() || path.join(os.homedir(), '.agents'), 'skills', 'reverse-engineer-anything')),
          }
        : null,
      mcp: runtime.node && runtime.rea ? mcpCommand(runtime.node, runtime.rea) : null,
      notices: await this.notices(runtime),
      activity: this.#engine.activity.slice(0, 20),
      logs: this.#engine.logs.slice(-40),
    }
  }

  /** Settings safe to return to the browser: never include inherited process state. */
  publicSettings() {
    const settings = this.settings
    return {
      reaPackagePath: settings.reaPackagePath,
      nodePath: settings.nodePath,
      toolExposure: settings.toolExposure,
      toolFamilies: settings.toolFamilies,
      toolCallTimeoutMs: settings.toolCallTimeoutMs,
      startupTimeoutMs: settings.startupTimeoutMs,
      connectOnStart: settings.connectOnStart,
      httpEnabled: settings.httpEnabled,
      httpHost: settings.httpHost,
      httpPort: settings.httpPort,
      env: settings.env,
      dataDirectory: settings.dataDirectory,
    }
  }

  async notices(runtimeOverride) {
    const runtime = runtimeOverride ?? this.#runtime ?? { errors: [] }
    const notices = []
    if (this.#runtimeError) notices.push({ level: 'error', code: 'runtime-missing', message: this.#runtimeError })
    for (const error of runtime.errors ?? []) {
      if (error.part === 'rea' && error.code === 'version-mismatch') notices.push({ level: 'warn', code: error.code, message: error.message })
    }
    if (this.#engine.status === 'error' && this.#engine.snapshot().lastError) {
      notices.push({ level: 'error', code: 'engine-error', message: this.#engine.snapshot().lastError })
    }
    if (!isLoopback(this.settings.httpHost) && this.#http.snapshot().running) {
      notices.push({ level: 'warn', code: 'http-public', message: 'The HTTP MCP endpoint is bound to a non-loopback address and has no authentication.' })
    }
    const patch = path.join(process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh'), 'cordis.patch.yml')
    try {
      const content = fs.readFileSync(patch, 'utf8')
      if (/id:\s*rea-mcp/.test(content) || /serverName:\s*rea\b/.test(content)) {
        notices.push({
          level: 'warn',
          code: 'dsh-home-registration',
          message: 'The DSH home patch already registers a "rea" MCP client (rea-mcp). This plugin also registers REA tools, so REA may appear twice; remove one registration to avoid two engine processes.',
        })
      }
    } catch {
      // No home patch is normal.
    }
    return notices
  }

  exposedToolNames() {
    return exposedToolNames(this.#engine.tools, this.settings)
  }

  toolsPage(query = '', options = {}) {
    const page = searchTools(this.#engine.tools, query, options)
    return {
      ...page,
      families: familiesOf(this.#engine.tools),
    }
  }

  tool(name) {
    return this.#engine.tools.find(tool => tool.name === name) ?? null
  }

  families() {
    return familiesOf(this.#engine.tools)
  }

  async callTool(name, args, options = {}) {
    return this.#engine.callTool(name, args, options)
  }

  async getPrompt(name, args) {
    return this.#engine.getPrompt(name, args)
  }

  prompts() {
    return this.#engine.prompts
  }

  async updateSettings(patch) {
    const previous = this.settings
    const next = await this.#store.save(patch)
    this.#engine.setSettings(next)
    this.#http.setSettings(next)
    const runtimeKeys = ['reaPackagePath', 'nodePath', 'env', 'startupTimeoutMs']
    const runtimeChanged = runtimeKeys.some(key => JSON.stringify(previous[key]) !== JSON.stringify(next[key]))
    const exposureChanged = previous.toolExposure !== next.toolExposure || JSON.stringify(previous.toolFamilies) !== JSON.stringify(next.toolFamilies)
    const httpChanged = previous.httpEnabled !== next.httpEnabled || previous.httpHost !== next.httpHost || previous.httpPort !== next.httpPort || previous.connectOnStart !== next.connectOnStart

    if (runtimeChanged) {
      this.#runtime = await inspectRuntime(next, this.#dataDirectory)
      this.#runtimeError = this.#runtime.errors[0]?.message ?? null
      try {
        await this.#engine.stop()
        await this.#engine.start()
      } catch (error) {
        this.#logger.warn?.(`[dsh-reverse-engine] engine restart failed: ${shortError(error)}`)
      }
    }
    if (exposureChanged) this.#onToolsChanged?.()
    if (httpChanged) {
      if (next.httpEnabled) {
        this.#http.restart().catch(error => this.#logger.warn?.(`[dsh-reverse-engine] HTTP endpoint restart failed: ${shortError(error)}`))
      } else {
        this.#http.stop().catch(() => {})
      }
    }
    return this.publicSettings()
  }

  async installRuntime() {
    if (this.#install.running) throw new ReaError('busy', 'The REA runtime is already being installed.')
    const pinned = '7.0.0'
    this.#install = { running: true, log: [], error: null, startedAt: new Date().toISOString(), finishedAt: null }
    const push = chunk => {
      for (const line of String(chunk).split(/\r?\n/)) {
        if (!line.trim()) continue
        this.#install.log.push(line.slice(0, 500))
        if (this.#install.log.length > 200) this.#install.log.shift()
      }
    }
    this.#installRuntimeAsync(pinned, push).catch(() => {})
    return this.#installSnapshot()
  }

  async #installRuntimeAsync(version, push) {
    try {
      const found = await installReaPackage(this.#dataDirectory, version, { onLog: push })
      this.#install.log.push(`Installed ${found.dir} (${found.version}).`)
      this.#install.running = false
      this.#install.finishedAt = new Date().toISOString()
      this.#runtime = await inspectRuntime(this.settings, this.#dataDirectory)
      this.#runtimeError = this.#runtime.errors[0]?.message ?? null
      await this.#engine.restart().catch(() => {})
    } catch (error) {
      this.#install.running = false
      this.#install.error = shortError(error)
      this.#install.finishedAt = new Date().toISOString()
      this.#install.log.push(`FAILED: ${shortError(error)}`)
      this.#logger.warn?.(`[dsh-reverse-engine] runtime install failed: ${shortError(error)}`)
    }
  }

  #installSnapshot() {
    return { ...this.#install, log: this.#install.log.slice(-80) }
  }

  async installSkill(options = {}) {
    return this.#clients.installSkill(options)
  }

  async clients(options = {}) {
    const list = await this.#clients.list(options)
    this.#clientsSummary = {
      total: list.total,
      registered: list.clients.filter(client => client.state === 'registered').length,
      detected: list.clients.filter(client => client.detected).length,
      skill: list.skill,
      error: list.detection.ok ? null : list.detection.message,
      checkedAt: list.detection.checkedAt,
    }
    return list
  }

  async doctor(options = {}) {
    const doctor = await this.#clients.doctor(options)
    const registrations = doctor.identity?.registrations ?? []
    return {
      ok: doctor.healthy === true,
      healthy: doctor.healthy === true,
      environmentHealthy: doctor.environment_healthy === true,
      checks: (doctor.checks ?? []).map(check => ({
        name: check.name,
        ok: check.ok === true,
        classification: check.classification ?? null,
        detail: check.detail ?? null,
        remediation: check.remediation ?? null,
      })),
      skill: doctor.identity?.skill ?? null,
      registrations,
      catalog: doctor.identity?.catalog ?? null,
      server: doctor.identity?.live_server ?? null,
    }
  }

  async previewClient(clientId) {
    return this.#clients.preview(clientId)
  }

  async registerClient(clientId, options = {}) {
    const result = await this.#clients.register(clientId, options)
    await this.#refreshAfterSetup()
    return result
  }

  async registerDetected(options = {}) {
    const result = await this.#clients.registerDetected(options)
    await this.#refreshAfterSetup()
    return result
  }

  async #refreshAfterSetup() {
    this.#runtime = await inspectRuntime(this.settings, this.#dataDirectory)
  }

  async providers(options = {}) {
    const now = Date.now()
    if (!options.refresh && this.#capabilities && now - this.#capabilitiesAt < CAPABILITY_CACHE_MS) {
      return { ...this.#capabilities, cached: true }
    }
    const runtime = await this.resolveRuntime()
    const result = await runCommand(runtime.node.path, [runtime.rea.script, 'capabilities', '--json'], {
      env: runtime.env,
      timeoutMs: 180_000,
      maxOutputBytes: 24 * 1024 * 1024,
    })
    if (result.code !== 0) {
      throw new ReaError('capabilities-failed', `rea capabilities exited with code ${result.code}.`, { output: (result.stderr || result.stdout).slice(-4000) })
    }
    const parsed = JSON.parse(result.stdout.replace(/^\uFEFF/, '').trim())
    const summary = {
      ok: true,
      selected: parsed.analysis_provider_binding?.provider_id ?? parsed.analysis_provider_binding ?? null,
      candidates: (parsed.analysis_provider_candidates ?? []).map(candidate => ({
        id: candidate.provider?.id ?? null,
        name: candidate.provider?.name ?? null,
        version: candidate.provider?.version ?? null,
        status: candidate.availability?.status ?? null,
        code: candidate.availability?.code ?? null,
        reason: candidate.availability?.reason ?? null,
        remediation: candidate.availability?.remediation ?? null,
        selected: candidate.selected === true,
      })),
      providers: (parsed.capabilities ?? []).map(provider => ({
        id: provider.provider?.id ?? null,
        name: provider.provider?.name ?? null,
        version: provider.provider?.version ?? null,
        availableGroups: (provider.groups ?? []).filter(group => group.available === true).length,
        totalGroups: (provider.groups ?? []).length,
      })),
      investigation: parsed.investigation ?? null,
      server: parsed.server_identity ?? null,
      guides: PROVIDER_GUIDES.providers ?? {},
      guidesUpdatedAt: PROVIDER_GUIDES.updatedAt ?? null,
      cached: false,
      checkedAt: new Date().toISOString(),
    }
    this.#capabilities = summary
    this.#capabilitiesAt = now
    return summary
  }

  async cliCatalog(options = {}) {
    const now = Date.now()
    if (!options.refresh && this.#cli && now - this.#cliAt < CLI_CACHE_MS) return { ...this.#cli, cached: true }
    const runtime = await this.resolveRuntime()
    const result = await runCommand(runtime.node.path, [runtime.rea.script, '--llms'], {
      env: runtime.env,
      timeoutMs: 60_000,
      maxOutputBytes: 8 * 1024 * 1024,
    })
    if (result.code !== 0) throw new ReaError('cli-failed', `rea --llms exited with code ${result.code}.`)
    const commands = []
    for (const line of result.stdout.split(/\r?\n/)) {
      const match = /^\|\s*`rea\s+([^`]+)`\s*\|\s*(.*?)\s*\|$/.exec(line)
      if (!match) continue
      const usage = match[1].trim()
      const name = usage.split(/\s+/)[0]
      if (!name) continue
      commands.push({ name, usage: `rea ${usage}`, description: match[2] })
    }
    this.#cli = { commands, total: commands.length, checkedAt: new Date().toISOString() }
    this.#cliAt = now
    return this.#cli
  }

  async httpEndpoint(action) {
    if (action === 'start') {
      if (!this.settings.httpEnabled) await this.#store.save({ httpEnabled: true })
      return this.#http.start()
    }
    if (action === 'stop') return this.#http.stop().then(() => this.#http.snapshot())
    if (action === 'restart') return this.#http.restart()
    const snapshot = this.#http.snapshot()
    if (this.settings.httpEnabled && !snapshot.running) {
      this.#http.start().catch(error => this.#logger.warn?.(`[dsh-reverse-engine] HTTP endpoint start failed: ${shortError(error)}`))
    }
    return snapshot
  }

  async shutdown() {
    await this.#http.close().catch(() => {})
    await this.#engine.stop().catch(() => {})
  }

  installSnapshot() {
    return this.#installSnapshot()
  }
}

export { normalizeSettings, familyOf, text, readJsonFile }
