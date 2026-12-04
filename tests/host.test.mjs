import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'

const mock = pathToFileURL(path.join(import.meta.dirname, 'fixtures', 'mock-rea.mjs')).href

async function fakeReaPackage(root) {
  const dir = path.join(root, 'rea-agents')
  await mkdir(path.join(dir, 'scripts'), { recursive: true })
  await writeFile(path.join(dir, 'package.json'), JSON.stringify({ name: 'rea-agents', version: '7.0.0' }), 'utf8')
  await writeFile(path.join(dir, 'scripts', 'rea.mjs'), `import ${JSON.stringify(mock)}\n`, 'utf8')
  return dir
}

function waitFor(check, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const value = await check()
        if (value) return resolve(value)
      } catch {
        // keep waiting
      }
      if (Date.now() > deadline) return reject(new Error('condition timed out'))
      setTimeout(tick, 50)
    }
    tick()
  })
}

test('Host entry registers routes, tools, and the prompt section', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-rea-host-'))
  const home = path.join(root, 'home')
  await mkdir(home, { recursive: true })
  const data = path.join(home, 'dsh-reverse-engine')
  await mkdir(data, { recursive: true })
  const reaDir = await fakeReaPackage(root)
  await writeFile(path.join(data, 'settings.json'), JSON.stringify({
    version: 1,
    reaPackagePath: reaDir,
    nodePath: process.execPath,
    toolExposure: 'core',
    toolCallTimeoutMs: 10_000,
    startupTimeoutMs: 10_000,
    connectOnStart: true,
    httpEnabled: false,
    env: {},
  }), 'utf8')

  const routes = []
  const tools = []
  const sections = []
  const disposers = []
  const logs = []
  const ctx = {
    logger: {
      info: message => logs.push(String(message)),
      warn: message => logs.push(String(message)),
      error: message => logs.push(String(message)),
      debug: () => {},
    },
    get(name) {
      if (name === 'dshHomePath') return segment => path.join(home, segment)
      return undefined
    },
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
      return () => {}
    },
    inject(deps, callback) {
      assert.ok(deps.includes('systemPrompt'))
      callback({
        effect(fn) {
          const dispose = fn()
          if (typeof dispose === 'function') disposers.push(dispose)
        },
        systemPrompt: {
          section(section) {
            sections.push(section)
            return () => {}
          },
        },
      })
    },
    connection: {
      fetch: {
        register(route) {
          routes.push(route)
          return () => {}
        },
      },
    },
    tools: {
      register(definition) {
        assert.ok(!tools.some(tool => tool.name === definition.name), `duplicate tool ${definition.name}`)
        tools.push(definition)
        return () => {}
      },
    },
  }

  const { apply } = await import('../index.js')
  await apply(ctx)

  assert.ok(routes.length >= 15, `expected routes, found ${routes.length}`)
  assert.ok(routes.some(route => route.path === '/api/rea/state'))
  assert.ok(routes.some(route => route.path === '/api/rea/call'))
  assert.ok(sections.some(section => section.name === 'dsh-reverse-engine'))

  const stateRoute = routes.find(route => route.path === '/api/rea/state')
  const state = await waitFor(async () => {
    const response = await stateRoute.fetch(new Request('http://localhost/api/rea/state'))
    const body = await response.json()
    return body.engine?.status === 'ready' ? body : null
  })
  assert.equal(state.ok, true)
  assert.equal(state.catalog.tools, 4)
  assert.ok(state.runtime.node.version.startsWith('2'))

  assert.ok(tools.some(tool => tool.name === 'rea_status'))
  assert.ok(tools.some(tool => tool.name === 'rea_tools'))
  assert.ok(tools.some(tool => tool.name === 'rea_call'))
  assert.ok(tools.some(tool => tool.name === 'rea_workflow'))
  assert.ok(tools.some(tool => tool.name === 'binary_session'))
  const statusTool = tools.find(tool => tool.name === 'rea_status')
  const statusValue = await statusTool.execute({}, {})
  assert.equal(statusValue.ok, true)
  assert.equal(statusValue.engine.status, 'ready')

  const callRoute = routes.find(route => route.path === '/api/rea/call')
  const callResponse = await callRoute.fetch(new Request('http://localhost/api/rea/call', {
    method: 'POST',
    body: JSON.stringify({ tool: 'echo', arguments: { value: 'host-test' } }),
    headers: { 'content-type': 'application/json' },
  }))
  const callBody = await callResponse.json()
  assert.equal(callBody.ok, true)
  assert.deepEqual(callBody.structuredContent, { value: 'host-test' })

  const settingsRoute = routes.find(route => route.path === '/api/rea/settings')
  const settingsResponse = await settingsRoute.fetch(new Request('http://localhost/api/rea/settings', {
    method: 'POST',
    body: JSON.stringify({ settings: { toolExposure: 'all' } }),
    headers: { 'content-type': 'application/json' },
  }))
  assert.equal((await settingsResponse.json()).settings.toolExposure, 'all')
  await waitFor(async () => tools.filter(tool => tool.name === 'echo').length === 1 && tools.length >= 8)
  assert.ok(tools.some(tool => tool.name === 'echo'))

  for (const dispose of disposers.reverse()) {
    try {
      await dispose()
    } catch {
      // best effort
    }
  }
  assert.ok(logs.some(line => line.includes('routes registered')))
  assert.ok(logs.some(line => line.includes('tools registered')))
  await rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => {})
})
