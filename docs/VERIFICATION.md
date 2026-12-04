# Verification

This release was exercised on Windows 11 with DeepSeek Harness Desktop
(`0.2.2-rc.5`), Node.js 26.13.1, and REA 7.0.0.

## Automated

| Check | Result |
|---|---|
| `python scripts/build_zip.py` | 41 entries, POSIX `/` paths, explicit directory entries, regular-file Unix modes, required package files, and no `..`, absolute, or symlink entries |
| `node --test tests/` | 36 passing tests: engine handshake/catalog/call/timeout/cancel, settings, catalog search and exposure, JSON routes, Host registration, client module and dictionaries, provider-guide structure and rendering, parameter descriptions and the generated reference |
| `node scripts/validate.mjs` | Package manifest, exports, locales, icon, catalog metadata, client list, provider guides, parameter descriptions, `PARAMETERS.md` coverage, usage images, and patch validated |
| `npm pack` | 27 files, about 70 kB tarball, no tests or scratch files |
| Packaged install | `npm install ./dsh-reverse-engine-0.1.0.tgz` in a clean consumer project installed 34 packages and resolved `rea-agents` 7.0.0 through the plugin's dependency |
| React + jsdom harness | Mounted the real client module with real React: Overview, Tools, Clients, Workflows, Settings, and Logs tabs render; a tool runs and shows its structured result |

## Live Harness

- Installed from the local checkout with `plugin_manager install_bundle`;
  the bundle row activated without warnings.
- The sidebar label and prompt section appeared only while the bundle was
  enabled, and disappeared when it was disabled.
- The Host spawned exactly one `rea mcp` child using the auto-detected Node.js
  and the runtime installed under `<DSH_HOME>/dsh-reverse-engine/runtime`.
- `rea_status` returned engine `ready`, 274 tools, 6 prompts, and the 11-tool
  core exposure.
- `rea_tools` searched the catalog (32 matches for "javascript application
  asar").
- `inspect_artifact` returned complete ZIP inventory Evidence for a local
  sample archive, with Evidence ID and coverage.
- The installed runtime was produced by the plugin's own install action, and
  auto-discovery then found it without an explicit path.

## Not verified here

- The rendered sidebar page could not be inspected through browser automation:
  the Desktop renderer fetches over its authenticated IPC bridge, and no headless
  browser profile with that session was available. The client module was instead
  rendered and interacted with under React + jsdom, and its slot registration
  follows the documented `main` + `sidebar.panellist` contract. The 0.1.1
  button-ink and page-scroll fixes follow the theme's inverted-label and
  flex-child contracts; refresh the Desktop window after installation and open
  **Reverse engineering** to confirm the visual result.
- Ghidra, IDA, Hopper, and Kuna were not installed on this machine, so the
  provider panel reports their real "unavailable" states but no native
  decompilation was run. The installation guides were checked for the providers'
  documented version, environment, and licensing constraints.
- No third-party agent client was reconfigured during verification; previews
  were generated with `rea setup --dry-run` and checked, but registration was
  left to the user from the Clients tab.

## Reproduce

```bash
node scripts/validate.mjs
node --test --test-timeout=60000 tests/
npm pack
```
