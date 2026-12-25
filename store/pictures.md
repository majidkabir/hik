# Pictures and film

> **24 December 2026:** all made. Pictures `npm run shots`, film `python3 tools/store-film.py`. GitHub → Actions → **Store page** sends them, with the texts, to App Store Connect. Only the header and search picture go in by hand.

`npm run shots` plays the real game with the test bot, stops at the right moment and looks at a part of it through a magnifying glass. The moment itself is not touched; only writing, x and o, and numbers are left out where they would be cut or get in the way. Captions and sizes are in `shots.json`, the moments in `tools/store-shots.ts`. No phone frames, no claims, no slogans.

Drafts: `python3 tools/store-shots.py --draft` (goes to `/tmp/hik-shots`, all sizes and both languages in about two minutes).

## Six pictures, one joke each

The first three are what people see in the search results. Under each draft sheet is the same row at 115 px wide. If you cannot see who the game is about there, the picture is not done.

| # | What you see | English | Dansk | The joke |
|---|---|---|---|---|
| 1 | High over his own house, key in hand. The house looks up | He lives here. | Han bor her. | He plainly does not |
| 2 | Only his face: red, cheeks full, eyes shut | He has the hiccups. You hold them in. | Han har hikke. Du holder den inde. | The whole control, and it is you doing it |
| 3 | Shot up from the lid of a bin on very long legs, four cones on his head | He went out with one hat. | Han gik i byen med én hat. | Count them |
| 4 | Blue night. A huge moon right over the roof, it has the hiccups too. HIK | The moon came down to have a look. | Månen er kommet ned for at kigge. | It wishes it had not |
| 5 | In the hammock, beside Preben. Preben sleeps | Do not wake Preben. | Væk ikke Preben. | Look where he is lying |
| 6 | Asleep against a bin, milk in hand. The house has come out and looks at him. Her slip: "Milk." | The house only asked for milk. | Huset bad bare om mælk. | He has got it |

The colours change from one to the next: green, orange, pink, night, mint, red.
3 is the evening "The hat has a birthday", 4 is a rare one. Both are in the game exactly like this.
Nothing here gives away that he can get home. Keep it so.

**The mug** is in the pictures because it is in the game. It is never in the middle, never mentioned, and in picture 2 the edge cuts through it. The icon has none.

| Where | Size | Count |
|---|---|---|
| App Store, large iPhone | 1320 × 2868 | 6 in each language |
| App Store, medium iPhone | 1206 × 2622 | 6 in each language. Upload both |
| App Store, header | **see below** | 1, no words, for both languages: over the roof, all of the house |
| App Store, search results | **see below** | 1, no words, for both languages: picture 3, seen from further away |
| Google Play, phone | 1080 × 1920 | 6 in each language |
| Google Play, banner | 1024 × 500 | Hik over the roof, the house, the word Hik. No other text |
| Google Play, icon | 512 × 512 | from `npm run icons` |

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
