/**
 * Catalog helpers over the live `tools/list` result. Family labels come from a
 * snapshot generated from the pinned rea-agents release; unknown or newer tools
 * fall back to `other` instead of disappearing.
 */
import { readJsonFileSync } from './util.js'
import { CORE_TOOLS } from './settings.js'

const META = readJsonFileSync(new URL('./rea-catalog.json', import.meta.url), { families: [], toolFamily: {} })
const PARAM_DESCRIPTIONS = readJsonFileSync(new URL('./param-descriptions.json', import.meta.url), { tools: {}, global: {} })

export const CATALOG_META = META

/**
 * Fill missing parameter descriptions from the CLI manifest generated from the
 * pinned release. The compact MCP schema omits most property descriptions, and
 * the UI and generated reference should still explain what to type. The
 * per-tool map wins over the global name map to avoid cross-command collisions.
 */
export function enrichToolSchema(schema, toolName = '', depth = 0) {
  if (!schema || typeof schema !== 'object' || depth > 8) return schema
  for (const [name, property] of Object.entries(schema.properties ?? {})) {
    if (!property || typeof property !== 'object') continue
    if (!property.description) {
      const description = PARAM_DESCRIPTIONS.tools?.[toolName]?.[name]
        ?? PARAM_DESCRIPTIONS.global?.[name]
        ?? PARAM_DESCRIPTIONS.global?.[name.replace(/\./g, '_')]
      if (description) property.description = description
    }
    enrichToolSchema(property, toolName, depth + 1)
  }
  if (schema.items) enrichToolSchema(schema.items, toolName, depth + 1)
  for (const key of ['anyOf', 'oneOf', 'allOf']) {
    if (Array.isArray(schema[key])) schema[key].forEach(item => enrichToolSchema(item, toolName, depth + 1))
  }
  return schema
}

/** Family id for one live tool name. */
export function familyOf(name) {
  return META.toolFamily?.[name] ?? 'other'
}

/** Families with the count the live catalog currently advertises. */
export function familiesOf(tools) {
  const counts = new Map()
  for (const tool of tools) {
    const family = familyOf(tool.name)
    counts.set(family, (counts.get(family) ?? 0) + 1)
  }
  const order = Array.isArray(META.families) ? META.families.map(family => family.id) : []
  const ids = [...counts.keys()].sort((left, right) => {
    const leftIndex = order.indexOf(left)
    const rightIndex = order.indexOf(right)
    if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right)
    if (leftIndex === -1) return 1
    if (rightIndex === -1) return -1
    return leftIndex - rightIndex
  })
  return ids.map(id => ({ id, count: counts.get(id) }))
}

function compact(tool) {
  return {
    name: tool.name,
    title: tool.title,
    family: familyOf(tool.name),
    description: tool.description,
    readOnly: tool.annotations?.readOnlyHint === true,
    destructive: tool.annotations?.destructiveHint === true,
  }
}

/**
 * Search canonical names and descriptions. Every word must occur in the haystack
 * for a tool to rank first; partial matches still appear after full matches.
 */
export function searchTools(tools, query, options = {}) {
  const limit = Math.min(500, Math.max(1, Number(options.limit) || 20))
  const offset = Math.max(0, Number(options.offset) || 0)
  const family = options.family && options.family !== 'all' ? String(options.family) : null
  const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8)
  const indexed = (tools ?? []).filter(tool => !family || familyOf(tool.name) === family)
  const scored = []
  for (const tool of indexed) {
    const name = tool.name.toLowerCase()
    const title = String(tool.title ?? '').toLowerCase()
    const description = String(tool.description ?? '').toLowerCase()
    if (words.length === 0) {
      scored.push({ tool, score: 0, matched: 0 })
      continue
    }
    let matched = 0
    let score = 0
    for (const word of words) {
      const inName = name.includes(word)
      const inTitle = title.includes(word)
      const inDescription = description.includes(word)
      if (!inName && !inTitle && !inDescription) continue
      matched += 1
      if (name === word) score += 100
      else if (name.startsWith(word)) score += 40
      else if (inName) score += 20
      if (inTitle) score += 10
      if (inDescription) score += 4
    }
    if (matched > 0) scored.push({ tool, score: score + matched * 3, matched })
  }
  scored.sort((left, right) => {
    if (right.matched !== left.matched) return right.matched - left.matched
    if (right.score !== left.score) return right.score - left.score
    return left.tool.name.localeCompare(right.tool.name)
  })
  const page = scored.slice(offset, offset + limit)
  return {
    total: scored.length,
    offset,
    limit,
    hasMore: offset + page.length < scored.length,
    tools: page.map(item => compact(item.tool)),
  }
}

/** The tool names registered directly on ctx.tools for one exposure mode. */
export function exposedToolNames(tools, settings) {
  const available = new Set((tools ?? []).map(tool => tool.name))
  if (settings.toolExposure === 'all') return [...available]
  if (settings.toolExposure === 'families') {
    const selected = new Set(settings.toolFamilies ?? [])
    if (selected.size === 0) return CORE_TOOLS.filter(name => available.has(name))
    return [...available].filter(name => selected.has(familyOf(name)))
  }
  return CORE_TOOLS.filter(name => available.has(name))
}

/** Estimated JSON bytes of the schemas that will enter the model context. */
export function schemaBytes(tools, names) {
  const wanted = new Set(names)
  let bytes = 0
  for (const tool of tools ?? []) {
    if (!wanted.has(tool.name)) continue
    try {
      bytes += Buffer.byteLength(JSON.stringify({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema }), 'utf8')
    } catch {
      // Ignore an unencodable schema; it will be skipped at registration.
    }
  }
  return bytes
}
