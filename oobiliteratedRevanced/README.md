# oobiliteratedRevanced — нативная Linux-реконструкция oobliterated.exe

Цель: восстановить форковый десктоп `oobliterated.exe` (OpenCode Rune форк «olliEcode Free»
2027.2.21.47) как нативное Linux-приложение, а не только под Wine.

## Что уже известно

`oobliterated.exe` = апстрим `anomalyco/opencode-rune` (MIT, `dev`) + форковые добавления:

1. **Форковый CLI** (`opencode-cli.exe`, уже портирован в `../linux-port/cli/`) — серверная
   часть форка: в JS-бандле есть все маршруты `/_olliecode/*` (freebuff/freecode/freepi/qoder
   аккаунты, egress/proxy/WARP, abliterated, chats import/export, quick-reset, export-sessions,
   reset-limits и т.д.).
2. **Форковые Psychoscript-плагины UI** (в `oobliterated.exe` вкомпилированы как `.psbc`
   байткод в `js_builtins`): страницы настроек, панели, диалоги, статус-бар (freebuff, freecode,
   freepi, qoder, plans, shield, autoJb, chats, egress, abliterated, r2/updater…).
3. **Форковые Rust-крейты**: `agentkit-engine` (таблицы `agentkit_*` в SQLite: runs, prompts,
   tasks, agent_messages, thread_items, accounts, handoffs, file_locks, thread_facts,
   run_events, provider_holds, notes, milestones, thread_rev, task_events, spend_ledger,
   checks, approved_checks), `freebuff_wire`.

## Подход (Revanced)

1. Взять открытый апстрим `anomalyco/opencode-rune` (`upstream/opencode-rune/`).
2. Извлечь форковые плагины из `oobliterated.exe` (`.psbc` байткод в `js_builtins`) и
   подключить их к апстриму (сборка `apps/desktop` с `plugins/<id>/`).
3. Соединить с уже портированным форковым CLI (`../linux-port/cli/`), который обслуживает
   `/_olliecode/*`.
4. Реализовать недостающие Rust-части (`agentkit-engine`, `freebuff_wire`) по поведению.

## Структура

- `upstream/opencode-rune/` — клон апстрима (dev), не коммитится.
- `recon/` — результаты разведки (строки из exe, отчёты).
- `README.md` — этот файл.

## Статус

- [x] Клон апстрима (`upstream/opencode-rune`, dev)
- [x] Извлечение `.psbc` плагинов из exe: `extract-olliecode.py` → `plugins/olliecode/`
  (`plugin.toml` + `psbc/{init,kit,plans,themes,views}.js.psbc`, 94 PSBC-блоба в exe,
  у форка один форковый плагин — `olliecode` v2.0.0, contract 1.15; format_id
  `0xdc0367e16108699b` совпадает с апстримным бинарём dev-611 → байткод совместим)
- [x] Патч `apps/desktop/build.rs`: плагины с подпапкой `psbc/` встраиваются как готовый
  байткод (без компиляции JS), `contributions.txt` задаёт `CONTRIBUTIONS`
- [x] Разведка: форковые плагины/фичи в exe → `recon/fork-report.md`
  (у форка один плагин `olliecode`: 7 тем, 5 слотов, попап, страница настроек, 8 диалогов,
  13 команд, 12 сервисов; Rust-добавки: `agentkit-engine`, `freebuff_wire`, Multi Agents UI)
- [x] Разведка: `/_olliecode/*` в CLI → `recon/cli-report.md` (48 маршрутов)
- [x] Сборка апстрима на Linux (`BUILD-NOTES.md`): `cargo build --locked -p opencode-desktop
  --profile release-quick` → `target/release-quick/opencode-desktop` (232 МБ, 14 мин);
  debug-сборка с `OPENCODE_RUNE_EMBED_PLUGINS=1` → 1.1 ГБ (20 мин)
- [x] Сборка десктопа с форковым плагином `olliecode` (psbc встроен в бинарь)
- [x] Проверка: окно «OpenCode (Rune)» открывается, форковый CLI поднимает сервис
  (`service.json`), плагин `olliecode` загружен — в `plugins.contributions` 13 команд,
  8 диалогов, 1 поповер, 1 страница настроек (`oobliterated`), 5 слотов, 7 тем;
  все 48 маршрутов `/_olliecode/*` отвечают 200 на сервисе десктопа
- [x] Разбор UI плагина (дизассемблер psbc, `psdisasm`): слоты `titlebar-controls`
  (`sidebar.header`) и `bottom-tray` (`window.bottom`) рисуются только при
  `dockLayout === "tray"`; `split-dock` (`new-session.composer.after`) и `home-dock`
  (`home.main`) в плагине — заглушки, возвращающие `null`; `sidebar-footer`
  (`sidebar.section`) рисуется всегда
- [x] Патч дефолта плагина: в `plugins/olliecode/psbc/init.js.psbc` строка `"split"` →
  `"tray"` (пересобран string-таблица и FNV-1a checksum) — иначе в апстриме без форкового
  Rust-кода док не виден вообще
- [x] Форковые цветовые токены `app-good`, `app-quiet`, `app-accent` добавлены в палитру
  `crates/opencode-plugin-runtime/src/theme.rs`
- [x] Проверка в живом окне: нижний трей форка рисуется (Freebuff / FreeCode / FreePi / Qoder
  Sign in, щит, тумблер), страница настроек `oobliterated`, диалоги, команды и темы работают
- [ ] `agentkit-engine` (Multi Agents), `freebuff_wire`, Multi Agents UI
- [ ] Форковые фичи десктопа/брендинг/апдейтер (см. `recon/fork-report.md` §6)
- [ ] Нативный split-dock под композером: в форке его рисует Rust-код десктопа
  (`draft-split-dock`), а не плагин; в апстриме этого кода нет — нужен порт

## Запуск

```bash
./run.sh          # десктоп Revanced (апстрим Rune + плагин olliecode) с форковым CLI
```

`run.sh` кладёт `opencode-cli` (обёртка над `../linux-port/cli`) рядом с бинарём десктопа,
выставляет `RUNE_DIRS_ROOT=home/rune` и `XDG_*` на `../linux-port/home/*`.

## Почему в апстриме не видно «split»-дока

В форке `oobliterated.exe` основной UI (док под композером, `draft-split-dock`, кнопки
аккаунтов, заголовок сайдбара) рисует **Rust-код форкового десктопа**, который читает
`plugin.olliecode` preferences и дёргает `/_olliecode/*`. Плагин `olliecode` в форке
регистрирует только:
- `titlebar-controls` (`sidebar.header`) — при `dockLayout === "tray"`;
- `bottom-tray` (`window.bottom`) — при `dockLayout === "tray"`;
- `sidebar-footer` (`sidebar.section`) — всегда;
- `split-dock` и `home-dock` — заглушки `return null` (их рисует Rust форка);
- страницу настроек `oobliterated`, 8 диалогов, поповер, 13 команд, 7 тем.

Поэтому в Revanced дефолт `dockLayout` пропатчен на `"tray"` — тогда плагин сам рисует
нижний трей и контролы в заголовке сайдбара.
