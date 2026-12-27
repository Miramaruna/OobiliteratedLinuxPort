#!/usr/bin/env bash
# Установка oobliterated Linux-порта: ярлыки в меню, конфиг CLI, Wine-префикс.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT_DIR="$ROOT/linux-port"
APPS_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/applications"

echo "==> Ярлыки в меню приложений ($APPS_DIR)"
mkdir -p "$APPS_DIR"
for name in oobliterated-rune oobliterated-wine; do
  sed "s|@PORT_DIR@|$PORT_DIR|g" "$PORT_DIR/desktop/$name.desktop.in" > "$APPS_DIR/$name.desktop"
  chmod 644 "$APPS_DIR/$name.desktop"
done
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APPS_DIR" >/dev/null 2>&1 || true
fi

echo "==> Конфиг CLI (изолированный home в linux-port/home)"
CFG_DIR="$PORT_DIR/home/config/opencode"
if [ ! -f "$CFG_DIR/opencode.json" ] && [ -f "$HOME/.config/opencode/opencode.json" ]; then
  mkdir -p "$CFG_DIR"
  cp "$HOME/.config/opencode/opencode.json" "$CFG_DIR/opencode.json"
  if [ -d "$HOME/.config/opencode/node_modules" ]; then
    ln -sfn "$HOME/.config/opencode/node_modules" "$CFG_DIR/node_modules"
  fi
  echo "    скопирован ~/.config/opencode/opencode.json"
else
  echo "    пропущено (уже есть или нет ~/.config/opencode/opencode.json)"
fi

echo "==> Wine-префикс (Wayland-драйвер ввода — иначе не работает русская раскладка)"
PREFIX="$PORT_DIR/home/wine-prefix"
if [ ! -d "$PREFIX" ]; then
  if command -v wine >/dev/null 2>&1; then
    WINEPREFIX="$PREFIX" WINEDEBUG=-all wineboot -i >/dev/null 2>&1 || true
    WINEPREFIX="$PREFIX" WINEDEBUG=-all wine reg add 'HKCU\Software\Wine\Drivers' /v Graphics /t REG_SZ /d wayland /f >/dev/null 2>&1 || true
    echo "    создан $PREFIX (Graphics=wayland)"
  else
    echo "    wine не найден — пропущено (нужен для варианта под Wine)"
  fi
else
  echo "    уже есть: $PREFIX"
fi

echo
echo "Готово. Запуск:"
echo "  CLI / TUI:      $PORT_DIR/bin/opencode"
echo "  freebuff:       $PORT_DIR/bin/freebuff"
echo "  Нативный Rune:  $PORT_DIR/desktop/launch.sh"
echo "  Wine (форк):    $PORT_DIR/desktop/wine-oobliterated.sh"
