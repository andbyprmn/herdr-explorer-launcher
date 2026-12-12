#!/bin/sh
# Install herdr-open and add "Open in Herdr" to the file managers found.
# Safe to run again.

set -eu

here=$(cd -- "$(dirname -- "$0")" && pwd)
bin="$HOME/.local/bin"
data="${XDG_DATA_HOME:-$HOME/.local/share}"

mkdir -p "$bin"
cp "$here/../unix/herdr-open" "$bin/herdr-open"
chmod 755 "$bin/herdr-open"
echo "Installed $bin/herdr-open"

if command -v nautilus >/dev/null 2>&1; then
    mkdir -p "$data/nautilus/scripts"
    ln -sfn "$bin/herdr-open" "$data/nautilus/scripts/Open in Herdr"
    echo "Files (Nautilus): right-click > Scripts > Open in Herdr"
fi

if command -v dolphin >/dev/null 2>&1; then
    menu="$data/kio/servicemenus/herdr-open.desktop"
    mkdir -p "$data/kio/servicemenus"
    cat > "$menu" <<EOF
[Desktop Entry]
Type=Service
MimeType=inode/directory;
Actions=openInHerdr;
X-KDE-ServiceTypes=KonqPopupMenu/Plugin

[Desktop Action openInHerdr]
Name=Open in Herdr
Icon=herdr-app
Exec="$bin/herdr-open" %f
EOF
    chmod 755 "$menu"
    echo "Dolphin: right-click a folder > Open in Herdr"
fi

case ":$PATH:" in
    *":$bin:"*) ;;
    *) echo "Add $bin to your PATH to run herdr-open from a terminal." ;;
esac
