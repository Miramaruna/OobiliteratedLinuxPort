#!/usr/bin/env bash
# Сборка Revanced-десктопа: синхронизирует плагины в дерево апстрима и собирает release-quick
# с форковым именем окна/продукта (`oobliterated`).
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$DIR/upstream/opencode-rune"

"$DIR/sync-plugins.sh"

export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$DIR/target}"
export GHOSTTY_VT_CACHE_DIR="${GHOSTTY_VT_CACHE_DIR:-$DIR/.cache/ghostty-vt}"
export CARGO_INCREMENTAL="${CARGO_INCREMENTAL:-0}"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-8}"
export RUSTUP_TOOLCHAIN="${RUSTUP_TOOLCHAIN:-1.99.1}"
export OPENCODE_RUNE_WINDOW_TITLE="${OPENCODE_RUNE_WINDOW_TITLE:-oobliterated}"

cd "$REPO"
cargo build --locked -p opencode-desktop --profile release-quick --offline "$@"
