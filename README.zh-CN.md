# dsh-reverse-engine

[使用指南](USAGE.md#简体中文) · [完整参数文档](PARAMETERS.md#简体中文) · [English usage](USAGE.md#english) · [架构](docs/ARCHITECTURE.md)

把 [REA](https://github.com/morluto/rea)（Reverse Engineer Anything）接入
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)：
侧边栏控制台 + Agent 工具桥，用于本机逆向分析。

插件拥有一个本地 REA 引擎（`rea-agents`，MIT 许可），并通过三种方式使用：

- **侧边栏控制台**：引擎与 Node.js 运行时状态、完整 274 个工具的目录与可执行
  JSON 参数编辑、6 个引导式工作流、分析引擎就绪情况与 Windows/macOS/Linux
  逐平台安装教程、实时日志。
- **DeepSeek Harness 工具**：`rea_tools`、`rea_call`、`rea_status`、
  `rea_workflow`，以及 11 个核心 REA 工具的原名注册
  （`binary_session`、`open_binary`、`inspect_artifact`、`analyze_function` 等）。
- **其他厂商 Agent**：为 Claude Code、Codex、Cursor、Gemini CLI、Qwen Code、
  OpenCode、Windsurf、Cline、Zed、Kimi、Goose 等 43 个客户端预览并写入
  `rea setup` 注册；另有可选 HTTP MCP 端点，供无法启动 stdio 子进程的 Agent 使用。

目标文件和分析结果都留在本机，插件不会上传。

## 为什么需要它

REA 自带 CLI、MCP 服务和逐客户端 setup。本插件补齐 DeepSeek Harness 场景：
原生侧边栏工作区、符合 Harness 工具预算的模型工具，以及一个集中查看引擎、
Node.js、技能与分析引擎是否就绪的地方。

本插件是独立集成，不复制、不修改 REA 源码；运行时解析官方发布的
`rea-agents` 包并按其公开 MCP 协议通信。见 [NOTICE](NOTICE)。

## 环境要求

| 要求 | 说明 |
|---|---|
| DeepSeek Harness | 带侧边栏、工具和 connection 服务的 Web profile。 |
| Node.js 22.23.4+ / 24.22.1+ / 26.12.1+ | REA 支持的版本范围。DSH 桌面内置的 Node 版本可能偏低，插件会优先使用系统 Node.js，并在控制台显示实际使用的版本。 |
| REA 引擎 | 作为插件依赖自动安装。若以本地目录方式链接安装，请使用控制台的「安装 REA 运行时」。 |
| 原生分析引擎（可选） | Ghidra 12.x、带 MCP 适配器的 IDA、Hopper（macOS/Linux）或 Kuna。需用户自行安装，插件只报告就绪状态。静态 JavaScript/Electron 分析与多数制品检查不需要原生引擎。 |

## 安装

```bash
# 从 npm 安装
npm install dsh-reverse-engine
# 或：插件 → 添加插件 → 从 npm 安装 → dsh-reverse-engine

# 本地目录
# 插件 → 添加插件 → 选择本目录

# 离线 zip
# 上传 dist/dsh-reverse-engine-v0.1.7.zip，或解压后添加文件夹。
# 该 zip 使用 POSIX 路径；Windows Compress-Archive 生成的 zip 会被上传
# 校验器判定为不安全路径。
```

启用 bundle，新建会话，在左侧边栏打开「逆向工程」。

## 使用

### 侧边栏

- **概览**：引擎状态、REA/Node.js 版本、工具数量、暴露的 schema 体积、技能状态、
  分析引擎就绪情况、最近调用和日志。
- **工具**：按名称、描述或工具族搜索 274 个操作；根据 schema 生成参数示例，
  编辑 JSON 并执行，复制等价的 `rea_call` 或 CLI 命令。
- **客户端**：把同一个引擎注册到其他厂商 Agent。写入前先展示 REA 的 dry-run
  计划；REA 会备份并合并现有配置。
- **工作流**：渲染 REA 内置的引导式调查流程。
- **设置**：运行时路径、工具暴露范围、超时、HTTP 端点、分析引擎环境变量。
- **日志**：调用记录、结构化引擎事件与 stderr。

### 在 Agent 中使用

```text
用 REA 分析这个应用的功能搜索是怎么实现的，目标在
D:\apps\example\resources\app.asar。
```

模型先用 `rea_tools` 搜索，再调用 `rea_call` 或已注册的核心工具。
`reverse-engineer-anything` 技能提供调查方法和 Evidence 规则。

### 工具暴露

| 模式 | 注册内容 | schema 约占用 |
|---|---|---|
| `core`（默认） | 11 个核心工具 + 3 个调度工具 | 约 6k tokens |
| `families` | 所选工具族中的全部工具 | 取决于选择 |
| `all` | 全部 274 个工具 | 约 100k tokens |

任何模式下都可以通过 `rea_tools` 和 `rea_call` 访问全部操作。

## 安全与限制

- REA 在本机运行。原生分析可能启动 Ghidra、IDA、Hopper、调试器或 Frida
  操作用户指定的目标；这些副作用属于 REA，并由其 Evidence 报告。
- HTTP MCP 端点没有认证，默认只监听 `127.0.0.1`，一次服务一个有状态客户端；
  仅在可信网络中绑定其他地址。
- 注册客户端会修改该客户端的配置文件，请先预览；REA 会创建备份。
- 插件不会安装 Node.js、Ghidra、IDA、Hopper、Kuna、Java 或平台 SDK。

## 开发

```bash
npm install          # 安装固定版本的 rea-agents 依赖
npm run check        # 元数据校验 + 测试
node --test tests/*.test.mjs
```

Host 半部分是普通 ESM（`index.js`、`lib/`）；Client 半部分是
`window.__ModuleLoader__` 工厂（`client.js`），无需构建。运行时桥见
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)，HTTP API 见
[docs/CONTRACT.md](docs/CONTRACT.md)。

## 作者

[Zmang-Tech](https://github.com/Zmang-Tech)

## 许可

Apache-2.0。REA 使用 MIT 许可，作为外部依赖使用；见 [NOTICE](NOTICE)。
