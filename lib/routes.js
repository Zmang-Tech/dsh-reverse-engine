/**
 * Browser-facing JSON API for the sidebar console.
 *
 * Every route answers one envelope: `{ ok: true, ... }` or
 * `{ ok: false, error: { code, message } }`. The routes never accept a command
 * string or a path that the console does not already know: tool names come from
 * the live REA catalog, client ids from the bundled supported list.
 */
import { clampInteger, errorResponse, json, readJsonBody, ReaError, shortError } from './util.js'
import { familyOf } from './catalog.js'
import { REA_REQUIREMENT } from './runtime.js'

function guarded(handler, logger) {
  return async request => {
    try {
      return await handler(request)
    } catch (error) {
      if (!(error instanceof ReaError)) logger?.warn?.(`[dsh-reverse-engine] route error: ${error?.stack ?? error}`)
      return errorResponse(error)
    }
  }
}

function query(request) {
  return new URL(request.url).searchParams
}

export function createHandlers(service, options = {}) {
  const logger = options.logger

  const state = guarded(async () => json({ ok: true, ...(await service.state()) }), logger)

  const runtime = guarded(async () => {
    const state = await service.state()
    return json({ ok: true, runtime: state.runtime, notices: state.notices, install: state.installSkill, dataDirectory: state.settings.dataDirectory })
  }, logger)

  const engine = guarded(async request => {
    const body = await readJsonBody(request, 8 * 1024)
    const action = String(body.action ?? '').trim()
    if (action === 'start') return json({ ok: true, ...(await service.startEngine().then(snapshot => ({ engine: snapshot }))), ...(await service.state()) })
    if (action === 'stop') {
      await service.stopEngine()
      return json({ ok: true, ...(await service.state()) })
    }
    if (action === 'restart') {
      await service.restartEngine()
      return json({ ok: true, ...(await service.state()) })
    }
    throw new ReaError('unknown-action', `Unknown engine action: ${action || '(empty)'}`)
  }, logger)

  const tools = guarded(async request => {
    const params = query(request)
    const page = service.toolsPage(params.get('query') ?? '', {
      family: params.get('family') ?? undefined,
      limit: clampInteger(params.get('limit'), 1, 500, 500),
      offset: clampInteger(params.get('offset'), 0, 100_000, 0),
    })
    const exposure = service.settings.toolExposure
    return json({ ok: true, ...page, exposure, exposed: service.exposedToolNames() })
  }, logger)

  const tool = guarded(async request => {
    const name = query(request).get('name') ?? ''
    const found = service.tool(name)
    if (!found) throw new ReaError('not-found', `No REA tool named ${name || '(empty)'}.`)
    return json({ ok: true, tool: { ...found, family: familyOf(found.name) } })
  }, logger)

  const call = guarded(async request => {
    const body = await readJsonBody(request, 1024 * 1024)
    const name = String(body.tool ?? '').trim()
    if (!name) throw new ReaError('invalid-tool', 'A tool name is required.')
    const args = body.arguments && typeof body.arguments === 'object' && !Array.isArray(body.arguments) ? body.arguments : {}
    const timeoutMs = clampInteger(body.timeoutMs, 5_000, 3_600_000, service.settings.toolCallTimeoutMs)
    const result = await service.callTool(name, args, { timeoutMs })
    return json({
      ok: true,
      tool: name,
      family: familyOf(name),
      durationMs: result.durationMs,
      structuredContent: result.structuredContent,
      text: result.text,
      content: result.content,
    })
  }, logger)

  const prompts = guarded(async () => json({ ok: true, prompts: service.prompts() }), logger)

  const prompt = guarded(async request => {
    const body = await readJsonBody(request, 256 * 1024)
    const name = String(body.name ?? '').trim()
    if (!name) throw new ReaError('invalid-prompt', 'A workflow name is required.')
    const result = await service.getPrompt(name, body.arguments && typeof body.arguments === 'object' ? body.arguments : {})
    const text = result.messages
      .map(message => {
        if (message?.content?.type === 'text') return String(message.content.text ?? '')
        return JSON.stringify(message?.content ?? message)
      })
      .join('\n\n')
    return json({ ok: true, name, description: result.description, text })
  }, logger)

  const clients = guarded(async request => {
    const refresh = query(request).get('refresh') === '1'
    const list = await service.clients({ refresh })
    return json({ ok: true, ...list })
  }, logger)

  const clientAction = guarded(async request => {
    const body = await readJsonBody(request, 64 * 1024)
    const action = String(body.action ?? '').trim()
    if (action === 'preview') return json({ ok: true, client: body.client, plan: await service.previewClient(body.client) })
    if (action === 'register') return json({ ok: true, client: body.client, result: await service.registerClient(body.client) })
    if (action === 'register-detected') return json({ ok: true, result: await service.registerDetected() })
    throw new ReaError('unknown-action', `Unknown client action: ${action || '(empty)'}`)
  }, logger)

  const providers = guarded(async request => {
    const refresh = query(request).get('refresh') === '1'
    return json({ ok: true, ...(await service.providers({ refresh })) })
  }, logger)

  const doctor = guarded(async request => {
    const refresh = query(request).get('refresh') === '1'
    return json({ ok: true, ...(await service.doctor({ force: refresh })) })
  }, logger)

  const cli = guarded(async request => {
    const refresh = query(request).get('refresh') === '1'
    return json({ ok: true, ...(await service.cliCatalog({ refresh })) })
  }, logger)

  const logs = guarded(async () => {
    const state = await service.state()
    return json({ ok: true, activity: state.activity, logs: state.logs, stderr: service.engine.stderr.slice(-120), engine: state.engine })
  }, logger)

  const settings = guarded(async request => {
    const body = await readJsonBody(request, 256 * 1024)
    const patch = body.settings && typeof body.settings === 'object' ? body.settings : body
    const saved = await service.updateSettings(patch)
    return json({ ok: true, settings: saved, notices: await service.notices() })
  }, logger)

  const install = guarded(async request => {
    if (request.method === 'POST') return json({ ok: true, install: await service.installRuntime() })
    return json({ ok: true, install: service.installSnapshot() })
  }, logger)

  const skill = guarded(async request => {
    const body = await readJsonBody(request, 8 * 1024)
    if (String(body.action ?? 'install') !== 'install') throw new ReaError('unknown-action', 'Only action=install is supported.')
    return json({ ok: true, result: await service.installSkill() })
  }, logger)

  const httpEndpoint = guarded(async request => {
    const body = await readJsonBody(request, 8 * 1024)
    const action = String(body.action ?? 'status').trim()
    return json({ ok: true, endpoint: await service.httpEndpoint(action) })
  }, logger)

  const info = guarded(async () => {
    return json({
      ok: true,
      requirement: REA_REQUIREMENT,
      routes: [
        'GET /api/rea/state',
        'POST /api/rea/engine',
        'GET /api/rea/tools',
        'GET /api/rea/tool',
        'POST /api/rea/call',
        'GET /api/rea/prompts',
        'POST /api/rea/prompt',
        'GET /api/rea/clients',
        'POST /api/rea/clients',
        'GET /api/rea/providers',
        'GET /api/rea/doctor',
        'GET /api/rea/cli',
        'GET /api/rea/logs',
        'POST /api/rea/settings',
        'POST /api/rea/install',
        'POST /api/rea/skill',
        'POST /api/rea/http',
        'GET /api/rea/runtime',
      ],
    })
  }, logger)

  return {
    info,
    state,
    runtime,
    engine,
    tools,
    tool,
    call,
    prompts,
    prompt,
    clients,
    clientAction,
    providers,
    doctor,
    cli,
    logs,
    settings,
    install,
    skill,
    httpEndpoint,
  }
}
