# Changelog

## 0.1.0 — 2026-12-04

- First release.
- Host bridge that owns one local REA engine (`rea-agents` 7.0.0) over its MCP
  stdio protocol, with serialized calls, cancellation, timeouts, restart, and a
  bounded stderr/event ring buffer.
- Sidebar console: engine and runtime status, searchable 274-tool catalog with a
  runnable JSON editor, 43-client registration preview/apply, six guided
  workflows, provider readiness, settings, and logs.
- Agent tools: `rea_tools`, `rea_call`, `rea_status`, `rea_workflow`, plus the 11
  core REA tools registered under their canonical names.
- One-click runtime install fallback for linked checkouts, skill install/refresh
  through `rea setup --skill`, and an optional loopback HTTP MCP endpoint.
- Localized English and Simplified Chinese UI, original sidebar icon, CI, and
  release packaging.
