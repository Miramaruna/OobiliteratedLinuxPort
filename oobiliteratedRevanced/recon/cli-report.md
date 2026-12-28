# CLI `/_olliecode/*` API (портированный форковый CLI, `linux-port/cli/`)

Источник: `linux-port/cli/chunk-twavwqsy.js` (основной бандл с olliecode-плагином).
Все маршруты регистрируются через `e.add("METHOD", "/_olliecode/...")` в серверном
плагине CLI; CORS-заголовки `access-control-allow-origin`/`allow-methods`/`allow-headers`
выставляются на OPTIONS.

## Маршруты (48)

### Аккаунты Freebuff / FreeCode / FreePi / Qoder
| Метод | Путь | Назначение |
|---|---|---|
| GET | `/_olliecode/freebuff` | статус/список аккаунтов Freebuff |
| POST | `/_olliecode/freebuff/start` | начать вход (device/login URL) |
| POST | `/_olliecode/freebuff/status` | опрос входа |
| POST | `/_olliecode/freebuff/switch` | переключить активный аккаунт |
| POST | `/_olliecode/freebuff/rotate` | ротация аккаунта |
| POST | `/_olliecode/freebuff/remove` | удалить аккаунт |
| POST | `/_olliecode/freebuff/logout` | выйти |
| GET | `/_olliecode/freecode` | статус FreeCode |
| POST | `/_olliecode/freecode/{start,status,switch,rotate,remove,logout}` |同上 для FreeCode |
| GET | `/_olliecode/freepi` | статус FreePi |
| POST | `/_olliecode/freepi/{start,status,switch,rotate,remove,logout,token}` |同上 + API-токен |
| GET | `/_olliecode/qoder` | статус Qoder |
| GET | `/_olliecode/qoder/usage` | использование Qoder |

### Egress / прокси / WARP / Tor
| Метод | Путь | Назначение |
|---|---|---|
| GET | `/_olliecode/egress` | конфиг + состояние egress, capabilities, proxyTest |
| POST | `/_olliecode/egress/config` | изменить конфиг egress |
| POST | `/_olliecode/egress/probe` | проверка выхода (probe) |
| POST | `/_olliecode/egress/rotate` | ротация IP/прокси |
| POST | `/_olliecode/egress/next-proxy` | следующий прокси |
| POST | `/_olliecode/egress/test-node` | тест одного узла |
| GET/POST | `/_olliecode/egress/test-proxies` | тест всех прокси |
| POST | `/_olliecode/egress/test-proxies/cancel` | отмена теста |
| POST | `/_olliecode/egress/warp` | Cloudflare WARP (connect/action) |
| POST | `/_olliecode/egress/clear-burnt` | очистить «сгоревшие» IP |
| POST | `/_olliecode/egress/clear-history` | очистить историю |
| POST | `/_olliecode/egress/harvest` | сбор прокси |
| POST | `/_olliecode/egress/import-proxies` | импорт прокси |
| GET | `/_olliecode/egress/export-proxies` | экспорт прокси (`?workingOnly=1`) |

### Abliterated / лимиты / сессии
| Метод | Путь | Назначение |
|---|---|---|
| GET/POST | `/_olliecode/abliterated` | вкл/выкл abliterated (`?enabled=`, `?alwaysAdopt=`) |
| GET/POST | `/_olliecode/abliterated/content` | кастомный контент (`{reset:true}` / `{content:...}`) |
| POST | `/_olliecode/quick-reset` | быстрый сброс лимитов |
| GET | `/_olliecode/quick-reset/status` | статус сброса |
| POST | `/_olliecode/reset-limits` | сброс лимитов |
| POST | `/_olliecode/export-sessions` | экспорт сессий |

### Чаты (импорт/экспорт)
| Метод | Путь | Назначение |
|---|---|---|
| GET | `/_olliecode/chats/sources` | источники (локальные БД OpenCode/olliEcode) |
| POST | `/_olliecode/chats/export` | экспорт чатов |
| POST | `/_olliecode/chats/import-db` | импорт из SQLite-БД |
| POST | `/_olliecode/chats/import-json` | импорт из JSON |

## Файлы состояния (XDG data dir `opencode/`)
`freebuff-auth.json`, `freecode-auth.json`, `freepi-auth.json`, `olliecode-abliterated.json`,
`olliecode-auto-resume.json`, `olliecode-fingerprint.json`, `olliecode-proxy-stack.json`,
`olliecode-resume-request.json`, `olliecode-turbo.json`, `freebuff-wire/` (CA + wire),
`wire-xvmap.json`, `xvmap.json`, `device-key.json`, `installation.json`, `license.json`.

## Флаги окружения (OLLIECODE_*)
`OLLIECODE_FREE_EDITION`, `OLLIECODE_AUTO_ROTATE`, `OLLIECODE_AUTO_RESUME*`,
`OLLIECODE_FORCE_TOR`, `OLLIECODE_DISABLE_TOR`, `OLLIECODE_DISABLE_WARP`,
`OLLIECODE_DISABLE_PROXY_STACK`, `OLLIECODE_REQUIRE_PROXY`, `OLLIECODE_FREEBUFF_WIRE*`,
`OLLIECODE_FREECODE_WIRE*`, `OLLIECODE_FREEPI_WIRE*`, `OLLIECODE_QODER_*`,
`OLLIECODE_TURBO`, `OLLIECODE_UA_SPOOF`, `OLLIECODE_SPOOF_*`, `OLLIECODE_CONTEXT_*`,
`OLLIECODE_COMPACTION_*`, `OLLIECODE_LICENSE_*`, `OLLIECODE_WORKSPACE_DIR`,
`OLLIECODE_TOR_BIN`, `OLLIECODE_WARP_CLI`, `OLLIECODE_SSH_BIN`, `OLLIECODE_WIREPROXY_BIN`,
`OLLIECODE_WGCF_BIN`, `OLLIECODE_FREEBUFF_CLI`, `OLLIECODE_FREEBUFF_PROXY`,
`OLLIECODE_QODER_PROXY`, `OLLIECODE_FRESH_*`, `OLLIECODE_TEST_*`.

## Вывод
Серверная часть всех форковых фич уже есть в портированном CLI (48 маршрутов
`/_olliecode/*`). Форковый UI-плагин `olliecode` (извлечён из `oobliterated.exe` в
`oobiliteratedRevanced/plugins/olliecode/`) обращается к этим маршрутам — значит для
нативного десктопа достаточно собрать апстрим Rune с этим плагином и подключить
портированный CLI.
