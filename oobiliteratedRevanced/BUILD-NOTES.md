# Upstream opencode-rune Linux build notes

Repo: `upstream/opencode-rune` (branch `dev`, commit `015fd91`, Rust 1.99.1 via `rust-toolchain.toml`).
All artifacts/logs live inside this workspace.

## Environment

```sh
cd /home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/oobiliteratedRevanced/upstream/opencode-rune
export CARGO_TARGET_DIR=/home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/oobiliteratedRevanced/target
export GHOSTTY_VT_CACHE_DIR=/home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/oobiliteratedRevanced/.cache/ghostty-vt
export CARGO_INCREMENTAL=0
export CARGO_BUILD_JOBS=8
```

## Commands (measured)

```sh
# 1. Dependencies (rune git repo + crates.io): 273 s
cargo fetch --locked

# 2. Debug build with embedded plugins (exercises build.rs embed_js_plugins + olliecode patch): 20m 28s
OPENCODE_RUNE_EMBED_PLUGINS=1 cargo build --locked -p opencode-desktop
# -> target/debug/opencode-desktop (1.1 GB, debug info)

# 3. Official Linux release profile (same as .github/workflows/opencode-rune-linux-build.yml): 14m 04s
cargo build --locked -p opencode-desktop --profile release-quick
# -> target/release-quick/opencode-desktop (232 MB)
```

Plain `cargo build --locked -p opencode-desktop` (without `OPENCODE_RUNE_EMBED_PLUGINS=1`) is the
local debug build: `build.rs` emits the `disk_builtins` stub and the app loads `plugins/` from disk
at runtime. `--release` (fat LTO, 25-60 min, ~10 GB RAM) was not run; `release-quick` is the
official Linux packaging profile (`apps/desktop/scripts/package-linux.sh`).

## System dependencies

All present on this machine (verified with `pkg-config`): wayland-client 1.26.0,
wayland-protocols 1.50, xkbcommon 1.13.2, xcb 1.17.0, x11 1.8.14, vulkan 1.4.363, libudev 262,
dbus-1 1.16.6, fontconfig 2.18.4, freetype2 26.7.20, libpng 1.6.59, libjpeg 3.2.1, openssl 4.1.1,
alsa 1.2.16.1, libpulse 17.0, gtk+-3.0 3.24.52, webkit2gtk-4.1 2.54.4, libpipewire-0.3 1.6.12.
Tools: gcc 16.2.1, clang 23.1.5, lld, cmake, pkg-config, make, python3, node, bun.
CI's apt line (for reference):
`clang cmake pkg-config nasm libfontconfig1-dev libxkbcommon-dev libwayland-dev libx11-dev libxcb1-dev libdbus-1-dev libudev-dev libssl-dev rpm squashfs-tools`
(`nasm`, `rpm`, `mksquashfs` are not installed here; not needed for the build, only packaging.)

`crates/terminal/build.rs` auto-downloads Zig 0.17.0 and the ghostty-vt source into
`$GHOSTTY_VT_CACHE_DIR` (572 MB here) and builds `libghostty-vt.a` with `zig build`.

## Runtime checks (isolated HOME, no user data touched)

```sh
tmp=$(mktemp -d)
HOME="$tmp" XDG_CONFIG_HOME="$tmp/config" XDG_DATA_HOME="$tmp/data" XDG_STATE_HOME="$tmp/state" XDG_CACHE_HOME="$tmp/cache" \
  ./target/release-quick/opencode-desktop --version
# opencode-rune 0.0.1 (local)

HOME="$tmp" ... ./target/release-quick/opencode-desktop --server http://127.0.0.1:9 --scene no-server --snap "$tmp/no-server.png"
# rc=0, 2560x1600 PNG, Vulkan GPU (Intel RPL-P), no plugin errors

HOME="$tmp" ... ./target/release-quick/opencode-desktop --server http://127.0.0.1:9 --scene settings --snap "$tmp/settings.png" --tree "$tmp/settings-tree.json"
# tree contains settings-nav-olliecode.olliecode with label "oobliterated" -> embedded olliecode loaded
```

Evidence copies: `build-artifacts/`. Build logs: `build-debug.log`, `build-release-quick.log`,
`cargo-fetch.log`.

## olliecode plugin embedding

`apps/desktop/build.rs` (patched) embeds `plugins/olliecode/psbc/*.psbc` as-is and reads
`contributions.txt`; generated `js_builtins.rs` contains the `olliecode` record with `plugin.toml`,
5 `.psbc` modules (`init.js`, `kit.js`, `plans.js`, `themes.js`, `views.js`), CONTRIBUTIONS
`["Command", "Dialog", "Popover", "SettingsPage", "Slot", "Theme"]`, and HASHES.

Debug-build caveat: `builtins()` in `apps/desktop/src/plugin_host/runtime/sources.rs` scans
`plugins/` from disk when `debug_assertions` is on and chains it before embedded builtins; the disk
scanner ignores `psbc/`, so the disk copy of `olliecode` shadows the embedded one and logs
`plugin olliecode: the script has no init.js`. Release builds (`not(debug_assertions)`) use embedded
builtins only and load olliecode correctly.

## Plugin structure

- `plugins/<id>/plugin.toml` (required: `id`, `name`, `version`, `contract`; optional: `description`,
  `entry` default `init.js`, `app`, `os`, `channels`, `authors`, `homepage`, `license`, `[[stores]]`,
  `[[settings_search]]`). Schema: `plugins/plugin.schema.json` (contract 1.19).
- JS: CommonJS (`require("@opencode/plugin")`, `require("@opencode/ui")`), `plugin.defineWindow(ctx)`
  in `init.js`, `plugin.defineApp(ctx)` in `app.js`; `ctx.GetService(...)`, `ctx.CreateSignal()`,
  `ctx.AddCommand/AddPanel/AddSettingsPage/AddDialog/AddPopover/AddSlot/AddTitlebarItem/...`.
- `build.rs` `embed_js_plugins` walks every `plugins/<id>/` with `plugin.toml`, keeps
  `.js/.jsx/.ts/.tsx` (not `.d.ts`), `plugin.toml`, `locales/*.json`, `icons/*.svg`, precompiles
  scripts to `.psbc`, and emits `js_builtins.rs`; `cargo:rerun-if-changed` covers the plugin dir/files.
  Embedding runs for release profiles, non-`local` channels, wasm, or `OPENCODE_RUNE_EMBED_PLUGINS=1`.

## Revanced patches on top of upstream (2026-12-28)

1. `apps/desktop/build.rs` — embed `plugins/<id>/psbc/*.psbc` as-is (precompiled bytecode) and
   read `contributions.txt` for `CONTRIBUTIONS` (see above).
2. `plugins/olliecode/psbc/init.js.psbc` — default `dockLayout` patched `"split"` → `"tray"`.
   The fork's split dock is drawn by the fork's own Rust desktop code (`draft-split-dock`), not by
   the plugin; the plugin's `split-dock` / `home-dock` slots are stubs returning `null`. With
   `"tray"` the plugin itself renders `titlebar-controls` (`sidebar.header`) and `bottom-tray`
   (`window.bottom`). Patch method: decode PSBC v3 header (24 B) → module name → source (empty,
   stripped) → flags byte (0x04) → delta string table (`varint len` + UTF-8 text + `varint count` +
   `varint` end deltas) → replace the `split` entry with `tray` → re-encode varints → recompute
   FNV-1a over the payload after the header → write at bytes 16..24.
3. `crates/opencode-plugin-runtime/src/theme.rs` — palette tokens `app-good` → `success`,
   `app-quiet` → `faint`, `app-accent` → `accent` (fork-only tokens the plugin paints with;
   upstream warned `unknown colour app-quiet`).

## Plugin UI analysis (psbc disassembly)

A small disassembler was built from the `psychoscript` crate (git rev 4afd35d, same as upstream):
`CompiledModule::from_bytes` + `Program`/`FuncProto`/`Op` debug formatting with atom/const
resolution. Findings for `init.js` (339 protos) / `views.js` (230 protos):

- `AddSlot` calls in `init.js`: `titlebar-controls` @ `sidebar.header` (order 10),
  `split-dock` @ `new-session.composer.after` (10), `home-dock` @ `home.main` (5),
  `bottom-tray` @ `window.bottom` (10), `sidebar-footer` @ `sidebar.section` (99).
- `titlebar-controls` render: `if (snap().dockLayout !== "tray") return null; return view.Memo(...)`.
- `bottom-tray` render: `if (snap().dockLayout !== "tray") return null; return view.Memo(...)`.
- `split-dock` and `home-dock` render: `return null` (stubs).
- `sidebar-footer` render: always `view.Memo("sidebar-footer", version(snap()), ...)`.
- `snap()` state fields: `fb`, `fc`, `fp`, `qd`, `sh`, `r2`, `egState`, `prefs`, `accountsOpen`, …
  populated from `GET /_olliecode/{freebuff,freecode,freepi,qoder,egress,abliterated}` via
  `Server.RequestAsync` (verified live: 200 OK, `IsLive=true`).
- Preferences store: `Store.Value("preferences", { buttonStyle: "hairline", dockLayout: "split",
  externalTabMode: "auth-incognito", preferredBrowser: "default" })`, persisted as row
  `state(name='plugin.olliecode', key='preferences')` in `home/rune/data/rune-opencode/opencode.sqlite`.

## Revanced: split dock bridge plugin `oobdock` (2026-12-29)

- `plugins/oobdock/{plugin.toml,init.js}` — second built-in plugin next to `olliecode`
  (contract 1.15, `defineWindow`). It claims the slots the fork's Rust desktop draws natively:
  `split-dock` @ `new-session.composer.after` (order 10) and `home-dock` @ `home.main` (order 5).
  The render is one `view.Memo("oob-<prefix>-dock", version, ...)` row: left group = Freebuff,
  FreeCode, FreePi, Qoder buttons (status dot + "Sign in" when `/_olliecode/<id>` is not
  connected, account count when `stackCount`/`accounts` > 1); right group = Shield (dot from
  `/_olliecode/egress`), Auto JB (dot/On/Off from `/_olliecode/abliterated`), Updates.
  Status is polled with `Server.RequestAsync("GET", ...)` in a `task.spawn` loop (15 s) and
  only fires `changed.Fire()` when the serialised state changed. Every button calls
  `Commands.Run("olliecode.<command>")`; the real command ids (from the `rune.dev` /
  `plugins.contributions` state row) are `freebuff`, `freecode`, `freepi`, `qoder`, `shield`,
  `rotate`, `reset`, `auto-jb`, `auto-jb-sync`, `auto-jb-edit`, `r2-updates`, `import-chats`,
  `export-chats` — NOT the short dialog ids (`fb`, `fc`, ...) the plugin's strings list.
  `--oobdock-selftest` (an `App.Arg`) runs `Commands.Run("olliecode.freebuff")` after 2 s and
  logs the result, for verifying the command path headlessly.
- `plugins/oobdock/init.js` is compiled to `.psbc` by the stock `embed_js_plugins` build step
  (release profiles) — `js_builtins.rs` gets an `oobdock` record with `CONTRIBUTIONS = ["Slot"]`.
- `sync-plugins.sh` copies `plugins/{olliecode,oobdock}` into `upstream/opencode-rune/plugins/`
  (the build reads the copy under `apps/desktop/../../plugins`), so a patched psbc or a new
  plugin only reaches the binary after syncing.
- `patch-psbc-string.py FILE INDEX NEW_VALUE` — replaces one entry of a PSBC v3 delta string
  table (varints re-encoded, FNV-1a over the payload after the 24-byte header rewritten).
  Used to revert the earlier `dockLayout` default patch `"tray"` → `"split"` (string[223] of
  `init.js.psbc`): with the bridge dock present the fork's default split layout is back and the
  plugin's `bottom-tray` / `titlebar-controls` (tray-only) no longer draw.
- Live check (niri + grim + a /dev/uinput virtual mouse, since `computer.screen` cannot read
  this Wayland compositor's DMA-BUF stream): draft view shows the dock under the composer and
  no bottom tray; the Freebuff button opens the fork's Freebuff dialog.

## Revanced: `freebuff_wire` compiles in the desktop (2026-12-29)

`apps/desktop/src/workspace/servers/sidecar/freebuff_wire/*` (port of the fork's local
MITM proxy: own ECDSA P-256 CA, per-host leaf certs, device-key request signing, Freebuff/
Codebuff prompt rewrite, retry/failover) is declared as `pub(crate) mod freebuff_wire;` in
`sidecar/mod.rs`; `apps/desktop/Cargo.toml` adds `ring` (0.17, ring provider) and `rustls`
(0.23). One borrow fix was needed in `accept_loop` (`mod.rs`): clone the `Arc<Ctx>` for the
worker thread so the spawn-error branch can still bump `ctx.stats.errors`. The module builds
into `opencode-desktop` but is not started anywhere yet (`WireConfig::from_env` /
`FreebuffWire::start` are unused — wiring into the sidecar comes next).

## Revanced: `agentkit-engine` compiles and smokes (2026-12-29)

The crate `crates/agentkit-engine/` (P0 DB layer + P1/P2 modules) was missing three modules
declared in `lib.rs` and did not compile. Added:

- `src/engine.rs` — the actor: `Engine::start(db, EngineConfig)` records the boot row
  (`agentkit_engine_boots`), runs `runs::recover_stale_runs`, starts the MCP server and the
  actor thread; `EngineCommand`s (snapshot, changes_since, create workspace/agent/chat, teams,
  enqueue prompt, stop thread/all, set effort, request model change, `ToolCall`, backup) are sent
  over mpsc with a oneshot reply; harness threads post `ActorMsg::Event(EngineEvent)`; every
  transition goes through `state::step` and the actor applies its `Effect`s (`mark_running`,
  `append_run_event`, `upsert_reply`, `settle_run`, `SignalStop`); `pump()` starts queued
  prompts while a slot is free — only `HarnessKind::Fake` spawns `fake::spawn_fake_run`, other
  harnesses settle as failed ("not wired into the engine yet").
- `src/mcp.rs` — loopback HTTP/1.1 JSON-RPC 2.0 on `127.0.0.1:0`, bearer token compared in
  constant time (401 without it), body capped at 1 MiB, methods `initialize`, `ping`,
  `tools/list`, `tools/call`, notifications answer 202; each `tools/call` becomes
  `EngineCommand::ToolCall` with `Caller::engine_token()` and business `DbError`s come back as
  `isError: true` envelopes.
- `src/mcp_tools.rs` — the 30 `mcp__agentkit__*` tools (agents 4, messages 1, notes 4, file
  locks 3, tasks/handoffs 7, milestones 3, browser 8 through `NullBrowserBridge`).
- Fixes in existing modules: `model::HarnessProbe` (used by `snapshot.rs`) was missing;
  `tasks.rs` called `latest_unresolved_handoff` without the `query::` path;
  `milestones::run_check` needed `Ok(...?)` around two `with_conn` queries and
  `ApprovalState::Approved.as_str()` instead of a nonexistent `APPROVED`; `snapshot.rs` queries
  for `agentkit_provider_holds` / `agentkit_browser_sites` / `agentkit_allowed_commands` used
  column names the v38 schema does not have (fixed to the real columns).
- `examples/engine_smoke.rs`: temp-file DB → boot → workspace/agent/chat → enqueue prompt →
  fake run streams 4 chunks → settles → the whole reply is stored → snapshot/changes → MCP
  over TCP (401 without bearer, initialize, 30 tools, tools/call list_agents).
  Both `cargo run --offline -p agentkit-engine --example db_smoke` and `--example engine_smoke`
  print `ALL PASS`.

## Revanced: `freebuff_wire` wired into the sidecar (2026-12-29)

`servers::sidecar::start()` now calls `start_freebuff_wire()`: when `OLLIECODE_FREEBUFF_WIRE` is
set (anything but `0`/`false`/`off`/`no`) the wire from `freebuff_wire::FreebuffWire::from_env()`
is started once per process (ephemeral loopback port unless `OLLIECODE_FREEBUFF_WIRE_PORT`, CA in
`<data base>/olliEcode` unless `OLLIECODE_FREEBUFF_WIRE_CA`), logs
`opencode-rune: freebuff wire listening on http://127.0.0.1:<port> (CA …)`, and is stopped in
`sidecar::dispose()`. `sidecar::freebuff_wire_url()` returns the base URL while it runs.

## Revanced: P3 harness adapters in `agentkit-engine` (2026-12-29)

- `src/harnesses/cli.rs`: `CliAdapter` for `custom-cli`, `claude-code`, `codex`, `gemini`,
  `opencode`. Program resolution: `AGENTKIT_<KIND>_PATH` override else the CLI on `PATH`
  (`claude`, `codex`, `gemini`, `opencode`); `custom-cli` requires `AGENTKIT_CUSTOM_CLI_PATH` and
  reads its arguments from `AGENTKIT_CUSTOM_CLI_ARGS` (whitespace split, no shell) with the prompt
  on stdin. Known CLIs get the prompt as an argument (`claude -p`, `codex exec`, `gemini -p`,
  `opencode run`). Children run with the whitelist env plus `AGENTKIT_MCP_URL`,
  `AGENTKIT_MCP_TOKEN`, `AGENTKIT_PROFILE_DIR`, `AGENTKIT_THREAD_ID`, `AGENTKIT_RUN_ID`;
  stdout/stderr lines become `RunOutput` events; the stop flag kills the child; a missing
  program settles the run as failed with a readable error.
- `src/harnesses/openai_compat.rs`: `OpenAiCompatAdapter` for `openai-compat`
  (`AGENTKIT_OPENAI_BASE_URL`, default `https://api.openai.com/v1`, `AGENTKIT_OPENAI_API_KEY`,
  default model `gpt-4o-mini`) and `freebuff` (`AGENTKIT_FREEBUFF_URL`, default
  `http://127.0.0.1:4699/v1`, `AGENTKIT_FREEBUFF_TOKEN`, default model
  `freebuff/deepseek-v4.1-flash`). `POST {base}/chat/completions` with `stream: false` through
  `ureq` (rustls; `ureq` added to the crate's Cargo.toml); the assistant text of
  `choices[0].message.content` is emitted as one `RunOutput`; HTTP errors/timeouts fail the run.
- `harnesses::launch(kind, req, ctx, event_tx, stop)` picks the adapter; the actor's `pump()`
  builds the `RunRequest`/`RunContext` from the chat row (harness, model, effort, access,
  workspace root or chat cwd) and launches every kind, settling a launch error as `RunFinished`.
- `examples/engine_smoke.rs` now runs three phases: `fake` (4 streamed chunks), `custom-cli`
  (`/bin/cat` echoes the prompt: reply `echo me through custom-cli`) and `freebuff` against a
  stub loopback OpenAI-compatible endpoint (reply `stub freebuff reply`). `db_smoke` and
  `engine_smoke` both print `ALL PASS`.

## Revanced: `build.sh` and the fork window title (2026-12-29)

`oobiliteratedRevanced/build.sh` runs `sync-plugins.sh` and the release-quick build with
`OPENCODE_RUNE_WINDOW_TITLE=oobliterated` (the fork's product name: the fork's strings say
"another copy of oobliterated has this profile open", "oobliterated Multi Agents"), so the
window and product identity read `oobliterated` instead of `OpenCode (Rune)`.

## Revanced: Multi Agents surface + fork branding (2026-12-29)

- `crates/agentkit-engine/src/engine.rs`: new actor commands and `Engine` methods for the UI —
  `ThreadItems { thread_id, since_rev }` (`Db::thread_items_since`; a fresh connection asks with
  `since_rev = -1` to get the full list, then follows the returned rev), `Tasks { filter }`
  (`tasks::list_tasks`), `CreateTeam { display_name, canonical_root, harness, model }` (workspace
  + Lead Orchestrator agent + home chat), `AddAgent { workspace_id, name, role, purpose,
  instructions, harness, model }` (agent + home chat), `Remember { scope, owner_id, text }`
  (user-authored note via `notes::remember`). `db_smoke` and `engine_smoke` still print ALL PASS.
- `apps/desktop/Cargo.toml`: depends on `agentkit-engine`; `surfaces/mod.rs` exports `agentkit`;
  `kernel.rs` registers `AgentkitFeature` (`agentkit.poll` on `REACT_SHELL`, slot `AGENTKIT`,
  command `agentkit.open`).
- `apps/desktop/src/surfaces/agentkit/mod.rs`: `State` (engine, snapshot, workspaces/agents/
  chats/tasks, per-thread items + revs, tab, layout, focused pane, team, composers, settings),
  `start_engine` (in-memory when `!s.live()`), `poll` (0.35 s cadence while the route is open),
  `send`, `create_team`, `add_agent`, `open`/`toggle`, `seed_demo` (scene data: "Shopping List"
  team, Orchestrator + Frontend/Design/Backend/Tests workers, one task, one prompt).
- `apps/desktop/src/surfaces/agentkit/view.rs`: header + team chips + tabs, teams grid with the
  five built-in layouts, pane (role badge, name, status dot, model/status meta, Maximize pane /
  Dock Back, message items, per-thread composer + Send), Tasks/Agents/Browser/Settings tabs.
- `Route::MultiAgents` wired through every exhaustive match (`app.rs`, `shell/view/mod.rs` with
  `agentkit_region`, `shell/view/regions.rs`, sidebar/titlebar/nav, restore, rune_mcp, projects,
  servers, perf export, stories); `titlebar-multi-agents` button (`NAV_AGENTKIT`), sidebar items
  `sidebar-multi-agents`, scenes `multi-agents` and `multi-agents-sidebar`.
- Branding: `crates/opencode-i18n/locales/official/en.json` (70 values rebranded to
  `oobliterated`, product names OpenCode Go/Console/Free/V2 kept, `settings.about.website` →
  `ojailbreaks.com`), default theme names in `themes.rs` / `themes/web.rs` / `assets/theme*.json`,
  `opencode-storage` `IN_USE` message, `keep_awake` reason, `install.rs`, updater crate
  `product_name`/`APP_NAME`/fallback strings, sidecar error strings, Discord links →
  `https://discord.gg/ojailbreaks`, feedback links → `https://ojailbreaks.com`.
- `plugins/oobdock/init.js`: `sidebar.section` slot `plugin-sidebar-footer` with
  `sidebar-brand-links`, `sidebar-discord-btn` (Discord → discord.gg/ojailbreaks) and
  `sidebar-website-btn` (ojailbreaks → ojailbreaks.com), opened via `System.OpenExternal`.
- Verified: build release-quick OK; `./run.sh --live --scene multi-agents --snap …` renders the
  surface with real engine replies (fake harness); tree contains all worker panes.

## Revanced: plugin titlebar-controls no longer overflow the sidebar header (2026-12-29)

The fork plugin `olliecode` registers its Auto JB / Network Shield pills as a `sidebar.header`
slot (`titlebar-controls`). On this Linux desktop (niri, no native titlebar inset -> `row_h = 0`)
upstream rendered that slot inside the 226 px sidebar header, where the 223 px plugin row
overflowed over the session header / tab strip ("интерфейс поехал"). Fix:
`apps/desktop/src/shell/view/sidebar.rs` no longer renders `sidebar_header_slots` in the sidebar
header; `shell/view/titlebar.rs::plugin_trailing` renders them in the titlebar trailing row
(`titlebar-plugin-controls`) alongside `titlebar_items` in every titlebar branch (top tabs, side
tabs, narrow), so they only appear where there is room for them.

## Revanced: split dock stays under the composer in a session (2026-12-30)

After sending the first message the app moves from `Route::Draft` to `Route::Session`. The
split dock (Freebuff / FreeCode / FreePi / Qoder + Shield / Auto JB / Updates) is registered by
`oobdock` on the `new-session.composer.after` slot, which upstream only renders in
`shell/view/draft.rs`, so the row disappeared in a session (and on Linux/niri there is no
native titlebar to show the fork's `titlebar-controls` pills either). Fix in
`apps/desktop/src/shell/view/composer/dock.rs`:

- `composer_dock_hash` now hashes
  `plugin_host::ui::slots::slot_surfaces_version(s, SlotName::NewSessionComposerAfter)` so
  plugin status updates (`changed.Fire()` from the 15 s `/_olliecode/*` poll) invalidate the
  dock region.
- `composer_dock_with` calls `draft_composer_after_slots(s, p)` for `Route::Session` when the
  location is not missing and not free-limited, and renders it under `composer-body` as
  `col().key("plugin-session-composer-after").w_full().max_w(session_view::style::dock_w()).mt(12.0).gap(8.0)`.

Verified: headless `./run.sh --live --scene session --snap` shows `plugin-session-composer-after`
with `oob-split-dock-left/right`; live launch (`./run.sh --live --scene session`, grim) shows
Freebuff / FreeCode / FreePi / Qoder · Sign in and Shield / Auto JB Off / Updates under the
composer in a session (`build-artifacts/revanced-session-dock.png`).

## Revanced: Usage, Leaderboard and What's new surfaces (2026-12-30)

- `crates/agentkit-engine/src/{db.rs,engine.rs,lib.rs}`: `UsageRow` (camelCase JSON) and
  `Db::usage_rows()` reading `agentkit_runs` ordered by `created_at_unix_ms`, exposed as
  `EngineCommand::UsageRows` / `Engine::usage_rows()`; `db_smoke` and `engine_smoke` pass.
- `apps/desktop/src/surfaces/usage/{mod.rs,view.rs}`: `USAGE` slot, `UsageFeature`
  (`usage.open`, `leaderboard.open`, scheduled `usage.poll`), ureq-based leaderboard client
  (`OOB_LEADERBOARD_URL`, token file `$XDG_DATA_HOME/oobliterated/leaderboard.json`),
  Usage and Leaderboard pages (fork layout: range/scope chips, totals, model bars, streak +
  26-week heatmap, personal bests; join/leave + board list).
- `apps/desktop/src/shell/news.rs`: `NewsFeature`, overlay `dialog.oob_news` rendering the fork
  changelog (`apps/desktop/assets/oob-changelog.json`), `news.open` command; titlebar button
  `titlebar-whats-new` and sidebar footer button `sidebar-whats-new-btn` (oobdock plugin).
- Routes `Route::Usage` / `Route::Leaderboard` added across all exhaustive matches; sidebar
  entries `sidebar-usage` / `sidebar-leaderboard` in both sidebar implementations; cached
  regions `usage-panel-region` / `leaderboard-panel-region`; scenes `usage`, `leaderboard`,
  `news`.
- Verified: build release-quick EXIT:0; headless scenes render; live `--scene leaderboard
  --snap --at 3` shows the real board from leaderboard.ojailbreaks.com; live `--scene usage`
  reads the local agentkit.db without error.

## Revanced: Skill Vault with all 456 fork skills (2026-12-30)

The fork decrypts its embedded Skill Vault (`oobliterated::skill-vault-seal-v1::`, 456 skills,
~0.24 MB ChaCha20-Poly1305) at startup; the decrypted `SKILL.md` bodies were extracted from the
running `oobliterated.exe` under Wine (`/proc/<pid>/mem` scan for `---\nname: `, exact bodies cut
at the end of the `## Deliverable Standard` / `## Deliverables` line) and written to
`apps/desktop/assets/oob-skills.json` (456 entries, genre counts match the fork UI exactly).

- `apps/desktop/src/surfaces/skills/mod.rs`: `SKILLS` slot, `Skill`, `Tab`, `Kind`, custom
  editor state, add/remove/favourite/custom persistence in `$XDG_DATA_HOME/oobliterated/skills.json`,
  fork validation messages, `SkillsFeature` (`skills.open`, `skills.new`), scene `skills`.
- `apps/desktop/src/surfaces/skills/view.rs`: fork layout — `skills-panel` + `skills-header`,
  `skills-scroll`, title/badge/lime `skills-new-custom-btn`, `skills-tabs` with counts,
  `skills-search`, `skills-kinds` chips (Browse shows all genres, Added hides empty ones),
  `skills-cards` 3-column grid (`skill-{id}`, `skill-open-{id}`, `skill-fav-{id}`,
  `skill-add-{id}` / `skill-note-{id}` / `skill-remove-{id}` / `skill-edit-{id}`), detail view
  (`skill-back`, `skill-detail-title-row`, `skill-body` with `SKILL.md` + `skills-body-scroll`)
  and the inline custom skill editor (`custom-skill-title`, `custom-skill-body`,
  `custom-skill-save`, `skill-cancel`).
- Route `Route::Skills` wired through all exhaustive matches, sidebar entries `sidebar-skills`
  (both sidebar implementations), region `skills-panel-region`.
- Verified: build release-quick EXIT:0; `--scene skills --snap` renders 456 skills with exact
  fork genre counts; headless script clicks open detail and Add → `skill-remove-detail`, custom
  editor shows the fork validation error; artifacts `revanced-skills-headless.{png,json}`,
  `revanced-skills-detail.png`.

## Revanced: fork cosmetics (arch wordmark, slime mascot, snow) and sidebar order (2026-12-30)

- `apps/desktop/src/shell/view/oob_art.rs`: `ARCH` icon from `assets/oob-arch.svgpart` (generated
  dot-matrix rainbow arch: grid dots on the half-ring, green outer band with rainbow specks,
  white/grey inner band, faint grey halo), `SLIME` icon from the fork's `ak-slime-body` /
  `ak-slime-eyes` paths, `snow()` GPU `DotCycle` layer (90 dots, 8 Hz opacity cycles, reduced
  motion holds), `slime(panel_w, panel_h)` absolute mascot and `shows_slime` (hidden on Session
  and Draft where the composer/dock occupy that space).
- `shell/view/draft.rs`: New Session wordmark is the fork arch unless the upstream egg is live;
  `shell/view/mod.rs`: snow overlay on `window-column` and slime on the main panel for
  Home/Usage/Leaderboard/Skills/MultiAgents/Automations.
- `shell/view/sidebar.rs` / `shell/navigation/list.rs`: fork order (New session with `+`,
  Home, Multi Agents, Usage, Leaderboard, Skills, Automations); `plugins/oobdock/init.js` no
  longer registers `home-dock` (fork Home has no dock).
- Verified: build EXIT:0; `--scene draft` shows arch + snow + split dock; `--scene home` shows
  fork Home layout with slime + snow and no dock; `--scene usage` unchanged plus cosmetics.

## Revanced: настройка Snow в Settings › Appearance (2026-12-30)

- `features/settings/src/lib.rs`: поле `pub snow: Option<bool>` (`None` по умолчанию),
  сериализация `"snow"` в `to_json` и чтение `v["snow"].as_bool()` в `from_json`.
- `features/settings/src/prefs.rs`: `Settings::snow()` → `self.snow.unwrap_or(true)` (снег
  включён по умолчанию, как в форке).
- `features/settings/src/pages/appearance.rs`: строка `SNOW` — `PreferenceRow::switch` с
  ключами `settings-snow` / `snow-switch`, текстами
  `rune.settings.experimental.row.snow.title` = «Snow» и `...snow.description` = «Let snow
  fall on the New Session screen.», keywords `snow snowfall christmas festive winter
  background`; добавлена в `PREFERENCES` и в список `render_row` под `SMOOTH_TIMELINE`.
- `crates/opencode-i18n/locales/rune/{en,ru}.json`: ключи `rune.settings.experimental.row.snow.title`
  и `.description`.
- `apps/desktop/src/shell/view/mod.rs`: `oob_art::snow(p)` добавляется в `window-column` только
  при `s.settings.snow()`.
- `apps/desktop/src/workspace/system/export_logs/diagnostics.rs` и
  `apps/desktop/src/plugin_host/native/app_control.rs`: экспорт `"snow"` рядом с
  `smoothTimelineV2`.
- Verified: build release-quick EXIT:0; `--scene settings-appearance` рендерит строку Snow
  («Let snow fall on the New Session screen.», `snow-switch`) и слой `oob-snow`; скрипт-клик
  `snow-switch` убирает `oob-snow` из дерева (`revanced-settings-snow-off.json`); повторный
  запуск сцены без скрипта снова показывает снег. Артефакты:
  `build-artifacts/revanced-settings-snow.{png,json}`,
  `build-artifacts/revanced-settings-snow-off.{png,json}`. Патч перегенерирован (127 файлов).

## Revanced: тема по умолчанию — `oobliterated Carbon Emerald` (2026-12-30)

- `features/settings/src/lib.rs`: `Settings::default().theme` теперь `"olliecode:carbon-emerald"`
  (одна из 7 форковых curated-тем, которые плагин `olliecode` регистрирует через `ctx.AddTheme`;
  в пикере они уже есть с id `olliecode:carbon-emerald` … `olliecode:paper-light` и именами
  «oobliterated …»). `theme_id()` сохраняет id с `:`; при отсутствии плагина `themes::index`
  падает на дефолтную `oc-2`.
- Verified: build EXIT:0; `--scene home` и `--scene settings-appearance` рендерятся в палитре
  carbon-emerald (фон `#0a0c10`, `px(700,60)` = `(10,12,16)` как в `/tmp/fork-draft.png`),
  в Appearance select выбрано «oobliterated Carbon Emerald»; артефакты
  `build-artifacts/revanced-home-carbon.png`, `build-artifacts/revanced-settings-carbon.{png,json}`.

## Revanced: Settings › Appearance › Custom Themes card (2026-12-30)

- `features/settings/src/lib.rs`: `CustomTheme { id, name, bg, surface, accent, text }`, `Settings::custom_themes`
  (сериализация `"customThemes"` в `rune.settings`, ручной `from_value`/`to_value` без serde),
  `sync_custom_themes()` регистрирует темы `custom-*` через `opencode_ui::themes::register` и
  удаляет устаревшие через новый `opencode_ui::themes::unregister`, `custom_theme_tokens()`
  строит токены `background-bg-*`, `text-text-*`, `icon-icon-*`, `border-border-*` из четырёх
  hex-цветов (Canvas/Surface/Accent/Text); `load()` синхронизирует темы при старте.
- `crates/opencode-ui/src/themes.rs`: `unregister(id)` — удаляет тему, добавленную `register`,
  сохраняя активную тему (или откатываясь на дефолт).
- `features/settings/src/pages/appearance.rs`: карточка `ollie-appearance-extras` /
  `ollie-custom-themes-card` под списком Appearance (в `appearance-stack`): заголовок
  «Custom Themes», описание, 6 пресетов (`ct-preset-Crimson Noir` … `ct-preset-Pure Obsidian`
  с цветными точками), строка `ct-name-row` (`ct-name-input`, `ct-save-btn` «Save & Apply»),
  поля `ct-input-bg`/`ct-input-surface`/`ct-input-accent`/`ct-input-text` со свотчами,
  ошибки `ct-error` («Enter a theme name first.», «Use valid hex colors like #0d0e12 and
  #34d399.»), список `ct-saved-list` с `ct-saved-{id}` / `ct-apply-{id}` (Active/Apply) /
  `ct-del-{id}` (Delete), тост `Saved & applied custom theme "<name>"`; при удалении активной
  темы выбор откатывается на `olliecode:carbon-emerald`.
- `features/settings/src/pages/mod.rs`: состояние `custom_theme_editor: appearance::CustomThemes`
  в `pages::State` и его `blur`.
- Verified: build EXIT:0; `--scene settings-appearance --size 1440x1400` показывает карточку
  (`ollie-custom-themes-card`, `ct-presets`, `ct-name-input`, `ct-save-btn`, `ct-input-*`);
  скрипт: пресет Ultraviolet + пустое имя + Save → `ct-error` «Enter a theme name first.»;
  имя «Neon Test» + Save → `ct-saved-custom-neon-test`, `ct-apply-custom-neon-test` «Active»,
  `ct-del-custom-neon-test`, тост, фон окна становится `#0d0b14` (Ultraviolet), в пикере тем
  появляется `settings-theme-opt-custom-neon-test`; Delete → список пуст, тема возвращается на
  «oobliterated Carbon Emerald». Артефакты: `build-artifacts/revanced-settings-customthemes.{png,json}`,
  `build-artifacts/revanced-customtheme-saved.{png,json}`. Патч перегенерирован.

## Revanced: Appearance extras — точный порт Custom Themes + Custom Background (2026-12-30)

Заменена приблизительная карточка Custom Themes (коммит `1b84cbe`) на точный порт экстра-карточек
Appearance из форка (`sub_141A21BB0`, `sub_141A3ECE0`, `sub_14193F9F0`, `sub_141941CA0`,
`sub_141A1F760`, `sub_141A44F70`).

- `crates/opencode-ui/src/{themes.rs,themes/web.rs}`: `Info.custom_owned`, порядок тем
  desktop → plugin → custom, `CustomThemeEntry`, `sync_custom_themes()` (оверлей токенов поверх
  `oc-2`, пересборка списка только при изменении, `GENERATION`, чистка palette cache).
- `features/settings/src/lib.rs`: `WallpaperKind {None,Image,Video}` + `infer(path)`
  (mp4/m4v/mov/mkv/webm → video; png/jpg/jpeg/gif/bmp/webp → image),
  `WallpaperVisibility {Clear,Balanced,Frosted,Subtle}`, `WallpaperBlur {Off,Soft,Glass}`,
  `WallpaperContrast {AutoInvert,Light,Dark}`, `Wallpaper {path,kind,visibility,blur,contrast}`
  (`selected()`, `to_value`/`from_value` с JSON-ключами `path,kind,visibility,blur,contrast` и
  inference kind по расширению); `Settings::wallpaper`, `Settings::custom_themes` (in-memory,
  не в `rune.settings`); `custom_theme_tokens()` — ровно 21 токен по формулам форка в линейном
  RGB (bg_deep ×0.72 dark / ×0.95 light; layer2/3 = mix(surface,lift,0.06/0.12); muted/faint =
  mix(text,bg,0.30/0.52); accent-hover = mix(accent,lift,0.14/0.12); border_base/muted/strong =
  lift alpha 0.16/0.09/0.26; border_focus = accent alpha 0.85; fallback `#14171c`; формат 6/8
  hex); `save_custom_themes()` / `save_wallpaper()`.
- `features/settings/src/stored.rs`: ключи `olliecode.custom_themes` (JSON-массив) и
  `olliecode.wallpaper` (JSON-объект) в namespace `opencode.global.dat`; `load()` синхронизирует
  custom-темы до `Settings::from_json`, чтобы активный `custom-*` корректно восстанавливался
  при старте.
- `features/settings/src/pages/appearance.rs`: `CustomThemes { name, bg, surface, accent, text,
  status }` с начальными значениями `My Custom Theme` / `#0c0d12` / `#14161f` / `#34d399` /
  `#f0f1f4`; `ct_slug` + `fnv1a64` (offset `0xcbf29ce484222325`, prime `0x100000001b3`),
  `ct_normalize_color` (`#rgb`/`#rrggbb`/`#rrggbbaa`, регистр сохраняется), `ct_save` (статусы,
  in-place replace, persist, sync, `set_theme`), `ct_apply`, `ct_delete` (откат активной на
  `oc-2`), `ct_apply_preset` (имя + цвета, статус не трогает); карточки
  `ollie-custom-themes-card` и `ollie-wallpaper-card` в `ollie-appearance-extras` (gap 16) с
  точными ключами/метриками/стилями: card radius 10, padding 16, gap 12, border 1.0
  `p.border_muted`; заголовки 13.5/600/lh18, описания 12/440/lh17; пресеты h26 r6 px9 gap6
  (свотч 10×10 r3), name-row h30, save-btn h30 r6 fill layer2, color-row 339×28 gap6 (свотч
  18×18 r4), saved row h34 r6 px10 gap8 (active layer2/border, иначе bg_base/border_muted,
  3 свотча 12×12 r3 bg/accent/text, только первый с border), apply-btn h26 r6 px10, del-btn
  24×24 r5 transparent без border (иконка `OUTLINE_TRASH` 13), список в обратном порядке;
  wallpaper: file-bar h48 r8 fill bg_base px10 gap10, upload/clear кнопки h28 r6 px12 fill
  layer2, опции h26 r6 px10 (selected layer2/border/580/text, иначе layer1/border_muted/460/
  muted), статус 11.5/500/lh16 `p.accent` последним ребёнком wallpaper-card; upload через
  `zenity --file-selection` с title «Choose background image or MP4 video» и фильтрами
  «Images & Videos» / «Images» / «Videos (MP4 / MOV / WebM)».
- Проверено headless (`--scene settings-appearance --size 1440x1600 --scale 1`): высоты
  extras 505 = custom 229 + gap 16 + wallpaper 260; с 1/2/7 темами card 301/341/541; со
  статусом wallpaper 288 (+28), extras 533/605/645; ключи и цвета совпадают с §6.3.
  Скрипты: сохранение (`Saved & applied custom theme "My Custom Theme".`, активная тема
  `custom-my-custom-theme`, токены `#14161f`/`#49494c`/`#cdced1`/`#adaeb1`/`#ffffff29`/
  `#ffffff17`), две темы (новые сверху), apply (возврат палитры A, статус сохранён), delete
  active (откат на `oc-2`, fill `#242424`, accent `#a2bcff`, статус сохранён), delete
  inactive, slug edge cases (`!!!` → `bbe43c17ca866be2`, `Тест Привет` →
  `ab153154ba4dc565`, `Hello, World!!` → `hello--world`, `A  B--C` → `a--b--c`, `Trim  Me` →
  `trim--me`, `UltravioletNeon Test` → `ultravioletneon-test`, `SrcCheck` → `srccheck`),
  замена id на месте, пресет (не очищает статус), пустое имя / невалидный hex (статус-accent,
  без списка), нормализация `fff`/`#ABC`/`#34d399ff` и light-ветка (`#00000017`), тумблеры
  wallpaper (дефолты Auto-Invert/Balanced/Off, выбор сохраняется, статус не очищается), upload
  с подменённым zenity (IMAGE / MP4 LIVE VIDEO, `wp-clear-btn` возвращает дефолт), порядок
  пикера (`oc-2` → desktop → `olliecode:*` → `custom-*`). Патч перегенерирован, бинарь скопирован.

## Revanced: организация чатов — папки, пины, rename, сортировка, Previous chats, Accounts footer (2026-12-31)

Порт форковой организации чатов в сайдбаре (эталон — рантайм-деревья форка
`~/.capy/work/chat-org/runs/*.tree.json`, 17 сценариев; БД форка — `fork-db-snapshot.sqlite`).

- Новый `apps/desktop/src/shell/chat_org.rs` (310 строк): `CHAT_ORG: Slot<ChatOrgState>`,
  `ChatOrg { pinned: Vec<PinnedChat{id, color}>, custom_titles, collapsed_folders, previous_open,
  folder_overrides, folder_chat_order, folder_sort }`; `PinColor` — 7 цветов
  (blue/green/orange/purple/pink/cyan/gray → Steel/Sage/Copper/Iris/Rose/Teal/Zinc, hex
  `#569bec`/`#4ab074`/`#db7c3d`/`#9f85e5`/`#d771a4`/`#00adbc`/`#9399a2`); `SortMode` — manual /
  updated / created / attention; `DragState`/`DragTarget`; `restore()` при старте
  (`app.rs`), `update()` с персистом в `opencode.global.dat` › `olliecode.chat_org` (7 полей
  camelCase: `pinned`, `customTitles`, `collapsedFolders`, `previousOpen`, `folderOverrides`,
  `folderChatOrder`, `folderSort`), `sidebar_stamp()` — digest для пересборки региона.
  `CHAT_ORG` регистрируется в `kernel.rs`, модуль экспортируется в `exports.rs`.
- Новый `apps/desktop/src/shell/view/sidebar/chats.rs` (1117 строк): Pinned chats
  (`pinned-chats-section` / `pinned-chats-header`), Projects header (`projects-header`),
  сворачиваемые папки (`folder-grp-<path>`, `folder-hdr-<path>`, `folder-toggle-<path>`,
  `folder-sort-<path>` с меню Last used / Newest first / Needs you first / My own order,
  `folder-new-<path>`), строки чатов (`open-chat-<uid>`, статус-точка/attention/unread,
  `open-chat-close-<uid>`), drag-and-drop (`chat-org-drag-ghost`, `chat-org-drop-line`,
  `chat-org-drop-folder-ring`, `folderOverrides`/`folderChatOrder`), контекстное меню чата
  (Rename…, Pin with color ▸ 7 цветов, Unpin, Reset folder, Close tab, Close other tabs,
  Delete chat), секция Previous chats (`previous-chats-section`, `previous-chats-header`,
  `previous-chats-list`, `prev-chat-<id>`, `previous-see-all`; бакеты Today / Yesterday /
  Last week / Older, возраст `Nd`). `visible_uids()` подключён в `shell/tabs/actions.rs`
  для `NavSurface::{Narrow, PlainTabs}`; `sidebar.rs` рендерит `chats::open_chats` и учитывает
  `chat_org::sidebar_stamp` в штампе региона.
- Новый `apps/desktop/src/shell/view/sidebar/footer.rs` (66 строк): футер сайдбара теперь
  рисует хост — `plugin-sidebar-footer` = hairline, `sidebar-brand-links`
  (`sidebar-discord-btn` Discord → https://discord.gg/ojailbreaks с иконкой `oob-discord`,
  `sidebar-website-btn` ojailbreaks → https://ojailbreaks.com с иконкой `oob-ring`),
  hairline, затем слот `sidebar-footer` плагина `olliecode` (`sb-accounts-trigger` +
  `sb-footer-settings`). `plugin_host/ui/slots.rs`: `sidebar_section_filtered` делит
  `sidebar.section` на `sidebar_section_slots` (не футер) и `sidebar_footer_slots` (футер);
  `plugin_host/{mod.rs,ui/surfaces.rs}` реэкспортируют `sidebar_footer_slots`.
- `plugins/oobdock/init.js`: убран слот `sidebar-footer` (`plugin-sidebar-footer`,
  `sidebar-brand-links`, `sidebar-discord-btn`, `sidebar-website-btn`, `sidebar-whats-new-btn`)
  — бренд-строки и футер рисует хост, кнопка «What's new» осталась в титлбаре
  (`titlebar-whats-new`); синхронизированная копия в `upstream/opencode-rune/plugins/oobdock/`
  совпадает.
- `crates/opencode-ui/src/popover/mod.rs` + `popup/mod.rs`: геометрия меню как в форке —
  `MENU` inset 4 / radius 8 / row_radius 6 / row_h 28 / row_gap 1 / pad_l 10, `LIST` radius 12,
  `CARD` radius 8, `SELECT` radius 10; `Look::radius` заменил `inset + row_radius`.
- Прочее по батчу: `app.rs` (`chat_org::restore`), `shell/mod.rs` (`pub mod chat_org`),
  `shell/tabs/actions.rs` (`visible_uids` для `Narrow | PlainTabs`), `exports.rs`, `kernel.rs`.
- Проверки (headless, `--scene home --tab-layout vertical --at 0.6 --size 1440x1600 --scale 1`,
  17 сценариев:
  home, prev1, pin1–3, ctx1, sort1–3, read1, fold1, newchat1, drag1, ren1–2, openf1, acc1):
  деревья `~/.capy/work/oobi7/rev3-*.tree.json` сверены с эталонами форка
  `~/.capy/work/chat-org/runs/*.tree.json` скриптом `~/.capy/work/oobi7/compare.py`
  (`compare4.txt`): структура сайдбара и оверлеев совпадает; остаточные отличия —
  шрифтовые ±1–3 px (ширины текстов), предсуществующие `sidebar-header` lights/#1/#2 и
  `app-menu-slot` x=17 vs 11, форковый выброс ширины `sidebar-multi-agents` (186 vs 77.53),
  цвет `rename-dialog-save` `#5b606c` vs `#5c5c5c` (grey-700 форковой темы), `popup-scrim`
  opacity 0.999 vs 1.0 (хвост fade-анимации на 0.6 c), time-relative метки Previous chats
  `1d/2d/5d` vs `2d/3d/6d` (эталон снят днём раньше).
- Сборка: `./build.sh` → `target/release-quick/opencode-desktop` (247 МБ, release-quick,
  EXIT=0, 4m07s, лог `~/.capy/work/oobi7/build.log`); бинарь скопирован в
  `linux-port/desktop/opencode-rune`. Патч `patches/upstream-revanced.patch` перегенерирован
  (включает новые `shell/chat_org.rs`, `shell/view/sidebar/{chats,footer}.rs`).
