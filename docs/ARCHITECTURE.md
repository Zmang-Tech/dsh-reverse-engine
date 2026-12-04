# Architecture

`dsh-reverse-engine` is one DSH bundle with a Host half and a Client half. It
owns one external REA process and never imports REA internals.

```text
┌──────────────────────────── DeepSeek Harness profile ────────────────────────────┐
│                                                                                  │
│  Agent ── tools ──► index.js ──► lib/service.js ──► lib/engine.js ──┐            │
│                         │              │                            │            │
│                         │              ├── lib/clients.js ──► rea setup / doctor  │
│                         │              ├── lib/http-endpoint.js ──► rea mcp --http│
│                         │              └── lib/runtime.js ──► Node + rea-agents   │
│                         │                                            │            │
│  Web UI ── fetch ──► /api/rea/* ──► lib/routes.js                    │            │
│     ▲                                                                ▼            │
│     └── client.js (sidebar console)                     rea mcp (stdio JSON-RPC)  │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## Host half

| File | Responsibility |
|---|---|
| `index.js` | Cordis entry. Resolves the data directory, registers routes and tools, installs the prompt section, and owns teardown. |
| `lib/service.js` | Orchestrator: settings, runtime inspection, install job, providers, CLI catalog, HTTP endpoint, and the console state snapshot. |
| `lib/engine.js` | Minimal MCP stdio client: newline JSON framing, initialize, paginated `tools/list` and `prompts/list`, serialized `tools/call`, cancellation, timeouts, restart, and a bounded log ring. |
| `lib/runtime.js` | Finds a supported Node.js and the `rea-agents` package. Installs the pinned package into the data directory when a linked checkout has no dependency tree. |
| `lib/settings.js` | Persisted console settings under `<DSH_HOME>/dsh-reverse-engine/settings.json`, defaults, clamping, and the provider env allow-list. |
| `lib/catalog.js` | Family lookup, search ranking, exposure selection, and schema-size estimate over the live catalog. |
| `lib/tools.js` | Tool definitions: three dispatchers, the workflow reader, and generated wrappers for the exposed native tools. |
| `lib/clients.js` | 43-client list, `rea doctor` state parsing, dry-run preview, registration, and skill install. |
| `lib/http-endpoint.js` | Optional second REA process in `--http` mode, with URL discovery from its stderr announcement. |
| `lib/routes.js` | JSON routes for the console. No route accepts a raw command or an arbitrary path. |

### Lifecycle

1. `apply()` resolves the data directory and loads settings.
2. `service.init()` inspects the runtime. If a supported Node.js and
   `rea-agents` are present and `connectOnStart` is on, it starts the engine in
   the background; client detection runs concurrently.
3. The engine spawns `<node> <rea>/scripts/rea.mjs mcp` with the process
   environment plus allow-listed settings, `REA_MCP_TOOL_CATALOG_PROFILE=full`,
   and the plugin data directory as cwd.
4. `initialize` → `notifications/initialized` → paginated `tools/list` and
   `prompts/list`. The catalog event re-registers model tools.
5. On unload, the plugin disposes tools and routes, then stops both engine
   processes with a bounded SIGTERM/SIGKILL sequence.

### Tool registration

Three dispatchers are always registered:

- `rea_status` — engine, runtime, exposure, catalog summary, MCP command.
- `rea_tools` — ranked search over names and descriptions, family filter, paging.
- `rea_call` — execute any canonical tool with a JSON arguments object.
- `rea_workflow` — read one guided workflow.

The default `core` exposure additionally registers 11 first-hop REA tools under
their canonical names. `families` and `all` widen that set. Registration is
effect-owned: changing exposure disposes the previous generation and registers a
new one. A name collision is logged and skipped, never fatal.

### Concurrency and cancellation

`rea mcp` serves one stateful session with one active target, so `callTool()`
chains every request through a promise queue. UI calls and agent calls share it.
The DSH execution signal is wired to a JSON-RPC `notifications/cancelled` for
the pending id; per-call deadlines default to 450 seconds. Engine stderr is
parsed as JSON logs when possible and retained as a bounded ring otherwise.

### Runtime resolution

Node.js candidates, first supported wins:

1. `settings.nodePath`
2. `DSH_REA_NODE`, `REA_NODE_BINARY`
3. `node` on `PATH`
4. DSH's bundled runtimes under `<DSH_HOME>/dsh-runtimes/*/dependencies/node`
5. Common install locations
6. The Host executable only when it is a plain Node.js

`process.execPath` is deliberately not preferred: DSH Desktop embeds an Electron
Node.js version that REA may reject.

`rea-agents` candidates:

1. `settings.reaPackagePath`
2. The plugin's own dependency (`require.resolve`)
3. `<data>/runtime/node_modules/rea-agents` (installed by the console)
4. Global npm root

### Data and security

- Settings: `<DSH_HOME>/dsh-reverse-engine/settings.json`.
- Optional installed runtime: `<DSH_HOME>/dsh-reverse-engine/runtime/`.
- No credentials are read or stored. Provider environment entries are limited to
  an allow-list of `REA_*` and engine path variables.
- The HTTP MCP endpoint is unauthenticated; the console warns for non-loopback
  binds and defaults to `127.0.0.1`.

## Client half

`client.js` registers through `window.__ModuleLoader__`:

- A lazy factory whose id is the package name.
- Localized dictionaries through `ctx.locale.register`.
- A root-scoped panel component into `main` under `reverse-engine` and a
  `sidebar.panellist` row with the same id, order 12.
- Styles are local React elements; containers use `--dsw-alias-*` theme tokens.

The console polls `GET /api/rea/state` every five seconds while visible. Tab
data (catalog, clients, workflows, logs) is fetched on demand.
