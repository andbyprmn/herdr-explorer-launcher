#!/bin/sh
# Remove herdr-open and the "Open in Herdr" app.

set -eu

rm -f "$HOME/.local/bin/herdr-open"
rm -rf "$HOME/Applications/Open in Herdr.app"
echo "Removed herdr-open and the Open in Herdr app."
