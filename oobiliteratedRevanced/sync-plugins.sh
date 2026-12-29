#!/usr/bin/env bash
# Копирует плагины из oobiliteratedRevanced/plugins/ в дерево апстрима (upstream/opencode-rune/plugins/),
# откуда их встраивает build.rs (embed_js_plugins).
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DST="$DIR/upstream/opencode-rune/plugins"
mkdir -p "$DST/olliecode/psbc" "$DST/oobdock"
cp -f "$DIR/plugins/olliecode/plugin.toml" "$DST/olliecode/plugin.toml"
cp -f "$DIR/plugins/olliecode/contributions.txt" "$DST/olliecode/contributions.txt"
cp -f "$DIR"/plugins/olliecode/psbc/*.psbc "$DST/olliecode/psbc/"
cp -f "$DIR/plugins/oobdock/plugin.toml" "$DIR/plugins/oobdock/init.js" "$DST/oobdock/"
echo "synced: $(ls "$DIR"/plugins/olliecode/psbc/*.psbc | wc -l) psbc + oobdock"
