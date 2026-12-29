#!/usr/bin/env bash
# oobliterated (Rune) — Linux port launcher.
# When the Revanced build exists it runs that desktop (upstream Rune + olliecode/oobdock plugins,
# fork palette, split dock, Multi Agents, fork branding); otherwise it falls back to the older
# local copy of the desktop binary beside this script.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT_DIR="$(cd "$DIR/.." && pwd)"
ROOT="$(cd "$PORT_DIR/.." && pwd)"
REVANCED="$ROOT/oobiliteratedRevanced"
if [ -x "$REVANCED/run.sh" ] && [ -x "$REVANCED/target/release-quick/opencode-desktop" ]; then
  exec "$REVANCED/run.sh" "$@"
fi
unset https_proxy HTTPS_PROXY http_proxy HTTP_PROXY ALL_PROXY all_proxy
unset OPENCODE_API_KEY
export RUNE_DIRS_ROOT="${RUNE_DIRS_ROOT:-$PORT_DIR/home/rune}"
export XDG_DATA_HOME="${XDG_DATA_HOME:-$PORT_DIR/home/data}"
export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$PORT_DIR/home/config}"
export XDG_STATE_HOME="${XDG_STATE_HOME:-$PORT_DIR/home/state}"
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-$PORT_DIR/home/cache}"
exec "$DIR/opencode-rune" "$@"
