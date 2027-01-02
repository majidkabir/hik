# Hik on the Apple Watch, being tried out

The same rules and the same drawings as everywhere else. A watch has no browser, so the app brings a small JavaScript engine ([quickjs-ng](https://github.com/quickjs-ng/quickjs), MIT) and a canvas of its own.

- `src/` the watch's part of the game, and the bit of a browser that the drawing expects
- `native/` the canvas on Core Graphics (Cairo on Linux, for the tests) and the engine around the game
- `app/` the app itself: one screen, one finger, taps on the wrist
- `xcode/` adds the app to the Xcode project on the build machine; the iPhone's project stays as it is
- `test/` walks on Linux: `watch/native/quickjs.sh && watch/test/build.sh && /tmp/hik-watch/run /tmp/hik-watch/hik.js 600 30 77 /tmp/hik-watch/%d.png 200`

A watch has two cores. The next street takes far too long to make between two pictures, and its scenery too, so a second engine with the same bundle does both on the other core (`engine.c`: painter; `src/core/street.ts`: Planner; `src/art/backdrop.ts`: Helper). It comes out the same, to the pixel; `tests/planner.test.ts` walks both.

The picture itself has two threads as well: one thinks and writes down what to draw, the other one draws it on Core Graphics while the first already thinks about the next picture (`canvas.c`: the list).

The log has, every second: pictures a second, ms to think (middle, 95 of 100) | ms to draw (middle, 95 of 100). After a fall: the build, and the slowest moments as metres, ms since the picture before: thinking + drawing.

**Battery.** Every millisecond costs some. 1.16.0 took a Series 6 (battery health 70 %) from 100 to 82 % in 15 minutes. 1.16.1 took the same watch from 97 to 89 % in 10 minutes: a third less. Since then: where he will hiccup is asked four times a second and not for every picture (`believe` in src/core/marks.ts); the scenery is placed by `blit()` in native/canvas.c, because Core Graphics took half of its time for it; lines lose the points that lie on them anyway; and where nothing moves there are 20, then 12, then 10 pictures a second (`slow` and `still` in src/main.ts), 20 everywhere in Low Power Mode. A touch ends that at once.

## Sound

The phone makes its sounds while you play. A watch is too slow for that, so it brings them along: `sound/make.sh` runs the same code once, on the build machine, and packs the 700 or so sounds into one file (13 MB). `sound/names.txt` says which ones; after something new has got a sound, `sound/list.ts` writes it again.

Which sound comes when is decided by the very same `src/audio` as on the phone. It thinks it talks to a browser (`src/card.ts`); the other end is a small sound card in C (`native/sound.c`), with the same street, echo and limiter. It takes about 1% of a processor here. In silent mode the watch keeps quiet, unless it is switched on in the settings. The crown turns the watch's own volume.

`test/check.sh` walks through several streets with pictures and sound, and once more with the memory and the thread sanitizer.

To hear a walk on Linux: `HIK_SOUND=/tmp/hik-watch/sounds.bin HIK_WAV=out.wav /tmp/hik-watch/run /tmp/hik-watch/hik.js 20 60 7`.

## Tonight's street

The same as on the phone, and the same code: `src/app/board.ts` and `src/app/tonight.ts`. They ask for a browser; `src/net.ts` and `src/browser.ts` are as much of one as they need, `src/tonight.ts` draws the sign and the card, and says what is on the two pages. The network, the secret key (in the keychain) and the pages are native: `app/Line.swift`, `app/Pages.swift`.

Nothing is sent before somebody has said "That's me". A watch has a key of its own, so it is somebody else on the list than the phone.

A walk on a watch ends where the server says it ends, to the last digit: `test/check.sh` lets one be walked again.
