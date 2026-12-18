#!/bin/sh
# npm run web:build
#
# Builds the browser version and zips it for itch.io, with index.html at the top:
#   releases/<version>/FAST_<version>_web.zip
set -e
cd "$(dirname "$0")/.."

VERSION=$(node -p "require('./package.json').version")
OUT="releases/$VERSION"
ZIP="$OUT/FAST_${VERSION}_web.zip"
# What itch.io accepts in one browser game.
MAX_FILES=1000

npm run build
FILES=$(find dist -type f | wc -l | tr -d ' ')
[ "$FILES" -le "$MAX_FILES" ] || { echo "web:build: $FILES files, itch.io takes at most $MAX_FILES" >&2; exit 1; }
# An address from the top of the server would leave the game's folder.
if grep -qE '(src|href)="/' dist/index.html; then echo "web:build: index.html has absolute addresses" >&2; exit 1; fi

mkdir -p "$OUT"
rm -f "$ZIP"
(cd dist && zip -qr -X "../$ZIP" .)
echo "web build: $ZIP ($(du -h "$ZIP" | cut -f1), $FILES files)"
