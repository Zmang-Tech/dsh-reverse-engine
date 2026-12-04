# HTTP and tool contract

All console routes are under `/api/rea`. JSON requests are size-bounded and must
be objects. Every response is one envelope:

```json
{ "ok": true, "...": "payload" }
```

```json
{ "ok": false, "error": { "code": "engine-not-ready", "message": "…", "details": {} } }
```

## Routes

| Method | Path | Body / query | Success payload |
|---|---|---|---|
| GET | `/api/rea/info` | — | Route inventory and Node.js requirement. |
| GET | `/api/rea/state` | — | `engine`, `runtime`, `settings`, `catalog`, `http`, `install`, `clients`, `installSkill`, `mcp`, `notices`, `activity`, `logs`. |
| GET | `/api/rea/runtime` | — | `runtime`, `notices`, `install`, `dataDirectory`. |
| POST | `/api/rea/engine` | `{ action: "start" \| "stop" \| "restart" }` | Fresh state. |
| GET | `/api/rea/tools` | `query`, `family`, `limit` (≤500), `offset` | `total`, `tools[]`, `families[]`, `exposure`, `exposed[]`. |
| GET | `/api/rea/tool` | `name` | Full tool: schema, annotations, family. |
| POST | `/api/rea/call` | `{ tool, arguments, timeoutMs? }` | `structuredContent`, `text`, `content`, `durationMs`. |
| GET | `/api/rea/prompts` | — | Guided workflow list. |
| POST | `/api/rea/prompt` | `{ name, arguments? }` | Rendered workflow `text`. |
| GET | `/api/rea/clients` | `refresh=1` | 43 clients with `state`, `detected`, `configPath`; skill status. |
| POST | `/api/rea/clients` | `{ action: "preview" \| "register", client }` or `{ action: "register-detected" }` | REA dry-run plan or setup result. |
| GET | `/api/rea/providers` | `refresh=1` | Provider candidates, selected provider, capability groups, and per-provider Windows/macOS/Linux installation guides. |
| GET | `/api/rea/doctor` | `refresh=1` | Summarized `rea doctor`: checks, skill, registrations, catalog. |
| GET | `/api/rea/cli` | `refresh=1` | 217 CLI commands parsed from `rea --llms`. |
| GET | `/api/rea/logs` | — | `activity`, structured `logs`, `stderr`, engine snapshot. |
| POST | `/api/rea/settings` | `{ settings: { … } }` | Saved public settings and notices. |
| POST | `/api/rea/install` | — | Runtime install job state and log tail. |
| POST | `/api/rea/skill` | `{ action: "install" }` | `rea setup --skill` result. |
| POST | `/api/rea/http` | `{ action: "status" \| "start" \| "stop" \| "restart" }` | Endpoint snapshot. |

### Error codes

`invalid-json`, `body-too-large`, `unknown-action`, `unknown-client`,
`invalid-tool`, `invalid-prompt`, `not-found`, `runtime-missing`,
`version-mismatch`, `engine-not-ready`, `engine-stopped`, `engine-timeout`,
`engine-rpc-error`, `tool-failed`, `spawn-failed`, `install-failed`,
`setup-failed`, `doctor-failed`, `capabilities-failed`, `busy`, `aborted`.

## Settings

```json
{
  "reaPackagePath": "",
  "nodePath": "",
  "toolExposure": "core",
  "toolFamilies": [],
  "toolCallTimeoutMs": 450000,
  "startupTimeoutMs": 120000,
  "connectOnStart": true,
  "httpEnabled": false,
  "httpHost": "127.0.0.1",
  "httpPort": 0,
  "env": {}
}
```

`toolExposure` is `core`, `families`, or `all`. `toolFamilies` only applies to
`families`. `env` accepts an allow-list (`REA_*`, `GHIDRA_INSTALL_DIR`,
`HOPPER_LAUNCHER_PATH`, `JAVA_HOME`, and provider path variables); unknown keys
are dropped.

## Model tools

| Tool | Arguments | Result |
|---|---|---|
| `rea_status` | `{}` | Engine, runtime, exposure, catalog summary, MCP command. |
| `rea_tools` | `{ query?, family?, limit?, offset? }` | Ranked compact tool list with total and families. |
| `rea_call` | `{ tool, arguments?, timeout_ms? }` | Canonical `structuredContent`, text, content blocks, duration. |
| `rea_workflow` | `{ name, arguments? }` | Rendered guided workflow Markdown. |
| core REA tools | That tool's own schema | Same envelope as `rea_call`. |

Tool failures return `{ ok: false, error: { code, message, details? } }` rather
than throwing, so the model can recover in the same turn.

## Client MCP command

The same engine is reachable outside DSH:

```bash
"<supported-node>" "<rea-agents>/scripts/rea.mjs" mcp
```

The console shows the exact absolute command under **Overview → MCP launch
command** and offers per-client registration under **Clients**.
