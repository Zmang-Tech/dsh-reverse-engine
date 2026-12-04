# dsh-reverse-engine

[Usage guide](USAGE.md) · [Parameter reference](PARAMETERS.md) · [中文使用指南](USAGE.md#简体中文) · [Architecture](docs/ARCHITECTURE.md)

REA (**Reverse Engineer Anything**) for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness):
a sidebar console and an agent tool bridge for local reverse engineering.

The plugin owns one local [REA](https://github.com/morluto/rea) engine
(`rea-agents`, MIT) and exposes it three ways:

- **Sidebar console** — engine and Node.js runtime status, the complete
  274-tool catalog with a runnable JSON editor, REA's six guided workflows,
  analysis-provider readiness with per-engine Windows/macOS/Linux installation
  guides, and the live engine log.
- **DeepSeek Harness tools** — `rea_tools`, `rea_call`, `rea_status`,
  `rea_workflow`, plus the 11 core REA tools under their canonical names
  (`binary_session`, `open_binary`, `inspect_artifact`, `analyze_function`, …).
- **Other agent clients** — preview and apply `rea setup` for 43 clients such
  as Claude Code, Codex, Cursor, Gemini CLI, Qwen Code, OpenCode, Windsurf,
  Cline, Zed, Kimi, and Goose. An optional HTTP MCP endpoint covers agents that
  cannot spawn a stdio child.

Targets and results stay on the machine. The plugin never uploads a target or
an analysis result.

## Why it exists

REA ships a CLI, an MCP server, and per-client setup. This plugin adds the part
DeepSeek Harness users need: a native sidebar workspace, model-facing tools that
fit the Harness tool budget, and one place to see whether the engine, the Node.js
runtime, the skill, and the analysis providers are actually ready.

The plugin is an independent integration. It does not copy or modify REA source;
it resolves the published `rea-agents` package at runtime and speaks its public
MCP protocol. See [NOTICE](NOTICE).

## Requirements

| Requirement | Notes |
|---|---|
| DeepSeek Harness | A Web profile with the sidebar, tools, and connection services. |
| Node.js 22.23.4+, 24.22.1+, or 26.12.1+ | REA's supported range. The Node.js embedded in DSH Desktop is older on some releases, so the plugin prefers a system Node.js and shows the one it found in the console. |
| REA engine | Installed automatically as the plugin dependency. If the plugin is linked from a local checkout, use **Install REA runtime** in the console. |
| Native analysis engine (optional) | Ghidra 12.x, IDA with an MCP adapter, Hopper (macOS/Linux), or Kuna. Bring your own; the plugin only reports readiness. Static JavaScript/Electron analysis and most artifact inspection need no native engine. |

## Install

```bash
# From npm
npm install dsh-reverse-engine
# or: Plugins → Add plugin → Install from npm → dsh-reverse-engine

# Local checkout
# Plugins → Add plugin → choose this directory

# Offline zip
# Upload dist/dsh-reverse-engine-v0.1.7.zip, or extract it and add the folder.
# The zip uses POSIX entry names; zips made with Windows Compress-Archive are
# rejected by the upload validator as unsafe paths.
```

Enable the bundle, open a new session, and use the **Reverse engineering** entry
in the left sidebar.

## Use

### From the sidebar

- **Overview** — engine state, REA and Node.js versions, tool count, exposure
  size, skill state, provider readiness, recent calls, and the engine log.
- **Tools** — search 274 operations by name, description, or family. Edit the
  JSON arguments (a sample is generated from the tool schema), run it, and copy
  the equivalent `rea_call` or CLI command.
- **Clients** — register the same engine with another vendor's agent. Every
  write shows REA's dry-run plan first; REA backs up and merges the existing
  configuration.
- **Workflows** — render REA's guided investigation prompts.
- **Settings** — runtime paths, tool exposure, timeouts, HTTP endpoint, and
  provider environment variables.
- **Logs** — tool calls, structured engine events, and stderr.

### From an agent

```text
Use REA to explain how this packaged app implements feature search.
The target is D:\apps\example\resources\app.asar.
```

The model searches with `rea_tools`, then calls `rea_call` or a cached core
tool. The shipped `reverse-engineer-anything` skill supplies the investigation
method and Evidence rules.

### Tool exposure

| Mode | Registers | Typical schema cost |
|---|---|---|
| `core` (default) | 11 core tools + 3 dispatchers | about 6k tokens |
| `families` | Every tool in the selected families | depends on the selection |
| `all` | All 274 tools | about 100k tokens |

`rea_tools` and `rea_call` reach every operation in every mode.

## Security and limits

- REA runs locally. Native analysis may launch Ghidra, IDA, Hopper, debuggers,
  or Frida against the target the user names; those side effects belong to REA
  and are reported by its Evidence.
- The HTTP MCP endpoint has no authentication. It listens on `127.0.0.1` by
  default and serves one stateful client at a time; only bind it elsewhere on a
  trusted network.
- Installing a client registration edits that client's configuration file.
  Preview first; REA creates a backup.
- The plugin does not install Node.js, Ghidra, IDA, Hopper, Kuna, Java, or
  platform SDKs.

## Development

```bash
npm install          # pulls the pinned rea-agents dependency
npm run check        # metadata validation + tests
node --test tests/*.test.mjs
```

The Host half is plain ESM (`index.js`, `lib/`). The Client half is a
`window.__ModuleLoader__` factory (`client.js`) with no build step. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the runtime bridge,
[docs/CONTRACT.md](docs/CONTRACT.md) for the HTTP API, and
[docs/VERIFICATION.md](docs/VERIFICATION.md) for what was exercised in this
release.

## Author

[Zmang-Tech](https://github.com/Zmang-Tech)

## License

Apache-2.0. REA is MIT-licensed and is used as an external dependency; see
[NOTICE](NOTICE).
