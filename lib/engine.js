/**
 * Minimal MCP stdio client for REA's `rea mcp` server.
 *
 * The plugin owns exactly one long-lived engine process. Tools registered on
 * `ctx.tools` and the sidebar console go through the same serialized queue, so
 * two callers cannot interleave work against REA's single stateful session.
 */
import { spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'
import path from 'node:path'
import { findReaPackage, findNodeRuntime } from './runtime.js'
import { engineEnvironment } from './settings.js'
import { enrichToolSchema } from './catalog.js'
import { ReaError, shortError } from './util.js'

const PROTOCOL_VERSION = '2025-06-18'
const CLIENT_INFO = { name: 'dsh-reverse-engine', version: '0.1.0' }
const MAX_LOG_LINES = 400
const MAX_ACTIVITY = 120

function extractText(content) {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (!block || typeof block !== 'object') continue
    if (block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
    else if (block.type === 'image') parts.push(`[image ${block.mimeType ?? 'unknown'}, ${String(block.data ?? '').length} base64 chars]`)
    else if (block.type === 'resource_link') parts.push(`[resource ${block.name ?? block.uri ?? 'unknown'}] ${block.uri ?? ''}`)
    else if (block.type === 'resource') parts.push(`[embedded resource ${block.resource?.uri ?? 'unknown'}]`)
    else if (block.type === 'audio') parts.push(`[audio ${block.mimeType ?? 'unknown'}]`)
    else parts.push(JSON.stringify(block))
  }
  return parts.join('\n\n')
}

function normalizeResult(result) {
  const content = Array.isArray(result?.content) ? result.content : []
  return {
    isError: result?.isError === true,
    structuredContent: result?.structuredContent ?? null,
    content,
    text: extractText(content),
  }
}

export class ReaEngine extends EventEmitter {
  #settings
  #logger
  #dataDirectory
  #status = 'stopped'
  #child = null
  #buffer = ''
  #nextId = 0
  #pending = new Map()
  #queue = Promise.resolve()
  #tools = []
  #prompts = []
  #stderr = []
  #logs = []
  #activity = []
  #info = null
  #runtime = null
  #startedAt = null
  #lastError = null
  #starting = null
  #stopping = false

  constructor(options) {
    super()
    this.#settings = options.settings
    this.#logger = options.logger ?? {}
    this.#dataDirectory = options.dataDirectory
  }

  /** Replace the settings snapshot used by the next start attempt. */
  setSettings(settings) {
    this.#settings = settings
  }

  get status() {
    return this.#status
  }

  get tools() {
    return this.#tools
  }

  get prompts() {
    return this.#prompts
  }

  get runtime() {
    return this.#runtime
  }

  get activity() {
    return this.#activity
  }

  get logs() {
    return this.#logs
  }

  get stderr() {
    return this.#stderr
  }

  snapshot() {
    return {
      status: this.#status,
      server: this.#info,
      startedAt: this.#startedAt,
      lastError: this.#lastError,
      pid: this.#child?.pid ?? null,
      toolCount: this.#tools.length,
      promptCount: this.#prompts.length,
      runtime: this.#runtime
        ? {
            reaPackagePath: this.#runtime.rea.dir,
            reaScript: this.#runtime.rea.script,
            reaVersion: this.#runtime.rea.version,
            reaSource: this.#runtime.rea.source,
            nodePath: this.#runtime.node.path,
            nodeVersion: this.#runtime.node.version,
            nodeSource: this.#runtime.node.source,
          }
        : null,
    }
  }

  async start() {
    if (this.#status === 'ready') return this.snapshot()
    if (this.#starting) return this.#starting
    this.#starting = this.#doStart().finally(() => {
      this.#starting = null
    })
    return this.#starting
  }

  async #doStart() {
    this.#setStatus('starting')
    this.#lastError = null
    try {
      const [node, rea] = await Promise.all([
        findNodeRuntime(this.#settings),
        findReaPackage(this.#settings, this.#dataDirectory),
      ])
      this.#runtime = { node, rea }
      const env = engineEnvironment(this.#settings)
      env.ELECTRON_RUN_AS_NODE = '1'
      if (!env.REA_MCP_TOOL_CATALOG_PROFILE) env.REA_MCP_TOOL_CATALOG_PROFILE = 'full'
      if (!env.REA_LOG_LEVEL) env.REA_LOG_LEVEL = 'info'

      const child = spawn(node.path, [rea.script, 'mcp'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        env,
        cwd: this.#dataDirectory,
        windowsHide: true,
      })
      this.#child = child
      child.stdout.setEncoding('utf8')
      child.stderr.setEncoding('utf8')
      child.stdout.on('data', chunk => this.#onStdout(chunk))
      child.stderr.on('data', chunk => this.#onStderr(chunk))
      child.once('error', error => this.#onExit(null, `Cannot start the REA engine: ${error.message}`))
      child.once('exit', (code, signal) => this.#onExit(code, signal))

      const init = await this.#request(
        'initialize',
        { protocolVersion: PROTOCOL_VERSION, capabilities: {}, clientInfo: CLIENT_INFO },
        { timeoutMs: this.#settings.startupTimeoutMs, skipReadyCheck: true, method: 'initialize' },
      )
      this.#info = {
        name: init?.serverInfo?.name ?? 'rea',
        version: init?.serverInfo?.version ?? rea.version,
        title: init?.serverInfo?.title ?? null,
        protocolVersion: init?.protocolVersion ?? null,
        instructionsBytes: typeof init?.instructions === 'string' ? Buffer.byteLength(init.instructions, 'utf8') : 0,
        capabilities: init?.capabilities ?? {},
      }
      this.#notify('notifications/initialized')
      await this.refreshCatalog({ timeoutMs: this.#settings.startupTimeoutMs })
      this.#startedAt = new Date().toISOString()
      this.#setStatus('ready')
      this.emit('ready', this.snapshot())
      return this.snapshot()
    } catch (error) {
      this.#lastError = shortError(error)
      this.#setStatus('error')
      await this.#killChild()
      this.emit('error', error)
      throw error instanceof ReaError ? error : new ReaError('engine-start-failed', shortError(error))
    }
  }

  async stop() {
    if (!this.#child) {
      this.#setStatus('stopped')
      return
    }
    this.#stopping = true
    await this.#killChild()
    this.#stopping = false
    this.#setStatus('stopped')
    this.#info = null
    this.#startedAt = null
    this.emit('stopped')
  }

  async restart() {
    await this.stop()
    return this.start()
  }

  async refreshCatalog(options = {}) {
    const tools = await this.#listAll('tools/list', 'tools', options)
    const prompts = await this.#listAll('prompts/list', 'prompts', options).catch(() => [])
    this.#tools = tools
      .filter(tool => tool && typeof tool.name === 'string')
      .map(tool => ({
        name: tool.name,
        title: typeof tool.title === 'string' ? tool.title : null,
        description: typeof tool.description === 'string' ? tool.description : '',
        inputSchema: enrichToolSchema(tool.inputSchema ?? { type: 'object', properties: {} }, tool.name),
        annotations: tool.annotations ?? {},
      }))
    this.#prompts = prompts.map(prompt => ({
      name: prompt.name,
      title: prompt.title ?? null,
      description: prompt.description ?? '',
      arguments: Array.isArray(prompt.arguments) ? prompt.arguments : [],
    }))
    this.emit('catalog', { tools: this.#tools.length, prompts: this.#prompts.length })
    return { tools: this.#tools, prompts: this.#prompts }
  }

  async #listAll(method, key, options) {
    const items = []
    let cursor
    for (let page = 0; page < 100; page += 1) {
      const result = await this.#request(method, cursor ? { cursor } : {}, { timeoutMs: options.timeoutMs ?? 60_000, method })
      const batch = Array.isArray(result?.[key]) ? result[key] : []
      items.push(...batch)
      const next = result?.nextCursor
      if (!next) break
      cursor = next
    }
    return items
  }

  /**
   * Call one REA tool. Calls are serialized because `rea mcp` serves one stateful
   * session with one active target.
   */
  async callTool(name, args = {}, options = {}) {
    if (this.#status !== 'ready') {
      throw new ReaError('engine-not-ready', this.#lastError ? `The REA engine is not ready: ${this.#lastError}` : 'The REA engine is not ready yet.')
    }
    if (typeof name !== 'string' || !name.trim()) throw new ReaError('invalid-tool', 'A tool name is required.')
    const tool = this.#tools.find(item => item.name === name)
    if (!tool) throw new ReaError('unknown-tool', `REA does not advertise a tool named ${name}.`)
    const timeoutMs = options.timeoutMs ?? this.#settings.toolCallTimeoutMs
    const started = Date.now()
    const result = this.#queue.then(() =>
      this.#request('tools/call', { name, arguments: args && typeof args === 'object' ? args : {} }, { timeoutMs, signal: options.signal, method: `tools/call ${name}` }),
    )
    this.#queue = result.then(() => undefined, () => undefined)
    try {
      const value = normalizeResult(await result)
      this.#recordActivity({ tool: name, ok: !value.isError, durationMs: Date.now() - started })
      if (value.isError) {
        throw new ReaError('tool-failed', value.text || `REA tool ${name} reported an error.`, {
          tool: name,
          structuredContent: value.structuredContent,
          content: value.content,
        })
      }
      return { ...value, durationMs: Date.now() - started }
    } catch (error) {
      if (!(error instanceof ReaError) || error.code !== 'tool-failed') {
        this.#recordActivity({ tool: name, ok: false, durationMs: Date.now() - started, error: shortError(error) })
      }
      throw error
    }
  }

  async getPrompt(name, args = {}) {
    if (this.#status !== 'ready') throw new ReaError('engine-not-ready', 'The REA engine is not ready yet.')
    const result = await this.#request('prompts/get', { name, arguments: args }, { timeoutMs: 60_000, method: `prompts/get ${name}` })
    return {
      description: result?.description ?? '',
      messages: Array.isArray(result?.messages) ? result.messages : [],
    }
  }

  #recordActivity(entry) {
    this.#activity.unshift({ at: new Date().toISOString(), ...entry })
    if (this.#activity.length > MAX_ACTIVITY) this.#activity.length = MAX_ACTIVITY
    this.emit('activity', this.#activity[0])
  }

  #setStatus(status) {
    if (this.#status === status) return
    this.#status = status
    this.emit('status', status)
  }

  #onStdout(chunk) {
    this.#buffer += chunk
    let index
    while ((index = this.#buffer.indexOf('\n')) >= 0) {
      const line = this.#buffer.slice(0, index).replace(/\r$/, '')
      this.#buffer = this.#buffer.slice(index + 1)
      if (!line.trim()) continue
      let message
      try {
        message = JSON.parse(line)
      } catch {
        this.#pushStderr(`[stdout] ${line}`)
        continue
      }
      this.#dispatch(message)
    }
    if (this.#buffer.length > 8 * 1024 * 1024) {
      this.#pushStderr('[stdout] discarding an oversized unframed message')
      this.#buffer = ''
    }
  }

  #dispatch(message) {
    if (message && typeof message === 'object' && message.id !== undefined && this.#pending.has(message.id)) {
      const entry = this.#pending.get(message.id)
      this.#pending.delete(message.id)
      clearTimeout(entry.timer)
      entry.signal?.removeEventListener?.('abort', entry.abort)
      if (message.error) {
        const error = new ReaError('engine-rpc-error', typeof message.error.message === 'string' ? message.error.message : 'REA returned a JSON-RPC error.', {
          rpcCode: message.error.code,
          data: message.error.data,
          method: entry.method,
        })
        entry.reject(error)
      } else {
        entry.resolve(message.result)
      }
      return
    }
    if (message?.method === 'notifications/tools/list_changed') {
      this.refreshCatalog({ timeoutMs: 60_000 }).catch(error => this.#pushStderr(`[catalog] refresh failed: ${shortError(error)}`))
      return
    }
    if (message?.method && message.id !== undefined) {
      // Server-initiated request. The console does not implement sampling or
      // elicitation, so answer with an explicit method-not-found error.
      this.#write({ jsonrpc: '2.0', id: message.id, error: { code: -32601, message: `Unsupported server request ${message.method}` } })
    }
  }

  #write(message) {
    if (!this.#child?.stdin?.writable) throw new ReaError('engine-stopped', 'The REA engine is not running.')
    this.#child.stdin.write(`${JSON.stringify(message)}\n`)
  }

  #notify(method, params) {
    try {
      this.#write({ jsonrpc: '2.0', method, ...(params === undefined ? {} : { params }) })
    } catch {
      // A stopped engine has no one to notify.
    }
  }

  #request(method, params, options = {}) {
    if (!this.#child?.stdin?.writable) return Promise.reject(new ReaError('engine-stopped', 'The REA engine is not running.'))
    const id = ++this.#nextId
    const timeoutMs = options.timeoutMs ?? 120_000
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(id)
        reject(new ReaError('engine-timeout', `REA did not answer ${method} within ${Math.round(timeoutMs / 1000)} seconds.`, { method }))
      }, Math.max(1, timeoutMs))
      timer.unref?.()
      const entry = { resolve, reject, timer, method, signal: options.signal }
      if (options.signal) {
        if (options.signal.aborted) {
          clearTimeout(timer)
          reject(new ReaError('aborted', 'The request was cancelled.'))
          return
        }
        entry.abort = () => {
          this.#pending.delete(id)
          clearTimeout(timer)
          this.#notify('notifications/cancelled', { requestId: id, reason: 'cancelled by DeepSeek Harness' })
          reject(new ReaError('aborted', 'The request was cancelled.'))
        }
        options.signal.addEventListener('abort', entry.abort, { once: true })
      }
      this.#pending.set(id, entry)
      try {
        this.#write({ jsonrpc: '2.0', id, method, params })
      } catch (error) {
        this.#pending.delete(id)
        clearTimeout(timer)
        reject(error instanceof ReaError ? error : new ReaError('engine-stopped', shortError(error)))
      }
    })
  }

  #onStderr(chunk) {
    for (const line of chunk.split(/\r?\n/)) {
      if (!line.trim()) continue
      this.#pushStderr(line)
      this.#ingestLog(line)
    }
  }

  #pushStderr(line) {
    this.#stderr.push({ at: new Date().toISOString(), line: line.slice(0, 2000) })
    if (this.#stderr.length > MAX_LOG_LINES) this.#stderr.shift()
  }

  #ingestLog(line) {
    let record
    try {
      record = JSON.parse(line)
    } catch {
      return
    }
    if (!record || typeof record !== 'object') return
    const entry = {
      at: record.time ? new Date(record.time).toISOString() : new Date().toISOString(),
      level: typeof record.level === 'number' ? (record.level >= 50 ? 'error' : record.level >= 40 ? 'warn' : record.level >= 30 ? 'info' : 'debug') : String(record.level ?? 'info'),
      message: typeof record.msg === 'string' ? record.msg.slice(0, 500) : '',
      tool: typeof record.tool === 'string' ? record.tool : null,
      durationMs: typeof record.durationMs === 'number' ? record.durationMs : null,
      status: typeof record.status === 'string' ? record.status : null,
    }
    this.#logs.push(entry)
    if (this.#logs.length > MAX_LOG_LINES) this.#logs.shift()
  }

  #onExit(code, detail) {
    if (!this.#child) return
    const child = this.#child
    this.#child = null
    for (const entry of this.#pending.values()) {
      clearTimeout(entry.timer)
      entry.signal?.removeEventListener?.('abort', entry.abort)
      entry.reject(new ReaError('engine-stopped', 'The REA engine exited before answering.'))
    }
    this.#pending.clear()
    if (this.#stopping) return
    const reason = typeof detail === 'string' ? detail : `The REA engine exited (${detail ?? `code ${code}`}).`
    this.#lastError = reason
    this.#setStatus('error')
    this.emit('crashed', { code, reason, pid: child?.pid ?? null })
  }

  async #killChild() {
    const child = this.#child
    this.#child = null
    if (!child) return
    try {
      child.stdin.end()
    } catch {
      // ignore
    }
    await new Promise(resolve => {
      const timer = setTimeout(() => {
        try {
          child.kill('SIGKILL')
        } catch {
          /* ignore */
        }
        resolve()
      }, 4_000)
      timer.unref?.()
      child.once('exit', () => {
        clearTimeout(timer)
        resolve()
      })
      try {
        child.kill('SIGTERM')
      } catch {
        clearTimeout(timer)
        resolve()
      }
    })
  }
}
