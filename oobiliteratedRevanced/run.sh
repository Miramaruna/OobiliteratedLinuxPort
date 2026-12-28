#!/usr/bin/env bash
# Запуск Revanced-десктопа (апстрим Rune + форковый плагин olliecode) с портированным форковым CLI.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$DIR/.." && pwd)"
PORT_DIR="$ROOT/linux-port"
BIN_DIR="$DIR/target/release-quick"
unset https_proxy HTTPS_PROXY http_proxy HTTP_PROXY ALL_PROXY all_proxy
unset OPENCODE_API_KEY
# CLI-обёртка и версия должны лежать рядом с бинарём десктопа (desktop ищет opencode-cli рядом с собой).
if [ -x "$BIN_DIR/opencode-desktop" ]; then
  cp -f "$DIR/opencode-cli" "$BIN_DIR/opencode-cli"
  cp -f "$DIR/opencode-cli.version" "$BIN_DIR/opencode-cli.version"
  chmod +x "$BIN_DIR/opencode-cli"
fi
export RUNE_DIRS_ROOT="${RUNE_DIRS_ROOT:-$DIR/home/rune}"
export XDG_DATA_HOME="${XDG_DATA_HOME:-$PORT_DIR/home/data}"
export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$PORT_DIR/home/config}"
export XDG_STATE_HOME="${XDG_STATE_HOME:-$PORT_DIR/home/state}"
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-$PORT_DIR/home/cache}"
exec "$BIN_DIR/opencode-desktop" "$@"
