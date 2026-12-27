# oobliterated 2027.2.21.47 — порт на Linux (CLI + TUI + freebuff + десктоп)

Порт Windows-приложения **oobliterated** (OpenCode Rune форк «olliEcode Free» / Anomaly
Innovations, v2027.2.21.47) на Linux: CLI/TUI, freebuff и десктоп-приложение.

Оригинал — `oobliterated-windows.exe` (установщик Rust с вшитым tar.zst-архивом). Внутри:
`oobliterated.exe` (нативный Rune-десктоп), `opencode-cli.exe` (Bun CLI), `freebuff/freebuff.exe`,
`rg.exe`, `tor.exe`, `tree-sitter.wasm`, иконка и лицензии.

## Что в репозитории

| Путь | Что это |
|---|---|
| `linux-port/bin/opencode` | лаунчер CLI/TUI (изолированные `XDG_*` в `linux-port/home/`) |
| `linux-port/bin/freebuff` | лаунчер freebuff |
| `linux-port/cli/` | восстановленный из `opencode-cli.exe` JS-бандл CLI 2027.2.21.47 (672 модуля + ассеты) и Linux-нативные библиотеки |
| `linux-port/freebuff/` | восстановленный из `freebuff.exe` JS (oLLbuff 1.0.0) + ассеты |
| `linux-port/desktop/` | нативный Linux-десктоп (Rune) + обёртка CLI + лаунчеры + шаблоны ярлыков |
| `linux-port/windows-payload/` | распакованный Windows-пейлоад для запуска оригинального десктопа под Wine (без exe > 100 МБ) |
| `linux-port/README.md` | технические заметки о порте и патчах |
| `install.sh` | установка ярлыков в меню, копирование конфига CLI, создание Wine-префикса |
| `kochbratan.c` | декомпиляция `oobliterated-windows.exe` (Hex-Rays 9.4) |

В репозиторий **не входят** файлы больше 100 МБ (лимит GitHub) и runtime-состояние —
см. раздел «Чего нет в репозитории».

## Требования

- Linux x64, Wayland или X11
- `bun` 1.4.x в `PATH` (проверено на 1.4.3) — для CLI и freebuff
- `wine` 11.x — только для варианта с оригинальным Windows-десктопом

## Быстрый старт

### 1. CLI / TUI

```bash
cd linux-port
./bin/opencode --version          # opencode v2027.2.21.47
./bin/opencode --help
./bin/opencode models
./bin/opencode                    # TUI
./bin/opencode run --standalone -m opencode/deepseek-v4.1-flash-free "привет"
```

Первый запуск создаёт изолированный `linux-port/home/` (`data/`, `config/`, `state/`,
`cache/`) — ваш `~/.config/opencode` и `~/.local/share/opencode` не трогаются.

Чтобы использовать свои провайдеры и модель, скопируйте конфиг:
`cp ~/.config/opencode/opencode.json linux-port/home/config/opencode/opencode.json`
(`install.sh` делает это сам, если файла ещё нет). Без конфига CLI работает в бесплатном
публичном режиме провайдера `opencode` (9 бесплатных моделей, включая
DeepSeek V4.1 Flash 1214 Free).

### 2. freebuff

```bash
./bin/freebuff --version          # 1.0.0
./bin/freebuff --help
```

### 3. Нативный Linux-десктоп (Rune) — `desktop/launch.sh`

Нужен бинарь `linux-port/desktop/opencode-rune` (185 МБ, в репозиторий не входит).
Это официальная Linux-сборка апстрима `anomalyco/opencode-rune` (dev-611, MIT) — тот же
Rune-движок и та же база, что у форка. Взять AppImage `OpenCode-Rune-linux-x64.AppImage`,
распаковать (`./OpenCode-Rune-linux-x64.AppImage --appimage-extract`) и положить бинарь
как `linux-port/desktop/opencode-rune` (`chmod +x`).

```bash
./desktop/launch.sh
```

Как работает: десктоп находит `opencode-cli` рядом с собой, стейджит его в
`home/rune/data/.../cli/2027.2.21.47-x64/opencode-cli` и запускает `serve --service`;
CLI регистрирует сервис в `service.json` (пропатчено, чтобы десктоп его видел).
Работает: окно Rune (Wayland/Vulkan), сервис CLI, провайдеры/модели, плагины.
Чего нет: форковых Rust-фич (agentkit, Freebuff/FreeCode/FreePi/Qoder, Network Shield,
Auto JB, R2-обновления) — их исходников нет; для них есть вариант под Wine.

### 4. Оригинальный Windows-десктоп под Wine — `desktop/wine-oobliterated.sh`

Полный форк (agentkit, Freebuff, Network Shield, Auto JB, R2-обновления) под Wine.
Нужны бинарники в `linux-port/windows-payload/` (в репозиторий не входят — > 100 МБ):

- `oobliterated.exe` (235 МБ)
- `opencode-cli.exe` (243 МБ)
- `freebuff/freebuff.exe` (127 МБ)

Взять их можно из `oobliterated-windows.exe` (распаковать tar.zst из установщика) или
скопировать из существующей Windows-установки.

```bash
./desktop/wine-oobliterated.sh
```

Wine-префикс — `linux-port/home/wine-prefix` (создаётся `install.sh`). В префиксе
выставляется `HKCU\Software\Wine\Drivers\Graphics = wayland` — с драйвером ввода Wayland
работает русская раскладка (X11-драйвер Wine её игнорирует). Данные приложения — в
префиксе (`AppData/Roaming/olliecode-agentkit.stable`, `.local/state/opencode`).

### 5. Ярлыки в меню приложений

```bash
./install.sh
```

Ставит `oobliterated-rune.desktop` («oobliterated (Rune) — Linux port») и
`oobliterated-wine.desktop` («oobliterated (Windows, Wine) — full fork») в
`~/.local/share/applications/`.

## Что пропатчено при порте

1. `cli/chunk-4e6g555b.js` — `ws`-импорт: Bun 1.4.3 не экспортирует `extension`/`subprotocol`
   из встроенного `ws`; оставлены только используемые `WebSocket`/`WebSocketServer`.
2. Имена нативных библиотек в JS заменены с Windows-ассетов на Linux-аналоги из Rune 2.65.0
   (`opentui-*.dll` → `libopentui-*.so`, `opencode-pty-*.exe` → `opencode-pty-*.so`,
   `fff_c-*.dll` → `libfff_c-*.so`, `rust_pty-*.dll` → `librust_pty-*.so`, `watcher-*.node`,
   `iroh.win32-*` → `iroh.linux-*`).
3. `cli/chunk-jj4dbx2f.js` (cross-spawn) — Windows-ветка `cmd.exe` включалась на Linux,
   т.к. бандл собран под Windows; условие ограничено `process.platform === "win32"`.
4. `freebuff/freebuff.js` — путь `B:/~BUN/root/` → `./`, обрезан хвост с бинарными ассетами
   после JS, ассеты разложены с реальными именами; лаунчер делает `cd` в `freebuff/`.
5. `cli/chunk-q8g1cf5v.js` — имя файла регистрации сервиса `serve --service`:
   `service.json` вместо `service-stable.json`, чтобы его находил десктоп апстрима.
6. `cli/chunk-dyefb7r9.js` — загрузчик текстовых ассетов `U` (`import.meta.require`)
   разворачивает `.default` для `.txt`-файлов: в Bun 1.4.3 `require("./x.txt")` возвращает
   `{default: "..."}`, а не строку. Без этого падал системный промпт
   (`e.replace is not a function`) и не регистрировались инструменты `patch`/`memory`/`todowrite`.
7. Все лаунчеры (`bin/opencode`, `desktop/opencode-cli`, `desktop/launch.sh`,
   `desktop/wine-oobliterated.sh`) снимают `OPENCODE_API_KEY` и socks5-прокси-переменные
   (`https_proxy`, `HTTPS_PROXY`, `http_proxy`, `HTTP_PROXY`, `ALL_PROXY`, `all_proxy`).

## Решение проблем

- **`UnsupportedProxyProtocol` / Network Shield «Tor exit probe failed»** — в окружении
  задан socks5-прокси (`https_proxy`/`HTTPS_PROXY`/`ALL_PROXY=socks5://...`), Bun-fetch его
  не умеет. Лаунчеры снимают эти переменные; при ручном запуске:
  `unset https_proxy HTTPS_PROXY http_proxy HTTP_PROXY ALL_PROXY all_proxy`.
- **«Reconnect OpenCode Console to continue»** — в окружении остался невалидный
  `OPENCODE_API_KEY`: CLI считает провайдер `opencode` подключённым через env-ключ и
  получает 401. Лаунчеры снимают `OPENCODE_API_KEY` → бесплатный публичный режим
  (`apiKey: "public"`, 9 бесплатных моделей). Если нужен свой аккаунт — войдите в
  приложении: Accounts → OpenCode → Sign in with OpenCode.
- **Русская раскладка не работает в Wine** — нужен драйвер ввода Wayland:
  `HKCU\Software\Wine\Drivers\Graphics = wayland` в префиксе (см. `install.sh`).
- **`e.replace is not a function` / `Skipping invalid tool registration`** — баг загрузки
  `.txt`-ассетов в Bun 1.4.3, исправлен в `cli/chunk-dyefb7r9.js` (патч 6).
- **Wine-приложение уходит в CPU-рендерер** — запускать через `desktop/wine-oobliterated.sh`:
  он выставляет `WGPU_DX12_PRESENTATION_SYSTEM=hwnd`.

## Чего нет в репозитории

Из-за лимита GitHub 100 МБ на файл исключены (см. `.gitignore`):

- `oobliterated-windows.exe` (212 МБ) и файлы IDA (`.id0`, `.id1`, …) — исходный установщик
  и база декомпиляции;
- `linux-port/desktop/opencode-rune` (185 МБ) — бинарь апстрима `anomalyco/opencode-rune`;
- `linux-port/windows-payload/oobliterated.exe`, `opencode-cli.exe`, `freebuff/freebuff.exe`
  — Windows-бинари для варианта под Wine;
- `linux-port/home/` — runtime-состояние порта (данные, кэш, логи, Wine-префикс, конфиг
  с API-ключами).

## Ограничения

- Форковые фичи десктопа (agentkit, Freebuff/FreeCode/FreePi/Qoder, Network Shield,
  Auto JB, R2-обновления) в нативном Linux-десктопе отсутствуют — их Rust-исходников нет;
  для них есть вариант под Wine.
- Нативные `.so` взяты из Rune 2.65.0 (более старая версия) — ABI может отличаться от
  2027.2.21.47; TUI и `models` проверены рабочими.
- Подробные технические заметки — в [`linux-port/README.md`](linux-port/README.md).
