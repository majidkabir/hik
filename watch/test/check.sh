#!/bin/sh
# Walks on Linux, in several streets, and looks for mistakes: pictures and sound as fast as possible, then with the memory and the thread sanitizer.
# Every walk also fails when it is silent. HIK_TWICE closes the game and opens another one.
set -e; cd "$(dirname "$0")/.."; export OUT=${OUT:-/tmp/hik-watch}; test/build.sh; export HIK_SOUND="$OUT/sounds.bin"
for at in "20 60 7" "620 60 3" "2500 60 11" "9000 60 5"; do "$OUT/run" "$OUT/hik.js" $at; done
HIK_LANG=fa "$OUT/run" "$OUT/hik.js" 20 30 2
FLAGS="-O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined" NAME=memory test/build.sh; HIK_TWICE=1 "$OUT/memory" "$OUT/hik.js" 20 40 7
FLAGS="-O1 -g -fsanitize=thread" NAME=threads test/build.sh; HIK_TWICE=1 HIK_EAR=1 TSAN_OPTIONS="suppressions=$PWD/test/clibs.txt" "$OUT/threads" "$OUT/hik.js" 20 20 7
