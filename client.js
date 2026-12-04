window.__ModuleLoader__.load({
  id: 'dsh-reverse-engine',
  factory(require) {
    'use strict'
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useMemo, useRef } = React

    const NS = 'reverseEngine'
    const PANEL_ID = 'reverse-engine'
    const API = '/api/rea'
    const POLL_MS = 5000
    const TOAST_MS = 4200
    const PARAMETER_DOC_URL = 'https://github.com/Zmang-Tech/dsh-reverse-engine/blob/dev/PARAMETERS.md'

    const ZH = {
      'sidebar.label': '逆向工程',
      'app.title': 'REA 逆向工程',
      'app.subtitle': '本地分析二进制、应用与运行时行为',
      'tab.overview': '概览',
      'tab.tools': '工具',
      'tab.clients': '客户端',
      'tab.workflows': '工作流',
      'tab.settings': '设置',
      'tab.logs': '日志',
      'status.ready': '运行中',
      'status.starting': '启动中',
      'status.stopped': '已停止',
      'status.error': '异常',
      'status.loading': '读取中…',
      'status.offline': '无法连接 Host',
      'action.refresh': '刷新',
      'action.restart': '重启引擎',
      'action.start': '启动引擎',
      'action.stop': '停止引擎',
      'action.copy': '复制',
      'action.copied': '已复制',
      'action.run': '执行',
      'action.running': '执行中…',
      'action.cancel': '取消',
      'action.confirm': '确认',
      'action.close': '关闭',
      'action.save': '保存',
      'action.saving': '保存中…',
      'action.install': '安装',
      'action.check': '检查',
      'action.preview': '预览变更',
      'action.register': '注册',
      'action.refreshStatus': '重新检测',
      'action.generate': '生成工作流',
      'action.fill': '填入示例',
      'action.clear': '清空',
      'overview.engine': '引擎',
      'overview.tools': '工具',
      'overview.families': '工具族',
      'overview.node': 'Node.js',
      'overview.rea': 'REA',
      'overview.clients': 'Agent 客户端',
      'overview.skill': '技能',
      'overview.runtime': '运行时',
      'overview.dataDir': '数据目录',
      'overview.mcp': 'MCP 启动命令',
      'overview.notices': '需要关注',
      'overview.activity': '最近调用',
      'overview.activityEmpty': '还没有调用记录。',
      'overview.logs': '引擎日志',
      'overview.logsEmpty': '暂无日志。',
      'overview.providers': '分析引擎',
      'overview.providersHint': 'Ghidra、IDA、Hopper、Kuna 由用户自行安装配置；插件只读取就绪状态。',
      'overview.providerEmpty': '点击「检查」读取当前分析引擎就绪情况。',
      'providers.showGuide': '安装教程',
      'providers.hideGuide': '收起教程',
      'providers.guideTitle': '安装与配置教程',
      'providers.steps': '安装步骤',
      'providers.commands': '命令',
      'providers.snippets': '配置示例',
      'providers.verify': '验证',
      'providers.notes': '说明与限制',
      'providers.official': '官方网站',
      'providers.docs': 'REA 文档',
      'providers.env': '需要设置',
      'providers.unsupported': '当前平台不支持该引擎，请按步骤中的替代方案操作。',
      'overview.selected': '当前选择',
      'overview.installRuntime': '安装 REA 运行时',
      'overview.installHint': '当前没有找到 rea-agents 包。安装会把固定版本下载到插件数据目录。',
      'overview.installRunning': '正在安装 REA 运行时…',
      'overview.installDone': '运行时安装完成。',
      'overview.installFailed': '运行时安装失败',
      'overview.skillInstalled': '已安装 v{version}',
      'overview.skillMissing': '未安装',
      'overview.skillStale': '需要刷新',
      'overview.exposure': '工具暴露',
      'overview.tokens': '约 {tokens} tokens 的 schema',
      'tools.title': '工具目录',
      'tools.count': '{count} 个操作',
      'tools.search': '搜索工具名或描述…',
      'tools.allFamilies': '全部工具族',
      'tools.empty': '没有匹配的工具。换一个关键词，或选择其他工具族。',
      'tools.noSelection': '从左侧选择一个工具，查看参数并执行。',
      'tools.schema': '输入参数 schema',
      'tools.parameters': '参数列表',
      'tools.fullParameterDoc': '完整参数文档',
      'tools.paramName': '参数',
      'tools.paramType': '类型',
      'tools.paramRequired': '必填',
      'tools.paramDescription': '说明',
      'tools.paramExample': '示例',
      'tools.requiredYes': '是',
      'tools.requiredNo': '否',
      'tools.noParameters': '该工具没有参数，传 {} 即可。',
      'tools.args': '参数（JSON）',
      'tools.argsError': '参数必须是有效的 JSON 对象',
      'tools.result': '执行结果',
      'tools.resultEmpty': '执行结果会显示在这里。',
      'tools.copyCall': '复制 rea_call 示例',
      'tools.copyCli': '复制 CLI 命令',
      'tools.family': '工具族',
      'tools.readOnly': '只读',
      'tools.destructive': '可能修改目标',
      'tools.loading': '正在加载工具目录…',
      'tools.longHint': '原生分析首次导入可能需要数分钟（Ghidra 默认最长 330 秒），请耐心等待。',
      'clients.title': 'Agent 客户端',
      'clients.hint': '把同一个本地 REA 引擎注册到其他厂商的 Agent。所有写入都会先预览，再由 REA 备份并合并配置。',
      'clients.detected': '检测到 {count} 个',
      'clients.registered': '已注册 {count} 个',
      'clients.notDetected': '未检测到',
      'clients.missing': '未注册',
      'clients.registeredState': '已注册',
      'clients.stale': '需要刷新',
      'clients.invalid': '配置失效',
      'clients.builtin': '本插件已提供',
      'clients.builtinHint': 'DeepSeek Harness 由本插件直接注册工具，无需再添加 mcp__rea__ 注册。',
      'clients.registerDetected': '为已检测到的客户端注册',
      'clients.registerDetectedHint': '运行 rea setup --all-detected，会依次预览并写入每个检测到的客户端。',
      'clients.skill': 'REA 技能',
      'clients.skillHint': '把 reverse-engineer-anything 工作流安装到 ~/.agents/skills，供本机所有 Agent 读取。',
      'clients.skillRefresh': '安装 / 刷新技能',
      'clients.plan': '变更计划',
      'clients.planEmpty': '没有返回计划。',
      'clients.confirmTitle': '确认写入客户端配置？',
      'clients.confirmBody': '将运行 rea setup --client {client}。REA 会先备份现有配置，再合并 REA 条目；不会覆盖其他设置。',
      'clients.working': '正在处理配置…',
      'clients.noDetected': '当前没有检测到其他已安装的客户端。安装对应 CLI 后重新检测。',
      'clients.configPath': '配置文件',
      'clients.search': '搜索客户端…',
      'workflows.title': '引导式工作流',
      'workflows.hint': 'REA 内置的调查流程。生成后可复制到会话里，按步骤驱动工具。',
      'workflows.args': '参数（JSON）',
      'workflows.result': '工作流内容',
      'workflows.empty': '选择一个工作流并生成内容。',
      'workflows.argumentsTitle': '参数',
      'settings.title': '设置',
      'settings.runtime': '运行时路径',
      'settings.reaPath': 'rea-agents 包路径',
      'settings.reaPathHint': '留空自动查找：插件依赖、数据目录运行时、全局 npm 安装。',
      'settings.nodePath': 'Node.js 可执行文件',
      'settings.nodePathHint': 'REA 需要 Node.js 22.23.4+ / 24.22.1+ / 26.12.1+；DSH 桌面内置的 Node 版本可能不满足。',
      'settings.exposure': '工具暴露',
      'settings.exposureCore': '核心工具（推荐）',
      'settings.exposureCoreHint': '直接注册 11 个核心工具；其余通过 rea_tools / rea_call 访问。',
      'settings.exposureFamilies': '按工具族',
      'settings.exposureFamiliesHint': '只注册所选工具族中的全部工具。',
      'settings.exposureAll': '全部 274 个工具',
      'settings.exposureAllHint': '全部 schema 会进入每次请求，消耗大量上下文；仅在明确需要时使用。',
      'settings.families': '工具族',
      'settings.timeouts': '超时',
      'settings.callTimeout': '单次工具调用（毫秒）',
      'settings.startupTimeout': '启动与目录读取（毫秒）',
      'settings.connectOnStart': '加载插件时自动启动引擎',
      'settings.http': 'HTTP MCP 端点',
      'settings.httpHint': '给无法启动 stdio 子进程的 Agent 使用。端点无认证，默认只监听 127.0.0.1，一次只服务一个客户端。',
      'settings.httpEnable': '启用 HTTP 端点',
      'settings.httpHost': '监听地址',
      'settings.httpPort': '端口（0 表示随机）',
      'settings.httpUrl': '端点 URL',
      'settings.env': '分析引擎环境变量',
      'settings.envHint': '每行 KEY=VALUE，例如 GHIDRA_INSTALL_DIR=D:\\ghidra。只接受 REA_*、GHIDRA_INSTALL_DIR、HOPPER_LAUNCHER_PATH、JAVA_HOME 等白名单变量。',
      'settings.saved': '设置已保存。',
      'settings.restartNeeded': '运行时或暴露范围变化后，工具会重新注册。',
      'settings.nodeWarning': '当前 Node.js 不满足 REA 要求：{reason}',
      'logs.title': '日志',
      'logs.activity': '调用记录',
      'logs.events': '引擎事件',
      'logs.stderr': 'stderr',
      'logs.empty': '暂无日志。',
      'logs.copy': '复制日志',
      'error.title': '操作失败',
      'error.retry': '重试',
      'time.seconds': '{value} 秒',
      'time.minutes': '{value} 分 {rest} 秒',
    }

    const EN = {
      'sidebar.label': 'Reverse engineering',
      'app.title': 'REA reverse engineering',
      'app.subtitle': 'Analyze binaries, applications, and runtime behavior locally',
      'tab.overview': 'Overview',
      'tab.tools': 'Tools',
      'tab.clients': 'Clients',
      'tab.workflows': 'Workflows',
      'tab.settings': 'Settings',
      'tab.logs': 'Logs',
      'status.ready': 'Running',
      'status.starting': 'Starting',
      'status.stopped': 'Stopped',
      'status.error': 'Error',
      'status.loading': 'Loading…',
      'status.offline': 'Host unreachable',
      'action.refresh': 'Refresh',
      'action.restart': 'Restart engine',
      'action.start': 'Start engine',
      'action.stop': 'Stop engine',
      'action.copy': 'Copy',
      'action.copied': 'Copied',
      'action.run': 'Run',
      'action.running': 'Running…',
      'action.cancel': 'Cancel',
      'action.confirm': 'Confirm',
      'action.close': 'Close',
      'action.save': 'Save',
      'action.saving': 'Saving…',
      'action.install': 'Install',
      'action.check': 'Check',
      'action.preview': 'Preview changes',
      'action.register': 'Register',
      'action.refreshStatus': 'Detect again',
      'action.generate': 'Generate workflow',
      'action.fill': 'Fill example',
      'action.clear': 'Clear',
      'overview.engine': 'Engine',
      'overview.tools': 'Tools',
      'overview.families': 'Families',
      'overview.node': 'Node.js',
      'overview.rea': 'REA',
      'overview.clients': 'Agent clients',
      'overview.skill': 'Skill',
      'overview.runtime': 'Runtime',
      'overview.dataDir': 'Data directory',
      'overview.mcp': 'MCP launch command',
      'overview.notices': 'Needs attention',
      'overview.activity': 'Recent calls',
      'overview.activityEmpty': 'No tool calls yet.',
      'overview.logs': 'Engine log',
      'overview.logsEmpty': 'No log lines yet.',
      'overview.providers': 'Analysis providers',
      'overview.providersHint': 'Ghidra, IDA, Hopper, and Kuna are installed and configured by the user; the plugin only reports readiness.',
      'overview.providerEmpty': 'Select Check to read the current provider readiness.',
      'providers.showGuide': 'Installation guide',
      'providers.hideGuide': 'Hide guide',
      'providers.guideTitle': 'Install and configure',
      'providers.steps': 'Steps',
      'providers.commands': 'Commands',
      'providers.snippets': 'Configuration',
      'providers.verify': 'Verify',
      'providers.notes': 'Notes and limits',
      'providers.official': 'Official site',
      'providers.docs': 'REA docs',
      'providers.env': 'Environment',
      'providers.unsupported': 'This engine is not supported on this platform; follow the alternative in the steps.',
      'overview.selected': 'Selected',
      'overview.installRuntime': 'Install REA runtime',
      'overview.installHint': 'The rea-agents package was not found. Installing downloads the pinned release into the plugin data directory.',
      'overview.installRunning': 'Installing the REA runtime…',
      'overview.installDone': 'Runtime installed.',
      'overview.installFailed': 'Runtime installation failed',
      'overview.skillInstalled': 'Installed v{version}',
      'overview.skillMissing': 'Not installed',
      'overview.skillStale': 'Refresh needed',
      'overview.exposure': 'Tool exposure',
      'overview.tokens': 'about {tokens} tokens of schema',
      'tools.title': 'Tool catalog',
      'tools.count': '{count} operations',
      'tools.search': 'Search tool names or descriptions…',
      'tools.allFamilies': 'All families',
      'tools.empty': 'No tool matched. Try another word or family.',
      'tools.noSelection': 'Select a tool on the left to inspect its arguments and run it.',
      'tools.schema': 'Input schema',
      'tools.parameters': 'Parameters',
      'tools.fullParameterDoc': 'Full parameter reference',
      'tools.paramName': 'Parameter',
      'tools.paramType': 'Type',
      'tools.paramRequired': 'Required',
      'tools.paramDescription': 'Description',
      'tools.paramExample': 'Example',
      'tools.requiredYes': 'yes',
      'tools.requiredNo': 'no',
      'tools.noParameters': 'This tool takes no parameters; pass {}.',
      'tools.args': 'Arguments (JSON)',
      'tools.argsError': 'Arguments must be a valid JSON object',
      'tools.result': 'Result',
      'tools.resultEmpty': 'Run the tool to see its result here.',
      'tools.copyCall': 'Copy rea_call example',
      'tools.copyCli': 'Copy CLI command',
      'tools.family': 'Family',
      'tools.readOnly': 'Read-only',
      'tools.destructive': 'May modify the target',
      'tools.loading': 'Loading the tool catalog…',
      'tools.longHint': 'A cold native import can take minutes (Ghidra allows up to 330 seconds by default). Wait for the result.',
      'clients.title': 'Agent clients',
      'clients.hint': 'Register the same local REA engine with agents from other vendors. Every write is previewed first, and REA backs up and merges the configuration.',
      'clients.detected': '{count} detected',
      'clients.registered': '{count} registered',
      'clients.notDetected': 'Not detected',
      'clients.missing': 'Not registered',
      'clients.registeredState': 'Registered',
      'clients.stale': 'Needs refresh',
      'clients.invalid': 'Invalid',
      'clients.builtin': 'Provided by this plugin',
      'clients.builtinHint': 'DeepSeek Harness gets its tools from this plugin directly; an extra mcp__rea__ registration is unnecessary.',
      'clients.registerDetected': 'Register every detected client',
      'clients.registerDetectedHint': 'Runs rea setup --all-detected and previews each detected client in turn.',
      'clients.skill': 'REA skill',
      'clients.skillHint': 'Install the reverse-engineer-anything workflow under ~/.agents/skills for every agent on this machine.',
      'clients.skillRefresh': 'Install / refresh skill',
      'clients.plan': 'Change plan',
      'clients.planEmpty': 'No plan was returned.',
      'clients.confirmTitle': 'Write this client configuration?',
      'clients.confirmBody': 'rea setup --client {client} will run. REA backs up the existing file and merges only its own entry; other settings are preserved.',
      'clients.working': 'Updating client configuration…',
      'clients.noDetected': 'No other installed client was detected. Install its CLI, then detect again.',
      'clients.configPath': 'Config file',
      'clients.search': 'Search clients…',
      'workflows.title': 'Guided workflows',
      'workflows.hint': 'REA ships investigation recipes. Generate one and paste it into a session to drive the tools step by step.',
      'workflows.args': 'Arguments (JSON)',
      'workflows.result': 'Workflow content',
      'workflows.empty': 'Select a workflow and generate it.',
      'workflows.argumentsTitle': 'Arguments',
      'settings.title': 'Settings',
      'settings.runtime': 'Runtime paths',
      'settings.reaPath': 'rea-agents package path',
      'settings.reaPathHint': 'Leave empty to resolve the plugin dependency, the data-directory runtime, then a global npm install.',
      'settings.nodePath': 'Node.js executable',
      'settings.nodePathHint': 'REA needs Node.js 22.23.4+ / 24.22.1+ / 26.12.1+. The Node.js inside DSH Desktop may be too old.',
      'settings.exposure': 'Tool exposure',
      'settings.exposureCore': 'Core tools (recommended)',
      'settings.exposureCoreHint': 'Register 11 core tools directly; reach the rest through rea_tools / rea_call.',
      'settings.exposureFamilies': 'Selected families',
      'settings.exposureFamiliesHint': 'Register every tool in the chosen families.',
      'settings.exposureAll': 'All 274 tools',
      'settings.exposureAllHint': 'Every schema enters every request and costs a lot of context. Use only when required.',
      'settings.families': 'Families',
      'settings.timeouts': 'Timeouts',
      'settings.callTimeout': 'Tool call (ms)',
      'settings.startupTimeout': 'Startup and catalog (ms)',
      'settings.connectOnStart': 'Start the engine when the plugin loads',
      'settings.http': 'HTTP MCP endpoint',
      'settings.httpHint': 'For agents that cannot spawn a stdio child. The endpoint has no authentication, listens on 127.0.0.1 by default, and serves one client at a time.',
      'settings.httpEnable': 'Enable the HTTP endpoint',
      'settings.httpHost': 'Listen address',
      'settings.httpPort': 'Port (0 picks an ephemeral one)',
      'settings.httpUrl': 'Endpoint URL',
      'settings.env': 'Analysis provider environment',
      'settings.envHint': 'One KEY=VALUE per line, for example GHIDRA_INSTALL_DIR=D:\\ghidra. Only allow-listed REA_*, GHIDRA_INSTALL_DIR, HOPPER_LAUNCHER_PATH, JAVA_HOME, and provider path variables are accepted.',
      'settings.saved': 'Settings saved.',
      'settings.restartNeeded': 'Changing the runtime or exposure re-registers the agent tools.',
      'settings.nodeWarning': 'The detected Node.js does not satisfy REA: {reason}',
      'logs.title': 'Logs',
      'logs.activity': 'Tool calls',
      'logs.events': 'Engine events',
      'logs.stderr': 'stderr',
      'logs.empty': 'No log lines yet.',
      'logs.copy': 'Copy logs',
      'error.title': 'Operation failed',
      'error.retry': 'Retry',
      'time.seconds': '{value}s',
      'time.minutes': '{value}m {rest}s',
    }

    const CSS = `
.re-page { flex: 1 1 auto; height: 100%; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: var(--dsh-frame-top-clearance, 48px) 32px 56px; box-sizing: border-box; color: var(--dsw-alias-label-primary); }
.re-inner { max-width: 1180px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; container-type: inline-size; }
.re-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.re-titlebar { display: flex; align-items: center; gap: 12px; min-width: 0; }
.re-logo { width: 40px; height: 40px; flex: none; border-radius: 11px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l2); display: flex; align-items: center; justify-content: center; color: var(--dsw-alias-brand-primary); }
.re-title { margin: 0; font-size: 19px; line-height: 26px; font-weight: 600; }
.re-subtitle { margin: 2px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.re-header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.re-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--dsw-alias-border-l1); overflow-x: auto; scrollbar-width: none; }
.re-tabs::-webkit-scrollbar { display: none; }
.re-tab { appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 18px; padding: 9px 12px 10px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.re-tab:hover { color: var(--dsw-alias-label-primary); }
.re-tab[aria-selected="true"] { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.re-tab-count { font-size: 11px; line-height: 16px; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); }
.re-card { background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 12px; overflow: hidden; }
.re-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 17px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex-wrap: wrap; }
.re-card-title { margin: 0; font-size: 14px; font-weight: 600; }
.re-card-sub { margin: 2px 0 0; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.re-card-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.re-card-body { padding: 16px 17px; }
.re-btn { appearance: none; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-radius: 8px; padding: 7px 13px; font-size: 13px; line-height: 18px; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 6px; }
.re-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.re-btn:disabled { opacity: .55; cursor: not-allowed; }
.re-btn-primary { background: var(--dsw-alias-button-primary-fill); border-color: transparent; color: var(--dsw-alias-label-primary-inverted); font-weight: 600; }
.re-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); color: var(--dsw-alias-label-primary-inverted); }
.re-btn-danger { color: var(--dsw-alias-state-error-primary); }
.re-btn-sm { padding: 4px 9px; font-size: 12px; border-radius: 7px; }
.re-btn-ghost { background: transparent; border-color: transparent; color: var(--dsw-alias-label-secondary); }
.re-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.re-chip { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 3px 9px; font-size: 12px; line-height: 16px; border: 0.5px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); white-space: nowrap; }
.re-chip-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: none; }
.re-chip[data-tone="success"] { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
.re-chip[data-tone="success"] .re-chip-dot { background: var(--dsw-alias-state-success-primary); }
.re-chip[data-tone="error"] { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.re-chip[data-tone="error"] .re-chip-dot { background: var(--dsw-alias-state-error-primary); }
.re-chip[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary); border-color: var(--dsw-alias-state-warn-primary); }
.re-chip[data-tone="warn"] .re-chip-dot { background: var(--dsw-alias-state-warn-primary); }
.re-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.re-metric { border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 11px 13px; background: var(--dsw-alias-bg-layer-2); min-width: 0; }
.re-metric-label { font-size: 12px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
.re-metric-value { margin-top: 4px; font-size: 17px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.re-metric-note { margin-top: 2px; font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.re-kv { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px 20px; }
.re-kv-item { min-width: 0; }
.re-kv-label { font-size: 12px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
.re-kv-value { margin-top: 3px; font-size: 13px; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.re-hint { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.re-error { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
.re-banner { border: 1px solid var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); background: var(--dsw-alias-bg-layer-2); border-radius: 9px; padding: 8px 12px; font-size: 12px; line-height: 18px; }
.re-banner[data-level="error"] { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.re-banner[data-level="info"] { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.re-notices { display: flex; flex-direction: column; gap: 8px; }
.re-input, .re-select, .re-textarea { width: 100%; box-sizing: border-box; border-radius: 8px; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; font-family: inherit; outline: none; padding: 7px 10px; }
.re-input, .re-select { height: 34px; }
.re-textarea { min-height: 120px; resize: vertical; line-height: 19px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.re-input:focus, .re-select:focus, .re-textarea:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 25%, transparent); }
.re-field { display: flex; flex-direction: column; gap: 5px; }
.re-label { font-size: 12px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.re-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.re-form-wide { grid-column: 1 / -1; }
.re-radio-row { display: flex; flex-direction: column; gap: 8px; }
.re-radio { display: flex; gap: 9px; align-items: flex-start; border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 9px; padding: 10px 12px; cursor: pointer; background: var(--dsw-alias-bg-layer-2); }
.re-radio[data-checked="true"] { border-color: var(--dsw-alias-brand-primary); }
.re-radio input { margin-top: 3px; accent-color: var(--dsw-alias-brand-primary); }
.re-radio-title { font-size: 13px; font-weight: 500; }
.re-radio-hint { margin-top: 2px; font-size: 12px; line-height: 17px; color: var(--dsw-alias-label-tertiary); }
.re-checks { display: flex; flex-wrap: wrap; gap: 6px; }
.re-check { display: inline-flex; align-items: center; gap: 6px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 999px; padding: 4px 10px; font-size: 12px; cursor: pointer; background: var(--dsw-alias-bg-layer-2); }
.re-check[data-checked="true"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.re-check input { accent-color: var(--dsw-alias-brand-primary); }
.re-toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.re-toolbar .re-input { max-width: 340px; }
.re-split { display: grid; grid-template-columns: minmax(280px, 380px) minmax(0, 1fr); gap: 14px; align-items: start; }
.re-list { border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; display: flex; flex-direction: column; max-height: 620px; }
.re-list-head { padding: 10px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); display: flex; flex-direction: column; gap: 8px; background: var(--dsw-alias-bg-layer-2); }
.re-list-scroll { overflow-y: auto; min-height: 160px; }
.re-row { width: 100%; appearance: none; border: 0; border-bottom: 0.5px solid var(--dsw-alias-border-l1); background: transparent; text-align: left; padding: 9px 12px; cursor: pointer; font: inherit; color: inherit; display: block; }
.re-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.re-row[aria-current="true"] { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.re-row-name { font-size: 13px; line-height: 18px; font-weight: 500; display: flex; align-items: center; gap: 6px; }
.re-row-desc { margin-top: 2px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.re-family { font-size: 10px; line-height: 15px; padding: 0 5px; border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); border: 0.5px solid var(--dsw-alias-border-l1); flex: none; }
.re-empty { padding: 26px; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 13px; }
.re-pre { margin: 0; padding: 11px 13px; border-radius: 9px; border: 0.5px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 460px; overflow: auto; }
.re-pre-short { max-height: 260px; }
.re-stack { display: flex; flex-direction: column; gap: 12px; }
.re-details { border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 9px; padding: 8px 12px; background: var(--dsw-alias-bg-layer-2); }
.re-details summary { cursor: pointer; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.re-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.re-table th { text-align: left; font-weight: 500; color: var(--dsw-alias-label-tertiary); padding: 7px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); white-space: nowrap; }
.re-table td { padding: 7px 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); vertical-align: top; }
.re-table tr:last-child td { border-bottom: 0; }
.re-client { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; padding: 11px 14px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); align-items: center; }
.re-client:last-child { border-bottom: 0; }
.re-client-name { font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.re-client-id { font-size: 11px; color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.re-client-path { margin-top: 2px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.re-client-actions { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
.re-spin { width: 13px; height: 13px; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l3); border-top-color: var(--dsw-alias-brand-primary); animation: re-rotate .8s linear infinite; display: inline-block; }
@keyframes re-rotate { to { transform: rotate(360deg) } }
.re-overlay { position: fixed; inset: 0; background: var(--dsw-alias-bg-mask-1, rgba(0,0,0,.45)); backdrop-filter: var(--dsw-mask-blur, blur(2px)); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 70; }
.re-dialog { width: 100%; max-width: 640px; max-height: 82vh; display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 13px; box-shadow: 0 18px 50px rgba(0,0,0,.35); }
.re-dialog-head { padding: 16px 18px 10px; }
.re-dialog-title { margin: 0 0 6px; font-size: 16px; font-weight: 600; }
.re-dialog-body { padding: 0 18px; overflow: auto; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.re-dialog-actions { padding: 14px 18px 16px; display: flex; justify-content: flex-end; gap: 8px; }
.re-toast { position: fixed; right: 22px; bottom: 22px; z-index: 80; max-width: 380px; border-radius: 9px; padding: 9px 13px; font-size: 13px; line-height: 18px; background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); box-shadow: 0 8px 26px rgba(0,0,0,.28); }
.re-toast[data-tone="error"] { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.re-toast[data-tone="success"] { border-color: var(--dsw-alias-state-success-primary); }
.re-toast[data-tone="warn"] { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); }
.re-log { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 17px; }
.re-log-row { display: grid; grid-template-columns: 76px 62px minmax(0, 1fr); gap: 8px; padding: 3px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.re-log-time { color: var(--dsw-alias-label-caption); white-space: nowrap; overflow: hidden; }
.re-log-level[data-level="error"] { color: var(--dsw-alias-state-error-primary); }
.re-log-level[data-level="warn"] { color: var(--dsw-alias-state-warn-primary); }
.re-log-level { color: var(--dsw-alias-label-tertiary); }
.re-log-msg { min-width: 0; overflow-wrap: anywhere; color: var(--dsw-alias-label-secondary); }
.re-guide { margin-top: 10px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); padding: 12px 14px; }
.re-guide-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.re-guide-title { font-size: 13px; font-weight: 600; }
.re-guide-req { margin: 4px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.re-guide-tabs { display: flex; gap: 4px; margin: 10px 0 6px; flex-wrap: wrap; }
.re-guide-tab { appearance: none; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); border-radius: 7px; padding: 4px 10px; font: inherit; font-size: 12px; cursor: pointer; }
.re-guide-tab[aria-selected="true"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); font-weight: 600; }
.re-guide-section { margin-top: 10px; }
.re-guide-label { margin: 0 0 5px; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.re-guide-list { margin: 0; padding-left: 20px; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); }
.re-guide-list li { margin-bottom: 5px; }
.re-guide-notes { margin: 0; padding-left: 18px; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-tertiary); }
.re-cmd { border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 8px; margin-top: 6px; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }
.re-cmd-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 9px; background: var(--dsw-alias-bg-layer-2); font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.re-cmd-body { margin: 0; padding: 8px 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); white-space: pre-wrap; overflow-wrap: anywhere; }
.re-link { color: var(--dsw-alias-link); text-decoration: none; font-size: 12px; }
.re-link:hover { text-decoration: underline; }
.re-guide-links { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 8px; }
.re-provider-list { display: flex; flex-direction: column; margin-top: 6px; }
.re-provider-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 9px 0; border-top: 0.5px solid var(--dsw-alias-border-l1); }
.re-provider-main { min-width: 0; }
.re-provider-name { font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.re-provider-status { font-size: 11px; font-weight: 400; color: var(--dsw-alias-label-tertiary); }
.re-provider-actions { flex: none; }
.re-param-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
.re-param-wrap { overflow-x: auto; border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 8px; }
.re-param-table { width: 100%; border-collapse: collapse; font-size: 11.5px; line-height: 16px; }
.re-param-table th { text-align: left; padding: 6px 8px; color: var(--dsw-alias-label-tertiary); font-weight: 500; background: var(--dsw-alias-bg-layer-2); white-space: nowrap; }
.re-param-table td { padding: 6px 8px; border-top: 0.5px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); vertical-align: top; }
.re-param-name { color: var(--dsw-alias-label-primary); font-size: 11px; }
.re-param-allowed { margin-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; overflow-wrap: anywhere; }
.re-param-table code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10.5px; }
.re-footer { display: flex; justify-content: space-between; gap: 12px; color: var(--dsw-alias-label-caption); font-size: 11px; line-height: 16px; flex-wrap: wrap; }
.re-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.re-skeleton { height: 180px; border-radius: 12px; background: var(--dsw-alias-bg-layer-2); animation: re-pulse 1.4s ease-in-out infinite; }
@keyframes re-pulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
@media (max-width: 900px) { .re-split { grid-template-columns: 1fr; } .re-list { max-height: 380px; } }
@media (max-width: 640px) {
  .re-page { padding: var(--dsh-frame-top-clearance, 44px) 14px 44px; }
  .re-client { grid-template-columns: 1fr; }
  .re-client-actions { justify-content: flex-start; }
  .re-toolbar .re-input { max-width: none; flex: 1 1 180px; }
}
`

    function translate(dict, key, params) {
      let value = dict[key] ?? key
      if (params) {
        for (const name of Object.keys(params)) value = value.split('{' + name + '}').join(String(params[name]))
      }
      return value
    }

    function api(path, options) {
      return fetch(API + path, {
        method: options?.method ?? 'GET',
        headers: options?.body ? { 'content-type': 'application/json' } : undefined,
        body: options?.body ? JSON.stringify(options.body) : undefined,
        cache: 'no-store',
      }).then(async response => {
        let data = null
        try {
          data = await response.json()
        } catch {
          data = null
        }
        if (!response.ok || !data || data.ok === false) {
          const message = data?.error?.message || 'HTTP ' + response.status
          const error = new Error(message)
          error.code = data?.error?.code || 'http-' + response.status
          throw error
        }
        return data
      })
    }

    function formatTime(value) {
      if (!value) return '—'
      try {
        return new Date(value).toLocaleTimeString()
      } catch {
        return String(value)
      }
    }

    function formatDuration(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms)) return '—'
      if (ms < 1000) return ms + ' ms'
      const seconds = Math.round(ms / 100) / 10
      return seconds + ' s'
    }

    function formatNumber(value) {
      return typeof value === 'number' ? value.toLocaleString() : '—'
    }

    function preferredLanguageIsChinese() {
      const language = typeof navigator !== 'undefined' ? String(navigator.language ?? '') : ''
      return /^zh/i.test(language)
    }

    function pickLocalized(value) {
      if (value === null || value === undefined) return ''
      if (typeof value === 'string') return value
      return preferredLanguageIsChinese() ? (value.zh ?? value.en ?? '') : (value.en ?? value.zh ?? '')
    }

    function detectPlatform() {
      const platform = typeof navigator !== 'undefined' ? String(navigator.platform ?? '') + ' ' + String(navigator.userAgent ?? '') : ''
      if (/win/i.test(platform)) return 'windows'
      if (/mac|darwin/i.test(platform)) return 'macos'
      return 'linux'
    }

    function copyText(value) {
      if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(String(value))
      const area = document.createElement('textarea')
      area.value = String(value)
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      try {
        document.execCommand('copy')
      } finally {
        document.body.removeChild(area)
      }
      return Promise.resolve()
    }

    function sampleValue(schema, depth) {
      if (!schema || typeof schema !== 'object' || depth > 3) return null
      if (Array.isArray(schema.anyOf) && schema.anyOf.length) return sampleValue(schema.anyOf[0], depth)
      if (Array.isArray(schema.oneOf) && schema.oneOf.length) return sampleValue(schema.oneOf[0], depth)
      if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0]
      if (schema.type === 'object' || schema.properties) {
        const value = {}
        const properties = schema.properties ?? {}
        const required = new Set(Array.isArray(schema.required) ? schema.required : [])
        let count = 0
        for (const key of Object.keys(properties)) {
          if (!required.has(key) && count >= 8) continue
          value[key] = sampleValue(properties[key], depth + 1)
          count += 1
          if (count >= 14) break
        }
        return value
      }
      if (schema.type === 'array') return []
      if (schema.type === 'integer' || schema.type === 'number') return 0
      if (schema.type === 'boolean') return false
      if (schema.type === 'null') return null
      if (typeof schema.default !== 'undefined') return schema.default
      return ''
    }

    function timeAgo(value) {
      if (!value) return '—'
      const delta = Date.now() - new Date(value).getTime()
      if (!Number.isFinite(delta)) return '—'
      if (delta < 60_000) return Math.max(0, Math.round(delta / 1000)) + 's'
      if (delta < 3_600_000) return Math.round(delta / 60_000) + 'm'
      return Math.round(delta / 3_600_000) + 'h'
    }

    function Icon(props) {
      const name = props.name
      const paths = {
        refresh: h('path', { d: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7' }),
        play: h('path', { d: 'M8 5.5v13l10-6.5z' }),
        stop: h('rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 }),
        copy: h('path', { d: 'M9 9h9v11H9zM6 15H5V4h11v1' }),
        check: h('path', { d: 'M5 12.5 9.5 17 19 6.5' }),
        search: h('path', { d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5 21 21' }),
        warning: h('path', { d: 'M12 4 3 20h18zM12 9v5M12 17.2v.3' }),
        external: h('path', { d: 'M14 4h6v6M20 4l-8 8M18 14v5H5V6h5' }),
        chevron: h('path', { d: 'm9 6 6 6-6 6' }),
        terminal: h('path', { d: 'M4 5h16v14H4zM7 9l3 3-3 3M12 15h5' }),
        chip: h('path', { d: 'M8 8h8v8H8zM12 3v2M12 19v2M3 12h2M19 12h2' }),
      }
      return h('svg', {
        width: props.size ?? 16,
        height: props.size ?? 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        style: { display: 'block', flex: 'none' },
      }, paths[name] ?? paths.chip)
    }

    function Chip(props) {
      return h('span', { className: 're-chip', 'data-tone': props.tone },
        props.dot === false ? null : h('span', { className: 're-chip-dot', 'aria-hidden': 'true' }),
        props.children)
    }

    function Card(props) {
      return h('section', { className: 're-card' },
        props.title !== undefined || props.actions
          ? h('div', { className: 're-card-head' },
              h('div', null,
                props.title !== undefined ? h('h2', { className: 're-card-title' }, props.title) : null,
                props.subtitle ? h('p', { className: 're-card-sub' }, props.subtitle) : null),
              props.actions ? h('div', { className: 're-card-actions' }, props.actions) : null)
          : null,
        h('div', { className: props.bodyClass ?? 're-card-body' }, props.children))
    }

    function Button(props) {
      return h('button', {
        type: props.type ?? 'button',
        className: 're-btn' + (props.variant === 'primary' ? ' re-btn-primary' : props.variant === 'danger' ? ' re-btn-danger' : props.variant === 'ghost' ? ' re-btn-ghost' : '') + (props.small ? ' re-btn-sm' : ''),
        disabled: props.disabled,
        onClick: props.onClick,
        title: props.title,
      }, props.busy ? h('span', { className: 're-spin', 'aria-hidden': 'true' }) : props.icon ? h(Icon, { name: props.icon }) : null, props.children)
    }

    function Field(props) {
      return h('div', { className: 're-field' + (props.wide ? ' re-form-wide' : '') },
        h('label', { className: 're-label', htmlFor: props.id }, props.label),
        props.children,
        props.hint ? h('p', { className: 're-hint' }, props.hint) : null)
    }

    function ConfirmDialog(props) {
      const confirmRef = useRef(null)
      useEffect(() => {
        confirmRef.current?.focus()
        const onKey = event => {
          if (event.key === 'Escape') props.onCancel()
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
      }, [props.onCancel])
      return h('div', { className: 're-overlay', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !props.busy) props.onCancel() } },
        h('div', { className: 're-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 're-confirm-title' },
          h('div', { className: 're-dialog-head' }, h('h2', { className: 're-dialog-title', id: 're-confirm-title' }, props.title)),
          h('div', { className: 're-dialog-body' }, props.children),
          h('div', { className: 're-dialog-actions' },
            h(Button, { onClick: props.onCancel, disabled: props.busy }, props.cancelLabel ?? '取消'),
            h(Button, { variant: 'primary', onClick: props.onConfirm, disabled: props.busy, busy: props.busy }, props.confirmLabel ?? '确认'))))
    }

    function Notice(props) {
      return h('div', { className: 're-banner', 'data-level': props.level, role: props.level === 'error' ? 'alert' : 'status' }, props.children)
    }

    function ToolRow(props) {
      return h('button', {
        type: 'button',
        className: 're-row',
        'aria-current': props.active ? 'true' : undefined,
        onClick: props.onClick,
      },
        h('span', { className: 're-row-name' },
          h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, props.tool.name),
          h('span', { className: 're-family' }, props.tool.family)),
        h('span', { className: 're-row-desc' }, props.tool.title || props.tool.description))
    }

    function schemaTypeLabel(schema) {
      if (!schema || typeof schema !== 'object') return 'any'
      if (Array.isArray(schema.enum)) return 'string'
      if (Array.isArray(schema.anyOf)) return [...new Set(schema.anyOf.map(item => schemaTypeLabel(item)))].join(' | ')
      if (Array.isArray(schema.oneOf)) return [...new Set(schema.oneOf.map(item => schemaTypeLabel(item)))].join(' | ')
      if (schema.type === 'array') return 'array'
      if (schema.type === 'object' || schema.properties) return 'object'
      return schema.type ?? 'any'
    }

    function schemaAllowed(schema) {
      const parts = []
      if (Array.isArray(schema?.enum)) parts.push('enum: ' + schema.enum.join(', '))
      if (schema?.const !== undefined) parts.push('const: ' + JSON.stringify(schema.const))
      if (schema?.default !== undefined) parts.push('default: ' + JSON.stringify(schema.default))
      if (typeof schema?.minimum === 'number' || typeof schema?.maximum === 'number') parts.push('range: ' + (schema.minimum ?? '-∞') + '..' + (schema.maximum ?? '∞'))
      if (typeof schema?.pattern === 'string') parts.push('pattern: ' + schema.pattern)
      return parts.join('; ')
    }

    function schemaRows(schema, required = new Set(), prefix = '', depth = 0) {
      const rows = []
      for (const [name, property] of Object.entries(schema?.properties ?? {})) {
        const fullName = prefix ? prefix + '.' + name : name
        rows.push({
          name: fullName,
          type: schemaTypeLabel(property),
          required: required.has(name),
          allowed: schemaAllowed(property),
          example: JSON.stringify(sampleValue(property, 0)),
          description: property?.description ?? '',
        })
        if (depth < 1 && property?.type === 'object' && property.properties) {
          rows.push(...schemaRows(property, new Set(property.required ?? []), fullName, depth + 1))
        }
      }
      return rows
    }

    function ParameterTable(props) {
      const { t, rows } = props
      if (!rows?.length) return h('p', { className: 're-hint' }, t('tools.noParameters'))
      return h('div', { className: 're-param-wrap' },
        h('table', { className: 're-param-table' },
          h('thead', null, h('tr', null,
            h('th', null, t('tools.paramName')),
            h('th', null, t('tools.paramType')),
            h('th', null, t('tools.paramRequired')),
            h('th', null, t('tools.paramDescription')),
            h('th', null, t('tools.paramExample')))),
          h('tbody', null, rows.map(row => h('tr', { key: row.name },
            h('td', null, h('code', { className: 're-param-name' }, row.name)),
            h('td', null, row.type, row.allowed ? h('div', { className: 're-param-allowed' }, row.allowed) : null),
            h('td', null, row.required ? t('tools.requiredYes') : t('tools.requiredNo')),
            h('td', null, row.description || '—'),
            h('td', null, h('code', null, row.example)))))))
    }

    function ProviderGuide(props) {
      const { t, toast, guide, platform, onPlatform } = props
      const platforms = guide?.platforms ?? []
      const active = platforms.find(item => item.id === platform) ?? platforms[0]
      if (!active) return null
      const copy = value => copyText(value).then(() => toast(t('action.copied'), 'success'))
      const commandBlocks = (active.commands ?? []).map((command, index) => h('div', { key: 'cmd-' + index, className: 're-cmd' },
        h('div', { className: 're-cmd-head' },
          h('span', null, pickLocalized(command.label) || command.shell || ''),
          h(Button, { small: true, variant: 'ghost', icon: 'copy', onClick: () => copy(command.text) }, t('action.copy'))),
        h('pre', { className: 're-cmd-body' }, command.text)))
      const snippetBlocks = (active.snippets ?? []).map((snippet, index) => h('div', { key: 'snippet-' + index, className: 're-cmd' },
        h('div', { className: 're-cmd-head' },
          h('span', null, pickLocalized(snippet.label) || snippet.language || ''),
          h(Button, { small: true, variant: 'ghost', icon: 'copy', onClick: () => copy(snippet.text) }, t('action.copy'))),
        h('pre', { className: 're-cmd-body' }, snippet.text)))
      return h('div', { className: 're-guide' },
        h('div', { className: 're-guide-head' },
          h('div', { style: { minWidth: 0 } },
            h('div', { className: 're-guide-title' }, t('providers.guideTitle')),
            h('p', { className: 're-guide-req' }, pickLocalized(guide.requirements))),
          h(Button, { small: true, variant: 'ghost', onClick: props.onClose }, t('action.close'))),
        h('div', { className: 're-guide-tabs', role: 'tablist' },
          platforms.map(item => h('button', {
            key: item.id,
            type: 'button',
            role: 'tab',
            className: 're-guide-tab',
            'aria-selected': item.id === active.id,
            onClick: () => onPlatform(item.id),
          }, pickLocalized(item.label)))),
        active.unsupported
          ? h(Notice, { level: 'warn' }, t('providers.unsupported'))
          : null,
        h('div', { className: 're-guide-section' },
          h('p', { className: 're-guide-label' }, t('providers.steps')),
          h('ol', { className: 're-guide-list' }, (active.steps ?? []).map((step, index) => h('li', { key: index }, pickLocalized(step))))),
        commandBlocks.length
          ? h('div', { className: 're-guide-section' },
              h('p', { className: 're-guide-label' }, t('providers.commands')),
              commandBlocks)
          : null,
        snippetBlocks.length
          ? h('div', { className: 're-guide-section' },
              h('p', { className: 're-guide-label' }, t('providers.snippets')),
              snippetBlocks)
          : null,
        h('div', { className: 're-guide-section' },
          h('p', { className: 're-guide-label' }, t('providers.verify')),
          h('p', { className: 're-hint' }, pickLocalized(guide.verify))),
        (active.notes ?? []).length
          ? h('div', { className: 're-guide-section' },
              h('p', { className: 're-guide-label' }, t('providers.notes')),
              h('ul', { className: 're-guide-notes' }, active.notes.map((note, index) => h('li', { key: index }, pickLocalized(note)))))
          : null,
        h('div', { className: 're-guide-links' },
          guide.official ? h('a', { className: 're-link', href: guide.official, target: '_blank', rel: 'noreferrer' }, t('providers.official')) : null,
          guide.docs ? h('a', { className: 're-link', href: guide.docs, target: '_blank', rel: 'noreferrer' }, t('providers.docs')) : null,
          (guide.env ?? []).length ? h('span', { className: 're-hint' }, t('providers.env') + ': ' + guide.env.join(', ')) : null))
    }

    function Overview(props) {
      const { t, state, onAction, onRefresh, onInstall, busy, toast } = props
      const engine = state?.engine
      const runtime = state?.runtime
      const [providers, setProviders] = useState(null)
      const [providerBusy, setProviderBusy] = useState(false)
      const [guideOpen, setGuideOpen] = useState(null)
      const [guidePlatform, setGuidePlatform] = useState(detectPlatform())
      const loadProviders = useCallback(async () => {
        setProviderBusy(true)
        try {
          setProviders(await api('/providers'))
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setProviderBusy(false)
        }
      }, [toast])

      const engineTone = engine?.status === 'ready' ? 'success' : engine?.status === 'error' ? 'error' : engine?.status === 'starting' ? 'warn' : 'idle'
      const skill = state?.clients?.skill
      const skillTarget = state?.installSkill?.target
      const skillInstalled = Boolean(skill?.installed_version) || state?.installSkill?.installed
      const clients = state?.clients
      const notices = state?.notices ?? []
      const install = state?.install
      const mcpCommand = state?.mcp ? state.mcp.command + ' "' + state.mcp.args.join('" "') + '"' : null
      const exposureLabel = state?.settings?.toolExposure === 'all' ? t('settings.exposureAll') : state?.settings?.toolExposure === 'families' ? t('settings.exposureFamilies') : t('settings.exposureCore')

      return h('div', { className: 're-stack' },
        notices.length
          ? h('div', { className: 're-notices' }, notices.map((notice, index) => h(Notice, { key: index, level: notice.level }, notice.message)))
          : null,
        h(Card, { title: t('overview.runtime'), actions: h('div', { className: 're-card-actions' },
          h(Button, { small: true, icon: 'refresh', onClick: () => onRefresh(), disabled: busy }, t('action.refresh')),
          !runtime?.rea
            ? h(Button, { small: true, variant: 'primary', onClick: () => onInstall(), disabled: Boolean(busy) || install?.running, busy: install?.running }, t('overview.installRuntime'))
            : null,
          engine?.status === 'ready'
            ? h(Button, { small: true, icon: 'refresh', onClick: () => onAction('restart'), disabled: busy, busy: busy === 'restart' }, t('action.restart'))
            : h(Button, { small: true, variant: 'primary', icon: 'play', onClick: () => onAction('start'), disabled: busy, busy: busy === 'start' }, t('action.start')))
        },
          h('div', { className: 're-metrics' },
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.engine')),
              h('div', { className: 're-metric-value' }, h(Chip, { tone: engineTone }, engine?.status === 'ready' ? t('status.ready') : engine?.status === 'starting' ? t('status.starting') : engine?.status === 'error' ? t('status.error') : t('status.stopped'))),
              h('div', { className: 're-metric-note' }, engine?.server ? 'rea ' + engine.server.version : '—')),
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.tools')),
              h('div', { className: 're-metric-value' }, formatNumber(state?.catalog?.tools ?? 0)),
              h('div', { className: 're-metric-note' }, t('overview.families') + ': ' + (state?.catalog?.families?.length ?? 0))),
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.node')),
              h('div', { className: 're-metric-value' }, runtime?.node?.version ?? '—'),
              h('div', { className: 're-metric-note' }, runtime?.node?.path ?? '—')),
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.clients')),
              h('div', { className: 're-metric-value' }, clients?.registered != null ? clients.registered + ' / ' + clients.total : '—'),
              h('div', { className: 're-metric-note' }, t('clients.registered', { count: clients?.registered ?? 0 }))),
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.skill')),
              h('div', { className: 're-metric-value' }, skillInstalled ? h(Chip, { tone: skill?.state === 'stale' ? 'warn' : 'success' }, skill?.state === 'stale' ? t('overview.skillStale') : t('overview.skillInstalled', { version: skill?.installed_version ?? '?' })) : h(Chip, { tone: 'warn' }, t('overview.skillMissing'))),
              h('div', { className: 're-metric-note' }, skill?.issues?.[0]?.path ?? skillTarget ?? '—')),
            h('div', { className: 're-metric' },
              h('div', { className: 're-metric-label' }, t('overview.exposure')),
              h('div', { className: 're-metric-value', style: { fontSize: '14px' } }, exposureLabel),
              h('div', { className: 're-metric-note' }, state?.catalog?.exposedSchemaBytes ? t('overview.tokens', { tokens: Math.round(state.catalog.exposedSchemaBytes / 4).toLocaleString() }) : '—'))),
          h('div', { style: { height: '14px' } }),
          h('div', { className: 're-kv' },
            h('div', { className: 're-kv-item' },
              h('div', { className: 're-kv-label' }, t('overview.rea')),
              h('div', { className: 're-kv-value', title: runtime?.rea?.path }, runtime?.rea ? runtime.rea.version + ' · ' + runtime.rea.source : '—')),
            h('div', { className: 're-kv-item' },
              h('div', { className: 're-kv-label' }, t('overview.dataDir')),
              h('div', { className: 're-kv-value re-mono', title: state?.settings?.dataDirectory }, state?.settings?.dataDirectory ?? '—')),
            h('div', { className: 're-kv-item', style: { gridColumn: '1 / -1' } },
              h('div', { className: 're-kv-label' }, t('overview.mcp')),
              h('div', { className: 're-kv-value re-mono', title: mcpCommand ?? '' }, mcpCommand ?? '—')),
            runtime?.errors?.length
              ? h('div', { className: 're-kv-item', style: { gridColumn: '1 / -1' } },
                  h('div', { className: 're-kv-label' }, t('error.title')),
                  runtime.errors.map((error, index) => h('p', { key: index, className: 're-error' }, error.message)))
              : null)),
        install?.running
          ? h(Card, { title: t('overview.installRunning') },
              h('pre', { className: 're-pre re-pre-short' }, (install.log ?? []).join('\n') || t('status.loading')))
          : null,
        h(Card, {
          title: t('overview.providers'),
          subtitle: t('overview.providersHint'),
          actions: h(Button, { small: true, icon: 'search', onClick: loadProviders, disabled: providerBusy, busy: providerBusy }, t('action.check')),
        },
          providers
            ? h('div', { className: 're-stack' },
                h('div', { className: 're-checks' },
                  (providers.candidates ?? []).map(candidate => h(Chip, {
                    key: candidate.id,
                    tone: candidate.selected ? 'success' : candidate.status === 'available' ? 'success' : candidate.code === 'unsupported_host' ? 'idle' : 'warn',
                  }, candidate.name + (candidate.selected ? ' · ' + t('overview.selected') : '')))),
                h('div', { className: 're-provider-list' }, (providers.candidates ?? []).map(candidate => {
                  const guide = providers.guides?.[candidate.id]
                  return h('div', { key: candidate.id, className: 're-provider-row' },
                    h('div', { className: 're-provider-main' },
                      h('div', { className: 're-provider-name' },
                        candidate.name,
                        h('span', { className: 're-provider-status' }, (candidate.status ?? '?') + (candidate.code ? ' · ' + candidate.code : ''))),
                      h('div', { className: 're-hint' }, candidate.reason ?? candidate.remediation ?? '')),
                    h('div', { className: 're-provider-actions' },
                      guide
                        ? h(Button, { small: true, onClick: () => setGuideOpen(guideOpen === candidate.id ? null : candidate.id) }, guideOpen === candidate.id ? t('providers.hideGuide') : t('providers.showGuide'))
                        : null))
                })),
                guideOpen && providers.guides?.[guideOpen]
                  ? h(ProviderGuide, {
                      t,
                      toast,
                      guide: providers.guides[guideOpen],
                      platform: guidePlatform,
                      onPlatform: setGuidePlatform,
                      onClose: () => setGuideOpen(null),
                    })
                  : null)
            : h('p', { className: 're-hint' }, t('overview.providerEmpty'))),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' } },
          h(Card, { title: t('overview.activity') },
            (state?.activity ?? []).length
              ? h('div', null, state.activity.map((entry, index) => h('div', { key: index, className: 're-client', style: { gridTemplateColumns: '1fr auto' } },
                  h('div', null,
                    h('div', { className: 're-client-name' }, h('span', { className: 're-mono' }, entry.tool), h(Chip, { tone: entry.ok ? 'success' : 'error', dot: false }, entry.ok ? 'ok' : 'error'))),
                  h('div', { className: 're-client-id' }, timeAgo(entry.at) + ' · ' + formatDuration(entry.durationMs)))))
              : h('p', { className: 're-empty' }, t('overview.activityEmpty'))),
          h(Card, { title: t('overview.logs') },
            (state?.logs ?? []).length
              ? h('div', { className: 're-log' }, state.logs.slice(-18).map((entry, index) => h('div', { key: index, className: 're-log-row' },
                  h('span', { className: 're-log-time' }, formatTime(entry.at)),
                  h('span', { className: 're-log-level', 'data-level': entry.level }, entry.level),
                  h('span', { className: 're-log-msg' }, entry.message + (entry.tool ? ' · ' + entry.tool : '')))))
              : h('p', { className: 're-empty' }, t('overview.logsEmpty')))),
        h('div', { className: 're-footer' },
          h('span', null, 'dsh-reverse-engine · REA ' + (runtime?.rea?.version ?? '?')),
          h('span', null, runtime?.requirement ?? '')))
    }

    function ToolsTab(props) {
      const { t, toast, state } = props
      const [catalog, setCatalog] = useState(null)
      const [loading, setLoading] = useState(true)
      const [query, setQuery] = useState('')
      const [family, setFamily] = useState('all')
      const [selected, setSelected] = useState(null)
      const [tool, setTool] = useState(null)
      const [args, setArgs] = useState('{}')
      const [result, setResult] = useState(null)
      const [running, setRunning] = useState(false)
      const [resultTab, setResultTab] = useState('result')

      useEffect(() => {
        let cancelled = false
        api('/tools?limit=500').then(data => {
          if (cancelled) return
          setCatalog(data)
          const preferred = data.tools.find(item => item.name === 'binary_session') ?? data.tools[0]
          if (preferred) setSelected(preferred.name)
        }).catch(error => toast(error.message, 'error')).finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
      }, [toast])

      useEffect(() => {
        if (!selected) return
        let cancelled = false
        api('/tool?name=' + encodeURIComponent(selected)).then(data => {
          if (cancelled) return
          setTool(data.tool)
          const sample = sampleValue(data.tool.inputSchema, 0)
          setArgs(JSON.stringify(sample && typeof sample === 'object' && Object.keys(sample).length ? sample : {}, null, 2))
          setResult(null)
        }).catch(error => toast(error.message, 'error'))
        return () => { cancelled = true }
      }, [selected, toast])

      const families = catalog?.families ?? []
      const filtered = useMemo(() => {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean)
        return (catalog?.tools ?? []).filter(item => {
          if (family !== 'all' && item.family !== family) return false
          if (!words.length) return true
          const haystack = (item.name + ' ' + (item.title ?? '') + ' ' + (item.description ?? '')).toLowerCase()
          return words.every(word => haystack.includes(word))
        })
      }, [catalog, query, family])

      const run = useCallback(async () => {
        if (!tool) return
        let parsed
        try {
          parsed = args.trim() ? JSON.parse(args) : {}
        } catch {
          toast(t('tools.argsError'), 'error')
          return
        }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          toast(t('tools.argsError'), 'error')
          return
        }
        setRunning(true)
        setResult(null)
        setResultTab('result')
        try {
          const data = await api('/call', { method: 'POST', body: { tool: tool.name, arguments: parsed } })
          setResult({ ok: true, data })
        } catch (error) {
          setResult({ ok: false, error })
        } finally {
          setRunning(false)
        }
      }, [args, tool, toast, t])

      const resultText = result
        ? result.ok
          ? (result.data.structuredContent != null
              ? JSON.stringify(result.data.structuredContent, null, 2)
              : (result.data.text || JSON.stringify(result.data, null, 2)))
          : JSON.stringify({ ok: false, error: { code: result.error.code, message: result.error.message } }, null, 2)
        : ''

      const cliCommand = tool ? tool.name.replace(/_/g, '-') : ''

      return h('div', { className: 're-split' },
        h('div', { className: 're-list' },
          h('div', { className: 're-list-head' },
            h('input', { className: 're-input', placeholder: t('tools.search'), value: query, onChange: event => setQuery(event.target.value), 'aria-label': t('tools.search') }),
            h('select', { className: 're-select', value: family, onChange: event => setFamily(event.target.value), 'aria-label': t('tools.family') },
              h('option', { value: 'all' }, t('tools.allFamilies') + ' (' + (catalog?.total ?? 0) + ')'),
              families.map(item => h('option', { key: item.id, value: item.id }, item.id + ' (' + item.count + ')'))),
            h('p', { className: 're-hint' }, t('tools.count', { count: filtered.length }))),
          h('div', { className: 're-list-scroll' },
            loading
              ? h('p', { className: 're-empty' }, t('tools.loading'))
              : filtered.length
                ? filtered.map(item => h(ToolRow, { key: item.name, tool: item, active: item.name === selected, onClick: () => setSelected(item.name) }))
                : h('p', { className: 're-empty' }, t('tools.empty')))),
        h('div', { className: 're-stack' },
          !tool
            ? h(Card, null, h('p', { className: 're-empty' }, t('tools.noSelection')))
            : h(Card, {
                title: tool.name,
                subtitle: (tool.title ? tool.title + ' · ' : '') + tool.family,
                actions: h('div', { className: 're-card-actions' },
                  h(Button, { small: true, icon: 'copy', onClick: () => copyText('rea_call({"tool":"' + tool.name + '","arguments":' + args + '})').then(() => toast(t('action.copied'), 'success')) }, t('tools.copyCall')),
                  h(Button, { small: true, icon: 'terminal', onClick: () => copyText('rea ' + cliCommand).then(() => toast(t('action.copied'), 'success')) }, t('tools.copyCli'))),
              },
                h('p', { className: 're-hint', style: { marginBottom: '10px' } }, tool.description),
                h('div', { className: 're-checks', style: { marginBottom: '12px' } },
                  tool.annotations?.readOnlyHint ? h(Chip, { tone: 'success', dot: false }, t('tools.readOnly')) : null,
                  tool.annotations?.destructiveHint ? h(Chip, { tone: 'warn', dot: false }, t('tools.destructive')) : null),
                h('div', { className: 're-param-head' },
                  h('p', { className: 're-guide-label' }, t('tools.parameters')),
                  h('a', { className: 're-link', href: PARAMETER_DOC_URL, target: '_blank', rel: 'noreferrer' }, t('tools.fullParameterDoc'))),
                h(ParameterTable, { t, rows: schemaRows(tool.inputSchema, new Set(tool.inputSchema?.required ?? [])) }),
                h('details', { className: 're-details', style: { marginTop: '10px' } },
                  h('summary', null, t('tools.schema')),
                  h('pre', { className: 're-pre re-pre-short', style: { marginTop: '8px' } }, JSON.stringify(tool.inputSchema, null, 2))),
                h('div', { style: { height: '12px' } }),
                h(Field, { label: t('tools.args') },
                  h('textarea', { className: 're-textarea', value: args, onChange: event => setArgs(event.target.value), spellCheck: false })),
                h('div', { className: 're-toolbar', style: { marginTop: '10px' } },
                  h(Button, { variant: 'primary', icon: 'play', onClick: run, busy: running, disabled: running }, running ? t('action.running') : t('action.run')),
                  h(Button, { onClick: () => {
                    const sample = sampleValue(tool.inputSchema, 0)
                    setArgs(JSON.stringify(sample && typeof sample === 'object' ? sample : {}, null, 2))
                  } }, t('action.fill')),
                  h(Button, { variant: 'ghost', onClick: () => setArgs('{}') }, t('action.clear')),
                  h('span', { className: 're-hint' }, t('tools.longHint')))),
          result
            ? h(Card, {
                title: t('tools.result'),
                actions: h('div', { className: 're-card-actions' },
                  h(Chip, { tone: result.ok ? 'success' : 'error', dot: false }, result.ok ? 'ok · ' + formatDuration(result.data.durationMs) : 'error'),
                  h(Button, { small: true, icon: 'copy', onClick: () => copyText(resultText).then(() => toast(t('action.copied'), 'success')) }, t('action.copy'))),
              },
                h('pre', { className: 're-pre' }, resultText || t('tools.resultEmpty')))
            : h(Card, { title: t('tools.result') }, h('p', { className: 're-empty' }, t('tools.resultEmpty')))))
    }

    function ClientRow(props) {
      const { t, client, onPreview, onRegister, busy } = props
      const tone = client.state === 'registered' ? 'success' : client.state === 'stale' || client.state === 'invalid' ? 'warn' : client.state === 'missing' ? 'warn' : 'idle'
      const label = client.state === 'registered' ? t('clients.registeredState') : client.state === 'stale' ? t('clients.stale') : client.state === 'invalid' ? t('clients.invalid') : client.state === 'missing' ? t('clients.missing') : t('clients.notDetected')
      return h('div', { className: 're-client' },
        h('div', { style: { minWidth: 0 } },
          h('div', { className: 're-client-name' },
            h('span', null, client.label),
            h('span', { className: 're-client-id' }, client.id),
            h(Chip, { tone, dot: false }, label),
            client.builtin ? h(Chip, { tone: 'success', dot: false }, t('clients.builtin')) : null),
          client.configPath ? h('div', { className: 're-client-path', title: client.configPath }, client.configPath) : null,
          client.builtin ? h('div', { className: 're-hint' }, t('clients.builtinHint')) : null),
        h('div', { className: 're-client-actions' },
          client.builtin
            ? null
            : h(Button, { small: true, onClick: () => onPreview(client), disabled: busy }, t('action.preview')),
          client.builtin
            ? null
            : h(Button, { small: true, variant: 'primary', onClick: () => onRegister(client), disabled: busy, busy: busy === client.id }, t('action.register'))))
    }

    function ClientsTab(props) {
      const { t, toast } = props
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [query, setQuery] = useState('')
      const [busy, setBusy] = useState(null)
      const [plan, setPlan] = useState(null)
      const [confirm, setConfirm] = useState(null)

      const load = useCallback(async (refresh) => {
        setLoading(true)
        try {
          setData(await api('/clients' + (refresh ? '?refresh=1' : '')))
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setLoading(false)
        }
      }, [toast])

      useEffect(() => { load(false) }, [load])

      const filtered = useMemo(() => {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean)
        return (data?.clients ?? []).filter(client => {
          if (!words.length) return true
          const haystack = (client.label + ' ' + client.id + ' ' + client.state).toLowerCase()
          return words.every(word => haystack.includes(word))
        })
      }, [data, query])

      const detected = (data?.clients ?? []).filter(client => client.detected && !client.builtin)
      const registered = (data?.clients ?? []).filter(client => client.state === 'registered')

      const preview = useCallback(async client => {
        setBusy('preview:' + client.id)
        try {
          const result = await api('/clients', { method: 'POST', body: { action: 'preview', client: client.id } })
          setPlan({ client, plan: result.plan })
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setBusy(null)
        }
      }, [toast])

      const register = useCallback(async client => {
        setBusy(client.id)
        try {
          await api('/clients', { method: 'POST', body: { action: 'register', client: client.id } })
          toast(t('clients.registeredState') + ' · ' + client.label, 'success')
          setPlan(null)
          setConfirm(null)
          await load(true)
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setBusy(null)
        }
      }, [toast, t, load])

      const registerDetected = useCallback(async () => {
        setBusy('detected')
        try {
          await api('/clients', { method: 'POST', body: { action: 'register-detected' } })
          toast(t('clients.registerDetected'), 'success')
          await load(true)
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setBusy(null)
        }
      }, [toast, t, load])

      const installSkill = useCallback(async () => {
        setBusy('skill')
        try {
          await api('/skill', { method: 'POST', body: { action: 'install' } })
          toast(t('clients.skillRefresh'), 'success')
          await load(true)
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setBusy(null)
        }
      }, [toast, t, load])

      return h('div', { className: 're-stack' },
        h(Card, {
          title: t('clients.skill'),
          subtitle: t('clients.skillHint'),
          actions: h(Button, { small: true, icon: 'refresh', onClick: installSkill, busy: busy === 'skill', disabled: Boolean(busy) }, t('clients.skillRefresh')),
        },
          h('div', { className: 're-kv' },
            h('div', { className: 're-kv-item' },
              h('div', { className: 're-kv-label' }, t('overview.skill')),
              h('div', { className: 're-kv-value' }, data?.skill ? (data.skill.state + ' · v' + (data.skill.installed_version ?? '?')) : '—')),
            h('div', { className: 're-kv-item' },
              h('div', { className: 're-kv-label' }, t('overview.dataDir')),
              h('div', { className: 're-kv-value re-mono' }, data?.skill?.issues?.[0]?.path ?? '—')))),
        h(Card, {
          title: t('clients.title'),
          subtitle: t('clients.hint'),
          actions: h('div', { className: 're-card-actions' },
            h(Button, { small: true, icon: 'refresh', onClick: () => load(true), busy: loading, disabled: Boolean(busy) }, t('action.refreshStatus')),
            h(Button, { small: true, variant: 'primary', onClick: registerDetected, busy: busy === 'detected', disabled: Boolean(busy) || detected.length === 0 }, t('clients.registerDetected'))),
        },
          h('div', { className: 're-toolbar', style: { marginBottom: '10px' } },
            h('input', { className: 're-input', placeholder: t('clients.search'), value: query, onChange: event => setQuery(event.target.value), 'aria-label': t('clients.search') }),
            h(Chip, { tone: 'success', dot: false }, t('clients.registered', { count: registered.length })),
            h(Chip, { tone: 'idle', dot: false }, t('clients.detected', { count: detected.length }))),
          h('p', { className: 're-hint', style: { marginBottom: '8px' } }, t('clients.registerDetectedHint')),
          loading && !data
            ? h('p', { className: 're-empty' }, t('status.loading'))
            : filtered.length
              ? h('div', null, filtered.map(client => h(ClientRow, { key: client.id, t, client, busy, onPreview: preview, onRegister: client2 => setConfirm(client2) })))
              : h('p', { className: 're-empty' }, t('clients.noDetected'))),
        plan
          ? h(ConfirmDialog, {
              title: t('clients.plan') + ' · ' + plan.client.label,
              cancelLabel: t('action.close'),
              confirmLabel: t('action.register'),
              busy: busy === plan.client.id,
              onCancel: () => setPlan(null),
              onConfirm: () => register(plan.client),
            }, h('pre', { className: 're-pre' }, JSON.stringify(plan.plan, null, 2)))
          : null,
        confirm
          ? h(ConfirmDialog, {
              title: t('clients.confirmTitle'),
              cancelLabel: t('action.cancel'),
              confirmLabel: t('action.confirm'),
              busy: busy === confirm.id,
              onCancel: () => setConfirm(null),
              onConfirm: () => register(confirm),
            }, h('p', null, t('clients.confirmBody', { client: confirm.label })), h('p', { className: 're-hint' }, confirm.configPath ?? ''))
          : null)
    }

    function WorkflowsTab(props) {
      const { t, toast } = props
      const [prompts, setPrompts] = useState(null)
      const [selected, setSelected] = useState(null)
      const [args, setArgs] = useState('{}')
      const [output, setOutput] = useState(null)
      const [busy, setBusy] = useState(false)

      useEffect(() => {
        api('/prompts').then(data => {
          setPrompts(data.prompts)
          if (data.prompts?.[0]) setSelected(data.prompts[0].name)
        }).catch(error => toast(error.message, 'error'))
      }, [toast])

      const current = (prompts ?? []).find(prompt => prompt.name === selected)
      const generate = useCallback(async () => {
        if (!current) return
        let parsed
        try {
          parsed = args.trim() ? JSON.parse(args) : {}
        } catch {
          toast(t('tools.argsError'), 'error')
          return
        }
        setBusy(true)
        try {
          const data = await api('/prompt', { method: 'POST', body: { name: current.name, arguments: parsed } })
          setOutput(data)
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setBusy(false)
        }
      }, [args, current, toast, t])

      return h('div', { className: 're-split' },
        h('div', { className: 're-list' },
          h('div', { className: 're-list-head' }, h('p', { className: 're-hint' }, t('workflows.hint'))),
          h('div', { className: 're-list-scroll' },
            (prompts ?? []).map(prompt => h('button', {
              key: prompt.name,
              type: 'button',
              className: 're-row',
              'aria-current': prompt.name === selected ? 'true' : undefined,
              onClick: () => { setSelected(prompt.name); setOutput(null) },
            },
              h('span', { className: 're-row-name' }, prompt.name),
              h('span', { className: 're-row-desc' }, prompt.title || prompt.description))))),
        h('div', { className: 're-stack' },
          !current
            ? h(Card, null, h('p', { className: 're-empty' }, t('workflows.empty')))
            : h(Card, { title: current.title || current.name, subtitle: current.description },
                current.arguments?.length
                  ? h('div', { style: { marginBottom: '12px' } },
                      h('div', { className: 're-param-head' },
                        h('p', { className: 're-label' }, t('workflows.argumentsTitle')),
                        h('a', { className: 're-link', href: PARAMETER_DOC_URL, target: '_blank', rel: 'noreferrer' }, t('tools.fullParameterDoc'))),
                      h(ParameterTable, {
                        t,
                        rows: current.arguments.map(argument => ({
                          name: argument.name,
                          type: 'string',
                          required: argument.required === true,
                          allowed: '',
                          example: '""',
                          description: argument.description ?? '',
                        })),
                      }))
                  : null,
                h(Field, { label: t('workflows.args') },
                  h('textarea', { className: 're-textarea', value: args, onChange: event => setArgs(event.target.value), spellCheck: false })),
                h('div', { className: 're-toolbar', style: { marginTop: '10px' } },
                  h(Button, { variant: 'primary', icon: 'play', onClick: generate, busy, disabled: busy }, t('action.generate')))),
          output
            ? h(Card, {
                title: t('workflows.result'),
                actions: h(Button, { small: true, icon: 'copy', onClick: () => copyText(output.text).then(() => toast(t('action.copied'), 'success')) }, t('action.copy')),
              },
                h('pre', { className: 're-pre' }, output.text))
            : h(Card, { title: t('workflows.result') }, h('p', { className: 're-empty' }, t('workflows.empty')))))
    }

    function SettingsTab(props) {
      const { t, state, toast, onSaved } = props
      const [form, setForm] = useState(null)
      const [saving, setSaving] = useState(false)
      const [families, setFamilies] = useState([])
      const [envText, setEnvText] = useState('')

      useEffect(() => {
        if (!state?.settings) return
        setForm({
          reaPackagePath: state.settings.reaPackagePath ?? '',
          nodePath: state.settings.nodePath ?? '',
          toolExposure: state.settings.toolExposure ?? 'core',
          toolFamilies: state.settings.toolFamilies ?? [],
          toolCallTimeoutMs: state.settings.toolCallTimeoutMs ?? 450000,
          startupTimeoutMs: state.settings.startupTimeoutMs ?? 120000,
          connectOnStart: state.settings.connectOnStart !== false,
          httpEnabled: state.settings.httpEnabled === true,
          httpHost: state.settings.httpHost ?? '127.0.0.1',
          httpPort: state.settings.httpPort ?? 0,
        })
        setEnvText(Object.entries(state.settings.env ?? {}).map(([key, value]) => key + '=' + value).join('\n'))
        setFamilies(state.catalog?.families ?? [])
      }, [state])

      if (!form) return h('p', { className: 're-empty' }, t('status.loading'))

      const update = (key, value) => setForm(current => ({ ...current, [key]: value }))
      const save = async () => {
        const env = {}
        for (const line of envText.split(/\r?\n/)) {
          const trimmed = line.trim()
          if (!trimmed || trimmed.startsWith('#')) continue
          const index = trimmed.indexOf('=')
          if (index <= 0) continue
          env[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim()
        }
        setSaving(true)
        try {
          await api('/settings', { method: 'POST', body: { settings: { ...form, env } } })
          toast(t('settings.saved'), 'success')
          onSaved?.()
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setSaving(false)
        }
      }

      const runtime = state?.runtime
      const runtimeCard = h(Card, { title: t('settings.runtime'), subtitle: t('settings.restartNeeded') },
        h('div', { className: 're-form' },
          h(Field, { label: t('settings.reaPath'), hint: t('settings.reaPathHint'), wide: true },
            h('input', { className: 're-input re-mono', value: form.reaPackagePath, onChange: event => update('reaPackagePath', event.target.value), placeholder: runtime?.rea?.path ?? '' })),
          h(Field, { label: t('settings.nodePath'), hint: t('settings.nodePathHint'), wide: true },
            h('input', { className: 're-input re-mono', value: form.nodePath, onChange: event => update('nodePath', event.target.value), placeholder: runtime?.node?.path ?? '' })),
          runtime?.node && runtime.node.supported === false
            ? h('p', { className: 're-error re-form-wide' }, t('settings.nodeWarning', { reason: runtime.node.reason ?? '' }))
            : null))

      const exposureOptions = [
        ['core', t('settings.exposureCore'), t('settings.exposureCoreHint')],
        ['families', t('settings.exposureFamilies'), t('settings.exposureFamiliesHint')],
        ['all', t('settings.exposureAll'), t('settings.exposureAllHint')],
      ]
      const familyChecks = form.toolExposure === 'families'
        ? h('div', { style: { marginTop: '12px' } },
            h('p', { className: 're-label', style: { marginBottom: '6px' } }, t('settings.families')),
            h('div', { className: 're-checks' }, families.map(item =>
              h('label', { key: item.id, className: 're-check', 'data-checked': form.toolFamilies.includes(item.id) },
                h('input', {
                  type: 'checkbox',
                  checked: form.toolFamilies.includes(item.id),
                  onChange: event => {
                    const next = new Set(form.toolFamilies)
                    if (event.target.checked) next.add(item.id)
                    else next.delete(item.id)
                    update('toolFamilies', [...next])
                  },
                }),
                item.id + ' (' + item.count + ')'))))
        : null
      const exposureCard = h(Card, { title: t('settings.exposure') },
        h('div', { className: 're-radio-row' }, exposureOptions.map(([value, label, hint]) =>
          h('label', { key: value, className: 're-radio', 'data-checked': form.toolExposure === value },
            h('input', { type: 'radio', name: 'exposure', checked: form.toolExposure === value, onChange: () => update('toolExposure', value) }),
            h('span', null,
              h('span', { className: 're-radio-title' }, label),
              h('span', { className: 're-radio-hint' }, hint))))),
        familyChecks)

      const timeoutsCard = h(Card, { title: t('settings.timeouts') },
        h('div', { className: 're-form' },
          h(Field, { label: t('settings.callTimeout') },
            h('input', { className: 're-input', type: 'number', min: 5000, max: 3600000, step: 1000, value: form.toolCallTimeoutMs, onChange: event => update('toolCallTimeoutMs', Number(event.target.value)) })),
          h(Field, { label: t('settings.startupTimeout') },
            h('input', { className: 're-input', type: 'number', min: 10000, max: 600000, step: 1000, value: form.startupTimeoutMs, onChange: event => update('startupTimeoutMs', Number(event.target.value)) })),
          h('label', { className: 're-check re-form-wide', 'data-checked': form.connectOnStart },
            h('input', { type: 'checkbox', checked: form.connectOnStart, onChange: event => update('connectOnStart', event.target.checked) }),
            t('settings.connectOnStart'))))

      const httpUrlField = state?.http?.url
        ? h(Field, { label: t('settings.httpUrl'), wide: true },
            h('div', { className: 're-toolbar' },
              h('input', { className: 're-input re-mono', readOnly: true, value: state.http.url }),
              h(Button, { small: true, icon: 'copy', onClick: () => copyText(state.http.url).then(() => toast(t('action.copied'), 'success')) }, t('action.copy'))))
        : null
      const httpCard = h(Card, { title: t('settings.http'), subtitle: t('settings.httpHint') },
        h('div', { className: 're-form' },
          h('label', { className: 're-check re-form-wide', 'data-checked': form.httpEnabled },
            h('input', { type: 'checkbox', checked: form.httpEnabled, onChange: event => update('httpEnabled', event.target.checked) }),
            t('settings.httpEnable')),
          h(Field, { label: t('settings.httpHost') },
            h('input', { className: 're-input', value: form.httpHost, onChange: event => update('httpHost', event.target.value) })),
          h(Field, { label: t('settings.httpPort') },
            h('input', { className: 're-input', type: 'number', min: 0, max: 65535, value: form.httpPort, onChange: event => update('httpPort', Number(event.target.value)) })),
          httpUrlField))

      const envCard = h(Card, { title: t('settings.env'), subtitle: t('settings.envHint') },
        h('textarea', { className: 're-textarea', value: envText, onChange: event => setEnvText(event.target.value), spellCheck: false, placeholder: 'GHIDRA_INSTALL_DIR=D:\\ghidra' }))

      const saveRow = h('div', { className: 're-toolbar' },
        h(Button, { variant: 'primary', onClick: save, busy: saving, disabled: saving }, saving ? t('action.saving') : t('action.save')))

      return h('div', { className: 're-stack' }, runtimeCard, exposureCard, timeoutsCard, httpCard, envCard, saveRow)
    }

    function LogsTab(props) {
      const { t, toast } = props
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(false)
      const load = useCallback(async () => {
        setLoading(true)
        try {
          setData(await api('/logs'))
        } catch (error) {
          toast(error.message, 'error')
        } finally {
          setLoading(false)
        }
      }, [toast])
      useEffect(() => { load() }, [load])
      const all = [
        ...(data?.logs ?? []).map(entry => entry.at + ' ' + entry.level.toUpperCase() + ' ' + entry.message + (entry.tool ? ' · ' + entry.tool : '')),
        ...(data?.stderr ?? []).map(entry => entry.at + ' stderr ' + entry.line),
      ]
      const activityRows = (data?.activity ?? []).map((entry, index) => h('tr', { key: 'activity-' + index },
        h('td', { className: 're-mono' }, formatTime(entry.at)),
        h('td', { className: 're-mono' }, entry.tool),
        h('td', null, entry.ok ? 'ok' : (entry.error ?? 'error')),
        h('td', { className: 're-mono' }, formatDuration(entry.durationMs))))
      const eventRows = (data?.logs ?? []).map((entry, index) => h('div', { key: 'event-' + index, className: 're-log-row' },
        h('span', { className: 're-log-time' }, formatTime(entry.at)),
        h('span', { className: 're-log-level', 'data-level': entry.level }, entry.level),
        h('span', { className: 're-log-msg' }, entry.message + (entry.tool ? ' · ' + entry.tool : '') + (entry.status ? ' · ' + entry.status : ''))))
      const stderrLines = (data?.stderr ?? []).map(entry => entry.line)
      const activityBlock = h('div', null,
        h('p', { className: 're-label' }, t('logs.activity')),
        activityRows.length
          ? h('table', { className: 're-table' },
              h('thead', null, h('tr', null,
                h('th', null, 'time'), h('th', null, 'tool'), h('th', null, 'status'), h('th', null, 'duration'))),
              h('tbody', null, activityRows))
          : h('p', { className: 're-hint' }, t('logs.empty')))
      const eventsBlock = h('div', null,
        h('p', { className: 're-label' }, t('logs.events')),
        eventRows.length ? h('div', { className: 're-log' }, eventRows) : h('p', { className: 're-hint' }, t('logs.empty')))
      const stderrBlock = h('div', null,
        h('p', { className: 're-label' }, t('logs.stderr')),
        stderrLines.length ? h('pre', { className: 're-pre re-pre-short' }, stderrLines.join('\n')) : h('p', { className: 're-hint' }, t('logs.empty')))
      return h('div', { className: 're-stack' },
        h(Card, {
          title: t('logs.title'),
          actions: h('div', { className: 're-card-actions' },
            h(Button, { small: true, icon: 'refresh', onClick: load, busy: loading }, t('action.refresh')),
            h(Button, { small: true, icon: 'copy', onClick: () => copyText(all.join('\n')).then(() => toast(t('action.copied'), 'success')) }, t('logs.copy'))),
        },
          h('div', { className: 're-stack' }, activityBlock, eventsBlock, stderrBlock)))
    }


    function App(props) {
      const { t, toast } = props
      const [state, setState] = useState(null)
      const [error, setError] = useState(null)
      const [tab, setTab] = useState('overview')
      const [busy, setBusy] = useState(null)

      const load = useCallback(async (quiet) => {
        try {
          const data = await api('/state')
          setState(data)
          setError(null)
        } catch (err) {
          if (!quiet) setError(err)
        }
      }, [])

      useEffect(() => {
        load(false)
        const id = setInterval(() => {
          if (typeof document !== 'undefined' && document.hidden) return
          load(true)
        }, POLL_MS)
        return () => clearInterval(id)
      }, [load])

      const action = useCallback(async name => {
        setBusy(name)
        try {
          const result = await api('/engine', { method: 'POST', body: { action: name } })
          setState(result)
          toast(name === 'restart' ? t('action.restart') : name === 'start' ? t('action.start') : t('action.stop'), 'success')
        } catch (err) {
          toast(err.message, 'error')
        } finally {
          setBusy(null)
        }
      }, [t, toast])

      const installRuntime = useCallback(async () => {
        try {
          await api('/install', { method: 'POST', body: {} })
          toast(t('overview.installRunning'), 'success')
          await load(true)
        } catch (err) {
          toast(err.message, 'error')
        }
      }, [t, toast, load])

      const engine = state?.engine
      const engineTone = engine?.status === 'ready' ? 'success' : engine?.status === 'error' ? 'error' : engine?.status === 'starting' ? 'warn' : 'idle'
      const tabs = [
        ['overview', t('tab.overview'), null],
        ['tools', t('tab.tools'), state?.catalog?.tools ?? null],
        ['clients', t('tab.clients'), state?.clients?.registered ?? null],
        ['workflows', t('tab.workflows'), state?.catalog?.prompts ?? null],
        ['settings', t('tab.settings'), null],
        ['logs', t('tab.logs'), null],
      ]

      return h('div', { className: 're-page' },
        h('style', null, CSS),
        h('div', { className: 're-inner' },
          h('header', { className: 're-header' },
            h('div', { className: 're-titlebar' },
              h('span', { className: 're-logo' }, h(LogoIcon)),
              h('div', null,
                h('h1', { className: 're-title' }, t('app.title')),
                h('p', { className: 're-subtitle' }, t('app.subtitle')))),
            h('div', { className: 're-header-actions' },
              h(Chip, { tone: engineTone }, engine?.status === 'ready' ? t('status.ready') : engine?.status === 'starting' ? t('status.starting') : engine?.status === 'error' ? t('status.error') : t('status.stopped')),
              h(Button, { small: true, icon: 'refresh', onClick: () => load(false), busy: busy === 'refresh' }, t('action.refresh')))),
          h('nav', { className: 're-tabs', role: 'tablist' },
            tabs.map(([id, label, count]) => h('button', {
              key: id,
              type: 'button',
              role: 'tab',
              className: 're-tab',
              'aria-selected': tab === id,
              onClick: () => setTab(id),
            }, label, count != null ? h('span', { className: 're-tab-count' }, count) : null))),
          error
            ? h(Notice, { level: 'error' }, t('status.offline') + ': ' + error.message)
            : null,
          !state && !error
            ? h('div', { className: 're-skeleton' })
            : null,
          state && tab === 'overview' ? h(Overview, { t, state, busy, onAction: action, onRefresh: () => load(false), onInstall: installRuntime, toast }) : null,
          state && tab === 'tools' ? h(ToolsTab, { t, state, toast }) : null,
          state && tab === 'clients' ? h(ClientsTab, { t, toast }) : null,
          state && tab === 'workflows' ? h(WorkflowsTab, { t, toast }) : null,
          state && tab === 'settings' ? h(SettingsTab, { t, state, toast, onSaved: () => load(false) }) : null,
          state && tab === 'logs' ? h(LogsTab, { t, toast }) : null),
        h(Toast, { t }))
    }

    const ToastContext = { show: null }

    function Toast(props) {
      const [toast, setToast] = useState(null)
      const timer = useRef(null)
      useEffect(() => {
        ToastContext.show = (message, tone) => {
          setToast({ message, tone, id: Date.now() })
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => setToast(null), TOAST_MS)
        }
        return () => {
          ToastContext.show = null
          if (timer.current) clearTimeout(timer.current)
        }
      }, [])
      if (!toast) return null
      return h('div', { className: 're-toast', 'data-tone': toast.tone, role: 'status' }, toast.message)
    }

    function toast(message, tone) {
      if (ToastContext.show) ToastContext.show(message, tone)
    }

    function LogoIcon() {
      return h('svg', { width: 22, height: 22, viewBox: '0 0 36 36', 'aria-hidden': 'true', style: { display: 'block' } },
        h('circle', { cx: 15, cy: 14.6, r: 8.6, fill: 'none', stroke: 'currentColor', strokeWidth: 2.6 }),
        h('path', { d: 'M21.4 21 28.3 27.9', stroke: 'currentColor', strokeWidth: 3.1, strokeLinecap: 'round' }),
        h('path', { d: 'M10.9 14.1h8.2M15 9.9v8.4', stroke: '#159a8e', strokeWidth: 1.6, strokeLinecap: 'round', opacity: 0.85 }),
        h('circle', { cx: 10.9, cy: 14.1, r: 1.7, fill: '#159a8e' }),
        h('circle', { cx: 19.1, cy: 14.1, r: 1.7, fill: '#159a8e' }),
        h('circle', { cx: 15, cy: 9.9, r: 1.7, fill: '#159a8e' }))
    }

    function SidebarIcon() {
      return h('svg', {
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        style: { display: 'block' },
      },
        h('circle', { key: 'lens', cx: 10.5, cy: 10.5, r: 6.2 }),
        h('path', { key: 'handle', d: 'm15.2 15.2 4.6 4.6' }),
        h('path', { key: 'nodes', d: 'M8 10.5h5M10.5 8v5' }),
        h('circle', { key: 'n1', cx: 8, cy: 10.5, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'n2', cx: 13, cy: 10.5, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { key: 'n3', cx: 10.5, cy: 8, r: 1, fill: 'currentColor', stroke: 'none' }))
    }

    return {
      inject: ['slots', 'locale'],
      __test: { App, Overview, ProviderGuide, ToolsTab, ClientsTab, WorkflowsTab, SettingsTab, LogsTab, sampleValue, pickLocalized, ZH, EN },
      apply(ctx) {
        ctx.effect(function () {
          return ctx.locale.register(NS, { zh: ZH, en: EN })
        }, 'dsh-reverse-engine: dictionaries')
        const t = typeof ctx.locale.bind === 'function'
          ? ctx.locale.bind(NS)
          : (key, params) => translate(ZH, key, params)
        ctx.slots.inject('main', function () {
          return ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, function ReverseEnginePanel() {
            return h(App, { t, toast })
          })
        })
        ctx.slots.inject('sidebar.panellist', function () {
          return ctx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 12,
            locale: NS,
            label: function () {
              return t('sidebar.label')
            },
          }, SidebarIcon)
        })
      },
    }
  },
})
