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
| 5 | **The game itself**, from very close: a thumb is down, so he holds it in. There is the bin | |
| 6 | Preben sleeps in the hammock | the hammock |
| 7 | He lies at the other end, about to have the hiccups | |
| 8 | 397 on a paper plane, he on top with his sock as a flag. Under it the game's own button | the tip of the plane |
| 9 | LOST, with him in picture 3. He reads it and does not know the man | |
| 10 | He flies over the house, into picture 1 | back to 1 |

The metres walk along below: 41 m, 42 m, 43 m, 397 m. Nobody has heavy eyelids or his tongue out, not even the 3: he must not look drunk here.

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
iPad: not in version 1. The game is one thumb and an upright phone. Google wants a caption to fill at most a fifth of the picture; ours is exactly the strip at the top.

**Header and search:** films now, see the end of this page.

## Films for 1.2

No mug in any of them. The game is not changed for it: `store-film.py` leaves the mug out of its own build only.

| Film | Size | Command | Best single frame |
|---|---|---|---|
| `all/search.mp4`, `search.png` | 2880 x 1920, 15 s, silent, loop | `python3 tools/store-loops.py search` | 2.6 s |
| `all/header.mp4`, `header.png` | 3840 x 1646, 15 s, silent, loop | `python3 tools/store-loops.py header` | 2.95 s |
| `en/preview.mp4`, `da/preview.mp4` | 886 x 1920, 22.6 s, the game's sound | `python3 tools/store-film.py` | 2.0 s |

Look first: `--sheet out.jpg --every 0.5 --wide 360` for a loop, `--safe` for only the part that is seen on every phone; `--sheet` for the preview. A change in a loop: `--from 3 --to 5` draws only those seconds again. Movement is in `tools/store-loops.ts`, the clock and the street in `tools/store-clock.ts`, the letters in `tools/store-letters.ts` (the same ones as in the pictures).

**Search: the search result has the hiccups.** One at a time.
0 he sits on the bar of the H. 0.4 it comes, he holds it, the H gives way. 1.55 everything stops. 2 to 3.1 one huge mouth, the I stands in it. 3.1 out at the top. 4 his hat comes down on the I. 4.8 to 9 the house looks for him, left, right, up at the hat, and goes. 9 in at the bottom, 10 back on the H. 10.6 the I throws him his hat. 11.8 the I has the hiccups, 12.7 the K, 13.6 the H with him on it. 15 nothing has happened.

**Header: they keep missing each other.**
0 the house tiptoes after him. 2.5 it opens the other door. 3.2 *hic*, she jumps to where he was. 4 door shut, she has got him. 5 she looks inside. 6 off after him, he is behind her. 8 back from the left. 9.4 now she holds it in. 10.6 she goes over him. 12 to 13 she looks everywhere but behind, and goes; he looks behind him, too late.

**Preview.** 0 to 4.2 over the roof. 8.4 hold it in, let go, five bins. 12.8 the metres walk along; 100 is late. 17 nearly: on his head on a bin. 22.6 further than ever, they dance, and then the bin.
Only for the special pages: on the main page it would push the K out of the search result.

## Apple Watch

`store/app-store/{en,da}/watch-1..7.png`, 422 × 514 (Ultra 3 and 4; Apple scales them down). Real moments of the watch's own engine: `HIK_SIZE=211x257 run hik.js <metres> <seconds> <seed> out-%d.png 15` (watch/test/build.sh), with a bundle in which `drawMug` is left out.
