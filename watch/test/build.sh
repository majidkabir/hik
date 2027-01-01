#!/bin/sh
# Builds the Linux test program. FLAGS and NAME: for one with a sanitizer in it. QUICKJS: a checkout of quickjs-ng (watch/native/quickjs.sh). Needs libcairo2-dev.
set -e; cd "$(dirname "$0")/.."; Q=${QUICKJS:-native/quickjs}; OUT=${OUT:-/tmp/hik-watch}; mkdir -p "$OUT"
[ -f "$OUT/sounds.bin" ] && [ -f sound/index.json ] || sound/make.sh "$OUT/sounds.bin"
node build.mjs "$OUT/hik.js"
gcc ${FLAGS:--O2} -w -D_GNU_SOURCE -I"$Q" $(pkg-config --cflags cairo) -o "$OUT/${NAME:-run}" test/run.c native/engine.c native/canvas.c native/sound.c test/outside.c "$Q/quickjs.c" "$Q/dtoa.c" "$Q/libregexp.c" "$Q/libunicode.c" $(pkg-config --libs cairo) -lcrypto -lm -lpthread
