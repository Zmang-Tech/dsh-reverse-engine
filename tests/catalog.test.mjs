import assert from 'node:assert/strict'
import test from 'node:test'
import { CATALOG_META, exposedToolNames, familiesOf, familyOf, schemaBytes, searchTools } from '../lib/catalog.js'
import { CORE_TOOLS } from '../lib/settings.js'

const tools = [
  { name: 'binary_session', title: 'Session', description: 'Report the current target and provider readiness.', annotations: {} },
  { name: 'open_binary', title: 'Open binary', description: 'Open a native binary for analysis.', annotations: {} },
  { name: 'analyze_function', title: 'Analyze function', description: 'Decompile one native function.', annotations: {} },
  { name: 'analyze_javascript_application', title: 'JavaScript app', description: 'Statically reconstruct an Electron app.', annotations: {} },
  { name: 'inspect_artifact', title: 'Inspect artifact', description: 'Inventory an archive or package.', annotations: {} },
  { name: 'weird_new_tool', title: 'New', description: 'A tool newer than the pinned metadata.', annotations: {} },
]

test('catalog metadata covers the pinned release', () => {
  assert.ok(Object.keys(CATALOG_META.toolFamily).length >= 250)
  const ids = CATALOG_META.families.map(family => family.id)
  for (const id of ['direct', 'enhanced', 'native', 'artifact', 'session']) assert.ok(ids.includes(id))
})

test('family lookup falls back to other', () => {
  assert.equal(familyOf('analyze_function'), 'enhanced')
  assert.equal(familyOf('inspect_artifact'), 'artifact')
  assert.equal(familyOf('weird_new_tool'), 'other')
})

test('familiesOf counts live tools in metadata order', () => {
  const families = familiesOf(tools)
  const session = families.find(family => family.id === 'session')
  assert.equal(session.count, 2)
  assert.equal(families.find(family => family.id === 'other').count, 1)
})

test('search ranks name matches and filters families', () => {
  const page = searchTools(tools, 'binary', { limit: 10 })
  assert.equal(page.tools[0].name, 'binary_session')
  assert.ok(page.total >= 2)
  const sessionOnly = searchTools(tools, '', { family: 'session', limit: 10 })
  assert.deepEqual(sessionOnly.tools.map(tool => tool.name).sort(), ['binary_session', 'open_binary'])
  assert.equal(searchTools(tools, 'no-such-word', {}).total, 0)
})

test('exposure selects core, families, or everything', () => {
  const core = exposedToolNames(tools, { toolExposure: 'core', toolFamilies: [] })
  assert.deepEqual(core, ['binary_session', 'open_binary', 'inspect_artifact', 'analyze_javascript_application', 'analyze_function'])
  const families = exposedToolNames(tools, { toolExposure: 'families', toolFamilies: ['session'] })
  assert.deepEqual(families.sort(), ['binary_session', 'open_binary'])
  const all = exposedToolNames(tools, { toolExposure: 'all', toolFamilies: [] })
  assert.equal(all.length, tools.length)
})

test('schemaBytes counts only the exposed tools', () => {
  const all = schemaBytes(tools, tools.map(tool => tool.name))
  const one = schemaBytes(tools, ['binary_session'])
  assert.ok(all > one)
  assert.ok(one > 0)
})
