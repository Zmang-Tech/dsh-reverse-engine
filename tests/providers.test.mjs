import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const guides = JSON.parse(readFileSync(new URL('../lib/provider-guides.json', import.meta.url), 'utf8'))

test('provider guides cover every native analysis engine and platform', () => {
  assert.equal(guides.version, 1)
  for (const id of ['ghidra', 'ida', 'hopper', 'kuna']) {
    const guide = guides.providers[id]
    assert.ok(guide, `missing guide ${id}`)
    assert.match(guide.official, /^https:\/\//)
    assert.match(guide.docs, /^https:\/\//)
    assert.ok(guide.requirements.zh.length > 10)
    assert.ok(guide.requirements.en.length > 10)
    assert.deepEqual(guide.platforms.map(platform => platform.id), ['windows', 'macos', 'linux'])
    for (const platform of guide.platforms) {
      assert.ok(platform.steps.length > 0, `${id}/${platform.id} has no steps`)
      for (const step of platform.steps) {
        assert.ok(step.zh.length > 5 && step.en.length > 5, `${id}/${platform.id} step is not bilingual`)
      }
    }
  }
})

test('Ghidra guide states the real version and Java requirements', () => {
  const text = JSON.stringify(guides.providers.ghidra)
  assert.match(text, /12\.2/)
  assert.match(text, /JDK 25/)
  assert.match(text, /GHIDRA_INSTALL_DIR/)
  assert.match(text, /JAVA_HOME/)
})

test('Hopper is marked unsupported on Windows and IDA links upstream MCP options', () => {
  const hopperWindows = guides.providers.hopper.platforms.find(platform => platform.id === 'windows')
  assert.equal(hopperWindows.unsupported, true)
  const idaText = JSON.stringify(guides.providers.ida)
  assert.match(idaText, /ida-pro-mcp/)
  assert.match(idaText, /REA_IDA_MCP_CONFIG/)
  assert.match(idaText, /hexrays/)
})

test('Kuna guide uses the executable path setting', () => {
  const text = JSON.stringify(guides.providers.kuna)
  assert.match(text, /REA_KUNA_COMMAND/)
  assert.match(text, /1\.1000/)
})
