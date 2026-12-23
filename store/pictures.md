# Pictures and film

`python3 tools/store-shots.py` plays the real game with the test bot, stops at the right moment and writes the caption. Texts and sizes are in `shots.json`, the moments in `tools/store-shots.ts`. No phone frames, no claims, no slogans.

Google wants a caption to fill at most a fifth of the picture; ours is exactly the strip at the top.

## Six pictures

The first three are what people see in the search results, so they are: the control, the joke, the oddest thing.

| # | Moment | English | Dansk |
|---|---|---|---|
| 1 | Our street. Cheeks full, a bin ahead, x and o on the pavement | He has the hiccups. You hold them in. | Han har hikke. Du holder den inde. |
| 2 | High over his own roof, key in hand, the house looking up | He was nearly home. | Han var næsten hjemme. |
| 3 | Under the hammock, holding on | Do not wake Preben. | Væk ikke Preben. |
| 4 | The night with the cones, grandmother in the background | The hat has family. | Hatten har familie. |
| 5 | The margin: squared paper, and a bin that is only the word | Here the artist gave up drawing. | Her gad tegneren ikke tegne mere. |
| 6 | Sitting under the lamp post, red circle, the excuse | He has an excuse for every fall. | Han har en undskyldning til hvert fald. |

| Where | Size | Count |
|---|---|---|
| App Store, large iPhone | 1320 × 2868 | 6 in each language |
| App Store, medium iPhone (the one Apple requires) | 1206 × 2622 | 6 in each language |
| Google Play, phone | 1080 × 1920 | 6 in each language |
| Google Play, banner | 1024 × 500 | Hik over the roof, the house on its shoe, the word Hik. No other text. |
| Google Play, icon | 512 × 512 | from `tools/store-icon.py` |

iPad: not in version 1. The game is one thumb and an upright phone.

## App preview, 24 seconds

886 × 1920, 30 frames a second, H.264, stereo sound. Only what the game itself shows: no voice, no hand, no zoom. The game's own sound; most people see it muted, so every joke must work silent.

| Seconds | Picture | Sound | Text (English / dansk) |
|---|---|---|---|
| 0 to 3 | He tiptoes to his door, key out. *Hic.* Over the roof. | Steps climbing, hic | none |
| 3 to 7 | Lands. Hold: cheeks, red face, o slides forward. Release, over a bin. | Hum, hic | Hold it in. / Hold den inde. |
| 7 to 10 | The bicycles go down one by one. He walks across them. | Six bells | none |
| 10 to 13 | Under the hammock, shaking. Out on the other side. *Hic.* | Hum starts to wobble | Not now. / Ikke nu. |
| 13 to 16 | The cones catch it and hop | Small hics | none |
| 16 to 18 | The margin. He clears the word BIN. | Pencil steps | none |
| 18 to 22 | The door. The number counts down: 40, 25, 11. *Hic.* The house looks up, then behind it. | Almost silent, then hic | none |
| 22 to 24 | "11 cm from the door." Hold on it. | One step | none |

Poster frame: second 20, key close to the lock.
Google Play takes a YouTube link instead. Same film, or leave it out.
