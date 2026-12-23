# Review 1: playing it, and the code

23 December 2026. Reviewed: commit `2523455`, from a frozen copy. All line numbers are from that commit. Others were changing the working tree meanwhile; where a fault seems to be in hand there, it says so. Nothing in the source was changed.

**Verdict: not passed.** The hiccup is a real idea and it already feels right in the hand. The first minute does not teach it, every new go starts with seven seconds of nothing, and the seams (pause, leaving the app, sound) break in ways a player will meet in the first week.

14 must fix, 20 should fix.

| Aspect | Score | Why |
|---|---|---|
| First minute | 5 | Funny in 3 seconds. But whoever thinks it is a jump button gets two hints and is then alone, for good. |
| Control feel | 9 | Answers in the first frame. Hold, red, shake and release can be read from his face. |
| Fairness | 7.5 | 8 of 10 deaths can be understood and avoided. Two under a lamp cannot: the o says "fine". |
| Fun and pacing | 6 | The door is a superb small game. Around it is much empty street, and after 500 m nothing new. |
| Screens and edge cases | 6 | Pages, Danish and 360 × 640 are good. Pause and coming back are not. |
| Robustness | 7 | No console error anywhere. Broken, full or garbage storage is no problem. Memory is flat. |
| Performance | 6.5 | Median 1 to 1.5 ms of script a frame, but the street is built in lumps while he walks. |
| Code quality | 8.5 | `core` is small, clear and separate. The app layer is where the bugs are. |
| Tests | 6.5 | 176 pass. The most important one cannot fail, and the app layer has almost none. |

## How it was tested

- Chromium with touch at 390 × 844 and 360 × 640, and a 1280 × 800 window. A stopped clock for exact frames, the real clock for latency and long play. No GPU, 2 shared cores, so **no number here is a phone's**.
- `createBot` with `CLUMSY`, also with slower reactions, and a player of my own who only taps. 40 to 200 walks each.
- The game object was made reachable from the page in my copy only.
- Full test suite once: 176 passed, 190 s. `story-check`: no problem.

**Touch to picture.** The first frame after the touch already shows the shut eye and the o. With the real clock the first new frame was done after 48 ms for a touch and 43 ms for a release (median of 14; worst 113, without a GPU).

**Long play.** Production build, perfect player, 11 minutes to 2841 m: heap 5.4 to 6.6 MB, levelling off. Listeners 42 to 54, no trend. No console message at all. Script per frame 1.0 to 1.7 ms median, 3.5 to 14 ms for the 95th percentile, worst 317 ms (first minute). Development build, clumsy player with falls: 5.8 to 7.2 MB in 8 minutes, then my own edit reloaded the page.

## Ten deaths

Clumsy player, seeds 201 to 212 without 204 (still walking) and 212. Nine frames each, from 1.9 s before.

| Seed | What happened | Could he see why? | Could he avoid it? |
|---|---|---|---|
| 201 kerb, 153 m | Short tap, landed in front of the kerb | Yes, the o lay in front of it | Yes |
| 202 kerb, 137 m | The same, with the next hic waiting | Yes | Yes |
| 203 `crossout`, 365 m | Held 0.49 s, needs 0.81 | Yes, the o lay inside it | Yes, but with 0.37 s to decide (20) |
| 205 cone, 219 m | Came down on it | Yes | Yes |
| 206 bin, 22 m | Held 1.25 s and walked into it | Yes, the x lay on the bin | Yes |
| 207 kerb, 428 m | Hopped too early | Yes | Yes |
| 208 hole, 226 m | Tap, landed on the rim | Mostly. A tap is too short to show an o | Yes |
| 209 lamp, 82 m | Let go under the lamp | **No.** The o lay well past it | Only if he knows already |
| 210 lamp, 87 m | The same, with a false lamp beside it | **No** | The same |
| 211 jogger, 451 m | Let go too late | Yes | Yes, 0.39 s to decide |

Seed 212 is a third lamp, the same way. The red ring and the takeoff x are the clearest "why" I have seen in this kind of game.

## The numbers behind the scores

| | |
|---|---|
| 40 newcomers who tap like a jump button, 8 goes each | **none** gets past the first door. Median fall 21 m |
| From a restart to the first thing that can end the walk | 6.3 to 8.4 s, median **7.5 s** |
| Without danger around the door at 60 m | 5.9 s before the landing, 6.5 s after |
| Around later doors | 3.6 to 4.4 s before, 4.0 to 5.5 s after |
| Things per 10 s: place 1, 2, 3, 4, 5 | 3.2, 5.6, **3.8**, 5.1, 6.1 |
| Things per 10 s: 500 to 1000 m, 1000 to 1500 m | 5.8, 5.9. Flat |
| `near` and `hat` together | 0.5 a minute. A practised player: 0.3 |
| Median walk, clumsy player reacting in 0.2 / 0.4 s | 48 s / 45 s. Also shakier: 30 s, and 22 of 80 are over in 15 s |

---

## Must fix

### The first minute

**1. The teaching stops at the first fall, whether he has learnt anything or not.**
*See it:* first run, tap 0.1 s at each bin. Both free mistakes are gone 2 s after each other, he falls at 24 m, and from then on there is no thumb and no mercy. A tap is exactly as high as his own hic (0.8 m), so nothing ever shows that holding goes higher.
*Where:* `src/core/ending.ts:37`, `src/core/game.ts:38`.
*Change:* remove `progress.firstDone = true` from `fall()`. In `missDoor()` (`visit.ts:66`), inside `if (counts)`, add `if (run.touched && v.door > 0) p.firstDone = true;`. Every go until he has reached the door at 60 m then has the fixed street, two free mistakes and the thumb. From the second go on, show the thumb at the first bin **before** he gets there: in `begin()`, if `first && s.progress.excuses.length`, call `showThumb` for the bin at 16.8 m. Update the test at `walk.test.ts:37` and STORY section 9.

**2. The only instruction in the game is written across.**
*See it:* first run, 8 to 12 s. "Sorry. I'll stand over there." runs through the dashed line and the arrow, and "Our street" lies under the thumb.
*Where:* `src/core/first.ts:25`, `src/art/ground.ts:212` (`y = c.ground + 74`), text row `note`.
*Change:* while `run.thumb` exists, write `shoved` above the wall on the house's kind of slip, or leave it out when the thumb is shown. While there is a thumb, do not draw `place`. The thumb needs the pavement for itself.

**3. Things that make room walk through the gate and into the house.**
*See it:* (a) first run, walk into the bin at 38 m twice. The kerb goes from 47 to 51 to 55 m; the gate is at 52. He has no hiccup of his own there, so he falls over it at 54.7 m, with or without holding. (b) Touch nothing for 20 s: a lamp stands in front of his door, and after it there is a second bin and a second kerb.
*Where:* `src/core/first.ts:20-24` tests only the first thing against the door; `goRound`, lines 38-44.
*Change, tried on a copy, both cases gone:*

```ts
// in the loop of apologise(), after the `break` line
if (other.x + FIRST.shove + other.w > door - GAP.beforeDoor) { other.away = true; continue; }
// in goRound(), instead of the line that moves the texts
run.texts = run.texts.filter(t => t.key !== 'shoved'); run.thumb = undefined;
for (const t of run.texts) if (t.style !== 'record') t.x -= by;
run.live = run.live.filter(q => q.x < b.x + by);
```

The second part also mends the record line: with a best of 100 m it stood at 35.5 m after one untouched round.

### Pause, leaving, coming back

The changes in 4, 5 and 6 (without `Escape`) were tried on a copy, and all three faults were gone.

**4. Pausing while he holds lets the hiccup out.**
*See it:* hold 0.5 s, press pause with another finger or switch app, lift. He is in the air while paused, and falls when you carry on. A phone call costs the run.
*Where:* `src/app/main.ts:52`; `src/app/input.ts:25` lets go on `blur`, which comes before `visibilitychange`.
*Change:* in `up`, first line: `if (screens.open) return;`. In `input.ts`, `blur` only sets `finger = NO_FINGER`; `main.ts` gets `window.addEventListener('blur', away)`. `carryOn(now, finger = false)`: if there is no finger, call `game.release()` after `loop.resume(now)`. The `pointerdown` path passes `true`; `press()` already keeps a hold that is there.

**5. The sound is gone for good after leaving from the fridge or settings.**
*See it:* fall, open the fridge, go to another app, come back, close the fridge, play on. The audio context stays `suspended` through every later touch.
*Where:* `src/app/main.ts:68`. `here()` does nothing while a page is open, and `back()` tells nobody.
*Change:* `function here(): void { if (screens.open && !game.over) return; audio.resume(); loop.start(performance.now()); }`

**6. Space plays the game behind a page.**
*See it:* desk, pause, click beside the paper, hold space: he fills up behind "Pause". Ten presses in settings make him hop.
*Where:* `src/app/main.ts:51`.
*Change:* in `down`, first line: `if (screens.open) return;`. `thumb.take` still works, because `carryOn` closes the page first. `input.ts` should also let `Escape` pause and carry on; now it does nothing while he walks.

**7. Turning or resizing while paused gives a black street.**
*See it:* pause, change the window from 390 × 844 to 400 × 800.
*Where:* `src/app/stage.ts:37` empties the canvas, `src/app/main.ts:90` does not draw while a page is open.
*Change:* draw once after `fit()`. The working tree now draws behind the pause strip, which should do. Check it.

**8. The record is only kept if he falls.**
*See it:* best 50, walk to 400 m, close the app. Best is still 50.
*Where:* `src/core/ending.ts:36` is the only place.
*Change:* add `bank()` to `Game`: `if (run.touched) progress.best = Math.max(progress.best, Math.floor(run.body.x))`. Call it and `remember()` in `away()`. `passedBest` is already kept apart, so the chalk line and "Further than ever" need the old best: keep that in the run (`run.bestWas`).

### Playing

**9. Under a lamp the o says "let go now", and that kills.**
*See it:* seeds 209, 210, 212. Under a lamp or Preben the o lies 2.2 m ahead, on free pavement. He lets go and hits his head. STORY says a death is never a mystery because of x and o; here the o misleads.
*Where:* `src/core/marks.ts:22-29`: `landing()` looks only at the ground.
*Change:* let `landing()` also test the hanging things in `run.live` with `touch()` on the way. Add an optional `bump?: boolean` to `Mark`. Draw such an o broken open at the top, with a short line over it (shape, not colour). Only for things that hang, or it plays the game for him. Add a test beside the others in `marks.test.ts`.

**10. "One more go" costs 7.5 seconds of nothing.**
*See it:* any restart. Drop 0.5 s, own hic after 2.6 s, gift kerb that cannot hurt, then the widest gap in the game. A clumsy walk is 48 s, so a sixth of it is waiting. The best one-touch games need two or three seconds.
*Where:* `GAP.early`, `GAP.slack` and `HIC.own` in `src/core/tuning.ts`; `gift()` in `src/core/stretch.ts:90`.
*Change:* once `firstDone`, a restart begins with 1.3 s already on his clock (`run.body.clock` in `begin()`, and the same start time for `ownHicAt` in `gift()`), and without `GAP.early`. The last part alone gives 6.6 s. Aim: first danger at 5.0 s or less, median of 200 streets, as a line in `story-check`. The first run stays as it is.

**11. The street is built in one go while he walks.**
*See it:* 16 m before every door a step takes 8 ms or more, 3.3 times on the way to 560 m. Building a stretch: median 11 ms, one in ten over 31, worst 114, on this server. A phone will need several times that: a visible stop, just as he deals with the last thing before the door.
*Where:* `src/core/step.ts:77` asks for `street.at(edge)`; `tryHop` and `passes` in `way.ts` are half the time.
*Change:* make `buildStretch` a generator that yields after every `put()`, also inside `dejaVu()`. `createStreet` keeps the unfinished one, `step()` moves it on once per step from the landing on, and `at()` finishes it if it is needed early. Same numbers in the same order, so the seed still gives the same street. Test: no step over 4 ms in 1500 m, on the CI machine.

**12. Uneven pictures on 90 Hz and 144 Hz screens.**
*Where:* `src/app/stage.ts:46-49`. At 90 Hz the gaps are 11 and 22 ms in turn. Many mid-range phones are 90 Hz.
*Change:* draw every n-th tick with a fixed n. `src/app/quality.ts` in the working tree does this and has tests. I read it and did not test it.

### Tests

**13. The most important test cannot fail.**
"Two hundred streets: there is always a way through" (`tests/street.test.ts:16`) checks that `s.ways` is not empty. `put()` never stores an empty one, so it never is. I made `past()` say yes to everything: still green.
*Change:* walk back from `s.ways[0]` through `before`, turn it into presses and releases, and play those on a real `Game`. If he falls, the test fails. Also run the perfect player for 60 streets instead of 25.

**14. Nothing tests the app layer, and that is where 4 to 8 were.**
*Change:* move the wiring of `main.ts` (pause, carry on, away, here, touch, save) into `src/app/session.ts`, which gets `game`, `audio`, `loop` and `screens` as arguments and touches no `document`. Test with fakes: hold then pause then lift; away from the fridge; space on a page; a second finger; a best kept without a fall.

---

## Should fix

### Fun

**15. Near misses hardly exist.** `HAT.near` is 0.08 m, and only sound answers. This is the cheapest thrill there is, and this game measures distances anyway. In `live.ts:94` leave out things that hang (a bent-down lamp is always 0.10 m away) and set `HAT.near` to 0.35: 2.4 to 2.9 a minute, tried. Then let the red pencil write "4 cm" beside the thing, as at the door. It needs the distance in the `near` event.

**16. After 500 m nothing happens.** Same twelve things, same density, speed almost flat, and night 2 looks like night 1 at a glance. A practised player walks 193 s and would see it all twice. One new rule for each place in night 2 would do more than any drawing: bins that sit up when he hics, a cone in a loaded pair, two joggers, a washing line with a bin under it. And let the house do something new at 500 m.

**17. Place 3 is a dip.** 3.8 things in 10 s after 5.6, in the place that brings the best idea (cones that catch it). Cause: `GAP.coneSpare` 0.35 on top of the slack. Try 0.15 when the thing before was also a cone.

**18. The door at 60 m has 12.4 s without danger around it.** Later ones have 8. Let the first thing after a door come 1.5 s sooner once that gag has been seen.

**19. A slip or 100 cm at the door has no sting, and 11 cm no reward beyond the sandwich.** Write the best so far beside the number when he misses it narrowly ("11 cm. Best: 9."). It is the strongest "one more go" in the game and is only shown on the fridge.

**20. Four things leave little time to decide.** From the first pixel on the screen to the latest touch: `crossout` 0.37 s (0.33 at 900 m), jogger 0.39 s (0.35), `barrier` 0.49 s (0.38), against 0.6 s or more for the rest. The generator's proof does not know what can be seen. Let `Pace` and `streetWidth` give this number in `story-check`, with a floor of 0.45 s. Easiest: let `crossout`, `barrier` and the jogger put a word or a shadow over the right edge 0.2 s earlier.

**21. After the first fall ever, nothing says "touch".** `again` is translated and never used. Show the pencil thumb, tapping, after 1.2 s, until he has restarted once.

**22. The restart is open after 0.35 s,** before the excuse is written out. Whoever was about to touch skips the joke and the reason. Try 0.6 s for `FALL.lock`.

### Touch

**23. Two thumbs in turn lose a touch.** Left down, right down, left up: the right one is ignored until it is lifted. `input.ts:12`: keep a list of fingers; when the first goes up and another is down, `up` and then `down` for the other.

**24. The finger that restarts does not hold.** Keep it down after a restart: nothing, not even after landing. `game.ts:44`: after `restart()`, set `run.finger = true` and call `press(run.body)`. A quick tap must then give no hic: only count it if he still holds at the landing. It fits what carrying on after a pause does.

### Code

**25. Test switches write in the real save.** `?dist=490` and one fall: best 494, also in the published build. `?bot=1` too. `main.ts:48`: do not save if `dist`, `trick`, `bot` or `boxes` is set.

**26. A comment that is not true.** `tuning.ts:1`: "Nothing else in src/core holds a number that a designer may want to change." `stretch.ts:29-30` (`GIFT_ROOM`, `ROOM`), `:38` (`+ 7`), `:103` (`+ 30`), `:131` (0.15, 0.4, 0.75), `ending.ts:20` (1.2, which is `TEXT.ahead`), `live.ts:61` and `:73`. Move them.

**27. Numbers in two places.** The house is 3.2 wide in `art/index.ts` twice and in `boxes.ts:21`. The pavement is at 0.715 in `art/index.ts:21` and 0.69 in `boxes.ts:6`, so hit boxes cannot be laid over a picture. `view.ts:62` leaves out `JOGGER.speed`, which is right only because it is 1. (That line has changed in the working tree.) `clamp`, `lerp` and `smooth` exist twice, `clamp` three times.

**28. `!` everywhere, for a rule that is off.** Turn on `noUncheckedIndexedAccess`. `core`, `app`, `content` and `audio` already pass; `src/art` has 210 places.

**29. `src/art` is hard to enter.** 254 lines are longer than 220 characters, 59 of them in `house.ts`. `render()` is one function with some 20 closures. Split it in the five parts its own comments name, and let a formatter break the lines. A new developer will otherwise not dare to touch it.

**30. `phone.ts:17` can throw outside its `try`.** If `localStorage` is blocked, `copySave` rejects and nobody catches it, and the safe copy is not made when it is needed most. Give it the save as text instead of reading it back.

**31. `restoreSave` stands before everything.** If the plugin does not answer, the page stays empty. Race it against 1 s.

**32. Two tests that prove nothing.** `walk.test.ts:63`, `hitStop` is 0 or more: always. `hiccup.test.ts`, "covers the distances": the formula against itself. "A clumsy player gets 60 to 200 m" allows almost anything; use quartiles.

**33. The suite takes 190 s here.** I did not time each test; the 200 streets and the perfect player are the obvious ones. Put the slow ones in `npm run test:long`, for CI only.

**34. `tools/*.ts` are not type-checked.** Add them to `tsconfig.json`. `loggingBehavior`, `boxes.ts` and the switches in production are fine: small, and in this commit nothing is logged.

---

## What would lift it most, in this order

1. Teach holding until it is learnt (1, 2).
2. Five seconds, not seven and a half, to the first danger (10).
3. Near misses in centimetres (15).
4. A new rule in each place at night 2 (16).

## Keep, whatever happens

- Frame one of the touch: the eye shuts, the hand goes to the mouth, the o appears.
- x, o, and the ring round what hit him.
- The number that gets smaller at the door, and the house's answer. Best ten seconds in the game.
- The simulation: no screen, fixed steps, the same functions for marks, generator and game.
- The save: trusts nothing, survives everything.
- Danish on 360 × 640: everything fits.

## Checked and fine

Touch in the air. A second finger while the first holds. Touch in the 0.35 s after a fall. Touch at the gate and during the flight over the house. Language and calm motion while a walk is waiting. Sound off. Fridge with 12 of 41. Falling asleep. `localStorage` that throws, is full, or holds nonsense. No sideways scrolling. No text left in English after switching. Same seed, same walk.

**Not tested:** a real phone (heat, latency, vibration, the notch), whether it sounds right, and whether people laugh. Five people who have never seen it, first run, no help, would tell more than this whole file.
