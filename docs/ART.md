# Hik: how it is drawn

**The paper was turned round.** One page of a squared exercise book, used from both ends: the near side of the street stands on the pavement, then he turned the paper round and drew the far side hanging from the top. What matters gets the effort (black cut-marker line, loud colour); what is far away gets one lazy zigzag. Where he did not colour, the squares show. Every place is the same street in another hand, and only the red pencil (x, o, centimetres, the ring round what hit you) is ever sober.

## Line rules
- One pen: a cut marker held at a fixed angle, so lines are thick one way and thin the other (`pen.ts`). It overshoots where it started. No even strokes, no perfect circles, no gradients, no soft shadows.
- Line on things that matter: 2.35 px at 390 wide. Backdrop lines are never black and never as thick.
- No white rims. The black line separates things from the backdrop; by day there is only a 1.5 px sliver of missed paper on one side, and in place 3, where black on black would vanish, a thin warm scratched rim.
- A hole (`undrawn`) is torn: white fibres, the page below, then near-black, with an ink blot on both sides. Dark in every place, never squares.
- The house answers on a butter-yellow slip pinned to the wall behind him (white in place 4), above the thumb, going by at the speed of the houses. The same slip hangs on the fridge.
- Lines boil on 9 drawings a second, at most 0.6 px. Calm: one drawing, no boil, no shake.
- Red `#cf1126` on the pavement means "this is true". Do not use it there for anything else.
- The strip 0 to 0.95 m behind the pavement line stays one quiet tone, so obstacles stand out. Pavement is light in every place.
- `boo` is the opposite of all this: ruler lines, brown and grey, empty sky, the far side gone.

## Places
| | Hand | Sky | Pavement | Loud | Lines |
|---|---|---|---|---|---|
| 1 Our street | marker | `#ffd23c` | `#d8c0f2` | `#ee4327` `#2c9a55` | `#8a2a16` |
| 2 Nearly our street | misprint, colour 0.1 m beside its outline | `#9fe8c8` | `#fdeb83` | `#5b86f5` `#ff86b4` | `#0f4a56` |
| 3 The hat's family | scratched out of black, one white stripe at one height | `#1d1757` | `#c8bbf6` | `#ff6a10` `#ffffff` | `#ffb067` |
| 4 The margin | ballpoint; only Hik has colour | `#fdfdf8` | `#d3e0fa` | none | `#1b36b0` |
| 5 Tomorrow | watercolour, no outlines | `#ffcfa6` | `#cfe2e8` | `#ffd45e` | none |

All in `PAL` in `places.ts`. Hik: pink `#ff8ab3`, hat `#ff5b04`, shoe `#2742e8`, sock green `#00884f`. The house: brick `#cf3a26`, roof `#24406e`, door `#0a8f57`, his other shoe.

## Lettering
`drawText(ctx, text, x, y, size, opts)` and `measureText(text, size, opts)` in `src/art/lettering.ts`. For pages use the font **Hik Hand** (400 and 700, three versions of each letter that take turns), made from the same strokes by `node tools/art-font.mjs` into `src/art/fonts/`. Smallest size 18 px.

## Pages (`src/art/ui.css`)
`import '../art/ui.css'`. Every target is at least 44 px.

| Class | |
|---|---|
| `.top` | small buttons, top right, on the far pavement. Buttons inside are `.icon` |
| `.page[data-screen=settings / fridge / pause]` | a page over the street. `header` with an `.icon` and `h1` first |
| `.rows` > `.row` | a setting. State in `b.on` or `b.off`; language buttons, the picked one `.chosen` |
| `.carry-on`, `.big`, `footer` | the pause page |
| `.facts`, `.door` > `.slip.house`, `.slip.hik`, `.slip.empty` | the fridge: paper from the house, paper from Hik, a lone magnet |
| `.unseen` | for screen readers only |

```html
<section class="page" data-screen="fridge">
  <header><button class="icon" aria-label="Back"><canvas></canvas></button><h1>The fridge</h1></header>
  <div class="facts"><p>7 of 41</p></div>
  <ul class="door"><li class="slip house"><canvas></canvas><canvas></canvas><p>You went over me.</p></li></ul>
</section>
```
In a slip, the first canvas is `sticker('magnet', 22)`, the second `sticker(gag or cause, 84)`.

## Stickers
Ids: the 12 gags, the 12 obstacles, `oneEye dejaVu words lean slipped`, `water sandwich`, `gear fridge pause play back`, `hik house x o magnet`, and `icon` (square, full bleed; any size).

## Gallery
`art.html` takes everything from the address, for example `?place=3&obs=cone@2:1,undrawn@4&hik=hold`, `?gag=lace&phase=tag&p=0.3`, `?place=5&fall=bonk&by=lamp`, `?stickers=icon&size=500`, `?ui=fridge`, `&hik=stumble`, `&calm`, `&run`, `&bench`. `tools/art-shots.py` makes contact sheets in `/tmp/hik-art`.

