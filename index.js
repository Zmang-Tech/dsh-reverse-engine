/**
 * dsh-reverse-engine — Host half.
 *
 * Owns one local REA engine process, registers its tools for the agent, and
 * serves the JSON API used by the sidebar console. The Client half lives in
 * client.js and is loaded by `dsh.client` in package.json.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createHandlers } from './lib/routes.js'
import { ReaService } from './lib/service.js'
import { SettingsStore } from './lib/settings.js'
import { buildNativeTool, buildPromptTool, buildToolDefinitions } from './lib/tools.js'
import { shortError } from './lib/util.js'

export const name = 'reverse-engineer'

/** Host services this plugin needs; everything else is optional. */
export const inject = ['connection', 'tools']

function resolveDataDirectory(ctx) {
  try {
    const homePath = ctx.get('dshHomePath')
    if (typeof homePath === 'function') return homePath('dsh-reverse-engine')
  } catch {
    // fall through to the environment
  }
  const home = process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh')
  return path.join(home, 'dsh-reverse-engine')
}

function makeLogger(ctx) {
  const bind = level => {
    const logger = ctx.logger
    return typeof logger?.[level] === 'function' ? logger[level].bind(logger) : () => {}
  }
  return { info: bind('info'), warn: bind('warn'), error: bind('error'), debug: bind('debug') }
}

function disposeRegistration(registration) {
  if (typeof registration === 'function') return registration
  if (registration && typeof registration.dispose === 'function') return () => registration.dispose()
  return null
}

/** Register all routes; a duplicate path is logged instead of failing activation. */
function registerRoutes(ctx, service, logger) {
  const handlers = createHandlers(service, { logger })
  const get = (path, fetch) => ({ path, methods: ['GET', 'HEAD'], requestBody: 'buffered', fetch })
  const post = (path, fetch) => ({ path, methods: ['POST'], requestBody: 'buffered', fetch })
  const routes = [
    get('/api/rea/info', handlers.info),
    get('/api/rea/state', handlers.state),
    get('/api/rea/runtime', handlers.runtime),
    post('/api/rea/engine', handlers.engine),
    get('/api/rea/tools', handlers.tools),
    get('/api/rea/tool', handlers.tool),
    post('/api/rea/call', handlers.call),
    get('/api/rea/prompts', handlers.prompts),
    post('/api/rea/prompt', handlers.prompt),
    get('/api/rea/clients', handlers.clients),
    post('/api/rea/clients', handlers.clientAction),
    get('/api/rea/providers', handlers.providers),
    get('/api/rea/doctor', handlers.doctor),
    get('/api/rea/cli', handlers.cli),
    get('/api/rea/logs', handlers.logs),
    post('/api/rea/settings', handlers.settings),
    post('/api/rea/install', handlers.install),
    post('/api/rea/skill', handlers.skill),
    post('/api/rea/http', handlers.httpEndpoint),
  ]

  ctx.effect(() => {
    const disposers = []
    for (const route of routes) {
      try {
        const disposer = ctx.connection.fetch.register(route)
        const dispose = disposeRegistration(disposer)
        if (dispose) disposers.push(dispose)
      } catch (error) {
        logger.warn(`[dsh-reverse-engine] cannot register ${route.path}: ${shortError(error)}`)
      }
    }
    logger.info(`[dsh-reverse-engine] ${disposers.length}/${routes.length} routes registered`)
    return () => {
      for (const dispose of disposers) {
        try {
          Promise.resolve(dispose()).catch(() => {})
        } catch {
          // ignore
        }
      }
    }
  }, 'dsh-reverse-engine: fetch routes')
}

function createToolRegistry(ctx, service, logger) {
  let disposers = []
  let nativeNames = []

  const disposeAll = () => {
    const current = disposers
    disposers = []
    for (const dispose of current) {
      try {
        dispose()
      } catch (error) {
        logger.warn(`[dsh-reverse-engine] tool dispose failed: ${shortError(error)}`)
      }
    }
  }

  const register = definition => {
    try {
      const registration = ctx.tools.register(definition)
      const dispose = disposeRegistration(registration)
      if (dispose) disposers.push(dispose)
      return true
    } catch (error) {
      logger.warn(`[dsh-reverse-engine] cannot register tool ${definition.name}: ${shortError(error)}`)
      return false
    }
  }

  const sync = () => {
    disposeAll()
    if (service.engine.tools.length === 0) {
      nativeNames = []
      return
    }
    const names = service.exposedToolNames()
    const settings = service.settings
    const extra = {
      nativeToolNames: names,
      mcpCommand: service.engine.runtime
        ? { command: service.engine.runtime.node.path, args: [service.engine.runtime.rea.script, 'mcp'] }
        : null,
    }
    for (const definition of buildToolDefinitions({ engine: service.engine, settings, extra })) register(definition)
    register(buildPromptTool(service.engine))
    let registered = 0
    for (const toolName of names) {
      const tool = service.tool(toolName)
      if (!tool) continue
      if (register(buildNativeTool({ engine: service.engine, settings, tool }))) registered += 1
    }
    nativeNames = names.filter(name => service.tool(name))
    logger.info(`[dsh-reverse-engine] ${registered + 4} tools registered (${registered} native REA tools)`)
  }

  return {
    sync,
    dispose: disposeAll,
    get nativeNames() {
      return nativeNames
    },
  }
}

/** Add a short routing section only while the engine can actually serve tools. */
function registerPromptSection(ctx, logger) {
  try {
    ctx.inject(['systemPrompt'], scope => {
      scope.effect(() => {
        const section = scope.systemPrompt.section({
          name: 'dsh-reverse-engine',
          order: 8200,
          text:
            'Local reverse engineering is available through the dsh-reverse-engine plugin. '
            + 'Use `rea_tools` to search the complete REA catalog and `rea_call` to run any operation by name; '
            + 'core operations such as `binary_session`, `open_binary`, `inspect_artifact`, and `analyze_function` are also registered directly under their canonical REA names. '
            + 'The `reverse-engineer-anything` skill documents the investigation and Evidence workflow. '
            + 'Targets and results stay on this machine; native providers (Ghidra, IDA, Hopper, Kuna) must be installed and configured by the user, and the sidebar console reports their readiness.',
        })
        return () => {
          try {
            if (typeof section === 'function') section()
            else section?.dispose?.()
          } catch {
            // ignore
          }
        }
      }, 'dsh-reverse-engine: prompt section')
    })
  } catch (error) {
    logger.warn(`[dsh-reverse-engine] prompt section unavailable: ${shortError(error)}`)
  }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export async function apply(ctx) {
  const logger = makeLogger(ctx)
  const dataDirectory = resolveDataDirectory(ctx)
  // The engine child uses this directory as its cwd, so it must exist before a
  // fresh profile starts the plugin.
  fs.mkdirSync(dataDirectory, { recursive: true })
  const store = new SettingsStore(dataDirectory, { logger })
  const service = new ReaService({ logger, store, dataDirectory })
  const registry = createToolRegistry(ctx, service, logger)
  service.onToolsChanged(() => registry.sync())

  await service.init()
  registerRoutes(ctx, service, logger)
  registerPromptSection(ctx, logger)
  registry.sync()

  ctx.effect(() => {
    return () => {
      registry.dispose()
      service.shutdown().catch(error => logger.warn(`[dsh-reverse-engine] shutdown: ${shortError(error)}`))
    }
  }, 'dsh-reverse-engine: lifecycle')

  logger.info(`[dsh-reverse-engine] host ready (engine: ${service.engine.status}, data: ${dataDirectory})`)
}
