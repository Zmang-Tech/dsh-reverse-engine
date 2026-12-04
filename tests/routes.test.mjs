import assert from 'node:assert/strict'
import test from 'node:test'
import { createHandlers } from '../lib/routes.js'
import { searchTools } from '../lib/catalog.js'
import { ReaError } from '../lib/util.js'

const tools = [
  { name: 'binary_session', title: 'Session', description: 'Report the mock session.', inputSchema: { type: 'object', properties: {} }, annotations: {} },
  { name: 'echo', title: 'Echo', description: 'Echo arguments.', inputSchema: { type: 'object', properties: {} }, annotations: {} },
]

function fakeService() {
  const state = {
    ok: true,
    engine: { status: 'ready', server: { version: '7.0.0' } },
    runtime: { requirement: 'node', node: null, rea: null, errors: [] },
    settings: { toolExposure: 'core', toolCallTimeoutMs: 450000, dataDirectory: '/tmp/rea' },
    catalog: { tools: tools.length, prompts: 0, families: [], exposed: ['binary_session'], exposedSchemaBytes: 10 },
    http: {},
    install: { running: false, log: [] },
    clients: null,
    installSkill: null,
    mcp: null,
    notices: [],
    activity: [],
    logs: [],
  }
  return {
    settings: state.settings,
    engine: { stderr: [] },
    async state() {
      return state
    },
    toolsPage(query, options) {
      return { ...searchTools(tools, query, options), families: [] }
    },
    tool(name) {
      return tools.find(tool => tool.name === name) ?? null
    },
    exposedToolNames() {
      return ['binary_session']
    },
    prompts() {
      return [{ name: 'investigate_feature' }]
    },
    async getPrompt(name, args) {
      return { description: 'd', messages: [{ content: { type: 'text', text: `run ${name} ${JSON.stringify(args)}` } }] }
    },
    async callTool(name, args) {
      if (name === 'missing') throw new ReaError('engine-not-ready', 'not ready')
      return { structuredContent: { name, args }, text: 'text', content: [], durationMs: 3 }
    },
    async startEngine() {
      return { status: 'ready' }
    },
    async stopEngine() {},
    async restartEngine() {},
    async clients() {
      return { total: 1, clients: [], detection: { ok: true }, skill: null }
    },
    async previewClient(client) {
      return { status: 'planned', client }
    },
    async registerClient(client) {
      return { ok: true, client }
    },
    async registerDetected() {
      return { ok: true }
    },
    async providers() {
      return { ok: true, candidates: [] }
    },
    async doctor() {
      return { ok: true, checks: [], registrations: [] }
    },
    async cliCatalog() {
      return { commands: [], total: 0 }
    },
    async updateSettings(patch) {
      return { ...state.settings, ...patch }
    },
    async notices() {
      return []
    },
    async installRuntime() {
      return { running: true, log: [] }
    },
    installSnapshot() {
      return { running: false, log: [] }
    },
    async installSkill() {
      return { ok: true }
    },
    async httpEndpoint() {
      return { running: false }
    },
    async stateAgain() {
      return state
    },
  }
}

function handlers() {
  return createHandlers(fakeService(), { logger: { warn: () => {} } })
}

function request(path, options = {}) {
  return new Request(`http://localhost${path}`, options)
}

test('state route returns the console snapshot', async () => {
  const response = await handlers().state(request('/api/rea/state'))
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.ok, true)
  assert.equal(body.engine.status, 'ready')
})

test('tools route pages and filters', async () => {
  const response = await handlers().tools(request('/api/rea/tools?query=echo&limit=5'))
  const body = await response.json()
  assert.equal(body.ok, true)
  assert.equal(body.tools[0].name, 'echo')
})

test('tool route rejects an unknown name', async () => {
  const response = await handlers().tool(request('/api/rea/tool?name=nope'))
  assert.equal(response.status, 404)
  const body = await response.json()
  assert.equal(body.error.code, 'not-found')
})

test('call route validates JSON and forwards arguments', async () => {
  const bad = await handlers().call(request('/api/rea/call', { method: 'POST', body: '{oops', headers: { 'content-type': 'application/json' } }))
  assert.equal(bad.status, 400)
  assert.equal((await bad.json()).error.code, 'invalid-json')

  const good = await handlers().call(request('/api/rea/call', {
    method: 'POST',
    body: JSON.stringify({ tool: 'echo', arguments: { value: 'x' } }),
    headers: { 'content-type': 'application/json' },
  }))
  const body = await good.json()
  assert.equal(body.ok, true)
  assert.deepEqual(body.structuredContent, { name: 'echo', args: { value: 'x' } })
})

test('call route surfaces engine errors as HTTP 409', async () => {
  const response = await handlers().call(request('/api/rea/call', {
    method: 'POST',
    body: JSON.stringify({ tool: 'missing' }),
    headers: { 'content-type': 'application/json' },
  }))
  assert.equal(response.status, 409)
  assert.equal((await response.json()).error.code, 'engine-not-ready')
})

test('engine route rejects an unknown action', async () => {
  const response = await handlers().engine(request('/api/rea/engine', {
    method: 'POST',
    body: JSON.stringify({ action: 'explode' }),
    headers: { 'content-type': 'application/json' },
  }))
  assert.equal(response.status, 400)
  assert.equal((await response.json()).error.code, 'unknown-action')
})

test('clients route previews and registers', async () => {
  const preview = await handlers().clientAction(request('/api/rea/clients', {
    method: 'POST',
    body: JSON.stringify({ action: 'preview', client: 'codex' }),
    headers: { 'content-type': 'application/json' },
  }))
  assert.equal((await preview.json()).plan.client, 'codex')
})

test('settings route saves and returns notices', async () => {
  const response = await handlers().settings(request('/api/rea/settings', {
    method: 'POST',
    body: JSON.stringify({ settings: { toolExposure: 'all' } }),
    headers: { 'content-type': 'application/json' },
  }))
  const body = await response.json()
  assert.equal(body.ok, true)
  assert.equal(body.settings.toolExposure, 'all')
})
