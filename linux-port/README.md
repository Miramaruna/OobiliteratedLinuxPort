# oobliterated 2027.2.21.47 — Linux-порт (CLI + TUI + freebuff + десктоп)

Собрано из `oobliterated-windows.exe` (Windows-установщик Rust `apps/installer` с вшитым
tar.zst-архивом). Внутри архива были Windows-бинари: `oobliterated.exe` (нативный
Rune-десктоп), `opencode-cli.exe` (Bun CLI), `freebuff/freebuff.exe` (Bun), `rg.exe`,
`tor.exe`, `tree-sitter.wasm`, иконка и лицензии.

## Что здесь

- `cli/` — восстановленный из `opencode-cli.exe` JS-бандл CLI (672 модуля + ассеты,
  версия 2027.2.21.47) и Linux-нативные библиотеки из старой Linux-сборки Rune 2.65.0:
  `libopentui-zz801m1w.so`, `opencode-pty-t9p48chf.so`, `libfff_c-y4r1jqmq.so`,
  `librust_pty-z67bvqqc.so`, `watcher-0pmc4yjg.node`, `iroh.linux-x64-gnu-eyffs2aa.node`.
- `freebuff/` — восстановленный из `freebuff.exe` JS (oLLbuff 1.0.0) + ассеты.
- `bin/opencode` — лаунчер CLI (выставляет `OPENTUI_LIB_PATH`, `OLLIECODE_FREEBUFF_CLI`
  и изолированные `XDG_*` в `home/`).
- `bin/freebuff` — лаунчер freebuff (выставляет `NEXT_PUBLIC_*`, которые обычно
  подставляет сам CLI при спавне).
- `desktop/` — нативный Linux-десктоп (Rune) + обёртка CLI + лаунчеры и `.desktop`-файлы.
- `windows-payload/` — распакованный Windows-пейлоад для запуска оригинального десктопа
  под Wine.
- `home/` — изолированные данные порта (`data/`, `config/`, `state/`, `cache/`, `rune/`).

## Запуск CLI

```bash
./bin/opencode --version          # opencode v2027.2.21.47
./bin/opencode --help
./bin/opencode models
./bin/opencode                      # TUI
./bin/opencode run --standalone -m <provider/model> "prompt"
./bin/freebuff --help
```

Требуется `bun` в PATH (проверено на 1.4.3).

## Десктоп-приложение

`oobliterated.exe` — нативный Rust/Rune-бинарь: движок Rune + база `anomalyco/opencode-rune`
+ форковые крейты (`crates/agentkit-engine`, `freebuff_wire`, встроенный PSBC-плагин
`olliecode`). Исходников форка в открытом доступе нет, поэтому в порту два варианта.

### 1. Нативный Linux-десктоп (Rune) + портированный CLI — `desktop/`

- `desktop/opencode-rune` — официальная Linux-сборка апстрима `anomalyco/opencode-rune`
  (dev-611, MIT): тот же Rune-движок и та же база, что у форка.
- `desktop/opencode-cli` — обёртка над портированным CLI 2027.2.21.47 (абсолютные пути,
  чтобы работать после копирования/стейджинга), `desktop/opencode-cli.version` = `2027.2.21.47`.
- `desktop/launch.sh` — лаунчер: выставляет `RUNE_DIRS_ROOT=home/rune` и
  `XDG_*_HOME=home/*`, запускает `opencode-rune`.
- `desktop/oobliterated-rune.desktop` — ярлык в меню приложений
  («oobliterated (Rune) — Linux port»), установлен в `~/.local/share/applications/`.

Как это работает: десктоп находит `opencode-cli` рядом с собой, стейджит его в
`<data>/cli/2027.2.21.47-x64/opencode-cli` и запускает `serve --service`; в CLI
пропатчено имя файла регистрации сервиса (`service-stable.json` → `service.json`), чтобы
десктоп его видел. Проверено: окно Rune рендерится (Wayland/Vulkan), сервис стартует и
регистрируется, десктоп ходит в `/api/info`, `/api/provider`, `/api/model`, `/api/agent`,
создаёт черновик сессии; встроенные плагины апстрима (browser, terminal, review, usage,
…) и скопированный плагин `free-usage` загружаются.

Изоляция: порт не трогает установленный OpenCode Rune 2.65.0 (`~/.local/share/rune-opencode`,
`~/.local/state/opencode`, `~/.local/share/opencode`) — все данные в `linux-port/home/`.
Конфиг CLI — копия `~/.config/opencode` в `home/config/opencode` (node_modules — симлинк).

Чего нет (фичи форка, реализованные в Rust-коде `oobliterated.exe`, исходников нет):
Multi Agents / agentkit, аккаунты Freebuff/FreeCode/FreePi/Qoder, Network Shield/WARP,
Auto JB, R2-обновления, olliecode-страницы настроек (встроенный PSBC-плагин `olliecode`
обращается к `/_olliecode/*` эндпоинтам форкового Rust-сервера).

### 2. Оригинальный Windows-десктоп под Wine — `desktop/wine-oobliterated.sh`

`windows-payload/` — распакованный Windows-пейлоад (`oobliterated.exe`, `opencode-cli.exe`,
`freebuff/`, `deps/tor`, …). Wine 11.23 запускает его с `WGPU_DX12_PRESENTATION_SYSTEM=hwnd`
(иначе Rune уходит в CPU-рендерер). Это полный форк (agentkit, Freebuff, Network Shield,
Auto JB, R2-обновления) — но под Wine, не нативный. Данные — в Wine-префиксе
(`AppData/Roaming/olliecode-agentkit.stable`, `.local/state/opencode`).
Запуск: `./desktop/wine-oobliterated.sh` (или ярлык «oobliterated (Windows, Wine) — full fork»).

## Что было пропатчено при порте

1. `ws`-импорт в `cli/chunk-4e6g555b.js` — Bun 1.4.3 не экспортирует `extension`/`subprotocol`
   из встроенного `ws`; оставлены только используемые `WebSocket`/`WebSocketServer`.
2. Имена нативных библиотек в JS заменены с Windows-ассетов на Linux-аналоги из Rune 2.65.0
   (`opentui-*.dll` → `libopentui-*.so`, `opencode-pty-*.exe` → `opencode-pty-*.so` с
   подменой version/sha256, `fff_c-*.dll` → `libfff_c-*.so`, `rust_pty-*.dll` →
   `librust_pty-*.so`, `watcher-*.node`, `iroh.win32-*` → `iroh.linux-*`).
3. `cli/chunk-jj4dbx2f.js` (cross-spawn): Windows-ветка `cmd.exe` включалась на Linux,
   т.к. бандл собран под Windows — условие ограничено `process.platform === "win32"`.
4. `freebuff/freebuff.js`: путь `B:/~BUN/root/` → `./`, обрезан хвост с бинарными
   ассетами после JS, ассеты разложены с реальными именами; лаунчер делает `cd` в
   `freebuff/`, т.к. бинарь ищет ассеты относительно cwd.
5. `cli/chunk-q8g1cf5v.js`: имя файла регистрации сервиса `serve --service` —
   `service.json` вместо `service-stable.json` (канал `stable`), чтобы его находил
   десктоп апстрима.
6. `cli/chunk-dyefb7r9.js`: загрузчик текстовых ассетов `U` (`import.meta.require`)
   разворачивает `.default` для `.txt`-файлов. В Bun 1.4.3 `require("./x.txt")` возвращает
   `{default: "..."}`, а не строку — без этого падал системный промпт
   (`e.replace is not a function`) и не регистрировались инструменты `patch`/`memory`/`todowrite`.
7. Во всех лаунчерах (`bin/opencode`, `desktop/opencode-cli`, `desktop/launch.sh`,
   `desktop/wine-oobliterated.sh`) снимается `OPENCODE_API_KEY`. Если в окружении остался
   невалидный ключ, CLI считает провайдер `opencode` авторизованным через `env:OPENCODE_API_KEY`
   и падает с «Reconnect OpenCode Console to continue» (401). Без переменной провайдер
   работает в бесплатном публичном режиме (`apiKey: "public"`, 9 бесплатных моделей,
   включая DeepSeek V4.1 Flash 1214 Free).

## Ограничения

- Форковые фичи десктопа (agentkit, Freebuff/FreeCode/FreePi/Qoder, Network Shield,
  Auto JB, R2-обновления) в нативном Linux-десктопе отсутствуют — их Rust-исходников нет;
  для них есть вариант под Wine.
- Нативные `.so` взяты из Rune 2.65.0 (более старая версия) — ABI может отличаться от
  2027.2.21.47; TUI и `models` проверены рабочими.
- Если в окружении задан `socks5://`-прокси (`HTTPS_PROXY`/`ALL_PROXY`), Bun-fetch падает
  с `UnsupportedProxyProtocol` — снимайте эти переменные или используйте HTTP-прокси.
