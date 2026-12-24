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

**Header and search picture.** 5244 × 2950, `store/app-store/en/header.png` and `search.png`.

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
