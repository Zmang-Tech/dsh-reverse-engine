# Parameter reference

**English** · [简体中文](#简体中文)

Complete parameter lists for all **274 REA tools** and **6 guided workflows** in REA 7.0.0, as advertised by `tools/list` and `prompts/list`.

## English

### How to read this reference

- Every tool table lists the **top-level JSON fields** the tool accepts. Dotted names (`parent.child`) are nested object fields; pass them as nested JSON.
- **Required = yes** means the field must be present. Everything else is optional.
- **Allowed / default** shows enums, constants, defaults, numeric ranges, and regex constraints.
- **Example** is generated from the schema; replace placeholder strings with real values.
- Paths must be absolute on the machine running REA. Use forward slashes or escaped backslashes in JSON.
- Evidence-producing tools return canonical Evidence. Pass the returned `evidence_id` or a retained reference to follow-up tools.
- The plugin UI's **Tools** tab shows the same fields live, with **Fill example** and **Copy rea_call example**.

### Tools

### Family: adb

#### `capture_adb_screen`

Capture one frame of the device screen as a PNG (`screencap -p` through exec-out, no device-side file) into a caller-selected output directory, digesting it and reporting its dimensions. No recording or interaction.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the captured PNG; must not already contain it |

#### `collect_adb_bugreport`

Collect one device-generated bugreport archive (`adb bugreport`) into a caller-selected output directory, digesting the zip. The archive contains the device's own dumpstate, dumpsys, and logcat report; collection can take minutes. Read-only with respect to configuration.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the bugreport archive; REA writes exactly one new zip into it |

#### `inspect_adb_client`

Inspect the caller-selected adb client: resolved binary, version, and install path. Never contacts devices and never starts the adb server. REA never installs platform tools; select a binary with REA_ADB_PATH (absolute) or adb on PATH.

_This tool takes no parameters; pass `{}`._

#### `inspect_adb_device`

Inspect one device's build identity through a fixed `getprop` whitelist: Android and SDK versions, security patch, fingerprint, product identity, CPU ABIs, and debuggable flag, plus the observed emulator indicator ro.kernel.qemu. Present properties retain empty values; omitted keys were not reported. Read-only with respect to the device.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |

#### `inspect_adb_display`

Read physical and override size/density from `wm size` and `wm density`. Malformed numeric declarations are retained in numeric_issues with partial coverage; optional values remain null. Required physical-size failures retain partial display facts. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |

#### `inspect_adb_package`

Inspect installed-package versions, install times, installer, user id, flags, and requested-permission count through read-only `dumpsys package`. Malformed numeric declarations are retained in bounded numeric_issues and make coverage partial; version_code stays exact text. Unknown sections are not inferred.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | Installed package to inspect |

#### `inspect_adb_window`

Report the window manager's focus declarations with display context, original lines and explicit summary status. Reads `dumpsys window windows`, falling back to `displays` only when no focus field is declared. Singular fields are unknown for multiple contexts or repeated declarations; inspect focus_contexts for every observation. Read-only; no interaction occurs.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |

#### `install_adb_package`

Install one local APK on the device (`adb install [-r]`), recording the APK's host digest and byte size. A device-mutating tool: `replace_requested` records whether `-r` was selected; `replaced` is null because install success does not establish prior package state. The device's own Success/Failure verdict is preserved with its reason.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `apk_path` | string | yes | pattern: ^[^\x00]*$ | `""` | Existing local APK file to install |
| `replace` | boolean | no | — | `false` | Request replacement mode and keep existing app data if present (adb install -r); does not establish whether the app was already installed |

#### `list_adb_devices`

List attached devices exactly as `adb devices -l` reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its evidence basis. Emulators and USB or network devices appear alike; REA neither starts nor manages them. transport_id_text preserves exact full-range transport identity; transport_id is its safe numeric projection or null. May start the local adb server on first use.

_This tool takes no parameters; pass `{}`._

#### `list_adb_directory`

List the immediate children of one absolute device directory, including hidden entries: names, kinds, permissions, owner, group, sizes, dates, and symlink targets. Names and targets preserve embedded newlines. Recognizes the standard errors for absent paths and denied reads. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | Absolute device directory path to list, including hidden children |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting entry index; defaults to 0 |

#### `list_adb_features`

List the device's declared hardware and software features (`pm list features`) for device fingerprinting. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting entry index; defaults to 0 |

#### `list_adb_packages`

List installed packages on one device with each base APK's device path, optionally scoped to third-party or system packages. Paths are device filesystem paths, not host-local. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `scope` | string | no | enum: all, third_party, system | `"all"` | Package scope: all packages, third-party only (-3), or system only (-s) |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting entry index; defaults to 0 |

#### `list_adb_processes`

List running processes exactly as `ps -A` reports them: user, pid, ppid, rss, state, and name. Useful for pairing with instrumentation lanes. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting entry index; defaults to 0 |

#### `list_adb_services`

List the device's binder services with their interfaces (`service list`). Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting entry index; defaults to 0 |

#### `pull_adb_file`

Pull one absolute device path (a database, shared-preferences XML, or any readable file) into a caller-selected output directory, digesting it with SHA-256. The local copy must not already exist. Read-only with respect to the device.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | Absolute device filesystem path to pull |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled file; must not already contain the file |

#### `pull_adb_package`

Pull one installed package's complete APK set (base plus every split, as `pm path` reports) from the device into a caller-selected output directory, creating a package-named subdirectory that must not already exist. Every pulled file is digested with SHA-256; partial pulls keep successful artifacts and per-file failure reasons. The device keeps the originals.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | Installed package name whose APK set is pulled |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |

#### `push_adb_file`

Push one local file to an absolute device path. If the destination is an existing directory, adb places the file inside it under the local basename and the result reports that file path. A device-mutating tool: checks for an existing destination file before transfer and refuses it unless overwrite is explicitly requested; this check is not atomic and another process can create the path before adb writes. The private staged copy remains non-writable and preserves source executable bits. When the …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `local_path` | string | yes | pattern: ^[^\x00]*$ | `""` | Existing local regular file to push |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | Absolute destination path on the device |
| `overwrite` | boolean | no | — | `false` | Allow replacing an existing device file; refused by default |

#### `read_adb_logcat`

Read a bounded dump of the device log (`logcat -d -t`) for one buffer, optionally restricted to a process id. No streaming, no clearing; the newest lines are kept when the count cap trims. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `count` | integer | no | range: 1..10000 | `0` | Number of most recent lines to read (logcat -d -t) |
| `buffer` | string | no | enum: main, system, radio, events, crash | `"main"` | Log buffer to read (logcat -b) |
| `pid` | integer | no | range: 1..∞ | `0` | Restrict to one process id (logcat --pid) |

#### `read_adb_setting`

Read one settings value (`settings get`) from the system, secure, or global namespace. Absent keys report the device's own null observation. Read-only; writing settings is not exposed.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `namespace` | string | yes | enum: system, secure, global | `"system"` | Settings namespace to read |
| `key` | string | yes | pattern: ^[\-.0-9A-Z_a-z]+$ | `""` | Setting key to read |

#### `resolve_adb_packages`

Find installed packages by case-insensitive package-name substring and return each base APK device path. Pass an exact returned name to pull_adb_package to retrieve its base and split APKs. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `query` | string | yes | — | `""` | Case-insensitive substring matched against installed package names (e.g. whatsapp) |

#### `start_adb_activity`

Start an intent with `am start -W`: one action, optional data URI, optional explicit component, and up to 16 typed extras (string, boolean, int, long, float). A device-mutating tool; the full wait report determines success, with failed-attempt facts and raw output retained.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `action` | string | yes | pattern: ^[A-Za-z][\-.0-9A-Z_a-z]*$ | `""` | Intent action to start |
| `data_uri` | string | no | pattern: ^[^\x00\x09-\x0d ]+$ | `""` | Intent data URI (-d) |
| `component` | string | no | pattern: ^[\-.0-9A-Z_a-z]+/[$\-.0-9A-Z_a-z]+$ | `""` | Explicit component to start (-n) |
| `extras` | array | no | — | `[]` |  |

#### `start_adb_app`

Start one installed app's resolved launcher activity with `am start -W -n`. A device-mutating tool for dynamic analysis. The full wait report determines success; failures retain launch-attempt facts and raw output. Pair with `read_adb_logcat` (pid filter) and `list_adb_processes` to observe the app, and `stop_adb_app` to end the run.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | Installed package whose launcher activity is started |

#### `stop_adb_app`

Force-stop every process of one package (`am force-stop`), ending a dynamic-analysis run. A device-mutating tool; it succeeds whether or not the package had running processes.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | Package whose processes are force-stopped |

#### `uninstall_adb_package`

Request package removal for user 0 (`adb shell pm uninstall --user 0`) without data retention. A device-mutating tool; absent packages report the device's own refusal reason.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | Installed package to uninstall |

### Family: android

#### `inspect_android_class`

Inspect one exact Android class's methods, fields, inner classes, DEX prototypes and encoded static final values without generating source. Select an overload_index from these results for inspect_android_method; indices are artifact/engine-session scoped and prototypes are not complete raw method IDs. Optional mapping_path adds verified R8/ProGuard names separately; observed names remain primary. detail summary retains complete Evidence and returns counts and overloaded method names; omitted det…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` |  |
| `mapping_path` | string | no | pattern: ^[^\x00]*$ | `""` | Absolute local R8/ProGuard mapping.txt; names are annotated, never replaced |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-class","offset":0,"limit":0,"facet":"methods","names":[]}` | JSON android-class methods, fields, inner-classes or mapping-symbols view; requires --detail summary and --evidence_output |

#### `inspect_android_jni_bindings`

Link an APK's DEX native declarations to Java_* exports and static JNINativeMethod candidates by ABI and exact library occurrence, without executing it or loading libraries. Returns digests, relation IDs, slot/relocation provenance and explicit partial/unknown coverage; a candidate match does not prove uniqueness or runtime registration. Declaration filters and ABI/library filters narrow results; RegisterNatives attribution uses the full declaration inventory first. Default summary retains compl…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `class_name` | string | no | — | `""` |  |
| `method_names` | array | no | — | `[]` |  |
| `descriptors` | array | no | — | `[]` |  |
| `abis` | array | no | — | `[]` |  |
| `library_paths` | array | no | — | `[]` |  |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-jni","offset":0,"limit":0,"indices":[],"collection":"declarations"}` | JSON android-jni collection page; requires --detail summary and --evidence_output |

#### `inspect_android_method`

Decompile one Android method, with explicit overload_index when names collide and smali fallback when needed. Reports DEX prototype, representation, fallback markers and source truncation; display signatures may be aliases. Optional mapping_path annotates R8/ProGuard names without replacing observed names. detail summary retains complete Evidence and returns the selected body without duplicate class metadata; omitted detail is complete within the agent result budget, else the retained summary. U…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` |  |
| `mapping_path` | string | no | pattern: ^[^\x00]*$ | `""` | Absolute local R8/ProGuard mapping.txt; names are annotated, never replaced |
| `method_name` | string | yes | — | `""` | Omit for class references; select ambiguous methods with overload_index |
| `overload_index` | integer | no | range: 0..∞ | `0` | Explicit zero-based index among same-name methods; required when ambiguous |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `inspect_android_package`

Inspect APK package/SDK/permission declarations, decoded manifest, static components and class/resource counts without executing it or verifying signatures. Requires caller-supplied JADX MCP JAR and JDK. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it and returns declarations with component counts instead of component rows and manifest text. With summary, view kind android selects facet components (exact filters, fields, p…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android","facet":"manifest","offset":0,"limit":0}` | JSON android manifest/components/component-summary view; requires --detail summary and --evidence_output |

#### `search_android_classes`

Search top-level decompiler class-name rows in an explicit local APK by case-sensitive substring. Empty query matches every row. Use limit and offset to page through matches. Duplicate counts describe the returned rows; the provider accepts only class names for lookup, so these rows do not identify which same-name class node a later lookup selects. Retains artifact and engine identity; no APK execution.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `query` | string | yes | — | `""` | Case-sensitive class-name substring; empty lists all classes |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of matching class names to return (default 256); next_offset starts the next page |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting match index; defaults to 0 |

#### `trace_android_references`

Trace incoming static using nodes to an exact Android class or selected method overload. A method target may be an external class directly named by DEX invokes: target_definition external and reference_scope direct_dex_invokes identify this narrower inventory, without inventing a class definition or body. Ambiguous external requests list observed DEX prototypes; select overload_index explicitly. For APK-defined targets use inspect_android_class. The total counts containing nodes, not individual …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` |  |
| `method_name` | string | no | — | `""` | Omit for class references; select ambiguous methods with overload_index |
| `overload_index` | integer | no | range: 0..∞ | `0` | Index among defined methods or observed external prototypes listed by an ambiguous query |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-references","facet":"references","offset":0,"limit":0,"fields":[]}` | JSON android-references top-classes or references view; requires --detail summary and --evidence_output |

### Family: apktool

#### `decode_android_resources`

Decode APK resources with apktool d --no-src: readable manifest, version/SDK facts, string resources/locales and decoded file count. Uses a temporary workspace removed after projection; smali/source recovery belongs to JADX. Strings default to 2000 valid entries per table; use string_offset/string_limit and table.page.next_offset for later pages, checking target.sha256 across calls. Per-call string budgets can be raised without restart. decode_timeout_ms controls decoding (default 600000 ms), in…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK file to decode |
| `include_strings` | boolean | no | — | `false` |  |
| `string_offset` | integer | no | range: 0..∞ | `0` | Zero-based offset into valid parsed strings in each selected table, default 0. Retry the same APK and locale with the returned page.next_offset to retrieve later strings; verify target.sha256 across calls. |
| `string_limit` | integer | no | range: 1..∞ | `0` | Maximum strings returned per selected table, default 2000. Applies on this decode; no restart. Independent of XML read and aggregate output budgets. |
| `max_total_strings` | integer | no | range: 1..∞ | `0` | Aggregate returned string copies, default 10000. The legacy multi-locale shape charges the primary strings twice; string_tables_only avoids that copy. Raise this or select fewer locales when exhausted. |
| `max_string_table_bytes` | integer | no | range: 1..∞ | `0` | UTF-8 source byte admission for each strings.xml, default 8388608. Raise this and, when necessary, max_total_string_table_bytes to retry an oversized table. Applies on the next decode; no restart. |
| `max_total_string_table_bytes` | integer | no | range: 1..∞ | `0` | Aggregate XML bytes read across distinct physical string tables, default 33554432. Raise this or select fewer locales. Does not raise per-table admission or string output budgets. |
| `string_tables_only` | boolean | no | — | `false` | Return selected strings only in string_tables, leaving top-level strings empty. Omit to preserve the primary strings field. |
| `locale` | string | no | pattern: ^(?:[a-z]{2,3}(?:-(?:r?[A-Z]{2}\|[0-9]{3}))?\|b\+[a-z]{2,3}(?:\+[0-9A-Za-z]{2,8})*)$ | `""` | Project strings from res/values-<locale>/strings.xml instead of the default table |
| `locales` | array | no | — | `[]` | Repeat to project multiple localized string tables, e.g. --locales de --locales pt-BR |
| `decode_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Decode wall-clock budget in milliseconds (default 600000), from apktool d start through process exit. Omitted means 600000. Applies on the next decode. Does not raise producer_limits.output_bytes or the version probe. |
| `producer_limits` | object | no | — | `{"output_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |
| `view` | object | no | — | `{"kind":"android-resources","facet":"strings","offset":0,"limit":0,"locales":[]}` | JSON android-resources strings or manifest view; requires --detail summary and --evidence_output |

#### `inspect_apktool_client`

Inspect the caller-selected apktool launcher: resolved command, selection source, and version. Decodes nothing. REA never installs Apktool or Java; select a launcher with REA_APKTOOL_COMMAND (absolute) or apktool on PATH.

_This tool takes no parameters; pass `{}`._

### Family: application

#### `act_on_build_computer`

Act on a running build computer with screenshot, click, drag, scroll, type, type_secret, key, wait, reset; actions can change app state. Returns driver content/images and structured results, with each action logged. Points use the latest frame's pixels (take a screenshot first), or space norm on 0..norm_scale; count 2 double-clicks, drag path has 2..50 points, and keys names one W3C chord (ctrl+s is translated). Region screenshots crop the latest frame rather than recapture; use a full screensho…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `action` | string | yes | enum: screenshot, click, drag, scroll, type, type_secret, key, wait, reset | `"screenshot"` | A unique compiled UI action selector or interface object ID |
| `x` | number | no | — | `0` |  |
| `y` | number | no | — | `0` |  |
| `frame_id` | string | no | — | `""` |  |
| `space` | string | no | enum: frame, norm | `"frame"` |  |
| `norm_scale` | number | no | range: 0..∞ | `0` |  |
| `button` | string | no | — | `""` |  |
| `count` | integer | no | range: 1..∞ | `0` | Maximum results to return; the engine protocol caps pages at 100 |
| `modifiers` | array | no | — | `[]` |  |
| `path` | array | no | — | `[]` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `duration_ms` | integer | no | range: 0..∞ | `0` | Instrumentation duration in milliseconds |
| `direction` | string | no | enum: up, down, left, right | `"up"` | Reference direction. Defaults to outgoing. |
| `amount` | integer | no | range: 1..∞ | `0` |  |
| `text` | string | no | — | `""` |  |
| `secret` | string | no | pattern: ^[0-9a-z][\-.0-9_a-z]{0,62}$ | `""` |  |
| `keys` | array | no | — | `[]` |  |
| `repeat` | integer | no | range: 1..∞ | `0` |  |
| `ms` | integer | no | range: 0..∞ | `0` |  |
| `region` | array | no | — | `[]` |  |
| `format` | string | no | enum: png, jpeg | `"png"` | Producer capture format |
| `quality` | integer | no | range: 1..100 | `0` |  |
| `screenshot` | boolean | no | — | `false` | Capture the selected window; screenshot or accessibility must be enabled. |

#### `build_reconstruction_obligation_ledger`

Build a deterministic reconstruction-obligation ledger from an authenticated Evidence bundle, reviewed obligations and an explicit reconstruction manifest. Returns the complete ledger, closure digest and typed diagnostics. Duplicate owners, missing cases or parser/type, weak verifier authority, unenumerated claims, contradictions, dependencies and residual unknowns fail closed; static candidates remain candidates. Advertised in reduced form by the compact input schema profile; the server still v…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `evidence_bundle` | object | yes | — | `{}` | Read the exact retained-evidence source ID from this local Evidence bundle without reopening the target; omit for inline Evidence |
| `reviewed_obligations` | array | yes | — | `[]` |  |
| `manifest` | object | yes | — | `{}` | Environment manifest Evidence JSON path (inspect-analysis-view environment-manifest output) |

#### `check_build_task`

Evaluate saved-state task checks or run a screen_judge through its configured model endpoint on a running exported app. Returns per-check results, settling status and optional witness state. Reads data/get after files settle using exported verifier semantics; screen_judge captures the screen and uses the agentenv runner with three votes per question. Reads every 0.5 s, waits for 3 s of stable bytes, and bounds observation at 15 s; unsettled results use the last completed read, with read_cut for …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `task` | object | yes | — | `{"name":"","prompt":"","checks":[],"readers":[]}` | Task file to validate against the capture and add with its verifier and eval; repeat for several tasks, each checked at its own end |
| `task.name` | string | yes | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `task.prompt` | string | yes | — | `""` |  |
| `task.checks` | array | yes | — | `[]` |  |
| `task.readers` | array | no | — | `[]` |  |
| `stage` | string | no | enum: seed, after_edit, near_miss, after_reset | `"seed"` |  |
| `directory` | string | no | pattern: ^[^\x00]*$ | `""` | Bundle directory to create; must be absent or empty, nothing is overwritten; omit only with --dry-run |

#### `close_build_computer`

Tear down a build computer and discard its state, cancelling its active call and refusing queued calls. Tries agentenv first, then REA_DOCKER_COMMAND on only that sandbox's named/labelled containers. Unconfirmed teardown reports remaining resources and retains the computer for another close attempt.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `compare_application_versions`

Compare two authenticated JavaScript Application Graph versions, supplied inline or by exact retained reference. Returns added, removed, changed, ambiguous and unknown entities with the full changed_from graph. Pairing uses unique exact digest, source-map, structural or semantic-key tiers; no fuzzy or module-ordinal pairing. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left_native_observations` | array | no | — | `[]` |  |
| `right_native_observations` | array | no | — | `[]` |  |
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |

#### `compare_javascript_export_shapes`

Compare static return-property shapes for one exact module/export on each authenticated JavaScript Application Graph, inline or retained. Variants pair only by reciprocal unique literal discriminants. Returns JSON Pointer changes while keeping property presence separate from value resolution: complete property coverage can establish an addition/removal even when values are unresolved. Dynamic values, incomplete coverage and unpaired variants stay unknown. Does not execute JavaScript; runtime beh…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left_module_path` | string | yes | — | `""` |  |
| `left_export_name` | string | yes | — | `""` |  |
| `right_module_path` | string | yes | — | `""` |  |
| `right_export_name` | string | yes | — | `""` |  |
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |

#### `compare_source_to_bundle`

Map committed historical source to an authenticated JavaScript Application Graph. Supply HistoricalSourceGraph inline or as {kind:"file",path:"/absolute/source.json"}, and graph Evidence inline or retained. Uses explicit digest, source-map and path signals to classify unchanged, modified, removed, split, merged, duplicated or unknown; incomplete coverage and ambiguous weak matches never establish absence or force pairing. Candidate signals are opt-in. Omitted view returns the full report; view {…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `reference` | object | yes | — | `{}` |  |
| `application` | object | yes | — | `{}` |  |
| `view` | object | no | — | `{}` | JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `compare_static_and_observed_endpoints`

Compare static JavaScript endpoints with requests recorded in HAR Evidence, supplied inline or retained; acquires no files, targets or URLs. Returns exact or inferred template pairings and explicit unknowns; root-relative targets need a declared origin. Not-observed requires an exercised origin, all parent records retained and none excluded; it never means hidden, unused or inaccessible. Default summary retains the full comparison for inspect_analysis_view kind endpoint-comparison (static-endpoi…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `application` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `capture` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | A .har file, or capture Evidence JSON from inspect-web-network-capture (HAR) or capture-browser-scenario |
| `origin` | string | no | — | `""` | Remote connection origin |
| `view` | object | no | — | `{"kind":"endpoint-comparison","offset":0,"limit":0,"collection":"static-endpoints","endpoint_ids":[]}` | JSON page selection; requires --detail summary and --evidence_output |
| `detail` | string | no | enum: summary, complete | `"summary"` | Summary retains the complete comparison and returns counts and source coverage. Use inspect_analysis_view kind endpoint-comparison for selected rows; complete returns all facts inline. |

#### `evaluate_reconstruction_coverage`

Check evidence-backed reconstruction coverage for one named boundary. Missing ownership or inventory is partial; stale, weak, truncated, skipped, unresolved or conflicting verifier proof is unknown. Contradictions, failed proof, missing owners and authority-routing failures fail closed. Advertised in reduced form by the compact input schema profile; the server still validates complete canonical inputs.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `coverage` | object | yes | — | `{}` | Exact reconstruction-coverage commitment to verify. |
| `boundary_id` | string | yes | — | `""` | Exact identifier of a boundary declared in the reconstruction coverage. |

#### `export_build_environment`

Export the stopped capture and given tasks as an agentenv app bundle, seeded at seed. Each task uses its selected end checkpoint (end by default) and its captured near-<task name> when present. The bundle's eval lists every task; verified files are copied to a new/empty host directory. Refuses publication if names or contents contain declared secrets, including UTF-16/hex/base64/URL/gzip forms; errors identify handles and files. Files under the owned paths that changed between the pre-sign-in an…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | — | `""` | The id start_build_computer returned. |
| `tasks` | array | yes | — | `[]` | The tasks, each with its own name; the first is usually the one checked at end. |
| `directory` | string | yes | — | `""` | A new or empty folder on this host for the bundle. |
| `name` | string | no | — | `""` | The environment's name; derived from the app by default. |
| `withhold` | array | no | — | `[]` | Files under the owned paths to withhold from the seed as sign-in or licence state beside those the sign-in checkpoints find, such as a trial's licence file the app writes at first launch; relative to the home. |
| `seed_sign_in` | boolean | no | — | `false` | Seed the withheld files after all; needs a seed_sign_in consent from record_build_consent on this computer. |

#### `export_environment_bundle`

Write an agent environment bundle from capture_browser_scenario Evidence or HAR inspect_web_network_capture Evidence to an absent absolute output_directory whose parent exists. Copies complete capture Evidence, including recorded bodies, and derives replay/state read tools and served/withheld writes with coverage and next-recording hints. Preview the same coverage with inspect_analysis_view kind environment-coverage. dry_run reports without writing but still validates the destination. Uses defau…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Existing evidence bundle JSON path |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `name` | string | no | pattern: ^[0-9a-z]+(?:-[0-9a-z]+)*$ | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `template_rules` | array | no | — | `[]` |  |
| `package_tarball` | string | no | pattern: ^[^\x00]*$ | `""` | Packed rea-agents tarball (npm pack) copied into the env folder and installed by the Dockerfile instead of the registry package pinned to this version |
| `dry_run` | boolean | no | — | `false` | Run every stage and report, but write nothing |

#### `export_web_scripts`

Export JavaScript bytes already retained in one local inspect_web_page or capture_browser_scenario JSON capture (normalized result or complete Evidence). Writes scripts and a digest-verified manifest into an absent absolute output_directory. Returns all source URLs, script or transaction/event references, unavailable states, and an analysis_input for analyze_javascript_application when any bytes were exported. Include script sources in inspect_web_page or select capture.network.response_body in …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `capture_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |

#### `guided_workflows`

List or render REA's existing guided workflows. Rendering returns guidance only; it does not inspect targets, start analysis, or change session state. Provide a complete input group: action; action + workflow_id + [arguments].

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `action` | string | yes | enum: list, render | `"list"` | List available workflows or render one |
| `workflow_id` | string | no | — | `""` | Guided workflow identifier for --action render |
| `arguments` | object | no | — | `{}` |  |

#### `inspect_analysis_settings`

Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points. No active target is required. Filters intersect. If an error already names a setting and its bounds, update_analysis_settings can be called directly. Explicit per-call arguments override runtime defaults. Active worker values are not observed by this configuration view.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `settings` | array | no | — | `[]` |  |
| `operation` | string | no | — | `""` | GNU-style objdump operation to run. |
| `provider` | string | no | — | `""` | Deep-analysis provider, or desktop_build for a desktop build host, whose readiness is required |

#### `inspect_analysis_view`

Read summaries, selected facts, or pages from completed Evidence without rerunning analysis. Use the producing tool’s retained-view handoff for compatible selectors; the examples here are not exhaustive. Copy normalized_result.parent_evidence_id from a summary into source: {kind: "retained-evidence", evidence_id: "<parent_evidence_id>"}. Other sources are {kind: "inline", evidence: <complete Evidence>} or {kind: "evidence-file", path: "<absolute JSON path>", evidence_id?: "<record ID>"}; select …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{}` | Existing evidence bundle JSON path |
| `view` | object | yes | — | `{}` | JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_api_contract`

Inspect declared APIs in local OpenAPI JSON or GraphQL SDL without a session, network requests or target execution. OpenAPI 3.0/3.1/3.2 returns inline method/path operations with source pointers; references remain unresolved. format:"graphql-sdl" returns types/fields and optional operations_path bindings, preserving aliases, fragment/spread owners and unknowns without expanding fragments or claiming full operation validation. Default summary retains Evidence; view overrides detail. For HTTP rows…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | — | `""` | Absolute path to a local API contract document |
| `max_file_bytes` | integer | no | — | `0` | Maximum bytes per input document (up to 32 MiB); reply paging does not increase parser allowances |
| `detail` | string | no | — | `""` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `format` | string | no | — | `""` | Declared input artifact format. |
| `view` | object | no | — | `{}` | JSON api-contract or graphql-contract page; requires --detail summary and --evidence_output |
| `operations_path` | string | no | — | `""` | Optional absolute path to one local GraphQL operation/fragment document; parsed without execution |

#### `inspect_ntfs_journal`

Inspect USN V2/V3/V4 records from a local acquired NTFS journal with a caller-paired MFT from the same volume. Reads at most 64 MiB per file. Returns source-order events, explicit coverage rows, both SHA-256 identities, and nextFileOffset for another page using the same inputs. V2 MFT references include sequence numbers; opaque V3/V4 IDs remain unresolved. MFT inventory counts are inline by default; select mft_record_limit for up to 32 detailed records, including identity-checked extension attri…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `mft_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `journal_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `max_file_bytes` | integer | no | range: 1..∞ | `0` | Bytes read into memory from each of the MFT and journal acquisitions (default 67108864); the whole acquisition is read, independent of page size. |
| `start_file_offset` | integer | no | range: 0..∞ | `0` | Begin decoding exactly at this source offset, normally the prior nextFileOffset for unchanged input digests. Earlier bytes are not examined. |
| `max_rows` | integer | no | range: 1..200 | `0` | Maximum journal event or coverage rows in this page (1–200; default 50). |
| `mft_record_limit` | integer | no | range: 0..32 | `0` | MFT record details to include (0–32). Default 0 returns inventory counts. Detail pages share a 32-additional-record budget for extension metadata, with up to 32 attribute-list reference results per base record and explicit partial coverage. |
| `mft_record_start` | integer | no | range: 0..∞ | `0` | First MFT stream slot in the requested detail page; use next_record_header_index with unchanged acquisition digests. |

#### `inspect_playwright_trace`

Inspect a local Playwright v10 trace ZIP offline, without browser replay or requests to recorded URLs. Returns action boundaries, console/network facts, screenshot/body references and archive/member/line provenance; no cross-stream total order or complete-capture claim. Context options, most action arguments/results, DOM and resource bytes are not analyzed; credentials use HAR/URL projection. Default summary retains supported Evidence. Use view {kind:"playwright-trace",collection:"events",kinds:…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Playwright trace ZIP path |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `trace_limits` | object | no | — | `{"archive_bytes":0,"decoded_bytes":0,"facts_bytes":0,"metadata_bytes":0,"line_bytes":0}` | Import admission for this call; omitted fields use {"archive_bytes":268435456,"decoded_bytes":33554432,"facts_bytes":33554432,"metadata_bytes":4194304,"line_bytes":4194304,"nesting_depth":64}. archive_bytes bounds the trace ZIP, metadata_bytes its directory reads, decoded_bytes the decoded stream bytes, line_bytes one record line, nesting_depth one record's JSON nesting, and facts_bytes the retain… |
| `trace_limits.archive_bytes` | integer | no | range: 1..∞ | `0` |  |
| `trace_limits.decoded_bytes` | integer | no | range: 1..∞ | `0` |  |
| `trace_limits.facts_bytes` | integer | no | range: 1..∞ | `0` |  |
| `trace_limits.metadata_bytes` | integer | no | range: 1..∞ | `0` |  |
| `trace_limits.line_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `trace_limits.nesting_depth` | integer | no | range: 1..996 | `0` |  |
| `view` | object | no | — | `{"kind":"playwright-trace","offset":0,"limit":0,"collection":"event-text","event_id":""}` | JSON playwright-trace page; requires --detail summary and --evidence_output |

#### `mark_build_checkpoint`

Checkpoint the running capture under a unique name; returns acknowledged counts and up to 10 changed files. Files named by window titles rank first, then state_paths/open files, with caches last. Mark seed after saving the seed and end after saving the first change. For later tasks, build on the preceding change and mark end-<task name>; mark near-<task name> after saving a near miss that must fail one task check. If cancelled while saving the optional screenshot, retry the same name to recover …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `name` | string | yes | pattern: ^[0-9a-z][\-.0-9_a-z]{0,62}$ | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |

#### `measure_build_task`

Measure how hard an exported bundle's task is for a model: run it in fresh agentenv computers on this host, each solve the bundle's own steps with the agent deployed as the solver on the model, 3 times, then 2 more unless they passed none or all, and keep it in the band when it passes 1 to 3 of 5. A solve that did not finish is run again, at most twice, and not counted. Before each solve REA stops if the largest cost so far would take the total past budget_usd; a solve's cost is known only when …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `bundle` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `task` | string | yes | pattern: ^[0-9a-z]+(?:-[0-9a-z]+)*$ | `""` | Task file to validate against the capture and add with its verifier and eval; repeat for several tasks, each checked at its own end |
| `model` | string | yes | — | `""` |  |
| `agent` | string | no | — | `""` |  |
| `budget_usd` | number | yes | range: 0..1000 | `0` |  |

#### `project_android_application_graph`

Build a static Android application inventory from the authenticated nested inventory Evidence returned by inspect_artifact for an APK. Returns component paths/hashes, runtime-family hints and path-based bridge hypotheses. Does not decode DEX, execute the APK or establish runtime calls. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` |  |

#### `project_apple_application_graph`

Build a static Apple application inventory from the authenticated nested inventory Evidence returned by inspect_artifact for an IPA, .app directory, ZIP or DMG. Returns application roots, nested-bundle roles, launchd plists, component paths/hashes, runtime hints and bridge hypotheses. Roles follow path conventions; plist/CMS semantics and runtime calls are not established. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete sour…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` |  |

#### `project_harmony_application_graph`

Build a static HarmonyOS inventory from the authenticated nested inventory Evidence returned by inspect_artifact for a HAP, HSP or App Pack. Returns packaging hints, component paths/hashes, child packages, runtime hints, unclassified components and path-based N-API bridge hypotheses. Does not decode Ark bytecode, parse manifest semantics or establish runtime calls. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` |  |

#### `read_guidance_section`

Retrieve a section selected by search_guidance from the installed REA guidance bundle. Reports stale locators and unavailable bundles explicitly. Returns documentation, not target observations or Evidence.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `locator` | string | yes | — | `""` | Required with --action read; locator returned by search |

#### `record_build_consent`

Record a consent the person gave, in their own words, after you asked them: kind licence when they accepted a licence the app or its installer shows, which you then accept on their behalf, or seed_sign_in when they allowed the bundle to hold their sign-in or licence state. Never record one they did not give. The consent is kept with the computer; the export writes every one into the bundle's consent.json, and seeds withheld state only with a seed_sign_in consent.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `kind` | string | yes | enum: licence, seed_sign_in | `"licence"` | Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `subject` | string | yes | — | `""` |  |
| `url` | string | no | — | `""` |  |
| `words` | string | yes | — | `""` |  |

#### `recover_javascript_sources`

Recover readable modules from local UTF-8 JavaScript bundles into an absent output_directory, without executing application code. Requires caller-supplied Wakaru ^1.13.0 (verified 1.14.0), Linux x64 and util-linux prlimit. additional_paths includes related chunks, preserving each input’s snapshot/provenance. Returns original/derived digests, extraction ranges, source maps, warnings and analysis_input for analyze_javascript_application. Splitting may fall back to one module; original names and ru…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Absolute path to a UTF-8 JavaScript file; never executed |
| `additional_paths` | array | no | — | `[]` |  |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `extraction_mode` | string | no | enum: structural, heuristic, inspection | `"structural"` | Structural module boundaries, heuristic fallback, or finer inspection-only regions |
| `rewrite_level` | string | no | enum: minimal, standard, aggressive | `"minimal"` | Upstream syntax recovery level; runtime equivalence remains unverified |

#### `search_guidance`

Find installed REA workflow guidance by query words. Returns ranked sections, pages and locators for read_guidance_section; every non-generic word must match, with direct section matches ranked before matches spread across children. Reads documentation only, without accessing a target or provider.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `query` | string | yes | — | `""` | Complete literal feature query; use --query=<value> for leading dashes. Supply at least one of the positional query or --query. |
| `limit` | integer | no | range: 1..20 | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `cursor` | string | no | — | `""` | Continuation from the same query's next_cursor |

#### `start_build_capture`

Launch the app under capture on a request-built computer and return its open-window screenshot. Downloads package lists as the computer user to identify sources; do not open the app from its menu first. Early exit reports code, stderr tail and capture details. Documents are recognized from file names/~/ paths in window titles; supply state_paths when titles name something else. Save the seed through the app, mark_build_checkpoint seed, make and save the requested change, mark end, then stop_buil…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `arguments` | array | no | — | `[]` |  |
| `state_paths` | array | no | — | `[]` |  |

#### `start_build_computer`

Start a local agentenv computer, installing/downloading app packages as needed; returns computer_id and a first screenshot. Requires Docker and REA_AGENT_ENV_COMMAND. Request sources install from Ubuntu, apt repositories or a .deb URL and add REA from REA_BUILD_COMPUTER_REA_ARCHIVE in a build-only layer. The app starts later: use start_build_capture, or its Applications > Other menu entry when no capture is active. Set source.electron to apply the export launch policy, adding --no-sandbox unless…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{"kind":"request","desktop_entry":"","electron":false,"window_class":"","install":{}}` | Existing evidence bundle JSON path |
| `screenshot` | object | no | — | `{"region":[],"format":"png","quality":0}` | Capture the selected window; screenshot or accessibility must be enabled. |
| `screenshot.region` | array | no | — | `[]` |  |
| `screenshot.format` | string | no | enum: png, jpeg | `"png"` | Producer capture format |
| `screenshot.quality` | integer | no | range: 1..100 | `0` |  |

#### `stop_build_capture`

Close the captured app and finish its capture. Returns checkpoints, package/sources, limitations and a draft between seed and end when both exist and no declared secret was used. later_drafts contains one draft per later end-<task name>, relative to the preceding end checkpoint. Drafts list owned-path changes, supported before/after structured values, suggested checks and optional unchanged-state guards. Notes explain missing/thin drafts and recovery: add unrecognized documents to state_paths, o…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `trace_application_feature`

Trace a typed literal seed through every reachable part of an authenticated JavaScript Application Graph supplied as inline Evidence or exact same-session retained references. Original static, native, passive-runtime, inferred, and unknown authorities remain distinct; native addon handoffs never open a provider or execute the application. An optional view returns selected facts and retains the complete trace. Declared Evidence fields accept complete records or {"kind":"retained-evidence","eviden…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `native_observations` | array | no | — | `[]` |  |
| `seed` | object | yes | — | `{}` | Typed literal starting point. kind is one of node-id, route, string, channel, module, native-export, or api; value is the literal text. match defaults to contains for string seeds and exact otherwise; an empty value requires match exact. api seeds may add entry_path. Example: {"kind":"module","value":"search.js","match":"exact"}. |
| `semantic_page` | object | no | — | `{}` | Page retained semantic label matches when a string seed has no application match. Defaults to offset 0 and limit 64. |
| `direction` | string | no | — | `""` | Direction in which to traverse or compare relationships. |
| `application` | object | yes | — | `{}` |  |
| `view` | object | no | — | `{}` | Omitted returns the complete trace. summary or a feature-trace page retains the complete trace in this session first; query it again with inspect_analysis_view and the returned parent_evidence_id. |

#### `trace_javascript_semantics`

Trace static JavaScript data-flow, direct call/return, and closure relations from inline application Evidence or an exact same-session retained reference. Dynamic or unsupported semantics remain explicit unknowns; static reachability never claims runtime execution. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id. Advertised in reduced form by the compact input schema profile; the …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `application` | object | yes | — | `{}` |  |
| `query` | object | yes | — | `{}` | Non-empty feature or text query to investigate. |

#### `trace_web_module_imports`

Resolve native ES imports/re-exports from one script in a local export_web_scripts manifest. Verifies the selected source digest/size and returns source positions, resolved URLs/errors and every matching captured candidate. URL query/fragment identities remain distinct; computed imports, bundler IDs and execution remain unknown. Supply importer_url when inline/document-base context is unknown and an import_map when needed. Literal resolution requires absolute REA_BROWSER_EXECUTABLE: caller-suppl…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `manifest_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `script_index` | integer | yes | range: 0..∞ | `0` |  |
| `importer_url` | string | no | — | `""` | Explicit HTTP(S) module URL; useful when captured inline/base context is unknown |
| `import_map` | object | no | — | `{"path":"","base_url":""}` |  |
| `import_map.path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `import_map.base_url` | string | yes | — | `""` |  |

#### `trace_web_source_location`

Map one generated position in an exported script through a caller-paired local source map, verifying manifest/script/map byte identities. Returns all equal-position matches, original positions, resolved source URLs and embedded sourcesContent; pairing does not prove deployment authenticity or execution. Lines are one-based, columns zero-based UTF-16; lookup uses the greatest generated position <= requested across lines. Regular maps and inline indexed sections only; external section URLs are uns…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `manifest_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `script_index` | integer | yes | range: 0..∞ | `0` |  |
| `source_map` | object | yes | — | `{"path":"","url":""}` |  |
| `source_map.path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `source_map.url` | string | yes | — | `""` |  |
| `generated_position` | object | yes | — | `{"line":0,"column":0}` |  |
| `generated_position.line` | integer | yes | range: 1..∞ | `0` | One-based generated line |
| `generated_position.column` | integer | yes | range: 0..∞ | `0` | Zero-based UTF-16 generated column |
| `source_map_limits` | object | no | — | `{"map_bytes":0,"output_bytes":0,"decoded_rows":0,"decoded_segments":0,"decoded_records":0}` |  |
| `source_map_limits.map_bytes` | integer | no | range: 1..536870887 | `0` |  |
| `source_map_limits.output_bytes` | integer | no | range: 1..536870887 | `0` |  |
| `source_map_limits.decoded_rows` | integer | no | range: 1..2147483647 | `0` |  |
| `source_map_limits.decoded_segments` | integer | no | range: 1..2147483647 | `0` |  |
| `source_map_limits.decoded_records` | integer | no | range: 1..2147483647 | `0` |  |
| `source_map_limits.section_depth` | integer | no | range: 1..2147483647 | `0` |  |
| `source_map_limits.codec_heap_mib` | integer | no | range: 128..16384 | `0` |  |
| `decode_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Source-map decode deadline in milliseconds (default 20000), for the owned codec process. Omitted means 20000 and applies on the next trace_web_source_location call. deadlineExpired returns no partial mapping. Byte, record and heap budgets are independent; select source_map_limits to change them. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"source-location","offset":0,"max_bytes":0,"collection":"matches","limit":0}` | JSON source-location matches/source-text view; requires --detail summary and --evidence_output |

#### `update_analysis_settings`

Atomically set or reset editable runtime defaults for new work. Changes survive target close/open but disappear on REA restart; reset restores launch configuration. Follow an error's named setting/bounds directly, then retry after work and cleanup settle; no inspection is needed when they are supplied. Does not change active work, edit files, restart providers, raise client limits or override explicit per-call arguments.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `changes` | array | yes | — | `[]` |  |
| `expected_revision` | integer | no | range: 0..∞ | `0` |  |

### Family: artifact

#### `audit_release_exposure`

Report what static analysis of a shipped application artifact recovers. Accepts one local .app bundle, installation directory, ASAR, or executable. Each check has a stable id, a status, the observation behind it, and fixed remediation text. Unknown and unassessed checks stay in the report. Checks that cannot apply to the detected formats are omitted and listed in coverage.inapplicable_checks. This does not establish that an application is secure. Reads the selected artifact. When the selection i…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Shipped .app bundle, install directory, ASAR, or executable |
| `max_file_bytes` | integer | no | range: 1..∞ | `0` | Selected-file, on-disk PE, and shared packaged-image read budget (default 268435456 bytes); reads are held in memory. Text, source-map, and other package members use the smaller allowances in coverage.allowances. |

#### `compare_wasm_interfaces`

Compare typed core WASM import/export names, kinds and exact signatures from two authenticated inspect_wasm_artifact Evidence records. Select imports, exports or both explicitly. MCP references resolve in the current session; CLI references use an explicitly selected --evidence-bundle. max_interface_bytes selects this comparison's independent representation allowance (default 32MiB); raising it cannot restore omitted producer facts. Duplicate names, unsupported types and missing historical inter…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |
| `max_interface_bytes` | integer | no | range: 1..536870888 | `0` | Typed interface representation admission in bytes (default 33554432, range 1..536870888; maximum follows the runtime string ceiling). Applies on the next inspection or comparison without restart. Raising this does not restore facts omitted from previously produced partial Evidence; inspect again with a larger producer budget first. |
| `scope` | string | yes | enum: imports, exports, both | `"imports"` | Package scope: all packages, third-party only (-3), or system only (-s) |

#### `decode_interface_builder`

Decode compiled storyboard and nib archives inside the active Apple app bundle, including keyed property lists and NIBArchive object tables, into a bounded object, hierarchy, and connection graph. This is static archive parsing; unrecognized archive classes and unresolved code handlers remain explicit unknowns. A full app graph is often several megabytes; detail summary retains it and returns documents with node, edge and coverage counts, then page rows, optionally one document's, with inspect_a…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_documents` | integer | no | range: 1..64 | `0` | Maximum archives to decode |
| `max_objects` | integer | no | range: 1..20000 | `0` | Maximum graph objects |
| `max_connections` | integer | no | range: 1..40000 | `0` | Maximum decoded connections |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted or complete returns the complete decoded graph Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for interface-builder pages. |

#### `decode_signal_recording`

Decode a saved logic/signal recording with an explicitly selected sigrok decoder stack, channels and options. Returns literal text, sample ranges, diagnostics, source/tool identity and coverage. line_offset/line_limit page display lines (default 50; null means all remaining), not annotations or samples; paging does not shorten decoding. Requires Linux, sigrok-cli 0.7.2 through absolute REA_SIGROK_COMMAND, and prlimit. No acquisition or device communication. Empty output does not prove absent tra…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local signal recording |
| `decoders` | string | yes | pattern: ^[^\x00]*$ | `""` | sigrok decoder stack, options and channel assignments, e.g. uart:rx=RX:baudrate=9600 |
| `input_format` | string \| null | no | — | `""` | Explicit sigrok input format and options; omitted means autodetection |
| `annotations` | string \| null | no | — | `""` | Optional annotation selection, e.g. uart=rx-data |
| `line_offset` | integer | no | range: 0..∞ | `0` | Skip this many literal LF-separated output lines |
| `line_limit` | integer \| null | no | — | `0` | Returned output lines per page; default 50 |

#### `extract_artifact`

Write all or selected regular files from the active supported archive to an absent absolute output_root, or a fresh temporary directory if omitted. Use exact inventory occurrence_ids to select files. Returns IDs and actual output paths; successful files persist. A large extraction's written-file list is retained behind its summary, which inspect_analysis_view kind artifact-extraction pages by exact path, glob or artifact ID. Nested archives are copied, not recursively unpacked. Never overwrites;…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `artifact_limits` | object | no | — | `{"bun":{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0},"dotnet_bundle":{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0},"node_sea":{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0},"godot":{"directory_bytes":0},"android_vbmeta":{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}}` | JSON artifact producer admissions: bun, dotnet_bundle, node_sea, godot, android_sparse_image, android_vbmeta, media_asset, android_dtbo, and expanded_bytes. Omitted fields keep defaults; changes apply on the next call without restart. Independent of summary/paging and client delivery limits. |
| `artifact_limits.bun` | object | no | — | `{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0}` |  |
| `artifact_limits.dotnet_bundle` | object | no | — | `{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0}` |  |
| `artifact_limits.node_sea` | object | no | — | `{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0}` |  |
| `artifact_limits.godot` | object | no | — | `{"directory_bytes":0}` |  |
| `artifact_limits.android_vbmeta` | object | no | — | `{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}` |  |
| `artifact_limits.android_sparse_image` | object | no | — | `{"chunk_count":0}` |  |
| `artifact_limits.media_asset` | object | no | — | `{"region_count":0}` |  |
| `artifact_limits.iso9660` | object | no | — | `{"descriptor_count":0,"directory_depth":0,"record_count":0,"directory_bytes":0,"path_bytes":0}` |  |
| `artifact_limits.android_dtbo` | object | no | — | `{"entry_count":0,"entry_table_bytes":0}` |  |
| `artifact_limits.deno` | object | no | — | `{"metadata_json_bytes":0,"vfs_header_json_bytes":0,"table_records":0,"specifier_text_bytes":0,"remote_body_bytes":0}` |  |
| `artifact_limits.wxapkg` | object | no | — | `{"table_bytes":0,"directory_bytes":0}` |  |
| `artifact_limits.zip` | object | no | — | `{"member_count":0}` |  |
| `artifact_limits.tar` | object | no | — | `{"extended_header_bytes":0,"metadata_bytes":0}` |  |
| `artifact_limits.kubernetes_audit_log` | object | no | — | `{"line_bytes":0}` |  |
| `artifact_limits.expanded_bytes` | integer | no | range: 1..∞ | `0` |  |
| `integrity_policy` | string | no | enum: fail, record-and-continue | `"fail"` | Behavior when declared artifact integrity does not match |
| `output_root` | string | no | pattern: ^[^\x00]*$ | `""` | Absolute destination path on the REA host. It must not exist and its parent must exist. Omit to use a fresh temporary directory. Successful output persists after the call. |
| `occurrence_ids` | array | no | — | `[]` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_apk_signature`

Inspect declared APK v1/v2/v3/v3.1 signers, certificate fingerprints, digests, SDK ranges, rotation lineage and source stamp without executing Android code. Returns exact file SHA-256; identities include scheme/source ordinal and certificates retain DER digests. Default summary retains complete Evidence; optional view selects signers/digests/lineage by IDs/schemes/fields and pages. Reuse inspect_analysis_view kind apk-signature after removing the source. Matching content digests do not verify si…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Selected local APK/ZIP/AAB |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"ids":[],"schemes":[],"signer_ids":[],"offset":0,"limit":0,"collection":"signers"}` | JSON signer/digest/lineage selection; requires --detail summary and --evidence_output |

#### `inspect_artifact`

Inventory an archive, app package, directory, firmware container or supported packaged executable without running it: the path given, else the open target. A directory's subject is its content-addressed root digest; a walk a limit stops is partial and has none. Returns nested content-addressed inventory Evidence with integrity observations, unexplored branches and next probes. Default complete returns the full graph; detail summary retains it for inspect_analysis_view kind inventory using parent…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `integrity_policy` | string | no | enum: fail, record-and-continue | `"fail"` | Behavior when declared artifact integrity does not match |
| `artifact_limits` | object | no | — | `{"bun":{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0},"dotnet_bundle":{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0},"node_sea":{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0},"godot":{"directory_bytes":0},"android_vbmeta":{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}}` | JSON artifact producer admissions: bun, dotnet_bundle, node_sea, godot, android_sparse_image, android_vbmeta, media_asset, android_dtbo, and expanded_bytes. Omitted fields keep defaults; changes apply on the next call without restart. Independent of summary/paging and client delivery limits. |
| `artifact_limits.bun` | object | no | — | `{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0}` |  |
| `artifact_limits.dotnet_bundle` | object | no | — | `{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0}` |  |
| `artifact_limits.node_sea` | object | no | — | `{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0}` |  |
| `artifact_limits.godot` | object | no | — | `{"directory_bytes":0}` |  |
| `artifact_limits.android_vbmeta` | object | no | — | `{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}` |  |
| `artifact_limits.android_sparse_image` | object | no | — | `{"chunk_count":0}` |  |
| `artifact_limits.media_asset` | object | no | — | `{"region_count":0}` |  |
| `artifact_limits.iso9660` | object | no | — | `{"descriptor_count":0,"directory_depth":0,"record_count":0,"directory_bytes":0,"path_bytes":0}` |  |
| `artifact_limits.android_dtbo` | object | no | — | `{"entry_count":0,"entry_table_bytes":0}` |  |
| `artifact_limits.deno` | object | no | — | `{"metadata_json_bytes":0,"vfs_header_json_bytes":0,"table_records":0,"specifier_text_bytes":0,"remote_body_bytes":0}` |  |
| `artifact_limits.wxapkg` | object | no | — | `{"table_bytes":0,"directory_bytes":0}` |  |
| `artifact_limits.zip` | object | no | — | `{"member_count":0}` |  |
| `artifact_limits.tar` | object | no | — | `{"extended_header_bytes":0,"metadata_bytes":0}` |  |
| `artifact_limits.kubernetes_audit_log` | object | no | — | `{"line_bytes":0}` |  |
| `artifact_limits.expanded_bytes` | integer | no | range: 1..∞ | `0` |  |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Application or package path |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted or complete returns the complete inspection Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for inventory views. |

#### `inspect_asset_catalog`

Inspect compiled Assets.car metadata in an active Apple app bundle. Returns stable paginated catalog and rendition records with raw assetutil metadata and catalog digests; rendition bytes are not extracted.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `offset` | integer | no | range: 0..∞ | `0` | First metadata record |
| `limit` | integer | no | range: 1..10000 | `0` | Maximum records to return |
| `producer_limits` | object | no | — | `{"output_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..134217728 | `0` |  |

#### `inspect_deb_package`

Inspect a local Debian .deb without installing it, running maintainer scripts, or contacting a mirror. Returns the ar container (magic, members, debian-binary version), control fields (Package, Version with epoch/revision, Architecture, Maintainer, relationships parsed into alternatives with operators and arch qualifiers), conffiles/md5sums presence and counts, maintainer-script interpreter lines and byte lengths, and a bounded data.tar file inventory with an md5sums path cross-check. gzip, zstd…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Debian .deb package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_ar_members` | integer | no | range: 1..256 | `0` | Maximum ar members to inventory (default 32) |
| `max_control_entries` | integer | no | range: 1..65536 | `0` | Maximum control.tar entries to inventory (default 4096) |
| `max_data_entries` | integer | no | range: 1..65536 | `0` | Maximum data.tar entries to inventory (default 4096) |
| `max_control_bytes` | integer | no | range: 1..16777216 | `0` | Maximum decompressed control.tar bytes (default 1 MiB) |
| `max_data_bytes` | integer | no | range: 1..268435456 | `0` | Maximum decompressed data.tar bytes (default 32 MiB) |

#### `inspect_desktop_application`

Identify runtime candidates and next probes in a local desktop app directory from bounded listings, headers and metadata. Recognizes .NET, Unity Mono/IL2CPP, Unreal, Godot, GameMaker and Electron, else native executables with Qt/SDL/MSVC markers; returns supporting paths and range hashes. Probes are ranked application-first and runtime facades are counted in deferred_probes. Default summary retains complete Evidence for inspect_analysis_view kind desktop-application; detail complete returns reta…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local installation directory |
| `max_entries` | integer | no | range: 1..100000 | `0` | Maximum directory entries to examine; exhaustion leaves partial coverage |
| `max_probe_bytes` | integer | no | range: 4096..67108864 | `0` | Maximum total bytes read from selected file ranges |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `inspect_erlang_beam`

Inspect an Erlang BEAM IFF file without executing bytecode or requiring Erlang. Returns chunk byte ranges/digests, atoms, exports/imports/lambdas and Code header. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it, and an optional beam view selects collection rows in the first call. Reuse inspect_analysis_view kind beam for atoms/exports/imports/lambdas/chunks, exact names/indices/fields and paging. source_index scopes rows t…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local BEAM file |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_chunks` | integer | no | range: 1..256 | `0` | Maximum IFF chunks to examine; exceeding the budget fails without partial success |
| `max_atoms` | integer | no | range: 1..65536 | `0` | Maximum atom-table entries to decode; exceeding the budget fails without partial success |
| `max_table_rows` | integer | no | range: 1..1048576 | `0` | Maximum export, import and lambda rows combined (default 65536); exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"beam","names":[],"indices":[],"offset":0,"limit":0,"collection":"atoms"}` | JSON beam view; requires --detail summary and --evidence_output |

#### `inspect_evm_interface`

Infer interface candidates from explicit local flat EVM bytecode using the bundled EVMole WASM engine. Select raw or hex encoding. Linux x64 profile; EOF-style EF00 containers are unsupported. Returns selectors, offsets, arguments and mutability candidates, not verified deployment or runtime behavior. Bytecode kind, hardfork and discovery completeness stay unknown. Default complete includes bytecode/full Evidence; detail summary retains it for inspect_analysis_view kind evm, facets functions/byt…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local bytecode carrier |
| `encoding` | string | yes | enum: raw, hex | `"raw"` | Selected carrier representation |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for the owned EVMole worker command (default 30000), not carrier acquisition or final reply reads. An integer from 1 to 2147483647 applies on the next call. Does not raise the separately selected producer_limits or the 256 MiB worker heap. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_go_binary`

Read embedded Go compiler, module, dependency/replacement and build-setting metadata from a local ELF, PE or selected Mach-O slice without running it or requiring Go. include_string_literals: true adds inferred static UTF-8 literals; runtime use and dependency completeness remain unknown. Missing build info does not prove the image is not Go. Omitted detail returns artifact SHA-256, source ranges and original metadata within the agent result budget, else the retained summary; detail summary reta…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF, PE, thin Mach-O or universal Mach-O image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `include_string_literals` | boolean | no | — | `false` | Also recover bounded inferred Go UTF-8 string literals from static (ptr, len) headers |
| `max_input_bytes` | integer | no | range: 1..∞ | `0` | Stable input byte admission; does not raise report or parser budgets. Default 2147483648. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_report_bytes` | integer | no | range: 1..536870888 | `0` | Complete normalized Go report byte admission; independent of MCP response delivery. Default 8388608. Positive safe integer, maximum 536870888; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_build_info_bytes` | integer | no | range: 1..402653166 | `0` | Aggregate embedded Go build-info string bytes, including compiler version and framed module text. Default 1048576. Positive safe integer, maximum 402653166; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_header_search_bytes` | integer | no | range: 1..∞ | `0` | Cumulative Go build-info discovery bytes; overlapping search ranges consume work. Default 268435456. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_literals` | integer | no | range: 1..∞ | `0` | Maximum returned inferred strings; requires include_string_literals: true. Default 2000. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_literal_bytes` | integer | no | range: 1..536870888 | `0` | Largest inferred string candidate in bytes; requires include_string_literals: true. Default 4096. Positive safe integer, maximum 536870888; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_bytes` | integer | no | range: 1..∞ | `0` | Aggregate returned inferred string bytes; requires include_string_literals: true. Default 524288. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_header_scan_bytes` | integer | no | range: 1..∞ | `0` | Static string-header and candidate-byte scan work; requires include_string_literals: true. Default 67108864. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_candidates` | integer | no | range: 1..∞ | `0` | Distinct static string candidates tracked before projection; requires include_string_literals: true. Default 100000. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete when it fits the agent result budget, otherwise the retained summary. complete returns all metadata inline; summary retains complete Evidence and returns build identity and counts for subsequent retained Go views. |

#### `inspect_gpu_code_objects`

Inspect CUDA/HIP code objects in local ELF/PE, fatbins, CUBIN, PTX or Clang HIP bundles without GPU tools or target execution. Default inventory hashes the full file; analysis kernels decodes selected object_ids/targets, with object_ids requiring the inventory expected_sha256. IDs are positional within that digest. Returns distinct PTX/CUBIN/AMDGPU kernel declarations, encoded/decoded provenance and explicit partial/unknown coverage; unsupported compression retains encoded locations. Default sum…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF/PE, CUDA fatbin, CUBIN, PTX or HIP bundle |
| `analysis` | string | no | enum: inventory, kernels | `"inventory"` | Inventory GPU targets or decode selected kernel metadata |
| `expected_sha256` | string | no | pattern: ^[0-9a-f]{64}$ | `""` | Inventory SHA-256 as 64 lowercase hex digits; required with --object_ids |
| `object_ids` | array | no | — | `[]` | JSON array of exact object IDs to decode |
| `targets` | array | no | — | `[]` | JSON array of exact target declarations to decode |
| `max_object_bytes` | integer | no | range: 1..134217728 | `0` | Maximum bytes per GPU object read or decoded buffer (default and maximum 134217728) |
| `max_work_bytes` | integer | no | range: 1..536870912 | `0` | Maximum aggregate payload input, decoded output, native-section, and AMDGPU note/structure bytes per inspection (default and maximum 536870912) |
| `max_report_bytes` | integer | no | range: 1..16777216 | `0` | Maximum bytes for retained GPU report facts, PTX text, Clang directories, and CUDA temporary indexes (default and maximum 16777216) |
| `max_metadata_bytes` | integer | no | range: 1..8388608 | `0` | Maximum AMDGPU ELF note and MessagePack metadata bytes (default and maximum 8388608) |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native ELF/PE section table or decoded section names (default 16777216, up to 536870912) |
| `max_parser_entries` | integer | no | range: 1..65536 | `0` | Maximum entries per Clang bundle directory, PTX kernel/parameter list, or AMDGPU container (default and maximum 65536) |
| `max_parser_visits` | integer | no | range: 1..262144 | `0` | Maximum aggregate CUDA record/symbol visits or AMDGPU MessagePack values per code object (default and maximum 262144) |
| `max_token_bytes` | integer | no | range: 1..65536 | `0` | Maximum bytes per Clang bundle ID, PTX token, or AMDGPU MessagePack scalar (default and maximum 65536) |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"ids":[],"targets":[],"offset":0,"limit":0,"collection":"objects"}` | JSON GPU object/kernel/PTX page selection; requires --detail summary and --evidence_output |

#### `inspect_il2cpp_metadata`

Inspect Unity IL2CPP metadata versions 24/27/29/31/39, optionally linking a selected 64-bit little-endian Mach-O/PE/ELF binary without execution. Returns metadata tables and derived native method links; shared addresses retain every method, zero slots mean no-body, and unknown ownership/relocations stay unknown. Default summary retains complete Evidence for inspect_analysis_view kind il2cpp-metadata using parent_evidence_id, named collections, original indices, fields and pages. Unrequested nati…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local global-metadata.dat (version 24, 27, 29, 31 or 39) |
| `detail` | string | no | enum: complete, summary | `"complete"` | summary (default) retains complete Evidence and returns identity and collection counts; complete returns every image, type, method, member, parameter and string-literal row inline |
| `binary_path` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `binary_architecture` | string | no | enum: arm64, amd64 | `"arm64"` |  |
| `generic_instances` | boolean | no | — | `false` | Also link generic method instances (Type<Args>$$Method<Args>) and include them in --ghidra-seeds; needs --binary |
| `max_native_index_bytes` | integer | no | range: 1..∞ | `0` | Estimated bytes for an ELF --binary's relocated-pointer index (default 1073741824); raise when linking stops at this allowance; needs --binary |

#### `inspect_keyed_archive`

Inspect one Foundation keyed archive plist in the active app bundle, written by NSKeyedArchiver or a subclass archiver such as SceneKit's SCNKeyedArchiver, as original object-table nodes, class descriptors, named roots, and UID edges; the result names the declared archiver. Preserves shared and cyclic references without instantiating classes. The path is relative to the bundle; root selection and object pagination preserve original identities.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Foundation plist archive or Apple app bundle |
| `root` | string | no | — | `""` | Named $top archive root |
| `offset` | integer | no | range: 0..∞ | `0` | First original object-table index |
| `limit` | integer | no | range: 1..20000 | `0` | Maximum object-table entries to return |

#### `inspect_labview_artifact`

Inspect the RSRC container of a local LabVIEW artifact: a .vi/.ctl/.llb file, or a LabVIEW-built PE whose VI tree is stored in a resource. Returns artifact identity, container header facts, the LabVIEW version recorded by its vers block, and the block inventory with each section's coding and decoded byte count. zlib-coded sections are decoded for their byte count only; no section payload is returned. A missing block-diagram heap (BDH*) or front-panel heap (FPH*) is reported as an explicit limita…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local LabVIEW .vi/.ctl/.llb file or LabVIEW-built PE |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_maven_gradle_metadata`

Inspect a local Maven pom.xml or Gradle .module metadata file as static bytes, without running Maven or Gradle, resolving a dependency tree, or contacting a repository. Returns artifact identity, coordinates as spelled, parent and property declarations, dependency and dependencyManagement rows (scope, type, optional, classifier, exclusions, BOM import), Gradle variants and rich versions, and unresolved property or parent-coordinate references as explicit unknowns. Classification is from content,…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Maven pom.xml or Gradle .module metadata file |
| `max_file_bytes` | integer | no | range: 1..16777216 | `0` | Maximum stable artifact bytes to read; exceeding the budget fails without partial success |
| `report_limits` | object | no | — | `{"dependency_rows":0,"variants":0,"exclusions":0,"unresolved_records":0,"xml_nodes":0}` | Report expansion allowances for this call (positive counts): dependency_rows (dependency plus constraint rows), variants (Gradle variants), exclusions, unresolved_records (property-reference and coordinate-gap records), xml_nodes (POM XML nodes), repeated_variant_name_chars (variant-name characters repeated across rows). A refusal reports the field in details.limit. |
| `report_limits.dependency_rows` | integer | no | range: 1..2147483647 | `0` |  |
| `report_limits.variants` | integer | no | range: 1..2147483647 | `0` |  |
| `report_limits.exclusions` | integer | no | range: 1..2147483647 | `0` |  |
| `report_limits.unresolved_records` | integer | no | range: 1..2147483647 | `0` |  |
| `report_limits.xml_nodes` | integer | no | range: 1..2147483647 | `0` |  |
| `report_limits.repeated_variant_name_chars` | integer | no | range: 1..2147483647 | `0` |  |

#### `inspect_model_artifact`

Inspect GGUF v2/v3 or safetensors metadata and tensor declarations without loading weights or running inference. Default hash header commits only a prefix: full-file SHA-256 and Evidence subject remain unknown; hash full streams every byte for file identity. Tensor shapes/IDs/offsets are observed; textual types and totals are derived, with ambiguous layouts retaining unknown byte lengths. Metadata arrays are eight-element previews; scalar metadata is complete. Default summary retains complete Ev…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local model file, detected by content |
| `hash` | string | no | enum: header, full | `"header"` | header reads declarations only; full additionally streams all bytes for SHA-256 |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"indices":[],"offset":0,"limit":0,"collection":"tensors","names":[]}` | JSON model page selection; requires --detail summary and --evidence_output |

#### `inspect_nuget_nupkg`

Inspect a local NuGet .nupkg ZIP without restoring, executing, or contacting a feed. Returns package identity (id, version, authors, description), license and repository fields as present in the .nuspec, dependency groups with target frameworks and version ranges, and a ZIP contents inventory (entry names, sizes, encrypted flag, path-derived folder roles). Missing, ambiguous, or malformed .nuspec members succeed with inventory and explicit limitations. Encrypted members are listed and not extrac…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local NuGet .nupkg package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | Maximum stable artifact bytes to read (default 268435456) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum ZIP entries to inventory; exceeding the budget fails without partial success |
| `max_nuspec_bytes` | integer | no | range: 1..16777216 | `0` | Maximum expanded bytes to decode for the .nuspec and the OPC _rels/.rels member; exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_oci_image_layout`

Inspect a local OCI image-layout directory (oci-layout, index.json, blobs/) without unpacking a tar, decompressing layers, executing the image, or contacting a registry. Returns layout version, index entries (media type, digest, size, platform, annotations), nested indexes within a depth bound, image config facts (architecture/os/variant, created, author, User, Env names and values (null when include_env_values is false), Entrypoint, Cmd, WorkingDir, ExposedPorts, Volumes, Labels, StopSignal, ro…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local OCI image-layout directory |
| `include_env_values` | boolean | no | — | `false` | Include config Env values; use --no-include-env-values to leave each value null and keep only the names |
| `max_json_bytes` | integer | no | range: 16..16777216 | `0` | Maximum bytes to decode for one JSON document (oci-layout, index, manifest, or config; default 1 MiB) |
| `max_blob_bytes` | integer | no | range: 16..536870912 | `0` | Maximum bytes to hash for one referenced blob (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum directory entries to examine; exceeding the budget fails without partial success |
| `max_descriptors` | integer | no | range: 1..1048576 | `0` | Maximum index, manifest and layer descriptors to decode across the layout, counted per reference so shared layers count once per manifest; exceeding the budget fails without partial success |
| `max_config_bytes` | integer | no | range: 16..536870912 | `0` | Maximum serialized bytes of config-derived image facts across the layout, counted once per image so a shared config counts once per manifest that uses it (default 64 MiB); exceeding the budget fails without partial success |
| `max_descriptor_bytes` | integer | no | range: 16..536870912 | `0` | Maximum bytes charged for descriptor text retained across the layout: index entry digests, media types, platforms and annotations, accepted subject, config and layer digests and media types counted once per referencing manifest or index, the digest text findings retain for rejected descriptors, and the unknown media types findings quote from a document's own mediaType. Annotations are charged as s… |
| `max_index_depth` | integer | no | range: 1..8 | `0` | Maximum nested index depth, counting the top-level index.json as depth 0 |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_packet_capture`

Extract caller-selected TShark fields from a saved packet capture, with display filters, decode-as rules and pass mode preserved. Returns frame numbers, repeated values, coverage and diagnostics; use inspect_pcap_capture for a prepared endpoint/DNS/TLS/HTTP summary. Defaults to 50 matching frames; match_offset/match_limit page output and null requests all remaining. packet_limit counts input packets before filtering; output paging does not shorten dissection or reassembly. Requires Linux, prlimi…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local packet capture |
| `fields` | array | yes | — | `[]` | TShark field names to return, e.g. ip.addr, usb.endpoint_address, btatt.opcode; frame.number is always included |
| `display_filter` | string \| null | no | — | `""` | Optional Wireshark display filter (-Y), applied within the read limit |
| `decode_as` | array | no | — | `[]` | Explicit TShark decode-as selections, e.g. tcp.port==8888,http |
| `packet_limit` | integer \| null | no | — | `0` | Maximum input packets to read before filtering; omitted scans to EOF within resource limits |
| `two_pass` | boolean | no | — | `false` | Use two-pass analysis for fields requiring later packets; false requests a single pass |
| `match_offset` | integer | no | range: 0..∞ | `0` | Skip this many matching packets after filtering |
| `match_limit` | integer \| null | no | — | `0` | Returned matching frames per page; default 50 |

#### `inspect_packet_fields`

Find protocols or field definitions registered in installed TShark 4.x. kind defaults to protocols; use fields with an optional exact protocol abbreviation, then pass selected names to inspect_packet_capture. query is a case-insensitive literal substring. Returns definitions, duplicate registrations, source lines, tool identity and coverage; offset/limit pages matches (default 50; null means all remaining). Requires Linux, prlimit and TShark on PATH or absolute REA_TSHARK_COMMAND. Each call rere…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0,"cpu_seconds":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `kind` | string | no | enum: protocols, fields | `"protocols"` | Return protocol registrations or field definitions |
| `protocol` | string \| null | no | — | `""` | Exact protocol abbreviation; selects that protocol or its registered fields |
| `query` | string | no | — | `""` | Case-insensitive literal substring in name, abbreviation or field description |
| `offset` | integer | no | range: 0..∞ | `0` | Number of matching records to skip |
| `limit` | integer \| null | no | — | `0` | Maximum matching records to return; defaults to 50 |

#### `inspect_python_pyc`

Inspect local CPython 3.7–3.15 .pyc headers and nested code objects without executing bytecode, invoking Python or recovering source. Returns pinned version/header fields, names, constant summaries and bytecode lengths/digests; nested_code links code constants, not runtime calls. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind python-pyc, collection code_objects, with exact names/indices/fiel…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_file_bytes` | integer | no | range: 16..67108864 | `0` | Maximum selected file size in bytes; exceeding the budget fails without partial success |
| `max_objects` | integer | no | range: 1..65536 | `0` | Maximum marshal objects to examine; exceeding the budget fails without partial success |
| `max_depth` | integer | no | range: 1..256 | `0` | Maximum marshal nesting depth; exceeding the budget fails without partial success |
| `max_string_bytes` | integer | no | range: 1..8388608 | `0` | Maximum bytes retained for one marshal string or byte string; exceeding the budget fails without partial success |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local CPython .pyc file |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"python-pyc","collection":"code_objects","names":[],"indices":[],"fields":[]}` | JSON python-pyc view; requires --detail summary and --evidence_output |
| `view.kind` | string | yes | enum: python-pyc | `"python-pyc"` | Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `view.collection` | string | yes | enum: code_objects | `"code_objects"` |  |
| `view.names` | array | no | — | `[]` |  |
| `view.indices` | array | no | — | `[]` |  |
| `view.fields` | array | no | — | `[]` | TShark field names to return, e.g. ip.addr, usb.endpoint_address, btatt.opcode; frame.number is always included |
| `view.offset` | integer | no | range: 0..∞ | `0` | Zero-based starting index in PID order; defaults to 0 |
| `view.limit` | integer | no | range: 1..∞ | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `inspect_rust_binary`

Read the embedded cargo-auditable crate dependencies of a local ELF, PE, selected Mach-O slice or WebAssembly core module without running it or requiring Rust. Returns artifact identity, source ranges, ordered packages and dependency edges. Missing metadata does not prove no dependencies; a rustc commit from an observed source path is inferred. Omitted detail returns the report within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind rus…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF, PE, thin or universal Mach-O, or WebAssembly core-module image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_wasm_sections` | integer | no | range: 1..16777216 | `0` | Maximum WebAssembly sections to walk (default 65536); each costs a frame read |
| `max_rustc_hashes` | integer | no | range: 1..∞ | `0` | Maximum distinct inferred compiler paths to retain (default 64). Omitted paths leave compiler coverage partial without discarding dependency facts. Raise this value on the next call to recover a larger prefix; complete-report byte admission still applies. |
| `max_compressed_dependency_bytes` | integer | no | range: 1..∞ | `0` | Maximum bytes of the compressed .dep-v0 zlib stream. Default 1048576, from 1 to 9007199254740991. Applies on the next call. |
| `max_inflated_dependency_bytes` | integer | no | range: 1..536870888 | `0` | Maximum inflated dependency JSON bytes. The admitted length is also bounded by max_dependency_inflate_ratio times the consumed compressed stream. Default 8388608, from 1 to 536870888. Applies on the next call. |
| `max_dependency_inflate_ratio` | integer | no | range: 1..∞ | `0` | Maximum inflated-to-consumed-compressed length ratio for dependency JSON. Default 64, from 1 to 9007199254740991. Applies on the next call. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Default complete; a view selects compact delivery with --evidence_output |
| `view` | object | no | — | `{"indices":[],"offset":0,"limit":0,"collection":"packages","names":[]}` | JSON package or edge selection; retains complete Evidence with --evidence_output |

#### `inspect_signal_decoders`

List installed sigrok decoder IDs/names, or supply an exact decoder ID to inspect its channel/option help. Use returned IDs/options with decode_signal_recording. query matches a case-insensitive literal substring; offset/limit pages matches (default 50; null means all remaining). Returns original help lines, coverage and current tool identity. Requires Linux, REA_SIGROK_COMMAND and prlimit. Each call probes again; decoder modules are trusted but not fully fingerprinted. No recording, target, har…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0,"cpu_seconds":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `decoder` | string \| null | no | — | `""` | Exact installed decoder ID for help; null searches the decoder catalog |
| `query` | string | no | — | `""` | Case-insensitive literal substring in decoder ID/name or help lines; empty selects all |
| `offset` | integer | no | range: 0..∞ | `0` | Number of matching decoders or help lines to skip |
| `limit` | integer \| null | no | — | `0` | Maximum matching decoders or help lines to return; defaults to 50 |

#### `inspect_sqlite_database`

Inspect a local SQLite snapshot and sibling WAL without modifying them. Returns their SHA-256 and schema inventory; select an exact ordinary table and columns for rows (default 20), or schema_scope database for expanded schema. row_offset pages a stated rowid/primary-key order while database/WAL digests match. A declared rowid alias can supply the order if all built-in aliases are shadowed. Values preserve 64-bit integers, text bytes and blobs with explicit truncation. Needs DatabaseSync.limits,…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `table` | string | no | — | `""` | Exact ordinary table name to read |
| `columns` | array | no | — | `[]` |  |
| `schema_scope` | string | no | enum: inventory, selected_table, database | `"inventory"` | Compact inventory by default, or selected-table details when table is supplied; database requests full schema |
| `row_limit` | integer | no | range: 1..∞ | `0` | Positive safe integer row count; default 20; requires table |
| `row_offset` | integer | no | range: 0..∞ | `0` | Non-negative safe integer rows to skip before the window; default 0; requires table |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local SQLite database snapshot |
| `worker_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for worker startup, queries and reply writing (default 30000), not snapshot acquisition or the whole call. Allow client headroom for acquisition, reply reads, cleanup and delivery. Fixed byte/heap limits do not change. |
| `producer_limits` | object | no | — | `{"input_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |

#### `inspect_v8_code_cache`

Inspect a local bytenode .jsc or compatible V8 code-cache container as static bytes, without V8, bytenode, child processes or decompilation. Returns artifact identity, header words with confirmed/inferred roles, producer family, recorded source length, payload identity and printable sequences with file ranges. Only pinned header/magic and exact payload-length layouts are admitted; unknown or malformed layouts fail, not partial-parse. Most header roles are version-dependent inferences, not a fixe…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local V8 code cache (.jsc) file |
| `max_file_bytes` | integer | no | range: 36..67108864 | `0` | Maximum stable artifact bytes to read; exceeding the budget fails without partial success |
| `max_strings` | integer | no | range: 1..65536 | `0` | Maximum embedded byte-pattern observations to report; exceeding the budget fails without partial success |
| `min_string_bytes` | integer | no | range: 4..256 | `0` | Shortest printable run reported as one observation |

#### `inspect_vsix_package`

Inspect a local VS Code .vsix ZIP without installing, executing, or contacting a marketplace. Returns package identity from extension.vsixmanifest and extension/package.json with any disagreement, engine range, target platform, entry points and whether each resolves to a member, activation events (with * and onStartupFinished flagged as eager), a contributes summary, declared dependencies and pack members, untrusted/virtual workspace capabilities, API proposals, assets, a ZIP inventory with coun…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local VS Code .vsix package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum ZIP entries to inventory; exceeding the budget fails without partial success |
| `max_manifest_bytes` | integer | no | range: 1..16777216 | `0` | Maximum expanded bytes to decode for extension.vsixmanifest and extension/package.json; exceeding the budget fails without partial success |
| `max_member_bytes` | integer | no | range: 1..16777216 | `0` | Maximum expanded bytes hashed for one native addon, wasm, executable, shell script, or nested archive; exceeding the budget lists the member without a digest |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_wasm_artifact`

Validate and inspect local WASM with caller-supplied WABT >=1.0.42 <1.1.0 (verified with 1.0.42), without executing it or fetching dependencies. Returns artifact SHA-256, sections, import/export WAT forms and decoded WAT; custom-section interpretation warnings do not invalidate the core module. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind wasm using normalized_result.parent_evidence_id, wi…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local WASM artifact |
| `glue_paths` | array | no | — | `[]` | Selected local JavaScript glue paths |
| `candidate_paths` | array | no | — | `[]` | Explicit local WASM candidates |
| `max_artifact_paths` | integer | no | range: 1..4294967295 | `0` | Maximum paths in each auxiliary glue/candidate selection (default 16, range 1..4294967295, the runtime Array-length ceiling). Admission occurs before reading files or starting WABT. Applies to the next inspection without restart; byte budgets remain independent. |
| `max_interface_bytes` | integer | no | range: 1..536870888 | `0` | Typed interface representation admission in bytes (default 33554432, range 1..536870888; maximum follows the runtime string ceiling). Applies on the next inspection or comparison without restart. Raising this does not restore facts omitted from previously produced partial Evidence; inspect again with a larger producer budget first. |
| `max_input_bytes` | integer | no | range: 1..536870888 | `0` | Maximum bytes per selected module, candidate or glue file in bytes (default 8388608; maximum 536870888, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `max_tool_bytes` | integer | no | range: 1..∞ | `0` | Maximum bytes per caller-supplied WABT executable in bytes (default 67108864; maximum 9007199254740991, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `max_output_bytes` | integer | no | range: 1..536870888 | `0` | Combined retained stdout/stderr per WABT command in bytes (default 33554432; maximum 536870888, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for each WABT version/analysis command (default 30000), not the whole inspection. Allow additional client time for all commands, file checks and cleanup. Does not raise max_input_bytes, max_tool_bytes or max_output_bytes. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_yara_matches`

Scan one local file with caller-supplied YARA rule files using the installed yara command (REA_YARA_COMMAND or yara on PATH). The file is read, never executed; REA bundles no rules and downloads nothing. Returns matching rules with tags, metadata and string match offsets, bound to the file SHA-256 and each rule file SHA-256. String matches beyond max_matches are counted and coverage is partial. Rule compile errors are input errors naming the rule file. command_timeout_ms, max_output_bytes and ma…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local file to scan |
| `rule_paths` | array | yes | — | `[]` | Local YARA rule source files |
| `fast_scan` | boolean | no | — | `false` | Pass yara --fast-scan: stop at the first match of each string, so string match counts are lower bounds |
| `max_matches` | integer | no | range: 1..100000 | `0` | String matches retained inline across all rules; later matches are counted but not listed (default 256, range 1..100000). Overrides yara.max_matches for this call. |
| `max_output_bytes` | integer | no | range: 4096..1073741824 | `0` | Bytes of yara stdout parsed, and of stderr retained; exceeding it stops the scan (default 67108864, range 4096..1073741824). Overrides yara.max_output_bytes for this call. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for the yara command (default 60000, range 1..2147483647). Overrides yara.command_timeout_ms for this call. |
| `max_file_bytes` | integer | no | range: 1..68719476736 | `0` | Largest scanned file or rule file admitted (default 2147483648 bytes) |

#### `trace_dylib_resolution`

Trace how dyld would resolve each Mach-O dylib load for the active Mach-O, or for every executable in the active .app bundle (the main app, XPC services, extensions, login items, helpers). Expands @executable_path, @loader_path, and @rpath through each process's LC_RPATH stack in dependents-first load order, and reports every candidate path with its outcome, the resolved image and digest, weak, re-export, upward, and lazy-load flags, including LC_LAZY_LOAD_DYLIB_INFO linkedit payloads, and deriv…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `roots` | array | no | — | `[]` |  |
| `architecture` | string | no | enum: arm64, arm64e, x86_64 | `"arm64"` | Trace only this slice of each root |

### Family: browser

#### `analyze_web_bundle`

Recover a static chunk graph, route/endpoint candidates, vendor fingerprints and page-declared WebMCP metadata from JavaScript on one selected CDP page. May fetch source maps only from the target origin or explicitly selected origins; application JavaScript is not executed. detail summary retains complete Evidence; view {kind: "web-bundle", collection: "endpoints"} selects endpoint rows, and javascript-routes views select route patterns/occurrences/sources/unknowns. Read later pages with inspect…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | Literal loopback CDP endpoint: http://127.0.0.1:PORT, or ws://127.0.0.1:PORT/devtools/browser/ID. |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | — | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | Exact CDP target identifier selected from the endpoint's target listing. |
| `command_timeout_ms` | integer | no | — | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | — | `0` | Observation duration in milliseconds |
| `include_accessibility_text` | boolean | no | — | `false` | Whether to include accessibility text in the result. |
| `include_console_text` | boolean | no | — | `false` | Whether to include console text in the result. |
| `include_json_body_shapes` | boolean | no | — | `false` | Whether to include json body shapes in the result. |
| `include_websocket_shapes` | boolean | no | — | `false` | Whether to include websocket shapes in the result. |
| `include_storage_keys` | boolean | no | — | `false` | Whether to include storage keys in the result. |
| `include_storage_fingerprints` | boolean | no | — | `false` | Whether to include storage fingerprints in the result. |
| `include_script_sources` | boolean | no | — | `false` | Whether to include script sources in the result. |
| `fetch_source_maps` | boolean | no | — | `false` | Fetch source maps referenced by captured scripts |
| `semantic_precision` | object | no | — | `{}` | Per-script semantic evaluator budgets; omitted fields preserve defaults. Independent of worker memory, deadlines and reply budgets. |
| `source_map_limits` | object | no | — | `{}` | Source-map fetch/representation and decoder admission for this call. Omitted fields keep existing defaults; no restart required. |
| `max_heap_mb` | integer | no | — | `0` | Heap phase: maximum V8 old-space for the isolated inert-script analyzer, in MiB (default 1024, range 128..16384). Omitted means 1024 and applies on the next call. This is not a total process RSS limit, not analysis_timeout_ms, and not total_analysis_timeout_ms. Bun ignores V8 flags; Windows Bun uses an owned process commit limit plus a 512 MiB runtime reserve, while other Bun hosts have no enforce… |
| `analysis_timeout_ms` | integer | no | — | `0` | Per-script deadline phase: maximum startup, analysis and result transfer time for one captured script, in milliseconds (default 30000, range 1..2147483647). Omitted means 30000. deadlineExpired for one script is not total_analysis_timeout_ms. A per-script value above the effective total is rejected. Timed-out scripts are explicit unknowns and other scripts may still be analyzed. Applies on the nex… |
| `total_analysis_timeout_ms` | integer | no | — | `0` | Total analysis deadline phase: maximum time for all captured-script analysis, in milliseconds (default 300000, range 1..2147483647). Omitted means 300000. This is not the per-script analysis_timeout_ms, not capture, and not source-map fetch. A per-script timeout above this total is rejected. Unstarted scripts remain explicit unknowns. Applies on the next call. |
| `source_map_fetch_timeout_ms` | integer | no | — | `0` | Source-map fetch deadline in milliseconds (default 30000). Omitted means 30000 and applies on the next fetch. After response cleanup completes, a fetch overrun is an item limitation (fetch_failed), not a thrown analysis timeout. Pending or failed response cleanup is reported as an error with its retained owner. Response/representation and decoder budgets are independent source_map_limits fields. |
| `detail` | string | no | — | `""` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{}` | JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `capture_browser_scenario`

Drive a browser scenario when passive observation cannot exercise the app. Launch the selected executable or connect to a loopback CDP target; actions can change application state and make network requests. Supply browser, start_url and actions, e.g. {browser:{mode:"launch",executable_path:"/opt/chromium/chrome"},start_url:{url:"https://app.example.test/"},actions:[{step_id:"settle",action:"wait_for_timeout",duration_ms:250}]}. Empty storage and a URL-only final capture are defaults. Request act…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `browser` | object | yes | — | `{}` | Required launch/connect selection. Launch uses the selected executable and an owned temporary profile; connect uses one loopback CDP endpoint and target. |
| `start_url` | object | yes | — | `{}` | Required initial HTTP(S) URL. Ordinary query values and fragments may be inline. Use structured query entries to supply declared secrets. |
| `environment` | object | no | — | `{}` | Optional deterministic browser settings. Defaults to 1280x720, en-US, UTC, light mode, reduced motion, and blocked service workers. |
| `actions` | array | yes | — | `[]` | Required sequence of explicit browser actions. |
| `storage` | object | no | — | `{}` | Optional initial cookies, local storage, or session storage. Select each cookie destination and each storage origin directly. Defaults to empty. |
| `secrets` | array | no | — | `[]` | Optional environment-variable references for values used in actions, URLs, storage, or replay, and for redacting matching observed text. Secret values are never supplied inline. |
| `capture` | object | no | — | `{}` | Optional retained artifacts and event families. Defaults to only a final sanitized URL; request screenshots, DOM, accessibility, history, storage, and event capture explicitly. |
| `command_timeout_ms` | integer | no | — | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `detail` | string | no | — | `""` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `capture_web_screenshot`

Capture the current visible viewport of one configured page as an inline, content-addressed PNG artifact. The operation never scrolls, navigates, or evaluates page JavaScript.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` |  |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |

#### `compare_web_captures`

Compare two passive page inspections or two recorded browser scenarios. For passive captures, pass before/after with each inspect_web_page capture in inspection and an optional discover_webmcp_tools result in webmcp. For scenarios, pass before_scenario/after_scenario capture_browser_scenario results; use exactly one input group. Each capture is its complete normalized_result or {kind: "retained-evidence", evidence_id} naming the retained producer Evidence or its inspect_analysis_view summary, so…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `before` | object | no | — | `{"inspection":{"kind":"retained-evidence","evidence_id":""},"webmcp":{"kind":"retained-evidence","evidence_id":""}}` |  |
| `before.inspection` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `before.webmcp` | object \| null | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `after` | object | no | — | `{"inspection":{"kind":"retained-evidence","evidence_id":""},"webmcp":{"kind":"retained-evidence","evidence_id":""}}` |  |
| `after.inspection` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `after.webmcp` | object \| null | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `before_scenario` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `after_scenario` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `normalization` | object | no | — | `{"rules":[]}` |  |
| `normalization.rules` | array | no | — | `[]` |  |

#### `compare_web_screenshots`

Compare two self-verifying PNG screenshot artifacts with local pixel metrics. Returns exact changed-pixel ratios and channel deltas without OCR or external services.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `before` | object | yes | — | `{"sha256":"","bytes":0,"media_type":"image/png","data_base64":""}` |  |
| `before.sha256` | string | yes | pattern: ^[0-9a-f]{64}$ | `""` |  |
| `before.bytes` | integer | yes | range: 1..∞ | `0` |  |
| `before.media_type` | string | yes | enum: image/png | `"image/png"` |  |
| `before.data_base64` | string | yes | — | `""` |  |
| `after` | object | yes | — | `{"sha256":"","bytes":0,"media_type":"image/png","data_base64":""}` |  |
| `after.sha256` | string | yes | pattern: ^[0-9a-f]{64}$ | `""` |  |
| `after.bytes` | integer | yes | range: 1..∞ | `0` |  |
| `after.media_type` | string | yes | enum: image/png | `"image/png"` |  |
| `after.data_base64` | string | yes | — | `""` |  |
| `channel_threshold` | integer | no | range: 0..255 | `0` | Per-channel difference threshold for changed pixels |

#### `discover_webmcp_tools`

Passively inventory every page-registered WebMCP tool and its complete structural input-schema summary using the experimental CDP WebMCP domain. Metadata is page-declared-untrusted; REA never registers or invokes discovered tools.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` |  |
| `observation_ms` | integer | no | range: 0..∞ | `0` | Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |

#### `inspect_web_event_listeners`

Inspect listeners registered directly on the first main-document CSS match in one selected CDP page. Returns event flags, native callback locations, source ownership and exact script text/digests inline. Does not dispatch events, evaluate JavaScript or invoke handlers. Delegated ancestor/framework listeners and execution history remain unknown. Releases REA's object group and transport, preserving the external page.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `target_id` | string | yes | — | `""` |  |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `selector` | string | yes | — | `""` | Native CSS selector; inspect the first main-document match |

#### `inspect_web_network_capture`

Inspect a saved local HAR 1.2, mitmproxy, Fiddler SAZ or supported aioquic qlog capture without contacting recorded URLs. Returns source-linked records, preserved producer fields, precise numbers, exposed bytes and explicit coverage/limitations; transport credentials and explicitly marked sensitive values are excluded; HAR header, query and body member names that look like credentials and hold a retained value are counted in a limitation by pointer, never by value. Use inspect_web_page for a liv…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `capture_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `format` | string | yes | enum: har, mitmproxy, saz, qlog | `"har"` | Producer capture format |
| `record_ordinals` | array | no | — | `[]` |  |
| `max_input_bytes` | integer | no | range: 1..∞ | `0` | Complete capture, expanded SAZ member and protobuf descriptor admission in bytes (default 33554432); applies to the next call without restart. Does not raise worker heap, reply or client limits. |
| `max_reply_bytes` | integer | no | range: 1..∞ | `0` | Complete decoder reply and protobuf working representation allowance in bytes (default 100663296); applies to the next call without restart. Record selection occurs after complete decoding. Does not raise worker heap or client receive limits. |
| `max_nesting_depth` | integer | no | range: 1..996 | `0` | Capture/parser nesting allowance (default 64, maximum 996, reserving the enclosing reply/Evidence levels within REA JSON representation); applies on the next call without restart. Does not make malformed or unsupported structures valid. |
| `protobuf` | object | no | — | `{"framing":"auto","body_pointers":[],"schema":{"descriptor_set_path":"","message_type":""}}` |  |
| `protobuf.framing` | string | no | enum: auto, raw, grpc, grpc-web, grpc-web-text | `"auto"` |  |
| `protobuf.body_pointers` | array | no | — | `[]` |  |
| `protobuf.schema` | object | no | — | `{"descriptor_set_path":"","message_type":""}` |  |
| `sensitive_values` | array | no | — | `[]` |  |
| `capture_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Capture wall-clock deadline in milliseconds (default 30000), from decoder start through process exit. Omitted means 30000 and applies on the next capture. deadlineExpired returns no partial capture. Does not raise the separately selected max_input_bytes, max_reply_bytes or max_nesting_depth budgets. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_web_page`

Passively inspect one selected page target through CDP without evaluating JavaScript, navigating, clicking, closing, or mutating the page. If no origin filter is supplied, capture is scoped to the target's current origin. Returns DOM structure, accessibility, scripts, resources, attach-window network and console metadata, workers, and redacted storage inventory as Evidence. Omitted detail returns the capture inline when it fits the agent result budget, else retains it and returns counts; page do…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` |  |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | range: 0..∞ | `0` | Observation duration in milliseconds |
| `include_accessibility_text` | boolean | no | — | `false` | Include accessibility text |
| `include_console_text` | boolean | no | — | `false` | Include console message text |
| `include_json_body_shapes` | boolean | no | — | `false` | Include structural shapes of JSON response bodies |
| `include_websocket_shapes` | boolean | no | — | `false` | Include structural shapes of WebSocket payloads |
| `include_storage_keys` | boolean | no | — | `false` | Include storage key names without values |
| `include_storage_fingerprints` | boolean | no | — | `false` | Include content-derived storage fingerprints |
| `include_script_sources` | boolean | no | — | `false` | Include JavaScript source text |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_browser_targets`

List pages exposed by one loopback Chrome DevTools Protocol endpoint, optionally filtered by exact origin. Returns target IDs and URLs; query values and fragments are preserved, with URL userinfo credentials removed. Use a returned target ID with inspect_web_page. discovery_timeout_ms controls discovery; command_timeout_ms does not apply. Browser-socket endpoints remain shared by the active browser provider until it closes or target-session cleanup is unconfirmed; cancellation/deadline on a clea…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |

#### `observe_web_execution`

Instrument one selected CDP page for a finite, externally driven precise coverage window. Resets execution counters and prevents optimized execution until stopped. Returns complete nested UTF-16 ranges/counts, independently hashed script text and request initiator associations by session script ID. Does not navigate, click, evaluate selected code or close the externally owned page. Navigation ends document-scoped collection; workers and UI causality remain outside this claim. Emits an actual arm…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `target_id` | string | yes | — | `""` |  |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | range: 1..2147483647 | `0` | Observation duration in milliseconds |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `observe_web_session`

Arm a CDP observation window of the requested duration while the user operates the page. By default it follows the selected target's current origin; an explicit origin list controls which origins may be retained. Records navigation, redirect, lifecycle, and failure events.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `allowed_origins` | array | no | — | `[]` | Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` |  |
| `observation_ms` | integer | no | range: 1..∞ | `0` | Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `timeline_retained_bytes` | integer | no | range: 1..∞ | `0` | Byte allowance for armed timeline rows on this call. Omitted uses browser.timeline_retained_bytes. |

### Family: direct

#### `address_name`

Resolve the primary analyzed name at a code or data address. Headless providers require an explicit address; GUI providers may default to their current cursor. Null means the provider has no primary name at that address.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `address_to_file_offset`

Map one provider-normalized virtual address to its original nonnegative file offset. The mapping is for that address; it does not imply a contiguous file range or that analyzed memory bytes equal file bytes. Hopper verifies the original bytes against the selected executable digest and translates FAT image-relative offsets using the loaded header. Results preserve the provider coordinate, image base, and source path. Unmapped addresses fail explicitly; changed or unavailable sources return typed …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Exact provider memory address |
| `document` | string | no | — | `""` |  |

#### `annotate_native_function`

Atomically rename one function, set its prototype and/or change entry comments, verify readback, and return its refreshed complete dossier. signature is a C prototype over types the database holds, e.g. `double f(struct session *s, unsigned mask)`; it makes pseudocode use those parameter and field names. Its function name is a placeholder (rename with name); add missing types with define_native_data_types first. Ghidra resolves interior addresses to function entries; use procedure_address to sel…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Function name or address; Ghidra resolves interior addresses to the containing function and edits its entry |
| `name` | string | no | — | `""` | Analyst function name |
| `comment` | string | no | — | `""` | Regular entry comment; empty text clears it |
| `inline_comment` | string | no | — | `""` | Inline entry comment; empty text clears it |
| `signature` | string | no | — | `""` | C prototype using existing database types; its function name is a placeholder |
| `signature_max_utf16` | integer | no | range: 16..4096 | `0` | Longest signature to parse, in UTF-16 code units (default 2048); the C parser cannot be cancelled |
| `parenthesis_max_depth` | integer | no | range: 1..12 | `0` | Deepest parenthesis nesting to parse (default 8) |

#### `comment`

Read the regular analysis comment at an explicit address, or the current cursor where supported. Returns null when absent; use set_comment to write one.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `current_address`

Return Hopper's current cursor address for the selected document. Use only for interactive navigation state; prefer explicit addresses in reproducible investigations.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |

#### `current_document`

Return the document currently selected by REA's Hopper bridge.

_This tool takes no parameters; pass `{}`._

#### `current_procedure`

Return the analyzed procedure containing Hopper's current cursor. This uses GUI cursor state and is not a procedure-name lookup.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |

#### `define_native_data_types`

Add caller-authored C struct, union, enum and typedef definitions to the analysis database, e.g. declarations `struct session { int id; struct session *next; };`, so annotate_native_function signatures can use them. All are stored or none; a name the database already holds is refused, never replaced. Returns each type's id for inspect_native_data_type, which reports source caller-defined. Changes analysis metadata, never executable bytes; persistence follows annotate_native_function. Windows P0 …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `declarations` | string | yes | — | `""` | C type definitions; existing type names are refused |
| `declarations_max_utf16` | integer | no | range: 16..8192 | `0` | Longest declarations text to parse, in UTF-16 code units (default 4096); the C parser cannot be cancelled |

#### `goto_address`

Move Hopper's GUI cursor to a mapped address and return the observed cursor address. Interior coordinates snap to the containing analyzed object's start. Unmapped destinations fail without moving the cursor. This changes navigation state but not analysis data; use explicit-address tools for headless workflows.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `inline_comment`

Read the inline instruction comment at an explicit address, or the current cursor where supported. Returns null when absent; use set_inline_comment to write one.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `inspect_native_data_type`

Inspect one recovered or caller-defined type by exact database category path or defined typed data address. Returns observed size, alignment, packing, fields, bitfields, enum values, and child type identities; source-level authority and flexible-tail semantics remain unknown unless substantiated.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `type` | string | no | — | `""` | Exact database type category path. Supply exactly one of --type or --address. |
| `address` | string | no | — | `""` | Exact native address. Supply exactly one of --type or --address. |
| `document` | string | no | — | `""` |  |

#### `inspect_native_instruction`

Inspect bytes, mnemonic, operand tokens, flow and typed incoming/outgoing references at one code/data address. Ghidra preserves the query and separately reports a containing listed instruction/data object; unlisted memory is not decoded. References do not establish runtime access, and token-only operands do not establish memory decomposition. Use inspect_native_data_type at a data object's start for layout, without inferring a selected field. Retained references use inspect_analysis_view kind na…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Exact native address |
| `document` | string | no | — | `""` |  |

#### `inspect_native_load_image`

Inspect provider source digests, loaded mappings, relocations, entries and register context without executing or changing the target. Independent snapshot checks support DOS MZ, selected COM, raw binaries and GameCube DOL; other formats retain observations with unsupported verification. Relocation symbols do not prove runtime binding. detail summary retains complete Evidence for inspect_analysis_view kind native-load-image, collection source_files/mappings/relocations/entry_points/entry_context/…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_bookmarks`

List every bookmark in the selected Hopper document as address and name pairs; unnamed bookmarks retain a null name. Use bookmarks as analyst-authored navigation aids; this does not discover code references.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |

#### `list_documents`

List provider program or document identities. Hopper may expose several documents; a Ghidra headless session contains exactly its one imported Program.

_This tool takes no parameters; pass `{}`._

#### `list_names`

List every analyzed memory and external symbol as address/value pairs. Provider metadata distinguishes Ghidra primary, dynamic, external, type, and source facts when available. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent result budget, else the retained summary.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_procedures`

List every analyzed procedure as address/value pairs after provider analysis. Ghidra metadata distinguishes thunks and external functions; use returned addresses in later function operations. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent result budget, else the retained summary.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_segments`

List segments or memory blocks using exclusive end addresses. Ghidra reports block permissions, address space, image base, initialization, and overlay facts; Hopper marks unavailable permissions explicitly.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |

#### `list_strings`

List every provider-reported string object or candidate, or filter to one address, as address/value pairs with encoding, terminator status, and byte length when available. Hopper reads complete typed objects and retains its original display text as provider_value; long literals may span adjacent unterminated objects. Kuna scans mapped printable sequences of at least five characters, including unterminated fragments; references are not computed. Select detail summary for counts and retained nativ…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `next_address`

Return the next analyzed object address after an explicit address or current cursor. This is a navigation primitive, not instruction-flow or CFG analysis.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `prev_address`

Return the previous analyzed object start before an explicit address or current cursor. This is a navigation primitive and may fail at document boundaries; data objects and instructions remain distinct from control flow.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `procedure_address`

Resolve an unambiguous procedure symbol name or provider-normalized address to its canonical entry address. External address spaces remain explicit. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_assembly`

Return assembly for one analyzed procedure identified by symbol or hexadecimal address. Use when pseudocode loses calling-convention or instruction-level detail; output is currently returned as one unpaginated string. Ghidra terminal-call assumptions that may cut the analyzed body are reported in Evidence limitations.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `procedure_callees`

Return the provider's resolved direct callees for one procedure identified by symbol or address. Unresolved indirect calls may be absent; use analyze_function and typed references to preserve available edge uncertainty. Ghidra terminal-call assumptions that may cut the analyzed body are reported in Evidence limitations. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_callers`

Return the provider's resolved direct callers for one procedure identified by symbol or address. For a symbol or address outside every procedure, such as an import or its address-table slot, returns the procedures containing its recorded references. A name resolves the same way in find_xrefs_to_name, xrefs and these procedure tools: an exact observed name, or an import by its imported or library-qualified name where the provider reports the library. Results reflect completed static analysis and …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_info`

Return provider metadata for one procedure identified by symbol or address: entrypoint, signature, locals, size, block count, and complete inclusive body ranges when observed. Extents reflect the provider's analyzed body; Ghidra terminal-call assumptions that may cut it are reported in Evidence limitations. Hopper locals preserve observed names and signed stack displacements; source types remain unknown. Body byte count and enclosing span remain distinct; unavailable extent is explicit.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `procedure_pseudo_code`

Decompile one analyzed procedure by symbol or provider-normalized address. Returns provider-specific pseudocode or null, never original source; raw_result.pseudocode_absence distinguishes reported provider-failure from not-in-export, otherwise the cause is unknown. Use procedure_assembly for instruction precision. detail summary retains text for inspect_analysis_view native/pseudocode pages without another decompile; omitted detail is complete within the agent result budget, else the retained su…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |
| `analysis` | string | no | enum: independent_fresh, call_destination | `"independent_fresh"` | Select standalone analysis. independent_fresh requires independent_decompile. call_destination requires call_destination_decompile and an exact address. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_references`

Return incoming or outgoing reference edges for one procedure. Incoming references also answer a symbol or address outside every procedure, such as an import or its address-table slot: procedure then identifies that address without a body, and each edge keeps its containing source procedure. A name resolves the same way in find_xrefs_to_name, xrefs and these procedure tools: an exact observed name, or an import by its imported or library-qualified name where the provider reports the library. Ghi…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or provider address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. |
| `direction` | string | no | enum: incoming, outgoing | `"incoming"` | Reference direction. Defaults to outgoing. |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `read_bytes`

Read analyzed bytes from one provider-normalized virtual address. Ghidra reads initialized memory, which can include loader fixups; these bytes can differ from the original file. The hexadecimal payload reports the exact returned length; incomplete reads remain explicit and unsupported provider APIs return typed capability unavailability.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Exact provider memory address |
| `length` | integer | no | range: 1..∞ | `0` | Requested byte count |
| `document` | string | no | — | `""` |  |

#### `read_function_instructions`

Return every raw instruction for one analyzed procedure. Instruction text and body extent are provider-specific. Ghidra terminal-call assumptions that may cut the analyzed body are reported in limitations.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `resolve_containing_procedure`

Resolve an arbitrary address, including an interior instruction or exact external entry, to its provider-analyzed containing procedure. A negative result distinguishes outside segments from not in a procedure and is never guessed from nearby symbols. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `resolve_native_call_targets`

Resolve one explicit static call site using typed provider call references. Preserves ambiguous targets as candidates and unresolved computed calls as unknown; does not execute code or traverse a call graph.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Exact native address |
| `document` | string | no | — | `""` |  |

#### `search_bytes`

Find masked byte signatures in initialized analyzed memory. Hex byte pairs and ?? wildcards are supported; an optional equal-length hex mask selects bits. Bounds are inclusive. Without bounds, unloaded blocks and loaded overlays are skipped and listed separately; select an overlay address space with start or end to search it. Matches are ordered by provider address and may span adjacent eligible initialized blocks; gaps and excluded blocks end a contiguous range. A match’s segment and file offse…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mask` | string | no | — | `""` | Hexadecimal mask byte pairs, with optional whitespace between complete pairs; no leading or trailing whitespace. Must contain the same number of bytes as pattern. |
| `document` | string | no | — | `""` |  |
| `start` | string | no | — | `""` | Inclusive start address; use an overlay address space to search it |
| `end` | string | no | — | `""` | Inclusive end address; use an overlay address space to search it |
| `limit` | integer | no | range: 1..1000 | `0` | Maximum matches on this page |
| `cursor` | string | no | — | `""` | Continuation from the same query's next_cursor |

#### `search_procedures`

Find analyzed procedures by literal name (default) or regex, including accepted secondary names. Returns deterministic provider-inventory matches under primary names with matched_aliases and available thunk/external metadata. For Ghidra case-insensitive literal searches, raw_result holds Ghidra's candidates only when Unicode filtering removed any; normalized_result holds matches. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent res…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mode` | string | no | enum: literal, regex | `"literal"` | Interpret the pattern as literal text or a regex |
| `case_sensitive` | boolean | no | — | `false` | Match the pattern with exact letter case |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `search_strings`

Find provider-reported strings by literal text (default) or regex. Complete results cover that inventory, not all artifact text; packed/undefined strings or independently matched fragments may be missing. Ghidra search_bytes finds known encoded bytes without establishing string identity/use; xrefs inspects references at a known address. Kuna scans mapped sequences of at least five characters without references or read_bytes. Hopper preserves decoded typed objects, display text and decoding unkno…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mode` | string | no | enum: literal, regex | `"literal"` | Interpret the pattern as literal text or a regex |
| `case_sensitive` | boolean | no | — | `false` | Match the pattern with exact letter case |
| `document` | string | no | — | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `set_address_name`

Assign an analyst name to one mapped hexadecimal address and report whether the native edit succeeded and exact readback matched. Hopper rejects symbol names exceeding 1024 UTF-16 code units before mutation, and rejects names owned by another address; use set_addresses_names to explicitly move or swap labels among selected addresses. This mutates analysis metadata.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `name` | string | yes | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `document` | string | no | — | `""` |  |

#### `set_addresses_names`

Assign analyst names to multiple mapped addresses in one call and return per-address edit/readback success booleans. Hopper validates mapped destinations, native string representations, its 1024 UTF-16 code-unit symbol-name limit, and unique destinations/names before applying edits; its labels may move or swap only among explicitly selected addresses, and unselected label owners remain unchanged. Ghidra rejects any address whose name another selected address also requests or holds in that namesp…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `names` | object | yes | — | `{}` |  |
| `document` | string | no | — | `""` |  |

#### `set_bookmark`

Create or update a bookmark at a mapped hexadecimal address and report readback success. Omit name to preserve an existing name or create an unnamed bookmark; an empty string clears the bookmark name. This mutates navigation metadata; bookmarks are analyst-authored navigation aids, not binary evidence.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `name` | string | no | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `document` | string | no | — | `""` |  |

#### `set_comment`

Write a regular analysis comment at a hexadecimal address and return whether readback matched. An empty comment clears it. This mutates the Hopper document; use comments to record evidence IDs or reasoning.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `comment` | string | yes | — | `""` | Regular entry comment; empty text clears it |
| `document` | string | no | — | `""` |  |

#### `set_inline_comment`

Write an inline instruction comment at a hexadecimal address and return whether readback matched. An empty comment clears it; Hopper may flatten newlines, producing false on exact readback. This mutates analysis metadata.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `comment` | string | yes | — | `""` | Regular entry comment; empty text clears it |
| `document` | string | no | — | `""` |  |

#### `unset_bookmark`

Remove the bookmark at a mapped hexadecimal address and return whether it is absent. Hopper also permits removing an existing legacy bookmark outside mapped memory. This mutates navigation metadata and does not alter binary bytes.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `xrefs`

Return analyzed references to a code or data address. Hopper may default to its current cursor. A name the provider does not accept as an address resolves as in find_xrefs_to_name. Kuna also accepts names in its own inventory, including data names; an unlisted name may still exist in the target. Use to connect strings, globals, selectors, and functions; bare addresses are untyped and indirect references may be incomplete. Omitted detail returns every address within the agent result budget and ot…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |
| `address` | string | no | — | `""` | Address or symbol name; use --address=<value> for leading dashes. Supply at least one of the positional address or --address. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

### Family: electron

#### `analyze_javascript_application`

Build a static application graph from a local ASAR or extracted JavaScript app without executing it. Supply input_path, e.g. {input_path:"/apps/client",source_paths:["main.js"],detail:"summary"}. Copy source_paths exactly from the inventory, not host-absolute paths inferred from input_path. Returns nodes, edges, semantic relations, integrity contradictions, coverage and unknowns. source_paths limits source analysis to exact inventoried paths without narrowing inventory or artifact identity; depe…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `input_path` | string | yes | — | `""` | Absolute path to the JavaScript application on the machine running REA. |
| `format` | string | no | — | `""` | Declared input artifact format. |
| `integrity_policy` | string | no | — | `""` | Behavior when declared application integrity does not match |
| `source_paths` | array | no | — | `[]` | Exact relevant file paths from the artifact inventory, relative to the application root, analyzed in first-request order before unselected scopes; no globs or implicit dependencies. Omit to analyze all sources. |
| `semantic_analysis` | string | no | — | `""` | complete (default) parses, static-analyzes and semantic-analyzes every selected source. structure-only returns static and application-graph facts without semantic analysis: no semantic IR, semantic graph or semantic traces are produced, which bounds large-application analysis time and retention; request complete analysis of selected sources afterwards for semantic detail. |
| `semantic_precision` | object | no | — | `{}` | Per-source evaluator budgets. Omitted fields preserve defaults: primitive_candidates 256, primitive_bytes 1048576, expression_depth 256, getter_expansions 512, alias_selections 512, wrapper_visits 1000000, wrapper_depth 128. Raising these does not raise graph retention, worker memory, transfer or parent result budgets; cyclic and unsupported values remain unknown. |
| `max_semantic_nodes` | integer | no | — | `0` | Maximum retained semantic nodes across the application; defaults to 100000. Worker heap and parent result admission remain enforced. |
| `max_semantic_nodes_per_file` | integer | no | — | `0` | Maximum retained semantic nodes per source file; defaults to 20000, additionally bounded by max_semantic_nodes and memory/transfer limits. |
| `max_semantic_unknowns` | integer | no | — | `0` | Maximum retained semantic unknown records across the application; defaults to 100000. Omitted emission occurrences are counted by family and reason. |
| `max_semantic_unknowns_per_file` | integer | no | — | `0` | Maximum retained semantic unknown records per source file; defaults to 20000, additionally bounded by max_semantic_unknowns and memory/transfer limits. |
| `max_heap_mb` | integer | no | — | `0` | Maximum V8 old-space heap in MiB for the isolated JavaScript source analyzer; defaults to 1024. This does not change the CLI/MCP process heap. When REA runs on Bun, which ignores V8 heap flags, Windows instead limits the analyzer's committed memory to this budget plus a 512 MiB runtime reserve; other Bun hosts enforce no limit. |
| `analysis_timeout_ms` | integer | no | — | `0` | Maximum startup, analysis and transfer time per JavaScript source, in milliseconds; defaults to 300000. On timeout, return collected partial Evidence and stop the analysis. |
| `detail` | string | no | — | `""` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{}` | JSON page selection; requires --detail summary and --evidence_output |

#### `capture_electron_scenario`

Launch and exercise an owned Electron app when passive CDP/Inspector observation cannot answer the question. REA owns startup/teardown; selected click/wait, renderer reload/crash and synthetic open-url/second-instance actions change runtime behavior. Returns correlated window/WebContents/process/preload/session/navigation/shell/IPC observations without payload values, plus action targets and coverage/truncation. Actions wait for completion or cancellation; a missing click target can remain pendi…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `executable_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `application_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `application_root` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `args` | array | no | — | `[]` |  |
| `actions` | array | no | — | `[]` |  |

#### `inspect_electron_fuses`

Inspect packaged Electron fuse bytes in one local macOS app bundle, Electron Framework binary, Windows PE executable, or Linux ELF executable. Returns the artifact digest, per-slice wire version, fuse index, version-1 name, state, and raw byte, plus derived implications for Inspector flags, ELECTRON_RUN_AS_NODE, embedded ASAR integrity, and app.asar-only loading. A missing sentinel is unknown fuse state. Reads artifact bytes only and does not modify the selected file or open a runtime target.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Electron .app, Electron Framework binary, PE executable, or ELF executable |

#### `inspect_electron_page`

Passively inspect one Electron file page by supplying its loopback CDP endpoint and target ID. The provider rechecks that the target currently exists at that endpoint and is a local file page. Returns frames, DOM structure, resource paths, and scripts without evaluating renderer JavaScript or invoking Electron APIs. The selected endpoint exposes every local file page and its metadata to this tool. Provide a complete input group: cdp_endpoint + target_id + [observation_ms] + [command_timeout_ms] …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |
| `target_id` | string | yes | — | `""` |  |
| `observation_ms` | integer | no | range: 0..∞ | `0` | Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `include_script_sources` | boolean | no | — | `false` | Include JavaScript source text |

#### `list_electron_targets`

List every Electron file:// page target from a selected loopback CDP endpoint. Local file paths are canonicalized after symlink resolution. Selecting an endpoint exposes every eligible target and its local path metadata.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` |  |

#### `reconcile_javascript_runtime`

Reconcile verified static JavaScript application graphs with existing passive web/Electron CDP, passive V8 Inspector, or provider-owned active Electron Evidence. Active Electron captures contribute an explicitly partial target-only runtime record; they never invent renderer scripts, frames, workers, or execution claims. Exact captured-source digests take priority over caller-declared file/URL mappings; target, frame, script, and worker ambiguity remains explicit, and source-map authority stays s…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `static_layers` | array | yes | — | `[]` |  |
| `runtime_observations` | array | yes | — | `[]` |  |

### Family: enhanced

#### `analyze_function`

Inspect one native function by symbol or provider-returned address. Default summary returns identity, pseudocode size, facet counts and value-flow availability while retaining the complete dossier. Read selected facts with inspect_analysis_view using normalized_result.parent_evidence_id; detail complete returns everything inline. Facets include pseudocode, assembly, body ranges, comments, calls, references, strings/names, CFG and native API observations. Extents reflect provider analysis; limita…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | summary (default) returns a compact dossier and retains the complete analyze_function Evidence in this session; page pseudocode, references and value-flow through normalized_result.parent_evidence_id with inspect_analysis_view. complete returns the full dossier inline. |

#### `analyze_swift_types`

Classify analyzed Swift procedure names into classes, structs, enums, protocols and extensions using manglings or same-address symbol aliases. Returns deduplicated procedure-name counts, not unique source types; provider names, mangled_names and unresolved classifications remain available. Category and case-sensitive literal pattern filters do not suppress unclassified rows. Example: {category: "structs", pattern: "Pair"}.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `category` | string | no | enum: classes, structs, enums, protocols, extensions, other | `"classes"` |  |
| `pattern` | string | no | — | `""` | Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |

#### `batch_decompile`

Decompile an explicit list of procedure symbols/addresses in input order, with one provider read active per batch. Returns per-item pseudocode, unavailable or error outcomes and aggregate counts; input selectors and observed canonical procedure identities remain separate. Null pseudocode is unavailable, without an inferred capability or retry reason; failed counts include unavailable items. Select detail summary to retain the batch for inspect_analysis_view item/body pages; omitted detail is com…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `addresses` | array | no | — | `[]` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `binary_overview`

Summarize the bound document, complete provider-inventory procedure/string row counts, and segments when supported. Counts do not establish discovery of every function/string and are not comparable across providers. Omitted segments mean unavailable coverage. image_base is returned only when observed segments agree. Use search_procedures, list_procedures or analyze_function directly when the procedure is already known.

_This tool takes no parameters; pass `{}`._

#### `decompile_all`

Export pseudocode for all or selected analyzed functions to a directory; returns a manifest/index, with bodies kept in files. Existing output requires resume with matching target, provider, profile and layout; verified files are skipped and conflicts preserved. External functions produce no file. Item failures do not stop others; cancellation keeps written files. retry_failed: independent_fresh retries only provider-reported function failures when supported, retaining each attempt and its limita…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `layout` | string | no | enum: address, dwarf | `"address"` | address names files by canonical address. dwarf asks for compilation-unit paths and is reported unavailable when the provider has no such fact. |
| `resume` | boolean | no | — | `false` | Continue a journal for the same target SHA-256, provider, analysis profile, and layout. Both digests must be known. Verified files and functions recorded as external are skipped, conflicting files are left unchanged, and functions not yet tried run before retries of recorded failures. |
| `retry_failed` | string | no | enum: independent_fresh | `"independent_fresh"` | For a null result explicitly reported as a function failure, retain the failure and try an independent decompile when supported. It can use different analysis context; errors and omissions without that typed fact are not retried. |
| `name` | string | no | — | `""` | Case-sensitive literal substring of the provider function name. |
| `namespace` | string | no | — | `""` | Case-sensitive prefix of the provider function name, including any separator such as Foo:: or Class. |
| `address_start` | string | no | — | `""` | Inclusive lower bound as 0xoffset or space:0xoffset. Must use the same address space as address_end. |
| `address_end` | string | no | — | `""` | Inclusive upper bound as 0xoffset or space:0xoffset. Must use the same address space as address_start. |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `find_xrefs_to_name`

Find references to an analyzed symbol name: resolves an exact observed name, then an import by its imported or library-qualified name (resolved_name reports the provider's spelling), then the provider's procedure lookup, and returns the address and referencing addresses. A library-qualified name the provider reports without its library stays unresolved with candidates. name_not_found means lookup is unresolved, not that a reference search found none or the target lacks the symbol. Use limit and …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `name` | string | yes | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting index in PID order; defaults to 0 |

#### `get_call_graph`

Traverse the provider-observed caller or callee graph from one symbol/address, returning canonical-address nodes with per-node outcomes. Use trace_call_path for a shortest path to a goal, or build_call_path to compose existing function dossiers without provider reads. Indirect calls may be unresolved; this is not a whole-program CFG. detail summary retains the complete graph for native-observation pages and native-context caveats.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `direction` | string | no | enum: forward, backward | `"forward"` | Reference direction. Defaults to outgoing. |
| `max_depth` | integer | no | range: 0..∞ | `0` | Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |
| `max_nodes` | integer | no | range: 1..∞ | `0` | Maximum accessibility nodes per capture |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `get_objc_classes`

Find Objective-C class labels, optionally by literal substring. Labels remain separate unless exact selected-image pointer-fixup Evidence establishes the same imported class binding, including library, ordinal, weak status and addend. Missing binding proof remains unknown, partial or unsupported.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pattern` | string | no | — | `""` | Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |

#### `get_objc_protocols`

Discover and deduplicate Objective-C and Swift protocol labels.

_This tool takes no parameters; pass `{}`._

#### `inspect_native_api`

Inspect recovered parameter/return boundary types and jump-table dispatch for one native function selected by symbol or address. Returns confidence, supporting Evidence, case/data/target mappings, unsupported facets and residual unknowns. Null case values are unresolved, never known defaults. Use analyze_function for the broader function dossier.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Procedure selector; use this option for symbols beginning with a dash. Supply at least one of the positional address or --procedure. |

#### `inspect_native_dispatch_metadata`

Inspect analyzed Objective-C class/method and Swift mangled symbols, with optional exact Objective-C import-pointer binding facts from the selected Mach-O slice. Returns decoded names up to max_records, provider/profile identity, target digest when available, facet coverage and per-record Evidence. Symbol observations do not establish runtime layouts, conformances or witness/class tables. The selected provider owns name discovery. max_input_bytes bounds the whole-file Mach-O read; unresolved bin…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_records` | integer | no | range: 1..20000 | `0` | Maximum symbol records to inspect |
| `objc_class_import_addresses` | array | no | — | `[]` |  |
| `objc_class_import_addresses_complete` | boolean | no | — | `false` | The addresses include every selected class-label row; otherwise binding coverage stays partial when the record budget truncates the scan |
| `max_input_bytes` | integer | no | range: 1..1073741824 | `0` | Largest target file REA reads into memory for binary metadata, in bytes. Omitted: 67108864 (64 MiB). The whole file counts, including every slice of a universal Mach-O. At most 1073741824 (1 GiB). |

#### `trace_call_path`

Resolve start and optional goal symbols or addresses, then trace direct callers or callees. Returns observed edges and a shortest path within the provider-observed graph. search_scope distinguishes the observed-graph result from whether discovery is established; a missing goal is unknown when relationship reads or discovery are incomplete. Unresolved indirect calls remain unknown.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `start` | string | yes | — | `""` | Inclusive start address; use an overlay address space to search it |
| `goal` | string | no | — | `""` |  |
| `direction` | string | no | enum: forward, backward | `"forward"` | Reference direction. Defaults to outgoing. |
| `max_depth` | integer | no | range: 0..∞ | `0` | Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |
| `max_nodes` | integer | no | range: 1..∞ | `0` | Maximum accessibility nodes per capture |

#### `trace_feature`

Search procedure/string inventories for the complete literal query, then query xrefs at matched start addresses. Interior-byte references are not searched; empty results or truncated: false never establish no references. Containment refusals preserve an unavailable owner, and reference kinds remain unknown. For typed incoming procedure references use procedure_references, comparing target addresses for exact-entry matches. Select detail summary to retain matches/references/unknowns for inspect_a…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `query` | string | yes | — | `""` | Complete literal feature query; use --query=<value> for leading dashes. Supply at least one of the positional query or --query. |
| `case_sensitive` | boolean | no | — | `false` | Match the pattern with exact letter case |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `trace_native_ui_action`

Trace one unique compiled UI action, object ID, native symbol or exact function address through authored connections, encoded or symbolized Objective-C handlers, and bounded static call references. Typed direct and resolved indirect calls, ambiguous candidates, inferred untyped provider callees, and targetless sites remain distinct. Runtime reachability is unknown; use trace_native_values for recovered value dependencies.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_depth` | integer | no | range: 0..32 | `0` | Maximum relationship depth |
| `max_nodes` | integer | no | range: 1..2000 | `0` | Maximum returned graph nodes |
| `max_edges` | integer | no | range: 1..5000 | `0` | Maximum returned graph edges |
| `action` | string | yes | — | `""` | A unique compiled UI action selector or interface object ID |

#### `trace_native_values`

Trace static value dependencies across resolved calls from one native procedure: high-p-code def-use, constants, operators, memory/branch operations and derived argument/return bindings. Alias effects, missing bindings, persistent state and RNG roles remain unknown. Caller-selected budgets bound traversal and retained facts; nodes are paged. A Ghidra per-function timeout does not bound the traversal: allow startup and every attempted function, or reduce max_functions.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | Explicit native procedure symbol or address |
| `max_depth` | integer | no | range: 0..16 | `0` | Maximum call traversal depth |
| `max_functions` | integer | no | range: 1..64 | `0` | Maximum function decompilations |
| `max_call_sites` | integer | no | range: 1..4096 | `0` | Maximum static call-site resolutions |
| `max_nodes` | integer | no | range: 1..20000 | `0` | Maximum retained graph nodes |
| `max_edges` | integer | no | range: 1..40000 | `0` | Maximum retained graph edges |
| `offset` | integer | no | range: 0..∞ | `0` | First graph node index |
| `limit` | integer | no | range: 1..5000 | `0` | Maximum nodes on this page |

### Family: firmware

#### `extract_firmware`

Extract selected local firmware bytes with Unblob 26.6.x (verified with 26.6.4) into an absent output directory. Returns verified child paths/digests, derivations, uncovered ranges, unknown chunks and extraction_gaps with continuation_id recovery instructions. Linux, format-specific extractors, prlimit and procps ps are required. Preserves the sandbox and publishes only regular files; no mounts or extracted-code execution. Select a returned native file with open_binary for analysis. Decompressed…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local firmware path; never executed |
| `analysis_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Analysis wall-clock budget in milliseconds (default 120000), from tool resolution through inspection and its final workspace cleanup, or extraction through inventory. Excludes queue admission and extraction publication. Does not raise fixed CPU, memory or byte limits. |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `range` | object | no | — | `{"offset":0,"length":0}` |  |
| `range.offset` | integer | yes | range: 0..∞ | `0` | Selected byte offset; requires length |
| `range.length` | integer | yes | range: 1..∞ | `0` | Selected byte length; requires offset |
| `max_depth` | integer | no | range: 1..10 | `0` | Extraction depth; reaching it yields partial analysis |
| `max_output_bytes` | integer | no | range: 1..536870912 | `0` | Staging file-byte budget, checked during extraction; transient overshoot is possible |
| `max_output_files` | integer | no | range: 1..100000 | `0` | Staging entry budget, including directories and links |
| `publication_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Publication and final cleanup budget in milliseconds, started after extraction and inventory; increase for a slow destination |

#### `inspect_firmware_regions`

Inspect signature candidates in a local firmware file with Binwalk 3.1.x (verified with 3.1.0). Returns offsets, reported lengths, descriptions and raw confidence values. Length validation and runtime addresses remain unknown. No extraction or target execution. Linux, caller-supplied tool, util-linux prlimit and procps ps required; 128 MiB input limit, one worker. Adjust analysis_timeout_ms for the analysis wall-clock budget (default 120000); fixed per-process limits are unchanged.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local firmware path; never executed |
| `analysis_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Analysis wall-clock budget in milliseconds (default 120000), from tool resolution through inspection and its final workspace cleanup, or extraction through inventory. Excludes queue admission and extraction publication. Does not raise fixed CPU, memory or byte limits. |

### Family: flutter

#### `identify_flutter_build`

Identify a Flutter app's build facts by pure parsing: observed Dart snapshot hashes from lib/<abi>/libapp.so, per-ABI library digests, the engine library's GNU build-id, and any labeled Dart version or toolchain strings libflutter.so carries. Complete snapshot coverage currently expects two independent headers in the legacy split VM/isolate profile; unified and other layouts can yield partial build facts. The snapshot hash maps to a Dart SDK release through an external dataset; REA performs no l…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK file to inspect |
| `apk_limits` | object | no | — | `{"apk_bytes":0,"metadata_read_bytes":0,"library_bytes":0,"extraction_bytes":0,"abi_count":0}` | APK admission for this call; omitted fields use {"apk_bytes":2147483648,"metadata_read_bytes":8388608,"library_bytes":268435456,"extraction_bytes":805306368,"abi_count":32,"library_path_bytes":1024,"snapshot_hash_candidates":64}. apk_bytes bounds the private snapshot copy, metadata_read_bytes the ZIP directory reads, library_bytes each libapp.so/libflutter.so, extraction_bytes their total, abi_cou… |
| `apk_limits.apk_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.metadata_read_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.library_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.extraction_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.abi_count` | integer | no | range: 1..2147483647 | `0` |  |
| `apk_limits.library_path_bytes` | integer | no | range: 1..196605 | `0` |  |
| `apk_limits.snapshot_hash_candidates` | integer | no | range: 1..2147483647 | `0` |  |

#### `inspect_dart_aot`

Inspect one APK ABI's Dart AOT snapshot without executing it. Supports legacy split VM/isolate FullAOT kind 3 and unified FullAOT kind 2. Returns the observed profile, snapshot exports, headers, hashes and bounded package:/dart:/identifier-like byte-pattern strings. pool_policy.contains selects strings before collection; other pool budgets do not raise APK/ELF/response limits. Omitted detail returns all facts within the agent result budget, else the retained summary; detail summary retains them …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pool_policy` | object | no | — | `{"uri_limit":0,"token_limit":0,"run_bytes":0,"token_bytes":0,"contains":""}` | Printable-run selection and budgets for this call: uri_limit=500 per URI category, token_limit=2000, run_bytes=1024, token_bytes=128; optional contains filters before bounded collection. Positive safe integers. Applies on the next call without restart. Does not raise APK, library, ELF or response limits. Omitted facts can be recovered with a narrower contains or larger relevant budget. |
| `pool_policy.uri_limit` | integer | no | range: 1..∞ | `0` |  |
| `pool_policy.token_limit` | integer | no | range: 1..∞ | `0` |  |
| `pool_policy.run_bytes` | integer | no | range: 1..∞ | `0` |  |
| `pool_policy.token_bytes` | integer | no | range: 1..∞ | `0` |  |
| `pool_policy.contains` | string | no | — | `""` |  |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local APK file carrying a Flutter AOT payload |
| `apk_limits` | object | no | — | `{"apk_bytes":0,"metadata_read_bytes":0,"library_bytes":0,"extraction_bytes":0,"abi_count":0}` | APK admission for this call; omitted fields use {"apk_bytes":2147483648,"metadata_read_bytes":8388608,"library_bytes":268435456,"extraction_bytes":805306368,"abi_count":32,"library_path_bytes":1024,"snapshot_hash_candidates":64}. apk_bytes bounds the private snapshot copy, metadata_read_bytes the ZIP directory reads, library_bytes each libapp.so/libflutter.so, extraction_bytes their total, abi_cou… |
| `apk_limits.apk_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.metadata_read_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.library_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.extraction_bytes` | integer | no | range: 1..∞ | `0` |  |
| `apk_limits.abi_count` | integer | no | range: 1..2147483647 | `0` |  |
| `apk_limits.library_path_bytes` | integer | no | range: 1..196605 | `0` |  |
| `apk_limits.snapshot_hash_candidates` | integer | no | range: 1..2147483647 | `0` |  |
| `abi` | string | no | pattern: ^[^\x2f]*$ | `""` | Exact lib/ directory label reported by identify_flutter_build; defaults to arm64-v8a, x86_64, x86, armeabi-v7a, then remaining ABIs alphabetically |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

### Family: frida

#### `close_frida_session`

Unload session scripts and attempt to detach REA's Frida session. Then resume a still-paused spawned process if script cleanup or session detach confirms instrumentation was released. Cleanup failures are reported. REA never kills the target; its final state is reported as unknown.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `frida_session_status`

Read observed Frida session state on each call. Omitted detail returns queued script messages and capture truncation within the agent result budget, else the retained summary. detail=summary retains the complete observation in this session and returns identity, state, scripts, retained message count and truncation without payloads. Export the complete parent with export_evidence_bundle; retained summaries are historical and never refresh live state.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `instrument_with_frida`

Run caller-authored Frida JavaScript against a selected process for one observation window, then detach. Scripts can read/change target memory and behavior and use the process's capabilities. CLI and MCP share this ephemeral workflow; use start_frida_session/load_frida_script for a persistent session. Remote authentication is call-local and excluded from Evidence. Detachment does not establish target termination.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `mode` | string | yes | enum: attach, spawn | `"attach"` | Attach to a PID or spawn a program |
| `capture_limits` | object | no | — | `{"session_bytes":0,"message_type_bytes":0,"message_text_bytes":0,"json_nodes":0,"json_depth":0}` |  |
| `capture_limits.session_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.message_type_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.message_text_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.json_nodes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.json_depth` | integer | no | range: 1..992 | `0` |  |
| `device_id` | string | no | — | `""` | Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` |  |
| `remote.address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | Remote authentication token |
| `remote.certificate` | string | no | — | `""` | Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | Remote keepalive interval in seconds |
| `pid` | integer | no | range: 1..∞ | `0` | Restrict to one process id (logcat --pid) |
| `program` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `argv` | array | no | — | `[]` |  |
| `source_kind` | string | yes | enum: inline, file | `"inline"` |  |
| `source` | string | no | — | `""` | Existing evidence bundle JSON path |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `duration_ms` | integer | no | range: 0..60000 | `0` | Instrumentation duration in milliseconds |

#### `list_frida_devices`

List Frida devices currently available to this host, optionally connecting to the caller-selected remote Frida endpoint. Remote authentication options are used for this call only and are never returned or recorded.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` |  |
| `remote.address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | Remote authentication token |
| `remote.certificate` | string | no | — | `""` | Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | Remote keepalive interval in seconds |

#### `list_frida_processes`

List processes observed on a selected Frida device or caller-supplied remote endpoint. A remote connection is closed after discovery; authentication values are never returned or recorded. Provide exactly one of device_id or remote. device_id selects a device (use "local" for this host); remote requires an address.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `device_id` | string | no | — | `""` | Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` |  |
| `remote.address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | Remote authentication token |
| `remote.certificate` | string | no | — | `""` | Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | Remote keepalive interval in seconds |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum number of processes to return |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting index in PID order; defaults to 0 |

#### `load_frida_script`

Load caller-supplied JavaScript into a Frida session. Scripts can read or change target memory and behavior and can access the target process's capabilities. Messages and script errors are returned inline as Evidence; source content is not persisted.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `source_kind` | string | yes | enum: inline, file | `"inline"` |  |
| `source` | string | no | — | `""` | Existing evidence bundle JSON path |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `resume_frida_session`

Resume the process created by a paused Frida spawn session. Attached processes are already running and cannot be resumed through this operation.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `start_frida_session`

Attach Frida to one selected process or spawn one selected target. Spawned targets remain paused until resume_frida_session, allowing scripts to load before execution. Closing a session detaches instrumentation; it does not kill the target.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `mode` | string | yes | enum: attach, spawn | `"attach"` | Interpret the pattern as literal text or a regex |
| `capture_limits` | object | no | — | `{"session_bytes":0,"message_type_bytes":0,"message_text_bytes":0,"json_nodes":0,"json_depth":0}` |  |
| `capture_limits.session_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.message_type_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.message_text_bytes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.json_nodes` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.json_depth` | integer | no | range: 1..992 | `0` |  |
| `device_id` | string | no | — | `""` | Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` |  |
| `remote.address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | Remote authentication token |
| `remote.certificate` | string | no | — | `""` | Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | Remote keepalive interval in seconds |
| `pid` | integer | no | range: 1..∞ | `0` | Restrict to one process id (logcat --pid) |
| `program` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `argv` | array | no | — | `[]` |  |

#### `unload_frida_script`

Unload one caller-selected Frida script from a live session. This removes that script's instrumentation from the target.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `script_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

### Family: javascript-runtime

#### `list_javascript_runtime_targets`

List every eligible Node/Electron V8 Inspector target from an explicit literal-loopback endpoint. Node discovery file locations that cannot be verified are preserved as unresolved reported URLs; they do not prove filesystem identity. Listing does not attach to targets.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `inspector_endpoint` | string | yes | — | `""` |  |

#### `observe_javascript_runtime`

Passively observe loaded-script and execution-context metadata on one loopback Node/Electron V8 Inspector target, selected by inspector_endpoint and target_id. Presence/attachability and file locations are rechecked; verified file paths stay separate from reported URLs, including distinct query/fragment identities. Parse failures are counted separately from malformed events. REA does not read source, evaluate, pause/resume or instrument execution; imports, EventEmitter activity and Electron IPC …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `inspector_endpoint` | string | yes | — | `""` |  |
| `target_id` | string | yes | — | `""` |  |
| `runtime_kind` | string | no | enum: node, electron-main, electron-preload, electron-renderer | `"node"` | Declared target role; Inspector cannot authenticate the Electron role |
| `observation_ms` | integer | no | range: 0..∞ | `0` | Observation window in milliseconds |

### Family: jeb

#### `decompile_jeb_item`

Decompile one type or method to engine pseudo-code using its decompiler (Dalvik, Java, or native). item_address comes from the engine's code item listing; unit_path defaults to the engine's first code unit and stays unknown when omitted. Read-only with respect to the target file.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `unit_path` | string | no | — | `""` | Target code unit; the engine's first code unit in the project when omitted |
| `item_address` | string | yes | — | `""` |  |
| `item_kind` | string | yes | enum: type, method | `"type"` |  |

#### `inspect_jeb_client`

Inspect the running JEB client serving MCP: engine version, GUI or headless mode, and startup time. Does not open a target. Requires a caller-started JEB client reachable at REA_JEB_MCP_URL (default http://127.0.0.1:8425/mcp); REA never installs or launches JEB.

_This tool takes no parameters; pass `{}`._

#### `list_jeb_units`

List project units by stable unit path and type, with optional wildcard filter, parent restriction, and pagination. The engine caps pages at 100 units; a full page reports partial coverage because more units may exist. Read-only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `filter` | string | no | — | `""` | Wildcard filter matched against unit paths; '*' allowed |
| `parent_unit_path` | string | no | — | `""` | Restrict results to descendants of this unit path |
| `index` | integer | no | range: 0..∞ | `0` | Zero-based index of the first result to return |
| `count` | integer | no | range: 1..100 | `0` | Maximum results to return; the engine protocol caps pages at 100 |

#### `open_jeb_project`

Open or create a JEB project from an artifact file or existing .jdb2 database on the engine host. Returns the project's input-file digests and top-level units. The engine analyzes the target itself; REA does not read the file or execute it. Fails when a project is already open.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |

### Family: managed

#### `compare_managed_members`

Compare two authenticated inspect_managed_members Evidence records, inline or retained, using unique exact type/name/signature/CIL or decoded structural matches. Names alone never establish correspondence; undecoded signatures, unresolved declaring types and ambiguous candidates remain unknown rather than added/removed. Structural cross-name matching cannot consume a member whose own type/name counterpart remains unpaired. Matched methods compare aligned call-site shapes and observed target name…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |

#### `import_managed_reconstruction`

Import decompiler-produced managed reconstruction against authenticated inspect_managed_members Evidence supplied inline or by exact retained reference. The workflow locks each method to artifact SHA-256, MVID, metadata token, signature hash, and the limited decoded-IL tuple hash, records the decompiler identity and options, and marks C# or pseudocode as analyst inference rather than canonical byte observation. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evid…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `decompiler` | object | yes | — | `{"name":"","version":"","family":"ilspy","executable_sha256":"","options":[]}` |  |
| `decompiler.name` | string | yes | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `decompiler.version` | string \| null | no | — | `""` |  |
| `decompiler.family` | string | yes | enum: ilspy, dnspy, dnlib, mono-cecil, other | `"ilspy"` |  |
| `decompiler.executable_sha256` | string \| null | no | — | `""` |  |
| `decompiler.options` | array | no | — | `[]` |  |
| `methods` | array | yes | — | `[]` |  |
| `notes` | array | no | — | `[]` |  |
| `static_members` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` |  |

#### `inspect_managed_artifact`

Inspect PE/CLI identity, classification and metadata inventories from an explicit path or selected managed target without loading or executing code. Omitted detail returns all producer facts within the agent result budget, else the retained summary; detail summary retains them and returns identity, assembly/MVID, frameworks, coverage and counts. Page references/resources/attributes with inspect_analysis_view kind managed and normalized_result.parent_evidence_id. Counts cover returned rows; parti…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Managed PE executable or assembly path |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_managed_members`

Inspect PE/CLI types, members, signatures, CIL hashes/instruction tuples, exception regions, static calls, field accesses and loaded #US strings without executing code. type_names selects exact declaring types and narrows every collection to them: member_refs to rows their bodies use, exported_types to selected names. Tokens remain local to artifact SHA-256/MVID; tuple hashes do not resolve them or fully commit control flow. Omitted detail returns collections when they fit the agent result budge…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Managed PE executable or assembly path |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |
| `type_names` | array | no | — | `[]` |  |

#### `inspect_managed_native_boundaries`

Inspect PE/CLI ModuleRef, ImplMap/PInvoke declarations, CLI native-header indicators, and non-IL method implementation flags without loading or executing target code. Results are managed declarations and degraded native-boundary observations, not verified native exports or addresses.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Managed PE executable or assembly path |

#### `project_managed_application_graph`

Project authenticated managed artifact, member, and native-boundary Evidence, supplied inline or by exact retained reference, into the provider-neutral application graph without executing managed code, loading assemblies, or translating managed metadata tokens to native addresses. The graph preserves managed static observations as managed-specific nodes linked to source Evidence, with in-module calls and field-access edges; other call and field-access sites are counted in limitations. Provide a …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `managed_artifact` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `managed_members` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `managed_native_boundaries` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` |  |

#### `verify_managed_native_boundaries`

Verify managed P/Invoke/native-boundary declarations against authenticated native export or function Evidence, with inline or exact retained sources, without executing managed code or translating managed metadata tokens into native addresses. The workflow preserves declaration-only, verified, inferred, contradicted, and unresolved states; a name candidate with missing managed or native module identity remains unresolved with its candidate evidence retained. Declared Evidence fields accept comple…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `managed_boundaries` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` |  |
| `native_observations` | array | yes | — | `[]` |  |

### Family: native

#### `capture_native_ui_scenario`

Interact with one exact native app window through selected-element press, scroll, AXValue text entry and bounded waits. Returns ordered before/after captures and per-step failures; screenshot or accessibility must be enabled. Actions may change app data, network activity and persistent state; REA leaves that state in place. native_ui_deadline_ms controls the scenario deadline, independently of output allowance and wait-step caps. Use observe_native_ui for observation only.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pid` | integer | yes | range: 1..∞ | `0` | Existing application PID |
| `window_id` | integer | yes | range: 1..∞ | `0` | Exact selected application window ID |
| `screenshot` | boolean | no | — | `false` | Capture the selected window; screenshot or accessibility must be enabled. |
| `accessibility` | boolean | no | — | `false` | Read the selected window accessibility tree; screenshot or accessibility must be enabled. |
| `max_nodes` | integer | no | range: 1..∞ | `0` | Maximum accessibility nodes per capture |
| `native_ui_deadline_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for this UI observation or scenario, including helper preparation and captures. Omitted means 180000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte scenario output allowance or the 180000 ms cap on one wait step. A partial observation may already be retained when this deadline expires. |
| `steps` | array | yes | — | `[]` | Required JSON array of one or more declarative AX actions or waits |

#### `close_gdb_session`

Close the owned GDB process after verifying the inferior state. When one live thread group has a verified durable output TTY, REA automatically detaches it, which may resume target execution; otherwise close reports that a disposition is required. REA never kills attached or remote targets as part of debugger cleanup. In a shared MCP server, this admitted close retires any active binary-analysis session; after target effects have settled, call open_binary before further analysis. Close an active…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `close_rizin_debug_session`

Close the REA-owned Rizin debugger after verifying no inferior remains, detaching one with a verified caller-selected TTY output sink, or terminating the debugger when a desynchronized command transport cannot resynchronize. A detached target may continue running, read from and write to that TTY; a target whose detach was not verified may keep running with unknown state and output route. REA never signals an inferior based on PID or path. In a shared MCP server, this admitted close retires any a…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `cutter_command`

Run one arbitrary Rizin command in a selected Cutter session; it may persist edits or execute plugin effects. Reports completion uncertainty as Evidence; do not retry automatically. An admitted command retires shared binary analysis: close active Ghidra explicitly first, then reopen with open_binary after command effects settle. Supply session_id and expected_generation from discovery. REA_BRIDGE_MAX_REQUEST_BYTES bounds authenticated request/response payloads excluding LF (default 16777216, ran…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `expected_generation` | integer | yes | range: 0..∞ | `0` |  |
| `command` | string | yes | — | `""` | One unrestricted Rizin command to run in Cutter. |
| `json` | boolean | no | — | `false` |  |

#### `demangle_swift`

Demangle an ordered list of single-line Swift symbols without Hopper. Returns demangled, unchanged or invalid for every input; invalid entries do not discard valid companions. native_command_timeout_ms bounds swift-demangle, independently of output admission.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `symbols` | array | yes | — | `[]` | Swift mangled symbols to demangle |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `execute_rizin_command`

Run one caller-selected Rizin command on a local artifact. Commands/plugins can execute code, mutate files, access network and read outside the artifact; those external inputs are not Evidence-bound. Suppresses user settings/scripts but retains plugins. Raw stdout/stderr is authoritative, JSON is command-specific, and UTF-8 loss/truncation is explicit; output-limit termination leaves completion unknown. Rizin exits 0 even when its shell refuses a statement; completion_status rejected marks that …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Path to the local artifact to analyze. |
| `command` | string | yes | — | `""` | One caller-selected Rizin command. |
| `asm_arch` | string | no | pattern: ^[0-9A-Za-z][+\-.0-9A-Z_a-z]*$ | `""` | Rizin arch plugin, passed as -a, such as arm. Plugins differ between builds; e asm.arch=? lists them. |
| `asm_bits` | integer | no | range: 1..64 | `0` | Rizin asm.bits, passed as -b, such as 16 for Thumb. Omitted, Rizin's default applies. |
| `asm_cpu` | string | no | pattern: ^[0-9A-Za-z][+\-.0-9A-Z_a-z]*$ | `""` | Rizin asm.cpu, passed as -e asm.cpu=, such as cortexm; e asm.cpu=? lists those of the selected arch. |
| `base_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | Address of file offset 0. REA passes -n and -m, so Rizin maps the file there as a raw image, reads no format headers, and keeps its default decoder unless asm_arch and asm_bits select one. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds. Target preflight shares one budget across stat and digest, and the one-shot command receives that budget again (default 120000 each). Omitted means 120000. Applies on the next call. Output admission is separately controlled by max_output_bytes; does not raise Ghidra or Hopper startup deadlines or debugger session deadlines. |
| `max_output_bytes` | integer | no | range: 1..44651859 | `0` | Combined stdout/stderr byte budget before decoding (default 16777216, range 1..44651859). Applies on the next call without restarting REA. The maximum reserves JSON-escaping space for both Evidence mirrors under Node's single-string ceiling. Reaching it stops collection and requests provider termination; completion remains unknown. Confirm effects and cleanup before repeating a command. Does not r… |

#### `gdb_console`

Run one unrestricted command in a persistent GDB session; commands can run shell, change target state, access files and network. Returns ordered MI/console/target/log Evidence. A timeout retains collected records with completion_status unknown and stops the owned debugger; closing does not imply target termination. Omitted detail preserves full Evidence within the agent result budget, else the retained summary; summary retains it and omits duplicate stream/raw mirrors for inspect_analysis_view s…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `command` | string | yes | — | `""` | One unrestricted Rizin command to run in Cutter. |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: the original Evidence when it fits the agent result budget, otherwise the retained summary. complete returns the original Evidence; summary retains that complete parent and returns command output once with completion and source context. |

#### `gdb_session_status`

Return the observed lifecycle state and bounded recent MI records and process diagnostics for one persistent REA GDB session; closed_reason says why a closed session stopped, and truncation and invalid-UTF-8 fields report discarded or lossy data.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `inspect_apple_ips`

Inspect a local Apple .ips crash report for process, exception/termination, thread, image and lossless register facts with deterministic classification. Crash parsing supports bug_type string 309; other types, including 288 stackshots, return no crash result. join_path derives static addresses only when image UUID and architecture match a Mach-O slice; it does not symbolicate or read dSYMs. Missing/truncated bodies fail without partial success. No target execution, atos, disassembler or Xcode re…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Apple .ips crash report |
| `max_file_bytes` | integer | no | range: 2..16777216 | `0` | Maximum stable artifact bytes to read (default 1 MiB) |
| `max_threads` | integer | no | range: 1..4096 | `0` | Maximum threads to examine; exceeding the budget fails without partial success |
| `max_frames` | integer | no | range: 1..65536 | `0` | Maximum frames across every thread; exceeding the budget fails without partial success |
| `max_images` | integer | no | range: 1..4096 | `0` | Maximum usedImages rows to examine; exceeding the budget fails without partial success |
| `max_registers` | integer | no | range: 1..262144 | `0` | Maximum threadState register slots across every thread; exceeding the budget fails without partial success |
| `max_integer_text_bytes` | integer | no | range: 1..67108864 | `0` | Conservative UTF-16 byte allowance for all retained decimal/hex integer text, including derived addresses (default 8 MiB, maximum 64 MiB); checked before conversion and allocation |
| `join_path` | string | no | pattern: ^[^\x00]*$ | `""` | Optional local Mach-O executable or dSYM whose slice LC_UUID matches report images |
| `max_join_bytes` | integer | no | range: 2..268435456 | `0` | Maximum stable artifact bytes read from join_path (default 64 MiB) |

#### `inspect_binary_hardening`

Inspect static hardening declarations in a local ELF, PE or Mach-O, including every universal slice. Reports PIE/ASLR, NX, RELRO, stack-protector/FORTIFY signs, control-flow flags and stripped state with supporting header/import facts. Missing signs may be unknown, especially for static/stripped images. Signature presence does not establish validity; use inspect_signature for Mach-O hardened runtime. No target execution or exploitability claim. Malformed headers/budgets may fail; limited symbol/…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF, PE, or Mach-O image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |

#### `inspect_binary_layout`

Inspect static ELF section/segment, symbol, relocation, linkage and mitigation facts with artifact SHA-256 Evidence, without launching the image. Linux x64 requires caller-supplied pwntools 4.15.0/pyelftools 0.33/Unicorn 2.1.2; supports ELF64 x86-64/little-endian AArch64 and ELF32 i386/little-endian ARM/little- or big-endian MIPS. Unicorn may emulate PLT instructions for derived maps. Runtime addresses/paths and complete relocation/GOT/PLT discovery remain unknown; RELR per-word locations/addend…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF binary or relocatable object |
| `pwntools_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for each owned pwntools command in this call. Omitted means 30000, range 1..2147483647; applies on the next call. Independent CPU, output, diagnostic, file and address-space allowances are selected in producer_limits. input_bytes overrides REA_PWNTOOLS_MAX_INPUT_BYTES; otherwise that launch default applies. |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_byte_entropy`

Inspect Shannon byte entropy for one explicit local file offline, without execution, extraction or external tools. Returns file-wide SHA-256 and entropy, fixed-block entropy for an optional offset/length window, and adjacent high (>=7.2) and low (<=1.0) runs with exact file offsets. Block size is a power of two from 256 to 65536 (default 4096). Complete Evidence has one row per selected block; omitted detail returns it only within the agent result budget and otherwise the retained summary: file …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local file |
| `block_size` | integer | no | range: 256..65536 | `0` | Power-of-two block size from 256 to 65536 bytes |
| `offset` | integer | no | range: 0..∞ | `0` | Window start as a decimal file byte offset |
| `length` | integer | no | range: 0..∞ | `0` | Window length in bytes; omit to extend through EOF |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_devicetree`

Inspect an explicit local flattened devicetree blob (FDT v16/v17) without execution or external tools. Returns validated header, memory reservations, full node/property tree with bounded raw hex, derived standard strings, cells and parent-sized reg tuples, aliases and selected single-cell phandle references with unresolved targets. Binding-specific arrays, overlays and runtime hardware remain unknown. Malformed structure or exhausted named budgets fails without partial success. Complete detail r…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local flattened devicetree image |
| `max_file_bytes` | integer | no | range: 40..16777216 | `0` | Maximum FDT file size in bytes |
| `max_nodes` | integer | no | range: 1..65536 | `0` | Maximum number of device-tree nodes |
| `max_properties` | integer | no | range: 1..262144 | `0` | Maximum number of device-tree properties |
| `max_depth` | integer | no | range: 1..256 | `0` | Maximum device-tree nesting depth |
| `max_decoded_bytes` | integer | no | range: 1024..268435456 | `0` | Maximum estimated bytes of the decoded report, charged before allocation |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_dwarf_units`

Inspect DWARF 2 through 5 compile-unit headers and the unit DIE in one explicit local ELF, Mach-O, or PE image without executing the image or opening a disassembler. Reads .debug_info, .debug_abbrev, .debug_str, .debug_line_str, and .debug_str_offsets, including compressed ELF sections. Returns name, comp_dir, producer, language, and dwo_name with file offsets, paged by offset and limit. A unit that cannot be framed, or a declared .debug_info that was not read, gives partial coverage. Absent .de…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF, Mach-O, or PE image, or a DWARF file inside a .dSYM bundle |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_decompressed_bytes` | integer | no | range: 1..1073741824 | `0` | Maximum DWARF section decompression budget in bytes for one image, charging the larger of declared uncompressed size and compressed payload bytes per section including failed attempts (default 256 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `offset` | integer | no | range: 0..100000 | `0` | Index of the first compile unit to return |
| `limit` | integer | no | range: 1..256 | `0` | Maximum compile units to return |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |

#### `inspect_elf_debug_link`

Inspect one explicit local ELF32/ELF64 image for separate debug-file linkage without executing it or opening a disassembler. Returns .gnu_debuglink file name and CRC32, .gnu_debugaltlink file name and build-id, the GNU build-id, conventional lookup path strings, and .gnu_debugdata presence, file offset, and size. An optional candidate_path verifies that one caller-selected file by debuglink CRC32 and build-id equality. The verdict is matches, does_not_match, or cannot_verify. Lookup paths are no…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64 image |
| `candidate_path` | string | no | pattern: ^[^\x00]*$ | `""` | One caller-selected debug file to verify |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..256 | `0` | Maximum note entries to examine while reading GNU build-ids; an image exceeding the budget fails without partial success, and a candidate exceeding it leaves its build-id check unavailable |

#### `inspect_elf_dependencies`

Inspect one explicit local ELF32/ELF64 ET_EXEC or ET_DYN image's load-time dynamic dependencies without executing it, invoking the dynamic loader, or opening a disassembler. Returns ordered DT_NEEDED libraries (duplicates preserved), DT_SONAME, DT_RPATH and DT_RUNPATH as written including $ORIGIN/$LIB/$PLATFORM tokens, decoded DT_FLAGS and DT_FLAGS_1, PT_INTERP, GNU version requirements and definitions, derived per-namespace version maxima, and undefined .dynsym imports joined to library@version…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64 ET_EXEC or ET_DYN image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_needed` | integer | no | range: 1..65536 | `0` | Maximum DT_NEEDED entries to examine; exceeding the budget fails without partial success |
| `max_versions` | integer | no | range: 1..65536 | `0` | Maximum GNU version requirement and definition records to examine; exceeding the budget fails without partial success |
| `max_imports` | integer | no | range: 1..262144 | `0` | Maximum undefined dynamic symbols to examine as imports; exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_elf_notes`

Inspect one explicit local ELF32/ELF64 image's PT_NOTE program headers and SHT_NOTE sections without executing it or opening a disassembler. Returns note-table file ranges, owners, types, descriptor SHA-256 and hex previews, plus GNU build-id, ABI-tag and gold-version fields, Linux CORE process, mapping, signal, and auxv notes, Android .note.android.ident API-level and NDK version/build fields, and unverified FDO packaging and dlopen declarations when those descriptors match. A missing table is …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64 image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..256 | `0` | Maximum note entries to examine across every table; exceeding the budget fails without partial success |

#### `inspect_elf_unwind_ranges`

Inspect ELF32/64 .eh_frame and .eh_frame_hdr for paged FDE function ranges, associated CIE facts, LSDA/personality pointers, symbol matches and search-table agreement. No execution or disassembler. Missing unwind declarations do not prove no functions; truncated records remain incomplete. .debug_frame is detected but not decoded, CFA instructions are not evaluated, and indirect EH pointers are not dereferenced. Malformed headers or exhausted CIE/FDE budgets fail without partial success.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64 image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_ranges` | integer | no | range: 1..65536 | `0` | Maximum CIE records and, separately, maximum FDEs to decode; exceeding either budget fails without partial success |
| `offset` | integer | no | range: 0..4294967295 | `0` | Zero-based index of the first FDE range to return |
| `limit` | integer | no | range: 1..4096 | `0` | Maximum FDE ranges to return in this page |

#### `inspect_esp_nvs`

Decode an ESP-IDF v1/v2 Non-Volatile Storage (NVS) flash partition or a 4096-byte aligned slice of a raw ESP flash dump without executing code or decrypting keys. Verifies page-header, item-header, and variable-payload IEEE CRC32 checksums (seeded with 0xFFFFFFFF), reconstructs namespace tables, primitive integers (u8..u64, i8..i64), UTF-8 strings (sz), v1 single-page blobs, and v2 multi-chunk BLOB_IDX/BLOB_DATA records, recovers slot-by-slot past damaged item headers, and flags corrupt or XTS-A…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local NVS partition image or ESP flash dump |
| `partition_offset` | integer | no | range: 0..67108864 | `0` | 4096-byte aligned NVS start offset inside path |
| `partition_bytes` | integer | no | range: 4096..67108864 | `0` | Optional 4096-byte multiple NVS slice length |
| `max_file_bytes` | integer | no | range: 4096..67108864 | `0` | Maximum input file size in bytes |
| `max_decoded_bytes` | integer | no | range: 1024..134217728 | `0` | Maximum estimated decoded NVS representation size in bytes |
| `max_entries` | integer | no | range: 1..2147483647 | `0` | Optional inline cap on decoded NVS entries; complete entries remain in --evidence_output |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_firmware_vector_table`

Decode an ARM M-profile (armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main) interrupt vector table or RISC-V mtvec trap table from a local firmware binary at an explicit base_address and optional vector_table_offset without opening a session or executing code. Reports InitialSP, profile-specific architectural system exceptions (Reset, NMI, HardFault, SVCall, PendSV, SysTick; MemManage/BusFault/UsageFault/DebugMonitor on ARMv7-M and ARMv8-M Mainline; SecureFault on ARMv8-M Ma…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local firmware binary or flash dump |
| `architecture` | string | yes | enum: armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main, riscv | `"armv6-m"` | Target profile: an ARM M-profile variant (armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main) or riscv |
| `base_address` | string | yes | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | 32-bit load base address for file offset 0 |
| `vector_table_offset` | integer | no | range: 0..67108864 | `0` | 4-byte aligned byte offset of the vector table |
| `max_entries` | integer | no | range: 1..1024 | `0` | Maximum 32-bit slots to decode |
| `svd_xml` | string | no | — | `""` | Optional CMSIS-SVD XML text for external IRQ names |
| `max_svd_xml_nodes` | integer | no | range: 1..1000000 | `0` | Maximum XML nodes admitted when parsing svd_xml |
| `max_svd_expanded_chars` | integer | no | range: 64..8388608 | `0` | Maximum cumulative CMSIS-SVD interrupt metadata characters |
| `max_file_bytes` | integer | no | range: 4..67108864 | `0` | Maximum input file size in bytes |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_kernel_build_config`

Inspect a local Linux kernel image (vmlinux, raw arm64 Image, x86 bzImage/zImage or configs.ko) for the version/builder/compiler banner and embedded CONFIG_IKCONFIG. Returns config digest/count and paged, optionally exact-name-filtered CONFIG_* values. Only validated marker-framed gzip config is accepted; a literal marker is insufficient. Supported gzip bzImage payloads are searched; other compressed payloads require external decompression. Truncation is incomplete, not absence; budget exhaustio…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local vmlinux ELF, raw Image, x86 bzImage/zImage, or configs.ko |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum CONFIG_* options to examine; exceeding the budget fails without partial success |
| `max_config_bytes` | integer | no | range: 64..33554432 | `0` | Maximum inflated bytes of one IKCFG gzip member (default 4 MiB) |
| `max_payload_bytes` | integer | no | range: 64..536870912 | `0` | Maximum inflated bytes of a bzImage gzip payload (default 128 MiB) |
| `offset` | integer | no | range: 0..65536 | `0` | Number of matching CONFIG_* options to skip |
| `limit` | integer | no | range: 1..4096 | `0` | Maximum CONFIG_* options to return in this page |
| `name` | string | no | pattern: ^CONFIG_[0-9A-Z_a-z]+$ | `""` | Exact CONFIG_* name to return. Omitted returns every option in the page |

#### `inspect_kernel_module`

Inspect an uncompressed local ELF32/64 ET_REL Linux kernel module for ordered .modinfo entries, symbol CRCs, module/export/init/exit section facts and appended signature ranges/digests. No execution, struct module decoding or certificate validation. Missing known sections describe this image only. gzip/xz/zstd require external decompression; extract_artifact does not decode those module containers. Malformed headers or exhausted entry budgets fail without partial success. Portable on supported N…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64 kernel module or compressed .ko container |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum .modinfo and __versions entries plus file-backed __ksymtab* sections to examine; exceeding the budget fails without partial success |
| `max_modinfo_key_bytes` | integer | no | range: 1..536870912 | `0` | Maximum bytes retained per .modinfo key (default 256). Larger keys stay valid when their syntax is valid, with key null and omitted_fields naming key. Raise on the next call to retain them; no restart. Does not raise input, entry or raw-hex budgets. |
| `max_modinfo_value_bytes` | integer | no | range: 1..536870912 | `0` | Maximum bytes retained per .modinfo value (default 4096). Larger values stay valid when their syntax is valid, with value null and omitted_fields naming value. Raise on the next call to retain them; no restart. Does not raise input, entry or raw-hex budgets. |

#### `inspect_macho`

Inspect Mach-O slices, load commands, linkage, build metadata, segments/sections and permissions without launching Hopper. Returns command provenance and explicit coverage; segment and section file offsets are slice-relative, so add selected_architecture.container_file_offset for an input-file offset. detail summary retains complete Evidence for inspect_analysis_view kind macho rather than delivering large symbol lists inline. native_command_timeout_ms bounds each Xcode command, independently of…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted or complete returns the complete inspection Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for macho pages. |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_macho_function_starts`

Decode LC_FUNCTION_STARTS and LC_DATA_IN_CODE for one thin Mach-O or one selected universal slice: paged function-start VM addresses and data-in-code entries (offset, length, kind, owning start). Counts cover every entry. Duplicate commands, tables outside __LINKEDIT, truncated ULEB128, non-monotonic or out-of-text addresses, and data-in-code entries that leave their section are limitations. A missing command is observed absence. No execution or disassembler. A universal file requires architectu…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local thin Mach-O or universal Mach-O image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, load commands and the LINKEDIT ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_entries` | integer | no | range: 1..16777216 | `0` | Maximum function starts plus data-in-code entries to decode (default 2097152); a larger pair of tables fails without partial success |
| `kind` | string | no | enum: all, starts, data | `"all"` | Return both tables, only function starts, or only data-in-code entries; counts always cover every entry |
| `offset` | integer | no | range: 0..4294967295 | `0` | Zero-based index into each selected table |
| `limit` | integer | no | range: 0..4096 | `0` | Maximum entries to return from each selected table; 0 returns counts only |

#### `inspect_native_exports`

Inspect PE/ELF exports without execution or an analysis engine; use inspect_macho for Mach-O. Returns named/ordinal/forwarded PE exports (ordinal, RVA, address) or defined ELF dynamic symbols with binding/type/version, preserving aliases, hidden versions and raw-name qualifications. Without SHT_DYNSYM, ELF uses PT_DYNAMIC with DT_HASH or DT_GNU_HASH; an indeterminate symbol count is unsupported. Readable fallback version indices and hidden flags are retained; unresolved version names or unreadab…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE or ELF image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_entries` | integer | no | range: 1..4194304 | `0` | Maximum export rows, and declared dynamic symbols, to decode (default 262144); exceeding it fails without partial success |
| `max_text_bytes` | integer | no | range: 1..268435456 | `0` | Maximum export name and version text retained across rows (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, tables and the ranges they reference (default 256 MiB). The file may be larger; its one hashing pass is not counted |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_native_initializers`

List declared initializer/finalizer functions in a local ELF32/64 or selected Mach-O slice without execution. Returns paged slots and resolved target addresses/file offsets, sections, exact symbols and resolution basis from dynamic tags, constructor sections, relocations and fixups. Unestablished slots remain unresolved, never treated as stored zero targets. Missing declarations do not prove no code runs before main.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local ELF32/ELF64, thin Mach-O or universal Mach-O image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |
| `offset` | integer | no | range: 0..65536 | `0` | Zero-based index of the first returned entry |
| `limit` | integer | no | range: 1..4096 | `0` | Maximum entries to return (default 64, max 4096) |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |

#### `inspect_pe_certificates`

Inspect a local PE32/PE32+ certificate directory without executing it or verifying signatures. Returns WIN_CERTIFICATE ranges/types/digests and structurally decoded PKCS#7 signer, algorithm and X.509 identity fields when present. Missing directory does not establish globally unsigned status. Authenticode digest coverage, trust chains and timestamp validity remain unobserved. Malformed/truncated structures and unsupported PKCS#7 signed-data shapes fail without partial success. No Windows SDK or d…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_entries` | integer | no | range: 1..64 | `0` | Maximum WIN_CERTIFICATE entries to examine; exceeding the budget fails without partial success |

#### `inspect_pe_imports`

Inspect local PE32/PE32+ standard and delay-load imports without execution. Returns DLL/named/ordinal imports, ILT/IAT RVAs, descriptors and a pefile-compatible standard-table import hash only when its row sequence is complete and comparable. Missing declarations do not establish no API use; loaded IAT, bound snapshots and forward resolution remain unknown. Unreadable names/thunks or missing tables yield partial coverage; malformed headers or exhausted budgets fail. No Windows SDK or disassemble…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_dlls` | integer | no | range: 1..4096 | `0` | Maximum import and delay-load descriptors to examine; exceeding the budget fails without partial success |
| `max_functions` | integer | no | range: 1..262144 | `0` | Maximum imported functions to examine across every table; exceeding the budget fails without partial success |
| `max_text_bytes` | integer | no | range: 1..268435456 | `0` | Maximum decoded DLL and function name text retained in one report (default 16 MiB) |

#### `inspect_pe_load_config`

Inspect PE32/PE32+ TLS callbacks and sized load configuration without executing the image. Returns callback VA/RVA/file offsets and sections, security cookie, SafeSEH (PE32), CFG flags and table pointers/counts, EH continuation and XFG fields. Flag-derived mitigation claims are labeled inferred. Absent directories are null; malformed structures and exhausted budgets fail without partial success. Reads a stable local regular file without a disassembler.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_callbacks` | integer | no | range: 1..4096 | `0` | Maximum non-null TLS callbacks to examine; exceeding the budget fails without partial success |

#### `inspect_pe_overlay`

Report the overlay appended after a PE32/PE32+ image without executing it. Image end is the maximum of SizeOfHeaders and every contributing section's declared PointerToRawData plus SizeOfRawData; each section also records its loader-rounded pointer, which does not shorten that end. Zero-size and uninitialized sections are listed and do not extend that end. present is false when no bytes follow the image. A security directory that passes extent checks and lies inside the overlay is split into cer…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum stable artifact bytes to read (default 64 MiB) |

#### `inspect_pe_resources`

Inspect a local PE32/PE32+ resource tree without execution: type/name/language identities, empty branches, UTF-16 names, payload RVA/file ranges/digests and static group-icon candidates. Language fallback, image decoding and actual UI loading remain unknown. Malformed/ambiguous mappings, non-identical overlaps or exhausted budgets fail without partial success. No Windows SDK or disassembler required.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_metadata_bytes` | integer | no | range: 1024..268435456 | `0` | Maximum bytes of the complete resource result retained before refusal (default 8 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | Maximum resource directory entries to examine; exceeding the budget fails without partial success |

#### `inspect_pe_unwind_ranges`

Inspect the x64 PE exception directory (.pdata RUNTIME_FUNCTION entries): paged function begin/end/unwind RVAs, whether each entry starts a function or is a chained fragment of another, and each chain's parent and primary entry. Counts cover every entry; malformed, unsorted, overlapping or unreadable entries are flagged. Leaf functions have no entry, so a missing entry does not prove no function starts there. No execution or disassembler; other machines report unsupported_machine.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_entries` | integer | no | range: 1..16777216 | `0` | Maximum exception-directory entries to decode (default 2097152); a larger directory fails without partial success |
| `kind` | string | no | enum: all, primary, chained, issues | `"all"` | Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `offset` | integer | no | range: 0..4294967295 | `0` | Zero-based index into the selected entries |
| `limit` | integer | no | range: 0..4096 | `0` | Maximum entries to return in this page; 0 returns counts only |

#### `inspect_plist`

Parse Info.plist from an open binary or bundle-resource session, or select path within that session. Use open_binary or open_bundle_resources first. Returns normalized JSON from a private temporary copy of the selected plist. native_command_timeout_ms bounds each file/plutil command independently of input, decode and nesting limits. XML requires plutil validation and may be refused at a shallower depth.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | App, Mach-O or plist path |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_recorded_crash`

Inspect a saved Linux ELF64 little-endian amd64/AArch64 core without launching its target or attaching to a live PID. Returns recorded segments, raw notes/ranges, thread registers and SIGINFO as digest-bound Evidence. Historical PIDs do not establish current identity; note coverage and signal/thread joins remain unknown. Optional caller-configured GDB/pwndbg adds core-only mapping candidates from the same snapshot; zero flags mean unknown permissions. Linux x64 requires the documented pwntools p…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Linux ELF64 amd64 or AArch64 little-endian core |
| `include_debugger_context` | boolean | no | — | `false` |  |
| `pwntools_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for each owned pwntools command in this call. Omitted means 30000, range 1..2147483647; applies on the next call. Independent CPU, output, diagnostic, file and address-space allowances are selected in producer_limits. input_bytes overrides REA_PWNTOOLS_MAX_INPUT_BYTES; otherwise that launch default applies. |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` |  |

#### `inspect_signature`

Inspect the selected Mach-O slice's signing identity, hashes, authorities, requirement, entitlements and hardened-runtime state from a digest-verified snapshot. Other slices are checked for unsigned state with separate metadata coverage. Returns command provenance; native_command_timeout_ms bounds each codesign command independently of output admission.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_windows_shortcut`

Inspect a local Windows Shell Link (.lnk) without resolving or executing its target, COM, or network access. Returns header/time/display facts, target-ID/link-info paths, arguments, working directory/icon and ExtraData observations, with raw hashes for unknown structures. Tracker and behavioral observations are derived. Malformed structures, odd Unicode lengths or exhausted budgets return typed failures or explicitly partial coverage with the failing offset. No Windows SDK required.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local Windows Shell Link (.lnk) file |
| `max_file_bytes` | integer | no | range: 76..16777216 | `0` | Maximum stable artifact bytes to read (default 1 MiB) |
| `max_id_list_items` | integer | no | range: 1..4096 | `0` | Maximum LinkTargetIDList items to examine; exceeding the budget fails without partial success |
| `max_extra_data_blocks` | integer | no | range: 1..1024 | `0` | Maximum ExtraData blocks to examine; exceeding the budget fails without partial success |
| `max_string_bytes` | integer | no | range: 1..1048576 | `0` | Maximum retained string payload bytes across StringData, LinkInfo, and ExtraData (default 64 KiB) |

#### `inspect_with_objdump`

Inspect a local artifact with caller-selected objdump and GNU-style arguments; the executable implementation/version is unverified. operation disassemble optionally scopes to symbol; omission selects all code sections. operation architectures needs no path and captures -i output without establishing artifact support. Returns authoritative stdout/stderr and artifact SHA-256, with lossy UTF-8 and truncation explicit; there is no stable normalized disassembly format. DWARF debug links are off unles…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | Path to the local artifact to inspect. |
| `operation` | string | yes | enum: file_headers, section_headers, symbols, relocations, dwarf, disassemble_all, disassemble, architectures | `"file_headers"` | GNU-style objdump operation to run. |
| `follow_debug_links` | boolean | no | — | `false` | Follow local DWARF debug links. External debug-file identity is not bound to Evidence. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds. Target preflight shares one budget across stat and digest, and the one-shot command receives that budget again (default 120000 each). Omitted means 120000. Applies on the next call. Output admission is separately controlled by max_output_bytes; does not raise Ghidra or Hopper startup deadlines or debugger session deadlines. |
| `max_output_bytes` | integer | no | range: 1..44651859 | `0` | Combined stdout/stderr byte budget before decoding (default 16777216, range 1..44651859). Applies on the next call without restarting REA. The maximum reserves JSON-escaping space for both Evidence mirrors under Node's single-string ceiling. Reaching it stops collection and requests provider termination; completion remains unknown. Confirm effects and cleanup before repeating a command. Does not r… |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: the original Evidence when it fits the agent result budget, otherwise the retained summary. complete returns the original Evidence; summary retains that complete parent and returns command output once with completion and source context. |
| `symbol` | string | no | pattern: ^[^\x00]*$ | `""` | Native symbol to select with the disassemble operation; the selected executable controls matching and boundaries. |

#### `list_architectures`

List thin/universal Mach-O slices with file offsets, sizes, alignment, coverage and native-tool provenance. native_command_timeout_ms bounds lipo, independently of output admission.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `list_cutter_sessions`

Find live REA bridge sessions in Cutter and return document identity and bridge-directory security status. Examines at most 256 descriptors with up to eight concurrent probes; excess capacity returns bridge_directory_capacity_exceeded, not an empty session list. The fixed discovery budget is separate from REA_BRIDGE_MAX_REQUEST_BYTES and cannot be raised at runtime.

_This tool takes no parameters; pass `{}`._

#### `observe_native_calls`

Launch the active Mach-O under LLDB and record selected function/Objective-C method entries; the owned process is killed at max_events or duration_ms. Target execution uses the caller's permissions and may write files, show UI or use network. Hits auto-continue; REA evaluates no expressions and attaches to no other process. Returns addresses, thread/module/symbol, raw argument registers, selector/receiver facts, optional frames, stdout/stderr and limitations. Hardened-runtime targets need get-ta…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `capture_limits` | object | no | — | `{"trace_bytes":0,"trace_frames":0,"breakpoint_location_bytes":0,"other_stops":0,"selector_bytes":0}` |  |
| `capture_limits.trace_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `capture_limits.trace_frames` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.breakpoint_location_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `capture_limits.other_stops` | integer | no | range: 1..∞ | `0` |  |
| `capture_limits.selector_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `capture_limits.output_bytes` | integer | no | range: 1..536870888 | `0` |  |
| `breakpoints` | array | yes | — | `[]` |  |
| `arguments` | array | no | — | `[]` |  |
| `environment` | object | no | — | `{}` |  |
| `working_directory` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `duration_ms` | integer | no | range: 100..600000 | `0` | Instrumentation duration in milliseconds |
| `max_events` | integer | no | range: 1..100000 | `0` |  |
| `argument_registers` | integer | no | range: 0..8 | `0` |  |
| `backtrace_frames` | integer | no | range: 0..64 | `0` |  |

#### `observe_native_ui`

Observe one already-running native app window by PID/window ID, bound to the active Mach-O target. Returns a bounded accessibility tree and window screenshot; screenshot or accessibility must be enabled. Permission denial does not broaden capture or launch the target. native_ui_deadline_ms sets this call's deadline independently of output and wait-step limits. Use capture_native_ui_scenario to interact.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `pid` | integer | yes | range: 1..∞ | `0` | Existing application PID |
| `window_id` | integer | yes | range: 1..∞ | `0` | Exact selected application window ID |
| `screenshot` | boolean | no | — | `false` | Capture the selected window; screenshot or accessibility must be enabled. |
| `accessibility` | boolean | no | — | `false` | Read the selected window accessibility tree; screenshot or accessibility must be enabled. |
| `max_nodes` | integer | no | range: 1..∞ | `0` | Maximum accessibility nodes per capture |
| `native_ui_deadline_ms` | integer | no | range: 1..2147483647 | `0` | Deadline in milliseconds for this UI observation or scenario, including helper preparation and captures. Omitted means 180000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte scenario output allowance or the 180000 ms cap on one wait step. A partial observation may already be retained when this deadline expires. |

#### `rizin_debug_command`

Run one unrestricted command in a persistent Rizin debugger; it can access target state, plugins, shell, files and network. Returns raw/interleaved session output as Evidence. Output/frame limits stop the owned debugger and retain partial output with output_truncated and unknown completion. Prequeued unsolicited frames refuse the call because correlation is ambiguous. This shared-server operation retires binary analysis: close Ghidra explicitly first, then reopen the binary after effects settle.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |
| `command` | string | yes | — | `""` | One unrestricted Rizin command to run in Cutter. |

#### `rizin_debug_session_status`

Return observed lifecycle state and bounded recent NUL-framed output and process diagnostics for one Rizin debugger session; closed_reason says why a closed session stopped, truncation fields report discarded data, and output_invalid_utf8 reports whether invalid UTF-8 has been observed in session frame bytes; recent output may contain replacement characters.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` |  |

#### `start_gdb_session`

Start a persistent caller-supplied GDB session and return its session ID. Linux only; detaching a live inferior during close requires a verified durable output TTY. Startup suppresses init files and auto-loading, preferring MI3. Optional executable hashes and loads an initial file without running it; command Evidence names this initial selection, and later console loads do not rebind it. Omission leaves the session target unknown. Optional inferior_tty selects a verified terminal for later infer…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `executable` | string | no | pattern: ^[^\x00]*$ | `""` | Initial local file to hash and load without running it; command Evidence retains this initial selection. |
| `inferior_tty` | string | no | pattern: ^[^\x00]*$ | `""` | Caller-selected durable TTY for output from a live GDB inferior. |

#### `start_rizin_debug_session`

Start a persistent Rizin debugger for one selected target/backend. Linux and a caller-selected TTY for inferior stdin/stdout/stderr are required; the target may use that terminal after detach. Startup suppresses user settings/scripts while retaining plugins. Detach requires verified output sinks, no target access to the debugger command stream, and dbg.exitkills=false. Capabilities depend on the installed backend. This shared-server operation retires binary analysis: close Ghidra explicitly firs…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `inferior_tty` | string | yes | pattern: ^[^\x00]*$ | `""` | Caller-selected durable TTY for output from a live GDB inferior. |
| `backend` | string | no | — | `""` | Optional Rizin IO debugger backend name. |

### Family: pcap

#### `inspect_pcap_capture`

Summarize a saved pcap/pcapng snapshot: exact packet count, SHA-256, IP endpoints, DNS questions/addresses, TLS SNI, protocols and HTTP URIs. Use inspect_packet_capture for caller-selected TShark fields or display filters. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind pcap. Unknown DNS attribution and excluded credentials stay explicit. Requires caller-supplied capinfos/tshark and Linux prl…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local pcap or pcapng capture file to inspect |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0}` | JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` |  |
| `producer_limits.output_bytes` | integer | no | range: 1..134217728 | `0` |  |
| `detail` | string | no | enum: complete, summary | `"complete"` | Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_pcap_client`

Inspect the caller-selected tshark and capinfos binaries: selected commands, selection sources, and versions. Both tools must be usable. Reads no capture file. REA never installs the Wireshark suite; select binaries with REA_TSHARK_COMMAND and REA_CAPINFOS_COMMAND (absolute) or from PATH.

_This tool takes no parameters; pass `{}`._

### Family: session

#### `binary_session`

Inspect current target, provider capabilities, analysis and server identity without starting analysis. Default summary reports Ghidra checkpoint/ephemeral mode in capabilities[].shared_limitations; detail complete adds diagnostics, candidate capabilities and tool flags. Set refresh_candidates true to recheck provider readiness without changing the active engine. analysis_provider_candidates_observed distinguishes fresh observations from selection-time facts. open_binary with provider_id can repl…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `detail` | string | no | enum: summary, complete | `"summary"` | Start with summary (default): it keeps open state, the binding, current-route capabilities (including selected Ghidra checkpoint mode), each provider candidate's selection source, availability and target-support status, code and reason with its rejection codes, and every tool's availability, reason and remediation; omitted_fields lists what it leaves out. Request complete only when you need unavai… |
| `refresh_candidates` | boolean | no | — | `false` |  |
| `expected_package_version` | string | no | — | `""` |  |
| `expected_catalog_digest` | string | no | pattern: ^[0-9a-f]{64}$ | `""` |  |
| `expected_server_path` | string | no | pattern: ^[^\x00]*$ | `""` |  |

#### `build_call_path`

Build the shortest direct-callee paths from complete analyze_function Evidence supplied inline or by exact retained-evidence references. References reuse the complete parent of an analyze_function summary without resending dossiers. Uses exact canonical addresses. max_paths (default 64) is a caller-selected count preference, recorded in Evidence only when the caller selects it; the first shortest path is always returned, and a 2 MiB serialized paths-field budget bounds the paths after it. total_…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `functions` | array | yes | — | `[]` |  |
| `start` | object | yes | — | `{"address":""}` | Inclusive start address; use an overlay address space to search it |
| `start.address` | string | yes | pattern: ^(?:(?:[\-.0-9A-Z_a-z~]\|%[0-9A-Fa-f]{2})+:)?0[Xx][0-9A-Fa-f]+$ | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `goal` | object | yes | — | `{"address":""}` |  |
| `goal.address` | string | yes | pattern: ^(?:(?:[\-.0-9A-Z_a-z~]\|%[0-9A-Fa-f]{2})+:)?0[Xx][0-9A-Fa-f]+$ | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `max_paths` | integer | no | range: 1..∞ | `0` |  |

#### `capture_process_scenario`

Run a caller-selected command under a PTY and return process capture Evidence and unknowns. It runs with the user's permissions, can change files or use network, and is not a sandbox. dry_run validates and returns a rea.process-scenario-plan without launching. Command names use inherited PATH; cwd defaults to the caller's and environment overrides augment inheritance. Filesystem observation is opt-in through filesystem_observation_paths. Terminal size must satisfy columns × (rows + scrollback) <…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `executable` | string | yes | pattern: ^[^\x00]*$ | `""` | Initial local file to hash and load without running it; command Evidence retains this initial selection. |
| `arguments` | array | no | — | `[]` |  |
| `dry_run` | boolean | no | — | `false` | Run every stage and report, but write nothing |
| `working_directory` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `environment` | object | no | — | `{}` |  |
| `filesystem_observation_paths` | array | no | — | `[]` |  |
| `terminal` | object | no | — | `{"columns":0,"rows":0,"scrollback":0}` |  |
| `terminal.columns` | integer | no | range: 2..65535 | `0` |  |
| `terminal.rows` | integer | no | range: 1..65535 | `0` |  |
| `terminal.scrollback` | integer | no | range: 0..∞ | `0` |  |
| `events` | array | no | — | `[]` |  |
| `timeout_ms` | integer | no | range: 1..∞ | `0` | Deadline in milliseconds for the owned EVMole worker command (default 30000), not carrier acquisition or final reply reads. An integer from 1 to 2147483647 applies on the next call. Does not raise the separately selected producer_limits or the 256 MiB worker heap. |
| `idle_timeout_ms` | integer | no | range: 1..∞ | `0` |  |
| `settle_ms` | integer | no | range: 0..∞ | `0` |  |
| `finalization_ms` | integer | no | range: 0..∞ | `0` |  |
| `limits` | object | no | — | `{"output_bytes":0,"files":0,"file_bytes":0,"processes":0,"filesystem_depth":0}` |  |
| `limits.output_bytes` | integer | no | range: 1..∞ | `0` |  |
| `limits.files` | integer | no | range: 1..∞ | `0` |  |
| `limits.file_bytes` | integer | no | range: 1..∞ | `0` |  |
| `limits.processes` | integer | no | range: 1..∞ | `0` |  |
| `limits.filesystem_depth` | integer | no | range: 0..∞ | `0` |  |
| `normalization` | object | no | — | `{"paths":false,"pids":false,"ports":false,"time_bucket_ms":0,"patterns":[]}` |  |
| `normalization.paths` | boolean | no | — | `false` |  |
| `normalization.pids` | boolean | no | — | `false` |  |
| `normalization.ports` | boolean | no | — | `false` |  |
| `normalization.time_bucket_ms` | integer | no | range: 1..∞ | `0` |  |
| `normalization.patterns` | array | no | — | `[]` |  |

#### `close_binary`

Release the active engine and owned resources while retaining investigation Evidence and complete Unknown history in memory. Drains earlier requests and queues later ones. If cleanup fails, keep this connection and retry close_binary without snapshot_path after the reported condition settles. Optional snapshot_path saves a target-bound snapshot first; resource-only sessions have no snapshot binding, existing files require overwrite, and failed saves keep the engine open. Metadata edits prevent i…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `snapshot_path` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `overwrite` | boolean | no | — | `false` | Allow replacing an existing device file; refused by default |

#### `compare_artifacts`

Compare complete artifact inventories by occurrence path, content identity, metadata and graph relations; root . identifies the outer container separately. Accepts complete inline Evidence, {kind:"retained-evidence",evidence_id} for inspect_artifact/nested inventory/retained summary, {kind:"evidence-file",path:"/absolute/bundle.json"} with optional evidence_id, or {kind:"path",path:"/absolute/dir"} to inventory a file or directory in place. Summaries resolve to their complete parent in that sess…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{}` | Left-hand input used for comparison or differential execution. |
| `right` | object | yes | — | `{}` | Right-hand input used for comparison or differential execution. |

#### `compare_bundles`

Compare two canonical Evidence bundles by exact record membership, explicit one-to-one observation pairs, and complete residual-unknown revision histories. Supply absolute local filesystem paths; relative paths are rejected. Missing bundle members describe omission only, never behavioral equivalence; output is digest-anchored and returns every change inline.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left_bundle_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `right_bundle_path` | string | yes | pattern: ^[^\x00]*$ | `""` |  |
| `record_pairs` | array | no | — | `[]` | Inline JSON array or local JSON file of left_evidence_id/right_evidence_id pairs |

#### `compare_functions`

Compare two explicit analyze_function Evidence records or exact retained session references across identity, exact provider text, calls, references, strings, and address-normalized CFG topology. The same authenticated Evidence record or compatible same-artifact entry coordinates establish correspondence independently of symbol origin; metadata and text changes remain separate. Missing or provider-incompatible facets remain truncated or unknown; every conclusion cites both Evidence sets. Declared…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |

#### `compare_process_captures`

Compare compatible process captures, inline or by {kind:"retained-evidence",evidence_id}, across terminal, interaction, lifecycle, process, filesystem, command-shim, HTTP and WebSocket observations. Optional trace_spec checks explicit partial-order or finite-trace assertions, including selected timing. Observer timing alone does not establish changed behavior; timestamps or sorting never establish concurrency. Missing, journal-free or truncated observations never establish equivalence. Declared …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{}` | Left-hand input used for comparison or differential execution. |
| `right` | object | yes | — | `{}` | Right-hand input used for comparison or differential execution. |
| `trace_spec` | object | no | — | `{}` |  |
| `max_capture_age_ms` | integer | no | — | `0` | Maximum permitted capture age ms for this operation. |

#### `correlate_static_and_runtime`

Evaluate every explicit caller-declared hypothesis between static and runtime comparison Evidence supplied inline or by exact retained-evidence references. Similar names or paths are never auto-matched, consistent cochange never proves causality, and unknown or truncated inputs remain unresolved. Returns all correlations and their complete Evidence closure inline. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use t…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `static_comparisons` | array | yes | — | `[]` |  |
| `runtime_comparisons` | array | yes | — | `[]` |  |
| `mappings` | array | yes | — | `[]` |  |

#### `export_evidence_bundle`

Atomically write the session's deterministic Evidence bundle to the requested local path. Existing files require overwrite: true; records and manifests use canonical byte-stable ordering.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `overwrite` | boolean | no | — | `false` | Allow replacing an existing device file; refused by default |

#### `find_changed_behavior`

Aggregate validated process, artifact, and function comparison Evidence, supplied inline or by exact retained-evidence references from this session. Original records and their complete source closure remain authenticated; summaries do not substitute for comparisons. Runtime observations remain distinct from static behavior candidates; missing or incomplete comparisons produce unresolved findings, never causal claims. Returns every finding inline. Declared Evidence fields accept complete records …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `comparisons` | array | yes | — | `[]` |  |

#### `get_evidence_bundle`

Read retained Evidence and tracked questions without rerunning providers; detail links with linked_evidence_id finds direct referrers, even if the cited ID is missing here. Default complete returns an importable canonical bundle. detail summary lists record metadata; offset or limit pages matches in canonical Evidence ID order with page.next_offset, while omitting both returns every match. Summary matching-record and link counts cover all filtered records. detail records pages complete records w…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary, records, links | `"complete"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `filters` | object | no | — | `{"evidence_id":"","operation":"","target_sha256":"","analysis_profile_digest":"","procedure_address":""}` |  |
| `filters.evidence_id` | string | no | pattern: ^ev_[0-9a-f]{64}$ | `""` |  |
| `filters.operation` | string | no | — | `""` | GNU-style objdump operation to run. |
| `filters.target_sha256` | string | no | pattern: ^[0-9a-f]{64}$ | `""` |  |
| `filters.analysis_profile_digest` | string | no | pattern: ^[0-9a-f]{64}$ | `""` |  |
| `filters.procedure_address` | string | no | — | `""` |  |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting index in PID order; defaults to 0 |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `traversal` | string | no | enum: direct, retained-closure | `"direct"` |  |
| `linked_evidence_id` | string | no | pattern: ^ev_[0-9a-f]{64}$ | `""` |  |
| `link_status` | string | no | enum: missing, retained, all | `"missing"` |  |

#### `get_navigation_context`

Return the selected document, current address, and containing/current procedure in one provider-neutral result. The result reflects sequential provider observations, not an atomic cursor snapshot; a cursor outside any procedure returns procedure: null.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` |  |

#### `import_evidence_bundle`

Read the JSON bundle at the supplied local path, validate every Evidence ID and canonical manifest, then atomically merge it. Imported content is data only and is never executed. Import restores registry entries present in the bundle; questions embedded in Evidence do not automatically become Unknown registry entries.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `inspect_address_context`

Inspect one explicit reproducible address for its analyzed name, containing procedure, regular and inline comments, and matching bookmarks. Each unsupported facet returns a typed unavailable outcome. A facet rejected for invalid input, source Evidence integrity, or a resource constraint retains its canonical error and recovery alongside successful facets. Use xrefs, assembly, or pseudocode for those deeper views.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` |  |

#### `list_unknowns`

List tracked questions' current revisions in deterministic ID order, with exact status/severity/domain filters. Complete inline by default; offset/limit pages the filtered order, total counts matches and next_offset null means exhausted. Unresolved, contradicted and non-truth dispositions stay distinct. An empty registry does not mean retained Evidence has no residual questions; inspect that Evidence or its analysis view.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `status` | string | no | enum: open, investigating, blocked, contradicted, resolved | `"open"` |  |
| `severity` | string | no | enum: low, medium, high, critical | `"low"` |  |
| `domain` | string | no | — | `""` |  |
| `offset` | integer | no | range: 0..∞ | `0` | Zero-based starting index in PID order; defaults to 0 |
| `limit` | integer | no | range: 1..∞ | `0` | Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `match_native_functions`

Pair two retained list_procedures inventories by unique exact symbols, then unique identical observed bytes. Optional same-context name/body/byte/dossier Evidence adds static facts; compatible CFG/call/string fingerprints propose unresolved groups only. Duplicate candidates stay unresolved, and only_left/right means unpaired within inputs, not proven addition/removal. Default summary retains the full matching for function-matches pages; complete returns every group. byte-sources identifies selec…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Right capture Evidence JSON path |
| `left_observations` | array | no | — | `[]` |  |
| `right_observations` | array | no | — | `[]` |  |
| `detail` | string | no | enum: summary, complete | `"summary"` | Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `open_binary`

Open a validated local artifact or analysis database and bind its analysis provider. Switching target/provider can discard ephemeral Ghidra edits even if the later open fails; retained investigation Evidence does not restore them. Reopening the same target/profile retains the engine and edits. provider_id selects a provider or deterministic auto routing, with no failure fallback. Omitted format uses headers; format dos-com admits 1..65280 headerless bytes, while raw-binary requires architecture …

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `format` | string | no | enum: dos-com, raw-binary, gamecube-dol, esp-flash-image | `"dos-com"` | Producer capture format |
| `architecture` | string | no | enum: 6502, 8051, x86, x86_64, arm, arm64, m68k | `"6502"` | Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `entry_point` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | Caller-supplied code entry address (0xhex), also the load address without --base-address; required with --target-format raw-binary unless --architecture-variant is given, optional with gamecube-dol (must equal the DOL header entry) |
| `base_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | Address of file offset 0. REA passes -n and -m, so Rizin maps the file there as a raw image, reads no format headers, and keeps its default decoder unless asm_arch and asm_bits select one. |
| `architecture_variant` | string | no | enum: armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main | `"armv6-m"` | ARM M-profile variant of a raw image, decoded in Thumb state; requires --architecture arm and --base-address |
| `vector_table_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | Address of the M-profile vector table (0xhex) when --entry-point is omitted and the table is not at --base-address |
| `flash_offset` | string | no | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | Flash address (0xhex) of the dump's first byte |
| `partition_table_offset` | string | no | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | Flash address (0xhex, a multiple of 0x1000) of the partition table; disables the table scan |
| `provider_id` | string | no | — | `"auto"` |  |
| `snapshot_path` | string | no | pattern: ^[^\x00]*$ | `""` |  |

#### `open_bundle_resources`

Open a local app bundle for read-only plist, Interface Builder, asset catalog, and keyed archive inspection without resolving or inventing its executable identity. This switches the shared session to a resource-only lane; executable analysis is unavailable until another target is opened.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `record_unknown`

Create one deterministic residual unknown and immutable mutation evidence. Its scope is the active binary analysis target digest, or null without an active target; supporting Evidence does not select the scope. Scope contributes to stable identity. Validates all evidence and relationship references, and rejects duplicate stable identity.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `question` | string | yes | — | `""` |  |
| `severity` | string | yes | enum: low, medium, high, critical | `"low"` |  |
| `domain` | string | yes | — | `""` |  |
| `comparison_conclusion_scope` | object | no | — | `{"comparison_evidence_id":"","dimensions":[]}` |  |
| `comparison_conclusion_scope.comparison_evidence_id` | string | yes | pattern: ^ev_[0-9a-f]{64}$ | `""` |  |
| `comparison_conclusion_scope.dimensions` | array | yes | — | `[]` |  |
| `required_authority` | string \| null | yes | — | `"shipped-artifact"` |  |
| `required_confidence` | string | yes | enum: observed, derived, inferred | `"observed"` |  |
| `required_environment` | object \| null | yes | — | `{"id":"","platform":"","architecture":"","isolation":"none"}` |  |
| `recommended_probes` | array | yes | — | `[]` |  |
| `relationships` | array | yes | — | `[]` |  |
| `supporting_evidence_ids` | array | no | — | `[]` |  |
| `contradicting_evidence_ids` | array | no | — | `[]` |  |

#### `reset_investigation`

Discard retained Evidence and Unknown revision history, including engine replay/source bindings, while keeping a healthy active engine open. Drains earlier work and queues later requests. Optional save_path atomically syncs and publishes a complete bundle first; import_evidence_bundle restores its IDs/history. Cancellation, failed save or incomplete cleanup preserves records; any already-published checkpoint is reported. Without save_path, records are lost. binary_session reports the representat…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `save_path` | string | no | pattern: ^[^\x00]*$ | `""` |  |
| `overwrite` | boolean | no | — | `false` | Allow replacing an existing device file; refused by default |

#### `update_unknown`

Append a full-state revision to one tracked question, with immutable mutation Evidence. Requires exact expected_revision; stale writers fail rather than overwrite. The question keeps its original scope, while mutation Evidence uses the active target digest or null and can have a different subject.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `unknown_id` | string | yes | pattern: ^unk_[0-9a-f]{64}$ | `""` |  |
| `expected_revision` | integer | yes | range: 1..∞ | `0` |  |
| `status` | string | yes | enum: open, investigating, blocked, contradicted, resolved | `"open"` |  |
| `severity` | string | yes | enum: low, medium, high, critical | `"low"` |  |
| `supporting_evidence_ids` | array | yes | — | `[]` |  |
| `contradicting_evidence_ids` | array | yes | — | `[]` |  |
| `required_authority` | string \| null | yes | — | `"shipped-artifact"` |  |
| `required_confidence` | string | yes | enum: observed, derived, inferred | `"observed"` |  |
| `required_environment` | object \| null | yes | — | `{"id":"","platform":"","architecture":"","isolation":"none"}` |  |
| `recommended_probes` | array | yes | — | `[]` |  |
| `relationships` | array | yes | — | `[]` |  |
| `resolution` | object \| null | yes | — | `{"disposition":"verified","rationale":"","evidence_ids":[]}` |  |

#### `verify_reconstruction`

Verify a finite typed behavioral, structural, and visual specification against a canonical Evidence bundle. Pass means every declared claim has complete comparable authority—not global source equivalence; changed claims fail and missing, limited, or unresolved evidence stays unknown.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `specification` | object | yes | — | `{"name":"","claims":[]}` |  |
| `specification.name` | string | yes | — | `""` | Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `specification.claims` | array | yes | — | `[]` |  |

#### `verify_unknown_resolution`

Check a tracked question's current resolution against bundled Evidence, required authority/confidence/environment and revision integrity. Withdrawn and out-of-scope dispositions do not establish truth.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `unknown_id` | string | yes | pattern: ^unk_[0-9a-f]{64}$ | `""` |  |

### Family: uefi

#### `extract_uefi_firmware`

Extract FFS bodies and section payloads from a local UEFI image into an absent directory. A volume, file or section selection includes its descendants. Use source_stream with an offset from a decoded stream or when offsets are ambiguous. Results include SHA-256, source ranges, the owning FFS file (GUID, UI name, type) and decode derivations; original_file_range is null for decoded bytes. Unsupported carriers are optional and decoding gaps remain visible. Default summary retains the complete mani…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local UEFI firmware image |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `target` | object | no | — | `{"kind":"whole-image"}` | Process ID for attach or program path for spawn |
| `max_depth` | integer | no | range: 1..5 | `0` | Nesting depth for sections and volumes inside compressed payloads |
| `max_volumes` | integer | no | range: 1..1024 | `0` | Maximum firmware volumes mapped before partial coverage |
| `max_files` | integer | no | range: 1..100000 | `0` | Maximum FFS files mapped before partial coverage |
| `max_output_bytes` | integer | no | range: 1..268435456 | `0` | Maximum total bytes of published files |
| `max_output_files` | integer | no | range: 1..10000 | `0` | Maximum number of published files |
| `include_compressed` | boolean | no | — | `false` | Publish recognized-but-undecodable compressed payloads as raw blobs; decoding gaps stay explicit |
| `detail` | string | no | enum: complete, summary | `"complete"` | summary (default) retains the complete manifest in this session and returns counts with the first published files, or the selected view; complete lists every published file inline and can exceed client result limits for a whole image. |
| `view` | object | no | — | `{"kind":"uefi-extraction","collection":"files","media_types":[],"sources":[],"ffs_guids":[]}` | JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_uefi_firmware`

Map PI firmware volumes, FFS files, section chains, AMD PSP directory candidates and uncovered ranges in a local flash image. Report integrity observations and coverage limits. LZMA-custom, LZMAF86, and AMD-zlib streams can contain nested volumes or section chains. Decoded offsets are relative to the stream identified by source_stream. EFI standard compression and other unsupported handlers remain explicit limitations. Default summary retains the complete map and returns volume/file/section coun…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local UEFI firmware image |
| `max_depth` | integer | no | range: 1..5 | `0` | Nesting depth for sections and volumes inside compressed payloads |
| `max_volumes` | integer | no | range: 1..1024 | `0` | Maximum firmware volumes mapped before partial coverage |
| `max_files` | integer | no | range: 1..100000 | `0` | Maximum FFS files mapped before partial coverage |
| `detail` | string | no | enum: complete, summary | `"complete"` | summary (default) retains the complete map in this session and returns counts, or the selected view; complete returns every volume, file and section inline and can exceed client result limits. |
| `view` | object | no | — | `{"kind":"uefi-firmware","collection":"volumes","offset":0,"limit":0}` | JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_uefi_nvram`

Map AMI NVAR chains and TianoCore EDK2 / OVMF VARIABLE_STORE_HEADER regions inside a local flash image. AMI results stay under stores (nested StdDefaults, raw link displacements, 8-bit attributes, GUID index or inline GUID). EDK2 results are under edk2_stores (gEfiVariableGuid / gEfiAuthenticatedVariableGuid, 32-bit EFI Attributes, State including added vs in-deleted-transition vs deleted, vendor GUID, data ranges and SHA-256). Variable bytes are never interpreted. No external tools or target ex…

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | Local UEFI firmware image |
| `max_stores` | integer | no | range: 1..1024 | `0` | Maximum AMI NVAR chains and EDK2 VARIABLE_STORE_HEADER regions reported per format before coverage turns partial |
| `max_depth` | integer | no | range: 1..4 | `0` | Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |


### Guided workflows

#### `investigate_feature`

Trace a feature through relevant artifact, symbol, and function evidence while distinguishing observations, inferences, and residual unknowns.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `feature` | string | yes | — | `"<value>"` | Feature, behavior, string, or symbol to investigate |
| `target_path` | string | no | — | `"<value>"` | Absolute target path; omit when the intended target is already open |
| `document` | string | no | — | `"<value>"` | Active target's provider document name |
| `procedure` | string | no | — | `"<value>"` | Known procedure name or address to prioritize |
| `provider_id` | string | no | — | `"<value>"` | Configured provider identity to prefer when its capability is available |

#### `compare_application_versions`

Compare two shipped application artifacts through complete inventory and optional static or runtime evidence without equating missing data with unchanged behavior.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `left_target_path` | string | yes | — | `"<value>"` | Absolute path to the earlier or baseline target |
| `right_target_path` | string | yes | — | `"<value>"` | Absolute path to the later or candidate target |
| `left_manifest_id` | string | no | — | `"<value>"` | Retained baseline artifact graph manifest to reuse or validate |
| `right_manifest_id` | string | no | — | `"<value>"` | Retained candidate artifact graph manifest to reuse or validate |
| `focus_occurrence_id` | string | no | — | `"<value>"` | Retained artifact occurrence to prioritize without authorizing extraction |

#### `verify_reconstruction`

Evaluate a finite reconstruction specification against retained Evidence comparisons without broadening pass results into global equivalence claims.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `reconstruction_goal` | string | yes | — | `"<value>"` | Finite behavior or structure the reconstruction is expected to satisfy |
| `comparison_evidence_id` | string | no | — | `"<value>"` | Retained comparison Evidence to use in a declared claim |
| `provider_id` | string | no | — | `"<value>"` | Provider identity whose Evidence is relevant to the reconstruction |

#### `trace_crash`

Correlate a crash symptom with static call and reference evidence plus optional process capture observations.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `crash_signal` | string | yes | — | `"<value>"` | Crash message, exception, signal, address, or reproducible symptom |
| `target_path` | string | no | — | `"<value>"` | Absolute target path; omit when the intended target is already open |
| `document` | string | no | — | `"<value>"` | Active target's provider document name |
| `procedure` | string | no | — | `"<value>"` | Known crash-adjacent procedure name or address |
| `capture_evidence_id` | string | no | — | `"<value>"` | Retained process capture Evidence for the crash |

#### `audit_residual_unknowns`

Review current residual-unknown heads against retained evidence, revision integrity, and declared authority without silently closing unanswered questions.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `audit_scope` | string | yes | — | `"<value>"` | Decision, risk, or investigation scope the unknown audit must support |
| `unknown_id` | string | no | — | `"<value>"` | Active residual unknown to audit; omit to review every active head |
| `evidence_id` | string | no | — | `"<value>"` | Retained Evidence record relevant to the audit |

#### `prepare_bounded_process_capture`

Choose a command, inputs, observations, and stopping conditions for a process capture that answers the behavioral question.

| Parameter | Type | Required | Allowed / default | Example | Description |
|---|---|---|---|---|---|
| `behavior_question` | string | yes | — | `"<value>"` | Behavioral question the capture must answer and stopping condition |
| `executable` | string | yes | — | `"<value>"` | Command name or executable path requested for the scenario |
| `working_directory` | string | yes | — | `"<value>"` | Working directory requested for the scenario |
| `prior_capture_evidence_id` | string | no | — | `"<value>"` | Retained process capture Evidence to compare or refine |


## 简体中文

### 如何阅读本文档

> 工具说明和部分参数字段说明来自 REA 引擎的英文契约；本页中文部分翻译了导航、字段含义和填写规则，字段名、枚举与示例保持原样。

- 每个工具的表列出该工具接受的 **顶层 JSON 字段**。带点号的名字（`parent.child`）是嵌套对象字段，请按嵌套 JSON 传入。
- **必填 = yes** 表示必须提供，其余为可选。
- **可选值 / 默认值** 列出枚举、常量、默认值、数值范围和正则限制。
- **示例** 由 schema 生成；把占位字符串替换成真实值。
- 路径必须是运行 REA 的机器上的绝对路径；JSON 中使用正斜杠或转义反斜杠。
- 产生 Evidence 的工具会返回规范 Evidence；后续工具可传回 `evidence_id` 或保留引用。
- 插件「工具」页会实时显示同一组字段，并提供「填入示例」和「复制 rea_call 示例」。

### 工具

### 工具族: ADB（adb）

#### `capture_adb_screen`

> Capture one frame of the device screen as a PNG (`screencap -p` through exec-out, no device-side file) into a caller-selected output directory, digesting it and reporting its dimensions. No recording or interaction.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the captured PNG; must not already contain it |

#### `collect_adb_bugreport`

> Collect one device-generated bugreport archive (`adb bugreport`) into a caller-selected output directory, digesting the zip. The archive contains the device's own dumpstate, dumpsys, and logcat report; collection can take minutes. Read-only with respect to configuration.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the bugreport archive; REA writes exactly one new zip into it |

#### `inspect_adb_client`

> Inspect the caller-selected adb client: resolved binary, version, and install path. Never contacts devices and never starts the adb server. REA never installs platform tools; select a binary with REA_ADB_PATH (absolute) or adb on PATH.

_该工具没有参数，传 `{}`。_

#### `inspect_adb_device`

> Inspect one device's build identity through a fixed `getprop` whitelist: Android and SDK versions, security patch, fingerprint, product identity, CPU ABIs, and debuggable flag, plus the observed emulator indicator ro.kernel.qemu. Present properties retain empty values; omitted keys were not reported. Read-only with respect to the device.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |

#### `inspect_adb_display`

> Read physical and override size/density from `wm size` and `wm density`. Malformed numeric declarations are retained in numeric_issues with partial coverage; optional values remain null. Required physical-size failures retain partial display facts. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |

#### `inspect_adb_package`

> Inspect installed-package versions, install times, installer, user id, flags, and requested-permission count through read-only `dumpsys package`. Malformed numeric declarations are retained in bounded numeric_issues and make coverage partial; version_code stays exact text. Unknown sections are not inferred.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | 引擎原文：Installed package to inspect |

#### `inspect_adb_window`

> Report the window manager's focus declarations with display context, original lines and explicit summary status. Reads `dumpsys window windows`, falling back to `displays` only when no focus field is declared. Singular fields are unknown for multiple contexts or repeated declarations; inspect focus_contexts for every observation. Read-only; no interaction occurs.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |

#### `install_adb_package`

> Install one local APK on the device (`adb install [-r]`), recording the APK's host digest and byte size. A device-mutating tool: `replace_requested` records whether `-r` was selected; `replaced` is null because install success does not establish prior package state. The device's own Success/Failure verdict is preserved with its reason.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `apk_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Existing local APK file to install |
| `replace` | boolean | no | — | `false` | 引擎原文：Request replacement mode and keep existing app data if present (adb install -r); does not establish whether the app was already installed |

#### `list_adb_devices`

> List attached devices exactly as `adb devices -l` reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its evidence basis. Emulators and USB or network devices appear alike; REA neither starts nor manages them. transport_id_text preserves exact full-range transport identity; transport_id is its safe numeric projection or null. May start the local adb server on first use.

_该工具没有参数，传 `{}`。_

#### `list_adb_directory`

> List the immediate children of one absolute device directory, including hidden entries: names, kinds, permissions, owner, group, sizes, dates, and symlink targets. Names and targets preserve embedded newlines. Recognizes the standard errors for absent paths and denied reads. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | 引擎原文：Absolute device directory path to list, including hidden children |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting entry index; defaults to 0 |

#### `list_adb_features`

> List the device's declared hardware and software features (`pm list features`) for device fingerprinting. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting entry index; defaults to 0 |

#### `list_adb_packages`

> List installed packages on one device with each base APK's device path, optionally scoped to third-party or system packages. Paths are device filesystem paths, not host-local. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `scope` | string | no | enum: all, third_party, system | `"all"` | 引擎原文：Package scope: all packages, third-party only (-3), or system only (-s) |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting entry index; defaults to 0 |

#### `list_adb_processes`

> List running processes exactly as `ps -A` reports them: user, pid, ppid, rss, state, and name. Useful for pairing with instrumentation lanes. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting entry index; defaults to 0 |

#### `list_adb_services`

> List the device's binder services with their interfaces (`service list`). Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of entries to return; omit to return all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting entry index; defaults to 0 |

#### `pull_adb_file`

> Pull one absolute device path (a database, shared-preferences XML, or any readable file) into a caller-selected output directory, digesting it with SHA-256. The local copy must not already exist. Read-only with respect to the device.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | 引擎原文：Absolute device filesystem path to pull |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled file; must not already contain the file |

#### `pull_adb_package`

> Pull one installed package's complete APK set (base plus every split, as `pm path` reports) from the device into a caller-selected output directory, creating a package-named subdirectory that must not already exist. Every pulled file is digested with SHA-256; partial pulls keep successful artifacts and per-file failure reasons. The device keeps the originals.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | 引擎原文：Installed package name whose APK set is pulled |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |

#### `push_adb_file`

> Push one local file to an absolute device path. If the destination is an existing directory, adb places the file inside it under the local basename and the result reports that file path. A device-mutating tool: checks for an existing destination file before transfer and refuses it unless overwrite is explicitly requested; this check is not atomic and another process can create the path before adb writes. The private staged copy remains non-writable and preserves source executable bits. When the …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `local_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Existing local regular file to push |
| `device_path` | string | yes | pattern: ^/[^\x00]*$ | `""` | 引擎原文：Absolute destination path on the device |
| `overwrite` | boolean | no | — | `false` | 是否覆盖已有快照。Allow replacing an existing device file; refused by default |

#### `read_adb_logcat`

> Read a bounded dump of the device log (`logcat -d -t`) for one buffer, optionally restricted to a process id. No streaming, no clearing; the newest lines are kept when the count cap trims. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `count` | integer | no | range: 1..10000 | `0` | 引擎原文：Number of most recent lines to read (logcat -d -t) |
| `buffer` | string | no | enum: main, system, radio, events, crash | `"main"` | 引擎原文：Log buffer to read (logcat -b) |
| `pid` | integer | no | range: 1..∞ | `0` | 引擎原文：Restrict to one process id (logcat --pid) |

#### `read_adb_setting`

> Read one settings value (`settings get`) from the system, secure, or global namespace. Absent keys report the device's own null observation. Read-only; writing settings is not exposed.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `namespace` | string | yes | enum: system, secure, global | `"system"` | 引擎原文：Settings namespace to read |
| `key` | string | yes | pattern: ^[\-.0-9A-Z_a-z]+$ | `""` | 引擎原文：Setting key to read |

#### `resolve_adb_packages`

> Find installed packages by case-insensitive package-name substring and return each base APK device path. Pass an exact returned name to pull_adb_package to retrieve its base and split APKs. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `query` | string | yes | — | `""` | 引擎原文：Case-insensitive substring matched against installed package names (e.g. whatsapp) |

#### `start_adb_activity`

> Start an intent with `am start -W`: one action, optional data URI, optional explicit component, and up to 16 typed extras (string, boolean, int, long, float). A device-mutating tool; the full wait report determines success, with failed-attempt facts and raw output retained.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `action` | string | yes | pattern: ^[A-Za-z][\-.0-9A-Z_a-z]*$ | `""` | 引擎原文：Intent action to start |
| `data_uri` | string | no | pattern: ^[^\x00\x09-\x0d ]+$ | `""` | 引擎原文：Intent data URI (-d) |
| `component` | string | no | pattern: ^[\-.0-9A-Z_a-z]+/[$\-.0-9A-Z_a-z]+$ | `""` | 引擎原文：Explicit component to start (-n) |
| `extras` | array | no | — | `[]` | 引擎原文： |

#### `start_adb_app`

> Start one installed app's resolved launcher activity with `am start -W -n`. A device-mutating tool for dynamic analysis. The full wait report determines success; failures retain launch-attempt facts and raw output. Pair with `read_adb_logcat` (pid filter) and `list_adb_processes` to observe the app, and `stop_adb_app` to end the run.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | 引擎原文：Installed package whose launcher activity is started |

#### `stop_adb_app`

> Force-stop every process of one package (`am force-stop`), ending a dynamic-analysis run. A device-mutating tool; it succeeds whether or not the package had running processes.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | 引擎原文：Package whose processes are force-stopped |

#### `uninstall_adb_package`

> Request package removal for user 0 (`adb shell pm uninstall --user 0`) without data retention. A device-mutating tool; absent packages report the device's own refusal reason.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `serial` | string | yes | pattern: ^[^\x00\x09-\x0d "']+$ | `""` | 引擎原文：Device serial exactly as `adb devices` reports it |
| `package` | string | yes | pattern: ^[A-Za-z][0-9A-Z_a-z]*(\.[A-Za-z][0-9A-Z_a-z]*)*$ | `""` | 引擎原文：Installed package to uninstall |

### 工具族: Android（android）

#### `inspect_android_class`

> Inspect one exact Android class's methods, fields, inner classes, DEX prototypes and encoded static final values without generating source. Select an overload_index from these results for inspect_android_method; indices are artifact/engine-session scoped and prototypes are not complete raw method IDs. Optional mapping_path adds verified R8/ProGuard names separately; observed names remain primary. detail summary retains complete Evidence and returns counts and overloaded method names; omitted det…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` | 引擎原文： |
| `mapping_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Absolute local R8/ProGuard mapping.txt; names are annotated, never replaced |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-class","offset":0,"limit":0,"facet":"methods","names":[]}` | 读取 Evidence 的视图选择器。JSON android-class methods, fields, inner-classes or mapping-symbols view; requires --detail summary and --evidence_output |

#### `inspect_android_jni_bindings`

> Link an APK's DEX native declarations to Java_* exports and static JNINativeMethod candidates by ABI and exact library occurrence, without executing it or loading libraries. Returns digests, relation IDs, slot/relocation provenance and explicit partial/unknown coverage; a candidate match does not prove uniqueness or runtime registration. Declaration filters and ABI/library filters narrow results; RegisterNatives attribution uses the full declaration inventory first. Default summary retains compl…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `class_name` | string | no | — | `""` | 引擎原文： |
| `method_names` | array | no | — | `[]` | 引擎原文： |
| `descriptors` | array | no | — | `[]` | 引擎原文： |
| `abis` | array | no | — | `[]` | 引擎原文： |
| `library_paths` | array | no | — | `[]` | 引擎原文： |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-jni","offset":0,"limit":0,"indices":[],"collection":"declarations"}` | 读取 Evidence 的视图选择器。JSON android-jni collection page; requires --detail summary and --evidence_output |

#### `inspect_android_method`

> Decompile one Android method, with explicit overload_index when names collide and smali fallback when needed. Reports DEX prototype, representation, fallback markers and source truncation; display signatures may be aliases. Optional mapping_path annotates R8/ProGuard names without replacing observed names. detail summary retains complete Evidence and returns the selected body without duplicate class metadata; omitted detail is complete within the agent result budget, else the retained summary. U…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` | 引擎原文： |
| `mapping_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Absolute local R8/ProGuard mapping.txt; names are annotated, never replaced |
| `method_name` | string | yes | — | `""` | 引擎原文：Omit for class references; select ambiguous methods with overload_index |
| `overload_index` | integer | no | range: 0..∞ | `0` | 引擎原文：Explicit zero-based index among same-name methods; required when ambiguous |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `inspect_android_package`

> Inspect APK package/SDK/permission declarations, decoded manifest, static components and class/resource counts without executing it or verifying signatures. Requires caller-supplied JADX MCP JAR and JDK. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it and returns declarations with component counts instead of component rows and manifest text. With summary, view kind android selects facet components (exact filters, fields, p…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android","facet":"manifest","offset":0,"limit":0}` | 读取 Evidence 的视图选择器。JSON android manifest/components/component-summary view; requires --detail summary and --evidence_output |

#### `search_android_classes`

> Search top-level decompiler class-name rows in an explicit local APK by case-sensitive substring. Empty query matches every row. Use limit and offset to page through matches. Duplicate counts describe the returned rows; the provider accepts only class names for lookup, so these rows do not identify which same-name class node a later lookup selects. Retains artifact and engine identity; no APK execution.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `query` | string | yes | — | `""` | 引擎原文：Case-sensitive class-name substring; empty lists all classes |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of matching class names to return (default 256); next_offset starts the next page |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting match index; defaults to 0 |

#### `trace_android_references`

> Trace incoming static using nodes to an exact Android class or selected method overload. A method target may be an external class directly named by DEX invokes: target_definition external and reference_scope direct_dex_invokes identify this narrower inventory, without inventing a class definition or body. Ambiguous external requests list observed DEX prototypes; select overload_index explicitly. For APK-defined targets use inspect_android_class. The total counts containing nodes, not individual …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK path; the target is never executed |
| `class_name` | string | yes | — | `""` | 引擎原文： |
| `method_name` | string | no | — | `""` | 引擎原文：Omit for class references; select ambiguous methods with overload_index |
| `overload_index` | integer | no | range: 0..∞ | `0` | 引擎原文：Index among defined methods or observed external prototypes listed by an ambiguous query |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"android-references","facet":"references","offset":0,"limit":0,"fields":[]}` | 读取 Evidence 的视图选择器。JSON android-references top-classes or references view; requires --detail summary and --evidence_output |

### 工具族: APK 工具（apktool）

#### `decode_android_resources`

> Decode APK resources with apktool d --no-src: readable manifest, version/SDK facts, string resources/locales and decoded file count. Uses a temporary workspace removed after projection; smali/source recovery belongs to JADX. Strings default to 2000 valid entries per table; use string_offset/string_limit and table.page.next_offset for later pages, checking target.sha256 across calls. Per-call string budgets can be raised without restart. decode_timeout_ms controls decoding (default 600000 ms), in…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK file to decode |
| `include_strings` | boolean | no | — | `false` | 引擎原文： |
| `string_offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Zero-based offset into valid parsed strings in each selected table, default 0. Retry the same APK and locale with the returned page.next_offset to retrieve later strings; verify target.sha256 across calls. |
| `string_limit` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum strings returned per selected table, default 2000. Applies on this decode; no restart. Independent of XML read and aggregate output budgets. |
| `max_total_strings` | integer | no | range: 1..∞ | `0` | 引擎原文：Aggregate returned string copies, default 10000. The legacy multi-locale shape charges the primary strings twice; string_tables_only avoids that copy. Raise this or select fewer locales when exhausted. |
| `max_string_table_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：UTF-8 source byte admission for each strings.xml, default 8388608. Raise this and, when necessary, max_total_string_table_bytes to retry an oversized table. Applies on the next decode; no restart. |
| `max_total_string_table_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Aggregate XML bytes read across distinct physical string tables, default 33554432. Raise this or select fewer locales. Does not raise per-table admission or string output budgets. |
| `string_tables_only` | boolean | no | — | `false` | 引擎原文：Return selected strings only in string_tables, leaving top-level strings empty. Omit to preserve the primary strings field. |
| `locale` | string | no | pattern: ^(?:[a-z]{2,3}(?:-(?:r?[A-Z]{2}\|[0-9]{3}))?\|b\+[a-z]{2,3}(?:\+[0-9A-Za-z]{2,8})*)$ | `""` | 引擎原文：Project strings from res/values-<locale>/strings.xml instead of the default table |
| `locales` | array | no | — | `[]` | 引擎原文：Repeat to project multiple localized string tables, e.g. --locales de --locales pt-BR |
| `decode_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Decode wall-clock budget in milliseconds (default 600000), from apktool d start through process exit. Omitted means 600000. Applies on the next decode. Does not raise producer_limits.output_bytes or the version probe. |
| `producer_limits` | object | no | — | `{"output_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |
| `view` | object | no | — | `{"kind":"android-resources","facet":"strings","offset":0,"limit":0,"locales":[]}` | 读取 Evidence 的视图选择器。JSON android-resources strings or manifest view; requires --detail summary and --evidence_output |

#### `inspect_apktool_client`

> Inspect the caller-selected apktool launcher: resolved command, selection source, and version. Decodes nothing. REA never installs Apktool or Java; select a launcher with REA_APKTOOL_COMMAND (absolute) or apktool on PATH.

_该工具没有参数，传 `{}`。_

### 工具族: 应用工作流（application）

#### `act_on_build_computer`

> Act on a running build computer with screenshot, click, drag, scroll, type, type_secret, key, wait, reset; actions can change app state. Returns driver content/images and structured results, with each action logged. Points use the latest frame's pixels (take a screenshot first), or space norm on 0..norm_scale; count 2 double-clicks, drag path has 2..50 points, and keys names one W3C chord (ctrl+s is translated). Region screenshots crop the latest frame rather than recapture; use a full screensho…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `action` | string | yes | enum: screenshot, click, drag, scroll, type, type_secret, key, wait, reset | `"screenshot"` | 引擎原文：A unique compiled UI action selector or interface object ID |
| `x` | number | no | — | `0` | 引擎原文： |
| `y` | number | no | — | `0` | 引擎原文： |
| `frame_id` | string | no | — | `""` | 引擎原文： |
| `space` | string | no | enum: frame, norm | `"frame"` | 引擎原文： |
| `norm_scale` | number | no | range: 0..∞ | `0` | 引擎原文： |
| `button` | string | no | — | `""` | 引擎原文： |
| `count` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum results to return; the engine protocol caps pages at 100 |
| `modifiers` | array | no | — | `[]` | 引擎原文： |
| `path` | array | no | — | `[]` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `duration_ms` | integer | no | range: 0..∞ | `0` | 引擎原文：Instrumentation duration in milliseconds |
| `direction` | string | no | enum: up, down, left, right | `"up"` | 引擎原文：Reference direction. Defaults to outgoing. |
| `amount` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `text` | string | no | — | `""` | 引擎原文： |
| `secret` | string | no | pattern: ^[0-9a-z][\-.0-9_a-z]{0,62}$ | `""` | 引擎原文： |
| `keys` | array | no | — | `[]` | 引擎原文： |
| `repeat` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `ms` | integer | no | range: 0..∞ | `0` | 引擎原文： |
| `region` | array | no | — | `[]` | 引擎原文： |
| `format` | string | no | enum: png, jpeg | `"png"` | 声明的输入格式。Producer capture format |
| `quality` | integer | no | range: 1..100 | `0` | 引擎原文： |
| `screenshot` | boolean | no | — | `false` | 引擎原文：Capture the selected window; screenshot or accessibility must be enabled. |

#### `build_reconstruction_obligation_ledger`

> Build a deterministic reconstruction-obligation ledger from an authenticated Evidence bundle, reviewed obligations and an explicit reconstruction manifest. Returns the complete ledger, closure digest and typed diagnostics. Duplicate owners, missing cases or parser/type, weak verifier authority, unenumerated claims, contradictions, dependencies and residual unknowns fail closed; static candidates remain candidates. Advertised in reduced form by the compact input schema profile; the server still v…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `evidence_bundle` | object | yes | — | `{}` | 引擎原文：Read the exact retained-evidence source ID from this local Evidence bundle without reopening the target; omit for inline Evidence |
| `reviewed_obligations` | array | yes | — | `[]` | 引擎原文： |
| `manifest` | object | yes | — | `{}` | 引擎原文：Environment manifest Evidence JSON path (inspect-analysis-view environment-manifest output) |

#### `check_build_task`

> Evaluate saved-state task checks or run a screen_judge through its configured model endpoint on a running exported app. Returns per-check results, settling status and optional witness state. Reads data/get after files settle using exported verifier semantics; screen_judge captures the screen and uses the agentenv runner with three votes per question. Reads every 0.5 s, waits for 3 s of stable bytes, and bounds observation at 15 s; unsettled results use the last completed read, with read_cut for …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `task` | object | yes | — | `{"name":"","prompt":"","checks":[],"readers":[]}` | 引擎原文：Task file to validate against the capture and add with its verifier and eval; repeat for several tasks, each checked at its own end |
| `task.name` | string | yes | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `task.prompt` | string | yes | — | `""` | 引擎原文： |
| `task.checks` | array | yes | — | `[]` | 引擎原文： |
| `task.readers` | array | no | — | `[]` | 引擎原文： |
| `stage` | string | no | enum: seed, after_edit, near_miss, after_reset | `"seed"` | 引擎原文： |
| `directory` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Bundle directory to create; must be absent or empty, nothing is overwritten; omit only with --dry-run |

#### `close_build_computer`

> Tear down a build computer and discard its state, cancelling its active call and refusing queued calls. Tries agentenv first, then REA_DOCKER_COMMAND on only that sandbox's named/labelled containers. Unconfirmed teardown reports remaining resources and retains the computer for another close attempt.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `compare_application_versions`

> Compare two authenticated JavaScript Application Graph versions, supplied inline or by exact retained reference. Returns added, removed, changed, ambiguous and unknown entities with the full changed_from graph. Pairing uses unique exact digest, source-map, structural or semantic-key tiers; no fuzzy or module-ordinal pairing. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left_native_observations` | array | no | — | `[]` | 引擎原文： |
| `right_native_observations` | array | no | — | `[]` | 引擎原文： |
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |

#### `compare_javascript_export_shapes`

> Compare static return-property shapes for one exact module/export on each authenticated JavaScript Application Graph, inline or retained. Variants pair only by reciprocal unique literal discriminants. Returns JSON Pointer changes while keeping property presence separate from value resolution: complete property coverage can establish an addition/removal even when values are unresolved. Dynamic values, incomplete coverage and unpaired variants stay unknown. Does not execute JavaScript; runtime beh…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left_module_path` | string | yes | — | `""` | 引擎原文： |
| `left_export_name` | string | yes | — | `""` | 引擎原文： |
| `right_module_path` | string | yes | — | `""` | 引擎原文： |
| `right_export_name` | string | yes | — | `""` | 引擎原文： |
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |

#### `compare_source_to_bundle`

> Map committed historical source to an authenticated JavaScript Application Graph. Supply HistoricalSourceGraph inline or as {kind:"file",path:"/absolute/source.json"}, and graph Evidence inline or retained. Uses explicit digest, source-map and path signals to classify unchanged, modified, removed, split, merged, duplicated or unknown; incomplete coverage and ambiguous weak matches never establish absence or force pairing. Candidate signals are opt-in. Omitted view returns the full report; view {…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `reference` | object | yes | — | `{}` | 引擎原文： |
| `application` | object | yes | — | `{}` | 引擎原文： |
| `view` | object | no | — | `{}` | 读取 Evidence 的视图选择器。JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `compare_static_and_observed_endpoints`

> Compare static JavaScript endpoints with requests recorded in HAR Evidence, supplied inline or retained; acquires no files, targets or URLs. Returns exact or inferred template pairings and explicit unknowns; root-relative targets need a declared origin. Not-observed requires an exercised origin, all parent records retained and none excluded; it never means hidden, unused or inaccessible. Default summary retains the full comparison for inspect_analysis_view kind endpoint-comparison (static-endpoi…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `application` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `capture` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：A .har file, or capture Evidence JSON from inspect-web-network-capture (HAR) or capture-browser-scenario |
| `origin` | string | no | — | `""` | 引擎原文：Remote connection origin |
| `view` | object | no | — | `{"kind":"endpoint-comparison","offset":0,"limit":0,"collection":"static-endpoints","endpoint_ids":[]}` | 读取 Evidence 的视图选择器。JSON page selection; requires --detail summary and --evidence_output |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Summary retains the complete comparison and returns counts and source coverage. Use inspect_analysis_view kind endpoint-comparison for selected rows; complete returns all facts inline. |

#### `evaluate_reconstruction_coverage`

> Check evidence-backed reconstruction coverage for one named boundary. Missing ownership or inventory is partial; stale, weak, truncated, skipped, unresolved or conflicting verifier proof is unknown. Contradictions, failed proof, missing owners and authority-routing failures fail closed. Advertised in reduced form by the compact input schema profile; the server still validates complete canonical inputs.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `coverage` | object | yes | — | `{}` | 引擎原文：Exact reconstruction-coverage commitment to verify. |
| `boundary_id` | string | yes | — | `""` | 引擎原文：Exact identifier of a boundary declared in the reconstruction coverage. |

#### `export_build_environment`

> Export the stopped capture and given tasks as an agentenv app bundle, seeded at seed. Each task uses its selected end checkpoint (end by default) and its captured near-<task name> when present. The bundle's eval lists every task; verified files are copied to a new/empty host directory. Refuses publication if names or contents contain declared secrets, including UTF-16/hex/base64/URL/gzip forms; errors identify handles and files. Files under the owned paths that changed between the pre-sign-in an…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | — | `""` | 引擎原文：The id start_build_computer returned. |
| `tasks` | array | yes | — | `[]` | 引擎原文：The tasks, each with its own name; the first is usually the one checked at end. |
| `directory` | string | yes | — | `""` | 引擎原文：A new or empty folder on this host for the bundle. |
| `name` | string | no | — | `""` | 引擎原文：The environment's name; derived from the app by default. |
| `withhold` | array | no | — | `[]` | 引擎原文：Files under the owned paths to withhold from the seed as sign-in or licence state beside those the sign-in checkpoints find, such as a trial's licence file the app writes at first launch; relative to the home. |
| `seed_sign_in` | boolean | no | — | `false` | 引擎原文：Seed the withheld files after all; needs a seed_sign_in consent from record_build_consent on this computer. |

#### `export_environment_bundle`

> Write an agent environment bundle from capture_browser_scenario Evidence or HAR inspect_web_network_capture Evidence to an absent absolute output_directory whose parent exists. Copies complete capture Evidence, including recorded bodies, and derives replay/state read tools and served/withheld writes with coverage and next-recording hints. Preview the same coverage with inspect_analysis_view kind environment-coverage. dry_run reports without writing but still validates the destination. Uses defau…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | Evidence 来源：retained-evidence、inline 或 evidence-file。Existing evidence bundle JSON path |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `name` | string | no | pattern: ^[0-9a-z]+(?:-[0-9a-z]+)*$ | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `template_rules` | array | no | — | `[]` | 引擎原文： |
| `package_tarball` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Packed rea-agents tarball (npm pack) copied into the env folder and installed by the Dockerfile instead of the registry package pinned to this version |
| `dry_run` | boolean | no | — | `false` | 引擎原文：Run every stage and report, but write nothing |

#### `export_web_scripts`

> Export JavaScript bytes already retained in one local inspect_web_page or capture_browser_scenario JSON capture (normalized result or complete Evidence). Writes scripts and a digest-verified manifest into an absent absolute output_directory. Returns all source URLs, script or transaction/event references, unavailable states, and an analysis_input for analyze_javascript_application when any bytes were exported. Include script sources in inspect_web_page or select capture.network.response_body in …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `capture_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |

#### `guided_workflows`

> List or render REA's existing guided workflows. Rendering returns guidance only; it does not inspect targets, start analysis, or change session state. Provide a complete input group: action; action + workflow_id + [arguments].

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `action` | string | yes | enum: list, render | `"list"` | 引擎原文：List available workflows or render one |
| `workflow_id` | string | no | — | `""` | 引擎原文：Guided workflow identifier for --action render |
| `arguments` | object | no | — | `{}` | 工具参数对象。 |

#### `inspect_analysis_settings`

> Inspect REA's editable runtime admission sizes, deadlines and worker heaps, their bounds, launch values and application points. No active target is required. Filters intersect. If an error already names a setting and its bounds, update_analysis_settings can be called directly. Explicit per-call arguments override runtime defaults. Active worker values are not observed by this configuration view.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `settings` | array | no | — | `[]` | 引擎原文： |
| `operation` | string | no | — | `""` | 引擎原文：GNU-style objdump operation to run. |
| `provider` | string | no | — | `""` | 引擎原文：Deep-analysis provider, or desktop_build for a desktop build host, whose readiness is required |

#### `inspect_analysis_view`

> Read summaries, selected facts, or pages from completed Evidence without rerunning analysis. Use the producing tool’s retained-view handoff for compatible selectors; the examples here are not exhaustive. Copy normalized_result.parent_evidence_id from a summary into source: {kind: "retained-evidence", evidence_id: "<parent_evidence_id>"}. Other sources are {kind: "inline", evidence: <complete Evidence>} or {kind: "evidence-file", path: "<absolute JSON path>", evidence_id?: "<record ID>"}; select …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{}` | Evidence 来源：retained-evidence、inline 或 evidence-file。Existing evidence bundle JSON path |
| `view` | object | yes | — | `{}` | 读取 Evidence 的视图选择器。JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_api_contract`

> Inspect declared APIs in local OpenAPI JSON or GraphQL SDL without a session, network requests or target execution. OpenAPI 3.0/3.1/3.2 returns inline method/path operations with source pointers; references remain unresolved. format:"graphql-sdl" returns types/fields and optional operations_path bindings, preserving aliases, fragment/spread owners and unknowns without expanding fragments or claiming full operation validation. Default summary retains Evidence; view overrides detail. For HTTP rows…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | — | `""` | 本地文件或目录的绝对路径。Absolute path to a local API contract document |
| `max_file_bytes` | integer | no | — | `0` | 引擎原文：Maximum bytes per input document (up to 32 MiB); reply paging does not increase parser allowances |
| `detail` | string | no | — | `""` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `format` | string | no | — | `""` | 声明的输入格式。Declared input artifact format. |
| `view` | object | no | — | `{}` | 读取 Evidence 的视图选择器。JSON api-contract or graphql-contract page; requires --detail summary and --evidence_output |
| `operations_path` | string | no | — | `""` | 引擎原文：Optional absolute path to one local GraphQL operation/fragment document; parsed without execution |

#### `inspect_ntfs_journal`

> Inspect USN V2/V3/V4 records from a local acquired NTFS journal with a caller-paired MFT from the same volume. Reads at most 64 MiB per file. Returns source-order events, explicit coverage rows, both SHA-256 identities, and nextFileOffset for another page using the same inputs. V2 MFT references include sequence numbers; opaque V3/V4 IDs remain unresolved. MFT inventory counts are inline by default; select mft_record_limit for up to 32 detailed records, including identity-checked extension attri…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `mft_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `journal_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `max_file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Bytes read into memory from each of the MFT and journal acquisitions (default 67108864); the whole acquisition is read, independent of page size. |
| `start_file_offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Begin decoding exactly at this source offset, normally the prior nextFileOffset for unchanged input digests. Earlier bytes are not examined. |
| `max_rows` | integer | no | range: 1..200 | `0` | 引擎原文：Maximum journal event or coverage rows in this page (1–200; default 50). |
| `mft_record_limit` | integer | no | range: 0..32 | `0` | 引擎原文：MFT record details to include (0–32). Default 0 returns inventory counts. Detail pages share a 32-additional-record budget for extension metadata, with up to 32 attribute-list reference results per base record and explicit partial coverage. |
| `mft_record_start` | integer | no | range: 0..∞ | `0` | 引擎原文：First MFT stream slot in the requested detail page; use next_record_header_index with unchanged acquisition digests. |

#### `inspect_playwright_trace`

> Inspect a local Playwright v10 trace ZIP offline, without browser replay or requests to recorded URLs. Returns action boundaries, console/network facts, screenshot/body references and archive/member/line provenance; no cross-stream total order or complete-capture claim. Context options, most action arguments/results, DOM and resource bytes are not analyzed; credentials use HAR/URL projection. Default summary retains supported Evidence. Use view {kind:"playwright-trace",collection:"events",kinds:…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Playwright trace ZIP path |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `trace_limits` | object | no | — | `{"archive_bytes":0,"decoded_bytes":0,"facts_bytes":0,"metadata_bytes":0,"line_bytes":0}` | 引擎原文：Import admission for this call; omitted fields use {"archive_bytes":268435456,"decoded_bytes":33554432,"facts_bytes":33554432,"metadata_bytes":4194304,"line_bytes":4194304,"nesting_depth":64}. archive_bytes bounds the trace ZIP, metadata_bytes its directory reads, decoded_bytes the decoded stream bytes, line_bytes one record line, nesting_depth one record's JSON nesting, and facts_bytes the retain… |
| `trace_limits.archive_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `trace_limits.decoded_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `trace_limits.facts_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `trace_limits.metadata_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `trace_limits.line_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `trace_limits.nesting_depth` | integer | no | range: 1..996 | `0` | 引擎原文： |
| `view` | object | no | — | `{"kind":"playwright-trace","offset":0,"limit":0,"collection":"event-text","event_id":""}` | 读取 Evidence 的视图选择器。JSON playwright-trace page; requires --detail summary and --evidence_output |

#### `mark_build_checkpoint`

> Checkpoint the running capture under a unique name; returns acknowledged counts and up to 10 changed files. Files named by window titles rank first, then state_paths/open files, with caches last. Mark seed after saving the seed and end after saving the first change. For later tasks, build on the preceding change and mark end-<task name>; mark near-<task name> after saving a near miss that must fail one task check. If cancelled while saving the optional screenshot, retry the same name to recover …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `name` | string | yes | pattern: ^[0-9a-z][\-.0-9_a-z]{0,62}$ | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |

#### `measure_build_task`

> Measure how hard an exported bundle's task is for a model: run it in fresh agentenv computers on this host, each solve the bundle's own steps with the agent deployed as the solver on the model, 3 times, then 2 more unless they passed none or all, and keep it in the band when it passes 1 to 3 of 5. A solve that did not finish is run again, at most twice, and not counted. Before each solve REA stops if the largest cost so far would take the total past budget_usd; a solve's cost is known only when …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `bundle` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `task` | string | yes | pattern: ^[0-9a-z]+(?:-[0-9a-z]+)*$ | `""` | 引擎原文：Task file to validate against the capture and add with its verifier and eval; repeat for several tasks, each checked at its own end |
| `model` | string | yes | — | `""` | 引擎原文： |
| `agent` | string | no | — | `""` | 引擎原文： |
| `budget_usd` | number | yes | range: 0..1000 | `0` | 引擎原文： |

#### `project_android_application_graph`

> Build a static Android application inventory from the authenticated nested inventory Evidence returned by inspect_artifact for an APK. Returns component paths/hashes, runtime-family hints and path-based bridge hypotheses. Does not decode DEX, execute the APK or establish runtime calls. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` | 引擎原文： |

#### `project_apple_application_graph`

> Build a static Apple application inventory from the authenticated nested inventory Evidence returned by inspect_artifact for an IPA, .app directory, ZIP or DMG. Returns application roots, nested-bundle roles, launchd plists, component paths/hashes, runtime hints and bridge hypotheses. Roles follow path conventions; plist/CMS semantics and runtime calls are not established. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete sour…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` | 引擎原文： |

#### `project_harmony_application_graph`

> Build a static HarmonyOS inventory from the authenticated nested inventory Evidence returned by inspect_artifact for a HAP, HSP or App Pack. Returns packaging hints, component paths/hashes, child packages, runtime hints, unclassified components and path-based N-API bridge hypotheses. Does not decode Ark bytecode, parse manifest semantics or establish runtime calls. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `inventory_evidence` | array | yes | — | `[]` | 引擎原文： |

#### `read_guidance_section`

> Retrieve a section selected by search_guidance from the installed REA guidance bundle. Reports stale locators and unavailable bundles explicitly. Returns documentation, not target observations or Evidence.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `locator` | string | yes | — | `""` | 引擎原文：Required with --action read; locator returned by search |

#### `record_build_consent`

> Record a consent the person gave, in their own words, after you asked them: kind licence when they accepted a licence the app or its installer shows, which you then accept on their behalf, or seed_sign_in when they allowed the bundle to hold their sign-in or licence state. Never record one they did not give. The consent is kept with the computer; the export writes every one into the bundle's consent.json, and seeds withheld state only with a seed_sign_in consent.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `kind` | string | yes | enum: licence, seed_sign_in | `"licence"` | 引擎原文：Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `subject` | string | yes | — | `""` | 引擎原文： |
| `url` | string | no | — | `""` | 引擎原文： |
| `words` | string | yes | — | `""` | 引擎原文： |

#### `recover_javascript_sources`

> Recover readable modules from local UTF-8 JavaScript bundles into an absent output_directory, without executing application code. Requires caller-supplied Wakaru ^1.13.0 (verified 1.14.0), Linux x64 and util-linux prlimit. additional_paths includes related chunks, preserving each input’s snapshot/provenance. Returns original/derived digests, extraction ranges, source maps, warnings and analysis_input for analyze_javascript_application. Splitting may fall back to one module; original names and ru…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Absolute path to a UTF-8 JavaScript file; never executed |
| `additional_paths` | array | no | — | `[]` | 引擎原文： |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `extraction_mode` | string | no | enum: structural, heuristic, inspection | `"structural"` | 引擎原文：Structural module boundaries, heuristic fallback, or finer inspection-only regions |
| `rewrite_level` | string | no | enum: minimal, standard, aggressive | `"minimal"` | 引擎原文：Upstream syntax recovery level; runtime equivalence remains unverified |

#### `search_guidance`

> Find installed REA workflow guidance by query words. Returns ranked sections, pages and locators for read_guidance_section; every non-generic word must match, with direct section matches ranked before matches spread across children. Reads documentation only, without accessing a target or provider.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `query` | string | yes | — | `""` | 引擎原文：Complete literal feature query; use --query=<value> for leading dashes. Supply at least one of the positional query or --query. |
| `limit` | integer | no | range: 1..20 | `0` | 单页数量。Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `cursor` | string | no | — | `""` | 引擎原文：Continuation from the same query's next_cursor |

#### `start_build_capture`

> Launch the app under capture on a request-built computer and return its open-window screenshot. Downloads package lists as the computer user to identify sources; do not open the app from its menu first. Early exit reports code, stderr tail and capture details. Documents are recognized from file names/~/ paths in window titles; supply state_paths when titles name something else. Save the seed through the app, mark_build_checkpoint seed, make and save the requested change, mark end, then stop_buil…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `arguments` | array | no | — | `[]` | 工具参数对象。 |
| `state_paths` | array | no | — | `[]` | 引擎原文： |

#### `start_build_computer`

> Start a local agentenv computer, installing/downloading app packages as needed; returns computer_id and a first screenshot. Requires Docker and REA_AGENT_ENV_COMMAND. Request sources install from Ubuntu, apt repositories or a .deb URL and add REA from REA_BUILD_COMPUTER_REA_ARCHIVE in a build-only layer. The app starts later: use start_build_capture, or its Applications > Other menu entry when no capture is active. Set source.electron to apply the export launch policy, adding --no-sandbox unless…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `source` | object | yes | — | `{"kind":"request","desktop_entry":"","electron":false,"window_class":"","install":{}}` | Evidence 来源：retained-evidence、inline 或 evidence-file。Existing evidence bundle JSON path |
| `screenshot` | object | no | — | `{"region":[],"format":"png","quality":0}` | 引擎原文：Capture the selected window; screenshot or accessibility must be enabled. |
| `screenshot.region` | array | no | — | `[]` | 引擎原文： |
| `screenshot.format` | string | no | enum: png, jpeg | `"png"` | 引擎原文：Producer capture format |
| `screenshot.quality` | integer | no | range: 1..100 | `0` | 引擎原文： |

#### `stop_build_capture`

> Close the captured app and finish its capture. Returns checkpoints, package/sources, limitations and a draft between seed and end when both exist and no declared secret was used. later_drafts contains one draft per later end-<task name>, relative to the preceding end checkpoint. Drafts list owned-path changes, supported before/after structured values, suggested checks and optional unchanged-state guards. Notes explain missing/thin drafts and recovery: add unrecognized documents to state_paths, o…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `computer_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `trace_application_feature`

> Trace a typed literal seed through every reachable part of an authenticated JavaScript Application Graph supplied as inline Evidence or exact same-session retained references. Original static, native, passive-runtime, inferred, and unknown authorities remain distinct; native addon handoffs never open a provider or execute the application. An optional view returns selected facts and retains the complete trace. Declared Evidence fields accept complete records or {"kind":"retained-evidence","eviden…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `native_observations` | array | no | — | `[]` | 引擎原文： |
| `seed` | object | yes | — | `{}` | 引擎原文：Typed literal starting point. kind is one of node-id, route, string, channel, module, native-export, or api; value is the literal text. match defaults to contains for string seeds and exact otherwise; an empty value requires match exact. api seeds may add entry_path. Example: {"kind":"module","value":"search.js","match":"exact"}. |
| `semantic_page` | object | no | — | `{}` | 引擎原文：Page retained semantic label matches when a string seed has no application match. Defaults to offset 0 and limit 64. |
| `direction` | string | no | — | `""` | 引擎原文：Direction in which to traverse or compare relationships. |
| `application` | object | yes | — | `{}` | 引擎原文： |
| `view` | object | no | — | `{}` | 读取 Evidence 的视图选择器。Omitted returns the complete trace. summary or a feature-trace page retains the complete trace in this session first; query it again with inspect_analysis_view and the returned parent_evidence_id. |

#### `trace_javascript_semantics`

> Trace static JavaScript data-flow, direct call/return, and closure relations from inline application Evidence or an exact same-session retained reference. Dynamic or unsupported semantics remain explicit unknowns; static reachability never claims runtime execution. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use the summary's parent_evidence_id. Advertised in reduced form by the compact input schema profile; the …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `application` | object | yes | — | `{}` | 引擎原文： |
| `query` | object | yes | — | `{}` | 引擎原文：Non-empty feature or text query to investigate. |

#### `trace_web_module_imports`

> Resolve native ES imports/re-exports from one script in a local export_web_scripts manifest. Verifies the selected source digest/size and returns source positions, resolved URLs/errors and every matching captured candidate. URL query/fragment identities remain distinct; computed imports, bundler IDs and execution remain unknown. Supply importer_url when inline/document-base context is unknown and an import_map when needed. Literal resolution requires absolute REA_BROWSER_EXECUTABLE: caller-suppl…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `manifest_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `script_index` | integer | yes | range: 0..∞ | `0` | 引擎原文： |
| `importer_url` | string | no | — | `""` | 引擎原文：Explicit HTTP(S) module URL; useful when captured inline/base context is unknown |
| `import_map` | object | no | — | `{"path":"","base_url":""}` | 引擎原文： |
| `import_map.path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `import_map.base_url` | string | yes | — | `""` | 引擎原文： |

#### `trace_web_source_location`

> Map one generated position in an exported script through a caller-paired local source map, verifying manifest/script/map byte identities. Returns all equal-position matches, original positions, resolved source URLs and embedded sourcesContent; pairing does not prove deployment authenticity or execution. Lines are one-based, columns zero-based UTF-16; lookup uses the greatest generated position <= requested across lines. Regular maps and inline indexed sections only; external section URLs are uns…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `manifest_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `script_index` | integer | yes | range: 0..∞ | `0` | 引擎原文： |
| `source_map` | object | yes | — | `{"path":"","url":""}` | 引擎原文： |
| `source_map.path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `source_map.url` | string | yes | — | `""` | 引擎原文： |
| `generated_position` | object | yes | — | `{"line":0,"column":0}` | 引擎原文： |
| `generated_position.line` | integer | yes | range: 1..∞ | `0` | 引擎原文：One-based generated line |
| `generated_position.column` | integer | yes | range: 0..∞ | `0` | 引擎原文：Zero-based UTF-16 generated column |
| `source_map_limits` | object | no | — | `{"map_bytes":0,"output_bytes":0,"decoded_rows":0,"decoded_segments":0,"decoded_records":0}` | 引擎原文： |
| `source_map_limits.map_bytes` | integer | no | range: 1..536870887 | `0` | 引擎原文： |
| `source_map_limits.output_bytes` | integer | no | range: 1..536870887 | `0` | 引擎原文： |
| `source_map_limits.decoded_rows` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `source_map_limits.decoded_segments` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `source_map_limits.decoded_records` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `source_map_limits.section_depth` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `source_map_limits.codec_heap_mib` | integer | no | range: 128..16384 | `0` | 引擎原文： |
| `decode_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Source-map decode deadline in milliseconds (default 20000), for the owned codec process. Omitted means 20000 and applies on the next trace_web_source_location call. deadlineExpired returns no partial mapping. Byte, record and heap budgets are independent; select source_map_limits to change them. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"source-location","offset":0,"max_bytes":0,"collection":"matches","limit":0}` | 读取 Evidence 的视图选择器。JSON source-location matches/source-text view; requires --detail summary and --evidence_output |

#### `update_analysis_settings`

> Atomically set or reset editable runtime defaults for new work. Changes survive target close/open but disappear on REA restart; reset restores launch configuration. Follow an error's named setting/bounds directly, then retry after work and cleanup settle; no inspection is needed when they are supplied. Does not change active work, edit files, restart providers, raise client limits or override explicit per-call arguments.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `changes` | array | yes | — | `[]` | 引擎原文： |
| `expected_revision` | integer | no | range: 0..∞ | `0` | 引擎原文： |

### 工具族: 制品与包（artifact）

#### `audit_release_exposure`

> Report what static analysis of a shipped application artifact recovers. Accepts one local .app bundle, installation directory, ASAR, or executable. Each check has a stable id, a status, the observation behind it, and fixed remediation text. Unknown and unassessed checks stay in the report. Checks that cannot apply to the detected formats are omitted and listed in coverage.inapplicable_checks. This does not establish that an application is secure. Reads the selected artifact. When the selection i…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Shipped .app bundle, install directory, ASAR, or executable |
| `max_file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Selected-file, on-disk PE, and shared packaged-image read budget (default 268435456 bytes); reads are held in memory. Text, source-map, and other package members use the smaller allowances in coverage.allowances. |

#### `compare_wasm_interfaces`

> Compare typed core WASM import/export names, kinds and exact signatures from two authenticated inspect_wasm_artifact Evidence records. Select imports, exports or both explicitly. MCP references resolve in the current session; CLI references use an explicitly selected --evidence-bundle. max_interface_bytes selects this comparison's independent representation allowance (default 32MiB); raising it cannot restore omitted producer facts. Duplicate names, unsupported types and missing historical inter…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |
| `max_interface_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Typed interface representation admission in bytes (default 33554432, range 1..536870888; maximum follows the runtime string ceiling). Applies on the next inspection or comparison without restart. Raising this does not restore facts omitted from previously produced partial Evidence; inspect again with a larger producer budget first. |
| `scope` | string | yes | enum: imports, exports, both | `"imports"` | 引擎原文：Package scope: all packages, third-party only (-3), or system only (-s) |

#### `decode_interface_builder`

> Decode compiled storyboard and nib archives inside the active Apple app bundle, including keyed property lists and NIBArchive object tables, into a bounded object, hierarchy, and connection graph. This is static archive parsing; unrecognized archive classes and unresolved code handlers remain explicit unknowns. A full app graph is often several megabytes; detail summary retains it and returns documents with node, edge and coverage counts, then page rows, optionally one document's, with inspect_a…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_documents` | integer | no | range: 1..64 | `0` | 引擎原文：Maximum archives to decode |
| `max_objects` | integer | no | range: 1..20000 | `0` | 引擎原文：Maximum graph objects |
| `max_connections` | integer | no | range: 1..40000 | `0` | 引擎原文：Maximum decoded connections |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted or complete returns the complete decoded graph Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for interface-builder pages. |

#### `decode_signal_recording`

> Decode a saved logic/signal recording with an explicitly selected sigrok decoder stack, channels and options. Returns literal text, sample ranges, diagnostics, source/tool identity and coverage. line_offset/line_limit page display lines (default 50; null means all remaining), not annotations or samples; paging does not shorten decoding. Requires Linux, sigrok-cli 0.7.2 through absolute REA_SIGROK_COMMAND, and prlimit. No acquisition or device communication. Empty output does not prove absent tra…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local signal recording |
| `decoders` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：sigrok decoder stack, options and channel assignments, e.g. uart:rx=RX:baudrate=9600 |
| `input_format` | string \| null | no | — | `""` | 引擎原文：Explicit sigrok input format and options; omitted means autodetection |
| `annotations` | string \| null | no | — | `""` | 引擎原文：Optional annotation selection, e.g. uart=rx-data |
| `line_offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Skip this many literal LF-separated output lines |
| `line_limit` | integer \| null | no | — | `0` | 引擎原文：Returned output lines per page; default 50 |

#### `extract_artifact`

> Write all or selected regular files from the active supported archive to an absent absolute output_root, or a fresh temporary directory if omitted. Use exact inventory occurrence_ids to select files. Returns IDs and actual output paths; successful files persist. A large extraction's written-file list is retained behind its summary, which inspect_analysis_view kind artifact-extraction pages by exact path, glob or artifact ID. Nested archives are copied, not recursively unpacked. Never overwrites;…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `artifact_limits` | object | no | — | `{"bun":{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0},"dotnet_bundle":{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0},"node_sea":{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0},"godot":{"directory_bytes":0},"android_vbmeta":{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}}` | 引擎原文：JSON artifact producer admissions: bun, dotnet_bundle, node_sea, godot, android_sparse_image, android_vbmeta, media_asset, android_dtbo, and expanded_bytes. Omitted fields keep defaults; changes apply on the next call without restart. Independent of summary/paging and client delivery limits. |
| `artifact_limits.bun` | object | no | — | `{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0}` | 引擎原文： |
| `artifact_limits.dotnet_bundle` | object | no | — | `{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0}` | 引擎原文： |
| `artifact_limits.node_sea` | object | no | — | `{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0}` | 引擎原文： |
| `artifact_limits.godot` | object | no | — | `{"directory_bytes":0}` | 引擎原文： |
| `artifact_limits.android_vbmeta` | object | no | — | `{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}` | 引擎原文： |
| `artifact_limits.android_sparse_image` | object | no | — | `{"chunk_count":0}` | 引擎原文： |
| `artifact_limits.media_asset` | object | no | — | `{"region_count":0}` | 引擎原文： |
| `artifact_limits.iso9660` | object | no | — | `{"descriptor_count":0,"directory_depth":0,"record_count":0,"directory_bytes":0,"path_bytes":0}` | 引擎原文： |
| `artifact_limits.android_dtbo` | object | no | — | `{"entry_count":0,"entry_table_bytes":0}` | 引擎原文： |
| `artifact_limits.deno` | object | no | — | `{"metadata_json_bytes":0,"vfs_header_json_bytes":0,"table_records":0,"specifier_text_bytes":0,"remote_body_bytes":0}` | 引擎原文： |
| `artifact_limits.wxapkg` | object | no | — | `{"table_bytes":0,"directory_bytes":0}` | 引擎原文： |
| `artifact_limits.zip` | object | no | — | `{"member_count":0}` | 引擎原文： |
| `artifact_limits.tar` | object | no | — | `{"extended_header_bytes":0,"metadata_bytes":0}` | 引擎原文： |
| `artifact_limits.kubernetes_audit_log` | object | no | — | `{"line_bytes":0}` | 引擎原文： |
| `artifact_limits.expanded_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `integrity_policy` | string | no | enum: fail, record-and-continue | `"fail"` | 完整性冲突策略：fail 或 record-and-continue。Behavior when declared artifact integrity does not match |
| `output_root` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Absolute destination path on the REA host. It must not exist and its parent must exist. Omit to use a fresh temporary directory. Successful output persists after the call. |
| `occurrence_ids` | array | no | — | `[]` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_apk_signature`

> Inspect declared APK v1/v2/v3/v3.1 signers, certificate fingerprints, digests, SDK ranges, rotation lineage and source stamp without executing Android code. Returns exact file SHA-256; identities include scheme/source ordinal and certificates retain DER digests. Default summary retains complete Evidence; optional view selects signers/digests/lineage by IDs/schemes/fields and pages. Reuse inspect_analysis_view kind apk-signature after removing the source. Matching content digests do not verify si…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Selected local APK/ZIP/AAB |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"ids":[],"schemes":[],"signer_ids":[],"offset":0,"limit":0,"collection":"signers"}` | 读取 Evidence 的视图选择器。JSON signer/digest/lineage selection; requires --detail summary and --evidence_output |

#### `inspect_artifact`

> Inventory an archive, app package, directory, firmware container or supported packaged executable without running it: the path given, else the open target. A directory's subject is its content-addressed root digest; a walk a limit stops is partial and has none. Returns nested content-addressed inventory Evidence with integrity observations, unexplored branches and next probes. Default complete returns the full graph; detail summary retains it for inspect_analysis_view kind inventory using parent…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `integrity_policy` | string | no | enum: fail, record-and-continue | `"fail"` | 完整性冲突策略：fail 或 record-and-continue。Behavior when declared artifact integrity does not match |
| `artifact_limits` | object | no | — | `{"bun":{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0},"dotnet_bundle":{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0},"node_sea":{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0},"godot":{"directory_bytes":0},"android_vbmeta":{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}}` | 引擎原文：JSON artifact producer admissions: bun, dotnet_bundle, node_sea, godot, android_sparse_image, android_vbmeta, media_asset, android_dtbo, and expanded_bytes. Omitted fields keep defaults; changes apply on the next call without restart. Independent of summary/paging and client delivery limits. |
| `artifact_limits.bun` | object | no | — | `{"payload_bytes":0,"module_count":0,"representation_bytes":0,"metadata_read_bytes":0,"recognition_table_bytes":0}` | 引擎原文： |
| `artifact_limits.dotnet_bundle` | object | no | — | `{"metadata_bytes":0,"entry_count":0,"string_bytes":0,"path_parts":0,"path_nodes":0}` | 引擎原文： |
| `artifact_limits.node_sea` | object | no | — | `{"blob_bytes":0,"asset_count":0,"asset_name_bytes":0,"argument_count":0,"argument_bytes":0}` | 引擎原文： |
| `artifact_limits.godot` | object | no | — | `{"directory_bytes":0}` | 引擎原文： |
| `artifact_limits.android_vbmeta` | object | no | — | `{"authentication_block_bytes":0,"auxiliary_block_bytes":0,"descriptor_bytes":0,"descriptor_count":0}` | 引擎原文： |
| `artifact_limits.android_sparse_image` | object | no | — | `{"chunk_count":0}` | 引擎原文： |
| `artifact_limits.media_asset` | object | no | — | `{"region_count":0}` | 引擎原文： |
| `artifact_limits.iso9660` | object | no | — | `{"descriptor_count":0,"directory_depth":0,"record_count":0,"directory_bytes":0,"path_bytes":0}` | 引擎原文： |
| `artifact_limits.android_dtbo` | object | no | — | `{"entry_count":0,"entry_table_bytes":0}` | 引擎原文： |
| `artifact_limits.deno` | object | no | — | `{"metadata_json_bytes":0,"vfs_header_json_bytes":0,"table_records":0,"specifier_text_bytes":0,"remote_body_bytes":0}` | 引擎原文： |
| `artifact_limits.wxapkg` | object | no | — | `{"table_bytes":0,"directory_bytes":0}` | 引擎原文： |
| `artifact_limits.zip` | object | no | — | `{"member_count":0}` | 引擎原文： |
| `artifact_limits.tar` | object | no | — | `{"extended_header_bytes":0,"metadata_bytes":0}` | 引擎原文： |
| `artifact_limits.kubernetes_audit_log` | object | no | — | `{"line_bytes":0}` | 引擎原文： |
| `artifact_limits.expanded_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Application or package path |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted or complete returns the complete inspection Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for inventory views. |

#### `inspect_asset_catalog`

> Inspect compiled Assets.car metadata in an active Apple app bundle. Returns stable paginated catalog and rendition records with raw assetutil metadata and catalog digests; rendition bytes are not extracted.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。First metadata record |
| `limit` | integer | no | range: 1..10000 | `0` | 单页数量。Maximum records to return |
| `producer_limits` | object | no | — | `{"output_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..134217728 | `0` | 引擎原文： |

#### `inspect_deb_package`

> Inspect a local Debian .deb without installing it, running maintainer scripts, or contacting a mirror. Returns the ar container (magic, members, debian-binary version), control fields (Package, Version with epoch/revision, Architecture, Maintainer, relationships parsed into alternatives with operators and arch qualifiers), conffiles/md5sums presence and counts, maintainer-script interpreter lines and byte lengths, and a bounded data.tar file inventory with an md5sums path cross-check. gzip, zstd…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Debian .deb package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_ar_members` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum ar members to inventory (default 32) |
| `max_control_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum control.tar entries to inventory (default 4096) |
| `max_data_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum data.tar entries to inventory (default 4096) |
| `max_control_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum decompressed control.tar bytes (default 1 MiB) |
| `max_data_bytes` | integer | no | range: 1..268435456 | `0` | 引擎原文：Maximum decompressed data.tar bytes (default 32 MiB) |

#### `inspect_desktop_application`

> Identify runtime candidates and next probes in a local desktop app directory from bounded listings, headers and metadata. Recognizes .NET, Unity Mono/IL2CPP, Unreal, Godot, GameMaker and Electron, else native executables with Qt/SDL/MSVC markers; returns supporting paths and range hashes. Probes are ranked application-first and runtime facades are counted in deferred_probes. Default summary retains complete Evidence for inspect_analysis_view kind desktop-application; detail complete returns reta…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local installation directory |
| `max_entries` | integer | no | range: 1..100000 | `0` | 引擎原文：Maximum directory entries to examine; exhaustion leaves partial coverage |
| `max_probe_bytes` | integer | no | range: 4096..67108864 | `0` | 引擎原文：Maximum total bytes read from selected file ranges |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `inspect_erlang_beam`

> Inspect an Erlang BEAM IFF file without executing bytecode or requiring Erlang. Returns chunk byte ranges/digests, atoms, exports/imports/lambdas and Code header. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it, and an optional beam view selects collection rows in the first call. Reuse inspect_analysis_view kind beam for atoms/exports/imports/lambdas/chunks, exact names/indices/fields and paging. source_index scopes rows t…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local BEAM file |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_chunks` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum IFF chunks to examine; exceeding the budget fails without partial success |
| `max_atoms` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum atom-table entries to decode; exceeding the budget fails without partial success |
| `max_table_rows` | integer | no | range: 1..1048576 | `0` | 引擎原文：Maximum export, import and lambda rows combined (default 65536); exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"beam","names":[],"indices":[],"offset":0,"limit":0,"collection":"atoms"}` | 读取 Evidence 的视图选择器。JSON beam view; requires --detail summary and --evidence_output |

#### `inspect_evm_interface`

> Infer interface candidates from explicit local flat EVM bytecode using the bundled EVMole WASM engine. Select raw or hex encoding. Linux x64 profile; EOF-style EF00 containers are unsupported. Returns selectors, offsets, arguments and mutability candidates, not verified deployment or runtime behavior. Bytecode kind, hardfork and discovery completeness stay unknown. Default complete includes bytecode/full Evidence; detail summary retains it for inspect_analysis_view kind evm, facets functions/byt…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local bytecode carrier |
| `encoding` | string | yes | enum: raw, hex | `"raw"` | 引擎原文：Selected carrier representation |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `timeout_ms` | integer | no | range: 1..2147483647 | `0` | 本次调用的超时毫秒数。Deadline in milliseconds for the owned EVMole worker command (default 30000), not carrier acquisition or final reply reads. An integer from 1 to 2147483647 applies on the next call. Does not raise the separately selected producer_limits or the 256 MiB worker heap. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_go_binary`

> Read embedded Go compiler, module, dependency/replacement and build-setting metadata from a local ELF, PE or selected Mach-O slice without running it or requiring Go. include_string_literals: true adds inferred static UTF-8 literals; runtime use and dependency completeness remain unknown. Missing build info does not prove the image is not Go. Omitted detail returns artifact SHA-256, source ranges and original metadata within the agent result budget, else the retained summary; detail summary reta…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF, PE, thin Mach-O or universal Mach-O image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `include_string_literals` | boolean | no | — | `false` | 引擎原文：Also recover bounded inferred Go UTF-8 string literals from static (ptr, len) headers |
| `max_input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Stable input byte admission; does not raise report or parser budgets. Default 2147483648. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_report_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Complete normalized Go report byte admission; independent of MCP response delivery. Default 8388608. Positive safe integer, maximum 536870888; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_build_info_bytes` | integer | no | range: 1..402653166 | `0` | 引擎原文：Aggregate embedded Go build-info string bytes, including compiler version and framed module text. Default 1048576. Positive safe integer, maximum 402653166; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_header_search_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Cumulative Go build-info discovery bytes; overlapping search ranges consume work. Default 268435456. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_literals` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum returned inferred strings; requires include_string_literals: true. Default 2000. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_literal_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Largest inferred string candidate in bytes; requires include_string_literals: true. Default 4096. Positive safe integer, maximum 536870888; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Aggregate returned inferred string bytes; requires include_string_literals: true. Default 524288. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_header_scan_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Static string-header and candidate-byte scan work; requires include_string_literals: true. Default 67108864. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_string_candidates` | integer | no | range: 1..∞ | `0` | 引擎原文：Distinct static string candidates tracked before projection; requires include_string_literals: true. Default 100000. Positive safe integer, maximum 9007199254740991; byte maxima reflect runtime Buffer/string representability including base64 expansion. Applies on the next inspection without restart. |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete when it fits the agent result budget, otherwise the retained summary. complete returns all metadata inline; summary retains complete Evidence and returns build identity and counts for subsequent retained Go views. |

#### `inspect_gpu_code_objects`

> Inspect CUDA/HIP code objects in local ELF/PE, fatbins, CUBIN, PTX or Clang HIP bundles without GPU tools or target execution. Default inventory hashes the full file; analysis kernels decodes selected object_ids/targets, with object_ids requiring the inventory expected_sha256. IDs are positional within that digest. Returns distinct PTX/CUBIN/AMDGPU kernel declarations, encoded/decoded provenance and explicit partial/unknown coverage; unsupported compression retains encoded locations. Default sum…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF/PE, CUDA fatbin, CUBIN, PTX or HIP bundle |
| `analysis` | string | no | enum: inventory, kernels | `"inventory"` | 引擎原文：Inventory GPU targets or decode selected kernel metadata |
| `expected_sha256` | string | no | pattern: ^[0-9a-f]{64}$ | `""` | 引擎原文：Inventory SHA-256 as 64 lowercase hex digits; required with --object_ids |
| `object_ids` | array | no | — | `[]` | 引擎原文：JSON array of exact object IDs to decode |
| `targets` | array | no | — | `[]` | 引擎原文：JSON array of exact target declarations to decode |
| `max_object_bytes` | integer | no | range: 1..134217728 | `0` | 引擎原文：Maximum bytes per GPU object read or decoded buffer (default and maximum 134217728) |
| `max_work_bytes` | integer | no | range: 1..536870912 | `0` | 引擎原文：Maximum aggregate payload input, decoded output, native-section, and AMDGPU note/structure bytes per inspection (default and maximum 536870912) |
| `max_report_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum bytes for retained GPU report facts, PTX text, Clang directories, and CUDA temporary indexes (default and maximum 16777216) |
| `max_metadata_bytes` | integer | no | range: 1..8388608 | `0` | 引擎原文：Maximum AMDGPU ELF note and MessagePack metadata bytes (default and maximum 8388608) |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native ELF/PE section table or decoded section names (default 16777216, up to 536870912) |
| `max_parser_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum entries per Clang bundle directory, PTX kernel/parameter list, or AMDGPU container (default and maximum 65536) |
| `max_parser_visits` | integer | no | range: 1..262144 | `0` | 引擎原文：Maximum aggregate CUDA record/symbol visits or AMDGPU MessagePack values per code object (default and maximum 262144) |
| `max_token_bytes` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum bytes per Clang bundle ID, PTX token, or AMDGPU MessagePack scalar (default and maximum 65536) |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"ids":[],"targets":[],"offset":0,"limit":0,"collection":"objects"}` | 读取 Evidence 的视图选择器。JSON GPU object/kernel/PTX page selection; requires --detail summary and --evidence_output |

#### `inspect_il2cpp_metadata`

> Inspect Unity IL2CPP metadata versions 24/27/29/31/39, optionally linking a selected 64-bit little-endian Mach-O/PE/ELF binary without execution. Returns metadata tables and derived native method links; shared addresses retain every method, zero slots mean no-body, and unknown ownership/relocations stay unknown. Default summary retains complete Evidence for inspect_analysis_view kind il2cpp-metadata using parent_evidence_id, named collections, original indices, fields and pages. Unrequested nati…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local global-metadata.dat (version 24, 27, 29, 31 or 39) |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。summary (default) retains complete Evidence and returns identity and collection counts; complete returns every image, type, method, member, parameter and string-literal row inline |
| `binary_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `binary_architecture` | string | no | enum: arm64, amd64 | `"arm64"` | 引擎原文： |
| `generic_instances` | boolean | no | — | `false` | 引擎原文：Also link generic method instances (Type<Args>$$Method<Args>) and include them in --ghidra-seeds; needs --binary |
| `max_native_index_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Estimated bytes for an ELF --binary's relocated-pointer index (default 1073741824); raise when linking stops at this allowance; needs --binary |

#### `inspect_keyed_archive`

> Inspect one Foundation keyed archive plist in the active app bundle, written by NSKeyedArchiver or a subclass archiver such as SceneKit's SCNKeyedArchiver, as original object-table nodes, class descriptors, named roots, and UID edges; the result names the declared archiver. Preserves shared and cyclic references without instantiating classes. The path is relative to the bundle; root selection and object pagination preserve original identities.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Foundation plist archive or Apple app bundle |
| `root` | string | no | — | `""` | 引擎原文：Named $top archive root |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。First original object-table index |
| `limit` | integer | no | range: 1..20000 | `0` | 单页数量。Maximum object-table entries to return |

#### `inspect_labview_artifact`

> Inspect the RSRC container of a local LabVIEW artifact: a .vi/.ctl/.llb file, or a LabVIEW-built PE whose VI tree is stored in a resource. Returns artifact identity, container header facts, the LabVIEW version recorded by its vers block, and the block inventory with each section's coding and decoded byte count. zlib-coded sections are decoded for their byte count only; no section payload is returned. A missing block-diagram heap (BDH*) or front-panel heap (FPH*) is reported as an explicit limita…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local LabVIEW .vi/.ctl/.llb file or LabVIEW-built PE |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_maven_gradle_metadata`

> Inspect a local Maven pom.xml or Gradle .module metadata file as static bytes, without running Maven or Gradle, resolving a dependency tree, or contacting a repository. Returns artifact identity, coordinates as spelled, parent and property declarations, dependency and dependencyManagement rows (scope, type, optional, classifier, exclusions, BOM import), Gradle variants and rich versions, and unresolved property or parent-coordinate references as explicit unknowns. Classification is from content,…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Maven pom.xml or Gradle .module metadata file |
| `max_file_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum stable artifact bytes to read; exceeding the budget fails without partial success |
| `report_limits` | object | no | — | `{"dependency_rows":0,"variants":0,"exclusions":0,"unresolved_records":0,"xml_nodes":0}` | 引擎原文：Report expansion allowances for this call (positive counts): dependency_rows (dependency plus constraint rows), variants (Gradle variants), exclusions, unresolved_records (property-reference and coordinate-gap records), xml_nodes (POM XML nodes), repeated_variant_name_chars (variant-name characters repeated across rows). A refusal reports the field in details.limit. |
| `report_limits.dependency_rows` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `report_limits.variants` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `report_limits.exclusions` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `report_limits.unresolved_records` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `report_limits.xml_nodes` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `report_limits.repeated_variant_name_chars` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |

#### `inspect_model_artifact`

> Inspect GGUF v2/v3 or safetensors metadata and tensor declarations without loading weights or running inference. Default hash header commits only a prefix: full-file SHA-256 and Evidence subject remain unknown; hash full streams every byte for file identity. Tensor shapes/IDs/offsets are observed; textual types and totals are derived, with ambiguous layouts retaining unknown byte lengths. Metadata arrays are eight-element previews; scalar metadata is complete. Default summary retains complete Ev…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local model file, detected by content |
| `hash` | string | no | enum: header, full | `"header"` | 引擎原文：header reads declarations only; full additionally streams all bytes for SHA-256 |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"indices":[],"offset":0,"limit":0,"collection":"tensors","names":[]}` | 读取 Evidence 的视图选择器。JSON model page selection; requires --detail summary and --evidence_output |

#### `inspect_nuget_nupkg`

> Inspect a local NuGet .nupkg ZIP without restoring, executing, or contacting a feed. Returns package identity (id, version, authors, description), license and repository fields as present in the .nuspec, dependency groups with target frameworks and version ranges, and a ZIP contents inventory (entry names, sizes, encrypted flag, path-derived folder roles). Missing, ambiguous, or malformed .nuspec members succeed with inventory and explicit limitations. Encrypted members are listed and not extrac…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local NuGet .nupkg package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 268435456) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum ZIP entries to inventory; exceeding the budget fails without partial success |
| `max_nuspec_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum expanded bytes to decode for the .nuspec and the OPC _rels/.rels member; exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_oci_image_layout`

> Inspect a local OCI image-layout directory (oci-layout, index.json, blobs/) without unpacking a tar, decompressing layers, executing the image, or contacting a registry. Returns layout version, index entries (media type, digest, size, platform, annotations), nested indexes within a depth bound, image config facts (architecture/os/variant, created, author, User, Env names and values (null when include_env_values is false), Entrypoint, Cmd, WorkingDir, ExposedPorts, Volumes, Labels, StopSignal, ro…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local OCI image-layout directory |
| `include_env_values` | boolean | no | — | `false` | 引擎原文：Include config Env values; use --no-include-env-values to leave each value null and keep only the names |
| `max_json_bytes` | integer | no | range: 16..16777216 | `0` | 引擎原文：Maximum bytes to decode for one JSON document (oci-layout, index, manifest, or config; default 1 MiB) |
| `max_blob_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum bytes to hash for one referenced blob (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum directory entries to examine; exceeding the budget fails without partial success |
| `max_descriptors` | integer | no | range: 1..1048576 | `0` | 引擎原文：Maximum index, manifest and layer descriptors to decode across the layout, counted per reference so shared layers count once per manifest; exceeding the budget fails without partial success |
| `max_config_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum serialized bytes of config-derived image facts across the layout, counted once per image so a shared config counts once per manifest that uses it (default 64 MiB); exceeding the budget fails without partial success |
| `max_descriptor_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum bytes charged for descriptor text retained across the layout: index entry digests, media types, platforms and annotations, accepted subject, config and layer digests and media types counted once per referencing manifest or index, the digest text findings retain for rejected descriptors, and the unknown media types findings quote from a document's own mediaType. Annotations are charged as s… |
| `max_index_depth` | integer | no | range: 1..8 | `0` | 引擎原文：Maximum nested index depth, counting the top-level index.json as depth 0 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_packet_capture`

> Extract caller-selected TShark fields from a saved packet capture, with display filters, decode-as rules and pass mode preserved. Returns frame numbers, repeated values, coverage and diagnostics; use inspect_pcap_capture for a prepared endpoint/DNS/TLS/HTTP summary. Defaults to 50 matching frames; match_offset/match_limit page output and null requests all remaining. packet_limit counts input packets before filtering; output paging does not shorten dissection or reassembly. Requires Linux, prlimi…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local packet capture |
| `fields` | array | yes | — | `[]` | 引擎原文：TShark field names to return, e.g. ip.addr, usb.endpoint_address, btatt.opcode; frame.number is always included |
| `display_filter` | string \| null | no | — | `""` | 引擎原文：Optional Wireshark display filter (-Y), applied within the read limit |
| `decode_as` | array | no | — | `[]` | 引擎原文：Explicit TShark decode-as selections, e.g. tcp.port==8888,http |
| `packet_limit` | integer \| null | no | — | `0` | 引擎原文：Maximum input packets to read before filtering; omitted scans to EOF within resource limits |
| `two_pass` | boolean | no | — | `false` | 引擎原文：Use two-pass analysis for fields requiring later packets; false requests a single pass |
| `match_offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Skip this many matching packets after filtering |
| `match_limit` | integer \| null | no | — | `0` | 引擎原文：Returned matching frames per page; default 50 |

#### `inspect_packet_fields`

> Find protocols or field definitions registered in installed TShark 4.x. kind defaults to protocols; use fields with an optional exact protocol abbreviation, then pass selected names to inspect_packet_capture. query is a case-insensitive literal substring. Returns definitions, duplicate registrations, source lines, tool identity and coverage; offset/limit pages matches (default 50; null means all remaining). Requires Linux, prlimit and TShark on PATH or absolute REA_TSHARK_COMMAND. Each call rere…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0,"cpu_seconds":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `kind` | string | no | enum: protocols, fields | `"protocols"` | 引擎原文：Return protocol registrations or field definitions |
| `protocol` | string \| null | no | — | `""` | 引擎原文：Exact protocol abbreviation; selects that protocol or its registered fields |
| `query` | string | no | — | `""` | 引擎原文：Case-insensitive literal substring in name, abbreviation or field description |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Number of matching records to skip |
| `limit` | integer \| null | no | — | `0` | 单页数量。Maximum matching records to return; defaults to 50 |

#### `inspect_python_pyc`

> Inspect local CPython 3.7–3.15 .pyc headers and nested code objects without executing bytecode, invoking Python or recovering source. Returns pinned version/header fields, names, constant summaries and bytecode lengths/digests; nested_code links code constants, not runtime calls. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind python-pyc, collection code_objects, with exact names/indices/fiel…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_file_bytes` | integer | no | range: 16..67108864 | `0` | 引擎原文：Maximum selected file size in bytes; exceeding the budget fails without partial success |
| `max_objects` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum marshal objects to examine; exceeding the budget fails without partial success |
| `max_depth` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum marshal nesting depth; exceeding the budget fails without partial success |
| `max_string_bytes` | integer | no | range: 1..8388608 | `0` | 引擎原文：Maximum bytes retained for one marshal string or byte string; exceeding the budget fails without partial success |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local CPython .pyc file |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{"kind":"python-pyc","collection":"code_objects","names":[],"indices":[],"fields":[]}` | 读取 Evidence 的视图选择器。JSON python-pyc view; requires --detail summary and --evidence_output |
| `view.kind` | string | yes | enum: python-pyc | `"python-pyc"` | 引擎原文：Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `view.collection` | string | yes | enum: code_objects | `"code_objects"` | 引擎原文： |
| `view.names` | array | no | — | `[]` | 引擎原文： |
| `view.indices` | array | no | — | `[]` | 引擎原文： |
| `view.fields` | array | no | — | `[]` | 引擎原文：TShark field names to return, e.g. ip.addr, usb.endpoint_address, btatt.opcode; frame.number is always included |
| `view.offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Zero-based starting index in PID order; defaults to 0 |
| `view.limit` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `inspect_rust_binary`

> Read the embedded cargo-auditable crate dependencies of a local ELF, PE, selected Mach-O slice or WebAssembly core module without running it or requiring Rust. Returns artifact identity, source ranges, ordered packages and dependency edges. Missing metadata does not prove no dependencies; a rustc commit from an observed source path is inferred. Omitted detail returns the report within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind rus…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF, PE, thin or universal Mach-O, or WebAssembly core-module image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_wasm_sections` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum WebAssembly sections to walk (default 65536); each costs a frame read |
| `max_rustc_hashes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum distinct inferred compiler paths to retain (default 64). Omitted paths leave compiler coverage partial without discarding dependency facts. Raise this value on the next call to recover a larger prefix; complete-report byte admission still applies. |
| `max_compressed_dependency_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum bytes of the compressed .dep-v0 zlib stream. Default 1048576, from 1 to 9007199254740991. Applies on the next call. |
| `max_inflated_dependency_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Maximum inflated dependency JSON bytes. The admitted length is also bounded by max_dependency_inflate_ratio times the consumed compressed stream. Default 8388608, from 1 to 536870888. Applies on the next call. |
| `max_dependency_inflate_ratio` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum inflated-to-consumed-compressed length ratio for dependency JSON. Default 64, from 1 to 9007199254740991. Applies on the next call. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Default complete; a view selects compact delivery with --evidence_output |
| `view` | object | no | — | `{"indices":[],"offset":0,"limit":0,"collection":"packages","names":[]}` | 读取 Evidence 的视图选择器。JSON package or edge selection; retains complete Evidence with --evidence_output |

#### `inspect_signal_decoders`

> List installed sigrok decoder IDs/names, or supply an exact decoder ID to inspect its channel/option help. Use returned IDs/options with decode_signal_recording. query matches a case-insensitive literal substring; offset/limit pages matches (default 50; null means all remaining). Returns original help lines, coverage and current tool identity. Requires Linux, REA_SIGROK_COMMAND and prlimit. Each call probes again; decoder modules are trusted but not fully fingerprinted. No recording, target, har…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `producer_limits` | object | no | — | `{"output_bytes":0,"command_timeout_ms":0,"address_space_bytes":0,"file_bytes":0,"cpu_seconds":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `decoder` | string \| null | no | — | `""` | 引擎原文：Exact installed decoder ID for help; null searches the decoder catalog |
| `query` | string | no | — | `""` | 引擎原文：Case-insensitive literal substring in decoder ID/name or help lines; empty selects all |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Number of matching decoders or help lines to skip |
| `limit` | integer \| null | no | — | `0` | 单页数量。Maximum matching decoders or help lines to return; defaults to 50 |

#### `inspect_sqlite_database`

> Inspect a local SQLite snapshot and sibling WAL without modifying them. Returns their SHA-256 and schema inventory; select an exact ordinary table and columns for rows (default 20), or schema_scope database for expanded schema. row_offset pages a stated rowid/primary-key order while database/WAL digests match. A declared rowid alias can supply the order if all built-in aliases are shadowed. Values preserve 64-bit integers, text bytes and blobs with explicit truncation. Needs DatabaseSync.limits,…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `table` | string | no | — | `""` | 引擎原文：Exact ordinary table name to read |
| `columns` | array | no | — | `[]` | 引擎原文： |
| `schema_scope` | string | no | enum: inventory, selected_table, database | `"inventory"` | 引擎原文：Compact inventory by default, or selected-table details when table is supplied; database requests full schema |
| `row_limit` | integer | no | range: 1..∞ | `0` | 引擎原文：Positive safe integer row count; default 20; requires table |
| `row_offset` | integer | no | range: 0..∞ | `0` | 引擎原文：Non-negative safe integer rows to skip before the window; default 0; requires table |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local SQLite database snapshot |
| `worker_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for worker startup, queries and reply writing (default 30000), not snapshot acquisition or the whole call. Allow client headroom for acquisition, reply reads, cleanup and delivery. Fixed byte/heap limits do not change. |
| `producer_limits` | object | no | — | `{"input_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |

#### `inspect_v8_code_cache`

> Inspect a local bytenode .jsc or compatible V8 code-cache container as static bytes, without V8, bytenode, child processes or decompilation. Returns artifact identity, header words with confirmed/inferred roles, producer family, recorded source length, payload identity and printable sequences with file ranges. Only pinned header/magic and exact payload-length layouts are admitted; unknown or malformed layouts fail, not partial-parse. Most header roles are version-dependent inferences, not a fixe…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local V8 code cache (.jsc) file |
| `max_file_bytes` | integer | no | range: 36..67108864 | `0` | 引擎原文：Maximum stable artifact bytes to read; exceeding the budget fails without partial success |
| `max_strings` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum embedded byte-pattern observations to report; exceeding the budget fails without partial success |
| `min_string_bytes` | integer | no | range: 4..256 | `0` | 引擎原文：Shortest printable run reported as one observation |

#### `inspect_vsix_package`

> Inspect a local VS Code .vsix ZIP without installing, executing, or contacting a marketplace. Returns package identity from extension.vsixmanifest and extension/package.json with any disagreement, engine range, target platform, entry points and whether each resolves to a member, activation events (with * and onStartupFinished flagged as eager), a contributes summary, declared dependencies and pack members, untrusted/virtual workspace capabilities, API proposals, assets, a ZIP inventory with coun…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local VS Code .vsix package |
| `max_file_bytes` | integer | no | range: 16..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum ZIP entries to inventory; exceeding the budget fails without partial success |
| `max_manifest_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum expanded bytes to decode for extension.vsixmanifest and extension/package.json; exceeding the budget fails without partial success |
| `max_member_bytes` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum expanded bytes hashed for one native addon, wasm, executable, shell script, or nested archive; exceeding the budget lists the member without a digest |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_wasm_artifact`

> Validate and inspect local WASM with caller-supplied WABT >=1.0.42 <1.1.0 (verified with 1.0.42), without executing it or fetching dependencies. Returns artifact SHA-256, sections, import/export WAT forms and decoded WAT; custom-section interpretation warnings do not invalidate the core module. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind wasm using normalized_result.parent_evidence_id, wi…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local WASM artifact |
| `glue_paths` | array | no | — | `[]` | 引擎原文：Selected local JavaScript glue paths |
| `candidate_paths` | array | no | — | `[]` | 引擎原文：Explicit local WASM candidates |
| `max_artifact_paths` | integer | no | range: 1..4294967295 | `0` | 引擎原文：Maximum paths in each auxiliary glue/candidate selection (default 16, range 1..4294967295, the runtime Array-length ceiling). Admission occurs before reading files or starting WABT. Applies to the next inspection without restart; byte budgets remain independent. |
| `max_interface_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Typed interface representation admission in bytes (default 33554432, range 1..536870888; maximum follows the runtime string ceiling). Applies on the next inspection or comparison without restart. Raising this does not restore facts omitted from previously produced partial Evidence; inspect again with a larger producer budget first. |
| `max_input_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Maximum bytes per selected module, candidate or glue file in bytes (default 8388608; maximum 536870888, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `max_tool_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum bytes per caller-supplied WABT executable in bytes (default 67108864; maximum 9007199254740991, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `max_output_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文：Combined retained stdout/stderr per WABT command in bytes (default 33554432; maximum 536870888, the runtime representation limit). Applies to the next inspection; no restart. Does not raise the other byte budgets, command deadline, client receive budget or available host memory. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for each WABT version/analysis command (default 30000), not the whole inspection. Allow additional client time for all commands, file checks and cleanup. Does not raise max_input_bytes, max_tool_bytes or max_output_bytes. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_yara_matches`

> Scan one local file with caller-supplied YARA rule files using the installed yara command (REA_YARA_COMMAND or yara on PATH). The file is read, never executed; REA bundles no rules and downloads nothing. Returns matching rules with tags, metadata and string match offsets, bound to the file SHA-256 and each rule file SHA-256. String matches beyond max_matches are counted and coverage is partial. Rule compile errors are input errors naming the rule file. command_timeout_ms, max_output_bytes and ma…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local file to scan |
| `rule_paths` | array | yes | — | `[]` | 引擎原文：Local YARA rule source files |
| `fast_scan` | boolean | no | — | `false` | 引擎原文：Pass yara --fast-scan: stop at the first match of each string, so string match counts are lower bounds |
| `max_matches` | integer | no | range: 1..100000 | `0` | 引擎原文：String matches retained inline across all rules; later matches are counted but not listed (default 256, range 1..100000). Overrides yara.max_matches for this call. |
| `max_output_bytes` | integer | no | range: 4096..1073741824 | `0` | 引擎原文：Bytes of yara stdout parsed, and of stderr retained; exceeding it stops the scan (default 67108864, range 4096..1073741824). Overrides yara.max_output_bytes for this call. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for the yara command (default 60000, range 1..2147483647). Overrides yara.command_timeout_ms for this call. |
| `max_file_bytes` | integer | no | range: 1..68719476736 | `0` | 引擎原文：Largest scanned file or rule file admitted (default 2147483648 bytes) |

#### `trace_dylib_resolution`

> Trace how dyld would resolve each Mach-O dylib load for the active Mach-O, or for every executable in the active .app bundle (the main app, XPC services, extensions, login items, helpers). Expands @executable_path, @loader_path, and @rpath through each process's LC_RPATH stack in dependents-first load order, and reports every candidate path with its outcome, the resolved image and digest, weak, re-export, upward, and lazy-load flags, including LC_LAZY_LOAD_DYLIB_INFO linkedit payloads, and deriv…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `roots` | array | no | — | `[]` | 引擎原文： |
| `architecture` | string | no | enum: arm64, arm64e, x86_64 | `"arm64"` | CPU 架构。Trace only this slice of each root |

### 工具族: 浏览器（browser）

#### `analyze_web_bundle`

> Recover a static chunk graph, route/endpoint candidates, vendor fingerprints and page-declared WebMCP metadata from JavaScript on one selected CDP page. May fetch source maps only from the target origin or explicitly selected origins; application JavaScript is not executed. detail summary retains complete Evidence; view {kind: "web-bundle", collection: "endpoints"} selects endpoint rows, and javascript-routes views select route patterns/occurrences/sources/unknowns. Read later pages with inspect…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文：Literal loopback CDP endpoint: http://127.0.0.1:PORT, or ws://127.0.0.1:PORT/devtools/browser/ID. |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | — | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | 引擎原文：Exact CDP target identifier selected from the endpoint's target listing. |
| `command_timeout_ms` | integer | no | — | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | — | `0` | 引擎原文：Observation duration in milliseconds |
| `include_accessibility_text` | boolean | no | — | `false` | 引擎原文：Whether to include accessibility text in the result. |
| `include_console_text` | boolean | no | — | `false` | 引擎原文：Whether to include console text in the result. |
| `include_json_body_shapes` | boolean | no | — | `false` | 引擎原文：Whether to include json body shapes in the result. |
| `include_websocket_shapes` | boolean | no | — | `false` | 引擎原文：Whether to include websocket shapes in the result. |
| `include_storage_keys` | boolean | no | — | `false` | 引擎原文：Whether to include storage keys in the result. |
| `include_storage_fingerprints` | boolean | no | — | `false` | 引擎原文：Whether to include storage fingerprints in the result. |
| `include_script_sources` | boolean | no | — | `false` | 引擎原文：Whether to include script sources in the result. |
| `fetch_source_maps` | boolean | no | — | `false` | 引擎原文：Fetch source maps referenced by captured scripts |
| `semantic_precision` | object | no | — | `{}` | 引擎原文：Per-script semantic evaluator budgets; omitted fields preserve defaults. Independent of worker memory, deadlines and reply budgets. |
| `source_map_limits` | object | no | — | `{}` | 引擎原文：Source-map fetch/representation and decoder admission for this call. Omitted fields keep existing defaults; no restart required. |
| `max_heap_mb` | integer | no | — | `0` | 引擎原文：Heap phase: maximum V8 old-space for the isolated inert-script analyzer, in MiB (default 1024, range 128..16384). Omitted means 1024 and applies on the next call. This is not a total process RSS limit, not analysis_timeout_ms, and not total_analysis_timeout_ms. Bun ignores V8 flags; Windows Bun uses an owned process commit limit plus a 512 MiB runtime reserve, while other Bun hosts have no enforce… |
| `analysis_timeout_ms` | integer | no | — | `0` | 每个源的超时毫秒数。Per-script deadline phase: maximum startup, analysis and result transfer time for one captured script, in milliseconds (default 30000, range 1..2147483647). Omitted means 30000. deadlineExpired for one script is not total_analysis_timeout_ms. A per-script value above the effective total is rejected. Timed-out scripts are explicit unknowns and other scripts may still be analyzed. Applies on the nex… |
| `total_analysis_timeout_ms` | integer | no | — | `0` | 引擎原文：Total analysis deadline phase: maximum time for all captured-script analysis, in milliseconds (default 300000, range 1..2147483647). Omitted means 300000. This is not the per-script analysis_timeout_ms, not capture, and not source-map fetch. A per-script timeout above this total is rejected. Unstarted scripts remain explicit unknowns. Applies on the next call. |
| `source_map_fetch_timeout_ms` | integer | no | — | `0` | 引擎原文：Source-map fetch deadline in milliseconds (default 30000). Omitted means 30000 and applies on the next fetch. After response cleanup completes, a fetch overrun is an item limitation (fetch_failed), not a thrown analysis timeout. Pending or failed response cleanup is reported as an error with its retained owner. Response/representation and decoder budgets are independent source_map_limits fields. |
| `detail` | string | no | — | `""` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{}` | 读取 Evidence 的视图选择器。JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `capture_browser_scenario`

> Drive a browser scenario when passive observation cannot exercise the app. Launch the selected executable or connect to a loopback CDP target; actions can change application state and make network requests. Supply browser, start_url and actions, e.g. {browser:{mode:"launch",executable_path:"/opt/chromium/chrome"},start_url:{url:"https://app.example.test/"},actions:[{step_id:"settle",action:"wait_for_timeout",duration_ms:250}]}. Empty storage and a URL-only final capture are defaults. Request act…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `browser` | object | yes | — | `{}` | 引擎原文：Required launch/connect selection. Launch uses the selected executable and an owned temporary profile; connect uses one loopback CDP endpoint and target. |
| `start_url` | object | yes | — | `{}` | 引擎原文：Required initial HTTP(S) URL. Ordinary query values and fragments may be inline. Use structured query entries to supply declared secrets. |
| `environment` | object | no | — | `{}` | 引擎原文：Optional deterministic browser settings. Defaults to 1280x720, en-US, UTC, light mode, reduced motion, and blocked service workers. |
| `actions` | array | yes | — | `[]` | 引擎原文：Required sequence of explicit browser actions. |
| `storage` | object | no | — | `{}` | 引擎原文：Optional initial cookies, local storage, or session storage. Select each cookie destination and each storage origin directly. Defaults to empty. |
| `secrets` | array | no | — | `[]` | 引擎原文：Optional environment-variable references for values used in actions, URLs, storage, or replay, and for redacting matching observed text. Secret values are never supplied inline. |
| `capture` | object | no | — | `{}` | 引擎原文：Optional retained artifacts and event families. Defaults to only a final sanitized URL; request screenshots, DOM, accessibility, history, storage, and event capture explicitly. |
| `command_timeout_ms` | integer | no | — | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `detail` | string | no | — | `""` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `capture_web_screenshot`

> Capture the current visible viewport of one configured page as an inline, content-addressed PNG artifact. The operation never scrolls, navigates, or evaluates page JavaScript.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |

#### `compare_web_captures`

> Compare two passive page inspections or two recorded browser scenarios. For passive captures, pass before/after with each inspect_web_page capture in inspection and an optional discover_webmcp_tools result in webmcp. For scenarios, pass before_scenario/after_scenario capture_browser_scenario results; use exactly one input group. Each capture is its complete normalized_result or {kind: "retained-evidence", evidence_id} naming the retained producer Evidence or its inspect_analysis_view summary, so…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `before` | object | no | — | `{"inspection":{"kind":"retained-evidence","evidence_id":""},"webmcp":{"kind":"retained-evidence","evidence_id":""}}` | 引擎原文： |
| `before.inspection` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `before.webmcp` | object \| null | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `after` | object | no | — | `{"inspection":{"kind":"retained-evidence","evidence_id":""},"webmcp":{"kind":"retained-evidence","evidence_id":""}}` | 引擎原文： |
| `after.inspection` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `after.webmcp` | object \| null | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `before_scenario` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `after_scenario` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `normalization` | object | no | — | `{"rules":[]}` | 引擎原文： |
| `normalization.rules` | array | no | — | `[]` | 引擎原文： |

#### `compare_web_screenshots`

> Compare two self-verifying PNG screenshot artifacts with local pixel metrics. Returns exact changed-pixel ratios and channel deltas without OCR or external services.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `before` | object | yes | — | `{"sha256":"","bytes":0,"media_type":"image/png","data_base64":""}` | 引擎原文： |
| `before.sha256` | string | yes | pattern: ^[0-9a-f]{64}$ | `""` | 引擎原文： |
| `before.bytes` | integer | yes | range: 1..∞ | `0` | 引擎原文： |
| `before.media_type` | string | yes | enum: image/png | `"image/png"` | 引擎原文： |
| `before.data_base64` | string | yes | — | `""` | 引擎原文： |
| `after` | object | yes | — | `{"sha256":"","bytes":0,"media_type":"image/png","data_base64":""}` | 引擎原文： |
| `after.sha256` | string | yes | pattern: ^[0-9a-f]{64}$ | `""` | 引擎原文： |
| `after.bytes` | integer | yes | range: 1..∞ | `0` | 引擎原文： |
| `after.media_type` | string | yes | enum: image/png | `"image/png"` | 引擎原文： |
| `after.data_base64` | string | yes | — | `""` | 引擎原文： |
| `channel_threshold` | integer | no | range: 0..255 | `0` | 引擎原文：Per-channel difference threshold for changed pixels |

#### `discover_webmcp_tools`

> Passively inventory every page-registered WebMCP tool and its complete structural input-schema summary using the experimental CDP WebMCP domain. Metadata is page-declared-untrusted; REA never registers or invokes discovered tools.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `observation_ms` | integer | no | range: 0..∞ | `0` | 引擎原文：Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |

#### `inspect_web_event_listeners`

> Inspect listeners registered directly on the first main-document CSS match in one selected CDP page. Returns event flags, native callback locations, source ownership and exact script text/digests inline. Does not dispatch events, evaluate JavaScript or invoke handlers. Delegated ancestor/framework listeners and execution history remain unknown. Releases REA's object group and transport, preserving the external page.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `selector` | string | yes | — | `""` | 引擎原文：Native CSS selector; inspect the first main-document match |

#### `inspect_web_network_capture`

> Inspect a saved local HAR 1.2, mitmproxy, Fiddler SAZ or supported aioquic qlog capture without contacting recorded URLs. Returns source-linked records, preserved producer fields, precise numbers, exposed bytes and explicit coverage/limitations; transport credentials and explicitly marked sensitive values are excluded; HAR header, query and body member names that look like credentials and hold a retained value are counted in a limitation by pointer, never by value. Use inspect_web_page for a liv…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `capture_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `format` | string | yes | enum: har, mitmproxy, saz, qlog | `"har"` | 声明的输入格式。Producer capture format |
| `record_ordinals` | array | no | — | `[]` | 引擎原文： |
| `max_input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Complete capture, expanded SAZ member and protobuf descriptor admission in bytes (default 33554432); applies to the next call without restart. Does not raise worker heap, reply or client limits. |
| `max_reply_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Complete decoder reply and protobuf working representation allowance in bytes (default 100663296); applies to the next call without restart. Record selection occurs after complete decoding. Does not raise worker heap or client receive limits. |
| `max_nesting_depth` | integer | no | range: 1..996 | `0` | 引擎原文：Capture/parser nesting allowance (default 64, maximum 996, reserving the enclosing reply/Evidence levels within REA JSON representation); applies on the next call without restart. Does not make malformed or unsupported structures valid. |
| `protobuf` | object | no | — | `{"framing":"auto","body_pointers":[],"schema":{"descriptor_set_path":"","message_type":""}}` | 引擎原文： |
| `protobuf.framing` | string | no | enum: auto, raw, grpc, grpc-web, grpc-web-text | `"auto"` | 引擎原文： |
| `protobuf.body_pointers` | array | no | — | `[]` | 引擎原文： |
| `protobuf.schema` | object | no | — | `{"descriptor_set_path":"","message_type":""}` | 引擎原文： |
| `sensitive_values` | array | no | — | `[]` | 引擎原文： |
| `capture_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Capture wall-clock deadline in milliseconds (default 30000), from decoder start through process exit. Omitted means 30000 and applies on the next capture. deadlineExpired returns no partial capture. Does not raise the separately selected max_input_bytes, max_reply_bytes or max_nesting_depth budgets. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_web_page`

> Passively inspect one selected page target through CDP without evaluating JavaScript, navigating, clicking, closing, or mutating the page. If no origin filter is supplied, capture is scoped to the target's current origin. Returns DOM structure, accessibility, scripts, resources, attach-window network and console metadata, workers, and redacted storage inventory as Evidence. Omitted detail returns the capture inline when it fits the agent result budget, else retains it and returns counts; page do…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | range: 0..∞ | `0` | 引擎原文：Observation duration in milliseconds |
| `include_accessibility_text` | boolean | no | — | `false` | 引擎原文：Include accessibility text |
| `include_console_text` | boolean | no | — | `false` | 引擎原文：Include console message text |
| `include_json_body_shapes` | boolean | no | — | `false` | 引擎原文：Include structural shapes of JSON response bodies |
| `include_websocket_shapes` | boolean | no | — | `false` | 引擎原文：Include structural shapes of WebSocket payloads |
| `include_storage_keys` | boolean | no | — | `false` | 引擎原文：Include storage key names without values |
| `include_storage_fingerprints` | boolean | no | — | `false` | 引擎原文：Include content-derived storage fingerprints |
| `include_script_sources` | boolean | no | — | `false` | 引擎原文：Include JavaScript source text |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_browser_targets`

> List pages exposed by one loopback Chrome DevTools Protocol endpoint, optionally filtered by exact origin. Returns target IDs and URLs; query values and fragments are preserved, with URL userinfo credentials removed. Use a returned target ID with inspect_web_page. discovery_timeout_ms controls discovery; command_timeout_ms does not apply. Browser-socket endpoints remain shared by the active browser provider until it closes or target-session cleanup is unconfirmed; cancellation/deadline on a clea…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |

#### `observe_web_execution`

> Instrument one selected CDP page for a finite, externally driven precise coverage window. Resets execution counters and prevents optimized execution until stopped. Returns complete nested UTF-16 ranges/counts, independently hashed script text and request initiator associations by session script ID. Does not navigate, click, evaluate selected code or close the externally owned page. Navigation ends document-scoped collection; workers and UI causality remain outside this claim. Emits an actual arm…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `observation_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Observation duration in milliseconds |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `observe_web_session`

> Arm a CDP observation window of the requested duration while the user operates the page. By default it follows the selected target's current origin; an explicit origin list controls which origins may be retained. Records navigation, redirect, lifecycle, and failure events.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `allowed_origins` | array | no | — | `[]` | 引擎原文：Optional exact-origin filter |
| `discovery_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Loopback CDP HTTP discovery per-response deadline and browser-socket handshake plus discovery (Browser.getVersion, Target.getTargets) deadline in milliseconds (default 10000). Omitted means 10000 and applies on the next call. Separate from command_timeout_ms, the caller observation window, and the 5000 ms cleanup grace. Does not raise the fixed HTTP discovery document or WebSocket protocol byte bu… |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `observation_ms` | integer | no | range: 1..∞ | `0` | 引擎原文：Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `timeline_retained_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Byte allowance for armed timeline rows on this call. Omitted uses browser.timeline_retained_bytes. |

### 工具族: 直接命令（direct）

#### `address_name`

> Resolve the primary analyzed name at a code or data address. Headless providers require an explicit address; GUI providers may default to their current cursor. Null means the provider has no primary name at that address.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `address_to_file_offset`

> Map one provider-normalized virtual address to its original nonnegative file offset. The mapping is for that address; it does not imply a contiguous file range or that analyzed memory bytes equal file bytes. Hopper verifies the original bytes against the selected executable digest and translates FAT image-relative offsets using the loaded header. Results preserve the provider coordinate, image base, and source path. Unmapped addresses fail explicitly; changed or unavailable sources return typed …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Exact provider memory address |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `annotate_native_function`

> Atomically rename one function, set its prototype and/or change entry comments, verify readback, and return its refreshed complete dossier. signature is a C prototype over types the database holds, e.g. `double f(struct session *s, unsigned mask)`; it makes pseudocode use those parameter and field names. Its function name is a placeholder (rename with name); add missing types with define_native_data_types first. Ghidra resolves interior addresses to function entries; use procedure_address to sel…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Function name or address; Ghidra resolves interior addresses to the containing function and edits its entry |
| `name` | string | no | — | `""` | 引擎原文：Analyst function name |
| `comment` | string | no | — | `""` | 引擎原文：Regular entry comment; empty text clears it |
| `inline_comment` | string | no | — | `""` | 引擎原文：Inline entry comment; empty text clears it |
| `signature` | string | no | — | `""` | 引擎原文：C prototype using existing database types; its function name is a placeholder |
| `signature_max_utf16` | integer | no | range: 16..4096 | `0` | 引擎原文：Longest signature to parse, in UTF-16 code units (default 2048); the C parser cannot be cancelled |
| `parenthesis_max_depth` | integer | no | range: 1..12 | `0` | 引擎原文：Deepest parenthesis nesting to parse (default 8) |

#### `comment`

> Read the regular analysis comment at an explicit address, or the current cursor where supported. Returns null when absent; use set_comment to write one.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `current_address`

> Return Hopper's current cursor address for the selected document. Use only for interactive navigation state; prefer explicit addresses in reproducible investigations.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `current_document`

> Return the document currently selected by REA's Hopper bridge.

_该工具没有参数，传 `{}`。_

#### `current_procedure`

> Return the analyzed procedure containing Hopper's current cursor. This uses GUI cursor state and is not a procedure-name lookup.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `define_native_data_types`

> Add caller-authored C struct, union, enum and typedef definitions to the analysis database, e.g. declarations `struct session { int id; struct session *next; };`, so annotate_native_function signatures can use them. All are stored or none; a name the database already holds is refused, never replaced. Returns each type's id for inspect_native_data_type, which reports source caller-defined. Changes analysis metadata, never executable bytes; persistence follows annotate_native_function. Windows P0 …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `declarations` | string | yes | — | `""` | 引擎原文：C type definitions; existing type names are refused |
| `declarations_max_utf16` | integer | no | range: 16..8192 | `0` | 引擎原文：Longest declarations text to parse, in UTF-16 code units (default 4096); the C parser cannot be cancelled |

#### `goto_address`

> Move Hopper's GUI cursor to a mapped address and return the observed cursor address. Interior coordinates snap to the containing analyzed object's start. Unmapped destinations fail without moving the cursor. This changes navigation state but not analysis data; use explicit-address tools for headless workflows.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `inline_comment`

> Read the inline instruction comment at an explicit address, or the current cursor where supported. Returns null when absent; use set_inline_comment to write one.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `inspect_native_data_type`

> Inspect one recovered or caller-defined type by exact database category path or defined typed data address. Returns observed size, alignment, packing, fields, bitfields, enum values, and child type identities; source-level authority and flexible-tail semantics remain unknown unless substantiated.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `type` | string | no | — | `""` | 引擎原文：Exact database type category path. Supply exactly one of --type or --address. |
| `address` | string | no | — | `""` | 地址。Exact native address. Supply exactly one of --type or --address. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `inspect_native_instruction`

> Inspect bytes, mnemonic, operand tokens, flow and typed incoming/outgoing references at one code/data address. Ghidra preserves the query and separately reports a containing listed instruction/data object; unlisted memory is not decoded. References do not establish runtime access, and token-only operands do not establish memory decomposition. Use inspect_native_data_type at a data object's start for layout, without inferring a selected field. Retained references use inspect_analysis_view kind na…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Exact native address |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `inspect_native_load_image`

> Inspect provider source digests, loaded mappings, relocations, entries and register context without executing or changing the target. Independent snapshot checks support DOS MZ, selected COM, raw binaries and GameCube DOL; other formats retain observations with unsupported verification. Relocation symbols do not prove runtime binding. detail summary retains complete Evidence for inspect_analysis_view kind native-load-image, collection source_files/mappings/relocations/entry_points/entry_context/…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_bookmarks`

> List every bookmark in the selected Hopper document as address and name pairs; unnamed bookmarks retain a null name. Use bookmarks as analyst-authored navigation aids; this does not discover code references.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `list_documents`

> List provider program or document identities. Hopper may expose several documents; a Ghidra headless session contains exactly its one imported Program.

_该工具没有参数，传 `{}`。_

#### `list_names`

> List every analyzed memory and external symbol as address/value pairs. Provider metadata distinguishes Ghidra primary, dynamic, external, type, and source facts when available. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent result budget, else the retained summary.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_procedures`

> List every analyzed procedure as address/value pairs after provider analysis. Ghidra metadata distinguishes thunks and external functions; use returned addresses in later function operations. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent result budget, else the retained summary.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `list_segments`

> List segments or memory blocks using exclusive end addresses. Ghidra reports block permissions, address space, image base, initialization, and overlay facts; Hopper marks unavailable permissions explicitly.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `list_strings`

> List every provider-reported string object or candidate, or filter to one address, as address/value pairs with encoding, terminator status, and byte length when available. Hopper reads complete typed objects and retains its original display text as provider_value; long literals may span adjacent unterminated objects. Kuna scans mapped printable sequences of at least five characters, including unterminated fragments; references are not computed. Select detail summary for counts and retained nativ…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `next_address`

> Return the next analyzed object address after an explicit address or current cursor. This is a navigation primitive, not instruction-flow or CFG analysis.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `prev_address`

> Return the previous analyzed object start before an explicit address or current cursor. This is a navigation primitive and may fail at document boundaries; data objects and instructions remain distinct from control flow.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |

#### `procedure_address`

> Resolve an unambiguous procedure symbol name or provider-normalized address to its canonical entry address. External address spaces remain explicit. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_assembly`

> Return assembly for one analyzed procedure identified by symbol or hexadecimal address. Use when pseudocode loses calling-convention or instruction-level detail; output is currently returned as one unpaginated string. Ghidra terminal-call assumptions that may cut the analyzed body are reported in Evidence limitations.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `procedure_callees`

> Return the provider's resolved direct callees for one procedure identified by symbol or address. Unresolved indirect calls may be absent; use analyze_function and typed references to preserve available edge uncertainty. Ghidra terminal-call assumptions that may cut the analyzed body are reported in Evidence limitations. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_callers`

> Return the provider's resolved direct callers for one procedure identified by symbol or address. For a symbol or address outside every procedure, such as an import or its address-table slot, returns the procedures containing its recorded references. A name resolves the same way in find_xrefs_to_name, xrefs and these procedure tools: an exact observed name, or an import by its imported or library-qualified name where the provider reports the library. Results reflect completed static analysis and …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_info`

> Return provider metadata for one procedure identified by symbol or address: entrypoint, signature, locals, size, block count, and complete inclusive body ranges when observed. Extents reflect the provider's analyzed body; Ghidra terminal-call assumptions that may cut it are reported in Evidence limitations. Hopper locals preserve observed names and signed stack displacements; source types remain unknown. Body byte count and enclosing span remain distinct; unavailable extent is explicit.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `procedure_pseudo_code`

> Decompile one analyzed procedure by symbol or provider-normalized address. Returns provider-specific pseudocode or null, never original source; raw_result.pseudocode_absence distinguishes reported provider-failure from not-in-export, otherwise the cause is unknown. Use procedure_assembly for instruction precision. detail summary retains text for inspect_analysis_view native/pseudocode pages without another decompile; omitted detail is complete within the agent result budget, else the retained su…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `analysis` | string | no | enum: independent_fresh, call_destination | `"independent_fresh"` | 引擎原文：Select standalone analysis. independent_fresh requires independent_decompile. call_destination requires call_destination_decompile and an exact address. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `procedure_references`

> Return incoming or outgoing reference edges for one procedure. Incoming references also answer a symbol or address outside every procedure, such as an import or its address-table slot: procedure then identifies that address without a body, and each edge keeps its containing source procedure. A name resolves the same way in find_xrefs_to_name, xrefs and these procedure tools: an exact observed name, or an import by its imported or library-qualified name where the provider reports the library. Ghi…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or provider address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. |
| `direction` | string | no | enum: incoming, outgoing | `"incoming"` | 引擎原文：Reference direction. Defaults to outgoing. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `read_bytes`

> Read analyzed bytes from one provider-normalized virtual address. Ghidra reads initialized memory, which can include loader fixups; these bytes can differ from the original file. The hexadecimal payload reports the exact returned length; incomplete reads remain explicit and unsupported provider APIs return typed capability unavailability.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Exact provider memory address |
| `length` | integer | no | range: 1..∞ | `0` | 引擎原文：Requested byte count |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `read_function_instructions`

> Return every raw instruction for one analyzed procedure. Instruction text and body extent are provider-specific. Ghidra terminal-call assumptions that may cut the analyzed body are reported in limitations.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `resolve_containing_procedure`

> Resolve an arbitrary address, including an interior instruction or exact external entry, to its provider-analyzed containing procedure. A negative result distinguishes outside segments from not in a procedure and is never guessed from nearby symbols. Select detail summary for selected facts and a context digest; native-observation and native-context views retain complete source access.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `resolve_native_call_targets`

> Resolve one explicit static call site using typed provider call references. Preserves ambiguous targets as candidates and unresolved computed calls as unknown; does not execute code or traverse a call graph.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Exact native address |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `search_bytes`

> Find masked byte signatures in initialized analyzed memory. Hex byte pairs and ?? wildcards are supported; an optional equal-length hex mask selects bits. Bounds are inclusive. Without bounds, unloaded blocks and loaded overlays are skipped and listed separately; select an overlay address space with start or end to search it. Matches are ordered by provider address and may span adjacent eligible initialized blocks; gaps and excluded blocks end a contiguous range. A match’s segment and file offse…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | 要搜索的字面量或正则。Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mask` | string | no | — | `""` | 引擎原文：Hexadecimal mask byte pairs, with optional whitespace between complete pairs; no leading or trailing whitespace. Must contain the same number of bytes as pattern. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `start` | string | no | — | `""` | 引擎原文：Inclusive start address; use an overlay address space to search it |
| `end` | string | no | — | `""` | 引擎原文：Inclusive end address; use an overlay address space to search it |
| `limit` | integer | no | range: 1..1000 | `0` | 单页数量。Maximum matches on this page |
| `cursor` | string | no | — | `""` | 引擎原文：Continuation from the same query's next_cursor |

#### `search_procedures`

> Find analyzed procedures by literal name (default) or regex, including accepted secondary names. Returns deterministic provider-inventory matches under primary names with matched_aliases and available thunk/external metadata. For Ghidra case-insensitive literal searches, raw_result holds Ghidra's candidates only when Unicode filtering removed any; normalized_result holds matches. Select detail summary for counts and retained native-inventory pages; omitted detail is complete within the agent res…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | 要搜索的字面量或正则。Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mode` | string | no | enum: literal, regex | `"literal"` | 引擎原文：Interpret the pattern as literal text or a regex |
| `case_sensitive` | boolean | no | — | `false` | 是否区分大小写。Match the pattern with exact letter case |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `search_strings`

> Find provider-reported strings by literal text (default) or regex. Complete results cover that inventory, not all artifact text; packed/undefined strings or independently matched fragments may be missing. Ghidra search_bytes finds known encoded bytes without establishing string identity/use; xrefs inspects references at a known address. Kuna scans mapped sequences of at least five characters without references or read_bytes. Hopper preserves decoded typed objects, display text and decoding unkno…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pattern` | string | yes | — | `""` | 要搜索的字面量或正则。Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |
| `mode` | string | no | enum: literal, regex | `"literal"` | 引擎原文：Interpret the pattern as literal text or a regex |
| `case_sensitive` | boolean | no | — | `false` | 是否区分大小写。Match the pattern with exact letter case |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `set_address_name`

> Assign an analyst name to one mapped hexadecimal address and report whether the native edit succeeded and exact readback matched. Hopper rejects symbol names exceeding 1024 UTF-16 code units before mutation, and rejects names owned by another address; use set_addresses_names to explicitly move or swap labels among selected addresses. This mutates analysis metadata.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `name` | string | yes | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `set_addresses_names`

> Assign analyst names to multiple mapped addresses in one call and return per-address edit/readback success booleans. Hopper validates mapped destinations, native string representations, its 1024 UTF-16 code-unit symbol-name limit, and unique destinations/names before applying edits; its labels may move or swap only among explicitly selected addresses, and unselected label owners remain unchanged. Ghidra rejects any address whose name another selected address also requests or holds in that namesp…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `names` | object | yes | — | `{}` | 引擎原文： |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `set_bookmark`

> Create or update a bookmark at a mapped hexadecimal address and report readback success. Omit name to preserve an existing name or create an unnamed bookmark; an empty string clears the bookmark name. This mutates navigation metadata; bookmarks are analyst-authored navigation aids, not binary evidence.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `name` | string | no | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `set_comment`

> Write a regular analysis comment at a hexadecimal address and return whether readback matched. An empty comment clears it. This mutates the Hopper document; use comments to record evidence IDs or reasoning.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `comment` | string | yes | — | `""` | 引擎原文：Regular entry comment; empty text clears it |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `set_inline_comment`

> Write an inline instruction comment at a hexadecimal address and return whether readback matched. An empty comment clears it; Hopper may flatten newlines, producing false on exact readback. This mutates analysis metadata.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `comment` | string | yes | — | `""` | 引擎原文：Regular entry comment; empty text clears it |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `unset_bookmark`

> Remove the bookmark at a mapped hexadecimal address and return whether it is absent. Hopper also permits removing an existing legacy bookmark outside mapped memory. This mutates navigation metadata and does not alter binary bytes.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `xrefs`

> Return analyzed references to a code or data address. Hopper may default to its current cursor. A name the provider does not accept as an address resolves as in find_xrefs_to_name. Kuna also accepts names in its own inventory, including data names; an unlisted name may still exist in the target. Use to connect strings, globals, selectors, and functions; bare addresses are untyped and indirect references may be incomplete. Omitted detail returns every address within the agent result budget and ot…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |
| `address` | string | no | — | `""` | 地址。Address or symbol name; use --address=<value> for leading dashes. Supply at least one of the positional address or --address. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

### 工具族: Electron（electron）

#### `analyze_javascript_application`

> Build a static application graph from a local ASAR or extracted JavaScript app without executing it. Supply input_path, e.g. {input_path:"/apps/client",source_paths:["main.js"],detail:"summary"}. Copy source_paths exactly from the inventory, not host-absolute paths inferred from input_path. Returns nodes, edges, semantic relations, integrity contradictions, coverage and unknowns. source_paths limits source analysis to exact inventoried paths without narrowing inventory or artifact identity; depe…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `input_path` | string | yes | — | `""` | 输入应用、ASAR 或目录的绝对路径。Absolute path to the JavaScript application on the machine running REA. |
| `format` | string | no | — | `""` | 声明的输入格式。Declared input artifact format. |
| `integrity_policy` | string | no | — | `""` | 完整性冲突策略：fail 或 record-and-continue。Behavior when declared application integrity does not match |
| `source_paths` | array | no | — | `[]` | 要分析的源文件相对路径数组（从清单中原样复制）。Exact relevant file paths from the artifact inventory, relative to the application root, analyzed in first-request order before unselected scopes; no globs or implicit dependencies. Omit to analyze all sources. |
| `semantic_analysis` | string | no | — | `""` | 语义分析深度：complete 或 structure-only。complete (default) parses, static-analyzes and semantic-analyzes every selected source. structure-only returns static and application-graph facts without semantic analysis: no semantic IR, semantic graph or semantic traces are produced, which bounds large-application analysis time and retention; request complete analysis of selected sources afterwards for semantic detail. |
| `semantic_precision` | object | no | — | `{}` | 引擎原文：Per-source evaluator budgets. Omitted fields preserve defaults: primitive_candidates 256, primitive_bytes 1048576, expression_depth 256, getter_expansions 512, alias_selections 512, wrapper_visits 1000000, wrapper_depth 128. Raising these does not raise graph retention, worker memory, transfer or parent result budgets; cyclic and unsupported values remain unknown. |
| `max_semantic_nodes` | integer | no | — | `0` | 引擎原文：Maximum retained semantic nodes across the application; defaults to 100000. Worker heap and parent result admission remain enforced. |
| `max_semantic_nodes_per_file` | integer | no | — | `0` | 引擎原文：Maximum retained semantic nodes per source file; defaults to 20000, additionally bounded by max_semantic_nodes and memory/transfer limits. |
| `max_semantic_unknowns` | integer | no | — | `0` | 引擎原文：Maximum retained semantic unknown records across the application; defaults to 100000. Omitted emission occurrences are counted by family and reason. |
| `max_semantic_unknowns_per_file` | integer | no | — | `0` | 引擎原文：Maximum retained semantic unknown records per source file; defaults to 20000, additionally bounded by max_semantic_unknowns and memory/transfer limits. |
| `max_heap_mb` | integer | no | — | `0` | 引擎原文：Maximum V8 old-space heap in MiB for the isolated JavaScript source analyzer; defaults to 1024. This does not change the CLI/MCP process heap. When REA runs on Bun, which ignores V8 heap flags, Windows instead limits the analyzer's committed memory to this budget plus a 512 MiB runtime reserve; other Bun hosts enforce no limit. |
| `analysis_timeout_ms` | integer | no | — | `0` | 每个源的超时毫秒数。Maximum startup, analysis and transfer time per JavaScript source, in milliseconds; defaults to 300000. On timeout, return collected partial Evidence and stop the analysis. |
| `detail` | string | no | — | `""` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `view` | object | no | — | `{}` | 读取 Evidence 的视图选择器。JSON page selection; requires --detail summary and --evidence_output |

#### `capture_electron_scenario`

> Launch and exercise an owned Electron app when passive CDP/Inspector observation cannot answer the question. REA owns startup/teardown; selected click/wait, renderer reload/crash and synthetic open-url/second-instance actions change runtime behavior. Returns correlated window/WebContents/process/preload/session/navigation/shell/IPC observations without payload values, plus action targets and coverage/truncation. Actions wait for completion or cancellation; a missing click target can remain pendi…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `executable_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `application_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `application_root` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `args` | array | no | — | `[]` | 引擎原文： |
| `actions` | array | no | — | `[]` | 引擎原文： |

#### `inspect_electron_fuses`

> Inspect packaged Electron fuse bytes in one local macOS app bundle, Electron Framework binary, Windows PE executable, or Linux ELF executable. Returns the artifact digest, per-slice wire version, fuse index, version-1 name, state, and raw byte, plus derived implications for Inspector flags, ELECTRON_RUN_AS_NODE, embedded ASAR integrity, and app.asar-only loading. A missing sentinel is unknown fuse state. Reads artifact bytes only and does not modify the selected file or open a runtime target.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Electron .app, Electron Framework binary, PE executable, or ELF executable |

#### `inspect_electron_page`

> Passively inspect one Electron file page by supplying its loopback CDP endpoint and target ID. The provider rechecks that the target currently exists at that endpoint and is a local file page. Returns frames, DOM structure, resource paths, and scripts without evaluating renderer JavaScript or invoking Electron APIs. The selected endpoint exposes every local file page and its metadata to this tool. Provide a complete input group: cdp_endpoint + target_id + [observation_ms] + [command_timeout_ms] …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `observation_ms` | integer | no | range: 0..∞ | `0` | 引擎原文：Observation duration in milliseconds |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：CDP WebSocket handshake and per-command response deadline in milliseconds (default 20000). Omitted means 20000 and applies on the next call. deadlineExpired for a handshake or command is not the caller observation window, not the CDP discovery deadline (default 10000 ms, or discovery_timeout_ms where supported), and not the 5000 ms cleanup grace. It also bounds passive script-source collection and… |
| `include_script_sources` | boolean | no | — | `false` | 引擎原文：Include JavaScript source text |

#### `list_electron_targets`

> List every Electron file:// page target from a selected loopback CDP endpoint. Local file paths are canonicalized after symlink resolution. Selecting an endpoint exposes every eligible target and its local path metadata.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `cdp_endpoint` | string | yes | — | `""` | 引擎原文： |

#### `reconcile_javascript_runtime`

> Reconcile verified static JavaScript application graphs with existing passive web/Electron CDP, passive V8 Inspector, or provider-owned active Electron Evidence. Active Electron captures contribute an explicitly partial target-only runtime record; they never invent renderer scripts, frames, workers, or execution claims. Exact captured-source digests take priority over caller-declared file/URL mappings; target, frame, script, and worker ambiguity remains explicit, and source-map authority stays s…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `static_layers` | array | yes | — | `[]` | 引擎原文： |
| `runtime_observations` | array | yes | — | `[]` | 引擎原文： |

### 工具族: 增强工作流（enhanced）

#### `analyze_function`

> Inspect one native function by symbol or provider-returned address. Default summary returns identity, pseudocode size, facet counts and value-flow availability while retaining the complete dossier. Read selected facts with inspect_analysis_view using normalized_result.parent_evidence_id; detail complete returns everything inline. Facets include pseudocode, assembly, body ranges, comments, calls, references, strings/names, CFG and native API observations. Extents reflect provider analysis; limita…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure name or address; use --procedure=<value> for leading dashes. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。summary (default) returns a compact dossier and retains the complete analyze_function Evidence in this session; page pseudocode, references and value-flow through normalized_result.parent_evidence_id with inspect_analysis_view. complete returns the full dossier inline. |

#### `analyze_swift_types`

> Classify analyzed Swift procedure names into classes, structs, enums, protocols and extensions using manglings or same-address symbol aliases. Returns deduplicated procedure-name counts, not unique source types; provider names, mangled_names and unresolved classifications remain available. Category and case-sensitive literal pattern filters do not suppress unclassified rows. Example: {category: "structs", pattern: "Pair"}.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `category` | string | no | enum: classes, structs, enums, protocols, extensions, other | `"classes"` | 引擎原文： |
| `pattern` | string | no | — | `""` | 要搜索的字面量或正则。Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |

#### `batch_decompile`

> Decompile an explicit list of procedure symbols/addresses in input order, with one provider read active per batch. Returns per-item pseudocode, unavailable or error outcomes and aggregate counts; input selectors and observed canonical procedure identities remain separate. Null pseudocode is unavailable, without an inferred capability or retry reason; failed counts include unavailable items. Select detail summary to retain the batch for inspect_analysis_view item/body pages; omitted detail is com…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `addresses` | array | no | — | `[]` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `binary_overview`

> Summarize the bound document, complete provider-inventory procedure/string row counts, and segments when supported. Counts do not establish discovery of every function/string and are not comparable across providers. Omitted segments mean unavailable coverage. image_base is returned only when observed segments agree. Use search_procedures, list_procedures or analyze_function directly when the procedure is already known.

_该工具没有参数，传 `{}`。_

#### `decompile_all`

> Export pseudocode for all or selected analyzed functions to a directory; returns a manifest/index, with bodies kept in files. Existing output requires resume with matching target, provider, profile and layout; verified files are skipped and conflicts preserved. External functions produce no file. Item failures do not stop others; cancellation keeps written files. retry_failed: independent_fresh retries only provider-reported function failures when supported, retaining each attempt and its limita…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `layout` | string | no | enum: address, dwarf | `"address"` | 引擎原文：address names files by canonical address. dwarf asks for compilation-unit paths and is reported unavailable when the provider has no such fact. |
| `resume` | boolean | no | — | `false` | 引擎原文：Continue a journal for the same target SHA-256, provider, analysis profile, and layout. Both digests must be known. Verified files and functions recorded as external are skipped, conflicting files are left unchanged, and functions not yet tried run before retries of recorded failures. |
| `retry_failed` | string | no | enum: independent_fresh | `"independent_fresh"` | 引擎原文：For a null result explicitly reported as a function failure, retain the failure and try an independent decompile when supported. It can use different analysis context; errors and omissions without that typed fact are not retried. |
| `name` | string | no | — | `""` | 引擎原文：Case-sensitive literal substring of the provider function name. |
| `namespace` | string | no | — | `""` | 引擎原文：Case-sensitive prefix of the provider function name, including any separator such as Foo:: or Class. |
| `address_start` | string | no | — | `""` | 引擎原文：Inclusive lower bound as 0xoffset or space:0xoffset. Must use the same address space as address_end. |
| `address_end` | string | no | — | `""` | 引擎原文：Inclusive upper bound as 0xoffset or space:0xoffset. Must use the same address space as address_start. |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `find_xrefs_to_name`

> Find references to an analyzed symbol name: resolves an exact observed name, then an import by its imported or library-qualified name (resolved_name reports the provider's spelling), then the provider's procedure lookup, and returns the address and referencing addresses. A library-qualified name the provider reports without its library stays unresolved with candidates. name_not_found means lookup is unresolved, not that a reference search found none or the target lacks the symbol. Use limit and …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `name` | string | yes | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting index in PID order; defaults to 0 |

#### `get_call_graph`

> Traverse the provider-observed caller or callee graph from one symbol/address, returning canonical-address nodes with per-node outcomes. Use trace_call_path for a shortest path to a goal, or build_call_path to compose existing function dossiers without provider reads. Indirect calls may be unresolved; this is not a whole-program CFG. detail summary retains the complete graph for native-observation pages and native-context caveats.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `direction` | string | no | enum: forward, backward | `"forward"` | 引擎原文：Reference direction. Defaults to outgoing. |
| `max_depth` | integer | no | range: 0..∞ | `0` | 引擎原文：Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |
| `max_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accessibility nodes per capture |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `get_objc_classes`

> Find Objective-C class labels, optionally by literal substring. Labels remain separate unless exact selected-image pointer-fixup Evidence establishes the same imported class binding, including library, ordinal, weak status and addend. Missing binding proof remains unknown, partial or unsupported.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pattern` | string | no | — | `""` | 要搜索的字面量或正则。Hexadecimal byte pairs or ?? whole-byte wildcards, with optional whitespace between complete pairs; no leading or trailing whitespace. At least one bit must be constrained after applying the mask. |

#### `get_objc_protocols`

> Discover and deduplicate Objective-C and Swift protocol labels.

_该工具没有参数，传 `{}`。_

#### `inspect_native_api`

> Inspect recovered parameter/return boundary types and jump-table dispatch for one native function selected by symbol or address. Returns confidence, supporting Evidence, case/data/target mappings, unsupported facets and residual unknowns. Null case values are unresolved, never known defaults. Use analyze_function for the broader function dossier.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Procedure selector; use this option for symbols beginning with a dash. Supply at least one of the positional address or --procedure. |

#### `inspect_native_dispatch_metadata`

> Inspect analyzed Objective-C class/method and Swift mangled symbols, with optional exact Objective-C import-pointer binding facts from the selected Mach-O slice. Returns decoded names up to max_records, provider/profile identity, target digest when available, facet coverage and per-record Evidence. Symbol observations do not establish runtime layouts, conformances or witness/class tables. The selected provider owns name discovery. max_input_bytes bounds the whole-file Mach-O read; unresolved bin…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_records` | integer | no | range: 1..20000 | `0` | 引擎原文：Maximum symbol records to inspect |
| `objc_class_import_addresses` | array | no | — | `[]` | 引擎原文： |
| `objc_class_import_addresses_complete` | boolean | no | — | `false` | 引擎原文：The addresses include every selected class-label row; otherwise binding coverage stays partial when the record budget truncates the scan |
| `max_input_bytes` | integer | no | range: 1..1073741824 | `0` | 引擎原文：Largest target file REA reads into memory for binary metadata, in bytes. Omitted: 67108864 (64 MiB). The whole file counts, including every slice of a universal Mach-O. At most 1073741824 (1 GiB). |

#### `trace_call_path`

> Resolve start and optional goal symbols or addresses, then trace direct callers or callees. Returns observed edges and a shortest path within the provider-observed graph. search_scope distinguishes the observed-graph result from whether discovery is established; a missing goal is unknown when relationship reads or discovery are incomplete. Unresolved indirect calls remain unknown.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `start` | string | yes | — | `""` | 引擎原文：Inclusive start address; use an overlay address space to search it |
| `goal` | string | no | — | `""` | 引擎原文： |
| `direction` | string | no | enum: forward, backward | `"forward"` | 引擎原文：Reference direction. Defaults to outgoing. |
| `max_depth` | integer | no | range: 0..∞ | `0` | 引擎原文：Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |
| `max_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accessibility nodes per capture |

#### `trace_feature`

> Search procedure/string inventories for the complete literal query, then query xrefs at matched start addresses. Interior-byte references are not searched; empty results or truncated: false never establish no references. Containment refusals preserve an unavailable owner, and reference kinds remain unknown. For typed incoming procedure references use procedure_references, comparing target addresses for exact-entry matches. Select detail summary to retain matches/references/unknowns for inspect_a…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `query` | string | yes | — | `""` | 引擎原文：Complete literal feature query; use --query=<value> for leading dashes. Supply at least one of the positional query or --query. |
| `case_sensitive` | boolean | no | — | `false` | 是否区分大小写。Match the pattern with exact letter case |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `trace_native_ui_action`

> Trace one unique compiled UI action, object ID, native symbol or exact function address through authored connections, encoded or symbolized Objective-C handlers, and bounded static call references. Typed direct and resolved indirect calls, ambiguous candidates, inferred untyped provider callees, and targetless sites remain distinct. Runtime reachability is unknown; use trace_native_values for recovered value dependencies.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_depth` | integer | no | range: 0..32 | `0` | 引擎原文：Maximum relationship depth |
| `max_nodes` | integer | no | range: 1..2000 | `0` | 引擎原文：Maximum returned graph nodes |
| `max_edges` | integer | no | range: 1..5000 | `0` | 引擎原文：Maximum returned graph edges |
| `action` | string | yes | — | `""` | 引擎原文：A unique compiled UI action selector or interface object ID |

#### `trace_native_values`

> Trace static value dependencies across resolved calls from one native procedure: high-p-code def-use, constants, operators, memory/branch operations and derived argument/return bindings. Alias effects, missing bindings, persistent state and RNG roles remain unknown. Caller-selected budgets bound traversal and retained facts; nodes are paged. A Ghidra per-function timeout does not bound the traversal: allow startup and every attempted function, or reduce max_functions.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `procedure` | string | yes | — | `""` | 函数名或分析器返回的地址。Explicit native procedure symbol or address |
| `max_depth` | integer | no | range: 0..16 | `0` | 引擎原文：Maximum call traversal depth |
| `max_functions` | integer | no | range: 1..64 | `0` | 引擎原文：Maximum function decompilations |
| `max_call_sites` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum static call-site resolutions |
| `max_nodes` | integer | no | range: 1..20000 | `0` | 引擎原文：Maximum retained graph nodes |
| `max_edges` | integer | no | range: 1..40000 | `0` | 引擎原文：Maximum retained graph edges |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。First graph node index |
| `limit` | integer | no | range: 1..5000 | `0` | 单页数量。Maximum nodes on this page |

### 工具族: 固件（firmware）

#### `extract_firmware`

> Extract selected local firmware bytes with Unblob 26.6.x (verified with 26.6.4) into an absent output directory. Returns verified child paths/digests, derivations, uncovered ranges, unknown chunks and extraction_gaps with continuation_id recovery instructions. Linux, format-specific extractors, prlimit and procps ps are required. Preserves the sandbox and publishes only regular files; no mounts or extracted-code execution. Select a returned native file with open_binary for analysis. Decompressed…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local firmware path; never executed |
| `analysis_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 每个源的超时毫秒数。Analysis wall-clock budget in milliseconds (default 120000), from tool resolution through inspection and its final workspace cleanup, or extraction through inventory. Excludes queue admission and extraction publication. Does not raise fixed CPU, memory or byte limits. |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `range` | object | no | — | `{"offset":0,"length":0}` | 引擎原文： |
| `range.offset` | integer | yes | range: 0..∞ | `0` | 引擎原文：Selected byte offset; requires length |
| `range.length` | integer | yes | range: 1..∞ | `0` | 引擎原文：Selected byte length; requires offset |
| `max_depth` | integer | no | range: 1..10 | `0` | 引擎原文：Extraction depth; reaching it yields partial analysis |
| `max_output_bytes` | integer | no | range: 1..536870912 | `0` | 引擎原文：Staging file-byte budget, checked during extraction; transient overshoot is possible |
| `max_output_files` | integer | no | range: 1..100000 | `0` | 引擎原文：Staging entry budget, including directories and links |
| `publication_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Publication and final cleanup budget in milliseconds, started after extraction and inventory; increase for a slow destination |

#### `inspect_firmware_regions`

> Inspect signature candidates in a local firmware file with Binwalk 3.1.x (verified with 3.1.0). Returns offsets, reported lengths, descriptions and raw confidence values. Length validation and runtime addresses remain unknown. No extraction or target execution. Linux, caller-supplied tool, util-linux prlimit and procps ps required; 128 MiB input limit, one worker. Adjust analysis_timeout_ms for the analysis wall-clock budget (default 120000); fixed per-process limits are unchanged.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local firmware path; never executed |
| `analysis_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 每个源的超时毫秒数。Analysis wall-clock budget in milliseconds (default 120000), from tool resolution through inspection and its final workspace cleanup, or extraction through inventory. Excludes queue admission and extraction publication. Does not raise fixed CPU, memory or byte limits. |

### 工具族: Flutter（flutter）

#### `identify_flutter_build`

> Identify a Flutter app's build facts by pure parsing: observed Dart snapshot hashes from lib/<abi>/libapp.so, per-ABI library digests, the engine library's GNU build-id, and any labeled Dart version or toolchain strings libflutter.so carries. Complete snapshot coverage currently expects two independent headers in the legacy split VM/isolate profile; unified and other layouts can yield partial build facts. The snapshot hash maps to a Dart SDK release through an external dataset; REA performs no l…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK file to inspect |
| `apk_limits` | object | no | — | `{"apk_bytes":0,"metadata_read_bytes":0,"library_bytes":0,"extraction_bytes":0,"abi_count":0}` | 引擎原文：APK admission for this call; omitted fields use {"apk_bytes":2147483648,"metadata_read_bytes":8388608,"library_bytes":268435456,"extraction_bytes":805306368,"abi_count":32,"library_path_bytes":1024,"snapshot_hash_candidates":64}. apk_bytes bounds the private snapshot copy, metadata_read_bytes the ZIP directory reads, library_bytes each libapp.so/libflutter.so, extraction_bytes their total, abi_cou… |
| `apk_limits.apk_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.metadata_read_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.library_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.extraction_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.abi_count` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `apk_limits.library_path_bytes` | integer | no | range: 1..196605 | `0` | 引擎原文： |
| `apk_limits.snapshot_hash_candidates` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |

#### `inspect_dart_aot`

> Inspect one APK ABI's Dart AOT snapshot without executing it. Supports legacy split VM/isolate FullAOT kind 3 and unified FullAOT kind 2. Returns the observed profile, snapshot exports, headers, hashes and bounded package:/dart:/identifier-like byte-pattern strings. pool_policy.contains selects strings before collection; other pool budgets do not raise APK/ELF/response limits. Omitted detail returns all facts within the agent result budget, else the retained summary; detail summary retains them …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pool_policy` | object | no | — | `{"uri_limit":0,"token_limit":0,"run_bytes":0,"token_bytes":0,"contains":""}` | 引擎原文：Printable-run selection and budgets for this call: uri_limit=500 per URI category, token_limit=2000, run_bytes=1024, token_bytes=128; optional contains filters before bounded collection. Positive safe integers. Applies on the next call without restart. Does not raise APK, library, ELF or response limits. Omitted facts can be recovered with a narrower contains or larger relevant budget. |
| `pool_policy.uri_limit` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `pool_policy.token_limit` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `pool_policy.run_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `pool_policy.token_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `pool_policy.contains` | string | no | — | `""` | 引擎原文： |
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local APK file carrying a Flutter AOT payload |
| `apk_limits` | object | no | — | `{"apk_bytes":0,"metadata_read_bytes":0,"library_bytes":0,"extraction_bytes":0,"abi_count":0}` | 引擎原文：APK admission for this call; omitted fields use {"apk_bytes":2147483648,"metadata_read_bytes":8388608,"library_bytes":268435456,"extraction_bytes":805306368,"abi_count":32,"library_path_bytes":1024,"snapshot_hash_candidates":64}. apk_bytes bounds the private snapshot copy, metadata_read_bytes the ZIP directory reads, library_bytes each libapp.so/libflutter.so, extraction_bytes their total, abi_cou… |
| `apk_limits.apk_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.metadata_read_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.library_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.extraction_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `apk_limits.abi_count` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `apk_limits.library_path_bytes` | integer | no | range: 1..196605 | `0` | 引擎原文： |
| `apk_limits.snapshot_hash_candidates` | integer | no | range: 1..2147483647 | `0` | 引擎原文： |
| `abi` | string | no | pattern: ^[^\x2f]*$ | `""` | 引擎原文：Exact lib/ directory label reported by identify_flutter_build; defaults to arm64-v8a, x86_64, x86, armeabi-v7a, then remaining ABIs alphabetically |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

### 工具族: Frida 插桩（frida）

#### `close_frida_session`

> Unload session scripts and attempt to detach REA's Frida session. Then resume a still-paused spawned process if script cleanup or session detach confirms instrumentation was released. Cleanup failures are reported. REA never kills the target; its final state is reported as unknown.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `frida_session_status`

> Read observed Frida session state on each call. Omitted detail returns queued script messages and capture truncation within the agent result budget, else the retained summary. detail=summary retains the complete observation in this session and returns identity, state, scripts, retained message count and truncation without payloads. Export the complete parent with export_evidence_bundle; retained summaries are historical and never refresh live state.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `instrument_with_frida`

> Run caller-authored Frida JavaScript against a selected process for one observation window, then detach. Scripts can read/change target memory and behavior and use the process's capabilities. CLI and MCP share this ephemeral workflow; use start_frida_session/load_frida_script for a persistent session. Remote authentication is call-local and excluded from Evidence. Detachment does not establish target termination.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `mode` | string | yes | enum: attach, spawn | `"attach"` | 引擎原文：Attach to a PID or spawn a program |
| `capture_limits` | object | no | — | `{"session_bytes":0,"message_type_bytes":0,"message_text_bytes":0,"json_nodes":0,"json_depth":0}` | 引擎原文： |
| `capture_limits.session_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.message_type_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.message_text_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.json_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.json_depth` | integer | no | range: 1..992 | `0` | 引擎原文： |
| `device_id` | string | no | — | `""` | 引擎原文：Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` | 引擎原文： |
| `remote.address` | string | yes | — | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | 引擎原文：Remote authentication token |
| `remote.certificate` | string | no | — | `""` | 引擎原文：Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | 引擎原文：Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | 引擎原文：Remote keepalive interval in seconds |
| `pid` | integer | no | range: 1..∞ | `0` | 引擎原文：Restrict to one process id (logcat --pid) |
| `program` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `argv` | array | no | — | `[]` | 引擎原文： |
| `source_kind` | string | yes | enum: inline, file | `"inline"` | 引擎原文： |
| `source` | string | no | — | `""` | Evidence 来源：retained-evidence、inline 或 evidence-file。Existing evidence bundle JSON path |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `duration_ms` | integer | no | range: 0..60000 | `0` | 引擎原文：Instrumentation duration in milliseconds |

#### `list_frida_devices`

> List Frida devices currently available to this host, optionally connecting to the caller-selected remote Frida endpoint. Remote authentication options are used for this call only and are never returned or recorded.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` | 引擎原文： |
| `remote.address` | string | yes | — | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | 引擎原文：Remote authentication token |
| `remote.certificate` | string | no | — | `""` | 引擎原文：Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | 引擎原文：Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | 引擎原文：Remote keepalive interval in seconds |

#### `list_frida_processes`

> List processes observed on a selected Frida device or caller-supplied remote endpoint. A remote connection is closed after discovery; authentication values are never returned or recorded. Provide exactly one of device_id or remote. device_id selects a device (use "local" for this host); remote requires an address.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `device_id` | string | no | — | `""` | 引擎原文：Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` | 引擎原文： |
| `remote.address` | string | yes | — | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | 引擎原文：Remote authentication token |
| `remote.certificate` | string | no | — | `""` | 引擎原文：Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | 引擎原文：Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | 引擎原文：Remote keepalive interval in seconds |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum number of processes to return |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting index in PID order; defaults to 0 |

#### `load_frida_script`

> Load caller-supplied JavaScript into a Frida session. Scripts can read or change target memory and behavior and can access the target process's capabilities. Messages and script errors are returned inline as Evidence; source content is not persisted.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `source_kind` | string | yes | enum: inline, file | `"inline"` | 引擎原文： |
| `source` | string | no | — | `""` | Evidence 来源：retained-evidence、inline 或 evidence-file。Existing evidence bundle JSON path |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `resume_frida_session`

> Resume the process created by a paused Frida spawn session. Attached processes are already running and cannot be resumed through this operation.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `start_frida_session`

> Attach Frida to one selected process or spawn one selected target. Spawned targets remain paused until resume_frida_session, allowing scripts to load before execution. Closing a session detaches instrumentation; it does not kill the target.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `mode` | string | yes | enum: attach, spawn | `"attach"` | 引擎原文：Interpret the pattern as literal text or a regex |
| `capture_limits` | object | no | — | `{"session_bytes":0,"message_type_bytes":0,"message_text_bytes":0,"json_nodes":0,"json_depth":0}` | 引擎原文： |
| `capture_limits.session_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.message_type_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.message_text_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.json_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.json_depth` | integer | no | range: 1..992 | `0` | 引擎原文： |
| `device_id` | string | no | — | `""` | 引擎原文：Frida device identifier |
| `remote` | object | no | — | `{"address":"","token":"","certificate":"","origin":"","keepalive_interval":0}` | 引擎原文： |
| `remote.address` | string | yes | — | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `remote.token` | string | no | — | `""` | 引擎原文：Remote authentication token |
| `remote.certificate` | string | no | — | `""` | 引擎原文：Remote TLS certificate |
| `remote.origin` | string | no | — | `""` | 引擎原文：Remote connection origin |
| `remote.keepalive_interval` | integer | no | range: 1..∞ | `0` | 引擎原文：Remote keepalive interval in seconds |
| `pid` | integer | no | range: 1..∞ | `0` | 引擎原文：Restrict to one process id (logcat --pid) |
| `program` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `argv` | array | no | — | `[]` | 引擎原文： |

#### `unload_frida_script`

> Unload one caller-selected Frida script from a live session. This removes that script's instrumentation from the target.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `script_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

### 工具族: JavaScript 运行时（javascript-runtime）

#### `list_javascript_runtime_targets`

> List every eligible Node/Electron V8 Inspector target from an explicit literal-loopback endpoint. Node discovery file locations that cannot be verified are preserved as unresolved reported URLs; they do not prove filesystem identity. Listing does not attach to targets.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `inspector_endpoint` | string | yes | — | `""` | 引擎原文： |

#### `observe_javascript_runtime`

> Passively observe loaded-script and execution-context metadata on one loopback Node/Electron V8 Inspector target, selected by inspector_endpoint and target_id. Presence/attachability and file locations are rechecked; verified file paths stay separate from reported URLs, including distinct query/fragment identities. Parse failures are counted separately from malformed events. REA does not read source, evaluate, pause/resume or instrument execution; imports, EventEmitter activity and Electron IPC …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `inspector_endpoint` | string | yes | — | `""` | 引擎原文： |
| `target_id` | string | yes | — | `""` | 引擎原文： |
| `runtime_kind` | string | no | enum: node, electron-main, electron-preload, electron-renderer | `"node"` | 引擎原文：Declared target role; Inspector cannot authenticate the Electron role |
| `observation_ms` | integer | no | range: 0..∞ | `0` | 引擎原文：Observation window in milliseconds |

### 工具族: JEB（jeb）

#### `decompile_jeb_item`

> Decompile one type or method to engine pseudo-code using its decompiler (Dalvik, Java, or native). item_address comes from the engine's code item listing; unit_path defaults to the engine's first code unit and stays unknown when omitted. Read-only with respect to the target file.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `unit_path` | string | no | — | `""` | 引擎原文：Target code unit; the engine's first code unit in the project when omitted |
| `item_address` | string | yes | — | `""` | 引擎原文： |
| `item_kind` | string | yes | enum: type, method | `"type"` | 引擎原文： |

#### `inspect_jeb_client`

> Inspect the running JEB client serving MCP: engine version, GUI or headless mode, and startup time. Does not open a target. Requires a caller-started JEB client reachable at REA_JEB_MCP_URL (default http://127.0.0.1:8425/mcp); REA never installs or launches JEB.

_该工具没有参数，传 `{}`。_

#### `list_jeb_units`

> List project units by stable unit path and type, with optional wildcard filter, parent restriction, and pagination. The engine caps pages at 100 units; a full page reports partial coverage because more units may exist. Read-only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `filter` | string | no | — | `""` | 引擎原文：Wildcard filter matched against unit paths; '*' allowed |
| `parent_unit_path` | string | no | — | `""` | 引擎原文：Restrict results to descendants of this unit path |
| `index` | integer | no | range: 0..∞ | `0` | 引擎原文：Zero-based index of the first result to return |
| `count` | integer | no | range: 1..100 | `0` | 引擎原文：Maximum results to return; the engine protocol caps pages at 100 |

#### `open_jeb_project`

> Open or create a JEB project from an artifact file or existing .jdb2 database on the engine host. Returns the project's input-file digests and top-level units. The engine analyzes the target itself; REA does not read the file or execute it. Fails when a project is already open.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |

### 工具族: .NET / 托管（managed）

#### `compare_managed_members`

> Compare two authenticated inspect_managed_members Evidence records, inline or retained, using unique exact type/name/signature/CIL or decoded structural matches. Names alone never establish correspondence; undecoded signatures, unresolved declaring types and ambiguous candidates remain unknown rather than added/removed. Structural cross-name matching cannot consume a member whose own type/name counterpart remains unpaired. Matched methods compare aligned call-site shapes and observed target name…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |

#### `import_managed_reconstruction`

> Import decompiler-produced managed reconstruction against authenticated inspect_managed_members Evidence supplied inline or by exact retained reference. The workflow locks each method to artifact SHA-256, MVID, metadata token, signature hash, and the limited decoded-IL tuple hash, records the decompiler identity and options, and marks C# or pseudocode as analyst inference rather than canonical byte observation. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evid…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `decompiler` | object | yes | — | `{"name":"","version":"","family":"ilspy","executable_sha256":"","options":[]}` | 引擎原文： |
| `decompiler.name` | string | yes | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `decompiler.version` | string \| null | no | — | `""` | 引擎原文： |
| `decompiler.family` | string | yes | enum: ilspy, dnspy, dnlib, mono-cecil, other | `"ilspy"` | 引擎原文： |
| `decompiler.executable_sha256` | string \| null | no | — | `""` | 引擎原文： |
| `decompiler.options` | array | no | — | `[]` | 引擎原文： |
| `methods` | array | yes | — | `[]` | 引擎原文： |
| `notes` | array | no | — | `[]` | 引擎原文： |
| `static_members` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |

#### `inspect_managed_artifact`

> Inspect PE/CLI identity, classification and metadata inventories from an explicit path or selected managed target without loading or executing code. Omitted detail returns all producer facts within the agent result budget, else the retained summary; detail summary retains them and returns identity, assembly/MVID, frameworks, coverage and counts. Page references/resources/attributes with inspect_analysis_view kind managed and normalized_result.parent_evidence_id. Counts cover returned rows; parti…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Managed PE executable or assembly path |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_managed_members`

> Inspect PE/CLI types, members, signatures, CIL hashes/instruction tuples, exception regions, static calls, field accesses and loaded #US strings without executing code. type_names selects exact declaring types and narrows every collection to them: member_refs to rows their bodies use, exported_types to selected names. Tokens remain local to artifact SHA-256/MVID; tuple hashes do not resolve them or fully commit control flow. Omitted detail returns collections when they fit the agent result budge…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Managed PE executable or assembly path |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |
| `type_names` | array | no | — | `[]` | 引擎原文： |

#### `inspect_managed_native_boundaries`

> Inspect PE/CLI ModuleRef, ImplMap/PInvoke declarations, CLI native-header indicators, and non-IL method implementation flags without loading or executing target code. Results are managed declarations and degraded native-boundary observations, not verified native exports or addresses.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `max_snapshot_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum eagerly retained PE snapshot bytes; omitted means 134217728. Raise for the next call to admit the same larger complete file; no restart. This does not raise metadata representation or host memory. |
| `max_metadata_representation_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accounted metadata, CIL and projected JSON bytes; omitted means 67108864. Raise for the next call after resource-limit coverage, or select fewer type_names for member inspection. No restart; snapshot, transport and host memory limits remain independent. |
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Managed PE executable or assembly path |

#### `project_managed_application_graph`

> Project authenticated managed artifact, member, and native-boundary Evidence, supplied inline or by exact retained reference, into the provider-neutral application graph without executing managed code, loading assemblies, or translating managed metadata tokens to native addresses. The graph preserves managed static observations as managed-specific nodes linked to source Evidence, with in-module calls and field-access edges; other call and field-access sites are counted in limitations. Provide a …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `managed_artifact` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `managed_members` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `managed_native_boundaries` | object | no | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |

#### `verify_managed_native_boundaries`

> Verify managed P/Invoke/native-boundary declarations against authenticated native export or function Evidence, with inline or exact retained sources, without executing managed code or translating managed metadata tokens into native addresses. The workflow preserves declaration-only, verified, inferred, contradicted, and unresolved states; a name candidate with missing managed or native module identity remains unresolved with its candidate evidence retained. Declared Evidence fields accept comple…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `managed_boundaries` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文： |
| `native_observations` | array | yes | — | `[]` | 引擎原文： |

### 工具族: 原生二进制（native）

#### `capture_native_ui_scenario`

> Interact with one exact native app window through selected-element press, scroll, AXValue text entry and bounded waits. Returns ordered before/after captures and per-step failures; screenshot or accessibility must be enabled. Actions may change app data, network activity and persistent state; REA leaves that state in place. native_ui_deadline_ms controls the scenario deadline, independently of output allowance and wait-step caps. Use observe_native_ui for observation only.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pid` | integer | yes | range: 1..∞ | `0` | 引擎原文：Existing application PID |
| `window_id` | integer | yes | range: 1..∞ | `0` | 引擎原文：Exact selected application window ID |
| `screenshot` | boolean | no | — | `false` | 引擎原文：Capture the selected window; screenshot or accessibility must be enabled. |
| `accessibility` | boolean | no | — | `false` | 引擎原文：Read the selected window accessibility tree; screenshot or accessibility must be enabled. |
| `max_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accessibility nodes per capture |
| `native_ui_deadline_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for this UI observation or scenario, including helper preparation and captures. Omitted means 180000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte scenario output allowance or the 180000 ms cap on one wait step. A partial observation may already be retained when this deadline expires. |
| `steps` | array | yes | — | `[]` | 引擎原文：Required JSON array of one or more declarative AX actions or waits |

#### `close_gdb_session`

> Close the owned GDB process after verifying the inferior state. When one live thread group has a verified durable output TTY, REA automatically detaches it, which may resume target execution; otherwise close reports that a disposition is required. REA never kills attached or remote targets as part of debugger cleanup. In a shared MCP server, this admitted close retires any active binary-analysis session; after target effects have settled, call open_binary before further analysis. Close an active…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `close_rizin_debug_session`

> Close the REA-owned Rizin debugger after verifying no inferior remains, detaching one with a verified caller-selected TTY output sink, or terminating the debugger when a desynchronized command transport cannot resynchronize. A detached target may continue running, read from and write to that TTY; a target whose detach was not verified may keep running with unknown state and output route. REA never signals an inferior based on PID or path. In a shared MCP server, this admitted close retires any a…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `cutter_command`

> Run one arbitrary Rizin command in a selected Cutter session; it may persist edits or execute plugin effects. Reports completion uncertainty as Evidence; do not retry automatically. An admitted command retires shared binary analysis: close active Ghidra explicitly first, then reopen with open_binary after command effects settle. Supply session_id and expected_generation from discovery. REA_BRIDGE_MAX_REQUEST_BYTES bounds authenticated request/response payloads excluding LF (default 16777216, ran…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `expected_generation` | integer | yes | range: 0..∞ | `0` | 引擎原文： |
| `command` | string | yes | — | `""` | 引擎原文：One unrestricted Rizin command to run in Cutter. |
| `json` | boolean | no | — | `false` | 引擎原文： |

#### `demangle_swift`

> Demangle an ordered list of single-line Swift symbols without Hopper. Returns demangled, unchanged or invalid for every input; invalid entries do not discard valid companions. native_command_timeout_ms bounds swift-demangle, independently of output admission.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `symbols` | array | yes | — | `[]` | 引擎原文：Swift mangled symbols to demangle |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `execute_rizin_command`

> Run one caller-selected Rizin command on a local artifact. Commands/plugins can execute code, mutate files, access network and read outside the artifact; those external inputs are not Evidence-bound. Suppresses user settings/scripts but retains plugins. Raw stdout/stderr is authoritative, JSON is command-specific, and UTF-8 loss/truncation is explicit; output-limit termination leaves completion unknown. Rizin exits 0 even when its shell refuses a statement; completion_status rejected marks that …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Path to the local artifact to analyze. |
| `command` | string | yes | — | `""` | 引擎原文：One caller-selected Rizin command. |
| `asm_arch` | string | no | pattern: ^[0-9A-Za-z][+\-.0-9A-Z_a-z]*$ | `""` | 引擎原文：Rizin arch plugin, passed as -a, such as arm. Plugins differ between builds; e asm.arch=? lists them. |
| `asm_bits` | integer | no | range: 1..64 | `0` | 引擎原文：Rizin asm.bits, passed as -b, such as 16 for Thumb. Omitted, Rizin's default applies. |
| `asm_cpu` | string | no | pattern: ^[0-9A-Za-z][+\-.0-9A-Z_a-z]*$ | `""` | 引擎原文：Rizin asm.cpu, passed as -e asm.cpu=, such as cortexm; e asm.cpu=? lists those of the selected arch. |
| `base_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | 加载基址（十六进制）。Address of file offset 0. REA passes -n and -m, so Rizin maps the file there as a raw image, reads no format headers, and keeps its default decoder unless asm_arch and asm_bits select one. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds. Target preflight shares one budget across stat and digest, and the one-shot command receives that budget again (default 120000 each). Omitted means 120000. Applies on the next call. Output admission is separately controlled by max_output_bytes; does not raise Ghidra or Hopper startup deadlines or debugger session deadlines. |
| `max_output_bytes` | integer | no | range: 1..44651859 | `0` | 引擎原文：Combined stdout/stderr byte budget before decoding (default 16777216, range 1..44651859). Applies on the next call without restarting REA. The maximum reserves JSON-escaping space for both Evidence mirrors under Node's single-string ceiling. Reaching it stops collection and requests provider termination; completion remains unknown. Confirm effects and cleanup before repeating a command. Does not r… |

#### `gdb_console`

> Run one unrestricted command in a persistent GDB session; commands can run shell, change target state, access files and network. Returns ordered MI/console/target/log Evidence. A timeout retains collected records with completion_status unknown and stops the owned debugger; closing does not imply target termination. Omitted detail preserves full Evidence within the agent result budget, else the retained summary; summary retains it and omits duplicate stream/raw mirrors for inspect_analysis_view s…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `command` | string | yes | — | `""` | 引擎原文：One unrestricted Rizin command to run in Cutter. |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: the original Evidence when it fits the agent result budget, otherwise the retained summary. complete returns the original Evidence; summary retains that complete parent and returns command output once with completion and source context. |

#### `gdb_session_status`

> Return the observed lifecycle state and bounded recent MI records and process diagnostics for one persistent REA GDB session; closed_reason says why a closed session stopped, and truncation and invalid-UTF-8 fields report discarded or lossy data.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `inspect_apple_ips`

> Inspect a local Apple .ips crash report for process, exception/termination, thread, image and lossless register facts with deterministic classification. Crash parsing supports bug_type string 309; other types, including 288 stackshots, return no crash result. join_path derives static addresses only when image UUID and architecture match a Mach-O slice; it does not symbolicate or read dSYMs. Missing/truncated bodies fail without partial success. No target execution, atos, disassembler or Xcode re…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Apple .ips crash report |
| `max_file_bytes` | integer | no | range: 2..16777216 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 1 MiB) |
| `max_threads` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum threads to examine; exceeding the budget fails without partial success |
| `max_frames` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum frames across every thread; exceeding the budget fails without partial success |
| `max_images` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum usedImages rows to examine; exceeding the budget fails without partial success |
| `max_registers` | integer | no | range: 1..262144 | `0` | 引擎原文：Maximum threadState register slots across every thread; exceeding the budget fails without partial success |
| `max_integer_text_bytes` | integer | no | range: 1..67108864 | `0` | 引擎原文：Conservative UTF-16 byte allowance for all retained decimal/hex integer text, including derived addresses (default 8 MiB, maximum 64 MiB); checked before conversion and allocation |
| `join_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Optional local Mach-O executable or dSYM whose slice LC_UUID matches report images |
| `max_join_bytes` | integer | no | range: 2..268435456 | `0` | 引擎原文：Maximum stable artifact bytes read from join_path (default 64 MiB) |

#### `inspect_binary_hardening`

> Inspect static hardening declarations in a local ELF, PE or Mach-O, including every universal slice. Reports PIE/ASLR, NX, RELRO, stack-protector/FORTIFY signs, control-flow flags and stripped state with supporting header/import facts. Missing signs may be unknown, especially for static/stripped images. Signature presence does not establish validity; use inspect_signature for Mach-O hardened runtime. No target execution or exploitability claim. Malformed headers/budgets may fail; limited symbol/…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF, PE, or Mach-O image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |

#### `inspect_binary_layout`

> Inspect static ELF section/segment, symbol, relocation, linkage and mitigation facts with artifact SHA-256 Evidence, without launching the image. Linux x64 requires caller-supplied pwntools 4.15.0/pyelftools 0.33/Unicorn 2.1.2; supports ELF64 x86-64/little-endian AArch64 and ELF32 i386/little-endian ARM/little- or big-endian MIPS. Unicorn may emulate PLT instructions for derived maps. Runtime addresses/paths and complete relocation/GOT/PLT discovery remain unknown; RELR per-word locations/addend…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF binary or relocatable object |
| `pwntools_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for each owned pwntools command in this call. Omitted means 30000, range 1..2147483647; applies on the next call. Independent CPU, output, diagnostic, file and address-space allowances are selected in producer_limits. input_bytes overrides REA_PWNTOOLS_MAX_INPUT_BYTES; otherwise that launch default applies. |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_byte_entropy`

> Inspect Shannon byte entropy for one explicit local file offline, without execution, extraction or external tools. Returns file-wide SHA-256 and entropy, fixed-block entropy for an optional offset/length window, and adjacent high (>=7.2) and low (<=1.0) runs with exact file offsets. Block size is a power of two from 256 to 65536 (default 4096). Complete Evidence has one row per selected block; omitted detail returns it only within the agent result budget and otherwise the retained summary: file …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local file |
| `block_size` | integer | no | range: 256..65536 | `0` | 引擎原文：Power-of-two block size from 256 to 65536 bytes |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Window start as a decimal file byte offset |
| `length` | integer | no | range: 0..∞ | `0` | 引擎原文：Window length in bytes; omit to extend through EOF |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_devicetree`

> Inspect an explicit local flattened devicetree blob (FDT v16/v17) without execution or external tools. Returns validated header, memory reservations, full node/property tree with bounded raw hex, derived standard strings, cells and parent-sized reg tuples, aliases and selected single-cell phandle references with unresolved targets. Binding-specific arrays, overlays and runtime hardware remain unknown. Malformed structure or exhausted named budgets fails without partial success. Complete detail r…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local flattened devicetree image |
| `max_file_bytes` | integer | no | range: 40..16777216 | `0` | 引擎原文：Maximum FDT file size in bytes |
| `max_nodes` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum number of device-tree nodes |
| `max_properties` | integer | no | range: 1..262144 | `0` | 引擎原文：Maximum number of device-tree properties |
| `max_depth` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum device-tree nesting depth |
| `max_decoded_bytes` | integer | no | range: 1024..268435456 | `0` | 引擎原文：Maximum estimated bytes of the decoded report, charged before allocation |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_dwarf_units`

> Inspect DWARF 2 through 5 compile-unit headers and the unit DIE in one explicit local ELF, Mach-O, or PE image without executing the image or opening a disassembler. Reads .debug_info, .debug_abbrev, .debug_str, .debug_line_str, and .debug_str_offsets, including compressed ELF sections. Returns name, comp_dir, producer, language, and dwo_name with file offsets, paged by offset and limit. A unit that cannot be framed, or a declared .debug_info that was not read, gives partial coverage. Absent .de…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF, Mach-O, or PE image, or a DWARF file inside a .dSYM bundle |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_decompressed_bytes` | integer | no | range: 1..1073741824 | `0` | 引擎原文：Maximum DWARF section decompression budget in bytes for one image, charging the larger of declared uncompressed size and compressed payload bytes per section including failed attempts (default 256 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `offset` | integer | no | range: 0..100000 | `0` | 分页偏移。Index of the first compile unit to return |
| `limit` | integer | no | range: 1..256 | `0` | 单页数量。Maximum compile units to return |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |

#### `inspect_elf_debug_link`

> Inspect one explicit local ELF32/ELF64 image for separate debug-file linkage without executing it or opening a disassembler. Returns .gnu_debuglink file name and CRC32, .gnu_debugaltlink file name and build-id, the GNU build-id, conventional lookup path strings, and .gnu_debugdata presence, file offset, and size. An optional candidate_path verifies that one caller-selected file by debuglink CRC32 and build-id equality. The verdict is matches, does_not_match, or cannot_verify. Lookup paths are no…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64 image |
| `candidate_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：One caller-selected debug file to verify |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum note entries to examine while reading GNU build-ids; an image exceeding the budget fails without partial success, and a candidate exceeding it leaves its build-id check unavailable |

#### `inspect_elf_dependencies`

> Inspect one explicit local ELF32/ELF64 ET_EXEC or ET_DYN image's load-time dynamic dependencies without executing it, invoking the dynamic loader, or opening a disassembler. Returns ordered DT_NEEDED libraries (duplicates preserved), DT_SONAME, DT_RPATH and DT_RUNPATH as written including $ORIGIN/$LIB/$PLATFORM tokens, decoded DT_FLAGS and DT_FLAGS_1, PT_INTERP, GNU version requirements and definitions, derived per-namespace version maxima, and undefined .dynsym imports joined to library@version…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64 ET_EXEC or ET_DYN image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_needed` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum DT_NEEDED entries to examine; exceeding the budget fails without partial success |
| `max_versions` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum GNU version requirement and definition records to examine; exceeding the budget fails without partial success |
| `max_imports` | integer | no | range: 1..262144 | `0` | 引擎原文：Maximum undefined dynamic symbols to examine as imports; exceeding the budget fails without partial success |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_elf_notes`

> Inspect one explicit local ELF32/ELF64 image's PT_NOTE program headers and SHT_NOTE sections without executing it or opening a disassembler. Returns note-table file ranges, owners, types, descriptor SHA-256 and hex previews, plus GNU build-id, ABI-tag and gold-version fields, Linux CORE process, mapping, signal, and auxv notes, Android .note.android.ident API-level and NDK version/build fields, and unverified FDO packaging and dlopen declarations when those descriptors match. A missing table is …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64 image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..256 | `0` | 引擎原文：Maximum note entries to examine across every table; exceeding the budget fails without partial success |

#### `inspect_elf_unwind_ranges`

> Inspect ELF32/64 .eh_frame and .eh_frame_hdr for paged FDE function ranges, associated CIE facts, LSDA/personality pointers, symbol matches and search-table agreement. No execution or disassembler. Missing unwind declarations do not prove no functions; truncated records remain incomplete. .debug_frame is detected but not decoded, CFA instructions are not evaluated, and indirect EH pointers are not dereferenced. Malformed headers or exhausted CIE/FDE budgets fail without partial success.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64 image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_ranges` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum CIE records and, separately, maximum FDEs to decode; exceeding either budget fails without partial success |
| `offset` | integer | no | range: 0..4294967295 | `0` | 分页偏移。Zero-based index of the first FDE range to return |
| `limit` | integer | no | range: 1..4096 | `0` | 单页数量。Maximum FDE ranges to return in this page |

#### `inspect_esp_nvs`

> Decode an ESP-IDF v1/v2 Non-Volatile Storage (NVS) flash partition or a 4096-byte aligned slice of a raw ESP flash dump without executing code or decrypting keys. Verifies page-header, item-header, and variable-payload IEEE CRC32 checksums (seeded with 0xFFFFFFFF), reconstructs namespace tables, primitive integers (u8..u64, i8..i64), UTF-8 strings (sz), v1 single-page blobs, and v2 multi-chunk BLOB_IDX/BLOB_DATA records, recovers slot-by-slot past damaged item headers, and flags corrupt or XTS-A…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local NVS partition image or ESP flash dump |
| `partition_offset` | integer | no | range: 0..67108864 | `0` | 引擎原文：4096-byte aligned NVS start offset inside path |
| `partition_bytes` | integer | no | range: 4096..67108864 | `0` | 引擎原文：Optional 4096-byte multiple NVS slice length |
| `max_file_bytes` | integer | no | range: 4096..67108864 | `0` | 引擎原文：Maximum input file size in bytes |
| `max_decoded_bytes` | integer | no | range: 1024..134217728 | `0` | 引擎原文：Maximum estimated decoded NVS representation size in bytes |
| `max_entries` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Optional inline cap on decoded NVS entries; complete entries remain in --evidence_output |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_firmware_vector_table`

> Decode an ARM M-profile (armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main) interrupt vector table or RISC-V mtvec trap table from a local firmware binary at an explicit base_address and optional vector_table_offset without opening a session or executing code. Reports InitialSP, profile-specific architectural system exceptions (Reset, NMI, HardFault, SVCall, PendSV, SysTick; MemManage/BusFault/UsageFault/DebugMonitor on ARMv7-M and ARMv8-M Mainline; SecureFault on ARMv8-M Ma…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local firmware binary or flash dump |
| `architecture` | string | yes | enum: armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main, riscv | `"armv6-m"` | CPU 架构。Target profile: an ARM M-profile variant (armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main) or riscv |
| `base_address` | string | yes | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | 加载基址（十六进制）。32-bit load base address for file offset 0 |
| `vector_table_offset` | integer | no | range: 0..67108864 | `0` | 引擎原文：4-byte aligned byte offset of the vector table |
| `max_entries` | integer | no | range: 1..1024 | `0` | 引擎原文：Maximum 32-bit slots to decode |
| `svd_xml` | string | no | — | `""` | 引擎原文：Optional CMSIS-SVD XML text for external IRQ names |
| `max_svd_xml_nodes` | integer | no | range: 1..1000000 | `0` | 引擎原文：Maximum XML nodes admitted when parsing svd_xml |
| `max_svd_expanded_chars` | integer | no | range: 64..8388608 | `0` | 引擎原文：Maximum cumulative CMSIS-SVD interrupt metadata characters |
| `max_file_bytes` | integer | no | range: 4..67108864 | `0` | 引擎原文：Maximum input file size in bytes |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_kernel_build_config`

> Inspect a local Linux kernel image (vmlinux, raw arm64 Image, x86 bzImage/zImage or configs.ko) for the version/builder/compiler banner and embedded CONFIG_IKCONFIG. Returns config digest/count and paged, optionally exact-name-filtered CONFIG_* values. Only validated marker-framed gzip config is accepted; a literal marker is insufficient. Supported gzip bzImage payloads are searched; other compressed payloads require external decompression. Truncation is incomplete, not absence; budget exhaustio…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local vmlinux ELF, raw Image, x86 bzImage/zImage, or configs.ko |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum CONFIG_* options to examine; exceeding the budget fails without partial success |
| `max_config_bytes` | integer | no | range: 64..33554432 | `0` | 引擎原文：Maximum inflated bytes of one IKCFG gzip member (default 4 MiB) |
| `max_payload_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum inflated bytes of a bzImage gzip payload (default 128 MiB) |
| `offset` | integer | no | range: 0..65536 | `0` | 分页偏移。Number of matching CONFIG_* options to skip |
| `limit` | integer | no | range: 1..4096 | `0` | 单页数量。Maximum CONFIG_* options to return in this page |
| `name` | string | no | pattern: ^CONFIG_[0-9A-Z_a-z]+$ | `""` | 引擎原文：Exact CONFIG_* name to return. Omitted returns every option in the page |

#### `inspect_kernel_module`

> Inspect an uncompressed local ELF32/64 ET_REL Linux kernel module for ordered .modinfo entries, symbol CRCs, module/export/init/exit section facts and appended signature ranges/digests. No execution, struct module decoding or certificate validation. Missing known sections describe this image only. gzip/xz/zstd require external decompression; extract_artifact does not decode those module containers. Malformed headers or exhausted entry budgets fail without partial success. Portable on supported N…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64 kernel module or compressed .ko container |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum .modinfo and __versions entries plus file-backed __ksymtab* sections to examine; exceeding the budget fails without partial success |
| `max_modinfo_key_bytes` | integer | no | range: 1..536870912 | `0` | 引擎原文：Maximum bytes retained per .modinfo key (default 256). Larger keys stay valid when their syntax is valid, with key null and omitted_fields naming key. Raise on the next call to retain them; no restart. Does not raise input, entry or raw-hex budgets. |
| `max_modinfo_value_bytes` | integer | no | range: 1..536870912 | `0` | 引擎原文：Maximum bytes retained per .modinfo value (default 4096). Larger values stay valid when their syntax is valid, with value null and omitted_fields naming value. Raise on the next call to retain them; no restart. Does not raise input, entry or raw-hex budgets. |

#### `inspect_macho`

> Inspect Mach-O slices, load commands, linkage, build metadata, segments/sections and permissions without launching Hopper. Returns command provenance and explicit coverage; segment and section file offsets are slice-relative, so add selected_architecture.container_file_offset for an input-file offset. detail summary retains complete Evidence for inspect_analysis_view kind macho rather than delivering large symbol lists inline. native_command_timeout_ms bounds each Xcode command, independently of…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted or complete returns the complete inspection Evidence. summary retains that complete Evidence in this session and returns its inspect_analysis_view summary; use normalized_result.parent_evidence_id for macho pages. |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_macho_function_starts`

> Decode LC_FUNCTION_STARTS and LC_DATA_IN_CODE for one thin Mach-O or one selected universal slice: paged function-start VM addresses and data-in-code entries (offset, length, kind, owning start). Counts cover every entry. Duplicate commands, tables outside __LINKEDIT, truncated ULEB128, non-monotonic or out-of-text addresses, and data-in-code entries that leave their section are limitations. A missing command is observed absence. No execution or disassembler. A universal file requires architectu…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local thin Mach-O or universal Mach-O image |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, load commands and the LINKEDIT ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_entries` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum function starts plus data-in-code entries to decode (default 2097152); a larger pair of tables fails without partial success |
| `kind` | string | no | enum: all, starts, data | `"all"` | 引擎原文：Return both tables, only function starts, or only data-in-code entries; counts always cover every entry |
| `offset` | integer | no | range: 0..4294967295 | `0` | 分页偏移。Zero-based index into each selected table |
| `limit` | integer | no | range: 0..4096 | `0` | 单页数量。Maximum entries to return from each selected table; 0 returns counts only |

#### `inspect_native_exports`

> Inspect PE/ELF exports without execution or an analysis engine; use inspect_macho for Mach-O. Returns named/ordinal/forwarded PE exports (ordinal, RVA, address) or defined ELF dynamic symbols with binding/type/version, preserving aliases, hidden versions and raw-name qualifications. Without SHT_DYNSYM, ELF uses PT_DYNAMIC with DT_HASH or DT_GNU_HASH; an indeterminate symbol count is unsupported. Readable fallback version indices and hidden flags are retained; unresolved version names or unreadab…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE or ELF image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_entries` | integer | no | range: 1..4194304 | `0` | 引擎原文：Maximum export rows, and declared dynamic symbols, to decode (default 262144); exceeding it fails without partial success |
| `max_text_bytes` | integer | no | range: 1..268435456 | `0` | 引擎原文：Maximum export name and version text retained across rows (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, tables and the ranges they reference (default 256 MiB). The file may be larger; its one hashing pass is not counted |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_native_initializers`

> List declared initializer/finalizer functions in a local ELF32/64 or selected Mach-O slice without execution. Returns paged slots and resolved target addresses/file offsets, sections, exact symbols and resolution basis from dynamic tags, constructor sections, relocations and fixups. Unestablished slots remain unresolved, never treated as stored zero targets. Missing declarations do not prove no code runs before main.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local ELF32/ELF64, thin Mach-O or universal Mach-O image |
| `max_structure_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes of one native header, section or load-command table this reader decodes, and of the section names decoded from it (default 16 MiB) |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |
| `offset` | integer | no | range: 0..65536 | `0` | 分页偏移。Zero-based index of the first returned entry |
| `limit` | integer | no | range: 1..4096 | `0` | 单页数量。Maximum entries to return (default 64, max 4096) |
| `architecture` | string | no | enum: x86, x86_64, arm, arm64, arm64e, arm64e.x1 | `"x86"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |

#### `inspect_pe_certificates`

> Inspect a local PE32/PE32+ certificate directory without executing it or verifying signatures. Returns WIN_CERTIFICATE ranges/types/digests and structurally decoded PKCS#7 signer, algorithm and X.509 identity fields when present. Missing directory does not establish globally unsigned status. Authenticode digest coverage, trust chains and timestamp validity remain unobserved. Malformed/truncated structures and unsupported PKCS#7 signed-data shapes fail without partial success. No Windows SDK or d…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_entries` | integer | no | range: 1..64 | `0` | 引擎原文：Maximum WIN_CERTIFICATE entries to examine; exceeding the budget fails without partial success |

#### `inspect_pe_imports`

> Inspect local PE32/PE32+ standard and delay-load imports without execution. Returns DLL/named/ordinal imports, ILT/IAT RVAs, descriptors and a pefile-compatible standard-table import hash only when its row sequence is complete and comparable. Missing declarations do not establish no API use; loaded IAT, bound snapshots and forward resolution remain unknown. Unreadable names/thunks or missing tables yield partial coverage; malformed headers or exhausted budgets fail. No Windows SDK or disassemble…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_dlls` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum import and delay-load descriptors to examine; exceeding the budget fails without partial success |
| `max_functions` | integer | no | range: 1..262144 | `0` | 引擎原文：Maximum imported functions to examine across every table; exceeding the budget fails without partial success |
| `max_text_bytes` | integer | no | range: 1..268435456 | `0` | 引擎原文：Maximum decoded DLL and function name text retained in one report (default 16 MiB) |

#### `inspect_pe_load_config`

> Inspect PE32/PE32+ TLS callbacks and sized load configuration without executing the image. Returns callback VA/RVA/file offsets and sections, security cookie, SafeSEH (PE32), CFG flags and table pointers/counts, EH continuation and XFG fields. Flag-derived mitigation claims are labeled inferred. Absent directories are null; malformed structures and exhausted budgets fail without partial success. Reads a stable local regular file without a disassembler.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_callbacks` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum non-null TLS callbacks to examine; exceeding the budget fails without partial success |

#### `inspect_pe_overlay`

> Report the overlay appended after a PE32/PE32+ image without executing it. Image end is the maximum of SizeOfHeaders and every contributing section's declared PointerToRawData plus SizeOfRawData; each section also records its loader-rounded pointer, which does not shorten that end. Zero-size and uninitialized sections are listed and do not extend that end. present is false when no bytes follow the image. A security directory that passes extent checks and lies inside the overlay is split into cer…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 64 MiB) |

#### `inspect_pe_resources`

> Inspect a local PE32/PE32+ resource tree without execution: type/name/language identities, empty branches, UTF-16 names, payload RVA/file ranges/digests and static group-icon candidates. Language fallback, image decoding and actual UI loading remain unknown. Malformed/ambiguous mappings, non-identical overlaps or exhausted budgets fail without partial success. No Windows SDK or disassembler required.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32/PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_metadata_bytes` | integer | no | range: 1024..268435456 | `0` | 引擎原文：Maximum bytes of the complete resource result retained before refusal (default 8 MiB) |
| `max_entries` | integer | no | range: 1..65536 | `0` | 引擎原文：Maximum resource directory entries to examine; exceeding the budget fails without partial success |

#### `inspect_pe_unwind_ranges`

> Inspect the x64 PE exception directory (.pdata RUNTIME_FUNCTION entries): paged function begin/end/unwind RVAs, whether each entry starts a function or is a chained fragment of another, and each chain's parent and primary entry. Counts cover every entry; malformed, unsorted, overlapping or unreadable entries are flagged. Leaf functions have no entry, so a missing entry does not prove no function starts there. No execution or disassembler; other machines report unsupported_machine.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local PE32+ image |
| `max_file_bytes` | integer | no | range: 64..536870912 | `0` | 引擎原文：Maximum bytes this reader reads from the artifact: headers, directories and the ranges they reference (default 64 MiB). The file may be larger; its one hashing pass is not counted |
| `max_entries` | integer | no | range: 1..16777216 | `0` | 引擎原文：Maximum exception-directory entries to decode (default 2097152); a larger directory fails without partial success |
| `kind` | string | no | enum: all, primary, chained, issues | `"all"` | 引擎原文：Return every entry, only primary function entries, only chained fragments, or only entries with issues; counts always cover every entry |
| `offset` | integer | no | range: 0..4294967295 | `0` | 分页偏移。Zero-based index into the selected entries |
| `limit` | integer | no | range: 0..4096 | `0` | 单页数量。Maximum entries to return in this page; 0 returns counts only |

#### `inspect_plist`

> Parse Info.plist from an open binary or bundle-resource session, or select path within that session. Use open_binary or open_bundle_resources first. Returns normalized JSON from a private temporary copy of the selected plist. native_command_timeout_ms bounds each file/plutil command independently of input, decode and nesting limits. XML requires plutil validation and may be refused at a shallower depth.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。App, Mach-O or plist path |
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_recorded_crash`

> Inspect a saved Linux ELF64 little-endian amd64/AArch64 core without launching its target or attaching to a live PID. Returns recorded segments, raw notes/ranges, thread registers and SIGINFO as digest-bound Evidence. Historical PIDs do not establish current identity; note coverage and signal/thread joins remain unknown. Optional caller-configured GDB/pwndbg adds core-only mapping candidates from the same snapshot; zero flags mean unknown permissions. Linux x64 requires the documented pwntools p…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Linux ELF64 amd64 or AArch64 little-endian core |
| `include_debugger_context` | boolean | no | — | `false` | 引擎原文： |
| `pwntools_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for each owned pwntools command in this call. Omitted means 30000, range 1..2147483647; applies on the next call. Independent CPU, output, diagnostic, file and address-space allowances are selected in producer_limits. input_bytes overrides REA_PWNTOOLS_MAX_INPUT_BYTES; otherwise that launch default applies. |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0,"diagnostic_bytes":0,"address_space_bytes":0,"file_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.diagnostic_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.address_space_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.cpu_seconds` | integer | no | range: 1..∞ | `0` | 引擎原文： |

#### `inspect_signature`

> Inspect the selected Mach-O slice's signing identity, hashes, authorities, requirement, entitlements and hardened-runtime state from a digest-verified snapshot. Other slices are checked for unsigned state with separate metadata coverage. Returns command provenance; native_command_timeout_ms bounds each codesign command independently of output admission.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `inspect_windows_shortcut`

> Inspect a local Windows Shell Link (.lnk) without resolving or executing its target, COM, or network access. Returns header/time/display facts, target-ID/link-info paths, arguments, working directory/icon and ExtraData observations, with raw hashes for unknown structures. Tracker and behavioral observations are derived. Malformed structures, odd Unicode lengths or exhausted budgets return typed failures or explicitly partial coverage with the failing offset. No Windows SDK required.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local Windows Shell Link (.lnk) file |
| `max_file_bytes` | integer | no | range: 76..16777216 | `0` | 引擎原文：Maximum stable artifact bytes to read (default 1 MiB) |
| `max_id_list_items` | integer | no | range: 1..4096 | `0` | 引擎原文：Maximum LinkTargetIDList items to examine; exceeding the budget fails without partial success |
| `max_extra_data_blocks` | integer | no | range: 1..1024 | `0` | 引擎原文：Maximum ExtraData blocks to examine; exceeding the budget fails without partial success |
| `max_string_bytes` | integer | no | range: 1..1048576 | `0` | 引擎原文：Maximum retained string payload bytes across StringData, LinkInfo, and ExtraData (default 64 KiB) |

#### `inspect_with_objdump`

> Inspect a local artifact with caller-selected objdump and GNU-style arguments; the executable implementation/version is unverified. operation disassemble optionally scopes to symbol; omission selects all code sections. operation architectures needs no path and captures -i output without establishing artifact support. Returns authoritative stdout/stderr and artifact SHA-256, with lossy UTF-8 and truncation explicit; there is no stable normalized disassembly format. DWARF debug links are off unles…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | no | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Path to the local artifact to inspect. |
| `operation` | string | yes | enum: file_headers, section_headers, symbols, relocations, dwarf, disassemble_all, disassemble, architectures | `"file_headers"` | 引擎原文：GNU-style objdump operation to run. |
| `follow_debug_links` | boolean | no | — | `false` | 引擎原文：Follow local DWARF debug links. External debug-file identity is not bound to Evidence. |
| `command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds. Target preflight shares one budget across stat and digest, and the one-shot command receives that budget again (default 120000 each). Omitted means 120000. Applies on the next call. Output admission is separately controlled by max_output_bytes; does not raise Ghidra or Hopper startup deadlines or debugger session deadlines. |
| `max_output_bytes` | integer | no | range: 1..44651859 | `0` | 引擎原文：Combined stdout/stderr byte budget before decoding (default 16777216, range 1..44651859). Applies on the next call without restarting REA. The maximum reserves JSON-escaping space for both Evidence mirrors under Node's single-string ceiling. Reaching it stops collection and requests provider termination; completion remains unknown. Confirm effects and cleanup before repeating a command. Does not r… |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: the original Evidence when it fits the agent result budget, otherwise the retained summary. complete returns the original Evidence; summary retains that complete parent and returns command output once with completion and source context. |
| `symbol` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Native symbol to select with the disassemble operation; the selected executable controls matching and boundaries. |

#### `list_architectures`

> List thin/universal Mach-O slices with file offsets, sizes, alignment, coverage and native-tool provenance. native_command_timeout_ms bounds lipo, independently of output admission.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `native_command_timeout_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Wall-clock budget in milliseconds for each macOS native command in this call (lipo, codesign, plutil, swift-demangle, and the other allowlisted Xcode tools). Omitted means 60000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte output allowance or the 65536-byte failure-diagnostic excerpt. Named native_command_timeout_ms rather than command_timeout_ms … |

#### `list_cutter_sessions`

> Find live REA bridge sessions in Cutter and return document identity and bridge-directory security status. Examines at most 256 descriptors with up to eight concurrent probes; excess capacity returns bridge_directory_capacity_exceeded, not an empty session list. The fixed discovery budget is separate from REA_BRIDGE_MAX_REQUEST_BYTES and cannot be raised at runtime.

_该工具没有参数，传 `{}`。_

#### `observe_native_calls`

> Launch the active Mach-O under LLDB and record selected function/Objective-C method entries; the owned process is killed at max_events or duration_ms. Target execution uses the caller's permissions and may write files, show UI or use network. Hits auto-continue; REA evaluates no expressions and attaches to no other process. Returns addresses, thread/module/symbol, raw argument registers, selector/receiver facts, optional frames, stdout/stderr and limitations. Hardened-runtime targets need get-ta…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `capture_limits` | object | no | — | `{"trace_bytes":0,"trace_frames":0,"breakpoint_location_bytes":0,"other_stops":0,"selector_bytes":0}` | 引擎原文： |
| `capture_limits.trace_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `capture_limits.trace_frames` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.breakpoint_location_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `capture_limits.other_stops` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `capture_limits.selector_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `capture_limits.output_bytes` | integer | no | range: 1..536870888 | `0` | 引擎原文： |
| `breakpoints` | array | yes | — | `[]` | 引擎原文： |
| `arguments` | array | no | — | `[]` | 工具参数对象。 |
| `environment` | object | no | — | `{}` | 引擎原文： |
| `working_directory` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `duration_ms` | integer | no | range: 100..600000 | `0` | 引擎原文：Instrumentation duration in milliseconds |
| `max_events` | integer | no | range: 1..100000 | `0` | 引擎原文： |
| `argument_registers` | integer | no | range: 0..8 | `0` | 引擎原文： |
| `backtrace_frames` | integer | no | range: 0..64 | `0` | 引擎原文： |

#### `observe_native_ui`

> Observe one already-running native app window by PID/window ID, bound to the active Mach-O target. Returns a bounded accessibility tree and window screenshot; screenshot or accessibility must be enabled. Permission denial does not broaden capture or launch the target. native_ui_deadline_ms sets this call's deadline independently of output and wait-step limits. Use capture_native_ui_scenario to interact.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `pid` | integer | yes | range: 1..∞ | `0` | 引擎原文：Existing application PID |
| `window_id` | integer | yes | range: 1..∞ | `0` | 引擎原文：Exact selected application window ID |
| `screenshot` | boolean | no | — | `false` | 引擎原文：Capture the selected window; screenshot or accessibility must be enabled. |
| `accessibility` | boolean | no | — | `false` | 引擎原文：Read the selected window accessibility tree; screenshot or accessibility must be enabled. |
| `max_nodes` | integer | no | range: 1..∞ | `0` | 引擎原文：Maximum accessibility nodes per capture |
| `native_ui_deadline_ms` | integer | no | range: 1..2147483647 | `0` | 引擎原文：Deadline in milliseconds for this UI observation or scenario, including helper preparation and captures. Omitted means 180000. Integer from 1 to 2147483647. Applies on the next call. Does not raise the fixed 67108864-byte scenario output allowance or the 180000 ms cap on one wait step. A partial observation may already be retained when this deadline expires. |

#### `rizin_debug_command`

> Run one unrestricted command in a persistent Rizin debugger; it can access target state, plugins, shell, files and network. Returns raw/interleaved session output as Evidence. Output/frame limits stop the owned debugger and retain partial output with output_truncated and unknown completion. Prequeued unsolicited frames refuse the call because correlation is ambiguous. This shared-server operation retires binary analysis: close Ghidra explicitly first, then reopen the binary after effects settle.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |
| `command` | string | yes | — | `""` | 引擎原文：One unrestricted Rizin command to run in Cutter. |

#### `rizin_debug_session_status`

> Return observed lifecycle state and bounded recent NUL-framed output and process diagnostics for one Rizin debugger session; closed_reason says why a closed session stopped, truncation fields report discarded data, and output_invalid_utf8 reports whether invalid UTF-8 has been observed in session frame bytes; recent output may contain replacement characters.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `session_id` | string | yes | pattern: ^([0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}\|00000000-0000-0000-0000-000000000000\|ffffffff-ffff-ffff-ffff-ffffffffffff)$ | `""` | 引擎原文： |

#### `start_gdb_session`

> Start a persistent caller-supplied GDB session and return its session ID. Linux only; detaching a live inferior during close requires a verified durable output TTY. Startup suppresses init files and auto-loading, preferring MI3. Optional executable hashes and loads an initial file without running it; command Evidence names this initial selection, and later console loads do not rebind it. Omission leaves the session target unknown. Optional inferior_tty selects a verified terminal for later infer…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `executable` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Initial local file to hash and load without running it; command Evidence retains this initial selection. |
| `inferior_tty` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文：Caller-selected durable TTY for output from a live GDB inferior. |

#### `start_rizin_debug_session`

> Start a persistent Rizin debugger for one selected target/backend. Linux and a caller-selected TTY for inferior stdin/stdout/stderr are required; the target may use that terminal after detach. Startup suppresses user settings/scripts while retaining plugins. Detach requires verified output sinks, no target access to the debugger command stream, and dbg.exitkills=false. Capabilities depend on the installed backend. This shared-server operation retires binary analysis: close Ghidra explicitly firs…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `inferior_tty` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Caller-selected durable TTY for output from a live GDB inferior. |
| `backend` | string | no | — | `""` | 引擎原文：Optional Rizin IO debugger backend name. |

### 工具族: 抓包（pcap）

#### `inspect_pcap_capture`

> Summarize a saved pcap/pcapng snapshot: exact packet count, SHA-256, IP endpoints, DNS questions/addresses, TLS SNI, protocols and HTTP URIs. Use inspect_packet_capture for caller-selected TShark fields or display filters. Omitted detail returns full Evidence within the agent result budget, else the retained summary; detail summary retains it for inspect_analysis_view kind pcap. Unknown DNS attribution and excluded credentials stay explicit. Requires caller-supplied capinfos/tshark and Linux prl…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local pcap or pcapng capture file to inspect |
| `producer_limits` | object | no | — | `{"input_bytes":0,"output_bytes":0}` | 引擎原文：JSON producer budget overrides. Keys and units follow this operation's producer_limits contract; changes apply on this call without restart and preserve tighter inherited OS limits. |
| `producer_limits.input_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `producer_limits.output_bytes` | integer | no | range: 1..134217728 | `0` | 引擎原文： |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omitted: complete Evidence inline when its JSON fits the agent result budget (delivery.agent_result_budget_bytes, default 32768 bytes) and this session can page a summary; otherwise the retained summary, with delivery facts naming the budget and the inspect_analysis_view recovery. complete always returns the complete analysis Evidence inline. summary retains that complete Evidence in this session … |

#### `inspect_pcap_client`

> Inspect the caller-selected tshark and capinfos binaries: selected commands, selection sources, and versions. Both tools must be usable. Reads no capture file. REA never installs the Wireshark suite; select binaries with REA_TSHARK_COMMAND and REA_CAPINFOS_COMMAND (absolute) or from PATH.

_该工具没有参数，传 `{}`。_

### 工具族: 会话与证据（session）

#### `binary_session`

> Inspect current target, provider capabilities, analysis and server identity without starting analysis. Default summary reports Ghidra checkpoint/ephemeral mode in capabilities[].shared_limitations; detail complete adds diagnostics, candidate capabilities and tool flags. Set refresh_candidates true to recheck provider readiness without changing the active engine. analysis_provider_candidates_observed distinguishes fresh observations from selection-time facts. open_binary with provider_id can repl…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Start with summary (default): it keeps open state, the binding, current-route capabilities (including selected Ghidra checkpoint mode), each provider candidate's selection source, availability and target-support status, code and reason with its rejection codes, and every tool's availability, reason and remediation; omitted_fields lists what it leaves out. Request complete only when you need unavai… |
| `refresh_candidates` | boolean | no | — | `false` | 是否重新探测分析引擎可用性。 |
| `expected_package_version` | string | no | — | `""` | 期望的引擎包版本。 |
| `expected_catalog_digest` | string | no | pattern: ^[0-9a-f]{64}$ | `""` | 期望的工具目录摘要。 |
| `expected_server_path` | string | no | pattern: ^[^\x00]*$ | `""` | 期望的服务器路径。 |

#### `build_call_path`

> Build the shortest direct-callee paths from complete analyze_function Evidence supplied inline or by exact retained-evidence references. References reuse the complete parent of an analyze_function summary without resending dossiers. Uses exact canonical addresses. max_paths (default 64) is a caller-selected count preference, recorded in Evidence only when the caller selects it; the first shortest path is always returned, and a 2 MiB serialized paths-field budget bounds the paths after it. total_…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `functions` | array | yes | — | `[]` | 引擎原文： |
| `start` | object | yes | — | `{"address":""}` | 引擎原文：Inclusive start address; use an overlay address space to search it |
| `start.address` | string | yes | pattern: ^(?:(?:[\-.0-9A-Z_a-z~]\|%[0-9A-Fa-f]{2})+:)?0[Xx][0-9A-Fa-f]+$ | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `goal` | object | yes | — | `{"address":""}` | 引擎原文： |
| `goal.address` | string | yes | pattern: ^(?:(?:[\-.0-9A-Z_a-z~]\|%[0-9A-Fa-f]{2})+:)?0[Xx][0-9A-Fa-f]+$ | `""` | 引擎原文：Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `max_paths` | integer | no | range: 1..∞ | `0` | 引擎原文： |

#### `capture_process_scenario`

> Run a caller-selected command under a PTY and return process capture Evidence and unknowns. It runs with the user's permissions, can change files or use network, and is not a sandbox. dry_run validates and returns a rea.process-scenario-plan without launching. Command names use inherited PATH; cwd defaults to the caller's and environment overrides augment inheritance. Filesystem observation is opt-in through filesystem_observation_paths. Terminal size must satisfy columns × (rows + scrollback) <…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `executable` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Initial local file to hash and load without running it; command Evidence retains this initial selection. |
| `arguments` | array | no | — | `[]` | 工具参数对象。 |
| `dry_run` | boolean | no | — | `false` | 引擎原文：Run every stage and report, but write nothing |
| `working_directory` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `environment` | object | no | — | `{}` | 引擎原文： |
| `filesystem_observation_paths` | array | no | — | `[]` | 引擎原文： |
| `terminal` | object | no | — | `{"columns":0,"rows":0,"scrollback":0}` | 引擎原文： |
| `terminal.columns` | integer | no | range: 2..65535 | `0` | 引擎原文： |
| `terminal.rows` | integer | no | range: 1..65535 | `0` | 引擎原文： |
| `terminal.scrollback` | integer | no | range: 0..∞ | `0` | 引擎原文： |
| `events` | array | no | — | `[]` | 引擎原文： |
| `timeout_ms` | integer | no | range: 1..∞ | `0` | 本次调用的超时毫秒数。Deadline in milliseconds for the owned EVMole worker command (default 30000), not carrier acquisition or final reply reads. An integer from 1 to 2147483647 applies on the next call. Does not raise the separately selected producer_limits or the 256 MiB worker heap. |
| `idle_timeout_ms` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `settle_ms` | integer | no | range: 0..∞ | `0` | 引擎原文： |
| `finalization_ms` | integer | no | range: 0..∞ | `0` | 引擎原文： |
| `limits` | object | no | — | `{"output_bytes":0,"files":0,"file_bytes":0,"processes":0,"filesystem_depth":0}` | 引擎原文： |
| `limits.output_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `limits.files` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `limits.file_bytes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `limits.processes` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `limits.filesystem_depth` | integer | no | range: 0..∞ | `0` | 引擎原文： |
| `normalization` | object | no | — | `{"paths":false,"pids":false,"ports":false,"time_bucket_ms":0,"patterns":[]}` | 引擎原文： |
| `normalization.paths` | boolean | no | — | `false` | 引擎原文： |
| `normalization.pids` | boolean | no | — | `false` | 引擎原文： |
| `normalization.ports` | boolean | no | — | `false` | 引擎原文： |
| `normalization.time_bucket_ms` | integer | no | range: 1..∞ | `0` | 引擎原文： |
| `normalization.patterns` | array | no | — | `[]` | 引擎原文： |

#### `close_binary`

> Release the active engine and owned resources while retaining investigation Evidence and complete Unknown history in memory. Drains earlier requests and queues later ones. If cleanup fails, keep this connection and retry close_binary without snapshot_path after the reported condition settles. Optional snapshot_path saves a target-bound snapshot first; resource-only sessions have no snapshot binding, existing files require overwrite, and failed saves keep the engine open. Metadata edits prevent i…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `snapshot_path` | string | no | pattern: ^[^\x00]*$ | `""` | 快照文件保存路径。 |
| `overwrite` | boolean | no | — | `false` | 是否覆盖已有快照。Allow replacing an existing device file; refused by default |

#### `compare_artifacts`

> Compare complete artifact inventories by occurrence path, content identity, metadata and graph relations; root . identifies the outer container separately. Accepts complete inline Evidence, {kind:"retained-evidence",evidence_id} for inspect_artifact/nested inventory/retained summary, {kind:"evidence-file",path:"/absolute/bundle.json"} with optional evidence_id, or {kind:"path",path:"/absolute/dir"} to inventory a file or directory in place. Summaries resolve to their complete parent in that sess…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{}` | 引擎原文：Left-hand input used for comparison or differential execution. |
| `right` | object | yes | — | `{}` | 引擎原文：Right-hand input used for comparison or differential execution. |

#### `compare_bundles`

> Compare two canonical Evidence bundles by exact record membership, explicit one-to-one observation pairs, and complete residual-unknown revision histories. Supply absolute local filesystem paths; relative paths are rejected. Missing bundle members describe omission only, never behavioral equivalence; output is digest-anchored and returns every change inline.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left_bundle_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `right_bundle_path` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `record_pairs` | array | no | — | `[]` | 引擎原文：Inline JSON array or local JSON file of left_evidence_id/right_evidence_id pairs |

#### `compare_functions`

> Compare two explicit analyze_function Evidence records or exact retained session references across identity, exact provider text, calls, references, strings, and address-normalized CFG topology. The same authenticated Evidence record or compatible same-artifact entry coordinates establish correspondence independently of symbol origin; metadata and text changes remain separate. Missing or provider-incompatible facets remain truncated or unknown; every conclusion cites both Evidence sets. Declared…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |

#### `compare_process_captures`

> Compare compatible process captures, inline or by {kind:"retained-evidence",evidence_id}, across terminal, interaction, lifecycle, process, filesystem, command-shim, HTTP and WebSocket observations. Optional trace_spec checks explicit partial-order or finite-trace assertions, including selected timing. Observer timing alone does not establish changed behavior; timestamps or sorting never establish concurrency. Missing, journal-free or truncated observations never establish equivalence. Declared …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{}` | 引擎原文：Left-hand input used for comparison or differential execution. |
| `right` | object | yes | — | `{}` | 引擎原文：Right-hand input used for comparison or differential execution. |
| `trace_spec` | object | no | — | `{}` | 引擎原文： |
| `max_capture_age_ms` | integer | no | — | `0` | 引擎原文：Maximum permitted capture age ms for this operation. |

#### `correlate_static_and_runtime`

> Evaluate every explicit caller-declared hypothesis between static and runtime comparison Evidence supplied inline or by exact retained-evidence references. Similar names or paths are never auto-matched, consistent cochange never proves causality, and unknown or truncated inputs remain unresolved. Returns all correlations and their complete Evidence closure inline. Declared Evidence fields accept complete records or {"kind":"retained-evidence","evidence_id":"ev_..."}. For a complete source, use t…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `static_comparisons` | array | yes | — | `[]` | 引擎原文： |
| `runtime_comparisons` | array | yes | — | `[]` | 引擎原文： |
| `mappings` | array | yes | — | `[]` | 引擎原文： |

#### `export_evidence_bundle`

> Atomically write the session's deterministic Evidence bundle to the requested local path. Existing files require overwrite: true; records and manifests use canonical byte-stable ordering.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `overwrite` | boolean | no | — | `false` | 是否覆盖已有快照。Allow replacing an existing device file; refused by default |

#### `find_changed_behavior`

> Aggregate validated process, artifact, and function comparison Evidence, supplied inline or by exact retained-evidence references from this session. Original records and their complete source closure remain authenticated; summaries do not substitute for comparisons. Runtime observations remain distinct from static behavior candidates; missing or incomplete comparisons produce unresolved findings, never causal claims. Returns every finding inline. Declared Evidence fields accept complete records …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `comparisons` | array | yes | — | `[]` | 引擎原文： |

#### `get_evidence_bundle`

> Read retained Evidence and tracked questions without rerunning providers; detail links with linked_evidence_id finds direct referrers, even if the cited ID is missing here. Default complete returns an importable canonical bundle. detail summary lists record metadata; offset or limit pages matches in canonical Evidence ID order with page.next_offset, while omitting both returns every match. Summary matching-record and link counts cover all filtered records. detail records pages complete records w…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `detail` | string | no | enum: complete, summary, records, links | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |
| `filters` | object | no | — | `{"evidence_id":"","operation":"","target_sha256":"","analysis_profile_digest":"","procedure_address":""}` | Evidence 过滤条件对象。 |
| `filters.evidence_id` | string | no | pattern: ^ev_[0-9a-f]{64}$ | `""` | 引擎原文： |
| `filters.operation` | string | no | — | `""` | 引擎原文：GNU-style objdump operation to run. |
| `filters.target_sha256` | string | no | pattern: ^[0-9a-f]{64}$ | `""` | 引擎原文： |
| `filters.analysis_profile_digest` | string | no | pattern: ^[0-9a-f]{64}$ | `""` | 引擎原文： |
| `filters.procedure_address` | string | no | — | `""` | 引擎原文： |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting index in PID order; defaults to 0 |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |
| `traversal` | string | no | enum: direct, retained-closure | `"direct"` | 链接遍历方式：direct 或 retained-closure。 |
| `linked_evidence_id` | string | no | pattern: ^ev_[0-9a-f]{64}$ | `""` | 要查找引用关系的 Evidence id。 |
| `link_status` | string | no | enum: missing, retained, all | `"missing"` | 链接状态过滤：missing、retained 或 all。 |

#### `get_navigation_context`

> Return the selected document, current address, and containing/current procedure in one provider-neutral result. The result reflects sequential provider observations, not an atomic cursor snapshot; a cursor outside any procedure returns procedure: null.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `import_evidence_bundle`

> Read the JSON bundle at the supplied local path, validate every Evidence ID and canonical manifest, then atomically merge it. Imported content is data only and is never executed. Import restores registry entries present in the bundle; questions embedded in Evidence do not automatically become Unknown registry entries.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `inspect_address_context`

> Inspect one explicit reproducible address for its analyzed name, containing procedure, regular and inline comments, and matching bookmarks. Each unsupported facet returns a typed unavailable outcome. A facet rejected for invalid input, source Evidence integrity, or a resource constraint retains its canonical error and recovery alongside successful facets. Use xrefs, assembly, or pseudocode for those deeper views.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `address` | string | yes | — | `""` | 地址。Procedure name or address. Supply at least one of the positional address or --procedure. Alternatively, use --file-offset alone. |
| `document` | string | no | — | `""` | 文档 / 数据库名称。 |

#### `list_unknowns`

> List tracked questions' current revisions in deterministic ID order, with exact status/severity/domain filters. Complete inline by default; offset/limit pages the filtered order, total counts matches and next_offset null means exhausted. Unresolved, contradicted and non-truth dispositions stay distinct. An empty registry does not mean retained Evidence has no residual questions; inspect that Evidence or its analysis view.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `status` | string | no | enum: open, investigating, blocked, contradicted, resolved | `"open"` | 引擎原文： |
| `severity` | string | no | enum: low, medium, high, critical | `"low"` | 引擎原文： |
| `domain` | string | no | — | `""` | 引擎原文： |
| `offset` | integer | no | range: 0..∞ | `0` | 分页偏移。Zero-based starting index in PID order; defaults to 0 |
| `limit` | integer | no | range: 1..∞ | `0` | 单页数量。Maximum functions to attempt on this call after skipping verified files and functions recorded as external. Further matches remain for a later resume. |

#### `match_native_functions`

> Pair two retained list_procedures inventories by unique exact symbols, then unique identical observed bytes. Optional same-context name/body/byte/dossier Evidence adds static facts; compatible CFG/call/string fingerprints propose unresolved groups only. Duplicate candidates stay unresolved, and only_left/right means unpaired within inputs, not proven addition/removal. Default summary retains the full matching for function-matches pages; complete returns every group. byte-sources identifies selec…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Left capture Evidence JSON path |
| `right` | object | yes | — | `{"kind":"retained-evidence","evidence_id":""}` | 引擎原文：Right capture Evidence JSON path |
| `left_observations` | array | no | — | `[]` | 引擎原文： |
| `right_observations` | array | no | — | `[]` | 引擎原文： |
| `detail` | string | no | enum: summary, complete | `"summary"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。Omit for complete Evidence when it fits the agent result budget (32768 compact JSON bytes by default, about 11k tokens) and its summary otherwise; complete always delivers everything; summary needs --evidence_output |

#### `open_binary`

> Open a validated local artifact or analysis database and bind its analysis provider. Switching target/provider can discard ephemeral Ghidra edits even if the later open fails; retained investigation Evidence does not restore them. Reopening the same target/profile retains the engine and edits. provider_id selects a provider or deterministic auto routing, with no failure fallback. Omitted format uses headers; format dos-com admits 1..65280 headerless bytes, while raw-binary requires architecture …

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |
| `format` | string | no | enum: dos-com, raw-binary, gamecube-dol, esp-flash-image | `"dos-com"` | 声明的输入格式。Producer capture format |
| `architecture` | string | no | enum: 6502, 8051, x86, x86_64, arm, arm64, m68k | `"6502"` | CPU 架构。Slice to read from a universal Mach-O, by CPU family; arm64e and arm64e.x1 read only a slice of that subtype, the same match lipo uses when it thins a file; when several slices share a family, arm64 (arm64 or arm64v8) or x86_64 names the subtype, and a value matching several slices is refused; required for universal files |
| `entry_point` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | 入口地址（十六进制）。Caller-supplied code entry address (0xhex), also the load address without --base-address; required with --target-format raw-binary unless --architecture-variant is given, optional with gamecube-dol (must equal the DOL header entry) |
| `base_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | 加载基址（十六进制）。Address of file offset 0. REA passes -n and -m, so Rizin maps the file there as a raw image, reads no format headers, and keeps its default decoder unless asm_arch and asm_bits select one. |
| `architecture_variant` | string | no | enum: armv6-m, armv7-m, armv7e-m, armv8-m.base, armv8-m.main, armv8.1-m.main | `"armv6-m"` | 引擎原文：ARM M-profile variant of a raw image, decoded in Thumb state; requires --architecture arm and --base-address |
| `vector_table_address` | string | no | pattern: ^0x[0-9A-Fa-f]{1,16}$ | `""` | 引擎原文：Address of the M-profile vector table (0xhex) when --entry-point is omitted and the table is not at --base-address |
| `flash_offset` | string | no | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | 引擎原文：Flash address (0xhex) of the dump's first byte |
| `partition_table_offset` | string | no | pattern: ^0x[0-9A-Fa-f]{1,8}$ | `""` | 引擎原文：Flash address (0xhex, a multiple of 0x1000) of the partition table; disables the table scan |
| `provider_id` | string | no | — | `"auto"` | 分析引擎 id，或 auto 自动选择。 |
| `snapshot_path` | string | no | pattern: ^[^\x00]*$ | `""` | 快照文件保存路径。 |

#### `open_bundle_resources`

> Open a local app bundle for read-only plist, Interface Builder, asset catalog, and keyed archive inspection without resolving or inventing its executable identity. This switches the shared session to a resource-only lane; executable analysis is unavailable until another target is opened.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Artifact file or existing .jdb2 project database, resolved by the running JEB client |

#### `record_unknown`

> Create one deterministic residual unknown and immutable mutation evidence. Its scope is the active binary analysis target digest, or null without an active target; supporting Evidence does not select the scope. Scope contributes to stable identity. Validates all evidence and relationship references, and rejects duplicate stable identity.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `question` | string | yes | — | `""` | 引擎原文： |
| `severity` | string | yes | enum: low, medium, high, critical | `"low"` | 引擎原文： |
| `domain` | string | yes | — | `""` | 引擎原文： |
| `comparison_conclusion_scope` | object | no | — | `{"comparison_evidence_id":"","dimensions":[]}` | 引擎原文： |
| `comparison_conclusion_scope.comparison_evidence_id` | string | yes | pattern: ^ev_[0-9a-f]{64}$ | `""` | 引擎原文： |
| `comparison_conclusion_scope.dimensions` | array | yes | — | `[]` | 引擎原文： |
| `required_authority` | string \| null | yes | — | `"shipped-artifact"` | 引擎原文： |
| `required_confidence` | string | yes | enum: observed, derived, inferred | `"observed"` | 引擎原文： |
| `required_environment` | object \| null | yes | — | `{"id":"","platform":"","architecture":"","isolation":"none"}` | 引擎原文： |
| `recommended_probes` | array | yes | — | `[]` | 引擎原文： |
| `relationships` | array | yes | — | `[]` | 引擎原文： |
| `supporting_evidence_ids` | array | no | — | `[]` | 引擎原文： |
| `contradicting_evidence_ids` | array | no | — | `[]` | 引擎原文： |

#### `reset_investigation`

> Discard retained Evidence and Unknown revision history, including engine replay/source bindings, while keeping a healthy active engine open. Drains earlier work and queues later requests. Optional save_path atomically syncs and publishes a complete bundle first; import_evidence_bundle restores its IDs/history. Cancellation, failed save or incomplete cleanup preserves records; any already-published checkpoint is reported. Without save_path, records are lost. binary_session reports the representat…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `save_path` | string | no | pattern: ^[^\x00]*$ | `""` | 引擎原文： |
| `overwrite` | boolean | no | — | `false` | 是否覆盖已有快照。Allow replacing an existing device file; refused by default |

#### `update_unknown`

> Append a full-state revision to one tracked question, with immutable mutation Evidence. Requires exact expected_revision; stale writers fail rather than overwrite. The question keeps its original scope, while mutation Evidence uses the active target digest or null and can have a different subject.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `unknown_id` | string | yes | pattern: ^unk_[0-9a-f]{64}$ | `""` | 引擎原文： |
| `expected_revision` | integer | yes | range: 1..∞ | `0` | 引擎原文： |
| `status` | string | yes | enum: open, investigating, blocked, contradicted, resolved | `"open"` | 引擎原文： |
| `severity` | string | yes | enum: low, medium, high, critical | `"low"` | 引擎原文： |
| `supporting_evidence_ids` | array | yes | — | `[]` | 引擎原文： |
| `contradicting_evidence_ids` | array | yes | — | `[]` | 引擎原文： |
| `required_authority` | string \| null | yes | — | `"shipped-artifact"` | 引擎原文： |
| `required_confidence` | string | yes | enum: observed, derived, inferred | `"observed"` | 引擎原文： |
| `required_environment` | object \| null | yes | — | `{"id":"","platform":"","architecture":"","isolation":"none"}` | 引擎原文： |
| `recommended_probes` | array | yes | — | `[]` | 引擎原文： |
| `relationships` | array | yes | — | `[]` | 引擎原文： |
| `resolution` | object \| null | yes | — | `{"disposition":"verified","rationale":"","evidence_ids":[]}` | 引擎原文： |

#### `verify_reconstruction`

> Verify a finite typed behavioral, structural, and visual specification against a canonical Evidence bundle. Pass means every declared claim has complete comparable authority—not global source equivalence; changed claims fail and missing, limited, or unresolved evidence stays unknown.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `specification` | object | yes | — | `{"name":"","claims":[]}` | 引擎原文： |
| `specification.name` | string | yes | — | `""` | 引擎原文：Env folder and env id (kebab-case); default the manifest's name, or the capture file's name when the origin is a loopback or IP address |
| `specification.claims` | array | yes | — | `[]` | 引擎原文： |

#### `verify_unknown_resolution`

> Check a tracked question's current resolution against bundled Evidence, required authority/confidence/environment and revision integrity. Withdrawn and out-of-scope dispositions do not establish truth.

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `unknown_id` | string | yes | pattern: ^unk_[0-9a-f]{64}$ | `""` | 引擎原文： |

### 工具族: UEFI（uefi）

#### `extract_uefi_firmware`

> Extract FFS bodies and section payloads from a local UEFI image into an absent directory. A volume, file or section selection includes its descendants. Use source_stream with an offset from a decoded stream or when offsets are ambiguous. Results include SHA-256, source ranges, the owning FFS file (GUID, UI name, type) and decode derivations; original_file_range is null for decoded bytes. Unsupported carriers are optional and decoding gaps remain visible. Default summary retains the complete mani…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local UEFI firmware image |
| `output_directory` | string | yes | pattern: ^[^\x00]*$ | `""` | 引擎原文：Local directory for the pulled APK set; REA creates a package-named subdirectory inside it |
| `target` | object | no | — | `{"kind":"whole-image"}` | 引擎原文：Process ID for attach or program path for spawn |
| `max_depth` | integer | no | range: 1..5 | `0` | 引擎原文：Nesting depth for sections and volumes inside compressed payloads |
| `max_volumes` | integer | no | range: 1..1024 | `0` | 引擎原文：Maximum firmware volumes mapped before partial coverage |
| `max_files` | integer | no | range: 1..100000 | `0` | 引擎原文：Maximum FFS files mapped before partial coverage |
| `max_output_bytes` | integer | no | range: 1..268435456 | `0` | 引擎原文：Maximum total bytes of published files |
| `max_output_files` | integer | no | range: 1..10000 | `0` | 引擎原文：Maximum number of published files |
| `include_compressed` | boolean | no | — | `false` | 引擎原文：Publish recognized-but-undecodable compressed payloads as raw blobs; decoding gaps stay explicit |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。summary (default) retains the complete manifest in this session and returns counts with the first published files, or the selected view; complete lists every published file inline and can exceed client result limits for a whole image. |
| `view` | object | no | — | `{"kind":"uefi-extraction","collection":"files","media_types":[],"sources":[],"ffs_guids":[]}` | 读取 Evidence 的视图选择器。JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_uefi_firmware`

> Map PI firmware volumes, FFS files, section chains, AMD PSP directory candidates and uncovered ranges in a local flash image. Report integrity observations and coverage limits. LZMA-custom, LZMAF86, and AMD-zlib streams can contain nested volumes or section chains. Decoded offsets are relative to the stream identified by source_stream. EFI standard compression and other unsupported handlers remain explicit limitations. Default summary retains the complete map and returns volume/file/section coun…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local UEFI firmware image |
| `max_depth` | integer | no | range: 1..5 | `0` | 引擎原文：Nesting depth for sections and volumes inside compressed payloads |
| `max_volumes` | integer | no | range: 1..1024 | `0` | 引擎原文：Maximum firmware volumes mapped before partial coverage |
| `max_files` | integer | no | range: 1..100000 | `0` | 引擎原文：Maximum FFS files mapped before partial coverage |
| `detail` | string | no | enum: complete, summary | `"complete"` | 输出详细程度：summary 更小并保留完整 Evidence，complete 直接返回完整内容。summary (default) retains the complete map in this session and returns counts, or the selected view; complete returns every volume, file and section inline and can exceed client result limits. |
| `view` | object | no | — | `{"kind":"uefi-firmware","collection":"volumes","offset":0,"limit":0}` | 读取 Evidence 的视图选择器。JSON web-bundle (endpoints, inferences, summary) or javascript-routes view; requires --detail summary and --evidence_output |

#### `inspect_uefi_nvram`

> Map AMI NVAR chains and TianoCore EDK2 / OVMF VARIABLE_STORE_HEADER regions inside a local flash image. AMI results stay under stores (nested StdDefaults, raw link displacements, 8-bit attributes, GUID index or inline GUID). EDK2 results are under edk2_stores (gEfiVariableGuid / gEfiAuthenticatedVariableGuid, 32-bit EFI Attributes, State including added vs in-deleted-transition vs deleted, vendor GUID, data ranges and SHA-256). Variable bytes are never interpreted. No external tools or target ex…

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `path` | string | yes | pattern: ^[^\x00]*$ | `""` | 本地文件或目录的绝对路径。Local UEFI firmware image |
| `max_stores` | integer | no | range: 1..1024 | `0` | 引擎原文：Maximum AMI NVAR chains and EDK2 VARIABLE_STORE_HEADER regions reported per format before coverage turns partial |
| `max_depth` | integer | no | range: 1..4 | `0` | 引擎原文：Nesting depth for AMI NVAR chains embedded in variable data (StdDefaults holds one nested chain); unused for EDK2 stores |


### 引导式工作流

#### `investigate_feature`

> 追踪一个功能在制品、符号和函数证据中的实现，并区分观测、推断与残留未知项。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `feature` | string | yes | — | `"<value>"` | 要调查的功能或行为。Feature, behavior, string, or symbol to investigate |
| `target_path` | string | no | — | `"<value>"` | 目标应用路径。Absolute target path; omit when the intended target is already open |
| `document` | string | no | — | `"<value>"` | 文档 / 数据库名称。Active target's provider document name |
| `procedure` | string | no | — | `"<value>"` | 函数名或分析器返回的地址。Known procedure name or address to prioritize |
| `provider_id` | string | no | — | `"<value>"` | 分析引擎 id，或 auto 自动选择。Configured provider identity to prefer when its capability is available |

#### `compare_application_versions`

> 比较同一应用两个版本的制品、符号、函数和资源差异，定位行为变化。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `left_target_path` | string | yes | — | `"<value>"` | 引擎原文：Absolute path to the earlier or baseline target |
| `right_target_path` | string | yes | — | `"<value>"` | 引擎原文：Absolute path to the later or candidate target |
| `left_manifest_id` | string | no | — | `"<value>"` | 引擎原文：Retained baseline artifact graph manifest to reuse or validate |
| `right_manifest_id` | string | no | — | `"<value>"` | 引擎原文：Retained candidate artifact graph manifest to reuse or validate |
| `focus_occurrence_id` | string | no | — | `"<value>"` | 引擎原文：Retained artifact occurrence to prioritize without authorizing extraction |

#### `verify_reconstruction`

> 验证重建结果是否与原始制品一致，并记录无法验证的部分。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `reconstruction_goal` | string | yes | — | `"<value>"` | 引擎原文：Finite behavior or structure the reconstruction is expected to satisfy |
| `comparison_evidence_id` | string | no | — | `"<value>"` | 引擎原文：Retained comparison Evidence to use in a declared claim |
| `provider_id` | string | no | — | `"<value>"` | 分析引擎 id，或 auto 自动选择。Provider identity whose Evidence is relevant to the reconstruction |

#### `trace_crash`

> 从崩溃现场回溯调用链、输入和运行时证据。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `crash_signal` | string | yes | — | `"<value>"` | 引擎原文：Crash message, exception, signal, address, or reproducible symptom |
| `target_path` | string | no | — | `"<value>"` | 目标应用路径。Absolute target path; omit when the intended target is already open |
| `document` | string | no | — | `"<value>"` | 文档 / 数据库名称。Active target's provider document name |
| `procedure` | string | no | — | `"<value>"` | 函数名或分析器返回的地址。Known crash-adjacent procedure name or address |
| `capture_evidence_id` | string | no | — | `"<value>"` | 引擎原文：Retained process capture Evidence for the crash |

#### `audit_residual_unknowns`

> 审计调查中遗留的未知项，说明哪些可以补证、哪些必须保留。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `audit_scope` | string | yes | — | `"<value>"` | 引擎原文：Decision, risk, or investigation scope the unknown audit must support |
| `unknown_id` | string | no | — | `"<value>"` | 引擎原文：Active residual unknown to audit; omit to review every active head |
| `evidence_id` | string | no | — | `"<value>"` | Evidence 标识，例如 ev_...。Retained Evidence record relevant to the audit |

#### `prepare_bounded_process_capture`

> 为一次有边界的进程捕获准备计划、目标和证据范围。

| 参数 | 类型 | 必填 | 可选值 / 默认值 | 示例 | 说明 |
|---|---|---|---|---|---|
| `behavior_question` | string | yes | — | `"<value>"` | 引擎原文：Behavioral question the capture must answer and stopping condition |
| `executable` | string | yes | — | `"<value>"` | 引擎原文：Command name or executable path requested for the scenario |
| `working_directory` | string | yes | — | `"<value>"` | 引擎原文：Working directory requested for the scenario |
| `prior_capture_evidence_id` | string | no | — | `"<value>"` | 引擎原文：Retained process capture Evidence to compare or refine |


---

Generated from the REA catalog. Re-run `node scripts/generate-parameters.mjs <catalog.json>` after upgrading `rea-agents`.
