/**
 * Model-facing tools.
 *
 * Two dispatcher tools keep the 274-tool catalog out of every request:
 * `rea_tools` searches it and `rea_call` executes any entry. The default `core`
 * exposure additionally registers the first tools of the investigation workflow
 * under their canonical REA names, so the shipped
 * `reverse-engineer-anything` skill keeps working unchanged.
 */
import { familyOf, familiesOf, searchTools } from './catalog.js'
import { ReaError, text } from './util.js'

const MAX_RENDER_CHARS = 400_000

function schemaOf(tool) {
  const schema = tool.inputSchema
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) return { type: 'object', properties: {}, additionalProperties: false }
  if (schema.type === 'object' && schema.properties && typeof schema.properties === 'object') return schema
  return { type: 'object', properties: {}, additionalProperties: false }
}

function renderValue(value) {
  if (value === null || value === undefined) return [{ type: 'text', text: '(no result)' }]
  let body
  if (typeof value === 'string') body = value
  else if (value.ok === false && value.error) body = JSON.stringify({ ok: false, error: value.error }, null, 2)
  else if (value.structuredContent !== undefined && value.structuredContent !== null) body = JSON.stringify(value.structuredContent, null, 2)
  else if (value.text !== undefined) body = String(value.text)
  else body = JSON.stringify(value, null, 2)
  if (body.length > MAX_RENDER_CHARS) {
    body = `${body.slice(0, MAX_RENDER_CHARS)}\n\n[truncated ${body.length - MAX_RENDER_CHARS} characters; request a narrower tool result, or page retained Evidence with inspect_analysis_view]`
  }
  return [{ type: 'text', text: body }]
}

function errorValue(error) {
  return {
    ok: false,
    error: {
      code: typeof error?.code === 'string' ? error.code : 'rea-failed',
      message: error instanceof Error ? error.message : String(error),
      ...(error?.details ? { details: error.details } : {}),
    },
  }
}

function wrapperFor(tool, engine, settings) {
  const description = tool.description?.trim() || tool.title || `${tool.name} (REA)`
  return {
    name: tool.name,
    description: `[REA] ${description}`,
    parameters: schemaOf(tool),
    timeoutMs: settings.toolCallTimeoutMs + 5_000,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => renderValue(value),
    },
    async execute(args, exec) {
      try {
        const result = await engine.callTool(tool.name, args && typeof args === 'object' ? args : {}, { signal: exec?.signal })
        return {
          ok: true,
          tool: tool.name,
          durationMs: result.durationMs,
          structuredContent: result.structuredContent,
          text: result.text,
          content: result.content,
        }
      } catch (error) {
        return errorValue(error)
      }
    },
  }
}

function statusTool(engine, settings, extra) {
  return {
    name: 'rea_status',
    description:
      '[REA] Report the local REA engine used by this plugin: readiness, engine version, Node.js runtime, tool and prompt counts, exposure mode, data directory, and the MCP command other agent clients can use. '
      + 'Use it when a REA tool fails or when the user asks whether reverse engineering is available.',
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => renderValue(value),
    },
    async execute() {
      const snapshot = engine.snapshot()
      return {
        ok: snapshot.status === 'ready',
        engine: snapshot,
        exposure: {
          mode: settings.toolExposure,
          families: settings.toolFamilies,
          nativeToolCount: extra.nativeToolNames?.length ?? 0,
          nativeTools: extra.nativeToolNames ?? [],
        },
        catalog: {
          tools: engine.tools.length,
          prompts: engine.prompts.length,
          families: familiesOf(engine.tools),
        },
        mcp: extra.mcpCommand ?? null,
        dataDirectory: settings.dataDirectory,
        usage:
          'Use rea_tools to search the complete REA catalog, then rea_call with { tool, arguments } to run any entry. '
          + 'The reverse-engineer-anything skill documents the investigation workflow. Native providers (Ghidra, IDA, Hopper, Kuna) must be installed and configured by the user.',
      }
    },
  }
}

function catalogTool(engine) {
  return {
    name: 'rea_tools',
    description:
      '[REA] Search the complete REA reverse-engineering tool catalog without starting analysis: 274 operations across native binaries, JavaScript/Electron, .NET, Android, firmware, captures, and Evidence workflows. '
      + 'Returns canonical tool names, one-line descriptions, families, and risk hints. Follow with rea_call({ tool, arguments }). Use an empty query to page the whole catalog, or filter with family.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words matched against tool names and descriptions, for example "ghidra function", "javascript asar", or "evidence".' },
        family: { type: 'string', description: 'Optional family id such as native, artifact, javascript-runtime, application, android, firmware, browser, or session.' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Maximum results (default 20).' },
        offset: { type: 'integer', minimum: 0, description: 'Result offset for paging.' },
      },
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => renderValue(value),
    },
    async execute(args) {
      if (engine.status !== 'ready') {
        return { ok: false, error: { code: 'engine-not-ready', message: engine.snapshot().lastError ?? 'The REA engine is starting or stopped.' } }
      }
      const page = searchTools(engine.tools, args?.query ?? '', {
        family: args?.family,
        limit: args?.limit ?? 20,
        offset: args?.offset ?? 0,
      })
      return {
        ok: true,
        ...page,
        families: familiesOf(engine.tools),
        hint: page.total === 0
          ? 'No tool matched. Try fewer or different words, or omit family.'
          : 'Run one with rea_call({ tool, arguments }). Ask for the input schema with rea_tools again only when needed.',
      }
    },
  }
}

function callTool(engine, settings) {
  return {
    name: 'rea_call',
    description:
      '[REA] Execute any REA reverse-engineering operation by canonical tool name. Pass the exact name returned by rea_tools and a JSON arguments object matching that tool schema. '
      + 'Operations run locally against user-supplied paths; long native operations (a cold Ghidra import) can take minutes. '
      + 'Results are canonical Evidence JSON. Common first calls: binary_session, open_binary, inspect_artifact, analyze_javascript_application.',
    parameters: {
      type: 'object',
      properties: {
        tool: { type: 'string', description: 'Canonical REA tool name, as returned by rea_tools.' },
        arguments: { type: 'object', additionalProperties: true, description: 'Arguments for that tool. Omit or pass {} for a target-free report such as binary_session.' },
        timeout_ms: { type: 'integer', minimum: 5000, maximum: 3600000, description: 'Optional per-call deadline; defaults to the plugin setting.' },
      },
      required: ['tool'],
      additionalProperties: false,
    },
    timeoutMs: settings.toolCallTimeoutMs + 5_000,
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => renderValue(value),
    },
    async execute(args, exec) {
      try {
        const result = await engine.callTool(String(args?.tool ?? '').trim(), args?.arguments && typeof args.arguments === 'object' ? args.arguments : {}, {
          signal: exec?.signal,
          timeoutMs: args?.timeout_ms,
        })
        return {
          ok: true,
          tool: args.tool,
          family: familyOf(String(args.tool)),
          durationMs: result.durationMs,
          structuredContent: result.structuredContent,
          text: result.text,
          content: result.content,
        }
      } catch (error) {
        return errorValue(error)
      }
    },
  }
}

/** Build the complete tool set for one catalog generation. */
export function buildToolDefinitions({ engine, settings, extra = {} }) {
  const tools = [statusTool(engine, settings, extra), catalogTool(engine), callTool(engine, settings)]
  return tools
}

export function buildNativeTool({ engine, settings, tool }) {
  return wrapperFor(tool, engine, settings)
}

export function buildPromptTool(engine) {
  return {
    name: 'rea_workflow',
    description:
      '[REA] Read one of REA\'s guided investigation workflows by name, for example investigate_feature, compare_application_versions, verify_reconstruction, trace_crash. Returns the workflow Markdown. Use rea_status for the current prompt list.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Guided workflow name.' },
        arguments: { type: 'object', additionalProperties: true, description: 'Workflow arguments, when it declares any.' },
      },
      required: ['name'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => renderValue(value),
    },
    async execute(args) {
      try {
        const prompt = await engine.getPrompt(String(args?.name ?? ''), args?.arguments && typeof args.arguments === 'object' ? args.arguments : {})
        const body = prompt.messages
          .map(message => {
            const content = message?.content
            if (content?.type === 'text') return String(content.text ?? '')
            return JSON.stringify(content)
          })
          .join('\n\n')
        return { ok: true, name: args.name, description: prompt.description, text: body }
      } catch (error) {
        return errorValue(error)
      }
    },
  }
}

export { renderValue, errorValue, schemaOf }
export { ReaError, text }
