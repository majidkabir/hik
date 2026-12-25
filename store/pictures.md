# Pictures and film

> **25 December 2026:** the App Store has a new gallery: ten pictures, one long street, ten languages. The brief is `docs/STOREFRONT.md`. Google Play still has the six old ones.

## App Store: ten pictures

`python3 tools/store-gallery.py` makes all hundred of them in a minute: `store/app-store/<lang>/iphone-6.9-01.png` to `-10.png`, 1320 × 2868, no alpha, about 1 MB. Languages: en da de sv no nl fr es it pt.

- **Look first:** `--look /tmp/x` (`--lang de`) makes `trio.png`, the search result with the first three at 115 px on white and on black, and `row.png`, all ten beside each other. `--only 4,5 --draft /tmp/x` makes some of them, smaller.
- Captions: `store/captions/gallery.json`. The tool makes each as large as it can be; `\n` there is a line break that stays.
- `tools/store-gallery.ts` is what happens, `tools/store-stage.ts` the paper, the street and the lettering, `tools/store-letters.ts` the big H, I, K (how to call them is at its top; the videos use them too). All of it is drawn by `src/art`. 4 and 5 are moments of a real run (`tools/store-moments.ts` plays until it finds them; App Review 2.3.3 wants to see the app in use). The street says nothing, because it would have to say it in ten languages.

| # | What you see | Goes on into the next |
|---|---|---|
| 1 | H. He holds it in, and the letter bends | |
| 2 | I. It comes out of his mouth; his nose is the dot | |
| 3 | K. He has flown into it. The house looks the other way and has his hat | |
| 4 | **The game itself**: off one bin and on to the next, and the metres below | half of the 7 |
| 5 | **The game itself**: a thumb is down, so he holds it in. There is the bin | |
| 6 | Preben sleeps in the hammock | the hammock |
| 7 | He lies at the other end, about to have the hiccups | |
| 8 | 397 on a paper plane, he on top with his sock as a flag. Under it the game's own button | the tip of the plane |
| 9 | LOST, with him in picture 3. He reads it and does not know the man | |
| 10 | He flies over the house, into picture 1 | back to 1 |

**No mug, no beer**, not even at an edge: a store picture has to suit age 4. `store-gallery.py` takes it out of the drawing code while it builds, also in 4 and 5.

## Google Play, and the wide pictures

`python3 tools/store-shots.py` plays the real game with the test bot and stops at the right moment. Captions and sizes are in `shots.json`, the moments in `tools/store-shots.ts`. Drafts: `--draft` (goes to `/tmp/hik-shots`). `npm run shots` makes these and the ten above.

| Where | Size | Count |
|---|---|---|
| Google Play, phone | 1080 × 1920 | 6 in English and Danish. The mug is still in them |
| Google Play, banner | 1024 × 500 | Hik over the roof, the house, the word Hik |
| Google Play, icon | 512 × 512 | from `npm run icons` |
| App Store, header and search picture | 5244 × 2950 | `store/app-store/en/header.png` and `search.png`, one for all languages. Old; the videos of the brief take their place |

iPad: not in version 1. The game is one thumb and an upright phone.

## App preview, 24 seconds

886 × 1920, 30 frames a second, H.264, stereo sound. Only what the game itself shows: no voice, no hand, no zoom. The game's own sound; most people see it muted, so every joke must work silent. The words are the game's own or stand in the strip at the top, as in the pictures.

| Seconds | Picture | Text (English / dansk) |
|---|---|---|
| 0 to 4 | Tiptoe to the door, key out. *Hic.* Over the roof; the house looks up | the house's own note |
| 4 to 8 | Hold, let go, and along a row of bins: 1, 2, 3, 4 | Hold it in. Let go. / Hold den inde. Slip. |
| 8 to 12 | The hat's family. One cone after the other comes along on his head | the game's own |
| 12 to 16.5 | Power cut. *Hic*: the whole street for a moment. Black | Hik |
| 16.5 to 20 | Under Preben, holding it. *Hic* on the other side | Not now. / Ikke nu. |
| 20 to 25 | In at the front, out at the back. "11 cm from the bed" | "You were home. For 0.8 seconds." |

Poster frame: 14.4 s, the moment the hiccup lights up the street, with the word Hik.
Not in the film: rare evenings, going home.
Google Play takes a YouTube link instead. Same film, or leave it out.
