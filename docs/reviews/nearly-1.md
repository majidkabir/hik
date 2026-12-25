# Nearly is funny, review 1

25 December 2026. Part A of docs/V11.md, branch `v11-review`. By somebody who had not seen it being made, and who then changed it, so the scores are for the reviewer's own work too. Before, in brackets.

| Funny | Drawing | Fair | Words en / da / fa | Sound (measured, not heard) | Code |
|---|---|---|---|---|---|
| 8.5 (7.5) | 8.5 (7) | 8.5 | 8.5 / 8 / 8 (7.5) | 8 | 8.5 |

**Verdict: merge it.** The waltz and the headstand are among the best drawings in the game. The hole and the lamp post were the weak ones and are now jokes one can see. No score is a 9.

| Gag | Before | Now |
|---|---|---|
| waltz | 8.5 | 9 |
| belly | 8 | 8.5 |
| duckling | 8.5 | 8.5 |
| look | 6 saved, 9 when he goes | 8 saved, 9 when he goes |
| ear | 6 | 8 |

## What was wrong, and was changed
**Merge**
- **v11 never got the last two commits of `v11-nearly`**: section 18 of STORY.md, the parts on nearly in ART.md and SOUND.md, the long tests for somebody who has met everything, the test player who dances, all 26 wishes in `wish-check`. Merged here. Take this branch, or merge those two into v11.

**Drawing**
- With three hats, all of them were there twice in the headstand, one pile through the pavement.
- Her arm lay across his face in the waltz. They now hold his beer up between them.
- In The margin and in the power cut she was in full colour for as long as she danced, then blue again. Now she is in the pen of the place all the time.
- His feet went through the pavement at the end of two waltzes, his hand in the roll.
- "Quack." was written behind him, and "Morning!" behind the house on the evening `swapped`.

**Jokes**
- `belly`: four ways of lying there, then always the same way down. Now he goes on with it the other way up: walks, dives with full cheeks, does the splits, sleeps.
- `look`, saved: three faces that nobody could tell apart. Now hat over his eyes, lying down in the air, hat in hand.
- `ear`: way 0 was what every lamp post does, way 2 could hardly be seen. Now the whole post leaves the pavement, or its shade goes up without it.

**Words**
- "All five" was wrong when only two children are out. Out: lines that explain themselves. "They ducked. It runs in the family." / "Counted them twice. Got two numbers." / «دو بار شمردمشون. دو جور شد.»
- Danish that had been translated («Jeg nænnede ikke at sige det»). A Persian line that could be read as wind of another kind.
- Posters: birds, ducks and lamp post all "wanted a word". Now: "say sorry. In its other ear."

**Sound**
- The waltz was the quietest thing in its own scene; 4 dB up. The lamp post is heard when it lands.
- `python3 tools/audio-render.py nearly` renders all 17 ways. No clicks, no clipping, -19 to -22 LUFS; a visit at the door is -14.5.

## Is it fair?
Yes. An ordinary test player, 156 to 160 walks each:

| | middle walk | 95 in 100 by |
|---|---|---|
| tries | 396 m | 1945 m |
| always holds 0.1 s too short | 211 m | 850 m |
| always holds 0.2 s too short | 84 m | 439 m |
| hands twice as shaky (90 walks) | 111 m | 396 m |
| the same hold again and again, or half a hold at everything (90 walks) | 18 to 61 m | 84 to 114 m |

- After 127 belly, waltz, duckling and hole gags nobody fell within 2 s; the next thing was never nearer than 0.56 s. After `ear` 4 of 59 did (7 %, 1.4 % is usual). Few, but look at it.
- Signs, jogger and high ones can be seen and read in time, in the pictures looked at.
- `hard-check`: within the limits. Newcomer 174 m, ordinary 325 m in the middle, 1281 m at 95 % (limit 1312).

## Numbers I would change, and did not
1. `NEARLY.waltz.least` 0.15 to 0.3. The jogger now stops 0.4 of 100 ordinary players and 1.3 newcomers: less than a bin. She was one of the two that Majid named, but she need not be harmless. It also makes a waltz rarer, so better.
2. `NEARLY.patience`: 0.35 already from 600 m. The 95 % is 31 m from its limit, and chance alone moves it more than that.
3. `belly.help`, `KINDER`, `COMING`: leave them.

## Still weak
- For the first 0.15 s he is a hand's breadth above the barrier that he has bent.
- On the evening `swapped` all four waltzes are the same one.
- The saved hole is only a joke when the hic was big enough; after a tap it is over at once.
- `ear` happens nearly as often as `belly`. It is the smallest joke of the five.

## Nobody has checked
- Ears: any of the sounds, above all whether one hears a waltz.
- A phone, a thumb, or whether anybody laughs. The players are scripts.
- A Dane and an Iranian. All words here are by the reviewer.
- `npm run test:long`, `fun-check`, `story-check` and `wish-check` on this branch.
- Not every way on every evening: all 17 were looked at, on 1 to 4 evenings or places each.

Checked: `tsc`, `npm test` 448 of 448, `hard-check`, `lost-check` in three languages, build. After the last change (one Persian poster line) only `lost-check`, two test files and the build again. Pictures: /home/claude/shots/nearly-review/.
