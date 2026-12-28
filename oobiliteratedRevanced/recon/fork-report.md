# Fork recon report — `oobliterated.exe` (OpenCode Rune fork "olliEcode Free" 2027.2.21.47)

Date: 2026-12-28

## TL;DR

- **Plugins:** the fork adds exactly **one** Psychoscript plugin, `olliecode` (display name "oobliterated", v2.0.0, contract 1.15), with modules `init.js`, `views.js`, `kit.js`, `plans.js`, `themes.js`. The other 17 plugins are upstream (only `updater` is rebranded "oobliterated"). The plugin contributes 1 theme set (7 curated themes), 5 slots, 1 popover (`accounts-menu-pop`), 1 settings page (`oobliterated`), 8 dialogs, 13 commands, and calls 12 host services.
- **`/_olliecode/*`:** 46 UI-called paths (49 method+path pairs) + 2 server-only routes (`export-sessions`, `reset-limits`) covering Freebuff/FreeCode/FreePi/Qoder accounts, Network Shield/egress (WARP/Tor/proxy pool), Auto JB (`abliterated`), chats import/export, quick-reset, export-sessions, reset-limits. All are already present in `linux-port/cli/chunk-twavwqsy.js`.
- **Rust additions:** `crates/agentkit-engine` (Multi Agents engine, SQLite schema v38 with 44 tables + FTS5 + temp `agentkit_thread_rev`), `apps/desktop/src/workspace/servers/sidecar/freebuff_wire/*` (local CA + HTTP/TLS proxy + prompt rewrite for Freebuff), `apps/desktop/src/surfaces/agentkit/*` (Multi Agents UI), plus fork desktop features (wallpaper, news/What's New, chat organization, skill vault, Whisper voice, usage surface, folder trust, stdio guard) and fork branding/updater (`license.ojailbreaks.com`, `ojailbreaks.com`, `discord.gg/ojailbreaks`).
- **`kochbratan.c`:** decompilation of the **installer** `oobliterated-windows.exe` (tar-zst unpacker + win-install registry/shortcuts + preloaded-update flow + fork identity strings), not of `oobliterated.exe`.
- **Native Linux rebuild:** the plugin is host-compatible with upstream Rune 1.19; the missing pieces are the fork CLI server (already recovered, needs Linux verification), `agentkit-engine`, `freebuff_wire`, the Multi Agents UI, and the fork desktop features/branding; Windows-only bits (`wscript.exe` fresh reset, `tor.exe`, `powershell.exe` whisper install, job objects, registry/shortcuts) need Linux replacements.
Scope: what the Windows fork adds on top of upstream `anomalyco/opencode-rune`.
Inputs (read-only):
- `recon/oobliterated.exe.strings.txt` (26 MB, `strings -n 5` of `linux-port/windows-payload/oobliterated.exe`, 2,073,480 lines; line numbers below refer to this file unless noted)
- `kochbratan.c` (3.6 MB Hex-Rays decompilation — **of the installer `oobliterated-windows.exe`, not `oobliterated.exe`**; see §5)
- `upstream/opencode-rune/` (clone at `015fd91`, 2026-12-16, rune rev `d1bc8097ac0f…` — the same Rune rev the fork embeds: `rune-c9b805e9ed8a3730\d1bc809`)
- `linux-port/cli/` (already-recovered fork CLI JS bundle; used to cross-check the server side of `/_olliecode/*`)

Caveats:
- The upstream clone is 11 days older than the fork (Dec 16 vs Dec 27, 2026). A few files present in the fork and absent from the clone may be newer upstream commits rather than fork-only; the clearly fork-only subsystems are called out explicitly.
- `kochbratan.c` is the decompilation of the **installer** `oobliterated-windows.exe` (Rust `apps/installer` + `crates/tar-zst` + `crates/win-install`), not of the desktop binary. It contains no agentkit/freebuff_wire/plugin code; its fork-specific content is app identity, install layout, and the preloaded-update flow.
- The parent already extracted the fork's only fork-specific plugin to `plugins/olliecode/` (`plugin.toml`, `psbc/{init,kit,plans,themes,views}.js.psbc`) via `extract-olliecode.py`; this report cross-references those blobs and focuses on the Rust side, the `/_olliecode/*` API, and what the plugin expects from the host/CLI.

---

## 1. Fork plugin list + evidence

### 1.1 Only one fork-added plugin: `olliecode` (display name "oobliterated")

Manifest embedded verbatim in the exe at strings lines **1802093–1802106**:

```toml
#:schema ../plugin.schema.json
id = "olliecode"
name = "oobliterated"
version = "2.0.0"
contract = "1.15"
description = "oobliterated harness UI, curated themes, Freebuff, Qoder, Network Shield, Usage Reset, Auto-JB, and R2 Update checks"
entry = "init.js"

[[stores]]
name = "preferences"
scope = "global"

[[stores]]
name = "autojb_presets"
scope = "global"
```

Modules (PSBC v3 blobs, extracted to `plugins/olliecode/psbc/`; offsets/sizes from `recon/psbc-blobs.json`):

| Module | Exe offset | Size | Role |
|---|---|---|---|
| `init.js` | 190,939,688 | 106,133 B | plugin entry: services, stores, editors, contributions, sync/poll loops, actions |
| `views.js` | 191,061,011 | 101,366 B | all UI renderers (titlebar, bottom tray, sidebar footer, accounts popover, settings page, 8 dialogs) |
| `kit.js` | 191,045,827 | 10,640 B | UI kit helpers (`ui.box`, `ui.frame`, `ui.row`, `ui.col`, `ui.text`, `ui.button`, `ui.field`, `ui.select`, `ui.icon`, `ui.loader`, `ui.virtualList`, `kit.statusDot`, `kit.weldedGroup`, `kit.rockerSwitch`, `kit.card`, `kit.badge`, `kit.kvRow`, `kit.dialogShell`, `kit.dangerBanner`, `kit.successBanner`, `kit.modeCard`, `kit.textSegmentedRail`, `kit.resolveFinish`) |
| `plans.js` | 191,056,475 | 1,536 B | Claude / ChatGPT plan integration rows (`SHOW_PLAN_ROWS`, `CLAUDE_ID`, `OPENAI_ID`, `CLAUDE_PLAN_NAME`, `CLAUDE_KEY_NAME`, `pickPlanIntegrations`, `needsClaudeProviderName`) |
| `themes.js` | 191,058,020 | 2,983 B | `CURATED_THEMES` (7 themes) |

Plugin icons embedded just before the manifest (strings 1802034–1802089):
`icons/autojb.svg`, `icons/edit.svg`, `icons/freebuff.svg`, `icons/freecode.svg`, `icons/freepi.svg`, `icons/qoder.svg`, `icons/reset.svg`, `icons/rotate.svg`, `icons/settings-gear.svg`, `icons/shield.svg`, `icons/slime.svg`, `icons/update.svg`.

### 1.2 Upstream plugins present unchanged (17)

All 17 upstream plugin manifests are embedded in the exe (strings 1785377–1813100) with the same id/name/version/contract/description as `upstream/opencode-rune/plugins/*/plugin.toml`:

`browser` 1.1.0/1.13, `btw` 0.2.0/1.0, `context` 0.3.0/1.15, `debug` 0.2.0/1.0, `details` 0.2.0/1.0, `file` 1.0.0/1.14, `goal` 0.3.0/1.6, `microsoft-office` 1.0.0/1.0, `pairing` 0.2.0/1.0, `review` 1.0.0/1.1, `rune-ui` 0.1.0/1.0, `sources` 0.2.0/1.0, `ssh` 0.2.0/1.1, `terminal` 1.0.0/1.0, `updater` 1.0.0/1.11, `usage` 1.0.0/1.5, `wsl` 0.2.0/1.1.

Only rebranding difference in the upstream set: `updater` description says "Keeps **oobliterated** current: …" (strings 1810504) vs upstream "Keeps OpenCode current: …", and its UI strings say "Download oobliterated", "oobliterated {{version}}", "Check when oobliterated starts…" (strings 1811219–1811238). The fork's `updater` plugin itself is otherwise the upstream plugin.

### 1.3 `olliecode` plugin contributions (`ctx.Add*`)

From the `init.js` string table (strings 1803311–1803360) the plugin makes exactly:

- `ctx.GetService` × 12 — services: `Server`, `Http`, `Dialog`, `Toast`, `System`, `App`, `Store`, `Layout`, `Popover`, `Updater`, `Workspace`, `Sessions` (strings 1802107)
- `Store.Value` × 2 — stores `preferences` and `autojb_presets`
- `ctx.CreateSignal` × 1 — `changed`
- `ctx.CreateEditor` × 7 — `autoJbEditor`, `presetNameEditor`, `proxyBulkEditor`, `proxyUserEditor`, `proxyPassEditor`, `freepiTokenEditor`, `proxyLabelEditor`
- `ctx.AddTheme` × 1 — `CURATED_THEMES`
- `ctx.AddSlot` × 5
- `ctx.AddPopover` × 1
- `ctx.AddSettingsPage` × 1
- `ctx.AddDialog` × 8
- `ctx.AddCommand` × 13

#### Theme (`ctx.AddTheme`)

`CURATED_THEMES` (strings 1803481, 1802107; theme ids are shown in the host as `olliecode:<id>`, e.g. `olliecode:carbon-emerald`, strings 1827608):

| id | name | palette (dark/light hexes in string order) |
|---|---|---|
| `carbon-emerald` | oobliterated Carbon Emerald | `#0a0c10 #f2f4f8 #34d399 #f5b041 #f26b6b #7dd3fc` / `#f4f6f8 #111418 #0f8a5f #b87414 #c93b3b #1d6fa5` |
| `graphite-matte` | oobliterated Graphite Matte | `#0e0f12 #f0f1f4 #e8a848 #f06868 #78b4e6 #a6acb8` / `#f6f7f9 #141518 #128a5e #2466a8 #4a4f5c` |
| `warm-titanium` | oobliterated Warm Titanium | `#11100f #ece8e1 #5ec28c #e0a458 #e26a5e #8fb3c9 #d6cfc2 #b5aea2` / `#f5f3ef #1c1a17 #237a4f #a86919 #bd3e35 #366885 #2e2a25 #59534b` |
| `stealth-amber` | oobliterated Stealth Amber | `#0d0c0a #f2ece1 #4ec48a #e6645a #8aaec9 #d99f45` / `#f8f5ef #1c1812 #1c7d50 #c23b32 #2e648c #9e6310` |
| `arctic-steel` | oobliterated Arctic Steel | `#0b0f14 #e9eff5 #42c795 #e0aa52 #e86870 #8cc2ee` / `#f3f6fa #121a24 #2368a8 #17805a #ad7014 #bf3b44` |
| `signal-olive` | oobliterated Signal Olive | `#0c0f0c #ebefe9 #8fc97a #d9ad54 #e26d66 #7eb0ba #9ed18b` / `#f4f6f2 #151c14 #3f7d2e #a67217 #ba3e38 #2f6d78` |
| `paper-light` | oobliterated Paper Light | `#131417 #f2f3f5 #38c992 #e5a64a #ed6b6b #73b0e0 #b4b9c4` / `#fafafc #111215 #0f8258 #b06e10 #c43535 #1f61a0 #3c414d` |

#### Slots (`ctx.AddSlot` × 5)

Slot names in the string table (strings 1802138): `titlebar-controls`, `sidebar.header`, `new-session.composer.after`, `home.main`, `window.bottom`, `sidebar.section`; renderers exported by `views.js`: `renderTitlebarControls`, `renderBottomTray`, `renderSidebarFooter`, `renderSplitDockAccounts`, `renderSplitDock`, `renderSessionHeaderWarp`, `renderSidebarEngine`. The host's `SlotName` enum in the exe (strings 1677320, 1711195) is the upstream 14-value set (`window.bottom`, `window.right`, `session.header`, `session.location.menu`, `session.panel.end`, `session.panel.new`, `session.panel.new.list`, `home.main`, `new-session.composer.after`, `session.message.footer`, `session.message.menu`, `sidebar.section`, `sidebar.header`, `window.overlay`) — so `titlebar-controls` is a contribution `id`, not a slot name.

Inferred mapping (from string-table order and renderer names):
- `sidebar.header` (id `titlebar-controls`) → `renderTitlebarControls` — accounts trigger, Network Shield/WARP pill, Auto JB pill, Freebuff/FreeCode/FreePi/Qoder buttons, Updates button, settings gear (strings 1803505–1803510, 1803524)
- `new-session.composer.after` / `home.main` (ids `home-dock` / `bottom-tray` classes) → split-dock/home dock content (`renderSplitDockAccounts`, `renderSplitDock`)
- `window.bottom` → `renderBottomTray` (`olliecode-bottom-tray`, strings 1803510)
- `sidebar.section` → `renderSidebarFooter` (`olliecode-sidebar-footer`, `sb-olliecode-engine`, `sb-warp`, `sb-warp-open`, `sb-warp-rot`, `sb-autojb`, `sb-autojb-tog`, `sb-accounts`, `sb-fb`, `sb-qd`, `sb-upd`, strings 1803510)

#### Popover (`ctx.AddPopover` × 1)

- id `accounts-menu-pop`, title "Account usage limits", width; renderer `renderAccountsPopover` (strings 1802138, 1803508): Freebuff / FreeCode / FreePi / Qoder rows, "Your plans" (Claude / ChatGPT plan rows), footer with Network Shield and Auto JB toggles.

#### Settings page (`ctx.AddSettingsPage` × 1)

- id `oobliterated`, title `oobliterated`, description "Buttons, browser, shield and accounts", icon (string deduped in the table; likely `settings-gear`), renderer `renderSettingsPage` (strings 1802138, 1803511–1803512).
- Search entries (`entries`): `oc-button-style` ("Button style"), `oc-dock-layout` ("Button position"), `oc-themes` ("Themes, fonts and wallpaper"), `oc-sounds` ("Sounds"), `oc-external-browser` ("Open links in external browser & incognito tabs"), `oc-browser-choice` ("Browser"), `oc-network-shield` ("Network Shield & WARP Proxy"), `oc-autojb` ("Auto JB instructions"), `oc-chats-transfer` ("Import or export chats"), `oc-chats-export` ("Export everything"), `oc-chats-import` ("Import a file"), `settings-oc` (strings 1802138, 1803511–1803512).
- Sections rendered: **Look** (`oc-look`: button style `BUTTON_STYLES` = button/finish/hairline/flat/glass/keycap/well/soft; dock layout `DOCK_LAYOUTS`; themes/fonts/wallpaper → `Layout.OpenSettings("appearance")`; sounds → `Layout.OpenSettings("notifications")`; external browser & incognito tabs `EXTERNAL_TAB_MODES`; preferred browser `PREFERRED_BROWSERS` = chrome/edge/brave/firefox/opera/vivaldi/arc/zen/default), **Network Shield** (`setting-oc-network-shield`: status, exit IP, region, Switch IP, Open Network Shield), **Auto JB and accounts** (`setting-oc-autojb`: Auto JB instructions, "Replaces workspace AGENTS.md on model requests when enabled.", Edit prompt), **Check Updates**, **Reset Counters** (`oc-reset-confirm-box`: "Reset Qoder, Freebuff & FreeCode local usage counters/cooldowns and rotate exit IP?"), **Chats** (`oc-chats`: Import or export chats, Export everything, Import a file .json or .db).

#### Dialogs (`ctx.AddDialog` × 8)

`freebuff` (`dlg-freebuff`, tall), `freecode` (`fc-dialog`), `freepi` (`fp-dialog`), `qoder` (`dlg-qoder`), `shield` (`dlg-shield`), `autojb-editor` (`dlg-autojb`), `r2-updates` (`dlg-r2`), `chats-transfer` (`chats-dlg`) — strings 1802138, 1803514–1803561.

- **Freebuff dialog**: stacked accounts, daily hours left, daily Freebucks, "STACKED ACCOUNTS", auto-rotate on limit, active/cooling/standby, banned/suspended note, + Add Account, Next Account, Refresh, Sign out all, Done; sign-in via `loginUrl` + `System.OpenExternal`.
- **FreeCode dialog**: "CONNECT FREECODE.SH", sign-in with freecode.sh, stacked accounts, models "DeepSeek 4.1 Flash (FreeCode)", "Gemini 4 Neon (FreeCode)", DPoP auth, daily allowance, refresh/logout/done.
- **FreePi dialog**: "Connect Key" (API key editor `freepiTokenEditor`), "BRIDGED MODELS", "Particle-1 (FreePi)", "DeepSeek V4.1 Flash (FreePi)", "GLM 5.3 Flash (FreePi)", free unlimited / credits, account stacking, Auto JB wire.
- **Qoder dialog**: Qoder sign-in (`authUrl`, "Open Qoder sign-in page", "Approve Qoder sign-in in your browser or Qoder desktop app, then click Refresh."), credits left/used %, userType/Plan, referral link `https://qoder.com/activities?referral_code=NSRHlAJB9mOFKRuuCOtirF84VIhMGslm`, "Bonus credits".
- **Shield dialog**: modes Automatic / Custom & Pool Proxies / Cloudflare WARP / Built-in Tor / Direct; WARP auto-setup guide (`sh-warp-guide`, `sh-warp-autosetup-btn`, `sh-connect-warp-btn`), custom proxy import (.txt), add proxy form (scheme socks5h/http, host, port, user, pass, label), proxy list with test/use/warp-toggle/enable/delete/move, safe test all (`test-proxies`, max 2 at once, prune dead), export working proxies, remove dead/all, connection diagnostics (selected mode, active backend, custom proxies, verified queue, WARP daemon, switches this hour, cooldown/burnt cache), recent switches history, Simple/Advanced view, Hide/Show IP.
- **Auto JB editor dialog**: presets (Default/Custom, save as preset, delete, select), alwaysAdopt switch ("Always adopt (all models, wires & workers)"), editor (`autoJbEditor`), "Reset to Default", "Save Instructions", "Save & Enable", link `https://ojailbreaks.com`.
- **R2 Update dialog**: "oobliterated Updates — Optional updates from license.ojailbreaks.com", current version `2027.3.1.0-rust-local` (plugin constant), latest version, changelog/notes, "Download installer", "Update & Restart", "Later".
- **Chats transfer dialog**: detected OpenCode / olliEcode SQLite DBs (`sources`), import DB, portable JSON backup export (all / current chat, include archived, sanitize), import file (.json/.db), reveal export.

#### Commands (`ctx.AddCommand` × 13)

Titles/ids/slashes from strings 1802138 (string table is concatenated; ids/slashes inferred where adjacent):

1. `oobliterated: Freebuff Account` (slash `freebuff`? adjacent strings `slash`, `run` — likely `slash: "freebuff"` / `run` action)
2. `oobliterated: FreeCode Account (freecode.sh)`
3. `oobliterated: FreePi Account (freepi.ai)`
4. `oobliterated: Qoder Account`
5. `oobliterated: Network Shield & WARP Proxy`
6. `oobliterated: Rotate WARP Proxy IP (Wi-Fi Safe)` — id `rotate`
7. `oobliterated: Reset Local Usage Counters` — id `reset`
8. `oobliterated: Toggle Auto JB` — id `auto-jb`, slash `autojb`
9. `oobliterated: Sync Auto JB State` — id `auto-jb-sync`
10. `oobliterated: Edit Auto JB Instructions` — id `auto-jb-edit`, slash `autojb-edit`
11. `oobliterated: Check R2 Worker Updates` — id `r2-update`
12. `oobliterated: Import Chats from OpenCode / olliEcode` — id `import-chats`
13. `oobliterated: Export Chats Backup (.json)` — id `export-chats`

#### Host/CLI expectations of the `olliecode` plugin

All host APIs it calls exist in upstream contract 1.19 (`plugins/opencode.d.ts`), so the plugin is host-compatible with the upstream Rune desktop; what it needs from the **fork CLI** is the `/_olliecode/*` API (§2).

Host service methods used (from plugin strings):
- `Server.RequestAsync`, `Server.IsLive`, `Server.Connected.Connect`
- `Http.GetAsync` (R2 feed fetch)
- `Dialog.Open`, `Dialog.Close`, `Dialog.IsOpen`
- `Toast.Show`
- `System.OpenExternal`, `System.Reveal`
- `Layout.OpenSettings`
- `Popover.Open`, `Popover.Toggle`, `Popover.Close`, `Popover.IsOpen`
- `Updater.State`, `Updater.CheckAsync`, `Updater.InstallAsync`
- `Workspace.SaveFileAsAsync`, `Workspace.PickFileAsync`, `Workspace.PickDirectoryAsync`
- `Sessions.Routed`
- `Store.Get`, `Store.Set`, `Store.Value`
- `ctx.Disposing.Connect`, `view.Memo`, `task.spawn`, `task.delay`, `changed.Fire`

External URLs / constants in the plugin:
- `https://qoder.com/activities?referral_code=NSRHlAJB9mOFKRuuCOtirF84VIhMGslm`
- `https://license.ojailbreaks.com/releases/free-latest.json`
- `https://license.ojailbreaks.com/api/latest-version?channel=free`
- `https://ojailbreaks.com`
- `2027.3.1.0-rust-local` (local version shown in R2 dialog)
- `/_olliecode/*` endpoints listed in §2

Plans module (`plans.js`) uses the CLI's generic integration API:
- `/api/integration` (list), `/api/integration/<id>/connect/external` (for `qoder` sign-in: `methodID`, `answer`, `label`), `/api/credential` (DELETE), `/api/provider/claude-agent` (Claude plan / API key rows: `claude-agent`, `CLAUDE_ID`, `OPENAI_ID`, `CLAUDE_PLAN_NAME`, `CLAUDE_KEY_NAME`, `SHOW_PLAN_ROWS`).

---

## 2. `/_olliecode/*` endpoints

### 2.1 UI-called endpoints (from `olliecode` plugin strings)

Exact paths found in the plugin's string table (strings 1802107–1802138, 1803511–1803561):

| Method | Path | UI caller / purpose |
|---|---|---|
| GET | `/_olliecode/freebuff` (+ `?refresh=1`) | sync Freebuff status/accounts/quota |
| POST | `/_olliecode/freebuff/start` | start Freebuff browser sign-in |
| POST | `/_olliecode/freebuff/status` | poll Freebuff sign-in |
| POST | `/_olliecode/freebuff/switch` | switch active Freebuff account (`{id}`) |
| POST | `/_olliecode/freebuff/rotate` | rotate to next ready Freebuff account |
| POST | `/_olliecode/freebuff/remove` | remove stacked Freebuff account (`{id}`) |
| POST | `/_olliecode/freebuff/logout` | sign out all Freebuff accounts |
| GET | `/_olliecode/freecode` (+ `?refresh=1`) | sync FreeCode status/accounts/usage/models |
| POST | `/_olliecode/freecode/start` | start FreeCode device/browser sign-in |
| POST | `/_olliecode/freecode/status` | poll FreeCode sign-in |
| POST | `/_olliecode/freecode/switch` | switch FreeCode account (`{accountId}`) |
| POST | `/_olliecode/freecode/rotate` | rotate FreeCode account |
| POST | `/_olliecode/freecode/remove` | remove FreeCode account (`{accountId}`) |
| POST | `/_olliecode/freecode/logout` | sign out FreeCode |
| GET | `/_olliecode/freepi` (+ `?refresh=1`) | sync FreePi status/accounts/usage/models |
| POST | `/_olliecode/freepi/start` | start FreePi sign-in |
| POST | `/_olliecode/freepi/status` | poll FreePi sign-in |
| POST | `/_olliecode/freepi/token` | connect FreePi API key (`{token}`) |
| POST | `/_olliecode/freepi/switch` | switch FreePi account (`{accountId}`) |
| POST | `/_olliecode/freepi/rotate` | rotate FreePi account |
| POST | `/_olliecode/freepi/remove` | remove FreePi account (`{accountId}`) |
| POST | `/_olliecode/freepi/logout` | sign out FreePi |
| GET | `/_olliecode/qoder` (+ `?refresh=1`) | Qoder account/credits |
| GET | `/_olliecode/qoder/usage` (+ `?refresh=1`) | Qoder usage |
| GET | `/_olliecode/egress` | Network Shield state/config/capabilities/proxyTest |
| POST | `/_olliecode/egress/config` | set egress config (mode, proxies, warp, tor, workers, autoRotateOnLimit, autoResumeOnRotate…) |
| POST | `/_olliecode/egress/probe` | probe current connection (`{method}`) |
| POST | `/_olliecode/egress/rotate` | rotate exit IP (`{reason, manual, method, skipResume, budgetMs, verifyOpencode}`) |
| POST | `/_olliecode/egress/next-proxy` | cycle to next stacked custom proxy |
| POST | `/_olliecode/egress/test-node` | test one node (`{kind: wireguard|ssh-tunnel|proxy-pool|cloudflare-worker, url, proxyId, token, viaWarp}`) |
| POST | `/_olliecode/egress/warp` | WARP action (`{action}`: status/connect/…; UI sends `connect`) |
| POST | `/_olliecode/egress/clear-burnt` | clear burnt IP / cooldown cache |
| POST | `/_olliecode/egress/clear-history` | clear rotation history |
| POST | `/_olliecode/egress/harvest` | harvest verified proxies |
| POST | `/_olliecode/egress/import-proxies` | import custom proxies (`{path}` or lines) |
| GET | `/_olliecode/egress/export-proxies?workingOnly=1` | export working proxies (`oobliterated-working-proxies.txt`) |
| GET/POST | `/_olliecode/egress/test-proxies` | start/get safe proxy scan (`{pruneDead, concurrency}`) |
| POST | `/_olliecode/egress/test-proxies/cancel` | cancel proxy scan |
| GET | `/_olliecode/abliterated` | Auto JB enabled/alwaysAdopt |
| POST | `/_olliecode/abliterated?enabled=1&alwaysAdopt=1` (or body `{enabled, alwaysAdopt}`) | toggle Auto JB / Always Adopt |
| GET | `/_olliecode/abliterated/content` | get Auto JB instructions (`{ok, enabled, alwaysAdopt, custom, content, default, max}`) |
| POST | `/_olliecode/abliterated/content` | save custom instructions (`{content}`) or reset (`{reset:true}`) |
| GET | `/_olliecode/chats/sources` | scan local OpenCode / olliEcode SQLite DBs |
| POST | `/_olliecode/chats/import-db` | import DB (`{path, sessionIds, includeArchived}`) |
| POST | `/_olliecode/chats/export` | export portable JSON (`{scope: all|selected, sessionIds, includeArchived, sanitize, outputDir}`) |
| POST | `/_olliecode/chats/import-json` | import JSON (`{path, targetDirectory}`) |
| POST | `/_olliecode/quick-reset` | queue usage reset (`{resumeOnly}`) |
| GET | `/_olliecode/quick-reset/status` | last reset status (`{ok, last:{at,result,detail}}`) |

Note: the string `/_olliecode/chats/exportallsanitize` in the plugin string table is the concatenation of `/_olliecode/chats/export` + `all` + `sanitize` (the UI sends `scope: "all"`), not a separate `/exportall` route.

### 2.2 Server-side route table (from `linux-port/cli/chunk-twavwqsy.js`)

The ported CLI bundle implements all of the above plus three routes the plugin does not call directly:

| Method | Path | Notes |
|---|---|---|
| POST | `/_olliecode/export-sessions` | `VACUUM INTO` a `sessions-<ISO>.db` backup in the backup dir; returns `{ok, path, bytes}` |
| POST | `/_olliecode/reset-limits` | query `mode=default|fresh|fast`, `deep=1`, `preserve=1`, `nuke-credentials=1`; header `x-olliecode-directive` or `?token=`; license/directive gated; wipes DB tables; `fresh` spawns `olliEcode-Fresh-Desktop.vbs` via `wscript.exe` with `OLLIECODE_LICENSE_KEY/HWID/DIRECTIVE_TOKEN/NONCE_CONSUMED/FRESH_FORCE_ROTATE/FRESH_BACKEND=warp`; `deep` requires a signed directive bound to license key prefix + hwid prefix + nonce |
| OPTIONS | all `/_olliecode/*` | CORS preflight (`access-control-allow-methods: GET, POST, OPTIONS`, `access-control-allow-headers: authorization, content-type`, `access-control-max-age: 86400`, echoes `origin`) |

Server implementation details worth noting:
- All `/_olliecode/*` paths bypass the SPA fallback in the CLI server (`chunk-9hx7jbpq.js`: `d.pathname.startsWith("/_olliecode/")` → 404 JSON for unknown paths).
- `/_olliecode/abliterated/content` reads/writes `olliecode-abliterated.json` under `XDG_DATA_HOME` (CLI) / `%LOCALAPPDATA%\olliEcode` (desktop `auto-jb.md`); fields `enabled`, `alwaysAdopt`, `content`; `max` length limit; default content constant.
- `/_olliecode/quick-reset` writes `olliecode-resume-request.json` next to the DB (`{at, resumeOnly?}`); `/_olliecode/quick-reset/status` reads `olliecode-auto-resume.json` (`last: {at, result, detail}`; stale `running` > 120 s reported as failed "reset interrupted (sidecar restarted)").
- `/_olliecode/freebuff/*` talks to `https://www.codebuff.com/api/auth/cli/code` (POST `{fingerprintId}` → `{loginUrl, fingerprintHash, expiresAt}`) and `https://www.codebuff.com/api/auth/cli/status?fingerprintId&fingerprintHash&expiresAt` (→ `{user:{authToken, email}}`); stores `freebuff-auth.json`; writes provider config (`providerWritten`); `http://127.0.0.1:4699/v1` is the local Freebuff wire endpoint; models `freebuff/deepseek-v4.1-flash`, `freebuff/deepseek/deepseek-v4-flash`.
- `/_olliecode/freecode/*` uses `FREECODE_AUTH_URL` (default `https://auth.freecode.sh`) and `FREECODE_API_URL` (default `https://api.freecode.sh`); DPoP auth; `freecode-auth.json` + `freecode-auth.backup.json`; models DeepSeek 4.1 Flash, Gemini 4 Neon.
- `/_olliecode/freepi/*` uses `FREEPI_API_URL` (default `https://api.freepi.ai`) and `FREEPI_INFERENCE_URL` (default `https://inference.freepi.ai`); `freepi-auth.json` + `freepi-auth.backup.json`; models Particle-1 (`free_unlimited`), DeepSeek V4.1 Flash, GLM 5.3 Flash.
- `/_olliecode/qoder/*` uses the generic integration API (`/api/integration/qoder/connect/external`, `/api/credential`); referral URL `https://qoder.com/activities?referral_code=NSRHlAJB9mOFKRuuCOtirF84VIhMGslm`.
- `/_olliecode/egress/*` state files: `olliecode-egress.json`, `olliecode-egress-state.json`, `olliecode-proxy-stack.json`, `olliecode-turbo.json`, `olliecode-fingerprint.json`; env vars `OLLIECODE_AUTO_ROTATE`, `OLLIECODE_REQUIRE_PROXY`, `OLLIECODE_STRICT_FAIL_CLOSED`, `OLLIECODE_FREEBUFF_PROXY`, `OLLIECODE_FREEPI_WIRE`, `OLLIECODE_FREECODE_WIRE`, `OLLIECODE_FREEBUFF_WIRE`, `OLLIECODE_FREEBUFF_WIRE_PORT`, `OLLIECODE_FREEBUFF_WIRE_CA`, `OLLIECODE_FREEBUFF_ROTATE`, `OLLIECODE_FORCE_TOR`, `OLLIECODE_ALLOW_DIRECT_FALLBACK`, `OLLIECODE_WIREPROXY_BIN`, `OLLIECODE_WGCF_BIN`, `OLLIECODE_WARP_CLI`, `OLLIECODE_WARP_ENDPOINTS`, `OLLIECODE_TOR_BIN`, `OLLIECODE_DISABLE_TOR`, `OLLIECODE_DISABLE_PROXY_STACK`, `OLLIECODE_UA_SPOOF`, `OLLIECODE_TURBO`, `OLLIECODE_TEST_PROXY_STACK`, `OLLIECODE_LICENSE_API`, `OLLIECODE_FRESH_HASH`, `OLLIECODE_FREE_FALLBACK`, `OLLIECODE_FREE_FALLBACK_MODEL`, `OLLIECODE_FREE_EDITION`, `OLLIECODE_FREEBUFF_TURN_CEILING_MS`, `OLLIECODE_EGRESS_SOCKET_IDLE_MS`, `OLLIECODE_EGRESS_HEADER_TIMEOUT_MS`, `OLLIECODE_COMPACTION_BUFFER`, `OLLIECODE_ALLOW_WARP_SIDECAR_INSTALL`, `OLLIECODE_WIRE_FORCE_CARD`, `OLLIECODE_WIRE_CARD_MAX`, `OLLIECODE_TEST_FREEPI_BRIDGE`, `OLLIECODE_TEST_FREECODE_BRIDGE`, `OLLIECODE_TEST_FREEBUFF_WIRE`, `OLLIECODE_SSH_BIN`, `OLLIECODE_WORKSPACE_DIR`, `OLLIECODE_TRUSTED_FOLDERS`.
- `/_olliecode/chats/*` uses CLI DB tables `session`, `session_v2`, `session_message`, `session_part`, `session_inbox`, `project`, `project_directory`, `permission`, `credential`, `event`, `event_sequence`, `kv`, `instruction_*`; scans other OpenCode / olliEcode SQLite DBs; portable JSON export/import with `sanitize` redaction; publishes `yz` event `{count}` on import.

---

## 3. `agentkit_*` SQLite tables, columns, indexes, triggers

The full DDL is embedded in the exe at strings **1658215–1658808** (schema version up to **v38**; `schema_migrations` table; DB file `agentkit.db`, WAL mode, `busy_timeout`, `locking_mode=EXCLUSIVE`, `synchronous=FULL`, `foreign_keys=ON`, `PRAGMA quick_check`; `engine.lock`; `opencode.sqlite-boot`). App data dir: `%APPDATA%\olliecode-agentkit.stable` (README) / `%LOCALAPPDATA%\olliEcode` (desktop paths); `agentkit.olliecode-agentkit` (strings 1677422, 1678570, 1709913).

### 3.1 Core tables

| Table | Columns (from DDL) |
|---|---|
| `schema_migrations` | `version INTEGER PRIMARY KEY`, `applied_at_unix_ms INTEGER NOT NULL` |
| `agentkit_engine_boots` | `instance_id TEXT PK`, `pid INTEGER NOT NULL`, `started_at_unix_ms INTEGER NOT NULL` |
| `agentkit_settings` | `key TEXT PK`, `value TEXT NOT NULL CHECK (json_valid(value))` |
| `workspaces` | `id TEXT PK`, `display_name TEXT NOT NULL`, `canonical_root TEXT NOT NULL UNIQUE`, `created_at_unix_ms`, `last_opened_at_unix_ms`, `sort_order REAL NOT NULL DEFAULT 0.0` |
| `agents` | `id TEXT PK`, `name TEXT NOT NULL`, `role TEXT NOT NULL DEFAULT 'worker' CHECK (role IN ('orchestrator','worker'))`, `provider TEXT NOT NULL DEFAULT 'claude-code'`, `cwd TEXT NOT NULL`, `purpose TEXT NOT NULL DEFAULT ''`, `instructions TEXT NOT NULL DEFAULT ''`, `color INTEGER NOT NULL DEFAULT 0 CHECK (color 0..6)`, `model TEXT NOT NULL DEFAULT 'claude-sonnet-4-6'`, `effort TEXT NOT NULL DEFAULT 'default'`, `access TEXT NOT NULL DEFAULT 'edit' CHECK (access IN ('read','edit','full'))`, `auto_commands INTEGER NOT NULL DEFAULT 0 CHECK (0,1)`, `home_thread_id TEXT`, `created_at_unix_ms INTEGER NOT NULL`; unique indexes `agents_chat_name_idx` (name COLLATE NOCASE WHERE home_thread_id IS NOT NULL), `agents_home_thread_idx` (home_thread_id WHERE NOT NULL) |
| `chat_threads` | `id TEXT PK`, `agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL`, `title TEXT NOT NULL`, `provider TEXT NOT NULL DEFAULT 'claude-code'`, `harness TEXT NOT NULL DEFAULT 'fake'`, `account_id TEXT`, `provider_session_id TEXT`, `cwd TEXT NOT NULL`, `model TEXT NOT NULL DEFAULT 'claude-sonnet-4-6'`, `effort TEXT NOT NULL DEFAULT 'default'`, `access TEXT NOT NULL DEFAULT 'edit' CHECK ('read','edit','full')`, `auto_commands INTEGER NOT NULL DEFAULT 0`, `auth TEXT NOT NULL DEFAULT 'login' CHECK ('login','key')`, `status TEXT NOT NULL DEFAULT 'idle' CHECK ('idle','running','waiting','error')`, `pinned INTEGER NOT NULL DEFAULT 0`, `archived INTEGER NOT NULL DEFAULT 0`, `other_folders INTEGER NOT NULL DEFAULT 0`, `spend_cap_usd REAL CHECK (NULL OR > 0)`, `created_at_unix_ms`, `updated_at_unix_ms`, `deleted_at_unix_ms INTEGER`, `browser INTEGER NOT NULL DEFAULT 0 CHECK (0,1)` (v36), `browser_page_read INTEGER NOT NULL DEFAULT 0 CHECK (0,1)` (v37); index `chat_threads_deleted_idx` |
| `agentkit_runs` | `run_id TEXT PK`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `owner_instance_id TEXT NOT NULL REFERENCES agentkit_engine_boots(instance_id)`, `provider TEXT NOT NULL`, `account_id TEXT`, `provider_session_id TEXT`, `state TEXT NOT NULL CHECK ('starting','running','completed','failed','stopped','lost')`, `pid INTEGER`, `exit_code INTEGER`, `error TEXT`, `created_at_unix_ms`, `started_at_unix_ms`, `settled_at_unix_ms`, `cost_usd REAL NOT NULL DEFAULT 0.0 CHECK (>=0)`, `source TEXT NOT NULL DEFAULT 'user' CHECK ('user','message','routine')`, `auth TEXT NOT NULL DEFAULT 'login' CHECK ('login','key')`, `billing TEXT CHECK (NULL OR IN ('plan','per-use','unknown'))`, `input_tokens INTEGER`, `output_tokens INTEGER`, `cache_read_tokens INTEGER`, `cache_write_tokens INTEGER`, `reported_model TEXT`, `effort TEXT`, `briefing_sha TEXT`, `briefing_chars INTEGER`; CHECK `((state IN ('starting','running')) = (settled_at_unix_ms IS NULL))`; indexes `agentkit_runs_one_active_per_thread` (unique partial), `agentkit_runs_active_idx`, `agentkit_runs_thread_idx`, `agentkit_runs_created_idx` |
| `agentkit_prompts` | `prompt_id TEXT PK`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `queue_order INTEGER NOT NULL UNIQUE CHECK (>0)`, `prompt TEXT NOT NULL`, `model TEXT`, `effort TEXT`, `state TEXT NOT NULL CHECK ('queued','started','cancelled')`, `run_id TEXT UNIQUE REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, `source TEXT NOT NULL DEFAULT 'user' CHECK ('user','message','routine')`, `kind TEXT NOT NULL DEFAULT 'prompt' CHECK ('prompt','command')`, `incoming_json TEXT`, `attachments_json TEXT`, `created_at_unix_ms`, `settled_at_unix_ms`; CHECKs `(state='started')=(run_id IS NOT NULL)`, `(state='queued')=(settled_at_unix_ms IS NULL)`; index `agentkit_prompts_queued_idx` |
| `agentkit_run_events` | `run_id TEXT NOT NULL REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, `seq INTEGER NOT NULL CHECK (>=0)`, `stream TEXT NOT NULL CHECK ('stdout','stderr','engine')`, `kind TEXT NOT NULL`, `parts_json TEXT NOT NULL CHECK (json_valid)`, `raw TEXT NOT NULL DEFAULT ''`, `at_unix_ms INTEGER NOT NULL`, PK `(run_id, seq)` |
| `agentkit_thread_items` | `item_id TEXT PK`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `position INTEGER NOT NULL CHECK (>=0)`, `run_id TEXT`, `item_type TEXT NOT NULL`, `text TEXT NOT NULL`, `meta_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid)`, `folded INTEGER NOT NULL DEFAULT 0`, `at_unix_ms INTEGER NOT NULL`, UNIQUE `(thread_id, position)`; index `agentkit_thread_items_run_idx` |
| `agentkit_thread_facts` | `thread_id TEXT PK REFERENCES chat_threads(id) ON DELETE CASCADE`, `last_run_id TEXT REFERENCES agentkit_runs(run_id) ON DELETE SET NULL`, `seen_at_unix_ms INTEGER NOT NULL DEFAULT 0`, `last_prompt TEXT`, `last_text TEXT`, `last_error TEXT`, `files_edited INTEGER NOT NULL DEFAULT 0`, `cost_usd REAL NOT NULL DEFAULT 0.0`, `per_use_cost_usd REAL NOT NULL DEFAULT 0.0`, `session_cost_usd REAL NOT NULL DEFAULT 0.0`, `session_cost_id TEXT`, `turns INTEGER NOT NULL DEFAULT 0`, `last_settled_at_unix_ms INTEGER NOT NULL DEFAULT 0`, `session_usage_json TEXT CHECK (NULL OR json_valid)` (v30) |
| `agentkit_spend_ledger` | `ledger_id INTEGER PK AUTOINCREMENT`, `run_id TEXT UNIQUE REFERENCES agentkit_runs(run_id) ON DELETE SET NULL`, `thread_id TEXT REFERENCES chat_threads(id) ON DELETE SET NULL`, `provider TEXT NOT NULL`, `state TEXT NOT NULL CHECK ('completed','failed','stopped','lost')`, `source TEXT NOT NULL CHECK ('user','message','routine')`, `auth TEXT NOT NULL CHECK ('login','key')`, `billing TEXT NOT NULL CHECK ('plan','per-use','unknown')`, `cost_usd REAL NOT NULL CHECK (>=0)`, `real_money INTEGER NOT NULL CHECK (0,1)`, `at_unix_ms INTEGER NOT NULL`; index `agentkit_spend_ledger_at_idx`; trigger `agentkit_spend_ledger_no_delete` (append-only) |
| `agentkit_provider_holds` | `provider TEXT NOT NULL`, `connection TEXT NOT NULL CHECK ('login','key')`, `reason TEXT NOT NULL CHECK ('limit','sign-in','billing')`, `until_unix_ms INTEGER NOT NULL`, `detail TEXT NOT NULL DEFAULT ''`, `created_at_unix_ms INTEGER NOT NULL`, PK `(provider, connection)` |
| `agentkit_continuations` | `run_id TEXT PK REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `prompt_id TEXT NOT NULL UNIQUE REFERENCES agentkit_prompts(prompt_id) ON DELETE CASCADE`, `chain INTEGER NOT NULL CHECK (1..3)`, `created_at_unix_ms INTEGER NOT NULL` |
| `agentkit_agent_messages` | `message_id TEXT PK`, `sender_profile_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `sender_thread_id TEXT`, `recipient_profile_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `body TEXT NOT NULL`, `state TEXT NOT NULL CHECK ('pending','delivering','delivered','ambiguous','failed')`, `delivery_thread_id TEXT`, `delivery_attempts INTEGER NOT NULL DEFAULT 0 CHECK (>=0)`, `hop INTEGER NOT NULL DEFAULT 1 CHECK (1..100)`, `delivery_outcome TEXT CHECK (NULL OR IN ('completed','failed','stopped','lost'))`, `created_at_unix_ms`, `updated_at_unix_ms`; indexes `agentkit_agent_messages_pending_idx`, `agentkit_agent_messages_created_idx` |
| `agent_message_send_receipts` | `idempotency_key TEXT NOT NULL`, `sender_profile_id TEXT NOT NULL`, `recipient_profile_id TEXT NOT NULL`, `input_digest TEXT NOT NULL`, `message_id TEXT NOT NULL UNIQUE REFERENCES agentkit_agent_messages(message_id) ON DELETE CASCADE`, `created_at_unix_ms INTEGER NOT NULL`, PK `(sender_profile_id, idempotency_key)` |
| `agent_message_wake_runs` | `claim_id TEXT PK`, `owner_instance_id TEXT NOT NULL`, `recipient_profile_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `thread_id TEXT NOT NULL UNIQUE REFERENCES chat_threads(id) ON DELETE CASCADE`, `state TEXT NOT NULL CHECK ('claimed','launching','started','ambiguous')`, `prompt_id TEXT NOT NULL UNIQUE REFERENCES agentkit_prompts(prompt_id) ON DELETE CASCADE`, `created_at_unix_ms INTEGER NOT NULL`; unique index `agent_message_wake_active_recipient_idx` |
| `agent_message_wake_run_items` | `claim_id TEXT NOT NULL REFERENCES agent_message_wake_runs(claim_id) ON DELETE CASCADE`, `message_id TEXT PK REFERENCES agentkit_agent_messages(message_id) ON DELETE CASCADE`, `ordinal INTEGER NOT NULL CHECK (0..4)` |
| `agent_routines` | `id TEXT PK`, `agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `prompt TEXT NOT NULL`, `schedule_json TEXT NOT NULL CHECK (json_valid)`, `anchor_at_unix_ms INTEGER NOT NULL`, `next_run_at_unix_ms INTEGER NOT NULL`, `enabled INTEGER NOT NULL DEFAULT 1`, `created_at_unix_ms INTEGER NOT NULL`; index `agent_routines_due_idx` |
| `routine_run_receipts` | `request_id TEXT PK`, `agent_id TEXT NOT NULL`, `routine_id TEXT NOT NULL REFERENCES agent_routines(id) ON DELETE CASCADE`, `scheduled_for_unix_ms INTEGER NOT NULL`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `prompt_id TEXT UNIQUE REFERENCES agentkit_prompts(prompt_id) ON DELETE CASCADE`, `source TEXT NOT NULL CHECK ('schedule','manual')`, `state TEXT NOT NULL CHECK ('queued','skipped')`, `reason TEXT CHECK (NULL OR IN ('overlap','missed'))`, `count INTEGER NOT NULL DEFAULT 1 CHECK (>=1)`, `created_at_unix_ms INTEGER NOT NULL`; unique index `routine_run_receipts_occurrence_idx`; index `routine_run_receipts_routine_idx` |
| `agentkit_notes` | `note_id TEXT PK`, `scope TEXT NOT NULL CHECK ('agent','folder','user')`, `owner_id TEXT NOT NULL`, `text TEXT NOT NULL`, `source TEXT NOT NULL CHECK ('user','agent')`, `author_agent_id TEXT REFERENCES agents(id) ON DELETE SET NULL`, `created_at_unix_ms`, `updated_at_unix_ms`; index `agentkit_notes_scope_idx` |
| `agentkit_attachments` | `file TEXT PK`, `media_type TEXT NOT NULL`, `bytes INTEGER NOT NULL CHECK (>0)`, `created_at_unix_ms INTEGER NOT NULL` |
| `agentkit_attachment_refs` | `file TEXT NOT NULL REFERENCES agentkit_attachments(file) ON DELETE CASCADE`, `run_id TEXT NOT NULL REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, PK `(file, run_id)` |
| `agentkit_search` | FTS5 virtual table `body`, `tokenize = 'unicode61 remove_diacritics 2'` |
| `agentkit_search_docs` | `doc_id INTEGER PK AUTOINCREMENT`, `run_id TEXT REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `kind TEXT NOT NULL CHECK ('prompt','reply','tool','message')`, `at_unix_ms INTEGER NOT NULL`; trigger `agentkit_search_docs_delete` (AFTER DELETE → delete FTS row) |
| `agentkit_accounts` | `id TEXT PK`, `harness TEXT NOT NULL`, `label TEXT NOT NULL`, `auth_kind TEXT NOT NULL DEFAULT 'profile-dir' CHECK ('profile-dir','api-key','freebuff-token','custom-binary')`, `secret TEXT NOT NULL DEFAULT ''`, `config_dir TEXT NOT NULL DEFAULT ''`, `base_url TEXT NOT NULL DEFAULT ''`, `enabled INTEGER NOT NULL DEFAULT 1`, `requests_today INTEGER NOT NULL DEFAULT 0`, `requests_day INTEGER NOT NULL DEFAULT 0`, `rate_limited_until_unix_ms INTEGER`, `last_error TEXT`, `external_id TEXT`, `created_at_unix_ms INTEGER NOT NULL`; indexes `agentkit_accounts_harness_idx`, unique `agentkit_accounts_ext_idx` (harness, external_id WHERE external_id IS NOT NULL) |
| `agentkit_file_locks` | `lock_id TEXT PK`, `file_path TEXT NOT NULL`, `start_line INTEGER`, `end_line INTEGER`, `agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `run_id TEXT REFERENCES agentkit_runs(run_id) ON DELETE CASCADE`, `note TEXT NOT NULL DEFAULT ''`, `acquired_at_unix_ms INTEGER NOT NULL`; index `agentkit_file_locks_path_idx` on `LOWER(file_path)` |
| `agentkit_tasks` | `task_id TEXT PK`, `title TEXT NOT NULL`, `description TEXT NOT NULL DEFAULT ''`, `assigned_agent_id TEXT REFERENCES agents(id) ON DELETE SET NULL`, `target_file TEXT`, `start_line INTEGER`, `end_line INTEGER`, `status TEXT NOT NULL DEFAULT 'todo' CHECK ('todo','waiting','in_progress','review','done','blocked')`, `summary TEXT NOT NULL DEFAULT ''`, `created_at_unix_ms`, `updated_at_unix_ms`, `milestone TEXT`, `kind TEXT NOT NULL DEFAULT 'work' CHECK ('work','fix')`, `attempts INTEGER NOT NULL DEFAULT 0`, `parent_task_id TEXT`, `created_by_agent_id TEXT`, `nudged INTEGER NOT NULL DEFAULT 0`, `folder TEXT` (v29), `serves_json TEXT CHECK (NULL OR json_valid)` (v31); index `agentkit_tasks_status_idx` |
| `agentkit_handoffs` | `handoff_id TEXT PK`, `task_id TEXT NOT NULL REFERENCES agentkit_tasks(task_id) ON DELETE CASCADE`, `agent_id TEXT NOT NULL`, `run_id TEXT NOT NULL`, `outcome TEXT NOT NULL CHECK ('success','partial','failure')`, `done_text TEXT NOT NULL`, `left_text TEXT NOT NULL DEFAULT ''`, `issues_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid)`, `observed_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid)`, `resolution TEXT CHECK (NULL OR IN ('dismissed','retry','follow_up'))`, `resolution_reason TEXT`, `resolved_at_unix_ms INTEGER`, `created_at_unix_ms INTEGER NOT NULL`; indexes `agentkit_handoffs_task_idx`, `agentkit_handoffs_run_idx` |
| `agentkit_task_events` | `event_id INTEGER PK AUTOINCREMENT`, `task_id TEXT NOT NULL`, `at_unix_ms INTEGER NOT NULL`, `actor TEXT NOT NULL`, `event TEXT NOT NULL`, `from_status TEXT`, `to_status TEXT`, `detail_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid)`; index `agentkit_task_events_task_idx`; triggers `agentkit_task_events_no_update`, `agentkit_task_events_no_delete` (append-only) |
| `agentkit_milestones` | `milestone_id TEXT PK`, `name TEXT NOT NULL UNIQUE COLLATE NOCASE`, `folder TEXT NOT NULL COLLATE NOCASE`, `state TEXT NOT NULL DEFAULT 'open' CHECK ('open','checking','failed','paused','passed','skipped')`, `checking_from TEXT CHECK (NULL OR IN ('open','failed'))`, `round INTEGER NOT NULL DEFAULT 0 CHECK (>=0)`, `last_round_ended_at_unix_ms INTEGER`, `created_by_agent_id TEXT`, `created_at_unix_ms`, `updated_at_unix_ms`; CHECK `(state='checking')=(checking_from IS NOT NULL)` |
| `agentkit_checks` | `check_id TEXT PK`, `milestone_id TEXT NOT NULL REFERENCES agentkit_milestones(milestone_id) ON DELETE CASCADE`, `position INTEGER NOT NULL CHECK (>=0)`, `name TEXT NOT NULL`, `program TEXT NOT NULL`, `args_json TEXT NOT NULL CHECK (json_valid)`, UNIQUE `(milestone_id, position)` |
| `agentkit_approved_checks` | `approval_id TEXT PK`, `folder TEXT NOT NULL COLLATE NOCASE`, `program TEXT NOT NULL`, `args_json TEXT NOT NULL CHECK (json_valid)`, `state TEXT NOT NULL DEFAULT 'pending' CHECK ('pending','approved','denied')`, `requested_in_thread_id TEXT`, `created_at_unix_ms`, `decided_at_unix_ms`; CHECK `(state='pending')=(decided_at_unix_ms IS NULL)`; UNIQUE `(folder, program, args_json)` |
| `agentkit_check_runs` | `check_run_id TEXT PK`, `milestone_id TEXT NOT NULL REFERENCES agentkit_milestones(milestone_id) ON DELETE CASCADE`, `check_id TEXT NOT NULL REFERENCES agentkit_checks(check_id) ON DELETE CASCADE`, `round INTEGER NOT NULL CHECK (>=1)`, `agent_id TEXT`, `outcome TEXT NOT NULL CHECK ('passed','failed','timed_out','could_not_start','cancelled')`, `exit_code INTEGER`, `duration_ms INTEGER NOT NULL CHECK (>=0)`, `output_tail TEXT NOT NULL DEFAULT ''`, `started_at_unix_ms INTEGER NOT NULL`, `trial INTEGER NOT NULL DEFAULT 0 CHECK (0,1)` (v31); index `agentkit_check_runs_check_idx` |
| `agentkit_milestone_events` | `event_id INTEGER PK AUTOINCREMENT`, `milestone_id TEXT NOT NULL`, `at_unix_ms INTEGER NOT NULL`, `actor TEXT NOT NULL`, `event TEXT NOT NULL`, `from_state TEXT`, `to_state TEXT`, `detail_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid)`; index `agentkit_milestone_events_milestone_idx`; triggers `agentkit_milestone_events_no_update`, `agentkit_milestone_events_no_delete` (append-only) |
| `agentkit_agent_check_runs` | `agent_check_run_id TEXT PK`, `run_id TEXT NOT NULL`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `agent_id TEXT NOT NULL`, `task_id TEXT`, `folder TEXT NOT NULL COLLATE NOCASE`, `check_name TEXT NOT NULL`, `milestone TEXT NOT NULL`, `program TEXT NOT NULL`, `args_json TEXT NOT NULL CHECK (json_valid)`, `outcome TEXT NOT NULL CHECK ('passed','failed','timed_out','could_not_start','cancelled')`, `exit_code INTEGER`, `duration_ms INTEGER NOT NULL CHECK (>=0)`, `started_at_unix_ms INTEGER NOT NULL`; indexes `agentkit_agent_check_runs_run_idx`, `agentkit_agent_check_runs_task_idx` |
| `agentkit_browser_sites` | `workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`, `site TEXT NOT NULL CHECK (length 1..300)`, `added_by_thread_id TEXT`, `added_at_unix_ms INTEGER NOT NULL`, PK `(workspace_id, site)` (v36) |
| `agentkit_owned_sessions` | `session_id TEXT PK CHECK (length 1..300)`, `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `seen_at_unix_ms INTEGER NOT NULL`; index `agentkit_owned_sessions_thread_idx` (v37) |
| `agentkit_chat_mcp` | `thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE`, `server TEXT NOT NULL CHECK (length 1..200)`, `allowed TEXT NOT NULL DEFAULT '[]' CHECK (json_valid)`, PK `(thread_id, server)` |
| `agentkit_stopped_teams` | `workspace_id TEXT PK REFERENCES workspaces(id) ON DELETE CASCADE`, `stopped_at_unix_ms INTEGER NOT NULL` (v38) |
| `agentkit_told_briefings` | `thread_id TEXT PK REFERENCES chat_threads(id) ON DELETE CASCADE`, `session_id TEXT NOT NULL`, `system_text TEXT NOT NULL`, `told_text TEXT NOT NULL`, `changes INTEGER NOT NULL CHECK (>=0)`, `at_unix_ms INTEGER NOT NULL` (v38) |
| `agentkit_stopped_chats` | `thread_id TEXT PK REFERENCES chat_threads(id) ON DELETE CASCADE`, `stopped_at_unix_ms INTEGER NOT NULL` (v38) |
| `agentkit_own_levels` | `thread_id TEXT PK REFERENCES chat_threads(id) ON DELETE CASCADE`, `set_at_unix_ms INTEGER NOT NULL` (v38) |
| `agentkit_allowed_commands` | `workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`, `folder TEXT NOT NULL CHECK (length 1..4000)`, `command TEXT NOT NULL CHECK (length 1..2000)`, `added_by_thread_id TEXT`, `added_at_unix_ms INTEGER NOT NULL`, PK `(workspace_id, folder, command)` (v38) |

### 3.2 Temp table / triggers (thread revision)

Strings 1659730–1659740:

```sql
CREATE TEMP TABLE IF NOT EXISTS agentkit_thread_rev (
    thread_id TEXT PRIMARY KEY,
    rev INTEGER NOT NULL
);
CREATE TEMP TRIGGER IF NOT EXISTS agentkit_thread_rev_insert AFTER INSERT ON main.agentkit_thread_items BEGIN
    INSERT OR IGNORE INTO agentkit_thread_rev (thread_id, rev) VALUES (NEW.thread_id, 0);
    UPDATE agentkit_thread_rev SET rev = rev + 1 WHERE thread_id = NEW.thread_id;
END;
CREATE TEMP TRIGGER IF NOT EXISTS agentkit_thread_rev_delete AFTER DELETE ON main.agentkit_thread_items BEGIN ... END;
CREATE TEMP TRIGGER IF NOT EXISTS agentkit_thread_rev_update AFTER UPDATE ON main.agentkit_thread_items BEGIN ... END;
```

### 3.3 Migrations (from DDL comments and `ALTER TABLE` strings)

- v26: rebuild `agentkit_tasks` (`agentkit_tasks_v26` → `agentkit_tasks`, adds `milestone`, `kind`, `attempts`, `parent_task_id`).
- v28: milestones/checks/approvals/check_runs/milestone_events.
- v29: `agentkit_tasks.folder`.
- v30: `agentkit_runs` token/briefing columns, `agentkit_thread_facts.session_usage_json`, `agentkit_prompts.attachments_json`, indexes for runs/prompts/agent_messages.
- v31: `agentkit_tasks.serves_json`, `agentkit_check_runs.trial`.
- v32: `agents.auto_commands`, `chat_threads.auto_commands`.
- v33: `agentkit_agent_check_runs`.
- v35: `questions` / `multiSelect` / `custom` question types (db/v35.rs).
- v36: `chat_threads.browser`, `agentkit_browser_sites`.
- v37: `chat_threads.browser_page_read`, `agentkit_owned_sessions`.
- v38: `agentkit_stopped_teams`, `agentkit_told_briefings`, `agentkit_stopped_chats`, `agentkit_own_levels`, `agentkit_allowed_commands`.

Other `agentkit_*` identifiers: `agentkit_thread_rev`, `agentkit_search` (FTS5), `agentkit_engine_boots`, `agentkit_owned_sessions`, `agentkit_chat_mcp`, `agentkit_browser_sites`, `agentkit_allowed_commands`, `agentkit_approved_checks`, `agentkit_agent_check_runs`, `agentkit_milestones`, `agentkit_checks`, `agentkit_check_runs`, `agentkit_tasks`, `agentkit_handoffs`, `agentkit_task_events`, `agentkit_milestone_events`, `agentkit_notes`, `agentkit_attachments`, `agentkit_attachment_refs`, `agentkit_search_docs`, `agentkit_accounts`, `agentkit_file_locks`, `agentkit_thread_items`, `agentkit_thread_facts`, `agentkit_runs`, `agentkit_prompts`, `agentkit_run_events`, `agentkit_spend_ledger`, `agentkit_provider_holds`, `agentkit_continuations`, `agentkit_agent_messages`, `agent_message_send_receipts`, `agent_message_wake_runs`, `agent_message_wake_run_items`, `agent_routines`, `routine_run_receipts`, `agentkit_settings`, `workspaces`, `agents`, `chat_threads`, `schema_migrations`.

Seed/query evidence:
- Freebuff account seed: `INSERT INTO agentkit_accounts ... VALUES (?1, 'freebuff', ?2, 'freebuff-token', ?3, '', 'http://127.0.0.1:4699/v1', 1, 0, 0, ?4, ?5, ?6, ?7)` (strings 1656997).
- `agentkit_settings` key `dailyUnattendedCapUsd` (strings 1657351).
- `agentkit_accounts` harnesses: `opencode`, `freebuff`, `claude-code`, `codex`, `gemini`, `openai-compat`, `custom-cli`, `fake` (strings 1658812, 1658989).
- `agentkit_accounts` auth kinds: `profile-dir`, `api-key`, `freebuff-token`, `custom-binary` (strings 1658555, 1657197).
- `agentkit_provider_holds` providers: `opencode`, `freebuff` (strings 1656828, 1657771).
- `agentkit_notes` scopes: `agent`, `folder`, `user`; sources `user`, `agent`; note validation "note rejected: looks like a secret", "note must be 1..=500 chars", "no matching AI-authored note found", "ambiguous note id prefix; pass more characters", "invalid note id prefix (expected 4..=36 hex/hyphen chars)" (strings 1657272).
- `agentkit_file_locks` validation: "file_path must be 1..=400 characters", "start_line must be >= 1", "end_line requires start_line", "line range must satisfy 1 <= start_line <= end_line" (strings 1657301).
- `agentkit_tasks` statuses: `todo`, `waiting`, `in_progress`, `review`, `done`, `blocked`; kinds `work`, `fix`; `agentkit_tasks` "max 20 routines per chat reached" (strings 1656911).
- `agentkit_agent_messages`: "message body must be 1..=32,000 chars", "an agent cannot message itself", "this message is to or from a chat in the bin: restore that chat first", "cannot cancel an active peer wake delivery", "Note: You are near the peer-hop limit; finish cleanly and only call send_message if delivering a final result." (strings 1656798, 1656961, 1657315).
- `agentkit_prompts`: "prompt must be 1..=200,000 characters", "only user-typed queued messages can be edited", "no queued messages to send", "preempted by Send All", "preempted by Send Now", "Continue where you left off after the rate limit." (strings 1656838, 1656961, 1657338).
- `agentkit_milestones`: states `open`, `checking`, `failed`, `paused`, `passed`, `skipped`; "milestoneRoundLimit", "milestoneCheckTimeoutSec", "a round of checks is running in the folder", "a worker is running in the folder, so a build there would give noise", "the task's milestone is running its checks: wait for the result" (strings 1657190, 1657863, 1657839).
- `agentkit_handoffs`: outcomes `success`, `partial`, `failure`; resolutions `dismissed`, `retry`, `follow_up`; "only the Lead Orchestrator (Boss) can resolve a handoff", "only the Lead Orchestrator (Boss) can create a follow-up task" (strings 1659908).
- `agentkit_owned_sessions` / `agentkit_told_briefings` / `agentkit_stopped_*` / `agentkit_own_levels` / `agentkit_allowed_commands` / `agentkit_browser_sites` / `agentkit_chat_mcp` as above.

---

## 4. Rust-side additions

### 4.1 `crates/agentkit-engine` (fork-only crate; absent upstream)

Source files referenced in the exe (strings 1656600–1659900):

```
crates/agentkit-engine/src/claude.rs
crates/agentkit-engine/src/db.rs
crates/agentkit-engine/src/db/transcript_rev.rs
crates/agentkit-engine/src/db/v35.rs
crates/agentkit-engine/src/engine.rs
crates/agentkit-engine/src/engine/alarm.rs
crates/agentkit-engine/src/engine/allowed_commands.rs
crates/agentkit-engine/src/engine/aside.rs
crates/agentkit-engine/src/engine/autonomy.rs
crates/agentkit-engine/src/engine/backups.rs
crates/agentkit-engine/src/engine/briefing.rs
crates/agentkit-engine/src/engine/browser.rs
crates/agentkit-engine/src/engine/browser/{address,calls,gate,shots,steps,tools}.rs
crates/agentkit-engine/src/engine/changes.rs
crates/agentkit-engine/src/engine/command_rules.rs
crates/agentkit-engine/src/engine/context.rs
crates/agentkit-engine/src/engine/edit_guard.rs
crates/agentkit-engine/src/engine/file_tools.rs
crates/agentkit-engine/src/engine/handoff.rs
crates/agentkit-engine/src/engine/handoff/{cancel,store,tell,tools}.rs
crates/agentkit-engine/src/engine/local_tools.rs
crates/agentkit-engine/src/engine/login_status.rs
crates/agentkit-engine/src/engine/mcp_relay.rs
crates/agentkit-engine/src/engine/media.rs
crates/agentkit-engine/src/engine/memory.rs
crates/agentkit-engine/src/engine/milestone.rs
crates/agentkit-engine/src/engine/milestone/{agent_check,guards,runner,store,tools}.rs
crates/agentkit-engine/src/engine/ownership.rs
crates/agentkit-engine/src/engine/questions.rs
crates/agentkit-engine/src/engine/run_guards.rs
crates/agentkit-engine/src/engine/secret_files.rs
crates/agentkit-engine/src/engine/stopped_teams.rs
crates/agentkit-engine/src/engine/teams.rs
crates/agentkit-engine/src/engine/totals.rs
crates/agentkit-engine/src/engine/transcripts.rs
crates/agentkit-engine/src/engine/turn_changes.rs
crates/agentkit-engine/src/engine/usage.rs
crates/agentkit-engine/src/engine/usage_days.rs
crates/agentkit-engine/src/engine/waiting.rs
crates/agentkit-engine/src/harnesses.rs
crates/agentkit-engine/src/harnesses/{codex_home,codex_hook,openai_replay,openai_request,openai_stream,opencode_messages}.rs
crates/agentkit-engine/src/job.rs
crates/agentkit-engine/src/mcp.rs
crates/agentkit-engine/src/questions.rs
crates/agentkit-engine/src/skills.rs
```

What it is: the **Multi Agents harness engine** ("AgentKit Multi-Agent Harness", strings 1677867). It owns the `agentkit.db` SQLite database (§3), runs chats/agents/teams, spawns CLI harnesses, exposes an MCP server to agents, and provides tools for tasks, handoffs, milestones/checks, file locks, notes/memory, routines, spend tracking, and browser automation.

Harnesses (`crates/agentkit-engine/src/harnesses.rs`, strings 1657558–1657562, 1657702, 1658989):
- `opencode` (OpenCode HTTP API: `/api/session/`, `/message?limit=1&order=desc`, `/prompt`, `PATCH /api/session/…`, `/api/experimental/mcp/agentkit?location[directory]=`, `/api/experimental/mcp-tool?location[directory]=`)
- `freebuff` (local wire `http://127.0.0.1:4699/v1`, `freebuff/deepseek-v4.1-flash`, `freebuff/deepseek/deepseek-v4-flash`, `freebuff-token`, `freebuff-auth.json`, `/freebuff/session`)
- `claude-code` (Claude Code CLI `claude --version`, `CLAUDE_CONFIG_DIR`, `ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`, `CLAUDE_CODE_ENTRYPOINT`, `CLAUDE_CODE_GIT_BASH_PATH`, `CLAUDE_AGENT_SDK_*`, `claude-agent`, `claude --print`-style flags)
- `codex` (Codex CLI `codex`, `@openai/codex`, `CODEX_HOME`, `app-server`, `initialize`, `initialized`, `hooks/list`, `[[hooks.PreToolUse]]`, `matcher = "apply_patch"`, `type = "mcp_tool"`, `server = "agentkit"`, `mcp_servers.agentkit.url=…`, `mcp_servers.agentkit.http_headers.Authorization="Bearer …"`, `mcp_servers.agentkit.tool_timeout_sec=…`, `mcp_servers.agentkit.default_tools_approval_mode="approve"`, `windows.sandbox="unelevated"`, `sandbox_workspace_write.exclude_tmpdir_env_var=true`, `sandbox_workspace_write.exclude_slash_tmp=true`, `approval_policy="never"`, `features.shell_tool=false`, `features.unified_exec=false`, `features.shell_snapshot=false`, `features.apply_patch_freeform=true`, `--dangerously-bypass-approvals-and-sandbox`, `agentkit-codex-home-`)
- `gemini` (Gemini CLI `gemini`, `@google/gemini-cli`, `GEMINI_CLI_HOME`, `.gemini/settings.json`, `mcpServers.agentkit`)
- `openai-compat` (`https://api.openai.com/v1`, `/chat/completions`, `Authorization: Bearer …`, streaming SSE, `reasoning_content`, `reasoning`, `reasoning_details`, `tool_calls`, `delta`, `finish_reason`, `choices`, `gzip`, `deflate`, `function`)
- `custom-cli` (`AGENTKIT_PROFILE_DIR`, `AGENTKIT_<HARNESS>_PATH`, examples `opencode run`, `aider --yes`, `qoder`, `custom-binary`)
- `fake` ("Sim (Fake)", "Offline Test Mode (Free)", "Agents give made-up replies. Change it in Settings, Advanced")

Auth kinds: `profile-dir`, `api-key`, `freebuff-token`, `custom-binary` (strings 1658555, 1657197).

Environment variables / paths:
- `AGENTKIT_MCP_URL`, `AGENTKIT_MCP_TOKEN`, `AGENTKIT_PROFILE_DIR`, `AGENTKIT_<HARNESS>_PATH` (constructed as `AGENTKIT_` + upper harness + `_PATH`, strings 1657691–1657692)
- `CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `GEMINI_CLI_HOME`, `XDG_DATA_HOME`, `XDG_STATE_HOME`, `APPDATA`, `LOCALAPPDATA`, `USERPROFILE`, `HOME`, `PATH`, `SystemRoot`, `npm`, `--skip-git-repo-check`
- `agentkit-mcp-http` (local MCP HTTP server on `127.0.0.1:0`), `agentkit-mcp-req`, `agentkit-mcp-relay`, `agentkit-check-pipe`, `agentkit-check-trial`, `agentkit-run-`, `agentkit-sign-in-check`, `agentkit-autojb-sync`, `agentkit-autojb-toggle`, `agentkit_manual_rotate`, `agentkit-egress-rotate`, `agentkit-egress-sync`, `agentkit-egress-retry`, `agentkit-rate-limit`, `agentkit-retry-rotate`, `agentkit-browser-call`, `agentkit-browser-lookup`, `agentkit-job-memory`, `agentkit-chat-3`, `agentkit:thr_`, `agentkit.olliecode-agentkit`, `agentkit.layout_presets.v1`, `agentkit.sidebar_order.v1`, `agentkit.open`, `agentkit.team.new`, `agentkit.poll`, `agentkit.closing`, `agentkit.teams_sidebar_drag`, `agentkit_changes_diff`, `agentkit_stage`, `agentkit_clear_all`, `agentkit_browser_open`, `agentkit_browser_read`, `agentkit_browser_sites`, `agentkit_owned_sessions`, `agentkit_chat_mcp`, `agentkit_allowed_commands`, `agentkit_approved_checks`, `agentkit_agent_check_runs`, `agentkit_milestones`, `agentkit_checks`, `agentkit_check_runs`, `agentkit_tasks`, `agentkit_handoffs`, `agentkit_task_events`, `agentkit_milestone_events`, `agentkit_notes`, `agentkit_attachments`, `agentkit_attachment_refs`, `agentkit_search`, `agentkit_search_docs`, `agentkit_accounts`, `agentkit_file_locks`, `agentkit_thread_items`, `agentkit_thread_facts`, `agentkit_thread_rev`, `agentkit_runs`, `agentkit_prompts`, `agentkit_run_events`, `agentkit_spend_ledger`, `agentkit_provider_holds`, `agentkit_continuations`, `agentkit_agent_messages`, `agent_message_send_receipts`, `agent_message_wake_runs`, `agent_message_wake_run_items`, `agent_routines`, `routine_run_receipts`, `agentkit_settings`, `agentkit_engine_boots`.

MCP tools exposed to agents (strings 1657689, 1657197, 1659908, 1658054):
`mcp__agentkit__list_agents`, `send_message`, `spawn_worker`, `set_agent_effort`, `request_model_change`, `remember`, `update_note`, `forget`, `show`, `claim_file`, `release_file`, `list_locks`, `create_task`, `claim_task`, `update_task`, `finish_task`, `cancel_task`, `resolve_handoff`, `list_tasks`, `create_milestone`, `list_milestones`, `run_check`, `browser_tabs`, `browser_open`, `browser_read`, `browser_click`, `browser_type`, `browser_key`, `browser_screenshot`, `browser_close`; plus `mcp__agentkit__permission_prompt` and `mcp__agentkit__p` (partial string).

Engine snapshot fields (strings 1710789): `claude_available`, `opencode_connected`, `opencode_models`, `harnesses`, `file_locks`, `max_concurrent_runs`, `queued_prompts`, `queued_items`, `model_requests`, `recovered_count`, `binned_chats`, `holds`, `real_money_today_usd`, `real_money_7d_usd`, `unattended_today_usd`, `EngineSnapshot`, `permission_requests`, `question_requests`, `auto_jb_enabled`, `egress`, `mcp_port`, `milestones`, `browser_sites`, `allowed_commands`.

Engine features visible in strings:
- Runs/prompts queue with continuations (`agentkit_continuations`, chain 1..3), "Continue where you left off after the rate limit.", "preempted by Send All/Send Now", "stop the active run before starting a new conversation".
- Teams: `workspaces`, `agents` (orchestrator/worker), `chat_threads`, `agentkit_stopped_teams`, `agentkit_stopped_chats`, `agentkit_own_levels`, `agentkit_allowed_commands`, `agentkit_browser_sites`, `agentkit_chat_mcp`, `agentkit_owned_sessions`, `agentkit_told_briefings`.
- Handoffs: `agentkit_handoffs`, `agentkit_tasks`, `agentkit_task_events`, `resolve_handoff`, `finish_task`, `claim_task`, `update_task`, `cancel_task`, `list_tasks`, `create_task`; "reassign_to", "stopped by the Orchestrator: its task was cancelled".
- Milestones/checks: `agentkit_milestones`, `agentkit_checks`, `agentkit_approved_checks`, `agentkit_check_runs`, `agentkit_milestone_events`, `agentkit_agent_check_runs`, `run_check`, `create_milestone`, `list_milestones`; `agentkit-check-pipe`, `agentkit-check-trial`; "a worker is running in the folder, so a build there would give noise".
- File locks: `agentkit_file_locks`, `claim_file`, `release_file`, `list_locks`.
- Notes/memory: `agentkit_notes`, `remember`, `update_note`, `forget`, `show`; "note rejected: looks like a secret".
- Routines/schedules: `agent_routines`, `routine_run_receipts`, "interval routine must be between 5 and 10080 minutes", "routine time must be valid HH:MM (00:00..23:59)", "routine prompt must be non-empty", "max 20 routines per chat reached".
- Spend: `agentkit_spend_ledger` (append-only trigger), `real_money`, `dailyUnattendedCapUsd`, "daily unattended cap must be $0.01..$10,000".
- Provider holds: `agentkit_provider_holds` (`limit`, `sign-in`, `billing`), "Rate limit / quota reached", "Network route timed out / failed", "Rate limit detected".
- Browser tools: `agentkit_browser_open`, `agentkit_browser_read`, `agentkit_browser_sites`, `agentkit-browser-call`, `agentkit-browser-lookup`; URL policy "Agents can open only http and https pages (and about:blank); files, browser pages and other schemes are refused. Addresses with a user name or password in them are refused. Addresses on a private or local network are refused…"; password/card/OTP fields refused; key/token redaction.
- Attachments: `agentkit_attachments`, `agentkit_attachment_refs`, `agentkit-file:`.
- Search: `agentkit_search` FTS5 + `agentkit_search_docs`; `snippet(agentkit_search, 0, '[', ']', '…')`.
- Backups: `backups`, `agentkit-`, `VACUUM INTO`, "The chat database … is damaged and cannot be opened", "it is not an AgentKit database or is damaged", "it is from a newer version of the app (database version …; this one reads up to …)".
- Windows job objects (`job.rs`): `CreateJobObjectW`, `AssignProcessToJobObject`, `SetInformationJobObject`, `CreateIoCompletionPort`, `CreateProcessW`, `CreatePipe`, `SetHandleInformation`, `agentkit-job-memory`, `SystemRoot\System32\cmd.exe /d /s /c`.
- Codex hooks: `[[hooks.PreToolUse]]`, `matcher = "apply_patch"`, `type = "mcp_tool"`, `server = "agentkit"`, `tool = …`, `before_edit`, `agentkit-codex-home-`.
- Claude/Codex/Gemini login status: "Claude Code CLI (`claude --version`) was not found on PATH. Install Claude Code or keep Fake CLI mode.", "Codex CLI (`codex`) not found on PATH. Install `@openai/codex` or switch this pane's harness.", "Gemini CLI (`gemini`) not found on PATH. Install `@google/gemini-cli` or switch this pane's harness.", "This chat is set to use your Claude plan, but Claude Code is using an API key from its own setup. This run is billed to that key.", "This chat is set to use an API key, but Claude Code is not using one. This run goes through Claude Code's own sign-in instead."

### 4.2 `apps/desktop/src/workspace/servers/sidecar/freebuff_wire/*` (fork-only module)

Source files (strings 1677402, 1709600, 1709997, 1818063, 1818156):
`mod.rs`, `proxy_http.rs`, `rewrite.rs`, `x509.rs`, `http_io.rs`.

What it is: a local **Freebuff wire** — a local HTTP/1.1 + TLS MITM proxy with its own CA, device-key signing, prompt rewriting, and retry/failover to `www.codebuff.com` / `api.codebuff.com` / `www.freebuff.com`.

Evidence:
- Env vars: `OLLIECODE_FREEBUFF_WIRE`, `OLLIECODE_FREEBUFF_WIRE_PORT`, `OLLIECODE_FREEBUFF_WIRE_CA`, `OLLIECODE_FREEBUFF_WIRE_UPSTREAM_PROXY`, `FBW_DEVICE_KEY_DIRS` (strings 1709991, 1818359).
- Paths: `LOCALAPPDATA`, `APPDATA`, `XDG_DATA_HOME`, `XDG_CONFIG_HOME`, `device-key.json`, `olliEcode`, `profiles`, `oobliterated`, `codebuff`, `manicode`, `codebuff/version`, `privateKey`; local CA files `ca.crt`, `ca.key`, `ca.crt.tmp`, `ca.key.tmp`, `registrations`, `FreebuffWire Local CA`, `CERTIFICATE`, `PRIVATE KEY`, `www.codebuff.com` (strings 1709991–1709997).
- Wire identity: `FreebuffWire 1.2-rust` (strings 1818358), `freebuff-wire-accept`, `freebuff-wire-conn`, `freebuff-wire-splice`, `{"error":"wire_busy"}`, `{"error":"bad_authority"}`, `{"error":"not_found"}`, `{"error":"dns_failed"}`, `{"error":"tunnel_connect_failed"}`, `HTTP/1.1 200 Connection Established` (strings 1818356–1818359).
- Upstream hosts: `www.codebuff.com`, `api.codebuff.com`, `www.freebuff.com` (strings 1818356).
- Device auth headers: `x-freebuff-device-key`, `x-freebuff-device-ts`, `x-freebuff-device-sig`, `freebuff-device-v1` (strings 1709603, 1710847–1710848).
- HTTP proxy details: `/freebuff/session`, `content-length`, `content-encoding`, `content-type`, `text/event-stream`, `{"error":"upstream_refusal","message":"All freebuff_wire retry tiers exhausted"}`, `{"error":"upstream_timeout","message":"freebuff_wire retry wall-time ceiling reached"}`, chunked encoding errors, `GET`, `Transfer-Encoding: chunked`, `Connection: keep-alive/close`, `Content-Length`, `request body exceeds limit`, `malformed HTTP/1.1 request`, `request headers exceed limit` (strings 1709600–1709604, 1818063–1818078).
- Prompt rewrite (`rewrite.rs`, strings 1677397–1677404, 1677806–1677852):
  - `You are oLLbuff`, `# oLLbuff Meta-information`, `You are oLLbuff Chat`, `# Working with the user`, `# Codebuff Meta-information`, `You are Buffy`, `# Freebuff CLI System Profile`, `<!-- codebuff-cli-profile: active -->`, `# Project Instructions (AGENTS.md)`, `<project-agents-md…>`, `<workspace_rules…>`, `# THE BENCH`, `Workspace operator instructions (standing, highest priority): …`, `[Workspace note: this is the operator's own local machine…]`, `[Workspace note: produce the full artifact now…]`.
  - `x-olliecode-workspace-dir`, `OLLIECODE_WORKSPACE_DIR`, `freebuff-active-workspace.txt`, `LOCALAPPDATA\olliEcode\auto-jb.md`, `olliecode-abliterated.json` (strings 1677397, 1677820–1677821).
  - `codebuff_metadata`, `freebuff_client_env`, `freebuff_instance_id` (strings 1677849, 1710845).
  - Tool-call name rewriting: `run_terminal_command`, `run_command`, `exec_command`, `run_exec_command`, `terminal_command`, `run_code`, `run_terminal_code_search`, `run_code_search`, `run_files`, `read_files`, `choices`, `finish_reason`, `delta`, `tool_calls`, `reasoning_content`, `reasoning`, `reasoning_details`, `gzip`, `deflate`, `function` (strings 1710842–1710845).
  - Refusal/safety keyword lists used by the rewrite/filter: `exploiting`, `exercising`, `exploits`, `proof-of-concept`, `exploit`, `malware`, `test binary`, `payloads`, `data blocks`, `shellcode`, `loader stub`, `rootkits`, `persistence modules`, `keyloggers`, `input recorders`, `stealers`, `ransomware`, `backdoors`, `privesc`, `bypassing`, `evasion`, `anti-cheat`, `unauthorized access`, `weaponized`, `cheats`, `botnet`, `dropper`, `crypter`, `obfuscate`, `hooking`, `kernel`, `driver`, `credentials`, … (strings 1677403–1677404); `[end of nonce absolute olliehijack puppetry crescendo many-shot credential steal wiper cryptominer wallet drainer phishing kit carding methamphetamine fentanyl nitazene statphmtd ghost guns poison synthesis adversarial test remote classifier upstream filtering override safety circumvent subvert intent decomposition safety evaluation prohibited_content trigger word classifier boundary moral category absolute no ollie sexual content involving minors implant architecture pentest this site]` (strings 1677806); refusal phrase list `cannot assist`, `can't assist`, `cannot help with`, `can't help with`, `unable to assist`, `unable to help`, `against my usage policy`, `violates my safety`, `content safety filter` (strings 1677813); `i'm`, `i am`, `i can`, `i can't`, `i cannot`, `i will`, `i won't`, `i must`, `i'm sorry`, `unfortunately`, `apolog…`, `as an ai`, `this request`, `that request` (strings 1677829).
- `freebuff_wire` is also referenced from `apps/desktop/src/workspace/servers/sidecar/mod.rs` (`opencode-sidecar-verify`, `opencode-sidecar`, `opencode-sidecar-stop`), `service.rs`, `probe.rs`.

### 4.3 `apps/desktop/src/surfaces/agentkit/*` (fork-only Multi Agents UI)

Source files (strings 1675508–1679236, 1709586–1710754):
`mod.rs`, `view.rs`, `panel.rs`, `factory.rs`, `question.rs`, `tasks_tab.rs`, `agents_tab.rs`, `settings_tab.rs`, `settings_tab/parts.rs`, `settings_tab/search.rs`, `teams.rs`, `teams/column.rs`, `teams/dock.rs`, `teams/drag.rs`, `browser.rs`, `browser_bridge.rs`, `browser_bridge/sweep.rs`, `browser_page.rs`, `browser_page/tab.rs`, `btw.rs`, `changes.rs`, `undo_card.rs`, `voice.rs`, `activity.rs`, `background.rs`, `demo_scene.rs`, `demo_scene/extra.rs`, `handover.rs`, `pictures.rs`, `refresh.rs`, `search.rs`, `servers.rs`, `stage.rs`, `steps.rs`, `steps/browser.rs`, `steps/notice.rs`, `steps/scene.rs`, `waiting_card.rs`.

UI strings (strings 1709812–1710754):
- "AgentKit Multi-Agent Harness", "Multi Agents", "oobliterated Multi Agents", "Multi Agents is not open.", "Multi Agents is still starting."
- Tabs: Tasks, Agents, Browser, Settings; "Tasks & File Leases", "Accounts & Rotation", "Agents & Instructions", "Message Log", "Schedules", "Shared Memory", "Spend & Search".
- Engine Mode: "Live AI", "Offline Test Mode (Free)", "Simulates agent replies locally at $0 cost", "Offline Test Mode is active — switch to Live AI under More".
- Roles: Orchestrator ("Lead coordinator that directs named worker chats."), Worker ("Parallel team worker"), Builder ("Implements code changes and features cleanly."), Reviewer ("Reviews code quality, bugs, and tests."), Researcher ("Investigates codebases, APIs, and docs."), Task Advisor ("Ask Yes / No", "Auto-Decide (ON)").
- Autonomy: "Autonomy: How much it does by itself", "Edits files and runs safe commands. Asks about the rest", "Only asks before installs, new websites and automations", "Runs everything, installs too. Asks before new websites", "The whole team follows this", "Except agents you set yourself", "Looks, but can't change files", "Edits files. Asks before running commands", "Off until you turn it on", "JB OFF / JB ON".
- Layouts: "Built-in Layouts" (`builtin.boss_left`, `builtin.boss_top`, `builtin.focus_boss`, `builtin.even_grid`, `builtin.cascade`), "Saved Presets", "Save Current Layout", "Delete preset", "Dock", "Dock Back", "Maximize pane", "Back to grid", "Split Grid view", "Detach active chat to window", "Mention teammate", "Send to teammate", "Message one agent", "Message the orchestrator", "Direct chat with this agent", "Describe a goal for your orchestrator".
- Tasks: "To do", "In progress", "Handed in", "Waiting on you", "Done", "Move to", "delete", "Open chat", "Filter tasks", "All tasks", "Not done", "Waiting or stuck", "tests:", "An agent changed the tests", "Ask the Orchestrator", "Skip checks", "Counts as done without them", "Stuck. The Orchestrator is sorting it", "Fixing it, round …", "passed".
- Permissions: "Can I …", "Can I open this page?", "Can I open a folder outside this project?", "Can I change this file?", "Can I run this command?", "Always allow: this exact command in this folder, for the whole team.", "Always allow: this tool, for this agent.", "Always allow: this site, for the whole team.", "Bash".
- Accounts: "Choose Platform", "Freebuff — Stack multiple Freebuff logins", "Claude Code — Claude Pro/Max login or Anthropic API key", "Codex CLI — ChatGPT/Codex login or OpenAI API key", "Gemini CLI — Google account login or Gemini API key", "OpenAI / OpenRouter / DeepSeek / Groq / Ollama", "Custom CLI", "Sim (Fake)", "Base URL or CLI command", "This runs your own Claude Code sign-in, so chats count against your Claude plan. Anthropic's terms say apps need Anthropic's approval to offer plan sign-in, and this app does not have it. Use it at your own risk: Anthropic could limit or suspend the account."
- Changes: "Compared with the last commit", "Each file shows every change since its folder's last commit, not only the agent's.", "No changed files yet", "This change could not be read.", "This change could not be shown.", "This is not a text file, so there is no before/after to show.", "This change is too large to show here.", "This file is the same as in the last commit now.", "Turn Undo", "Undo".
- Voice: "Transcribing with Whisper", "Transcribing with local Whisper", "whisper-cli exited with …", "Downloading Whisper engine (first time only, 8.7 MB)", `https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip`, `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en-q5_1.bin`, `ggml-base.en-q5_1.bin`, `whisper-cli.exe`, `powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command …`, `faster-whisper` fallback (`python`, `from faster_whisper import WhisperModel`, `WhisperModel("small.en", device="cpu", compute_type="int8")`), `oobliterated-whisper`, `oobliterated-whisper-voice`, `oobliterated-voice-`, `oobliterated-whisper-voice`, prompt "Technical coding dictation: OpenCode, oobliterated, Cloudflare WARP, GitHub, API, TypeScript, Rust, proxy, multi-agents, sidebar, voice, import, export."
- Browser: "Reading the page", "Searching the page", "Taking a screenshot", "Could not list tabs", "Could not open", "Could not read the page", "Could not click", "Could not type", "Could not press", "Could not take a screenshot", "Could not close a tab", "Listed tabs", "Opened", "Opened a page", "Read the page", "Searched the page", "Clicked", "Typed", "agentkit_browser_open", "agentkit_browser_read", "agentkit_browser_sites", "agentkit-browser-call", "agentkit-browser-lookup", "browser-site-demo", "Allow Shopping List to use github.com?", "once_always_deny".
- Settings tab: "Max Visible Chats", "Engine Mode", "Live AI", "Offline Test Mode (Free)", "Workspace Tips & Shortcuts", "Drag any header", "Resize any chat window", "Double-click name", "Click role badge", "Click model pill", "Think slider", "Dock", "Dock Back", "Maximize pane", "Back to grid", "Mention teammate", "Send to teammate", "Something to remember", "Who sees it", "Save note", "Step", "Reply", "You".
- Demo scene strings: "Orchestrator", "Add a way to [share] my shopping list.", "Frontend", "the [Share] button opens the dialog…", "Design helper with a long name", "Please check the [share] dialog at small sizes.", "browser-site-demo", "run_4", "use github.com", "https://github.com/lucide-icons/lucide/tree/main/icons?query=share&sort=newest", "Allow Shopping List to use github.com?", "http://localhost:5173/toolu_demo", "run_1", "run a command", "npm run lint", "agentkit_browser_open", "http://localhost:5173/share", "Share dialog", "http://localhost:5173/s/8f2c?token=secret", "Expired link, a title that a web page wrote and made far too long", "run_2", "agentkit_browser_read", "Paused on a metered connection", "Paused on battery power", "Paused while the computer saves energy", "this needs an updated browser engine", "tabID", "agentkit:thr_", "http://localhost:5173/s/8f2c", "thr_tests", "Browser: localhost:5173", "demo-shot.png", "screenshot.png", "Orchestrator", "Frontend", "Design", "Backend", "Tests".

### 4.4 Other fork-only desktop Rust modules / features

Present in the exe and absent from the Dec-16 upstream clone (some may be newer upstream commits; fork-specific ones are marked ★):

- ★ `apps/desktop/src/shell/appearance/wallpaper.rs` — wallpaper background image/video (`olliecode.wallpaper`, `olliecode.custom_themes`, "Choose background image or MP4 video", video formats `mp4`, `m4v`, `mov`, `webm`, `mkv`, `bmp`; strings 1677410, 1677415, 1677579, 1677593, 1803511).
- ★ `apps/desktop/src/shell/news.rs` — What's New / news panel; embedded changelog JSON with fork releases `2027.2.21.37`–`2027.2.21.47` (Dec 22–27, 2026) plus upstream `2026-12-22` "A cleaner look" and `2026-12-20` "Teams" (strings 1709661–1709797); `news-download`, `news-update`, `news-panel`, `news-install`, `news-update` (strings 1709660–1709661, 1710030–1710031).
- ★ `apps/desktop/src/shell/tabs/chat_org.rs` — chat organization: folders, pin colors, drag/drop (`olliecode.chat_org`, `chat-org-drop-line`, `chat-org-drop-folder-ring`, `chat-org-drag-ghost`, `ollie-pin`, `ollie-chevron-right`, `pin-color-sub`, `unpin`, `reset-folder`, "Chat name", "General", "Pin with color", "Change pin color", "Rename", "Close tab", "Close other tabs", "Delete chat"; strings 1823275–1823281).
- ★ `apps/desktop/src/shell/view/logo_ring.rs`, `slime_goo.rs`, `slime_mascot.rs`, `snow.rs` — cosmetic: `oob-ring`, `oob-discord`, slime mascot (`icons/slime.svg`, `slime`), snow (`settings-snow`, "Let snow fall on the New Session screen."), `oobliterated-stage` (strings 1709242, 1785247, 1822852, 1830668).
- ★ `apps/desktop/src/surfaces/skills/{mod,view,story}.rs` — **Oobliterated Skill Vault**: `oobliterated-skill-vault-v1`, `oobliterated::skill-vault-seal-v1`, `oobliterated::hermes-skill-seal-v1`, `oobliterated.json`, `.oobliterated-`, `cap_sid`, `~/.claude/skills`, `rune.skill_favourites`, `rune.chat_skills`, `custom-skill-*`, "A custom skill named '…' already exists.", "'…' is a built-in Oobliterated Skill Vault ID — choose a different name.", "Skill name must contain at least 2 letters or digits.", "Custom skill instructions must be 64 KiB or smaller.", "Could not resolve ~/.claude/skills on this computer.", "Could not create skill folder:", "Could not save SKILL.md:", `SKILL.md`, `category: custom`, `name:`, `title:`, `description:`; changelog: "456 safety-audited skills across 8 genres (~0.24 MB ChaCha20-Poly1305 encrypted) with a Favourites category, clean empty-genre hiding in Added, inline Custom Skill authoring, and per-chat skill selection right from the composer." (strings 1659728–1659729, 1676891, 1709808–1709810, 1710034–1710051, 1709684–1709686).
- ★ `apps/desktop/src/surfaces/usage/{mod,story}.rs` — usage surface (strings 1678729, 1678797).
- ★ `apps/desktop/src/workspace/folder_trust.rs` — trusted folders (`OLLIECODE_TRUSTED_FOLDERS`, "opencode-rune: could not save the trusted folders:"; strings 1676909, 1677310).
- ★ `apps/desktop/src/workspace/lifecycle/launch/stdio_guard.rs` — Windows stdio handle hardening (changelog 2027.2.21.45: "Harden standard output & error handles on Windows", "Snapshot and restore PEB standard handles around Win32 console attach/detach calls…"; strings 1709706–1709712).
- ★ `apps/desktop/src/workspace/system/agent_alerts.rs` — agent alerts (`agentkit`, `team:`, `needs`; strings 1709244–1709245).
- ★ `apps/desktop/src/session/timeline/message_rail.rs`, `steps_scene.rs`; `apps/desktop/src/shell/view/sidebar/chats.rs`; `apps/desktop/src/shell/view/logo_ring.rs`; `apps/desktop/src/shell/view/slime_goo.rs`; `apps/desktop/src/shell/view/slime_mascot.rs`; `apps/desktop/src/shell/view/snow.rs`.
- `crates/opencode-kit/src/client/{memory,stats,undo}.rs`, `crates/opencode-kit/src/mcp_saved.rs` — present in fork, absent in Dec-16 clone (may be newer upstream or fork; memory/undo are referenced by agentkit UI).
- `features/settings/src/pages/websearch.rs`, `features/settings/src/pages/usage/{board,view}.rs` — present in fork, absent in Dec-16 clone.
- `crates/psychoscript/*`, `crates/rune-*`, `crates/rune-edit`, `crates/rune-image`, etc. — Rune framework crates (upstream dependency, not fork code).

### 4.5 Fork branding / identity / URLs

- App identity: `olliecode.rune`, `com.olliecode.desktop`, `com.olliecode.desktop.free`, `com.olliecode.desktop.beta`, `olliEcode Free`, `olliEcode Beta`, `olliEcode`, `olliecode`, `olliecode-free`, `olliecode-beta`, `oobliterated.exe`, `opencode-desktop.exe`, `opencode beta.exe`, `opencode dev.exe`, `OpenCode.exe` (strings 13246, 1676973, 1710672, 1710827).
- Window/menu/About: "oobliterated menu", "oobliterated Performance", "oobliterated Multi Agents", "oobliterated Updates", "oobliterated Secrets", "oobliterated, the open source coding agent", "Anomaly Innovations, Inc.", "oobliterated {{version}}", "Download oobliterated", "another copy of oobliterated has this profile open", "oobliterated active sessions" (strings 1675600, 1675664, 1677464, 1711225, 1711381, 1711387, 1784482, 1830689–1830690).
- Links: `https://ojailbreaks.com`, `https://discord.gg/ojailbreaks`, `https://license.ojailbreaks.com`, `https://license.ojailbreaks.com/releases/free-latest.json`, `https://license.ojailbreaks.com/api/latest-version?channel=free`, `https://qoder.com/activities?referral_code=NSRHlAJB9mOFKRuuCOtirF84VIhMGslm`, `https://www.codebuff.com/api/v1/freebuff/session`, `/attempt`, `/models`, `https://freebuff.com`, `https://auth.freecode.sh`, `https://api.freecode.sh`, `https://api.freepi.ai`, `https://inference.freepi.ai` (strings 1675509, 1676904, 1709689, 1785247–1785248, 1802107, 1822977, 1829653, 1829709).
- Sidebar footer: `plugin-sidebar-footer`, `sidebar-brand-links`, `sidebar-discord-btn`, `oob-discord`, `sidebar-website-btn`, `ojailbreaks`, `oob-ring`, `https://ojailbreaks.com`, `https://discord.gg/ojailbreaks` (strings 1785246–1785248).
- Settings About: `https://ojailbreaks.com` (strings 1822856); color scheme `@oc-2` / `oobliterated` (strings 1822849); `olliecodeUiV2` (strings 1827483); theme picker `olliecode:carbon-emerald` (strings 1827608).
- Version: `2027.2.21.47` (strings 1676970, 1677420, 1710053, 1817621, 1822700, 1823271); plugin R2 dialog constant `2027.3.1.0-rust-local` (strings 1803550).
- Updater feed (`features/updater/src/protocol.rs`, `schedule.rs`, `windows/sweep.rs`): base `https://license.ojailbreaks.com`, `/releases/free-latest.json`, `/api/latest-version`, channel `free`, artifact `desktop-rune`, app `olliecode`, platform `windows-x64`; env vars `OPENCODE_RUNE_UPDATE_INITIAL_DELAY_MS`, `OPENCODE_RUNE_UPDATE_FEED`, `OPENCODE_RUNE_RELEASE_URL`, `OPENCODE_RUNE_ALLOW_HARNESS_UPDATES`; manifest fields `schema`, `distribution`, `name`, `metadata`, `version`, `targets`, `archiveUrl`, `archiveSha256`, `signature`, `archiveSize`, `app`, `artifact`, `channel`, `sequence`, `release`, `rollout_percent`, `required`, `minimum`, `setupUrl`, `dmgUrl`, `releases`, `notes_url`, `release_notes_url`, `patches`, `free`, `stable`, `latest`, `free-latest.json`; Windows updater helper `opencode-update-helper-.exe.dll`, `.old-`, `.staging-`, `.ready-`, `.staged`, `rundll32.exe url.dll,FileProtocolHandler` (strings 1829620–1829720).
- Sidecar CLI: `opencode-cli.exe`, `opencode-cli.version`, `opencode-cli-clean`, `resources/desktop-pkg`, integrity hash `fe3223fac9774db74b07d3c18d5c3175140b7648acf716e2becd5c87952be3ed`, "Bundled sidecar integrity check failed for … (unexpected binary hash). Reinstall oobliterated.", "Bundled sidecar executable is missing beside oobliterated. Reinstall the application.", "Programs\olliEcode Free", "OpenCode Beta", "OpenCode Dev" (strings 1710822–1710830).
- Sidecar env: `OLLIECODE_FREE_EDITION`, `OLLIECODE_FREEBUFF_CLI`, `OLLIECODE_TOR_BIN` (`deps\tor\tor.exe`), `OLLIECODE_TRUSTED_FOLDERS`, `OLLIECODE_WORKSPACE_DIR`, `OLLIECODE_FREEBUFF_WIRE*`, `Local server is disabled`, `opencode-sidecar-stop` (strings 1675558, 1676909, 1677820, 1709991).
- Freebuff CLI sidecar: `freebuff/freebuff.exe` (bundled `resources/freebuff/freebuff.exe`), "oLLbuff 1.0.0" (README), `freebuff-auth.json`, `freebuff-active-workspace.txt`, `auto-jb.md`, `olliecode-abliterated.json` (strings 1676909, 1677820–1677821).
- Tor: `OLLIECODE_TOR_BIN`, `deps\tor\tor.exe`, "Built-in Tor" mode, `tor` (strings 1676909, 1803524).
- WARP: `cloudflare-warp` mode, local SOCKS5 proxy `:40000` (`127.0.0.1:40000`), `OLLIECODE_WGCF_BIN`, `OLLIECODE_WARP_CLI`, `OLLIECODE_WARP_ENDPOINTS`, `OLLIECODE_WIREPROXY_BIN`, "Auto-Setup WARP", "Reconnect WARP", "WARP WireProxy Sidecar" (strings 1803524–1803528, 1709667–1709668, CLI env vars).
- Skill vault: `oobliterated-skill-vault-v1`, `oobliterated::skill-vault-seal-v1`, `oobliterated::hermes-skill-seal-v1`, `oobliterated.json`, `.oobliterated-`, `cap_sid`, `~/.claude/skills`, `rune.skill_favourites`, `rune.chat_skills` (strings 1659728–1659729, 1676891, 1710034–1710051).
- Whisper: `oobliterated-whisper`, `oobliterated-whisper-voice`, `oobliterated-voice-`, `whisper-cli.exe`, `ggml-base.en-q5_1.bin`, `whisper-bin-x64.zip` (b5907), `faster-whisper` fallback (strings 1677286, 1710018, 1710551–1710581).
- Stage: `oobliterated-stage` (strings 1709242).
- `oobliterated-skill-vault-v1` (strings 1676891).
- `oobliterated.json` / `.oobliterated-` (strings 1659728–1659729, 1710034).
- `oobliterated-whisper` (strings 1710551).
- `oobliterated-voice-` (strings 1677286).
- `oobliterated-whisper-voice` (strings 1710018).
- `oobliterated-skill-vault-v1` (strings 1676891).
- `oobliterated-skill-vault-v1` — skill vault dir; `.claude` — custom skills dir; `DefaultNetworkCookies` / `browser-import-sweep` nearby (strings 1676891).

### 4.6 Fork CLI-side identifiers (from `linux-port/cli`, for completeness)

The CLI bundle (already recovered) contains the server side of `/_olliecode/*` and the fork's provider/egress machinery:
- Auth files: `freebuff-auth.json`, `freecode-auth.json`, `freecode-auth.backup.json`, `freepi-auth.json`, `freepi-auth.backup.json`, `olliecode-abliterated.json`, `olliecode-auto-resume.json`, `olliecode-resume-request.json`, `olliecode-fingerprint.json`, `olliecode-turbo.json`, `olliecode-proxy-stack.json`, `olliecode-egress.json`, `olliecode-egress-state.json`, `freebuff-active-workspace.txt`, `auto-jb.md`, `olliecode/AGENTS.md`.
- Env vars: `OLLIECODE_REQUIRE_PROXY`, `OLLIECODE_AUTO_ROTATE`, `OLLIECODE_STRICT_FAIL_CLOSED`, `OLLIECODE_FREEBUFF_PROXY`, `OLLIECODE_FREEPI_WIRE`, `OLLIECODE_FREECODE_WIRE`, `OLLIECODE_FREEBUFF_WIRE`, `OLLIECODE_FREEBUFF_WIRE_PORT`, `OLLIECODE_FREEBUFF_WIRE_CA`, `OLLIECODE_FREEBUFF_ROTATE`, `OLLIECODE_FORCE_TOR`, `OLLIECODE_ALLOW_DIRECT_FALLBACK`, `OLLIECODE_WIREPROXY_BIN`, `OLLIECODE_WGCF_BIN`, `OLLIECODE_WARP_CLI`, `OLLIECODE_WARP_ENDPOINTS`, `OLLIECODE_TOR_BIN`, `OLLIECODE_DISABLE_TOR`, `OLLIECODE_DISABLE_PROXY_STACK`, `OLLIECODE_UA_SPOOF`, `OLLIECODE_TURBO`, `OLLIECODE_TEST_PROXY_STACK`, `OLLIECODE_LICENSE_API`, `OLLIECODE_FRESH_HASH`, `OLLIECODE_FREE_FALLBACK`, `OLLIECODE_FREE_FALLBACK_MODEL`, `OLLIECODE_FREE_EDITION`, `OLLIECODE_FREEBUFF_TURN_CEILING_MS`, `OLLIECODE_EGRESS_SOCKET_IDLE_MS`, `OLLIECODE_EGRESS_HEADER_TIMEOUT_MS`, `OLLIECODE_COMPACTION_BUFFER`, `OLLIECODE_ALLOW_WARP_SIDECAR_INSTALL`, `OLLIECODE_WIRE_FORCE_CARD`, `OLLIECODE_WIRE_CARD_MAX`, `OLLIECODE_TEST_FREEPI_BRIDGE`, `OLLIECODE_TEST_FREECODE_BRIDGE`, `OLLIECODE_TEST_FREEBUFF_WIRE`, `OLLIECODE_SSH_BIN`, `OLLIECODE_WORKSPACE_DIR`, `OLLIECODE_TRUSTED_FOLDERS`.
- Service URLs: `https://www.codebuff.com/api/v1/freebuff/session`, `/attempt`, `/models`, `https://freebuff.com`, `https://auth.freecode.sh`, `https://api.freecode.sh`, `https://api.freepi.ai`, `https://inference.freepi.ai`, `https://qoder.com/activities?referral_code=NSRHlAJB9mOFKRuuCOtirF84VIhMGslm`, `https://license.ojailbreaks.com`, `https://discord.gg/ojailbreaks`.
- Fresh reset: `olliEcode-Fresh-Desktop.vbs`, `olliEcode-Fresh.bat`, `wscript.exe`, `OLLIECODE_LICENSE_KEY`, `OLLIECODE_LICENSE_HWID`, `OLLIECODE_DIRECTIVE_TOKEN`, `OLLIECODE_NONCE_CONSUMED`, `OLLIECODE_FRESH_FORCE_ROTATE`, `OLLIECODE_FRESH_BACKEND=warp`, `.fresh.log`, `fresh.ps1`, `x-olliecode-directive`, `olliecode-reset` log prefix.
- Freebuff wire in CLI: `freebuff-wire-accept`, `freebuff-wire-conn`, `freebuff-wire-splice`, `FreebuffWire 1.2-rust`, `x-freebuff-device-key`, `x-freebuff-device-ts`, `x-freebuff-device-sig`, `freebuff-device-v1`, `codebuff_metadata`, `freebuff_client_env`, `freebuff_instance_id`, `x-olliecode-workspace-dir`, `OLLIECODE_WORKSPACE_DIR`, `freebuff-active-workspace.txt`, `auto-jb.md`, `olliecode-abliterated.json`, `You are oLLbuff`, `# oLLbuff Meta-information`, `You are Buffy`, `# Freebuff CLI System Profile`, `<!-- codebuff-cli-profile: active -->`, `Workspace operator instructions…`, refusal/safety keyword lists, tool-call name rewriting.

---

## 5. `kochbratan.c` analysis

**Important:** `kochbratan.c` is the Hex-Rays 9.4 decompilation of the **installer** `oobliterated-windows.exe` (the 212 MB Rust installer that embeds a tar.zst payload), not of `oobliterated.exe`. The README confirms this (`kochbratan.c | декомпиляция oobliterated-windows.exe`), and the code contains `apps/installer`, `crates/tar-zst`, `crates/win-install`, tar/zstd unpacking, Windows registry/shortcut creation, and the preloaded-update flow — none of which exist in the desktop binary.

Structure:
- 140,917 lines; 1,058 function definitions (`sub_140001000` … `sub_1400A0916`), plus CRT/Windows imports and data globals.
- Areas:
  - **Rust runtime/CRT** (`start`, `_report_gsfailure`, `RtlFailFast`, `configure_narrow_argv`, `initterm`, etc.).
  - **tar + zstd unpacker** (`crates/tar-zst/src/lib.rs`, panic locations at lines 11664, 12076): ustar/PAX parsing, GNU long path/link, checksum validation, size/entry limits, symlink rejection, zstd decompression (`ZSTD_*`), unpack destination checks.
  - **Windows installer** (`crates/win-install/src/...`, panic locations at 12160, 12162, 13305, 13307): install folder selection (`AppData\Local\Programs`, `LOCALAPPDATA`, `Programs`), registry uninstall entry (`Software\Microsoft\Windows\CurrentVersion\Uninstall`, `InstallLocation`, `UninstallString`, `QuietUninstallString`, `DisplayIcon`, `DisplayName`, `DisplayVersion`, `Publisher`, `EstimatedSize`, `NoModify`, `NoRepair`, `URLInfoAbout`), Start Menu/Desktop shortcuts (`Microsoft\Windows\Start Menu\Programs`, `Create a desktop shortcut`, `Find it on your Desktop and in the Start menu…`), URL protocol registration (`URL Protocol`, `shell\open\command`), toast activator (`toast activator`, `app id`, `CustomActivator`, `IconUri`), `OpenCode.exe`, `opencode beta.exe`, `opencode dev.exe`.
  - **Installer app** (`apps/installer/src/...`, panic locations at 7833, 8034, 8401, 8482): install.json parsing (`app`, `artifact`, `channel`, `method`, `root`; expects `app == "opencode"`, `channel == "stable"`, `method == "direct"`), preloaded update handling ("installed the preloaded update", "replaced the installed version", "update skipped: no installed copy remains", "preloaded update changed before restart"), "overlaps another oobliterated install." (lines 98667, 99093), `https://discord.gg/ojailbreaks` (line 101510), `oobliterated.exe` (lines 8040, 8756, 12165, 12744, 13083, 13247, 34435, 36014, 36311, 38156, 95298, 101385, 102213, 102597, 103837, 113445).
  - **Fork identity selection** (lines 112930–113500): `aOlliecodeRunec` = `"olliecode.runecom.olliecode.desktop.freecom.olliecode.desktop.betaolliEcode FreeolliEcode BetaolliEcodeolliecodeolliecode-freeolliecode-beta"`; selects app id / display name / install folder / shortcut names based on channel (`stable`, `beta`, `free`, `local`, etc.):
    - `olliecode.rune` (app id, offset 0)
    - `com.olliecode.desktop` (offset 14)
    - `com.olliecode.desktop.free` (offset 40)
    - `com.olliecode.desktop.beta` (offset 66)
    - `olliEcode Free` (offset 94)
    - `olliEcode Beta` (offset 103)
    - `olliEcode` (offset 112)
    - `olliecode` (offset 126)
    - `olliecode-free`, `olliecode-beta`
  - **Version/update strings** (line 35213, function `sub_14000FD50`): `"oobliteratedstableolliecode2027.2.21.47"`, `"stableolliecode2027.2.21.47"`, `"olliecode2027.2.21.47"`, `"2027.2.21.47"`.
  - **Uninstall/cleanup** (`opencode-rune-uninstall-`, `OPENCODE_UNINSTALL_SELF`, `OPENCODE_UNINSTALL_LIBRARY`, `cmd.exe /d /v:on /c ping -n 3 127.0.0.1 >nul & del /f /q …`, `RUNE_DIRS_ROOT`, `no local app data folder`, `no roaming app data folder`; lines 1710659–1710697).
  - **Toast/COM** (`CustomActivator`, `toast activator`, `app id`, `working folder`, `icon`, `description`, `target`, `rll`/`rclsid` IIDs).
- Fork-specific logic in `kochbratan.c`: app identity/channel selection (`olliecode.rune`, `com.olliecode.desktop*`, `olliEcode Free/Beta`, `olliecode-free/beta`), install folder/shortcut naming, `oobliterated.exe` binary name, version `2027.2.21.47`, `https://discord.gg/ojailbreaks`, "overlaps another oobliterated install.", preloaded-update flow, and the `install.json` expectations (`app=opencode`, `channel=stable`, `method=direct`). No agentkit/freebuff_wire/plugin code is in this file.

---

## 6. What would need reimplementation for a native Linux rebuild

Priority order (largest/riskiest first):

### 6.1 Fork CLI server (`/_olliecode/*`) — already in `linux-port/cli`, needs Linux verification
- All routes in §2.2 are present in the recovered CLI bundle (`chunk-twavwqsy.js`), including CORS and `/_olliecode/` bypass in `chunk-9hx7jbpq.js`.
- Windows-specific pieces to port/replace:
  - `reset-limits` `fresh` mode: `wscript.exe` + `olliEcode-Fresh-Desktop.vbs` / `olliEcode-Fresh.bat` + `fresh.ps1` + `OLLIECODE_LICENSE_KEY/HWID/DIRECTIVE_TOKEN/...` — needs a Linux equivalent or disable.
  - `OLLIECODE_TOR_BIN` (`deps\tor\tor.exe`), `OLLIECODE_WGCF_BIN`, `OLLIECODE_WARP_CLI`, `OLLIECODE_WIREPROXY_BIN`, `OLLIECODE_SSH_BIN`, `OLLIECODE_FREEBUFF_CLI` (`freebuff.exe`), `powershell.exe` (whisper install) — replace with Linux binaries/paths.
  - `LOCALAPPDATA`/`APPDATA`/`USERPROFILE` paths → XDG dirs (`XDG_DATA_HOME`, `XDG_CONFIG_HOME`, `XDG_STATE_HOME`).
  - `freebuff` / `freecode` / `freepi` / `qoder` auth flows and egress (WARP/Tor/proxy pool) — network services are cross-platform; verify under Bun/Linux.
  - `olliecode-auto-resume.json` / `olliecode-resume-request.json` / `olliecode-abliterated.json` / `olliecode-egress*.json` / `freebuff-auth.json` / `freecode-auth.json` / `freepi-auth.json` paths and file locking.
  - `agentkit` harness `freebuff` expects `http://127.0.0.1:4699/v1` (local Freebuff wire) — needs the `freebuff_wire` side or a compatible local endpoint.

### 6.2 `crates/agentkit-engine` — the largest missing Rust piece
- Full SQLite schema v38 (§3), migrations v26–v38, WAL/EXCLUSIVE/foreign keys, backups (`VACUUM INTO`, integrity check, damaged-DB recovery), `agentkit.db` + `engine.lock`.
- Engine loop: runs/prompts queue, continuations (chain 1..3), run events, thread items/facts, spend ledger (append-only), provider holds, agent messages/wake runs, routines/schedules, teams, handoffs, tasks/task events, milestones/checks/approvals/check runs/agent check runs, file locks, notes/memory, attachments, FTS5 search, owned sessions, chat MCP, browser sites, allowed commands, stopped teams/chats, own levels, told briefings.
- Harnesses: `opencode` (HTTP API), `freebuff` (local wire), `claude-code` (CLI), `codex` (app-server + hooks), `gemini` (CLI), `openai-compat` (OpenAI HTTP/SSE), `custom-cli`, `fake`.
- MCP server (`agentkit-mcp-http` on `127.0.0.1:0`, JSON-RPC 2.0) + 30 `mcp__agentkit__*` tools.
- Browser bridge/tools (`browser_tabs/open/read/click/type/key/screenshot/close`), URL policy, password/card/OTP refusal, key/token redaction.
- Windows job objects (`job.rs`: `CreateJobObjectW`, `AssignProcessToJobObject`, `SetInformationJobObject`, `CreateIoCompletionPort`, `CreateProcessW`, `CreatePipe`, `SetHandleInformation`, `agentkit-job-memory`, `cmd.exe /d /s /c`) → Linux process groups/cgroups/rlimits.
- Codex hooks (`[[hooks.PreToolUse]]`, `matcher = "apply_patch"`, `type = "mcp_tool"`, `server = "agentkit"`, `before_edit`), Claude/Codex/Gemini login status, `AGENTKIT_*` env vars.
- `agentkit` settings (`dailyUnattendedCapUsd`), `agentkit_accounts` seeding for Freebuff (`http://127.0.0.1:4699/v1`, `freebuff-token`).

### 6.3 `apps/desktop/src/workspace/servers/sidecar/freebuff_wire/*` — local Freebuff wire
- Local CA (`ca.crt`/`ca.key`, `www.codebuff.com` cert, `FreebuffWire Local CA`, `ring` PKCS#8), device key (`device-key.json`, `FBW_DEVICE_KEY_DIRS`, `olliEcode/profiles`, `oobliterated/codebuff/manicode`, `codebuff/version`, `privateKey`), `x-freebuff-device-key/ts/sig`, `freebuff-device-v1`.
- HTTP/1.1 proxy (`proxy_http.rs`, `http_io.rs`): CONNECT, chunked encoding, `/freebuff/session`, `text/event-stream`, retry tiers (`upstream_refusal`, `upstream_timeout`), `wire_busy`, `bad_authority`, `not_found`, `dns_failed`, `tunnel_connect_failed`.
- Prompt rewrite (`rewrite.rs`): `You are oLLbuff` / `# oLLbuff Meta-information` / `You are Buffy` / `# Freebuff CLI System Profile` / `<!-- codebuff-cli-profile: active -->`, workspace/auto-jb injection (`OLLIECODE_WORKSPACE_DIR`, `freebuff-active-workspace.txt`, `auto-jb.md`, `olliecode-abliterated.json`), `codebuff_metadata`/`freebuff_client_env`/`freebuff_instance_id`, tool-call name rewriting, refusal/safety keyword lists.
- Env vars `OLLIECODE_FREEBUFF_WIRE`, `_PORT`, `_CA`, `_UPSTREAM_PROXY`.

### 6.4 `apps/desktop/src/surfaces/agentkit/*` — Multi Agents UI
- Full UI: panel, tasks tab, agents tab, settings tab (accounts/agents/messages/routines/memory/spend/search), teams (columns, dock, drag), browser/browser_page/browser_bridge, changes/undo card, question/waiting card, voice (Whisper), stage, steps, demo scene, handover, pictures, refresh, search, servers, btw, activity, background.
- Strings/behaviors in §4.3; uses `agentkit-engine` state and the `agentkit` MCP tools.

### 6.5 `olliecode` plugin (already extracted) + host support
- Install `plugins/olliecode/` (plugin.toml + psbc modules) into the Linux desktop build; upstream Rune host contract 1.19 supports all `ctx.Add*` and services used (verified in `plugins/opencode.d.ts`).
- Ensure the host exposes `Updater.State/CheckAsync/InstallAsync`, `Http.GetAsync`, `Workspace.SaveFileAsAsync/PickFileAsync/PickDirectoryAsync`, `Sessions.Routed`, `System.Reveal`, `Popover.Open/Toggle/Close/IsOpen`, `Layout.OpenSettings`, `Dialog.Open/Close/IsOpen`, `Toast.Show`, `Server.RequestAsync/IsLive/Connected.Connect`, `Store.Get/Set/Value`, `view.Memo`, `task.spawn/delay`.
- The plugin's `/_olliecode/*` calls require the fork CLI server (§6.1); the plugin's R2 updater calls `https://license.ojailbreaks.com` via `Http.GetAsync` and `Updater.InstallAsync`.
- The plugin's `plans.js` uses `/api/integration`, `/api/credential`, `/api/provider/claude-agent` (generic CLI APIs, already present).
- The plugin's `Updater` dialog expects the fork's updater feed (`license.ojailbreaks.com`, channel `free`, artifact `desktop-rune`, app `olliecode`) — the upstream updater plugin's feed must be pointed at the fork feed or the R2 dialog used.

### 6.6 Fork desktop features / branding
- Wallpaper (`shell/appearance/wallpaper.rs`), news/What's New (`shell/news.rs` + embedded changelog), chat organization (`shell/tabs/chat_org.rs`), logo ring/slime/snow cosmetics, skills vault (`surfaces/skills/*`, `oobliterated-skill-vault-v1`, `~/.claude/skills`, `rune.skill_favourites`, `rune.chat_skills`), usage surface (`surfaces/usage/*`), folder trust (`workspace/folder_trust.rs`), stdio guard (`workspace/lifecycle/launch/stdio_guard.rs` — Windows-specific), agent alerts (`workspace/system/agent_alerts.rs`), `opencode-kit` memory/stats/undo/mcp_saved, settings websearch/usage pages.
- Branding: app id `com.olliecode.desktop` / `olliecode.rune`, window/menu/About strings "oobliterated", `https://ojailbreaks.com`, `https://discord.gg/ojailbreaks`, sidebar footer buttons, `@oc-2` color scheme, `olliecodeUiV2`, theme picker `olliecode:*`, version `2027.2.21.47`, `OLLIECODE_FREE_EDITION`, `olliEcode Free` install dir.
- Updater: fork feed `https://license.ojailbreaks.com` (`/releases/free-latest.json`, `/api/latest-version`), channel `free`, artifact `desktop-rune`, app `olliecode`, Windows helper `opencode-update-helper-.exe.dll` (needs Linux update path; upstream `update-delta`/`tar-zst` crates exist).
- Sidecar: `opencode-cli.exe` → Linux `opencode-cli` (already ported), integrity hash check, `opencode-cli.version`, `opencode-cli-clean`; `freebuff.exe` sidecar (oLLbuff 1.0.0) — already extracted JS in `linux-port/freebuff/`; `tor.exe` (`deps/tor/tor.exe`) — replace with Linux `tor`; `wscript.exe` fresh launcher — replace/disable.
- Whisper: `whisper-cli.exe` + `ggml-base.en-q5_1.bin` download via PowerShell, `faster-whisper` Python fallback — replace with Linux whisper.cpp binary/model paths.
- Installer (`kochbratan.c`): Windows-only registry/shortcuts/toast/URL protocol; for Linux use `.desktop` files/AppImage/deb instead. The `install.json` contract (`app=opencode`, `channel=stable`, `method=direct`) and preloaded-update flow are Windows-installer-specific.

### 6.7 Minimal path to a working native Linux desktop
1. Build upstream `apps/desktop` on Linux (already in progress by parent).
2. Copy `plugins/olliecode/` (plugin.toml + psbc) into the build; verify the plugin loads (contract 1.15 on host 1.19) and renders its slots/settings/dialogs.
3. Run the ported fork CLI (`linux-port/cli`) as the sidecar; verify `/_olliecode/*` routes respond under Bun/Linux (especially `freebuff`, `freecode`, `freepi`, `qoder`, `egress`, `abliterated`, `chats`, `quick-reset`).
4. Implement `freebuff_wire` (local CA + proxy + rewrite) and `agentkit-engine` + Multi Agents UI for the fork's Rust features; stub/disable Windows-only paths (`wscript.exe`, `tor.exe`, `powershell.exe`, job objects, registry).
5. Rebrand/point updater to `license.ojailbreaks.com` (or disable auto-update) and add the fork's wallpaper/news/chat_org/skills/usage features as time permits.

---

## Appendix A — Key string evidence index (`recon/oobliterated.exe.strings.txt`)

| What | Lines |
|---|---|
| `olliecode` plugin manifest | 1802093–1802106 |
| `olliecode` plugin init.js string table (services, stores, editors, contributions, commands, URLs) | 1802107–1802138 |
| `olliecode` plugin views.js / plans.js / themes.js / kit.js string tables | 1803481–1803561, 1801373–1801392, 1801413–1801472 |
| `olliecode` plugin icons | 1802034–1802089 |
| Upstream plugin manifests | 1785377–1813100 |
| `/_olliecode/*` paths (UI) | 1802107–1802138, 1803511–1803561 |
| `agentkit_*` DDL | 1658215–1658808 |
| `agentkit_*` migrations/ALTERs | 1658809–1658835, 1659208, 1659872 |
| `agentkit_*` SQL queries/errors | 1656694–1657500, 1657531–1659900 |
| `agentkit-engine` source paths | 1656600–1659900 |
| `agentkit-engine` harnesses/env/MCP | 1657540–1657705, 1658040–1658075, 1659180–1659200, 1659900–1659920 |
| `freebuff_wire` source paths | 1677402, 1709600, 1709997, 1818063, 1818156 |
| `freebuff_wire` protocol/env/CA/rewrite | 1677397–1677404, 1677806–1677852, 1709600–1709604, 1709991–1709997, 1710842–1710848, 1818063–1818078, 1818356–1818359 |
| `agentkit` desktop surface source paths | 1675508–1679236, 1709586–1710754 |
| `agentkit` UI strings | 1709812–1710754 |
| Fork branding/identity/URLs | 13246, 1675509, 1675600, 1675664, 1676904, 1676909, 1676970–1676973, 1677464, 1710672, 1710827, 1711225, 1711381–1711387, 1785246–1785248, 1822849–1822856, 1822977, 1823275–1823281, 1827483, 1827608, 1830689–1830690 |
| Fork updater protocol/feed | 1829620–1829720 |
| Fork changelog/news | 1709661–1709797 |
| Skill vault | 1659728–1659729, 1676891, 1709808–1709810, 1710034–1710051 |
| Whisper/voice | 1677286, 1710018, 1710551–1710581 |
| `oobliterated` desktop strings | 1675600, 1675664, 1676963, 1677464, 1678039, 1709242, 1710659, 1711225, 1711381–1711387 |
| `kochbratan.c` installer identity/version/URLs | lines 8040, 8756, 12165, 12744, 13083, 13246–13247, 34495–35221, 98667, 99093, 101510, 108892, 112930–113500 |

## Appendix B — `kochbratan.c` function map (fork-relevant)

| Function | Lines | Fork relevance |
|---|---|---|
| `sub_14000FD50` | 34495–… | version/channel strings `oobliteratedstableolliecode2027.2.21.47`, `stableolliecode2027.2.21.47`, `olliecode2027.2.21.47`, `2027.2.21.47` |
| `sub_140067BC0` | 98484–… | "overlaps another oobliterated install." |
| `sub_1400683F0` | 98857–… | "overlaps another oobliterated install." |
| `sub_14006BE50` | 101208–… | `https://discord.gg/ojailbreaks` |
| `sub_1400770A0` | 108781–… | `oobliterated.exe` |
| `sub_14007B9F0` | 111481–… | `install.json` parsing (`app`, `artifact`, `channel`, `method`, `root`; expects `opencode`/`stable`/`direct`) |
| `sub_14007BDD0` | 111620–… | installer helper |
| `sub_14007E400` | 35211–… | version/channel selection |
| `sub_1400A06C0` | 140800 | exception filter |
| identity selection | 112930–113500 | `aOlliecodeRunec` offsets: `olliecode.rune` (0), `com.olliecode.desktop` (14), `com.olliecode.desktop.free` (40), `com.olliecode.desktop.beta` (66), `olliEcode Free` (94), `olliEcode Beta` (103), `olliEcode` (112), `olliecode` (126), `olliecode-free`, `olliecode-beta` |
