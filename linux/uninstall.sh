#!/bin/sh
# Remove herdr-open and its file manager entries.

set -eu

data="${XDG_DATA_HOME:-$HOME/.local/share}"

rm -f "$HOME/.local/bin/herdr-open"
rm -f "$data/nautilus/scripts/Open in Herdr"
rm -f "$data/kio/servicemenus/herdr-open.desktop"
echo "Removed herdr-open and its file manager entries."
