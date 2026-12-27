#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT_DIR="$(cd "$DIR/.." && pwd)"
unset https_proxy HTTPS_PROXY http_proxy HTTP_PROXY ALL_PROXY all_proxy
unset OPENCODE_API_KEY
export WINEPREFIX="${WINEPREFIX:-$PORT_DIR/home/wine-prefix}"
export WGPU_DX12_PRESENTATION_SYSTEM="${WGPU_DX12_PRESENTATION_SYSTEM:-hwnd}"
export WINEDEBUG="${WINEDEBUG:--all}"
cd "$PORT_DIR/windows-payload"
exec wine ./oobliterated.exe "$@"
