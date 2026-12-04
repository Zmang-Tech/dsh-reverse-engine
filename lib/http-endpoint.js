/**
 * Optional HTTP MCP endpoint for agents that cannot spawn a stdio child.
 *
 * This is a second REA process, separate from the stdio engine the plugin owns:
 * REA's `--http` mode replaces stdio for that process and serves one stateful
 * client at a time. The endpoint has no authentication, so the console only
 * exposes it on loopback unless the user explicitly chooses another host.
 */
import { spawn } from 'node:child_process'
import { ReaError, shortError } from './util.js'
import { engineEnvironment } from './settings.js'

export class HttpEndpoint {
  #settings
  #resolveRuntime
  #logger
  #child = null
  #url = null
  #error = null
  #stderr = []
  #starting = null

  constructor(options) {
    this.#settings = options.settings
    this.#resolveRuntime = options.resolveRuntime
    this.#logger = options.logger ?? {}
  }

  setSettings(settings) {
    this.#settings = settings
  }

  snapshot() {
    return {
      running: Boolean(this.#child),
      url: this.#url,
      host: this.#settings.httpHost,
      port: this.#settings.httpPort,
      pid: this.#child?.pid ?? null,
      error: this.#error,
      stderr: this.#stderr.slice(-20),
      warning: !isLoopback(this.#settings.httpHost)
        ? 'This endpoint has no authentication and is bound to a non-loopback address. Use it only on a trusted network.'
        : null,
    }
  }

  async start() {
    if (this.#child) return this.snapshot()
    if (this.#starting) return this.#starting
    this.#starting = this.#doStart().finally(() => {
      this.#starting = null
    })
    return this.#starting
  }

  async #doStart() {
    const runtime = await this.#resolveRuntime()
    const env = engineEnvironment(this.#settings)
    env.ELECTRON_RUN_AS_NODE = '1'
    if (!env.REA_LOG_LEVEL) env.REA_LOG_LEVEL = 'info'
    const args = [runtime.rea.script, 'mcp', '--http', '--host', this.#settings.httpHost, '--port', String(this.#settings.httpPort)]
    const child = spawn(runtime.node.path, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
      cwd: this.#settings.dataDirectory,
      windowsHide: true,
    })
    this.#child = child
    this.#error = null
    this.#url = null
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', chunk => this.#ingest(chunk))
    child.stderr.on('data', chunk => this.#ingest(chunk))
    child.once('error', error => {
      this.#error = `Cannot start the HTTP endpoint: ${error.message}`
      this.#child = null
    })
    child.once('exit', (code, signal) => {
      if (this.#child === child) {
        this.#child = null
        if (!this.#error && !this.#url) this.#error = `The HTTP endpoint exited (${signal ?? `code ${code}`}).`
      }
    })

    const deadline = Date.now() + 30_000
    while (!this.#url && !this.#error && Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 120))
      if (!this.#child) break
    }
    if (!this.#url) {
      await this.stop()
      throw new ReaError('http-start-failed', this.#error ?? 'The HTTP endpoint did not announce a listening URL.', { stderr: this.#stderr.slice(-20) })
    }
    return this.snapshot()
  }

  #ingest(chunk) {
    for (const line of String(chunk).split(/\r?\n/)) {
      if (!line.trim()) continue
      this.#stderr.push(line.slice(0, 1000))
      if (this.#stderr.length > 100) this.#stderr.shift()
      const match = /"msg":"MCP transport listening".*?"url":"([^"]+)"/.exec(line) ?? /"url":"([^"]+)".*?"msg":"MCP transport listening"/.exec(line)
      if (match) this.#url = match[1]
    }
  }

  async stop() {
    const child = this.#child
    this.#child = null
    this.#url = null
    if (!child) return
    await new Promise(resolve => {
      const timer = setTimeout(() => {
        try {
          child.kill('SIGKILL')
        } catch {
          /* ignore */
        }
        resolve()
      }, 3_000)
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
    this.#logger.info?.('[dsh-reverse-engine] HTTP MCP endpoint stopped')
  }

  async restart() {
    await this.stop()
    return this.start()
  }

  async close() {
    await this.stop()
  }
}

function isLoopback(host) {
  const value = String(host ?? '').toLowerCase()
  return value === '127.0.0.1' || value === 'localhost' || value === '::1' || value === '[::1]'
}

export { isLoopback, shortError }
