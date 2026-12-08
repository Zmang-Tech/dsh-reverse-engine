# dsh-reverse-engine usage guide

**English** · [简体中文](#简体中文) · [Parameter reference](PARAMETERS.md) · [README](README.md) · [中文 README](README.zh-CN.md)

This guide walks through every tab of the **Reverse engineering** panel and the
smallest workflow that produces real evidence. Screenshots were taken on
Windows in the dark theme; the layout follows the current theme.

---

## English

### Before you start

1. Install the bundle and enable it in **Plugins**.
2. Refresh the DSH window once (or restart the app), then open **Reverse
   engineering** in the left sidebar. The label is localized: `Reverse
   engineering` in English and `逆向工程` in Chinese.
3. Open **Overview** and confirm the engine card says **Running**. If it says
   `runtime-missing`, install the runtime from this page or set the paths under
   **Settings**. The engine needs Node.js 22.23.4+, 24.22.1+, or 26.12.1+; the
   Node.js inside DSH Desktop is older on some releases, so the plugin prefers a
   system Node.js and shows which one it found.

### 1. Overview

![Overview tab](docs/images/usage/overview.webp)

The overview is the health dashboard.

| Area | What it tells you | What you can do |
|---|---|---|
| Runtime cards | Engine state and REA version, tool count, Node.js version and path, registered/detected agent clients, skill state, current tool exposure and its schema cost | Use **Refresh** to re-read state; **Restart engine** to reload the REA process |
| Runtime details | `rea-agents` version and source (dependency, installed runtime, or custom path), data directory, and the exact MCP command other agents should launch | Copy the MCP command into another client |
| Analysis providers | Ghidra, Hopper, IDA, and Kuna readiness, with the precise reason and remediation | Select **Check** to probe; select **Installation guide** for the selected engine |
| Installation guide | Windows, macOS, and Linux tabs, bilingual steps, copyable commands, registration snippets, verification, and limits | Copy commands or the registration JSON; follow the official or REA documentation links |
| Recent calls | Last tool calls with status and duration | Use **Logs** for the full history |
| Engine log | Structured engine events and the latest messages | Use **Logs** for stderr and paged events |

A provider marked `unsupported_host` means REA does not support that engine on
this operating system (Hopper on Windows, for example). It is not a plugin bug;
use another provider. A guide is still available and explains the alternative.

### 2. Tools

![Tools tab](docs/images/usage/tools.webp)

This tab is the complete REA catalog: 274 operations, grouped into 19 families. The full field-by-field reference for every tool is [PARAMETERS.md](PARAMETERS.md) (English and 简体中文).

1. Search by tool name or description, or narrow the list with the family
   selector. The counter under the selector shows how many tools match.
2. Select a tool. The right pane shows its description, risk hints, collapsible
   input schema, and a JSON argument editor pre-filled with a schema-derived
   sample.
3. Edit the JSON. Use **Fill example** to regenerate the sample, **Clear** to
   start from `{}`, and **Run** to execute.
4. Read the result under **Execution result**. Canonical Evidence is returned as
   structured content; copy it or page it later with `inspect_analysis_view`.
5. Use **Copy rea_call example** or **Copy CLI command** to reproduce the same
   call from an agent or a terminal.

Cold native analysis can take minutes. Ghidra allows up to 330 seconds for its
first import by default; the button stays busy and the plugin keeps the call
alive up to the configured 450-second tool deadline.

Start with `binary_session` and `{}` to verify the engine without a target, then
open a target and move to `inspect_artifact`, `analyze_function`, or
`analyze_javascript_application`.

### 3. Clients

![Clients tab](docs/images/usage/clients.webp)

This tab registers the same local REA engine with agents from other vendors.

- **REA skill**: shows whether `reverse-engineer-anything` is installed and its
  version. **Install / refresh skill** runs `rea setup --skill` and writes the
  workflow under `~/.agents/skills` (or `$DSH_AGENTS_HOME/skills`).
- **Detect again** refreshes `rea doctor` state. **Register every detected
  client** runs `rea setup --all-detected` and previews each client in turn.
- Each row shows the client id, registration state (`Not registered`, `Not
  detected`, `Needs refresh`, `Invalid`), and the configuration path.
- **Preview changes** runs `rea setup --dry-run` and shows the exact plan,
  including backup paths. **Register** applies `rea setup --client <id>`; REA
  backs up and merges the file instead of replacing it.
- DeepSeek Harness is marked **Provided by this plugin**: its tools come from
  this bundle directly, so an extra `mcp__rea__` registration would duplicate
  the engine.

Only register clients you actually use. Each registration launches its own REA
process, and REA sessions are stateful.

### 4. Workflows

![Workflows tab](docs/images/usage/workflows.png)

REA ships six guided investigation recipes. Every argument is listed in [PARAMETERS.md](PARAMETERS.md#guided-workflows) with type, required flag, and description. The recipes are `investigate_feature`,
`compare_application_versions`, `verify_reconstruction`, `trace_crash`,
`audit_residual_unknowns`, and `prepare_bounded_process_capture`.

1. Pick a workflow on the left.
2. Read its description and declared arguments. Required arguments are marked
   with `*`.
3. Enter the JSON arguments (for example `{"feature": "search"}`) and select
   **Generate workflow**.
4. Copy the rendered Markdown into the session and follow it step by step.

The generated text is a plan, not an execution: it tells the agent which tools
to call and how to preserve Evidence and unknowns.

### 5. Settings

![Settings runtime](docs/images/usage/settings-runtime.webp)

![Settings advanced](docs/images/usage/settings-advanced.png)

- **Runtime paths**: `rea-agents` package path and Node.js executable. Leave both
  empty to auto-detect the plugin dependency, the data-directory runtime, or a
  global npm install. A custom path is useful for testing a specific release.
- **Tool exposure**:
  - `Core tools (recommended)` registers 11 first-hop tools plus the four
    dispatchers; every other operation stays reachable through `rea_tools` and
    `rea_call`.
  - `Selected families` registers every tool in the chosen families.
  - `All 274 tools` puts the complete schema set into every request. It costs
    roughly 100k tokens; use it only when the task needs broad native discovery.
- **Timeouts**: per tool call (default 450000 ms) and startup/catalog reads
  (default 120000 ms).
- **Start the engine when the plugin loads**: turn it off to start manually from
  Overview.
- **HTTP MCP endpoint**: for agents that cannot spawn a stdio child. It has no
  authentication, listens on `127.0.0.1` by default, and serves one stateful
  client at a time. Change the host only on a trusted network.
- **Analysis provider environment**: one `KEY=VALUE` per line. The allow-list
  covers `REA_*`, `GHIDRA_INSTALL_DIR`, `HOPPER_LAUNCHER_PATH`, `JAVA_HOME`, and
  provider path variables. These values are passed to the engine process.
- **Save** applies the settings; runtime or exposure changes restart or
  re-register the engine tools.

### 6. Logs

![Logs tab](docs/images/usage/logs.png)

- **Tool calls**: time, tool, status, and duration for recent MCP calls.
- **Engine events**: structured JSON log lines from the REA process, including
  tool completion and status.
- **stderr**: raw engine stderr, useful when a provider fails before it can emit
  a structured event.
- **Refresh** re-reads the buffer; **Copy logs** copies all three sections for a
  bug report.

### A first investigation

```text
1. Overview: confirm the engine is Running and the provider you want is available.
2. Tools: run binary_session with {} to verify the engine.
3. Tools: run open_binary with {"path": "D:\\apps\\example\\resources\\app.asar"}.
4. Tools: run inspect_artifact with {"path": "...", "detail": "summary"}.
5. Tools: filter for analyze_* or use rea_tools in an agent session.
6. Tools: run get_evidence_bundle or inspect_analysis_view to page the retained Evidence.
```

### Common problems

| Symptom | Fix |
|---|---|
| `runtime-missing` | Install the REA runtime from Overview, or set the package/Node path under Settings |
| `Node.js ... is not supported` | Point Settings → Node.js executable at a supported system Node.js |
| Engine stays `Starting` for a long time | Check Logs → stderr; the first Ghidra import can take minutes |
| A provider is `not_configured` | Open its Installation guide and set the required environment variables |
| A client register fails | Use Preview changes first; the plan names the target file and the backup |
| Sidebar entry is missing | Refresh the DSH window; the client bundle loads at boot |

---

## 简体中文

### 开始之前

1. 在 **插件** 中安装并启用本 bundle。
2. 刷新一次 DSH 窗口（或重启应用），然后打开左侧边栏的 **逆向工程**。
   英文界面显示为 `Reverse engineering`。
3. 打开 **概览**，确认引擎卡片显示 **运行中**。若显示 `runtime-missing`，
   在该页安装运行时，或在 **设置** 中填写路径。REA 需要 Node.js 22.23.4+ /
   24.22.1+ / 26.12.1+；DSH 桌面内置的 Node 版本可能偏低，所以插件优先使用
   系统 Node.js，并显示实际使用的是哪一个。

### 1. 概览

![概览页](docs/images/usage/overview.webp)

概览页是健康状态面板。

| 区域 | 说明 | 可执行操作 |
|---|---|---|
| 运行时卡片 | 引擎状态与 REA 版本、工具数量、Node.js 版本与路径、已注册/已检测的 Agent 客户端、技能状态、当前工具暴露范围及其 schema 成本 | **刷新** 重新读取；**重启引擎** 重载 REA 进程 |
| 运行时详情 | `rea-agents` 版本与来源（依赖、已安装运行时或自定义路径）、数据目录、供其他 Agent 启动的完整 MCP 命令 | 复制 MCP 命令到其他客户端 |
| 分析引擎 | Ghidra、Hopper、IDA、Kuna 的就绪状态、具体原因与修复建议 | **检查** 重新探测；**安装教程** 查看对应引擎教程 |
| 安装教程 | Windows / macOS / Linux 页签，中英双语步骤、可复制命令、注册示例、验证方式与限制 | 复制命令或注册 JSON；打开官方或 REA 文档 |
| 最近调用 | 最近工具调用的状态与耗时 | 到 **日志** 查看完整记录 |
| 引擎日志 | 结构化引擎事件与最新消息 | 到 **日志** 查看 stderr 与分页事件 |

`unsupported_host` 表示 REA 在当前操作系统不支持该引擎（例如 Windows 上的
Hopper），不是插件故障，请改用其他引擎；安装教程里也给出了替代方案。

### 2. 工具

![工具页](docs/images/usage/tools.webp)

此页是完整的 REA 工具目录：274 个操作、19 个工具族。每个工具的全部字段见 [PARAMETERS.md](PARAMETERS.md)（中英文切换）。

1. 按工具名或描述搜索，或用工具族下拉框过滤；下方计数显示匹配数量。
2. 选择工具。右侧显示描述、风险提示、可展开的输入 schema，以及按 schema
   生成的 JSON 参数示例。
3. 编辑 JSON。**填入示例** 重新生成示例，**清空** 从 `{}` 开始，**执行**
   调用工具。
4. 在 **执行结果** 查看返回。规范 Evidence 以结构化内容返回，可复制，也可
   之后用 `inspect_analysis_view` 分页读取。
5. **复制 rea_call 示例** 或 **复制 CLI 命令**，在 Agent 或终端中复现同一调用。

原生分析首次导入可能较慢。Ghidra 默认最长 330 秒；按钮会保持等待，插件按
配置的 450 秒工具超时保持调用。

建议先用 `binary_session` 和 `{}` 在不指定目标的情况下验证引擎，再打开目标，
使用 `inspect_artifact`、`analyze_function` 或 `analyze_javascript_application`。

### 3. 客户端

![客户端页](docs/images/usage/clients.webp)

此页把同一个本地 REA 引擎注册到其他厂商的 Agent。

- **REA 技能**：显示 `reverse-engineer-anything` 是否安装及版本。
  **安装 / 刷新技能** 执行 `rea setup --skill`，把工作流写入
  `~/.agents/skills`（或 `$DSH_AGENTS_HOME/skills`）。
- **重新检测** 刷新 `rea doctor` 状态；**为已检测到的客户端注册** 执行
  `rea setup --all-detected`，逐个预览并写入。
- 每行显示客户端 id、注册状态（`未注册` / `未检测到` / `需要刷新` /
  `配置失效`）和配置文件路径。
- **预览变更** 执行 `rea setup --dry-run`，显示完整计划（含备份路径）；
  **注册** 执行 `rea setup --client <id>`，REA 会备份并合并配置，不会覆盖
  其他设置。
- DeepSeek Harness 标记为 **本插件已提供**：它的工具由本 bundle 直接注册，
  再加一个 `mcp__rea__` 注册会重复启动引擎。

只注册实际使用的客户端。每个注册都会启动自己的 REA 进程，而 REA 会话是
有状态的。

### 4. 工作流

![工作流页](docs/images/usage/workflows.png)

REA 内置 6 个引导式调查流程；每个参数的类型、是否必填和说明见 [PARAMETERS.md](PARAMETERS.md#引导式工作流)。流程包括 `investigate_feature`、
`compare_application_versions`、`verify_reconstruction`、`trace_crash`、
`audit_residual_unknowns`、`prepare_bounded_process_capture`。

1. 在左侧选择工作流。
2. 阅读描述与参数说明，必填参数标有 `*`。
3. 输入 JSON 参数（例如 `{"feature": "search"}`），点 **生成工作流**。
4. 把生成的 Markdown 复制到会话中，按步骤执行。

生成的内容是计划而非自动执行：它告诉 Agent 该调用哪些工具，以及如何保留
Evidence 与未知项。

### 5. 设置

![设置页运行时](docs/images/usage/settings-runtime.webp)

![设置页高级项](docs/images/usage/settings-advanced.png)

- **运行时路径**：`rea-agents` 包路径与 Node.js 可执行文件。两项都留空时
  自动查找插件依赖、数据目录运行时或全局 npm 安装。自定义路径适合测试
  特定版本。
- **工具暴露**：
  - `核心工具（推荐）` 直接注册 11 个首跳工具和 4 个调度工具，其余操作通过
    `rea_tools` / `rea_call` 访问。
  - `按工具族` 注册所选工具族中的全部工具。
  - `全部 274 个工具` 会让全部 schema 进入每次请求，约消耗 10 万 tokens；
    仅在确实需要广泛原生发现时使用。
- **超时**：单次工具调用（默认 450000 毫秒）与启动/目录读取
  （默认 120000 毫秒）。
- **加载插件时自动启动引擎**：关闭后可手动在概览页启动。
- **HTTP MCP 端点**：供无法启动 stdio 子进程的 Agent 使用。端点无认证，
  默认监听 `127.0.0.1`，一次只服务一个有状态客户端。仅在可信网络中修改
  监听地址。
- **分析引擎环境变量**：每行 `KEY=VALUE`，只接受 `REA_*`、
  `GHIDRA_INSTALL_DIR`、`HOPPER_LAUNCHER_PATH`、`JAVA_HOME` 及引擎路径变量。
  这些值会传给引擎进程。
- **保存** 应用设置；运行时或暴露范围变化会重启引擎或重新注册工具。

### 6. 日志

![日志页](docs/images/usage/logs.png)

- **调用记录**：最近 MCP 调用的时间、工具、状态与耗时。
- **引擎事件**：REA 进程的结构化 JSON 日志，包括工具完成与状态。
- **stderr**：原始引擎 stderr，适用于引擎在输出结构化事件前就失败的场景。
- **刷新** 重新读取缓冲区；**复制日志** 复制三部分内容用于反馈问题。

### 一次完整调查

```text
1. 概览：确认引擎“运行中”，目标分析引擎可用。
2. 工具：binary_session + {} 验证引擎。
3. 工具：open_binary，参数 {"path": "D:\\apps\\example\\resources\\app.asar"}。
4. 工具：inspect_artifact，参数 {"path": "...", "detail": "summary"}。
5. 工具：筛选 analyze_*，或在 Agent 会话中使用 rea_tools。
6. 工具：get_evidence_bundle 或 inspect_analysis_view 分页读取保留的 Evidence。
```

### 常见问题

| 现象 | 处理 |
|---|---|
| `runtime-missing` | 在概览页安装 REA 运行时，或在设置中填写包/Node 路径 |
| `Node.js ... is not supported` | 把设置中的 Node.js 可执行文件指向受支持的系统 Node.js |
| 引擎长时间停在 `启动中` | 查看日志 → stderr；首次 Ghidra 导入可能需要数分钟 |
| 分析引擎为 `not_configured` | 打开对应安装教程，设置所需环境变量 |
| 客户端注册失败 | 先看“预览变更”，计划里会写明目标文件和备份路径 |
| 侧边栏没有入口 | 刷新 DSH 窗口；客户端 bundle 在启动时加载 |

---

## Related documents

- [README](README.md) · [中文 README](README.zh-CN.md)
- [Architecture](docs/ARCHITECTURE.md) · [HTTP and tool contract](docs/CONTRACT.md) · [Verification](docs/VERIFICATION.md)
