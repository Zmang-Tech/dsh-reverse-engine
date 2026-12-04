import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { SettingsStore, CORE_TOOLS, defaultSettings, engineEnvironment, normalizeSettings } from '../lib/settings.js'

test('defaults are usable and bounded', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-rea-settings-'))
  const store = new SettingsStore(dir)
  const loaded = await store.load()
  assert.equal(loaded.toolExposure, 'core')
  assert.equal(loaded.toolCallTimeoutMs, 450000)
  assert.equal(loaded.connectOnStart, true)
  assert.equal(loaded.dataDirectory, dir)
  assert.ok(CORE_TOOLS.includes('binary_session'))
  assert.equal(defaultSettings(dir).toolExposure, 'core')
})

test('normalization clamps values and filters environment entries', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-rea-settings-'))
  const normalized = normalizeSettings({
    toolExposure: 'everything',
    toolCallTimeoutMs: 1,
    startupTimeoutMs: 99_999_999,
    toolFamilies: ['native', 'native', 'NOT VALID', 42],
    env: {
      REA_ANALYSIS_PROVIDER: 'ghidra',
      GHIDRA_INSTALL_DIR: 'C:\\ghidra',
      SECRET_TOKEN: 'nope',
      EMPTY: '   ',
    },
  }, dir)
  assert.equal(normalized.toolExposure, 'core')
  assert.equal(normalized.toolCallTimeoutMs, 5000)
  assert.equal(normalized.startupTimeoutMs, 600000)
  assert.deepEqual(normalized.toolFamilies, ['native'])
  assert.deepEqual(normalized.env, { REA_ANALYSIS_PROVIDER: 'ghidra', GHIDRA_INSTALL_DIR: 'C:\\ghidra' })
})

test('saving writes an atomic JSON file and survives reload', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-rea-settings-'))
  const store = new SettingsStore(dir)
  await store.load()
  const saved = await store.save({ toolExposure: 'families', toolFamilies: ['native', 'artifact'], nodePath: process.execPath })
  assert.equal(saved.toolExposure, 'families')
  assert.deepEqual(saved.toolFamilies, ['native', 'artifact'])
  assert.equal(saved.nodePath, process.execPath)
  const reread = JSON.parse(await readFile(path.join(dir, 'settings.json'), 'utf8'))
  assert.equal(reread.toolExposure, 'families')
  assert.equal(reread.dataDirectory, dir)
})

test('engine environment keeps settings values and drops Electron run-as-node', () => {
  const env = engineEnvironment({ env: { REA_ANALYSIS_PROVIDER: 'ghidra' } })
  assert.equal(env.REA_ANALYSIS_PROVIDER, 'ghidra')
  assert.equal(env.ELECTRON_RUN_AS_NODE, undefined)
})
