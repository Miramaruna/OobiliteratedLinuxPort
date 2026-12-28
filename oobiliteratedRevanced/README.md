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
- [ ] Сборка апстрима на Linux (субагент 4: `cargo build --locked -p opencode-desktop`)
- [ ] Сборка десктопа с форковым плагином `olliecode`
- [ ] Проверка: плагин грузится, UI-страницы/слоты на месте, `/_olliecode/*` отвечают
