#!/usr/bin/env node
/**
 * Generate PARAMETERS.md from a live REA catalog snapshot.
 *
 * Usage: node scripts/generate-parameters.mjs [catalog.json]
 * The catalog is the JSON written by the catalog probe in the development
 * notes (tools/list + prompts/list). The generated file is checked in.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const catalogPath = process.argv[2] ?? 'D:/DeepSeek_Plugins/scratch-rea/catalog.json'
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
const familyMeta = JSON.parse(readFileSync(path.join(root, 'lib/rea-catalog.json'), 'utf8'))
const PARAM_DESC = JSON.parse(readFileSync(path.join(root, 'lib/param-descriptions.json'), 'utf8'))
for (const tool of catalog.tools) tool.family = familyMeta.toolFamily?.[tool.name] ?? 'other'

const FAMILY_ZH = {
  direct: '直接命令',
  enhanced: '增强工作流',
  native: '原生二进制',
  artifact: '制品与包',
  managed: '.NET / 托管',
  firmware: '固件',
  uefi: 'UEFI',
  android: 'Android',
  pcap: '抓包',
  flutter: 'Flutter',
  frida: 'Frida 插桩',
  apktool: 'APK 工具',
  jeb: 'JEB',
  adb: 'ADB',
  browser: '浏览器',
  electron: 'Electron',
  'javascript-runtime': 'JavaScript 运行时',
  application: '应用工作流',
  session: '会话与证据',
  other: '其他',
}

const WORKFLOW_ZH = {
  investigate_feature: '追踪一个功能在制品、符号和函数证据中的实现，并区分观测、推断与残留未知项。',
  compare_application_versions: '比较同一应用两个版本的制品、符号、函数和资源差异，定位行为变化。',
  verify_reconstruction: '验证重建结果是否与原始制品一致，并记录无法验证的部分。',
  trace_crash: '从崩溃现场回溯调用链、输入和运行时证据。',
  audit_residual_unknowns: '审计调查中遗留的未知项，说明哪些可以补证、哪些必须保留。',
  prepare_bounded_process_capture: '为一次有边界的进程捕获准备计划、目标和证据范围。',
}
const PARAM_ZH = {
  path: '本地文件或目录的绝对路径',
  input_path: '输入应用、ASAR 或目录的绝对路径',
  source_paths: '要分析的源文件相对路径数组（从清单中原样复制）',
  detail: '输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容',
  provider_id: '分析引擎 id，或 auto 自动选择',
  timeout_ms: '本次调用的超时毫秒数',
  offset: '分页偏移',
  limit: '单页数量',
  pattern: '要搜索的字面量或正则',
  case_sensitive: '是否区分大小写',
  procedure: '函数名或分析器返回的地址',
  document: '文档 / 数据库名称',
  address: '地址',
  evidence_id: 'Evidence 标识，例如 ev_...',
  view: '读取 Evidence 的视图选择器',
  source: 'Evidence 来源：retained-evidence、inline 或 evidence-file',
  tool: '工具名',
  arguments: '工具参数对象',
  feature: '要调查的功能或行为',
  target_path: '目标应用路径',
  snapshot_path: '快照文件保存路径',
  overwrite: '是否覆盖已有快照',
  format: '声明的输入格式',
  architecture: 'CPU 架构',
  entry_point: '入口地址（十六进制）',
  base_address: '加载基址（十六进制）',
  refresh_candidates: '是否重新探测分析引擎可用性',
  expected_package_version: '期望的引擎包版本',
  expected_catalog_digest: '期望的工具目录摘要',
  expected_server_path: '期望的服务器路径',
  integrity_policy: '完整性冲突策略：fail 或 record-and-continue',
  analysis_timeout_ms: '每个源的超时毫秒数',
  semantic_analysis: '语义分析深度：complete 或 structure-only',
  filters: 'Evidence 过滤条件对象',
  linked_evidence_id: '要查找引用关系的 Evidence id',
  traversal: '链接遍历方式：direct 或 retained-closure',
  link_status: '链接状态过滤：missing、retained 或 all',
  group_by: '分组字段数组',
  where: '过滤条件对象',
  collection: '要分页的集合名',
  logical_paths: '精确逻辑路径数组',
  path_globs: '整路径 glob 数组',
  order_by: '排序对象',
  argumentsTitle: '参数',
}

function escapeCell(value) {
  return String(value ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .replace(/\s+/g, ' ')
    .trim()
}

function typeLabel(schema) {
  if (!schema || typeof schema !== 'object') return 'any'
  if (Array.isArray(schema.enum)) return 'string'
  if (Array.isArray(schema.anyOf)) {
    const types = [...new Set(schema.anyOf.map(item => typeLabel(item)))]
    return types.join(' | ')
  }
  if (Array.isArray(schema.oneOf)) {
    const types = [...new Set(schema.oneOf.map(item => typeLabel(item)))]
    return types.join(' | ')
  }
  if (schema.type === 'array') return 'array'
  if (schema.type === 'object' || schema.properties) return 'object'
  return schema.type ?? 'any'
}

function allowedLabel(schema) {
  const parts = []
  if (Array.isArray(schema?.enum)) parts.push(`enum: ${schema.enum.join(', ')}`)
  if (schema?.const !== undefined) parts.push(`const: ${JSON.stringify(schema.const)}`)
  if (schema?.default !== undefined) parts.push(`default: ${JSON.stringify(schema.default)}`)
  if (typeof schema?.minimum === 'number' || typeof schema?.maximum === 'number') {
    parts.push(`range: ${schema.minimum ?? '-∞'}..${schema.maximum ?? '∞'}`)
  }
  if (typeof schema?.pattern === 'string') parts.push(`pattern: ${schema.pattern}`)
  return parts.join('; ')
}

function sample(schema, depth = 0) {
  if (!schema || typeof schema !== 'object' || depth > 3) return null
  if (schema.const !== undefined) return schema.const
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0]
  if (Array.isArray(schema.anyOf) && schema.anyOf.length) return sample(schema.anyOf[0], depth)
  if (Array.isArray(schema.oneOf) && schema.oneOf.length) return sample(schema.oneOf[0], depth)
  if (schema.default !== undefined) return schema.default
  if (schema.type === 'object' || schema.properties) {
    const value = {}
    const required = new Set(Array.isArray(schema.required) ? schema.required : [])
    for (const [key, property] of Object.entries(schema.properties ?? {}).slice(0, 8)) {
      if (!required.has(key) && Object.keys(value).length >= 5) continue
      value[key] = sample(property, depth + 1)
    }
    return value
  }
  if (schema.type === 'array') return []
  if (schema.type === 'integer' || schema.type === 'number') return 0
  if (schema.type === 'boolean') return false
  if (schema.type === 'string') return ''
  return null
}

function shortDescription(text, max = 320) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  return value.length > max ? `${value.slice(0, max)}…` : value
}

function propertyRows(schema, required, prefix = '', depth = 0, toolName = '') {
  const rows = []
  const properties = schema?.properties ?? {}
  for (const [name, property] of Object.entries(properties)) {
    const fullName = prefix ? `${prefix}.${name}` : name
    const description = property?.description || PARAM_DESC.tools?.[toolName]?.[name] || PARAM_DESC.global?.[name] || ''
    rows.push({
      name: fullName,
      type: typeLabel(property),
      required: required.has(name) ? 'yes' : 'no',
      allowed: allowedLabel(property),
      example: JSON.stringify(sample(property)),
      description: shortDescription(description, 400),
    })
    if (depth < 1 && property?.type === 'object' && property.properties) {
      const childRequired = new Set(Array.isArray(property.required) ? property.required : [])
      rows.push(...propertyRows(property, childRequired, fullName, depth + 1, toolName))
    }
  }
  return rows
}

function table(rows, language) {
  if (!rows.length) return language === 'zh' ? '_该工具没有参数，传 `{}`。_\n' : '_This tool takes no parameters; pass `{}`._\n'
  const headers = language === 'zh'
    ? ['参数', '类型', '必填', '可选值 / 默认值', '示例', '说明']
    : ['Parameter', 'Type', 'Required', 'Allowed / default', 'Example', 'Description']
  const lines = [`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`]
  for (const row of rows) {
    const description = language === 'zh'
      ? (PARAM_ZH[row.name] ? `${PARAM_ZH[row.name]}。${row.description}` : `引擎原文：${row.description}`)
      : row.description
    lines.push(`| \`${escapeCell(row.name)}\` | ${escapeCell(row.type)} | ${row.required} | ${escapeCell(row.allowed) || '—'} | \`${escapeCell(row.example)}\` | ${escapeCell(description)} |`)
  }
  return `${lines.join('\n')}\n`
}

const toolsByFamily = new Map()
for (const tool of catalog.tools) {
  const family = tool.family ?? 'other'
  if (!toolsByFamily.has(family)) toolsByFamily.set(family, [])
  toolsByFamily.get(family).push(tool)
}

function renderTools(language) {
  const chunks = []
  const families = [...toolsByFamily.keys()].sort()
  for (const family of families) {
    const label = language === 'zh' ? `${FAMILY_ZH[family] ?? family}（${family}）` : `${family}`
    chunks.push(`### ${language === 'zh' ? '工具族' : 'Family'}: ${label}\n`)
    for (const tool of toolsByFamily.get(family).sort((a, b) => a.name.localeCompare(b.name))) {
      const required = new Set(Array.isArray(tool.inputSchema?.required) ? tool.inputSchema.required : [])
      const rows = propertyRows(tool.inputSchema ?? {}, required, '', 0, tool.name)
      chunks.push(`#### \`${tool.name}\`\n`)
      if (language === 'zh') {
        chunks.push(`> ${shortDescription(tool.description, 500)}\n`)
      } else {
        chunks.push(`${shortDescription(tool.description, 500)}\n`)
      }
      chunks.push(table(rows, language))
    }
  }
  return chunks.join('\n')
}

function renderWorkflows(language) {
  const chunks = []
  for (const prompt of catalog.prompts ?? []) {
    chunks.push(`#### \`${prompt.name}\`\n`)
    chunks.push(language === 'zh' ? `> ${WORKFLOW_ZH[prompt.name] ?? shortDescription(prompt.description, 500)}\n` : `${shortDescription(prompt.description, 500)}\n`)
    const rows = (prompt.arguments ?? []).map(argument => ({
      name: argument.name,
      type: 'string',
      required: argument.required ? 'yes' : 'no',
      allowed: '',
      example: '"<value>"',
      description: argument.description ?? '',
    }))
    chunks.push(table(rows, language))
  }
  return chunks.join('\n')
}

const english = `# Parameter reference

**English** · [简体中文](#简体中文)

Complete parameter lists for all **${catalog.tools.length} REA tools** and **${(catalog.prompts ?? []).length} guided workflows** in REA ${catalog.init?.serverInfo?.version ?? '7.0.0'}, as advertised by \`tools/list\` and \`prompts/list\`.

## English

### How to read this reference

- Every tool table lists the **top-level JSON fields** the tool accepts. Dotted names (\`parent.child\`) are nested object fields; pass them as nested JSON.
- **Required = yes** means the field must be present. Everything else is optional.
- **Allowed / default** shows enums, constants, defaults, numeric ranges, and regex constraints.
- **Example** is generated from the schema; replace placeholder strings with real values.
- Paths must be absolute on the machine running REA. Use forward slashes or escaped backslashes in JSON.
- Evidence-producing tools return canonical Evidence. Pass the returned \`evidence_id\` or a retained reference to follow-up tools.
- The plugin UI's **Tools** tab shows the same fields live, with **Fill example** and **Copy rea_call example**.

### Tools

${renderTools('en')}

### Guided workflows

${renderWorkflows('en')}

## 简体中文

### 如何阅读本文档

> 工具说明和部分参数字段说明来自 REA 引擎的英文契约；本页中文部分翻译了导航、字段含义和填写规则，字段名、枚举与示例保持原样。

- 每个工具的表列出该工具接受的 **顶层 JSON 字段**。带点号的名字（\`parent.child\`）是嵌套对象字段，请按嵌套 JSON 传入。
- **必填 = yes** 表示必须提供，其余为可选。
- **可选值 / 默认值** 列出枚举、常量、默认值、数值范围和正则限制。
- **示例** 由 schema 生成；把占位字符串替换成真实值。
- 路径必须是运行 REA 的机器上的绝对路径；JSON 中使用正斜杠或转义反斜杠。
- 产生 Evidence 的工具会返回规范 Evidence；后续工具可传回 \`evidence_id\` 或保留引用。
- 插件「工具」页会实时显示同一组字段，并提供「填入示例」和「复制 rea_call 示例」。

### 工具

${renderTools('zh')}

### 引导式工作流

${renderWorkflows('zh')}

---

Generated from the REA catalog. Re-run \`node scripts/generate-parameters.mjs <catalog.json>\` after upgrading \`rea-agents\`.
`

writeFileSync(path.join(root, 'PARAMETERS.md'), english, 'utf8')
console.log(`Wrote PARAMETERS.md: ${catalog.tools.length} tools, ${(catalog.prompts ?? []).length} prompts`)
