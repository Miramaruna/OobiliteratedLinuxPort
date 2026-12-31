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
- [x] `plugins/oobdock` — bridge-плагин Revanced: рисует форковый **split-dock** под
  композером (`new-session.composer.after`, слот `split-dock`) и на домашнем экране
  (`home.main`, слот `home-dock`): слева Freebuff / FreeCode / FreePi / Qoder (точка
  статуса и «Sign in» по ответам `/_olliecode/*`, число аккаунтов при стеке > 1), справа
  Shield (по `/_olliecode/egress`), Auto JB (по `/_olliecode/abliterated`) и Updates;
  клик вызывает форковую команду `olliecode.*` (`Commands.Run`), которая открывает
  нужный диалог плагина `olliecode`
- [x] `patch-psbc-string.py` — патч строки в string-таблице PSBC v3 с пересчётом FNV-1a;
  дефолт `dockLayout` возвращён `"tray"` → `"split"` (форковый дефолт), поэтому нижний
  трей больше не дублирует split-dock
- [x] `sync-plugins.sh` — копирует `plugins/olliecode` и `plugins/oobdock` в дерево
  апстрима (`upstream/opencode-rune/plugins/`), откуда их встраивает `build.rs`
- [x] Проверка в живом окне: split-dock под композером рисуется (Freebuff / FreeCode /
  FreePi / Qoder · Sign in | Shield · Auto JB Off · Updates), нижнего трея нет;
  клик по Freebuff открывает форковый диалог Freebuff
- [x] Revanced: split-dock рисуется под композером и в открытой сессии, не только на
  черновике/главной (`shell/view/composer/dock.rs` рендерит слот
  `new-session.composer.after` в `composer-dock` для `Route::Session`, версия слота
  входит в `composer_dock_hash`) — после отправки сообщения строка Freebuff / FreeCode /
  FreePi / Qoder · Shield / Auto JB / Updates остаётся на месте
  (`build-artifacts/revanced-session-dock.png`, `revanced-session-dock-headless.png`)
- [x] `freebuff_wire` — порт Rust-модуля локального MITM-прокси (`ring`/`rustls`, свой
  ECDSA P-256 CA, per-host сертификаты, rewrite Freebuff/Codebuff, retry/failover):
  `apps/desktop/src/workspace/servers/sidecar/freebuff_wire/*` компилируется в составе
  десктопа (пока не стартует — интеграция в sidecar впереди)
- [x] `agentkit-engine` (Multi Agents) собирается и проходит smoke:
  `cargo run --offline -p agentkit-engine --example db_smoke` → ALL PASS (схема v38, ревизии,
  бэкапы/restore, `engine.lock`, `NewerSchema`, `Damaged`, миграции v25/v37→v38);
  `--example engine_smoke` → ALL PASS: boot → workspace/agent/chat → prompt → fake-harness
  стримит 4 чанка → settle → полный ответ в `agentkit_thread_items` (109 символов) →
  `Engine::snapshot`/`changes_since` → MCP loopback (`/mcp`, bearer: 401 без токена,
  `initialize`, `tools/list` = 30 инструментов `mcp__agentkit__*`, `tools/call`)
  — добавлены `src/engine.rs` (актор `Engine`: команды, `ActorMsg::Event`, `Effect`-применение,
  `pump()` очереди, `EngineSnapshot`/`EngineChanges`, `IntoDb`, `shutdown`), `src/mcp.rs`
  (HTTP/1.1 JSON-RPC 2.0 на `127.0.0.1:0`, bearer за постоянное время, лимит тела 1 МиБ),
  `src/mcp_tools.rs` (30 инструментов: агенты, сообщения, заметки, локи, задачи/handoff,
  milestones/run_check, браузер через `NullBrowserBridge`), `examples/engine_smoke.rs`;
  исправлены запросы `snapshot.rs` под фактическую схему (`agentkit_provider_holds`,
  `agentkit_browser_sites.site`, `agentkit_allowed_commands`), `HarnessProbe` в `model.rs`,
  импорт `query::latest_unresolved_handoff`, `ApprovalState::Approved`
- [x] P3 harness-адаптеры: `harnesses/cli.rs` (`custom-cli` — `AGENTKIT_CUSTOM_CLI_PATH` +
  `AGENTKIT_CUSTOM_CLI_ARGS`, промпт в stdin; `claude-code` — `claude -p`; `codex` —
  `codex exec`; `gemini` — `gemini -p`; `opencode` — `opencode run`; исполняемый файл
  ищется по `AGENTKIT_<KIND>_PATH`/`PATH`, аргументы массивом без shell, env whitelist +
  `AGENTKIT_MCP_URL/TOKEN/PROFILE_DIR/THREAD_ID/RUN_ID`), `harnesses/openai_compat.rs`
  (`openai-compat` — `AGENTKIT_OPENAI_BASE_URL`/`AGENTKIT_OPENAI_API_KEY`; `freebuff` —
  `AGENTKIT_FREEBUFF_URL` (по умолчанию `http://127.0.0.1:4699/v1`) и
  `AGENTKIT_FREEBUFF_TOKEN`, `POST {base}/chat/completions`, `ureq` с rustls),
  `harnesses::launch` выбирает адаптер по `chat_threads.harness`; `engine_smoke` проверяет
  `fake` (4 чанка), `custom-cli` (`/bin/cat` → reply «echo me through custom-cli») и
  `freebuff` (стаб-эндпоинт → reply «stub freebuff reply»)
- [x] `freebuff_wire` подключён к sidecar: `sidecar::start()` вызывает `start_freebuff_wire()`
  (старт по `OLLIECODE_FREEBUFF_WIRE`, порт `OLLIECODE_FREEBUFF_WIRE_PORT`, CA
  `OLLIECODE_FREEBUFF_WIRE_CA`), `sidecar::dispose()` останавливает; URL доступен через
  `sidecar::freebuff_wire_url()`, при старте в лог пишется `freebuff wire listening on …`
- [x] `build.sh` — сборка Revanced: `sync-plugins.sh` + `cargo build --locked -p
  opencode-desktop --profile release-quick --offline` с `OPENCODE_RUNE_WINDOW_TITLE=oobliterated`
  (форковое имя окна/продукта вместо «OpenCode (Rune)»)
- [x] Multi Agents UI в десктопе (`apps/desktop/src/surfaces/agentkit/{mod,view}.rs`):
  собственный маршрут `Route::MultiAgents`, кнопка `titlebar-multi-agents` (иконка куба) в
  титлбаре и пункт `sidebar-multi-agents` в сайдбаре, команда `agentkit.open`; поверхность
  поднимает `agentkit-engine` in-process (`Db::open_default()` — `$XDG_DATA_HOME/
  olliecode-agentkit.stable/agentkit.db`, в fixture/headless — in-memory), опрашивает
  snapshot/teams/tasks/thread_items и рисует грид чатов команды (Orchestrator + воркеры),
  вкладки Teams / Tasks / Agents / Browser / Settings, 5 встроенных layouts (`builtin.boss_left`,
  `boss_top`, `focus_boss`, `even_grid`, `cascade`), Dock/Maximize pane/Back to grid, композер
  и отправку промптов (`enqueue_prompt`), создание команды/воркера, Engine Mode
  (Offline Test Mode (Free) / Live AI), Max Visible Chats, заметки («Something to remember»).
  Сцена `multi-agents` (+ `multi-agents-sidebar`) для headless-снимков
- [x] Брендинг форка: `en.json` (70 строк «OpenCode» → «oobliterated», `settings.about.website`
  → `ojailbreaks.com`), имена тем `OpenCode` → `oobliterated`, `another copy of oobliterated
  has this profile open`, `oobliterated active sessions`, `Download oobliterated`/апдейтер,
  `oobliterated CLI executable not found…`, Discord-ссылки → `https://discord.gg/ojailbreaks`,
  `Help & feedback` → `https://ojailbreaks.com`, подпись окна `oobliterated`
- [x] Футер сайдбара как в форке: его рисует хост (`shell/view/sidebar/footer.rs`) —
  `plugin-sidebar-footer` = разделитель, `sidebar-brand-links` (`sidebar-discord-btn` Discord
  → discord.gg/ojailbreaks с иконкой `oob-discord`, `sidebar-website-btn` ojailbreaks →
  ojailbreaks.com с иконкой `oob-ring`), разделитель и слот `sidebar-footer` плагина
  `olliecode` (Accounts trigger `sb-accounts-trigger` + кнопка настроек `sb-footer-settings`);
  слот `sidebar-footer` из плагина `oobdock` убран (кнопка «What's new» осталась в титлбаре)
- [x] What's New / changelog форка (`shell/news.rs`), Oobliterated Skill Vault
  (`surfaces/skills`, 456 скиллов), `surfaces/usage` (Usage + Leaderboard), косметика
  (`oob_art.rs`: арх-вордмарк, слайм, снег), порядок сайдбара и кнопка Skills в split-dock
- [x] Организация чатов как в форке (`shell/chat_org.rs`, `shell/view/sidebar/chats.rs`,
  `shell/view/sidebar/footer.rs`): Pinned chats с 7 цветами пина (Steel / Sage / Copper /
  Iris / Rose / Teal / Zinc), Projects header, сворачиваемые папки с сортировкой (Last used /
  Newest first / Needs you first / My own order), кастомные имена (Rename…), drag-and-drop
  чатов между папками и внутри папки, контекстное меню чата (Rename… / Pin with color /
  Unpin / Reset folder / Close tab / Close other tabs / Delete chat), Previous chats
  (Today / Yesterday / Last week / Older + See all), Accounts footer; состояние —
  `opencode.global.dat` › `olliecode.chat_org` (`pinned`, `customTitles`, `collapsedFolders`,
  `previousOpen`, `folderOverrides`, `folderChatOrder`, `folderSort`)
- [ ] Остальные форковые фичи десктопа: обои/темы (`wallpaper.rs`, `logo_ring.rs`),
  `folder_trust.rs`, `agent_alerts.rs`, голос Whisper под Linux, контролы композера
  (Think/Auto/Bypass/Skills)
- [ ] Форковый апдейтер/R2-фид на уровне десктопа (плагин `olliecode` уже умеет `r2-updates`)

## Запуск

```bash
./run.sh          # десктоп Revanced (апстрим Rune + плагины olliecode и oobdock) с форковым CLI
```

`run.sh` кладёт `opencode-cli` (обёртка над `../linux-port/cli`) рядом с бинарём десктопа,
выставляет `RUNE_DIRS_ROOT=home/rune` и `XDG_*` на `../linux-port/home/*`.

Пункт меню **oobliterated (Rune) — Linux port** (`~/.local/share/applications/oobliterated-rune.desktop`
→ `linux-port/desktop/launch.sh`) запускает именно Revanced-сборку (`oobiliteratedRevanced/run.sh`),
если она собрана; иначе — локальную копию `linux-port/desktop/opencode-rune` (она тоже обновлена
до последней Revanced-сборки).

## Сборка

```bash
./build.sh        # sync-plugins.sh + cargo build --locked -p opencode-desktop --profile release-quick --offline
```

`build.sh` выставляет `CARGO_TARGET_DIR=target`, `GHOSTTY_VT_CACHE_DIR=.cache/ghostty-vt`,
`CARGO_INCREMENTAL=0`, `CARGO_BUILD_JOBS=8`, `RUSTUP_TOOLCHAIN=1.99.1` и
`OPENCODE_RUNE_WINDOW_TITLE=oobliterated` (форковое имя окна; переопределяется env).

`build.rs` апстрима (пропатчен) встраивает `plugins/olliecode/psbc/*.psbc` как есть
(`contributions.txt`), а `plugins/oobdock/*.js` компилирует в `.psbc` штатным
компилятором psychoscript.

## Multi Agents (AgentKit)

Форковая поверхность Multi Agents перенесена в `apps/desktop/src/surfaces/agentkit/`:

- `mod.rs` — состояние (`Slot<State>`), ленивый старт `agentkit-engine` (`Db::open_default()`
  или in-memory в fixture-режиме), опрос snapshot / teams / tasks / `thread_items` с
  ревизиями, `send` (enqueue_prompt), `create_team`, `add_agent`, `remember`, `toggle`/`open`
  и фича `agentkit.open` (секция view в палитре команд).
- `view.rs` — заголовок «Multi Agents» с командами (team chips) и вкладками Teams / Tasks /
  Agents / Browser / Settings, грид панелей чатов (бейдж роли, имя агента, статус-точка,
  модель, Dock/Maximize pane/Back to grid, лента сообщений prompt/reply/tool/notice/error/
  question, композер с Send), 5 layouts (`builtin.boss_left`, `builtin.boss_top`,
  `builtin.focus_boss`, `builtin.even_grid`, `builtin.cascade`), вкладки Tasks (колонки To do /
  In progress / Handed in / Waiting on you / Done), Agents (список агентов), Browser (сайты из
  snapshot) и Settings (Engine Mode Offline Test Mode (Free) / Live AI, Max Visible Chats,
  подсказки, заметка «Something to remember»).
- Точка входа: иконка куба в титлбаре (`titlebar-multi-agents`), пункт `sidebar-multi-agents`
  в сайдбаре (и в классическом, и в новом navigation list), команда `agentkit.open`.
- Движок: в `agentkit-engine` добавлены UI-команды `ThreadItems`, `Tasks`, `CreateTeam`,
  `AddAgent`, `Remember` и методы `Engine::{thread_items, tasks, create_team, add_agent,
  remember}`.
- Headless-снимки: `./run.sh --live --scene multi-agents --snap out.png --tree out.json`
  (и `--scene multi-agents-sidebar` с открытым сайдбаром); сцена создаёт in-memory команду
  «Shopping List» с Orchestrator, воркерами Frontend/Design/Backend/Tests, задачей и
  промптом, который fake-harness тут же отвечает.

## Как устроен split-dock

В форке `oobliterated.exe` док под композером (`draft-split-dock`) рисует **Rust-код
форкового десктопа**, который читает `plugin.olliecode` preferences и дёргает
`/_olliecode/*`. Плагин `olliecode` в форке регистрирует только:
- `titlebar-controls` (`sidebar.header`) — при `dockLayout === "tray"`;
- `bottom-tray` (`window.bottom`) — при `dockLayout === "tray"`;
- `sidebar-footer` (`sidebar.section`) — всегда;
- `split-dock` и `home-dock` — заглушки `return null` (их рисует Rust форка);
- страницу настроек `oobliterated`, 8 диалогов, поповер, 13 команд, 7 тем.

В апстриме слоты `new-session.composer.after` и `home.main` рисуются штатно, поэтому
Revanced добавляет второй плагин `oobdock`, который занимает эти слоты и повторяет
форковый док (те же группы кнопок и те же диалоги через команды `olliecode.*`).
Дефолт `dockLayout` в `init.js.psbc` — форковый `"split"` (нижний трей выключен).

Слот `new-session.composer.after` по имени относится к черновику, и апстрим вызывает его
только в `draft.rs`. В форке на Windows кнопки Shield / Auto JB / Updates всегда видны ещё
и в титлбаре (`titlebar-controls`), а на Linux с niri нативного титлбара нет — поэтому в
сессии док пропадал. Revanced дополнительно рендерит содержимое
`new-session.composer.after` под композером в `composer_dock_with` (для `Route::Session`,
если локация не missing и не free-limit), с той же шириной `session_view::style::dock_w()`,
что и композер.

## Usage, Leaderboard и What's new

- **Usage** (`apps/desktop/src/surfaces/usage/`, пункт сайдбара `sidebar-usage`, команда
  `usage.open`): агрегирует локальный журнал запусков Multi Agents (`agentkit_runs`:
  `tokens = input + output`, `cached = cache_read_tokens`, `cost = cost_usd`) по локальным дням
  и моделям — вкладки This week / This month / All time, You / Everyone, карточка Tokens +
  Days used (+ cached), полосы Models, Activity (Current/Best streak и 26-недельная тепловая
  карта) и Personal bests (Best day / Best week / Best month). В `agentkit-engine` добавлены
  `Db::usage_rows()` / `EngineCommand::UsageRows` / `Engine::usage_rows()`.
- **Leaderboard** (`sidebar-leaderboard`, команда `leaderboard.open`): тот же воркер, что у
  форка — `https://leaderboard.ojailbreaks.com` (переопределяется `OOB_LEADERBOARD_URL`):
  `GET /v1/board?period=day|week|month|all`, `POST /v1/join` (`{name}` → `{token}`, 409 —
  «That name is taken.»), `PUT /v1/days` с `Authorization: Bearer <token>`, `DELETE /v1/me`.
  Вкладки Today / This week / This month / All time, You / Everyone, форма Join/Leave, список
  rank / name / days / tokens; токен хранится в `$XDG_DATA_HOME/oobliterated/leaderboard.json`.
- **What's new** (`apps/desktop/src/shell/news.rs`, команда `news.open`): модалка с
  форковым чейнджлогом (13 релизов `2027.2.21.47` … `2026-12-20`, `assets/oob-changelog.json`,
  извлечён из `oobliterated.exe`), кнопка «What's new» в титлбаре (`titlebar-whats-new`).
- Headless-снимки: `--scene usage`, `--scene leaderboard`, `--scene news`
  (`build-artifacts/revanced-{usage,leaderboard,news}-headless.png`); live-проверка
  `--live --scene leaderboard --snap … --at 3` тянет реальную доску.

## Skill Vault (456 встроенных скиллов)

`apps/desktop/src/surfaces/skills/{mod.rs,view.rs}`, пункт сайдбара `sidebar-skills`, команда
`skills.open` / `skills.new`, сцена `--scene skills`:

- 456 скиллов из форкового vault (`oobliterated.exe`, расшифрованный ChaCha20-Poly1305 блоб
  вытащен из памяти форка) лежат в `assets/oob-skills.json`: id, title, description, category и
  полный `SKILL.md`. Жанры и счётчики совпадают с форком: Coding 125, UI Design 68, Web Design 48,
  Reverse Eng 52, Research 47, Write 43, Files 35, Game 38.
- Заголовок «Oobliterated Skill Vault», бейдж «Encrypted · Verified · 456 Skills», лаймовая
  кнопка «+ New Custom Skill», вкладки Browse / Added / Custom, поиск, чипы жанров (в Added
  пустые жанры скрываются), сетка карточек 3-в-ряд (иконка жанра, название, описание, звезда
  «Favourite skill», Add / Added / Remove / Edit).
- Детальная страница: «< Browse», иконка + название + «Version 1 · {жанр}», описание, панель с
  `SKILL.md` и прокручиваемым телом скилла, кнопки Add/Remove (или Edit/Delete для кастомных).
- Кастомные скиллы: редактор с названием и многострочными инструкциями, проверки как в форке
  (минимум 2 буквы/цифры, ≤64 KiB, нельзя занять id встроенного скилла, дубликаты по имени).
- Состояние (added, favourites, custom) — в `$XDG_DATA_HOME/oobliterated/skills.json`.

## Форковая косметика и сайдбар

- `apps/desktop/src/shell/view/oob_art.rs`: точечно-матричный радужный арх-вордмарк на странице
  New Session (`assets/oob-arch.svgpart`, 640×640, зелёное внешнее кольцо с радужными
  вкраплениями и белая внутренняя дуга), лаймовый слайм-маскот (`icons/slime.svg`, `ak-slime-body`
  + `ak-slime-eyes`, 72 px, нижняя часть панели) и снег — 90 точек через GPU `DotCycle`
  (мерцание, 8 Гц, замирает при reduced motion).
- Сайдбар: порядок как в форке — New session (с иконкой `+`), Home, Multi Agents, Usage,
  Leaderboard, Skills, Automations; в списке навигации тот же порядок.
- Appearance extras как в форке (точный порт по декомпиляции/рантайму форка, ключи и метрики
  из §6 handoff):
  - **Custom Themes** (`ollie-custom-themes-card`): заголовок «Custom Themes», описание
    «Build and save your own color themes — saved themes also appear in the main Theme picker above.»,
    6 пресетов (`ct-preset-Crimson Noir` … `ct-preset-Pure Obsidian`, свотч 10×10 r3, fill
    `preset.bg`, border `preset.accent`), строка `ct-name-row` (`ct-name-input` с accessible
    label «Theme name» и начальным значением «My Custom Theme», `ct-save-btn` «Save & Apply» /
    «Save & Apply Theme»), 4 строки цветов `ct-row-{bg,surface,accent,text}` (`ct-input-*`,
    начальные `#0c0d12`/`#14161f`/`#34d399`/`#f0f1f4`, свотч 18×18 r4), список `ct-saved-list`
    в обратном порядке (`ct-saved-{id}`, `ct-apply-{id}` Active/Apply, `ct-del-{id}` — иконка
    корзины 24×24). Валидация: пустое имя → «Enter a theme name first.», невалидный hex →
    «Use valid hex colors like #0d0e12 and #34d399.»; нормализация `#` (`fff` → `#fff`, регистр
    сохраняется); slug `custom-<slug>` (ASCII alnum lowercase, каждый прочий символ → `-` без
    схлопывания, обрезка краёв, пустой → 16 hex FNV-1a 64 от UTF-8 имени); замена
    существующего id на месте; успех → `Saved & applied custom theme "<name>".`; при удалении
    активной темы — откат на `oc-2` («oobliterated»). Пресет ставит имя и цвета, статус не
    очищает; Apply/Delete/тумблеры статус тоже не очищают.
  - **Custom Background (Image & Live MP4 Video)** (`ollie-wallpaper-card`): файловая строка
    `wp-file-bar` (по умолчанию «No custom background selected» + `wp-upload-btn` «Upload
    Image / MP4…» с zenity-диалогом «Choose background image or MP4 video» и фильтрами
    «Images & Videos» / «Images» / «Videos (MP4 / MOV / WebM)»; выбранное состояние — точка
    16×16, имя файла, бейдж «IMAGE» / «MP4 LIVE VIDEO», `wp-clear-btn` «Remove Background»),
    строки опций `wp-contrast-row` (Auto-Invert (Live)/Light Text/Dark Text), `wp-vis-row`
    (Clear/Balanced/Frosted/Subtle), `wp-blur-row` (Off/Soft/Glass); дефолты — Auto-Invert,
    Balanced, Off.
  - Статус — одна строка внизу `ollie-wallpaper-card` (11.5/500/lh16, цвет `p.accent`, только
    когда задана); пресет/Apply/Delete/переключатели её не очищают.
  - Токены кастомной темы (ровно 21 ключ, линейный RGB):
    `background-bg-{deep,base,layer-01,layer-02,layer-03,accent}`,
    `text-text-{base,muted,faint,accent,accent-hover,contrast}`,
    `icon-icon-{base,muted,faint,accent,accent-hover}`,
    `border-border-{base,muted,strong,focus}` (bg_deep ×0.72 dark / ×0.95 light, layer2/3
    +6%/+12% к lift, muted/faint mix 0.30/0.52 к bg, accent-hover +14%/+12%, border alpha
    0.16/0.09/0.26, focus accent 0.85, fallback `#14171c`, формат 6/8 hex); темы `custom-*` в
    пикере идут после desktop-тем и `olliecode:*`.
  - Хранение: `opencode.global.dat` › `olliecode.custom_themes` (JSON-массив `{id,name,bg,
    surface,accent,text}`) и `olliecode.wallpaper` (`{path,kind,visibility,blur,contrast}`,
    kind выводится из расширения при отсутствии/невалидности); старый `customThemes` из
    `rune.settings` больше не пишется/не читается. Рендер обоев (image/MP4, Auto-Invert,
    blur/overlay) — следующий батч, здесь UI + персист + файловый диалог.
- Настройка снега как в форке: Settings › Appearance → переключатель **Snow** («Let snow fall
  on the New Session screen.», `settings-snow` / `snow-switch`, по умолчанию включён).
  `Settings::snow` (`"snow"` в `settings.json`, `Settings::snow()` в `prefs.rs`), строка
  `PreferenceRow::switch` в `features/settings/src/pages/appearance.rs`, ключи
  `rune.settings.experimental.row.snow.{title,description}` в локалях `en`/`ru`; слой снега
  `oob_art::snow()` рендерится только при `s.settings.snow()`. Экспортируется в diagnostics
  и `app_control` как `"snow"`.
- `oobdock`: убран слот `home-dock` (`home.main`) — в форке на Home нет дока, док остаётся под
  композером черновика и в сессии.
- Тема по умолчанию — `olliecode:carbon-emerald` («oobliterated Carbon Emerald»), как в форке;
  7 curated-тем форка (`carbon-emerald`, `graphite-matte`, `warm-titanium`, `stealth-amber`,
  `arctic-steel`, `signal-olive`, `paper-light`) регистрирует плагин `olliecode` и они видны в
  конце пикера тем.
- Headless-снимки: `--scene draft`, `--scene home`, `--scene usage` →
  `build-artifacts/revanced-{draft,home,usage}-cosmetic.png`; `--scene settings-appearance` →
  `build-artifacts/revanced-settings-snow.png` (строка Snow), скрипт-клик по `snow-switch` →
  `build-artifacts/revanced-settings-snow-off.{png,json}` (слой `oob-snow` исчезает).

## Организация чатов (папки, пины, Previous chats, Accounts footer)

- `apps/desktop/src/shell/chat_org.rs`: состояние `ChatOrg` (пины `{id, color}`, кастомные
  имена, свёрнутые папки, `previousOpen`, `folderOverrides`, `folderChatOrder`, `folderSort`),
  `PinColor` (7 цветов: blue/green/orange/purple/pink/cyan/gray → Steel/Sage/Copper/Iris/Rose/
  Teal/Zinc, hex `#569bec`/`#4ab074`/`#db7c3d`/`#9f85e5`/`#d771a4`/`#00adbc`/`#9399a2`),
  `SortMode` (manual/updated/created/attention → My own order/Last used/Newest first/Needs you
  first), `DragState`/`DragTarget`, `sidebar_stamp()` (digest для пересборки региона сайдбара).
  Персист: `opencode.global.dat` › `olliecode.chat_org` (7 полей camelCase, как в форке).
- `apps/desktop/src/shell/view/sidebar/chats.rs`: Pinned chats (`pinned-chats-section`,
  `pinned-chats-header`), Projects header (`projects-header`), группы папок
  (`folder-grp-<path>`, `folder-hdr-<path>`, `folder-toggle-<path>`, `folder-sort-<path>`,
  `folder-new-<path>`, счётчик), строки чатов (`open-chat-<uid>`, статус-точка, unread,
  `open-chat-close-<uid>`), drag-and-drop (`chat-org-drag-ghost`, `chat-org-drop-line`,
  `chat-org-drop-folder-ring`), контекстное меню (Rename…, Pin with color, Unpin, Reset
  folder, Close tab, Close other tabs, Delete chat) и Previous chats (`previous-chats-section`,
  `previous-chats-header`, `previous-chats-list`, `prev-chat-<id>`, `previous-see-all`; бакеты
  Today / Yesterday / Last week / Older, метка возраста `Nd`).
- `apps/desktop/src/shell/view/sidebar/footer.rs`: хост-футер `plugin-sidebar-footer` с
  бренд-строками и слотом `sidebar-footer` (`sidebar_footer_slots` в `plugin_host/ui/slots.rs`
  отделяет футер от остальных `sidebar.section`).
- `crates/opencode-ui/src/{popover,popup}/mod.rs`: геометрия меню как в форке (`MENU` inset 4,
  radius 8, row radius 6, row gap 1; `LIST` radius 12; `CARD` radius 8; `SELECT` radius 10).
- Headless-проверка: `./run.sh --scene home --tab-layout vertical --script <script>.json --snap
  out.png --tree out.json --at 0.6 --size 1440x1600 --scale 1`; 17 сценариев (home, prev1, pin1–3, ctx1, sort1–3, read1,
  fold1, newchat1, drag1, ren1–2, openf1, acc1) сверены с эталонными деревьями форка
  (`~/.capy/work/chat-org/runs/*.tree.json`) — структура сайдбара и оверлеев совпадает,
  остались только шрифтовые ±1–3 px, предсуществующие отличия шапки сайдбара и
  time-relative метки Previous chats.
