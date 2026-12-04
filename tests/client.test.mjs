import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(path.join(import.meta.dirname, '..', 'client.js'), 'utf8')

function loadModule() {
  let loaded = null
  const fakeReact = {
    createElement(type, props, ...children) {
      return { type, props: { ...(props ?? {}), children: children.length <= 1 ? children[0] : children } }
    },
    useState(initial) {
      return [typeof initial === 'function' ? initial() : initial, () => {}]
    },
    useEffect() {},
    useCallback(callback) {
      return callback
    },
    useMemo(factory) {
      return factory()
    },
    useRef(value) {
      return { current: value }
    },
  }
  const context = {
    window: {
      __ModuleLoader__: {
        load(definition) {
          loaded = definition.factory(() => fakeReact)
        },
      },
    },
    console,
    setTimeout,
    clearTimeout,
    fetch: () => Promise.reject(new Error('network disabled in test')),
    navigator: {},
    document: { hidden: true, addEventListener() {}, removeEventListener() {} },
  }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  return loaded
}

function render(node) {
  if (node === null || node === undefined || node === false || node === true) return ''
  if (Array.isArray(node)) return node.map(render).join('')
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  const { type, props } = node
  if (typeof type === 'function') return render(type(props))
  return render(props?.children)
}

const fakeState = {
  engine: { status: 'ready', server: { version: '7.0.0' }, toolCount: 274, promptCount: 6 },
  runtime: {
    requirement: 'Node.js 22.23.4+, 24.22.1+, or 26.12.1+',
    node: { path: 'C:/node/node.exe', version: '26.13.1', source: 'PATH', supported: true },
    rea: { path: 'C:/rea', script: 'C:/rea/scripts/rea.mjs', version: '7.0.0', source: 'dependency', notice: null },
    errors: [],
  },
  settings: {
    toolExposure: 'core',
    toolFamilies: [],
    dataDirectory: 'C:/data',
    toolCallTimeoutMs: 450000,
    startupTimeoutMs: 120000,
    connectOnStart: true,
    httpEnabled: false,
    httpHost: '127.0.0.1',
    httpPort: 0,
    env: { GHIDRA_INSTALL_DIR: 'C:/ghidra' },
    reaPackagePath: '',
    nodePath: '',
  },
  catalog: { tools: 274, prompts: 6, families: [{ id: 'native', count: 45 }], exposed: ['binary_session'], exposedSchemaBytes: 22000 },
  http: { running: false },
  install: { running: false, log: [] },
  clients: { total: 43, registered: 2, detected: 5, skill: { state: 'stale', installed_version: '63', issues: [{ path: 'C:/skills/rea' }] } },
  installSkill: { target: 'C:/skills/rea', installed: true },
  mcp: { command: 'C:/node/node.exe', args: ['C:/rea/scripts/rea.mjs', 'mcp'] },
  notices: [{ level: 'warn', code: 'test', message: 'a warning' }],
  activity: [{ at: new Date().toISOString(), tool: 'binary_session', ok: true, durationMs: 12 }],
  logs: [{ at: new Date().toISOString(), level: 'info', message: 'ready' }],
}

test('client module id, slots, and dictionaries', () => {
  const mod = loadModule()
  assert.ok(mod)
  assert.equal(mod.inject.join(','), 'slots,locale')
  assert.equal(mod.__test.ZH['sidebar.label'], '逆向工程')
  assert.equal(mod.__test.EN['sidebar.label'], 'Reverse engineering')
  const zhKeys = Object.keys(mod.__test.ZH).sort()
  const enKeys = Object.keys(mod.__test.EN).sort()
  assert.deepEqual(zhKeys, enKeys)
  for (const key of zhKeys) {
    assert.ok(mod.__test.ZH[key].length > 0, `empty zh value for ${key}`)
    assert.ok(mod.__test.EN[key].length > 0, `empty en value for ${key}`)
  }
})

test('client registers the sidebar row and main panel', () => {
  const mod = loadModule()
  const registrations = []
  const injections = []
  const ctx = {
    effect(fn) {
      fn()
    },
    locale: {
      register() {
        return () => {}
      },
      bind() {
        return (key, params) => {
          const template = mod.__test.EN[key] ?? key
          if (!params) return template
          return Object.keys(params).reduce((text, name) => text.split(`{${name}}`).join(String(params[name])), template)
        }
      },
    },
    slots: {
      inject(owner, callback) {
        injections.push(owner)
        callback()
      },
      register(definition, component) {
        registrations.push({ definition, component })
        return () => {}
      },
    },
  }
  mod.apply(ctx)
  assert.ok(injections.includes('main'))
  assert.ok(injections.includes('sidebar.panellist'))
  const panel = registrations.find(item => item.definition.name === 'main')
  const sidebar = registrations.find(item => item.definition.name === 'sidebar.panellist')
  assert.equal(panel.definition.key, 'reverse-engine')
  assert.equal(sidebar.definition.id, 'reverse-engine')
  assert.equal(typeof sidebar.definition.label, 'function')
  const tree = render(panel.component({}))
  assert.match(tree, /reverse engineering|逆向工程/i)
})

test('overview renders the returned state', () => {
  const mod = loadModule()
  const tree = render(mod.__test.Overview({
    t: (key, params) => {
      const value = mod.__test.EN[key] ?? key
      if (!params) return value
      return Object.keys(params).reduce((text, name) => text.split(`{${name}}`).join(String(params[name])), value)
    },
    state: fakeState,
    onAction: () => {},
    onRefresh: () => {},
    onInstall: () => {},
    busy: null,
    toast: () => {},
  }))
  assert.match(tree, /274/)
  assert.match(tree, /a warning/)
  assert.match(tree, /26\.13\.1/)
  assert.match(tree, /C:\/rea/)
})

test('provider guide renders OS tabs, steps, and commands', () => {
  const mod = loadModule()
  const guide = {
    official: 'https://example.invalid/engine',
    docs: 'https://example.invalid/docs',
    requirements: { zh: '需要引擎 1.0', en: 'Requires engine 1.0' },
    env: ['ENGINE_HOME'],
    platforms: [
      {
        id: 'windows',
        label: { zh: 'Windows', en: 'Windows' },
        steps: [{ zh: '第一步：安装', en: 'Step one: install' }],
        commands: [{ label: { zh: '安装命令', en: 'Install command' }, shell: 'powershell', text: 'setx ENGINE_HOME "C:\\engine"' }],
        notes: [{ zh: 'Windows 注意事项', en: 'Windows note' }],
      },
      {
        id: 'macos',
        label: { zh: 'macOS', en: 'macOS' },
        steps: [{ zh: 'macOS 步骤', en: 'macOS step' }],
        commands: [{ label: { zh: '命令', en: 'Command' }, shell: 'bash', text: 'export ENGINE_HOME=/opt/engine' }],
      },
      { id: 'linux', label: { zh: 'Linux', en: 'Linux' }, steps: [{ zh: 'Linux 步骤', en: 'Linux step' }], commands: [] },
    ],
    verify: { zh: '运行 doctor', en: 'Run doctor' },
  }
  const t = (key, params) => {
    const template = mod.__test.EN[key] ?? key
    if (!params) return template
    return Object.keys(params).reduce((text, name) => text.split(`{${name}}`).join(String(params[name])), template)
  }
  const windows = render(mod.__test.ProviderGuide({ t, toast: () => {}, guide, platform: 'windows', onPlatform: () => {}, onClose: () => {} }))
  assert.match(windows, /Step one: install/)
  assert.match(windows, /setx ENGINE_HOME/)
  assert.match(windows, /Windows note/)
  assert.match(windows, /ENGINE_HOME/)
  const macos = render(mod.__test.ProviderGuide({ t, toast: () => {}, guide, platform: 'macos', onPlatform: () => {}, onClose: () => {} }))
  assert.match(macos, /macOS step/)
  assert.match(macos, /export ENGINE_HOME/)
})

test('sampleValue follows the schema shape', () => {
  const mod = loadModule()
  const sample = mod.__test.sampleValue({
    type: 'object',
    required: ['path'],
    properties: {
      path: { type: 'string' },
      limit: { type: 'integer' },
      flag: { type: 'boolean' },
      mode: { type: 'string', enum: ['a', 'b'] },
      items: { type: 'array' },
    },
  }, 0)
  assert.equal(sample.path, '')
  assert.equal(sample.limit, 0)
  assert.equal(sample.flag, false)
  assert.equal(sample.mode, 'a')
  assert.equal(Array.isArray(sample.items), true)
  assert.equal(sample.items.length, 0)
})
