# Changelog

## 0.1.8 — 2026-12-08

- Refresh all usage screenshots from the current console: Overview, Tools
  (including the new parameter table), Clients, Workflows (including workflow
  arguments), Settings, and Logs.
- Store the image-heavy tabs as WebP and update `USAGE.md` (English and
  Simplified Chinese) plus the image validation list to the new filenames.

## 0.1.7 — 2026-12-04

- Normalize the published author metadata to **Zmang-Tech**: `package.json`
  now uses an author object with the organization URL, and `LICENSE` carries
  the `Copyright 2026 Zmang-Tech` line (the Apache-2.0 text is unchanged).
- Make future commits in this checkout use the `Zmang-Tech` identity; existing
  history is preserved so published tags and the market's commit reference stay
  valid.
- Rebuild the POSIX plugin zip and publish `0.1.7`.

## 0.1.6 — 2026-12-04

- Document the offline-zip install path and why the POSIX zip is required; the
  README no longer says the package is unpublished.
- Refresh the bundled zip with the corrected README.

## 0.1.5 — 2026-12-04

- Fix the offline plugin zip rejected by the DSH plugin upload as
  "unsafe path or symbolic link": Windows `Compress-Archive` wrote backslash
  entry names, so the release zip now uses a POSIX builder with `/` names,
  explicit directory entries, and regular-file Unix modes (matching
  `dsh-gitlab-flow`).
- Build the plugin zip in CI and release with the same `scripts/build_zip.py`
  so local and published artifacts are identical in layout.
- Remove older local `dist` zips that used the unsafe Windows layout.

## 0.1.4 — 2026-12-04

- Add `PARAMETERS.md`: a complete, field-by-field reference for all 274 tools
  and all six guided workflows, with an English/Simplified Chinese switch,
  types, required flags, enums/defaults, examples, and descriptions.
- Fill the compact MCP schema's missing parameter descriptions from the pinned
  REA CLI manifest (178 per-tool maps plus a 418-entry fallback), so the UI,
  `PARAMETERS.md`, and the generated samples explain what to type.
- Show a parameter table in the Tools and Workflows tabs with type, required,
  description, and example, plus a link to the full reference.
- Cover the parameter map and generated reference with tests (36 total) and
  validate that `PARAMETERS.md` ships every tool.

## 0.1.3 — 2026-12-04

- Correct the Tools, Clients, and Workflows screenshot references in
  `USAGE.md` so every embedded image resolves to a shipped file.
- Validate every `USAGE.md` image reference in `npm run check`.

## 0.1.2 — 2026-12-04

- Add `USAGE.md`: a bilingual, screenshot-led walkthrough of every sidebar tab
  (Overview, Tools, Clients, Workflows, Settings, Logs), the first-investigation
  recipe, and common problems, with English and Simplified Chinese sections and
  a language switch.
- Link the usage guide from both READMEs and include it in the npm package.

## 0.1.1 — 2026-12-04

- Fix primary button contrast: button ink now uses the theme's inverted label
  token, so white-on-white buttons in the dark theme are readable.
- Fix page scrolling: the console fills the main panel and scrolls vertically,
  so long Settings, Clients, and provider-guide content is reachable.
- Add an installation guide for every native engine (Ghidra, IDA, Hopper, Kuna)
  with Windows, macOS, and Linux tabs, bilingual steps, copyable commands and
  registration snippets, environment requirements, verification, and limits.
- Expose the guides from `GET /api/rea/providers` and cover them with 33 tests.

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
