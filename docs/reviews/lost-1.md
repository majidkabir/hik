# LOST poster, review 1

25 December 2026. Part B of docs/V11.md, branch `v11-lost`. By somebody who had not seen it being made, and who then changed it: the scores are for what is there now, so they are the reviewer's own work too.

| Funny, English | Funny, Danish | Funny, Persian | Picture | Page | Code |
|---|---|---|---|---|---|
| 8.5 | 8 | 8 | 8.5 | 8 | 8 |

**Verdict: good enough to merge, not a 9.** I would send the good ones to a friend, not any one that comes up. Not ready for a store before it has been built and held in a hand.

## How it was judged
420 played walks. Over 200 different posters a language came out of them. Read after the rewrite: 179 English, 198 Danish and 126 Persian. That is less than the 200 a language that were asked for; every line in the tables was read. Sheets at 300 to 520 px. The page in Chromium at 360x640, 390x844 and 820x1180; the street also at 320x568.

## What was changed
**Words**
- Half of the English and Persian middles and a third of the Danish said "{n} m too far". That is the score in the game; a friend in WhatsApp has never seen it. Now a distance from the door, or no number.
- The line the owner loved is back and comes often when he was sent for milk: "keep them. Bring the milk." (no "him", the name is a friend's), "behold endelig. Kom med mælken.", «خودش مال شما. شیر رو بیارین.» A test watches it.
- «اگه پیداش کردین» is back wherever it can be read, otherwise «پیداش کردین؟».
- Out: the cow, "not the first time", and lines that explained themselves.
- The words are about what is in the picture. Before, a poster could joke about a bin that nobody could see.

**Picture**
- Tighter frames: he fills them. Preben asleep on the wall has him beside him. After the hammock they shake hands; from the washing line he hangs.
- Persian title, Å, snow, duck prints and pegs no longer lie on frames or writing.
- `tools/lost-check.mjs` measures every line in the tables with a big number in it, not only those that happened to come up. `lost-posters.py --each`: one of each picture.

**Page**
- The upside-down poster turns round while somebody writes on it.
- A tap on the name selects it, so the first letter replaces the last name.
- "Send" pressed early draws what is missing first. Closing the share sheet is no error. With a full disk the text goes alone.
- The spoken description follows the name.
- The small poster hangs in front of the smoke from her chimney.

**Code**
- Two canvases, used again every time. Facts that no line used are gone.
- Android lends one folder of the cache, not all of it.

"Another one" stays: the same walk really gives another joke, it is the smaller button, and it asks for nothing.

## Checked
- `npm test`: 417 of 417. `npm run build`: fine. `tools/story-check.mjs`: the same output as main, letter for letter.
- Old saves open (test). iOS and Android project files read line by line: ids, regions, brackets, provider name and plugin versions fit together. The photo permission is asked for only by "Save Image" in the share sheet. The privacy manifest has the file reason that the filesystem plugin needs.

## Still weak
1. **Slow to fill.** On a processor slowed six times, without a graphics chip, the page is there in 0.05 to 0.13 s but the poster takes 2 to 3 s. Drawing it in steps did not make that shorter. Try an old phone.
2. The open page costs more than the settings page when nothing happens (about half of the time busy against a seventh, same setup). Cause not found.
3. The moon is half behind a house in some pictures. A bin that is only a word is a dull picture.
4. On the small poster in the street the ring of Å disappears into the frame.
5. A name with an emoji or Greek letters is in a plain font; on Linux it looks like Arial. The phones have better ones, not seen.

## Nobody has checked
- `tools/fun-check.mjs` against main: started, stopped, no result. The change in `src/core` only writes things down and draws no random number, so nothing should move, but that is reading, not measuring.
- Any build on iOS or Android, the real share sheet, a real keyboard, the Android back button, VoiceOver and TalkBack.
- The time from a tap to the next walk against 1.0. The path of the tap is not changed; it was not timed.
- A Dane and an Iranian who had no part in this. They should read fifty each.
