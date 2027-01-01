#!/bin/sh
# Walks on Linux, in several streets, and looks for mistakes: pictures and sound as fast as possible, then with the memory and the thread sanitizer.
# Every walk also fails when it is silent. HIK_TWICE closes the game and opens another one.
set -e; cd "$(dirname "$0")/.."; export OUT=${OUT:-/tmp/hik-watch}; test/build.sh; export HIK_SOUND="$OUT/sounds.bin"
for at in "20 60 7" "620 60 3" "2500 60 11" "9000 60 5"; do "$OUT/run" "$OUT/hik.js" $at; done
HIK_LANG=fa "$OUT/run" "$OUT/hik.js" 20 30 2
FLAGS="-O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined" NAME=memory test/build.sh; HIK_TWICE=1 "$OUT/memory" "$OUT/hik.js" 20 40 7
FLAGS="-O1 -g -fsanitize=thread" NAME=threads test/build.sh; HIK_TWICE=1 HIK_EAR=1 TSAN_OPTIONS="suppressions=$PWD/test/clibs.txt" "$OUT/threads" "$OUT/hik.js" 20 20 7
unset HIK_SOUND
# He falls twice: the sign and the gear are there each time, and the settings are kept.
rm -f "$OUT/save.json"; HIK_SAVE="$OUT/save.json" HIK_STILL=1 HIK_SAYS="1 press 90 180;13 signs;14 press 90 150;30 signs;31 press 160 130;31.5 page;32 vibration;32.5 speak da" "$OUT/run" "$OUT/hik.js" 0 33 1 > "$OUT/signs.txt"; cut -c1-120 "$OUT/signs.txt"
test "$(grep -c '"sign":true,"gear":true' "$OUT/signs.txt")" = 2; grep -q '"title":"Settings"' "$OUT/signs.txt"; grep -q '"vibration":false,"language":"da"' "$OUT/save.json"
# Somebody walks on tonight's street, against a scoreboard of its own: the key, the ticket, the clock, and the same walk walked again by the server.
npx esbuild test/board.ts --bundle --platform=node --format=esm --outfile="$OUT/board.mjs" --log-level=error; node "$OUT/board.mjs" 8787 & BOARD=$!; trap 'kill $BOARD' EXIT; sleep 2
HIK_STILL=1 HIK_REAL=1 HIK_ASKS=1 HIK_BOARD=http://127.0.0.1:8787 HIK_SAYS="1 me;2 walk;3 press 90 180;24 press 90 40;25 page" "$OUT/run" "$OUT/hik.js" 0 26 5 | tee "$OUT/board.txt" | cut -c1-200
grep -q '"state":"shown"' "$OUT/board.txt" && grep -q '"rows":\[{' "$OUT/board.txt"
