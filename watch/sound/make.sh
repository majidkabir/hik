#!/bin/sh
# Makes the sounds of the watch into the file it is given. About half a minute.
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d); npx esbuild watch/sound/pack.ts --bundle --platform=node --format=esm --outfile="$T/pack.mjs" --log-level=error; node "$T/pack.mjs" "$1"; rm -r "$T"
