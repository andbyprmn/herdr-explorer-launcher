#!/bin/sh
# Install herdr-open and build the "Open in Herdr" app for Finder.
# Safe to run again.

set -eu

here=$(cd -- "$(dirname -- "$0")" && pwd)
bin="$HOME/.local/bin"
apps="$HOME/Applications"
app="$apps/Open in Herdr.app"

mkdir -p "$bin" "$apps"
cp "$here/../unix/herdr-open" "$bin/herdr-open"
chmod 755 "$bin/herdr-open"
echo "Installed $bin/herdr-open"

rm -rf "$app"
osacompile -o "$app" "$here/open-in-herdr.applescript"
echo "Built $app"
echo "Hold Command and drag it onto the Finder toolbar, or run it from Spotlight."

case ":$PATH:" in
    *":$bin:"*) ;;
    *) echo "Add $bin to your PATH to run herdr-open from a terminal." ;;
esac
