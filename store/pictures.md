# Pictures and film

`npm run shots` plays the real game with the test bot, stops at the right moment, goes closer than the game does, and writes the caption. The moment itself is not touched; only the writing and the x and o on the street are left out where they would be cut or get in the way. Captions and sizes are in `shots.json`, the moments in `tools/store-shots.ts`. No phone frames, no claims, no slogans.

**Not made yet.** The final run comes when the game is final. Until then: `python3 tools/store-shots.py --draft` (goes to `/tmp/hik-shots`).

## Six pictures, one joke each

The first three are what people see in the search results. Under each draft sheet is the same row at 115 px wide. If you cannot see who the game is about there, the picture is not done.

| # | What you see | English | Dansk | The joke |
|---|---|---|---|---|
| 1 | High over his own house, key in hand. The house looks up | He lives here. | Han bor her. | He plainly does not |
| 2 | Only his face: red, cheeks full, a hand over his mouth | He has the hiccups. You hold them in. | Han har hikke. Du holder den inde. | The whole control, and it is you doing it |
| 3 | Night, cones with faces, the giant grandmother behind | The hat has family. | Hatten har familie. | It does |
| 4 | Under the hammock, about to burst | Do not wake Preben. | Væk ikke Preben. | You can see it coming |
| 5 | Sitting against a bin, circled in red. The note: "I got talking to a bin." | He has an excuse for every fall. | Han har en undskyldning til hvert fald. | Read the note |
| 6 | The same as 4 on squared paper, but there is only the word PREBEN | This is also Preben. | Det her er også Preben. | Works because of 4, so keep the order |

**The mug** is in the pictures because it is in the game. It is never in the middle, never mentioned, and in picture 2 the edge cuts through it. The icon has none.

| Where | Size | Count |
|---|---|---|
| App Store, large iPhone | 1320 × 2868 | 6 in each language |
| App Store, medium iPhone | 1206 × 2622 | 6 in each language. Upload both |
| Google Play, phone | 1080 × 1920 | 6 in each language |
| Google Play, banner | 1024 × 500 | Hik over the roof, the house, the word Hik. No other text |
| Google Play, icon | 512 × 512 | from `npm run icons` |

iPad: not in version 1. The game is one thumb and an upright phone. Google wants a caption to fill at most a fifth of the picture; ours is exactly the strip at the top.

## Before the final run

1. All drafts again in both languages, all sizes. Look at every one at full size and at 115 px.
2. Is a face, a word or a note cut by an edge? `--only 3-hat --skip 1` takes the next moment that fits.
3. Picture 5: the excuse on one line in Danish.
4. Then `npm run shots`, and commit `store/app-store` and `store/google-play`.

## App preview, 24 seconds

886 × 1920, 30 frames a second, H.264, stereo sound. Only what the game itself shows: no voice, no hand, no zoom. The game's own sound; most people see it muted, so every joke must work silent.

| Seconds | Picture | Sound | Text (English / dansk) |
|---|---|---|---|
| 0 to 3 | He tiptoes to his door, key out. *Hic.* Over the roof | Steps climbing, hic | none |
| 3 to 7 | Lands. Hold: cheeks, red face, o slides forward. Release, over a bin | Hum, hic | Hold it in. / Hold den inde. |
| 7 to 10 | The bicycles go down one by one. He walks across them | Six bells | none |
| 10 to 13 | Under the hammock, shaking. Out on the other side. *Hic.* | Hum starts to wobble | Not now. / Ikke nu. |
| 13 to 16 | The cones catch it and hop | Small hics | none |
| 16 to 18 | The margin. Under the word PREBEN, holding | Pencil steps | none |
| 18 to 22 | The door. The number counts down: 40, 25, 11. *Hic.* The house looks up, then behind it | Almost silent, then hic | none |
| 22 to 24 | "11 cm from the door." Hold on it | One step | none |

Poster frame: second 20, key close to the lock.
Google Play takes a YouTube link instead. Same film, or leave it out.
