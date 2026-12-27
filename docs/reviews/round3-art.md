# Round 3: what the eye gets (art direction review of 1.2.3)

Reviewed: the working tree on 26 December, served by vite, in headless Chromium. Nothing in the repo was changed. All pictures are in `/tmp/rev-art`.

**Verdict.** The street and the lettering are already at the level of the best small games. What holds the game back is not the drawing. It is that the three moments a player lives for (a new record, a near miss, the hit) are the quietest things on the screen, that the thumb cannot see how high a held hiccup will go, and that after a fall the hero sits in a corner behind buttons.

## How it was looked at

- **The real app by touch** (`s02_app.py`): after a fall, new record, record page, LOST poster, pause, fridge, settings, privacy. English, Danish and Persian at 390 × 844 (scale 3); English at 360 × 640 and 430 × 932; Persian also at 360 × 640.
- **The real rules, stepped by hand and drawn by the real art** (`sim.py`, `film.py`): bursts of 12 frames 50 ms apart for the hiccup, landing, walk, three falls, near miss, passing the record, two nearly-gags; full frames at 30, 300 and 1100 m, four evenings, five places, the first walk in three languages.
- **The picture board** (`gal.py`): poses close up, lids 1 to 5, the same obstacles in every place and night, the homecoming.

**Limits.** Headless Chromium reports no notch and no home bar, so the app screenshots are the case "no bottom inset" (most Android phones, iPhone SE). No real phone, no frame rate measured. The pause pose in the air, the rare things and most sights were not looked at. Lids were filmed on the picture board, not in a real walk.

## Scores

| # | Aspect | Score |
|---|---|---|
| 1 | Hik himself | 8 |
| 2 | Animation | 8 |
| 3 | Juice at the moments that matter | 6 |
| 4 | The street | 9 |
| 5 | Reading it at a glance | 7 |
| 6 | Screens and buttons | 7 |
| 7 | Lettering in three scripts | 8 |
| 8 | One hand | 8 |
| 9 | Unlike anything else | 9 |
| 10 | Overall | 8 |

1. **Hik himself: 8.** Close up (`poses.png`) he is a complete character: uneven eyelids, tongue out, blush, a plaster on the belly, two different shoes, and a sober version with level eyes and a bow tie. The drunkenness is in the face and the lean, not only in the mug. But on the phone he is 45 to 60 px tall of 844 (`v-walk46.png`), so most of that acting is never seen, and his walk is a jolly sway, not a stagger (`film-walk-r1.png`).
2. **Animation: 8.** Hold, release and landing are first class (`film-hic-r2.png`, `film-land-r1.png`): crouch, a stretch to 1.6 with the feet still down, the hat a beat late, a flat squash. The hole is a real laugh: he walks on nothing, looks at us, then goes (`film-misc-11.png`). The bin is good (`fall-bin-a.png` to `-d.png`). The lamp bonk and the hammock are two poses with a cut between them and no hit (`fall-lamp-a.png`, `fall-lamp-b.png`, `film-misc-00.png`). No shoelaces move anywhere.
3. **Juice: 6.** Lids have everything: star for two frames, scraps, numbers, a splash, a new face each time (`lids.png`). Nothing else does. A fall gets a 0.12 s freeze and the red ring, no star, no dust, no jump of the page (`fall-lamp-fullscreen.png`). A near miss is "16 cm" in 27 px at the left edge (`near-d.png`). Passing the record is a thin chalk line and an 18 px sentence (`record-pass-00.png`).
4. **The street: 9.** Three speeds (pavement 1, near houses 0.5, far side 0.26) and the far side hangs from the top. The five places are five different hands, not five palettes (`places-row.png`, `walk-300.png`). The evenings change the rules of the drawing: candles and chalk, footprints that stay, a pencil sketch, a moon with a face that jumps at a hiccup (`eves-a1.png` to `eves-a4.png`).
5. **Reading: 7.** Obstacles stand on a quiet wall strip and read in every place and in the dark (`read-places-band.png`, `read-nights-band.png`). Two gaps. The hold looks the same from 0.1 to 0.9 s at phone size, so the thumb cannot see how high he will go (`hold1x.png`). Things worth taking (water, sandwich, milk) are 10 to 14 px and carry no common sign.
6. **Screens and buttons: 7.** Every page has an idea: things on the hall wall, doormats for languages, a brick wall for the poster (`v-pages-a.png`, `v-poster.png`). Every target measured is 44 px or more. After a fall the middle band is crowded while Hik is cut by the left edge (`v-rec-fall.png`). The fridge ends in 26 lone magnets over almost five screens (`v-pages-b.png`, third picture). There are faults at 360 × 640 and at the bottom edge (list below).
7. **Lettering: 8.** Persian is as good as English: joined, dotted, right-aligned, mirrored buttons, its own digits with legs (`write3.png`, `v-fa-rec.png`, `v-fa-poster.png`). Danish has its æ, ø and å. It loses points for the bold font's gaps ("Show of f", "Se t tings"), the fused "SAVNET", and Persian bold lines that touch.
8. **One hand: 8.** The street is one pen. The pages are a cleaner cousin: razor-straight polygons with an even border ("Off" boxes, `c-off-boast.png`) and fridge slips with a grey block shadow and no outline, while the same slip in the street has a marker outline and a pin (`c-fridge-slips.png`).
9. **Unlike anything else: 9.** Any frame is this game without its name: the street hanging upside down, squared paper showing through the cloud, the house in a shoe, the metres with legs (`v-walk46.png`, `near-d.png`).
10. **Overall: 8.**

## The three things that look weakest today

1. **The moments that matter are the quietest on the screen.** `record-pass-00.png`: the record is passed with a chalk line and "You got this far" in the smallest writing there is, half hidden under a digit's hat. `near-d.png`: the near miss is a small red number at the far left, where nobody looks. `fall-lamp-a.png`: the bonk has no hit in it.
2. **The thumb cannot see the hiccup it is holding.** `hold1x.png`: twelve frames of a hold at phone size; the first eight are the same picture. The height is decided in exactly that time. This is also where "the high obstacles are very hard" comes from.
3. **After a fall the hero is in the corner.** `v-rec-fall.png`, `v-poster.png`: slip, poster, show-off card, ring and house share the middle band; the card covers the lamp post; Hik is 50 px tall and cut by the edge. `safeb-row.png`: without a bottom inset the score stands in the kerb strip.

## The next level

Ranked by what the eye gains for the work.

**1. A new record is an event in the street.** Small, a day.
- *Sees:* as he crosses the line, paper scraps in the place's two loud colours burst from it, every window lights up for a second, the metres jump, and "Further than ever" is written large in red.
- *Why:* it is the one moment every player works for, and today it can be missed.
- *Build:* `ground.ts` `recordLine()` and the `record` text style (size 27, `#a80a1c`, never under the crew: `drawTexts` already knows the crew's hats). Scraps from `juice.ts` `scraps()`. Lights from the `isBig()` branch. Bigger `JOY` jump in `crew-walk.ts`. All of it left of him, nothing over what is ahead.
- *Check:* the `record-pass` strip. The frame 0.1 s after the line shows scraps and lit windows; the text is clear of the crew in all twelve frames.

**2. Every fall has a hit.** Small, a day.
- *Sees:* two frames of a star where he met the thing, the page kicks once, a few scraps, and on a bonk the hat pops off and the lamp head swings back.
- *Why:* the fall is seen more often than anything else. With a hit it is funny from the movement alone, also the hundredth time.
- *Build:* reuse `hit()` and `punch()` in `juice.ts`, called from section 5 of `index.ts` while `v.hitStop < 0.085`. In `hik.ts` `fallPose()`, give `bonk` and `woken` a recoil for the first 0.12 s (body back 10°, eyes `pop`) and one in-between before `sit()`. Calm: no star, no kick.
- *Check:* `fall-lamp` strip: frames 4 to 6 differ from each other and one shows the star. The same for the hammock.

**3. The held hiccup shows where it will go.** Medium, two days. A decision for the product owner, because it makes the game easier.
- *Sees:* while the thumb is down, a row of pencil dots grows from his feet along the arc he would fly if he let go now.
- *Why:* the player sees whether the arc clears the lamp instead of guessing. Hard parts become manageable without changing a number.
- *Build:* one optional field in `contract.ts`, `hik.up?: number`, filled in `core/view.ts` from `hicHeight(hold)`. Twelve dots drawn in `index.ts` between layers 2 and 3, in the pale colour of the place (`PALE`), the top one bigger. Twelve small fills a frame. Could fade out after the first 20 walks.
- *Check:* `hold1x` strip: the arc is longer in each of the first eight frames.

**4. A near miss is felt.** Small, half a day.
- *Sees:* the number is written half as big again, with a red measuring tick, and Hik wipes his brow for a moment while his hat lifts.
- *Why:* it is the reward for playing boldly, and it should reach the eye that is on him.
- *Build:* `ground.ts` `nearMisses()` (size 27 to 40, a double tick like the one at the door). `hik.ts`: a 0.4 s pose driven by `hatOff`.
- *Check:* `near-d.png`: readable when the frame is 300 px wide; his pose differs from walking in at least four frames.

**5. The face, big (bold).** A week.
- *Sees:* after a fall, a torn strip like the pause strip slides onto the empty pavement with Hik three times as large, looking at us, and the excuse is what he says. On a record he is proud in it.
- *Why:* the best drawing in the game is his face, and it is the size of a fingernail. The lower 35% of the screen is empty at that moment. It is also the picture people will screenshot.
- *Build:* a new `closeup.ts` that calls the pose code of `hik.ts` at scale 3 into a `Shelf` picture; drawn in `index.ts` after the red pencil. `ground.ts` `drawTexts()` moves the excuse beside it. One more figure, about 60 shapes, cached while he sits.
- *Check:* after-fall frame: his face 120 px wide or more; excuse and score readable; no overlap with the crew at 360 × 640.

**6. The after-fall screen put in order.** Medium, two days.
- *Sees:* nothing covers the thing that stopped him, the show-off card stands on the pavement row, the score stands above the kerb.
- *Why:* one look should say what happened, how far, and what can be tapped.
- *Build:* `boast.ts` `boastSpot()` (below the pavement line, right), `small.ts` `posterSpot()`, the score row in `ground.ts` (use `max(safeBottom, 18)`).
- *Check:* `v-rec-fall.png` and `safeb-row.png` again: the lamp post whole, no feet in the kerb strip at inset 0, in three languages.

**7. A fridge that makes you want the rest.** Medium, two days.
- *Sees:* missing slips are pale pencil outlines of what will be on them, in three groups, instead of a long column of magnets.
- *Why:* it is the only screen about the tenth day, and today two thirds of it says nothing.
- *Build:* `screens.ts` `fridge()`: `slip empty` gets `sticker(id, 84)` in a pencil-only mode (`stickers.ts`, the pen of the evening `bed`); `ui.css` groups and four to a row.
- *Check:* no screenful shows only magnets; the page is under three screens long.

**8. Landing dust and a shadow that tells the height.** Small, half a day.
- *Sees:* three pencil curls when he lands, and the scribble under him shrinks to a third at the top of a big jump.
- *Why:* weight on the way down, and a second way to read height.
- *Build:* `index.ts` line 86 (`1 - h.y * 0.16` to `1 - h.y * 0.28`, least 0.3); dust in `hik.ts` where `sinceLand < 0.3`.
- *Check:* `film-land-r1.png`: dust in the landing frame; shadow at the top half as wide as when walking.

## Plain faults

| # | Fault | Picture |
|---|---|---|
| 1 | No bottom inset: the score after a fall stands in the kerb strip; on the first fall "too far" and "زیادی" are squeezed against the thumb; Persian descenders run into the torn edge | `safeb-row.png`, `c-en-bottom.png`, `c-fa-bottom.png`, `c-fa360-bottom.png` |
| 2 | "You got this far" is covered by the hat of a digit | `record-pass-00.png`, frames 1 and 2 |
| 3 | Danish poster title: N and E of "SAVNET" are one blob | `c-da-savnet.png` |
| 4 | Bold hand: a gap before t and f reads as a space ("Show of f", "Se t tings", "Inds tillinger", "Fur ther") | `c-settings-headers.png`, `c-off-boast.png`, `v-rec-fall.png` |
| 5 | 360 × 640, pause: the metres touch the "The fridge" and "Settings" scraps, in English and Persian | `c-en360-pause-bottom.png`, `v-fa360-b.png` |
| 6 | 360 × 640, settings: the page is 746 px in a 640 px window; language names are cut at the fold and Privacy is out of sight, with nothing to say so | `v-360-b.png` |
| 7 | Persian privacy text: bold lines touch each other | `c-fa360-privacy.png` |
| 8 | Persian settings: the underline of "حریم خصوصی" goes through the letters | `v-fa-pages.png` |
| 9 | Persian counter at 10 m: the new digit runs in from the left, through the word "متر" (surely the same at 100 and 1000; not looked at) | `fa10-band.png` |
| 10 | Fridge slip "That was a spoon.": the picture is cut off on the right | `c-fridge-slips.png` |
| 11 | 430 × 932, poster: "Whose name?" lies across the frame of the picture | `c-430-poster-name.png` |
| 12 | After a fall the show-off card covers the lamp post and touches the red ring (390 and 360) | `v-rec-fall.png`, `v-360-a.png` |
| 13 | Record picture, scene "walks over their heads": the second dry line touches the red dare | `v-record-pages.png`, third |
| 14 | x and o are drawn on top of each other when they fall on the same spot | `record-pass-10.png`, frames 3 and 4 |
| 15 | To decide, not a bug: after a stumble the ring is round the lamp while the excuse blames the kerb | `fall-lamp-fullscreen.png` |

## Leave exactly as it is

- The hiccup: three hold drawings, the stretch, the flat landing, the late hat, the word left standing in the street.
- The lid chain, all of it.
- The hole: walking on nothing and the look at us.
- The five places and their second sets, above all The hat's family and The margin; the evenings dark, snow, bed and moon.
- The metres with legs, in both sets of digits, and the record pictures.
- The LOST poster page; the pause strip; the hall wall and the doormats in settings.
- The homecoming (`ends.png`): it is quiet on purpose, and right.
- The Persian hand. Do not replace any of it with a font.

## Pictures worth opening first

`v-walk46.png`, `places-row.png`, `eves-a4.png`, `poses.png`, `film-hic-r2.png`, `lids.png`, `fall-lamp-a.png`, `record-pass-00.png`, `near-d.png`, `hold1x.png`, `v-rec-fall.png`, `safeb-row.png`, `v-fa-rec.png`, `v-pages-b.png`.
