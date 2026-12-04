/**
 * Minimal MCP stdio server used by the Host tests. It implements just enough of
 * the protocol to exercise the bridge: initialize, tools, prompts, errors,
 * delays, and cancellation notifications.
 */
import readline from 'node:readline'

const tools = [
  {
    name: 'binary_session',
    title: 'Session',
    description: 'Report the mock session.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'echo',
    title: 'Echo',
    description: 'Echo the arguments back as structured content.',
    inputSchema: { type: 'object', properties: { value: { type: 'string' } }, additionalProperties: true },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'fail_tool',
    title: 'Fail',
    description: 'Always returns an MCP tool error.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { destructiveHint: true },
  },
  {
    name: 'slow_tool',
    title: 'Slow',
    description: 'Answers after MOCK_REA_SLOW_MS milliseconds.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: {},
  },
]

const prompts = [
  {
    name: 'investigate_feature',
    title: 'Investigate a feature',
    description: 'A mock guided workflow.',
    arguments: [{ name: 'feature', description: 'Feature to investigate', required: true }],
  },
]

const rl = readline.createInterface({ input: process.stdin })
const pendingTimers = new Set()

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}

function reply(id, result) {
  send({ jsonrpc: '2.0', id, result })
}

function fail(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } })
}

function cancelled(id) {
  return { id, method: 'tools/call' }
}

rl.on('line', line => {
  if (!line.trim()) return
  let message
  try {
    message = JSON.parse(line)
  } catch {
    return
  }
  if (message.method === 'initialize') {
    reply(message.id, {
      protocolVersion: '2025-06-18',
      capabilities: { tools: { listChanged: true }, prompts: { listChanged: true } },
      serverInfo: { name: 'rea', version: '7.0.0-test' },
      instructions: 'mock instructions',
    })
    return
  }
  if (message.method === 'notifications/initialized') return
  if (message.method === 'tools/list') {
    reply(message.id, { tools })
    return
  }
  if (message.method === 'prompts/list') {
    reply(message.id, { prompts })
    return
  }
  if (message.method === 'prompts/get') {
    reply(message.id, {
      description: 'A mock guided workflow.',
      messages: [{ role: 'user', content: { type: 'text', text: 'Investigate ' + (message.params?.arguments?.feature ?? '?') } }],
    })
    return
  }
  if (message.method === 'notifications/cancelled') {
    const target = pendingTimers.has(message.params?.requestId)
    if (target) pendingTimers.delete(message.params.requestId)
    return
  }
  if (message.method === 'tools/call') {
    const name = message.params?.name
    const args = message.params?.arguments ?? {}
    if (name === 'binary_session') {
      reply(message.id, {
        content: [{ type: 'text', text: '{"session":"mock"}' }],
        structuredContent: { session: 'mock', open: false },
      })
      return
    }
    if (name === 'echo') {
      reply(message.id, {
        content: [{ type: 'text', text: JSON.stringify(args) }],
        structuredContent: args,
      })
      return
    }
    if (name === 'fail_tool') {
      reply(message.id, {
        isError: true,
        content: [{ type: 'text', text: 'mock failure' }],
      })
      return
    }
    if (name === 'slow_tool') {
      const delay = Number(process.env.MOCK_REA_SLOW_MS ?? 3000)
      pendingTimers.add(message.id)
      setTimeout(() => {
        if (!pendingTimers.has(message.id)) return
        pendingTimers.delete(message.id)
        reply(message.id, {
          content: [{ type: 'text', text: 'slow result' }],
          structuredContent: { slow: true },
        })
      }, delay)
      return
    }
    fail(message.id, -32602, `Unknown tool ${name}`)
    return
  }
  if (message.id !== undefined) fail(message.id, -32601, `Unsupported method ${message.method}`)
})

process.on('SIGTERM', () => process.exit(0))
