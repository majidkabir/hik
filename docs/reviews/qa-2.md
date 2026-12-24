# QA 2: after the three waves

24 December 2026, on `ad3ce05` plus the changes below. Bots, scripts and pictures in headless Chromium. No thumb, no ear, no phone.

**Verdict:** 13 bugs fixed, 7 things open. No crash, no console error, no stuck sound or page, no save that breaks the game. One check is red, `fun-check`, and it was red before these changes.

## Fixed

| # | What the player saw | How found | Cause and cure | Test |
|---|---|---|---|---|
| 1 | Power cut: a hole was black in a black street. Fall into something nobody could see | Contrast of every thing in every evening | Its edge is chalked now (`ground.ts`, `index.ts`) | pictures |
| 2 | "remember pavement" could not be read in the dark, nor in The hat's family on washing day, with the glasses or when the artist sleeps | The same | Ink is chosen by how bright the paper behind it is | pictures |
| 3 | Let go between the gate and the doormat: the whole picture shrank by up to a third in one frame | Random players, every step compared with the last | The street widens during the flight (`camera.ts`) | `visit.test.ts` |
| 4 | "Somebody has tidied up" and "No hiccups tonight": it stuttered for as long as a new place came nearer. 121 and 297 slow frames in 40 s | Frame times by evening | Wanted pictures did not fit in the 43 MB and threw each other out in every frame. Now only what can be seen is wanted, and nothing is drawn under a tidy world that covers it. 1 slow frame each in 36 s (`backdrop.ts`, `index.ts`) | measured |
| 5 | Power cut: a bright blue puddle under the house | Pictures of the ending | A shadow without light | pictures |
| 6 | Home in the power cut: "Someone has to put the bin out." dark on dark | The same | Chalk (`home.ts`) | pictures |
| 7 | In the air when the horse got up: he dropped a metre in one frame | Random players | It waits under him until he is down (`rare.ts`) | random players |
| 8 | Phone that answers slowly at the start: the old save could be written over for good | Reading | The copy is not touched before it has been read; if it comes late it still counts (`phone.ts`, `main.ts`) | `phone.test.ts` |
| 9 | A half-written save on the phone hid the good copy | Reading | A broken one counts as none | `phone.test.ts` |
| 10 | Pause, or another app, in the first half second of a fall: a pause page over the fall | Reading | A fall cannot be paused (`session.ts`) | `session.test.ts` |
| 11 | A damaged save could leave ordinary evenings for ever | Reading `evening.ts` | The deck is dealt again | `evenings.test.ts` |
| 12 | `falls.by: "constructor"` in a save was believed | Reading | Only our own names | `app.test.ts` |
| 13 | `?trick=toString`, `?rare=toString` were believed | Reading | The same. Testing only | none |

## Open

| # | What | How bad |
|---|---|---|
| A | **`fun-check` fails:** a clumsy player waits 27 % of the time, allowed 25. The untouched `ad3ce05` gives the same 27, so `fun-1.md` (25 %) is out of date. I did not touch the limit or the gaps: that is a decision about the street, and moves the fairness proof | Decide |
| B | "No hiccups tonight": one long frame when the hiccups come back, 216 ms on this server. Once in a hundred goes | Small |
| C | Starting again within a second of a fall: one frame of 70 to 160 ms at 4 × slower. The next page is not ready so soon | Small |
| D | Up in the air when he comes to the door that the hand has drawn: he vanishes there. One go in a hundred | Small |
| E | "He turned round": writing in several lines is ragged on the left, on her slip too. Readable | Design |
| F | Snow: footprints run under the first line of writing at 320 and 390 px. Readable | Small |
| G | From `qa-1.md`: A (chalk line through writing), C (`?dist=` at a door) and E (window on the shopping list) are still there | Small |

## What was done

- **Combinations:** 660 random games of 40 to 60 s in the simulation: every evening, trick and rare thing, four kinds of save, four kinds of player; no exception, no missing word, no number that is not one. 240 more went for home and were disturbed once: page, other app, back button, lost finger, second finger, in each phase of the ending. 160 got in. Nothing stuck, no page over the ending, home always kept.
- **The real build:** all 20 evenings with pause, both languages, calm, sound, music, vibration, turning and leaving at random moments. The save was unchanged by the test switches each time. The ending left at the key, in the lock, going in and in the dark, once with another size: went on, and said "0 m too far".
- **Old and damaged saves:** six by hand from every version of `saves.ts`, and 780 with one thing wrong or a piece cut out. All open and play.
- **Pictures:** 160 moments, 92 at 390 x 844 or larger, the rest at 360 x 640 and 320 x 568, and the ending in seven evenings.
- **Contrast:** x, o and the sleeping x stand out 3:1 along at least three quarters of their outline in 15 evenings and all places. So do the obstacles, but for three, judged by eye and left: bicycles and the kerb in The margin on the quiet evening, and the kerb in Tomorrow when the artist sleeps.
- **Speed, 4 x slower, 280 s of the real build,** before fix 4: middle 9 to 12 ms of script a frame, 95 % under 32, worst 159 and 215 after the start. Pictures at most 66 MB in all, the 43 MB shelf never over its limit.
- **Sound, 15 minutes:** at most 27 at once, back to 0 to 2 again and again, heap flat at 60 MB. Off, on, music, pause, leaving: right. A sound stopped by the system comes back by itself; while it is "interrupted" every touch tries again.
- **Words:** 155, all in both languages, none unused, none missing.

## Not done

- A real iPhone or Android phone. "Interrupted" was only pretended.
- The ending left during the last *hik* in the real build: the script did not get home that time. The simulation did it.
- Speed at 4 x slower was not measured again after fix 4.
- Fifty restarts in one row: 33 counted goes in 331 s of hammering, and 200 s before that not counted. Memory flat.
- Every frame compared with the one before it as a picture, as in `qa-1.md`. This time only place, size and height.
- Nobody listened.

## Tests

`npm test` 384 of 384, `npm run test:long` 52 of 52 (18 minutes, others using the cores), the build and `story-check` pass. `fun-check` fails, see A.
