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
