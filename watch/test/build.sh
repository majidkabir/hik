#!/bin/sh
# Builds the Linux test program. QUICKJS: a checkout of quickjs-ng (watch/native/quickjs.sh). Needs libcairo2-dev.
set -e; cd "$(dirname "$0")/.."; Q=${QUICKJS:-native/quickjs}; OUT=${OUT:-/tmp/hik-watch}; mkdir -p "$OUT"
npx esbuild src/main.ts --bundle --minify --format=iife --target=es2022 --outfile="$OUT/hik.js" --log-level=error
gcc -O2 -w -D_GNU_SOURCE -I"$Q" $(pkg-config --cflags cairo) -o "$OUT/run" test/run.c native/engine.c native/canvas.c "$Q/quickjs.c" "$Q/dtoa.c" "$Q/libregexp.c" "$Q/libunicode.c" $(pkg-config --libs cairo) -lm -lpthread
