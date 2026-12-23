# Review 1: the engine and the structure

23 December 2026. Reviewed: ADR 001 (20:14), and the code as it lay in the folder at 20:31 (since committed as `2523455`). Benchmarks were rerun on copies in `/tmp/hik-review`. Nothing in the project was changed.

## Verdict

**I agree with the choice, not with the reasons. Not passed yet.**

Keep TypeScript, our own drawing code and Capacitor for version 1. No engine I looked at earns a rewrite on the evidence we have. But "Canvas 2D is best" is not proven:

- The main argument (a GPU must cut every shape into triangles, so it costs four times more) is true of PixiJS, not of GPUs. I drew the same art with our own small WebGL pen for about the same script time as Canvas.
- The table does not settle it. With two other reasonable weightings and **the ADR's own scores**, Flutter wins both.
- No phone has been measured. Until then this is a good bet, not a decision.

I would overturn it if the phone test in must fix 1 fails. Then the next step is our own WebGL pen, not Pixi and not Flutter.

| Aspect | Score | Why |
|---|---|---|
| The choice itself | 8 | Right for version 1. Unproven on a phone |
| Reasoning | 6 | Reason 1 holds for Pixi only |
| Options considered | 6 | Two serious ones are missing |
| Measurements | 6 | Careful and honest about limits, but one outlier was left out and memory was measured and not reported |
| Weights and scores | 5 | They decide the result |
| Facts about engines | 6 | Mostly from titles, as the ADR admits. One size is for the wrong build |
| iOS web view, heat, fast screens | 4 | Low Power Mode, 90 Hz, heat and memory are missing |
| App Review | 7 | Small risk, fairly described |
| Code: folders and coupling | 9 | `core` knows nothing of drawing, sound or app |
| Code: contract | 8 | Clear. Five places are built in |
| Code: tests | 7 | Rules very well tested, drawing not at all |
| Ready for version 2 | 7 | A sixth place collides with a number already in use |

## What I measured

Same method as the ADR: 390 × 844 at 2.5, Chromium 159, no GPU, shared machine.

**1. Our own WebGL pen.** The real `src/art`, with each pen line sent as a strip of triangles and each filled shape cut by `earcut` again every frame. Everything goes into one buffer and one draw call. Median milliseconds of script per frame:

| | Canvas 2D | Own WebGL pen, everything included | PixiJS (ADR) |
|---|---|---|---|
| 1×, three places | 0.9 to 1.2 | 0.9 to 1.3 | 3.8 to 5.0 |
| 4×, three places | 3.1 to 4.8 | 3.8 to 6.2 | 14 to 16 |

- A later run on the newer code gave 0.9 against 1.5.
- It is about 7,000 triangles a frame, which is little for a phone. Hik came out right in a screenshot.
- Not included: backdrop pictures, clipping, and the smoothness of edges. Those are the real work.
- Why it is cheap: `ribbon()` in `pen.ts` already computes both edges of every line. That is a triangle strip. Canvas joins them into one outline and has to take it apart again.

**2. Filling-in is the hidden cost.** The ADR says so, but compares script time only. Its raw numbers for filling-in have a 95th percentile of up to 119 ms. By software that says nothing about a phone, but it means Canvas against Pixi was compared without the part where a GPU is good.

**3. Hitches between places.**
- The ADR reports 17 to 39 ms. Its raw file `seams.txt` also has one frame of **150.8 ms**, not mentioned.
- In the newer code the change from place 3 to 4 still has four slow frames in a row, 31 to 130 ms, in every run. No picture is built in them. The profile puts the time in `ctx.save()` inside `split()`, so the browser is waiting for its own filling-in.
- Replacing the jagged clip with a straight one removed all four, in two runs out of two.
- My first runs also showed frames of about a second. Those came from my test, which let work pile up. Ignore them if you see them in `/tmp`.

**4. Memory in offscreen pictures.** Main canvas not included.

| Screen | Peak |
|---|---|
| 390 × 844 at 2.5 | 90 to 112 MB |
| 1024 × 1366 at 2 (tablet, or the web version on an iPad) | **395 MB** |

iOS has a limit on all canvases together. Reports name [224 MB](https://developer.apple.com/forums/thread/112218); I believe newer systems allow more, but have not checked. The app is iPhone only, so this concerns the web version and Android tablets.

**5. Fast screens.** I ran the arithmetic of `due()` in `stage.ts`:

| Screen | Time between pictures |
|---|---|
| 60 and 120 Hz | 16.7 ms, even |
| **90 Hz** | **11, 22, 11, 22 ms** |
| 144 Hz | 14, 21, 14, 14, 21 ms |

## The table again

The ADR's own scores, other weights:

| Weighting | First | Second | Third |
|---|---|---|---|
| ADR | Canvas 83.5 | Canvas + GL 81.7 | Flutter 76.7 |
| **Player first** | **Flutter 79.9** | Canvas 78.5 | Canvas + GL 76.6 |
| **Phone product** | **Flutter 82.0** | Canvas 80.0 | Canvas + GL 77.0 |

- *Player first:* look 28, frame rate 20, touch 16, one code base 8, text source 6, sound 5, upkeep 5, App Review 4, bots 3, size 3, licence 2.
- *Phone product:* the web version is a bonus, and sound can be made at build time. Look 22, upkeep 16, frame rate 14, one code base 12, text source 12, touch 10, App Review 10, licence 4, the rest 0.

Three things tilt the ADR's table:
- **"Easy for us" is counted five times.** One code base, text source, bots, size and upkeep are 40 of 100 points.
- **Sound is scored too low elsewhere.** `src/audio` calculates samples in plain code and plays buffers. Any engine can play those, or files made at build time. Flutter should get about 8, not 4.
- **The 3 MB web limit is a hard rule, not 6 points.** CI counts uncompressed bytes. Under that rule Flutter's web build is out, whatever its total. That is the honest reason it loses, and it should be stated as one.

With my corrected scores and the ADR's weights: Canvas 81.8, own GL pen 80.8, Flutter 80.7, React Native Skia 80.4. That is a tie. My scores for the last three are judgement too.

## Missing options

1. **Our own WebGL pen** behind `Pen`, all in WebGL rather than Canvas copied into WebGL. See measurement 1.
2. **React Native Skia with `react-native-audio-api`.** Same language, `src/core` unchanged, the same kind of drawing library as Flutter, native touch, and a sound interface [modelled on WebAudio](https://docs.swmansion.com/react-native-audio-api/docs/fundamentals/introduction). It removes the ADR's "new language" and "no synthesiser" objections. Against it: a heavier project, and the web version would have to stay on Canvas because the library is too big.
3. Worth one line each: Defold, Cocos, libGDX, Compose Multiplatform. I do not expect any of them to win, since they either move finished pictures or mean a rewrite.

## Must fix

1. **Decide with a phone.** Status stays "proposed" until this is done, before the store build.
   - Phones: the oldest supported iPhone, and a mid-range Android with a 90 Hz screen.
   - Run `?bot=1&fps=1` for **15 minutes**, not five. Compare the last minute with the first (heat) and write down the battery loss.
   - Once more on the iPhone in Low Power Mode.
   - Change the pass mark. "95 % under 18 ms" fails every 90 Hz phone, because the cap itself makes 22 ms frames. Use: at most 5 % of frames longer than 1.5 screen ticks, and none over 50 ms after the first.

2. **Low Power Mode makes the picture blurred for ever.** `src/app/stage.ts`, `between()`.
   - iOS limits web pages to 30 pictures a second in that mode ([WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745), title only). The median is then 33 ms, over the limit of 20.
   - After two walks the sharpness is 1.5. It is saved and never goes up again.
   - Do not step down when the frames are slow but even: `if (median > 30 && slow < median * 1.15) return;`
   - Do not save the level. Start each session at 2.5, or try one step up on each start.

3. **Uneven movement at 90 Hz.** `src/app/stage.ts`, `due()`. The whole street slides past, so 11, 22, 11, 22 will be seen as shaking.
   - Measure the screen's tick over the first 30 callbacks. Draw every `n`th, with `n = Math.max(1, Math.round(tickRate / 60))`: 60 → 1, 90 → 2, 120 → 2, 144 → 2.
   - 90 → 2 gives 45 even pictures a second. If that looks poor on the phone, use 1 for anything under 110 Hz. I would start with 1.

4. **Straight clip between places.** `src/art/backdrop.ts`, `split()`.
   - Clip `a()` to `rect(-20, 0, bx + 24, c.h)` and `b()` to `rect(bx + 4, 0, c.w + 20 - bx, c.h)`.
   - Then draw the torn strip **on top**: one polygon down `L` and back up `R`, filled with `gridPattern`.
   - Use `edge(11, 5)` for `R`, so the strip always covers the join.
   - I tested the straight clips, not the strip on top.

5. **Limit memory by size, not by number.** `src/art/backdrop.ts`.
   - `reset(dpr, w, h)`: `this.q = Math.min(dpr, 2, Math.sqrt(2e6 / (w * h)))`. Phones keep 2. The tablet above gets 1.2, about 140 MB by calculation.
   - `keep()`: drop the oldest until the total is under 100 MB, instead of 20 pictures.

6. **Correct the ADR.**
   - Reason 1: "PixiJS cuts each shape again. Our own WebGL pen would not cost more script time. We do not build it now because Canvas is written, looks right, and no phone has shown a problem."
   - Say that the weights decide, and show the two tables above.
   - State the 3 MB web limit as a hard rule, and that CI counts it uncompressed.
   - "2.9 MB compressed" is the npm package with gzip. The same file is 2.3 MB with brotli. Flutter ships its own, smaller build; from memory about 1.5 MB. Look it up or drop the number.
   - Add the 150.8 ms frame and the memory numbers.
   - "When we would change our mind", step 1: replace "move the figures to Pixi" with "put our own WebGL pen behind `Pen`".

## Should fix

1. **Keep the benchmark.** The numbers behind the decision are in `/tmp` and will be gone. Move `drive.ts`, the recorder from `pixi.ts` and my `mesh.ts` to `tools/bench/`, with `npm run bench`.
2. **A test for the drawing.** No test imports `src/art`. Render each place, mode and trick into the recorder: nothing throws, at most 400 shapes, no `filter`, `shadowBlur` or `getImageData`. The broken `out` ending in `art-1.md` is the kind of fault such a test can be made to catch.
3. **Coming back from the background.** The system may throw away canvas contents. Add `canvas.addEventListener('contextrestored', fit)` in `stage.ts`; `fit` already clears all kept pictures. Test: open the camera and two games, then come back.
4. **Room for a sixth place.** `STORY.md` names one for later.
   - `places.ts:8` uses `6` for "properly drawn". Make it `PlaceId | 'tidy'`.
   - `% 5` is written in `art/index.ts`, `art/backdrop.ts` and `audio/index.ts`. Add `nextPlace?: PlaceId` to `GameView`, filled by `core`.
5. **`slopeAt` is a function inside `GameView`.** A view can therefore not be saved, replayed or sent to a worker. Add optional data (`hills?: { from: number; to: number }[]`) and move the formula to a shared helper.
6. **Old Android web views.** The build targets ES2022 and waits at the top level of `main.ts`. Capacitor accepts version 60 by default, which would show an empty page. Set `android.minWebViewVersion: 94` and `server.errorPath` to a small plain page.
7. **Save battery after a fall.** The picture is redrawn 60 times a second for as long as he sits there. After 3 s use 30.
8. **Touch delay.** Try `desynchronized: true` in `getContext` on Android, behind a test switch. Film both at 240 pictures a second. Keep it only if it is faster and does not tear.
9. **Very long lines.** 121 lines in `src/art` are over 300 characters. That does not fit a score of 8 for upkeep. Break up `render()` in `index.ts` first; it is one function that does everything.

## App Review

I agree that 4.2 is a small risk: a real game, offline, with haptics, and no sign of a web page. Guideline 1.4.3 (alcohol) matters more, and no engine changes that. The review notes already deal with it. Do not volunteer that it runs in a web view, and answer truthfully if asked.

## What is good

- `src/core` imports only the contract and one content table. It could move to any engine.
- `stage.ts` really is the only place that knows the screen. That is what makes a WebGL pen possible later.
- The touch uses its own time stamp, so a hold is right at any frame rate.
- The ADR says plainly what it could not measure. Most do not.

## Not checked

No phone, no GPU, no iOS. I read search result titles, not pages. Sizes and limits marked "from memory" or "I believe" need one look at the source.
