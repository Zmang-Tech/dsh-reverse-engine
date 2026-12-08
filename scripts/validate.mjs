#!/usr/bin/env node
/**
 * Static package checks used by `npm run check`, prepublish, and CI.
 */
import { readFileSync, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const failures = []
const check = (condition, message) => {
  if (!condition) failures.push(message)
}

const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
check(manifest.name === 'dsh-reverse-engine', 'package name must be dsh-reverse-engine')
check(/^\d+\.\d+\.\d+$/.test(manifest.version), 'version must be semver')
check(manifest.dsh?.bundle?.patch === './cordis.patch.yml', 'dsh.bundle.patch must point at cordis.patch.yml')
check(Array.isArray(manifest.dsh?.client?.inject), 'dsh.client.inject must be an array')
check(manifest.dependencies?.['rea-agents'] === '7.0.0', 'rea-agents must stay pinned to 7.0.0')

for (const file of [
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'icon.svg',
  'README.md',
  'README.zh-CN.md',
  'USAGE.md',
  'PARAMETERS.md',
  'CHANGELOG.md',
  'LICENSE',
  'NOTICE',
  'locale/en.json',
  'locale/zh.json',
  'lib/rea-catalog.json',
  'lib/rea-clients.json',
  'lib/provider-guides.json',
  'lib/param-descriptions.json',
  'docs/ARCHITECTURE.md',
  'docs/CONTRACT.md',
]) {
  check(existsSync(path.join(root, file)), `missing ${file}`)
}

const files = new Set(manifest.files ?? [])
for (const required of ['index.js', 'client.js', 'lib', 'locale/*.json', 'docs', 'icon.svg', 'cordis.patch.yml', 'NOTICE']) {
  check(files.has(required), `package.json files must include ${required}`)
}
check(manifest.exports?.['./client'] === './client.js', 'exports["./client"] must be ./client.js')
check(manifest.exports?.['./icon'] === './icon.svg', 'exports["./icon"] must be ./icon.svg')
check(manifest.exports?.['./locale/*.json'] === './locale/*.json', 'locale export is missing')

for (const locale of ['en', 'zh']) {
  const data = JSON.parse(readFileSync(path.join(root, `locale/${locale}.json`), 'utf8'))
  check(typeof data.meta?.title === 'string' && data.meta.title.length > 1, `locale/${locale}.json needs meta.title`)
  check(typeof data.meta?.description === 'string' && data.meta.description.length > 20, `locale/${locale}.json needs meta.description`)
}

const iconPath = path.join(root, 'icon.svg')
if (existsSync(iconPath)) {
  const size = statSync(iconPath).size
  check(size < 256 * 1024, 'icon.svg must be under 256 KiB')
  const svg = readFileSync(iconPath, 'utf8')
  check(svg.includes('<svg') && svg.includes('viewBox="0 0 36 36"'), 'icon.svg must be a 36x36 SVG')
  check(!/<script|<foreignObject|<image/i.test(svg), 'icon.svg must stay self-contained')
}

const client = readFileSync(path.join(root, 'client.js'), 'utf8')
check(client.includes('window.__ModuleLoader__.load'), 'client.js must use the module loader')
check(client.includes("id: 'dsh-reverse-engine'"), 'client module id must equal the package name')
check(client.includes("'sidebar.panellist'"), 'client must register the sidebar row')
check(client.includes("'main'"), 'client must register the main panel')

const catalog = JSON.parse(readFileSync(path.join(root, 'lib/rea-catalog.json'), 'utf8'))
const toolCount = Object.keys(catalog.toolFamily ?? {}).length
check(toolCount >= 250, `catalog metadata should cover the advertised tools (found ${toolCount})`)
check(Array.isArray(catalog.families) && catalog.families.length >= 15, 'catalog metadata needs families')

const clients = JSON.parse(readFileSync(path.join(root, 'lib/rea-clients.json'), 'utf8'))
check(Array.isArray(clients.clients) && clients.clients.length >= 40, 'client metadata needs the supported client list')

const guides = JSON.parse(readFileSync(path.join(root, 'lib/provider-guides.json'), 'utf8'))
for (const id of ['ghidra', 'ida', 'hopper', 'kuna']) {
  const guide = guides.providers?.[id]
  check(Boolean(guide), `provider guides need ${id}`)
  if (!guide) continue
  check(typeof guide.requirements?.zh === 'string' && typeof guide.requirements?.en === 'string', `${id} needs bilingual requirements`)
  check(/^https:\/\//.test(guide.official ?? ''), `${id} needs an official https link`)
  check(/^https:\/\//.test(guide.docs ?? ''), `${id} needs an REA docs https link`)
  for (const platform of ['windows', 'macos', 'linux']) {
    const entry = (guide.platforms ?? []).find(item => item.id === platform)
    check(Boolean(entry), `${id} needs a ${platform} guide`)
    if (entry) check(Array.isArray(entry.steps) && entry.steps.length > 0, `${id}/${platform} needs steps`)
  }
}

const patch = readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
check(/id:\s*reverse-engineer/.test(patch), 'patch row id must be reverse-engineer')
check(/name:\s*dsh-reverse-engine/.test(patch), 'patch row name must be dsh-reverse-engine')

const usage = readFileSync(path.join(root, 'USAGE.md'), 'utf8')
check(usage.includes('简体中文') && usage.includes('English'), 'USAGE.md needs an English/Chinese switch')
for (const image of [
  'overview.webp',
  'tools.webp',
  'clients.webp',
  'workflows.png',
  'settings-runtime.webp',
  'settings-advanced.png',
  'logs.png',
]) {
  const imagePath = path.join(root, 'docs/images/usage', image)
  check(existsSync(imagePath), `missing usage image ${image}`)
  if (existsSync(imagePath)) check(statSync(imagePath).size > 1000, `usage image ${image} looks empty`)
}
for (const match of usage.matchAll(/\((docs\/images\/usage\/[^)]+)\)/g)) {
  check(existsSync(path.join(root, match[1])), `USAGE.md references a missing image ${match[1]}`)
}

const parameters = JSON.parse(readFileSync(path.join(root, 'lib/param-descriptions.json'), 'utf8'))
check(Object.keys(parameters.tools ?? {}).length >= 150, 'parameter descriptions need per-tool coverage')
check(Object.keys(parameters.global ?? {}).length >= 300, 'parameter descriptions need a global fallback')
const parametersDoc = readFileSync(path.join(root, 'PARAMETERS.md'), 'utf8')
check(parametersDoc.includes('简体中文') && parametersDoc.includes('English'), 'PARAMETERS.md needs an English/Chinese switch')
check((parametersDoc.match(/^#### `/gm) ?? []).length >= 274, 'PARAMETERS.md needs every tool')
check(parametersDoc.includes('Guided workflows') && parametersDoc.includes('引导式工作流'), 'PARAMETERS.md needs the workflow section')
check(/capture_adb_screen[\s\S]{0,600}captured PNG/.test(parametersDoc), 'PARAMETERS.md needs per-tool descriptions')

if (failures.length) {
  console.error(`dsh-reverse-engine validation failed (${failures.length}):`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}
console.log(`dsh-reverse-engine ${manifest.version}: package checks passed (${toolCount} catalog tools, ${clients.clients.length} clients)`)
