import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { ReaEngine } from '../lib/engine.js'

const mock = pathToFileURL(path.join(import.meta.dirname, 'fixtures', 'mock-rea.mjs')).href

async function fakeReaPackage() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-rea-engine-'))
  const dir = path.join(root, 'rea-agents')
  await mkdir(path.join(dir, 'scripts'), { recursive: true })
  await writeFile(path.join(dir, 'package.json'), JSON.stringify({ name: 'rea-agents', version: '7.0.0' }), 'utf8')
  await writeFile(path.join(dir, 'scripts', 'rea.mjs'), `import ${JSON.stringify(mock)}\n`, 'utf8')
  return { root, dir, data: path.join(root, 'data') }
}

function settingsFor(dir, data, extra = {}) {
  return {
    reaPackagePath: dir,
    nodePath: process.execPath,
    startupTimeoutMs: 15_000,
    toolCallTimeoutMs: 5_000,
    env: {},
    dataDirectory: data,
    ...extra,
  }
}

test('engine initializes, lists tools and prompts, and calls a tool', async () => {
  const { root, dir, data } = await fakeReaPackage()
  await mkdir(data, { recursive: true })
  const engine = new ReaEngine({ settings: settingsFor(dir, data), logger: {}, dataDirectory: data })
  await engine.start()
  assert.equal(engine.status, 'ready')
  assert.equal(engine.tools.length, 4)
  assert.equal(engine.prompts.length, 1)
  assert.equal(engine.snapshot().server.version, '7.0.0-test')

  const result = await engine.callTool('echo', { value: 'hello' })
  assert.deepEqual(result.structuredContent, { value: 'hello' })
  assert.match(result.text, /hello/)

  const session = await engine.callTool('binary_session', {})
  assert.deepEqual(session.structuredContent, { session: 'mock', open: false })

  await engine.stop()
  assert.equal(engine.status, 'stopped')
  await import('node:fs/promises').then(fs => fs.rm(root, { recursive: true, force: true }))
})

test('engine rejects unknown and failing tools with stable codes', async () => {
  const { root, dir, data } = await fakeReaPackage()
  await mkdir(data, { recursive: true })
  const engine = new ReaEngine({ settings: settingsFor(dir, data), logger: {}, dataDirectory: data })
  await engine.start()
  await assert.rejects(engine.callTool('missing_tool', {}), error => error.code === 'unknown-tool')
  await assert.rejects(engine.callTool('fail_tool', {}), error => error.code === 'tool-failed')
  await engine.stop()
  const fs = await import('node:fs/promises')
  await fs.rm(root, { recursive: true, force: true })
})

test('engine enforces a per-call deadline', async () => {
  const { root, dir, data } = await fakeReaPackage()
  await mkdir(data, { recursive: true })
  const engine = new ReaEngine({ settings: settingsFor(dir, data), logger: {}, dataDirectory: data })
  await engine.start()
  await assert.rejects(engine.callTool('slow_tool', {}, { timeoutMs: 120 }), error => error.code === 'engine-timeout')
  // The bridge must remain usable after one deadline.
  const result = await engine.callTool('echo', { value: 'after-timeout' })
  assert.equal(result.structuredContent.value, 'after-timeout')
  await engine.stop()
  const fs = await import('node:fs/promises')
  await fs.rm(root, { recursive: true, force: true })
})

test('engine forwards cancellation and stays usable', async () => {
  const { root, dir, data } = await fakeReaPackage()
  await mkdir(data, { recursive: true })
  const engine = new ReaEngine({ settings: settingsFor(dir, data), logger: {}, dataDirectory: data })
  await engine.start()
  const controller = new AbortController()
  const call = engine.callTool('slow_tool', {}, { signal: controller.signal, timeoutMs: 5_000 })
  setTimeout(() => controller.abort(), 80)
  await assert.rejects(call, error => error.code === 'aborted')
  const result = await engine.callTool('echo', { value: 'after-abort' })
  assert.equal(result.structuredContent.value, 'after-abort')
  await engine.stop()
  const fs = await import('node:fs/promises')
  await fs.rm(root, { recursive: true, force: true })
})

test('getPrompt renders the mock workflow', async () => {
  const { root, dir, data } = await fakeReaPackage()
  await mkdir(data, { recursive: true })
  const engine = new ReaEngine({ settings: settingsFor(dir, data), logger: {}, dataDirectory: data })
  await engine.start()
  const prompt = await engine.getPrompt('investigate_feature', { feature: 'search' })
  assert.match(prompt.messages[0].content.text, /Investigate search/)
  await engine.stop()
  const fs = await import('node:fs/promises')
  await fs.rm(root, { recursive: true, force: true })
})
