# Review 2: playing it, and the code

23 December 2026. Reviewed: commit `7205951`, from a frozen copy; line numbers are from it. Same method and same limits as [review 1](game-1.md): no phone, no people, nobody listened.

**Verdict: not passed, but close.** Of 14 must fix, 12 are closed and two are half done (teaching, the fairness test). Two faults are new: the back button after a fall, and "Again" across the score.

| Aspect | Was | Now | Why |
|---|---|---|---|
| First minute | 5 | 6.5 | The thumb can be read and he gets mercy in every go. Whoever only taps still never gets past the first bin, and whoever copies the thumb 0.1 s late falls too. |
| Control feel | 9 | 9 | Unchanged. The finger that restarts now holds. Good. |
| Fairness | 7.5 | 8.5 | All ten deaths can be understood; the broken o under a lamp does it. 9 when the sign at the edge is there (5). |
| Fun and pacing | 6 | 8 | 4.9 s to the first danger, night 2 has rules and colours of its own. |
| Screens and edge cases | 6 | 8 | Pause, leaving, returning, resizing all right. Back and Escape after a fall are not. |
| Robustness | 7 | 9 | Nothing lost, nothing stuck, no console errors. |
| Performance | 6.5 | 8.5 | The lumps are gone. No higher before a phone has been measured. |
| Code quality | 8.5 | 8.5 | `session.ts` is a model of how to do it. `src/art` got denser. |
| Tests | 6.5 | 8 | The app layer is well tested. The fairness test still lets a broken solver through. |

## Repeated

| | Review 1 | Now |
|---|---|---|
| 40 newcomers who only tap, 8 goes: past the first door | 0 | **0**, median fall 25 m |
| Restart to first danger, median / slowest of 200 | 7.5 / 8.4 s | 4.9 / 4.9 s |
| The same while he is still learning | 7.5 s | 6.0 s, fine |
| Ten deaths he can understand | 8 | 10 |
| Steps over 8 ms on the way to 560 m | 3.3 | 0.1 (one of 35 ms, in the air over the house) |
| Near misses a minute, clumsy player | 0.5 | 1.3 to 1.6 |
| Pause while holding, lift, carry on | hic lost | still held, by touch and by app switch |
| Leave from the fridge, come back | silent for good | sound is back |
| Space behind a page | plays | nothing |
| Resize while paused | black | street is drawn |
| Walk 292 m, leave without falling | best stays 50 | 292, and `?dist=` leaves no trace |

Ten deaths, seeds 201 to 212 without 204 and 207 (both still walking after 150 s): bins 201, 206; lamps 202, 203, 209, 212; kerbs 205, 210, 211; washing 208. All four lamps showed the broken o while he held.

---

## Must fix

**1. The lesson still fails the two people it is for.**
*Who only taps:* the bin says sorry twice, he falls at 25 m, and the next go is the same. 0 of 40, in 8 goes.
*Who copies the thumb:* press and let go 0.1 s after the thumb does, and he falls on the first bin every time. The hold it shows (0.65 s) has a window of about 0.09 s to each side. That is too narrow for a first lesson.

*Change:* a mistake only counts once he has felt what holding does, and the thumb shows an easier hold.

```ts
// tuning.ts, FIRST:  shove: 5.5,  thumbHold: 0.85,  taught: 0.4   (seconds)
// run.ts, Session:   taught: boolean;   // has once held it in long enough to see what it does
// game.ts:37         taught: false
// game.ts, release(), before `const hic = release(run.body)`
if (run.body.holding && run.body.hold >= FIRST.taught) s.taught = true;
// first.ts:13, apologise() also gets `s` (step.ts:135)
if (run.touched && (s.taught || !run.first || run.body.x > FIRST.loop)) run.mercy--;
// visit.ts:67
if (run.touched && s.taught && v.door > 0) p.firstDone = true;
```

*Tried on a copy:* all 40 tappers reach the door in their first go, seeing the thumb at every bin on the way, and fall at 99 m, where mistakes count again. Of simulated learners who copy the thumb late and shakily (0.1 s, ± 0.08), 27 to 40 of 40 get past the door, depending on when they start to copy; before, 11 to 27. These are models, not people. Add the tapper as a test: past 60 m in the first go, `firstDone` still false.

**2. After a fall the Android back button never leaves the app.**
*See it:* fall, press back six times: pause, street, pause, street, pause, street. `Escape` also opens "Pause" over a fall.
*Where:* `src/app/session.ts:41` and `:74`.
*Change, tried:* in `stop()`: `if (screens.open || game.over) return;`. In `back()`: `if (!screens.open) { if (game.over) return false; stop(now); }`. Add "back after a fall leaves" to `session.test.ts`.

**3. "Again" is written across the score, on everybody's first fall.**
*See it:* 390 × 844, English, first fall ever, 1.2 s later: "16 m too far" runs into "Again". Danish just touches at 390 and is fine at 360 × 640.
*Where:* `again()`, `src/art/ground.ts:227`; the score is 54 px in `STYLE.score`.
*Change, not tried:* while there is a thumb, draw the `score` line at 44 px instead of 54. By my measuring that leaves room for three digits (he can fall for the first time at 160 m). Check both languages at 390 and 360.

**4. The fairness test stops too early to catch a broken solver.**
*See it:* let `past()` say yes to everything (`return [from]`). "Two hundred streets ... he does not fall" still passes. A way without touches ends at 0 s, so nothing is walked.
*Where:* `tests/long/fair.test.ts:28`: he is only played until `way.land`.
*Change:* after the last touch walk on, up to 2 s, until his front is past the last thing, and fail if he never gets there. Take 6 m off for a jogger, who comes towards him. *Tried:* it fails at once with the broken solver ("stopped at 6.0 m, before the lamp") and passes 40 streets with the real one.

**5. The sign at the right edge is not there yet.** Known, and being drawn. Until it is, `crossout` leaves 0.37 s to decide and the jogger 0.39 s (0.33 and 0.35 s at 900 m). `timeToDecide` already counts the sign, so the test says it is fine while the screen says nothing. Do not release without it. I have not seen it.

## Should fix

**6. Six in ten near misses are kerbs.** 51 of 86 in 60 walks, 41 of them under the washing, where a low hop is the only way. Red praise for the easiest thing in the game wears out. Leave `kerb` out in `clearance()` (`live.ts:111`), and try `NEAR.within` 0.45 so that the rest comes more than the 0.5 times a minute that would be left.

**7. Touching the street in a pause does nothing.** Only the strip carries on, and the street is now in full view under it. In `main.ts:60` carry on for any touch on the page that is not in the `footer`.

**8. Place 3 is still the quiet one.** 4.0 things in 10 s, between 5.9 and 5.2. `coneAgain` helped only after another cone. Try `coneSpare` 0.2, or let `lamp+barrier` come twice as often.

**9. The door at 60 m still has 10.2 s without danger:** 5.9 before the landing, 4.3 after. Shorten the part before it, in later goes only, so that the fixed first street stays as it is.

**10. `src/art` is harder to read than before.** 288 lines over 220 characters, was 254. `render()` is still one function. `noUncheckedIndexedAccess` is still off and `tools/*.ts` still unchecked. No player sees this; the next developer will.

---

## Closed since review 1

2 the thumb without text across it, 3 things in the gate, 4 pausing, 5 sound, 6 space, 7 resizing, 8 the record, 9 the o under a lamp, 10 the wait, 11 the lumps, 12 screens of 90 and 144 Hz (by its tests), 14 the app layer. Of the should fix: 16 night 2, 19 the best at the door, 22 the early restart, 23 two thumbs, 24 the restarting finger, 25 test walks, 26 the numbers, 30 and 31 the copy of the save, 33 the long tests.

**What I ran:** tests for session, marks, walk, app, and two of the long ones (3.5 min, passed). Not the full suite.

**To pass:** 1 to 5. Then five people who have never seen it. Everything about the first minute above is arithmetic until somebody's thumb has done it.
