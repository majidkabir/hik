# QA 1: hunting bugs

23 December 2026, on `c7644fa`, before wave 1 of `docs/FUN.md`. Nobody played with a thumb: bots, scripts and pictures in headless Chromium.

**Verdict:** 14 bugs found and fixed, 5 small ones open. No crash, no console error, no stuck sound. x and o told the truth on the street; over the house they did not, and now do.

**Hik on the right of the screen:** he stands at 14 % from the left everywhere on the street, never anywhere else. Only at a door he moves, softly, to 48 % and back in 1.5 s. No jump in 60 simulated players. It no longer looks like a bug to me, but the owner should look once more.

## Fixed

| # | What the player saw | Cause | Where | Test |
|---|---|---|---|---|
| 1 | At every door the old place, 17 % of the screen, and the torn edge vanished in one frame, in the middle of the joke | The place changed when Hik passed the door, not when the edge left the picture | `view.ts`, `backdrop.ts` | `edge.test.ts` |
| 2 | Holding while he flies over the house: x on the doormat behind him, o up to 2 m wrong and sliding | Marks used walking speed for a flight that has its own | `marks.ts` | `marks.test.ts` |
| 3 | Before and after a slope the hill was cut flat, then popped up when he reached it | Hills were only drawn while he stood in the trick | `ground.ts` | |
| 4 | The false twin vanished at the left while still in the picture | It was cleared away with the real one, 1.6 m too early | `live.ts` | `edge.test.ts` |
| 5 | Landed on a bin: Hik lay outside the picture, only the mug showed | He is always moved to the left of the thing. Now to the right when there is no room | `art/index.ts` | |
| 6 | After a fall over the jogger he was dragged along behind her | Same rule, but she keeps running | `art/index.ts` | |
| 7 | "Morning!" twice, across itself | The false jogger spoke too | `art/index.ts` | |
| 8 | On a slope the red ring crossed out "Sorry I'm late." | The text did not know the street was lower there | `ground.ts`, `art/index.ts` | |
| 9 | "40 cm" written across a hole | Nobody asked whether there was pavement | `art/index.ts` | |
| 10 | By touch, the pause button in a pause carried on and stopped again at once | The same touch was also a click on the button under the page | `main.ts` | |
| 11 | 320 px, Danish: the "Fra" of Rolige bevægelser cut off | Row wider than the screen | `ui.css` | |
| 12 | Settings could be scrolled by 8 px on every phone it fits | Header is 108 px, not 100 | `ui.css` | |
| 13 | On a desk the fridge handle hung at the edge of the window | Fixed to the window | `style.css` | |
| 14 | Next to 1: at 500 m the backdrop made ready the wrong end of the night | It counted from Hik, not from the place | `backdrop.ts` | |

3 and 5 to 13 were looked at again in pictures or by touch; no unit test can see them.

## Open

| # | What | How bad |
|---|---|---|
| A | The chalk line of the record can go through "73 cm from the door" | Small |
| B | A window under about 400 px high cuts the pause page. The app is upright only, so only on a desk | Small |
| C | Starting with `?dist=` at a door, or on night 2, writes the wrong place name | Testing only |
| D | The hit count of near misses, "Again" and the place name share one strip of pavement; one of them often gives way | Design |
| E | In The margin the window with the water stands on the shopping list | Drawing |

## What was done

- **Pictures:** 60 bot runs at 390 × 844, 360 × 640, 430 × 932 and 320 × 568, both languages, some with calm motion, nights 1 to 3; all 12 things walked into and landed on, night 1 English and night 2 Danish; all 12 jokes, 12 frames each, at two sizes; a pause at 15 kinds of moment at two sizes; all pages at five sizes with 25 of 41 on the fridge.
- **Things that pop:** every frame compared with the one before it, three walks of 100 to 120 s, tablet and small phone included.
- **Invariants:** 60 simulated players: jumps, kinks, things appearing inside the picture, every x and o against what then happened.
- **By hand, scripted:** touch, mouse, space, Escape, leaving with the finger down, two sets of 50 quick restarts, resizing ten times, nobody there for 9 minutes (nothing recorded).
- **Storage:** blocked, full, broken, nonsense and enormous numbers: the game runs, and nothing false is believed.
- **Sound, 7 minutes in real time:** at most 20 sounds at once, back to 0 again and again, 0 after falling asleep. Leaving and coming back, sound off and on: right.
- **Far:** memory flat at 35 MB to 1900 m on the screen; two simulated walks to 3200 m, never more than 9 things alive.

## Not done

- **No real phone.** At 6 × slower this server draws 3 to 4 pictures a second, which says nothing about a phone. The game then slows down instead of skipping, as meant.
- **How often sounds repeat** (`docs/SOUND.md`) was not measured again; `tools/audio-check.py` does that.
- The full fridge, 41 of 41; night 4 except in passing; the drawn game beyond 1900 m; music off in a real run.

## Tests

On a copy of `c7644fa` with only these changes the build passes, and so does every test of `npm test` (231 in one run; the last, the list of sounds in `audio.test.ts`, by itself against the types of `c7644fa`).

**The fairness proof is not a clean pass.** `npm run test:long`: 3 of 4 pass, among them the perfect player and every release 0.04 s early and late. The fourth, 200 streets, went over its time limit: 269 s, allowed 240, while others were using both cores. It reported no fall. Run it once more on a quiet machine before release.

On the main branch `npm run build` and one test in `audio.test.ts` fail since `50f0bc1`, because the new events (`bounce`, `big`, `startle`, `hatOn`, `hatLost`, `pavement`) have no sound yet. That is wave 1, not this.
