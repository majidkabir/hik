# ADR 001: the engine

23 December 2026, second version after `docs/reviews/architecture-1.md`. Status: **proposed**. It becomes a decision when two real phones pass `docs/PHONE-TEST.md`, before the store build.

## Decision

**No engine. TypeScript, Canvas 2D and WebAudio, wrapped by Capacitor.** Only `src/app/stage.ts` knows how a picture reaches the screen. If Canvas is too slow on a phone, the fallback is **our own small WebGL pen** behind `Pen` in `src/art/pen.ts`, not PixiJS.

Why, honestly:

1. **The web version must stay under 3 MB** (`PRODUCT.md`), and CI counts it uncompressed. This rules out Flutter, React Native Skia for the web, Godot and Unity, whatever they score. The first two draw with CanvasKit on the web: 7.3 MB in the npm build. Flutter ships its own build; I believe it is also over 3 MB, not checked.
2. **The drawing style.** Engines are good at moving finished pictures. Hik has none: every line is calculated again. The drunk tricks are drawn too, so full-screen effects are not needed. What engines sell, we would not use.
3. **It exists and looks right**, and nothing measured so far says it must go.

**Not a reason: "GPUs are slow at this".** The first version said so. It is true of PixiJS, not of GPUs (see Measurements).

## Scores

Out of 10, my judgement. A: my weights. B: the player first. C: a phone product where the web is a bonus. B and C are the reviewer's.

| | A | B | C | Canvas | Own WebGL pen | React Native Skia | Flutter | PixiJS | Godot |
|---|---|---|---|---|---|---|---|---|---|
| This look | 22 | 28 | 22 | 8 | 8 | 9 | 9 | 7 | 7 |
| 60 fps, battery | 14 | 20 | 14 | 7 | 7 | 8 | 8 | 5 | 7 |
| Touch to screen | 10 | 16 | 10 | 6 | 6 | 8 | 8 | 6 | 8 |
| One code base | 10 | 8 | 12 | 9 | 9 | 7 | 9 | 9 | 9 |
| Text source, CI, agents | 10 | 6 | 12 | 10 | 9 | 8 | 8 | 9 | 7 |
| Sound we calculate | 8 | 5 | 0 | 9 | 9 | 8 | 8 | 9 | 6 |
| Rules tested by bots | 8 | 3 | 0 | 10 | 10 | 10 | 8 | 10 | 6 |
| Size | 6 | 3 | 0 | 10 | 10 | 3 | 3 | 9 | 3 |
| Upkeep by one person | 6 | 5 | 16 | 8 | 6 | 6 | 6 | 7 | 6 |
| Licence | 3 | 2 | 4 | 10 | 10 | 10 | 10 | 10 | 10 |
| App Review | 3 | 4 | 10 | 7 | 7 | 8 | 9 | 7 | 9 |
| **Total A** | | | | **83.5** | 81.3 | 79.2 | 79.9 | 76.3 | 69.9 |
| **Total B** | | | | 78.5 | 76.9 | 80.5 | **81.9** | 70.3 | 72.1 |
| **Total C** | | | | 80.0 | 75.6 | 78.6 | **82.0** | 72.2 | 75.0 |

**The weights decide, not the scores.** Flutter wins B and C. With his own scores and weights A, the reviewer gets a tie (81.8 to 80.4 for the first four). So the table does not choose Canvas; the 3 MB rule does. **If the owner drops the web version, this choice must be made again.** Lower under A: Phaser 71.3, LittleJS/Excalibur/Kaplay 69.1, native twice 66.1, Unity 54.0.

**React Native Skia** (2.14, with `react-native-audio-api` 1.0; both MIT) was missing. Same language, `src/core` unchanged, native touch, Flutter's kind of drawing library, sound modelled on WebAudio. Against it: a heavier project, and a second way of drawing for the web. Flutter means a new language and almost 6,000 lines again.

## Measurements

The real game played by the bot, 390 × 844 at 2.5, Chromium 159, no GPU, busy machine. Median milliseconds of script per picture, three places.

| CPU | Canvas 2D | Own WebGL pen (reviewer's code, my rerun) | PixiJS |
|---|---|---|---|
| 1× | 0.7 to 1.2 | 0.8 to 1.0 | 3.8 to 5.0 |
| slowed 4× | 3.6 to 5.2 | 4.4 to 5.3 | 14 to 16 |

- **Why our pen is cheap:** `ribbon()` already calculates both edges of a line, and that is a strip of triangles. Not included: backdrop pictures, clipping, smooth edges. Those are the real work.
- **Filling in the shapes is not in this table.** By software it takes 37 to 73 ms, which says nothing about a phone. Cost follows pixels, so sharpness is the lever.
- **Hitches where a new place comes in:** usually 17 to 39 ms, but **one frame took 150.8 ms**. I left that out of the first version, and should not have. The reviewer also found four slow frames in a row, 31 to 130 ms, caused by the jagged clip in `split()`. A straight clip removed them.
- **Memory in kept pictures** (reviewer): 90 to 112 MB on a phone, 395 MB on a large tablet.

**Not measured:** any phone, GPU speed, touch delay, heat, battery, Low Power Mode, anything on iOS. Facts about other engines are from the npm registry, search titles and general knowledge.

## What we lose

About one picture of touch delay against native, by estimate; holds are still timed exactly. Cheap ripples over the whole screen. An editor and a community. A little safety under App Review guideline 4.2: small risk, since this is a real offline game.

## What has to happen

- **Before the phone test** (under way in the working copy, not checked by me). `src/app`: draw on every tick or every n-th, so that 90 Hz is even; Low Power Mode must not blur the picture. `src/art/backdrop.ts`: straight clip between places, next sky prepared early, kept pictures limited by megabytes.
- **After it:** benchmarks from `/tmp` to `tools/bench`; a test that every scene draws at most 400 shapes and uses no `filter`, `shadowBlur` or `getImageData`.
- `src/core`, `src/audio` and `src/content` do not change for this.

## Pass mark

Time between pictures in the last minute, read after 2 and 12 minutes at full sharpness: **typical at most 23 ms; 95 of 100 at most 1.5 times the typical; longest at most 50 ms.**

This follows the phone's own rhythm: 60 Hz gives 16.7 and allows 25, 90 Hz gives 11.1 and allows 16.7, or 22 and 33 if it draws every second tick. The old mark, 18 ms for everyone, failed that last case however even it was. In Low Power Mode typical may be 34 ms, since iOS is said to give pages 30 pictures a second.

## When we would change our mind

1. **A phone fails:** try sharpness 2. If that fails too, build the WebGL pen and test again.
2. **The pen fails too, or the web version is dropped:** try the street in React Native Skia and in Flutter on the same phone, then choose.
3. **Apple refuses it twice under 4.2:** the same.
