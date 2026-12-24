# Pictures and film

> **24 December 2026: new plan, all six pictures and the film are new. The final files are not made yet.** Nothing to paste.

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

**Header and search picture.** Apple has taken these since 2026. I found the page but was not to open it, so the size in `shots.json` (1920 × 1080) is a guess and the tool refuses to make final files with it. Read the size on [Apple's page](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications/), put `w` and `h` into `shots.json`, and take "SIZE NOT CONFIRMED" out of the note. The frame adapts to any shape. Check also whether Apple wants the edges or the bottom free.

## Before the final run

1. The bugs in `src` are fixed. A changed rule can give another moment.
2. All drafts again. Look at every one at full size and at 115 px. Is a face, a hat or a word cut by an edge? `--only 3-hats --skip 1` takes the next moment that fits.
3. Header and search: the real sizes.
4. `npm run shots`, and commit `store/app-store` and `store/google-play`.

## App preview, 24 seconds

886 × 1920, 30 frames a second, H.264, stereo sound. Only what the game itself shows: no voice, no hand, no zoom. The game's own sound; most people see it muted, so every joke must work silent. The words are the game's own or stand in the strip at the top, as in the pictures.

| Seconds | Picture | Sound | Text (English / dansk) |
|---|---|---|---|
| 0 to 3 | He tiptoes to his door, key out. *Hic.* Over the roof; the house looks up | Steps climbing, hic | none |
| 3 to 6 | Hold: cheeks, red face, o slides forward. Let go, over a bin | Hum, hic | Hold it in. / Hold den inde. |
| 6 to 10 | A row of bins. He misses the pavement completely: 1, 2, 3, 4 | The stair that never arrives | none |
| 10 to 13 | A cone. It comes along. Another one. He walks on, much taller | Two cones greeting | none |
| 13 to 16 | New evening, the line on the pavement: "Power cut. The lamp posts are sorry." Black. *Hic*: the whole street for a moment. Black | Dark, hic | the game's own |
| 16 to 19 | Under Preben, shaking. Out on the other side. *Hic* | Hum starts to wobble, then hic | Not now. / Ikke nu. |
| 19 to 22 | The door, milk in his hand. The number falls: 40, 25, 11. *Hic.* Milk and man over the roof | Almost silent, then hic | none |
| 22 to 24 | "11 cm from the door." Hold on it | One step | none |

Poster frame: second 20, key close to the lock. The power cut and not the moon, because everybody gets that evening.
Not in the film: rare evenings, going home.
Google Play takes a YouTube link instead. Same film, or leave it out.
