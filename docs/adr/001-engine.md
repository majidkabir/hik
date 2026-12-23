# ADR 001: the engine

23 December 2026. Architect. Status: proposed, to be confirmed by the phone test at the end.

## Decision

**No engine. The game stays TypeScript on Canvas 2D and WebAudio, wrapped by Capacitor.** This was the starting assumption; I tried to beat it and could not. One thing is added: `src/app/stage.ts` stays the only file that knows how a frame reaches the screen, so that a small WebGL pass (about 60 lines, no library) can be put behind it if we ever want to bend the whole picture. We do not build that pass now.

Why this game and not games in general:
1. **An engine is good at moving finished pictures. Hik has none.** Every line is an uneven shape, computed again each frame. A GPU engine must cut each one into triangles first. Canvas takes the shape as it is.
2. **The drunk tricks are drawn, not filtered.** In `STORY.md` section 3, double vision is a second obstacle without a shadow, the slope is a hilly pavement, and other wobble may move things by at most 0.05 m. The best argument for a GPU engine, full-screen effects, is not used by the design.
3. **Physics, scenes and asset loading** are what engines sell. We have our own tested rules, and no assets.

## Scores

Out of 10, weighted, total out of 100. The scores are judgement, informed by the measurements below. Code already written is not counted.

| | Weight | Canvas 2D | Canvas + own GL pass | PixiJS 8.24 | Phaser 4.3 | Tiny engine¹ | Godot 4.8 | Flutter + Flame | Unity 6 | Native twice² |
|---|---|---|---|---|---|---|---|---|---|---|
| Renders this look | 22 | 8 | 9 | 7 | 6 | 5 | 7 | 9 | 5 | 8 |
| 60 fps and battery | 14 | 7 | 6 | 5 | 5 | 5 | 7 | 8 | 6 | 9 |
| Touch to screen | 10 | 6 | 5 | 6 | 6 | 6 | 8 | 8 | 7 | 10 |
| One code base | 10 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 8 | 2 |
| Text source, CI, AI team | 10 | 10 | 9 | 9 | 8 | 8 | 7 | 8 | 3 | 5 |
| Synthesised sound | 8 | 9 | 9 | 9 | 9 | 9 | 6 | 4 | 6 | 7 |
| Rules tested by bots | 8 | 10 | 10 | 10 | 10 | 10 | 6 | 8 | 5 | 5 |
| Build size, web under 3 MB | 6 | 10 | 10 | 9 | 7 | 8 | 3 | 3 | 2 | 3 |
| Upkeep by one TypeScript/Java/Go developer | 6 | 8 | 7 | 7 | 6 | 5 | 6 | 6 | 4 | 3 |
| Licence and cost | 3 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 5 | 9 |
| App Review | 3 | 7 | 7 | 7 | 7 | 7 | 9 | 9 | 9 | 10 |
| **Total** | 100 | **83.5** | **81.7** | **76.3** | **71.3** | **69.1** | **69.9** | **76.7** | **54.0** | **66.1** |

¹ LittleJS 1.31, Excalibur 1.0, Kaplay 3001; best of the three. ² SpriteKit, plus a second game in Kotlin.

**Weights.** The look is pillar 4. Frame rate and touch come next, because the game is a held finger. One code base and text source decide whether one person and some agents can keep it alive. Licence and App Review are small because no candidate fails them.

**How firm is it?** Doubling look, frame rate and touch gives Canvas 80.1, Flutter 79.2. **If we dropped the web version and the synthesised sound, Flutter would win, 83.4 to 81.7.** It has the best drawing library for this art. It loses because its web drawing library alone is 2.9 MB compressed against our whole limit of 3 MB, it has no synthesiser, and it would be a new language. Pixi and Phaser never win.

## Measurements

Real `src/core` played by the bot, drawn by the real `src/art` (copied 19:42), 390 × 844 at 2.5, Chromium 159, no GPU, two shared cores. Milliseconds of JavaScript per frame, median (95th percentile), range over three places. For Pixi, the same shapes were recorded and handed to its `Graphics`, turn by turn with Canvas.

| CPU slowed | Canvas 2D | PixiJS, shapes cut again each frame |
|---|---|---|
| 1× | 0.8 to 1.2 (1.3 to 1.9) | 3.8 to 5.0 |
| 4× | 3.6 (5.2 to 7.9) | 14 to 16 |
| 6× | 5.5 to 8.6 (14 to 24) | 22 to 33 |

A frame at 60 fps has 16.7 ms. Pixi is about four times dearer here, and that is without its backdrop pictures. The comparison flatters Canvas somewhat: it passes the filling-in to another process, which this number does not contain.

- **Load:** 140 to 310 shapes and 4,100 to 8,500 points a frame. The screen is painted over about 2.6 to 4.5 times per frame. The rules take 0.1 to 0.3 ms.
- **Filling in, by software:** 37 to 73 ms. In place 3: 49 ms at sharpness 2.5, 29 at 2, 19 at 1.5. The size of the numbers means nothing for a phone, but cost follows pixels, so sharpness is the lever.
- **Canvas as a texture:** one 8 MB copy per frame, 7 to 12 ms by software. This is the price of the hybrid. It buys an effect the design does not use, so it comes second.
- **Hitches:** the first frame takes up to 115 ms. Where a new place comes in, one frame took 17 to 39 ms at 1×, so well over 100 ms on a slow phone. The artist has since cut the houses into 2 ms pieces; `buildSky` is still drawn whole at that moment (`backdrop.ts`, in `draw`).
- **Size, minified (gzip):** our game code 193 kB (81), Pixi, only the parts for a hybrid, 387 (109), Phaser 1,583 (427), LittleJS 683 (246), Excalibur 660 (171), Kaplay 188 (69), CanvasKit wasm 7,317 (2,939; the npm build, Flutter ships its own of the same library).

**What this machine cannot tell:** how fast a phone's GPU fills these shapes, the true cost of a texture copy, touch-to-screen time, heat, battery, and anything about iOS WebKit. Other programs were running, so single peaks are unreliable; a later run at 4× was too disturbed to use.

**Not checked at the source:** I read search result titles, not pages. Versions and licences of the npm packages are from the registry. Godot 4.8 (10 December 2026), Unity's terms, Flame, and the web sizes of Godot and Unity (several MB each) are from titles or general knowledge.

## What we lose

- **About a frame of delay** compared with native, by estimate. The rules do not suffer: a hold is measured from the time stamp of the touch, and the sound starts in the touch itself.
- **Bending the whole picture** cheaply. Tilting, sliding or scaling it is free with CSS on the canvas; ripples are not.
- **An editor and a community.** We have the gallery page and the bots.
- **Some safety at App Review.** Guideline 4.2 (minimum functionality) is used against wrapped websites. We have a real game, all of it in the app, offline, with vibration and no browser parts. Say that in the review notes.

## What changes in the code

| Folder | Change | Size |
|---|---|---|
| `src/core`, `src/content`, `src/audio` | Nothing | 0 |
| `src/contract.ts` | Nothing. `Art.render(ctx, …)` stays as it is | 0 |
| `src/art/backdrop.ts`, `places.ts` | Make `buildSky` a job like the houses and put the next place's sky in `ahead()` | about 20 lines |
| `src/art` (rule) | No `filter`, `shadowBlur` or `getImageData`. At most 400 shapes a frame. No single frame builds more than 4 ms of pictures | a test in the gallery's `&bench` |
| `src/app/stage.ts` | Sharpness steps 2.5, 2, 1.5. Go one step down if the median frame of the last run was over 20 ms. Only between runs, since it redraws the houses. Keep the result for next time | about 25 lines |
| `src/app/main.ts` | On 120 Hz screens draw every second frame. Saves battery; lines change 9 times a second anyway | about 5 lines |
| `src/app/testing.ts` | `?fps=1`: median, 95th percentile and worst frame on screen, for the phone test | about 20 lines |
| `ios`, `android` | Nothing | 0 |

For comparison: Pixi means a new `src/art/pen.ts` and backdrop (about 500 lines), then every drawing checked again. Flutter or Godot mean all of `src` again, almost 6,000 lines.

## When we would change our mind

Test: a mid-range Android phone about three years old and the oldest supported iPhone, `?bot=1&fps=1`, five minutes including places 3 and 5. **Pass: 95 % of frames under 18 ms at sharpness 2 or better, and no frame over 50 ms after the first.** Do this before the store build.

1. **It fails, and sharpness 1.5 does not save it:** first pose and redraw figures on twos into small canvases and only slide them in between. If that fails too, move the figures to Pixi, keeping the backdrop.
2. **The design wants the whole picture to ripple as part of play:** build the GL pass in `stage.ts`, switched on only while the effect runs.
3. **The web version is dropped, or it fails on iOS only:** reconsider Flutter. `src/core` is small, has no dependencies and has tests to translate.
4. **Apple rejects it under 4.2 twice** after a reply: the same.

Scratch code: `/tmp/hik-arch/bench` (not kept). Titles consulted: [Godot 4.8](https://www.linuxcompatible.org/story/godot-48-stable-release-putting-all-the-pieces-together-lands-december-10-2026/), [Unity pricing](https://unity.com/products/pricing-updates), [CanvasKit and skwasm](https://startdebugging.net/2026/09/canvaskit-vs-skwasm-for-flutter-web-in-2026/), [Phaser 4 renderer](https://phaser.io/news/2026/04/phaser-4-renderer-faster-cleaner-and-built-for-modern-games), [App Review 4.2](https://developer.apple.com/forums/thread/806726).
