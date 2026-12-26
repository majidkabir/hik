# Hik 1.2.3, round 3: how it plays

26 December 2026, on `a5ab5e1` (main, clean). By somebody who did not make it.

**Verdict.** The first minute and the hiccup itself are as good as anything on a phone. The game around them stops giving after about a week, the walk has no shape after the first 100 m, and what a good player does well is rewarded at the left edge of the screen where nobody looks. **7 of 10.** I would keep it for a week and show it to two people. After the house lets him in I would not open it again.

## How I played

Nobody with a thumb, nobody with ears. Everything below is from programs and from pictures I looked at.

- `tools/fun-check.mjs` (exit 0) and `tools/hard-check.mjs` (**exit 1 on the released commit**, see "Surprises").
- The real game in headless Chromium, 390 × 844 at 3×, through `npx vite --port 5311`: a newcomer's first walk with real touch events (CDP), then the game's own bot with clumsy, practised and show-off thumbs, the picture frozen at 120 moments. The browser got one extra line in `main.ts` to reach the game object; no file in the repo was changed. It ran at about 30 pictures a second here, so nothing below is about frame rate.
- My own counts on the real `src/core` (`/tmp/rev-game/walks.mjs`, `days.mjs`): 300 newcomer walks, 180 ordinary, 54 practised **without the four-minute cap**, and one save played for 300 goes from the very first.
- Two prototypes on a copy of `src/core` in `/tmp/rev-game/proto`.
- Pictures: `/tmp/rev-game/shots/` (`*-strip*.png`, `hic-sheet.png`, `own-sheet.png`, `scr-strip.png`). Tables: `/tmp/rev-game/*.txt`.

Players: newcomer = reaction 0.32 s, shaky 0.09 s; ordinary = 0.25 / 0.065; practised = the game's `PRACTISED`. All on a save that knows the way. They never forget to look; people do.

## Measured

| | |
|---|---|
| Open → a touch does something | From the first picture. Touched at 1.0 s: he puffed, crept, "157 cm" counted down, "88 cm from the door" |
| Open → first laugh on offer | 2.3 s (over the roof), her note at 3.6 s |
| Open → first touch the street asks for | About 8 s (bin at 16.8 m, reached at 9.0 s). Untouched: the pencil thumb appears at 9.4 s |
| Fall → touch counts | 0.5 s, and an earlier one is remembered |
| Touch → walking again | 0.45 to 0.48 s (four falls, real touches); first new picture after 38 to 61 ms; no long frame |
| Restart → first thing that is not a present | 4.0 s in the middle (3.8 to 4.6) |
| Touches in 10 s at 50 / 300 / 1000 m | 3.3 / 4.4 / 4.6 (newcomer), 3.4 / 4.5 / 4.1 (ordinary), 3.4 / 4.8 / 4.0 (practised) |
| Things in 10 s at 50 / 300 / 1000 m | 2.1 / 6.3 / 4.5. By 100 m bands: 2.6 in the first, then 3.8 to 7.2 with no trend (5.3 on average) to 1500 m |
| Middle walk | newcomer 52 s, 175 m (a quarter under 30 s); ordinary 112 s, 400 m; **practised 313 s, 1272 m, a quarter over 575 s, 9 in 100 still walking after 15 minutes** |
| Appears → last moment to touch (shortest hold) | bin 0.79 s at 60 m, 0.64 s at 1000 m; crossout 0.94 → 0.83; jogger 0.99 → 0.90 with her sign |
| Whose fault, ordinary / newcomer | a single thing in plain sight **51 / 62 %**; something that moved 31 / 19 %; inside a sentence 18 / 19 %; in sight for under 1 s 0 % |

The split of the falls is a rule of mine, not a feeling of anybody's. And it leaves out the fall people will complain about most: his own hiccup taking him into Preben while they look at the right edge. Bots never let that happen (1 % of their falls).

## Scores

| # | Aspect | Score |
|---|---|---|
| 1 | The first thirty seconds | 8 |
| 2 | Control and feel | 8 |
| 3 | Fairness | 7 |
| 4 | The curve | 5 |
| 5 | Variety between walks | 8 |
| 6 | One more go | 7 |
| 7 | Reasons to return tomorrow | 5 |
| 8 | Showing off | 7 |
| 9 | Depth for a good player | 6 |
| 10 | Overall | 7 |

1. **First thirty seconds, 8.** No title screen; at 2.3 s he is over his own roof, at 3.6 s the house has answered, and a touch already works at the door. My late, clumsy first hold at the bin became a belly-flop over it and "That was the plan." on the pavement, which is the game explaining itself. Against it: nothing asks for the thumb before second 8, the lesson is a pencil drawing one has to read, and the hero is 49 to 67 px tall on an 844 px screen while the digits under the street are half again to twice his size and move more than he does.
2. **Control and feel, 8.** One input, two jobs (duck and load), exact to the step: the loop brings the simulation up to the touch before applying it. The hiccup has everything (`hic-sheet.png`): squash in the frame of the touch, redder, a stretch to about twice his height, HIK behind him, scraps, the hat late. Against it: his own hiccup has no tell on his body at all (`own-sheet.png`: the four frames before it are a plain walk; `HikView` has no field for it), landings weigh nothing, and the charge means the game is played 0.65 s ahead of itself.
3. **Fairness, 7.** Every street is proved, the red pencil circles what did it, nothing that killed a bot had been in sight for under a second, and "nearly" is the best idea since 1.0. But a bin leaves 0.64 to 0.79 s between appearing and the last touch; the cone is the ordinary player's top killer (28 % of falls, 37 of 50 by a cone that had caught his own hiccup), which looks like cheating until one knows the rule. The two things the owner named are fixed, the jogger past the point: 0.7 falls per 100 for an ordinary player, a bin is 2.2. She is now the safest thing on the street. The ducks took her place (12.2 / 4.8).
4. **The curve, 5.** Between two doors it is right: 4.0, 6.5, 7.1, 7.5 things in 10 s, then a breath. Over the walk there is none: from 100 m to 1500 m every 100 m band has 4.4 to 5.5 touches in 10 s, the same mix (bin 17, lamp 16, kerb 15, cone 14 %) and the same risk. STORY's own table says of 1000 m: "nothing. He is just tired." From there it is night 2 again with a higher number.
5. **Variety, 8.** The best thing in the game after the hiccup. Ten walks are ten evenings that look and play differently (glasses, hush, the power cut that every hic lights up); first 25 s the same as last time 13 %; no go with nothing new. It lasts about a week: of 148 first times in 300 goes, 134 came in the first 30. By day 20 each common evening has been there 20 times.
6. **One more go, 7.** The loop is as short as any: one second from fall to walking, the finger may stay down, the excuse is new. What is missing is "so close". "Home was 12 m away" is always there. The list is there until it is done. The record is not: after day 2 it is never near (below).
7. **Reasons to return, 5.** Her list, the house getting ready, the street remembering, and getting home once are a real arc with a real end. A bot that tries is through all 26 wishes by go 60 and home at go 45; people may need two or three times that. After it: one evening in twenty that is rare, and nothing that says so. No rule forbids more; only FUN.md's own "what we leave".
8. **Showing off, 7.** The record picture and the LOST poster are funny on their own ("There and back is 824 m. He has done there."), and the friend can play in the browser at once. But the dare is a flag at 412 m in a different street, for somebody whose middle walk will be 175 m. And the funniest things in the game (the belly-flop, the waltz) are movements, and only stills can be sent.
9. **Depth, 6.** There is risk for reward: nerve at the door pays a sandwich, a cone pays a hat, a lamp can be ducked or startled. But a bin pays a number and nothing else, and the tricks cost more than they give: in `fun-check` the practised thumb that aims for lids and big ones walks 122 s in the middle, the same thumb that only survives 240 s and more. Once her list is done there is no reason left to take the risk. And no street can be learnt, because none comes twice.
10. **Overall, 7.**

## Where the fun leaks out today

**1. After the first week nothing is new, and after the second day nothing is close.** One save, 300 goes, 9.7 hours of walking: the record was set at go 16 (2190 m) and **1 in 100** later walks came within a fifth of it. That is not this bot's luck; with an even risk per metre the 95th walk in 100 is four times the middle one (1629 m against 400 m), so any record is soon a fluke nobody can chase, and the chalk line is never seen. All wishes were crossed out by go 60. The last thing never seen before, sights apart, came at go 229. From day 5 the fall screen has one live sentence: "Home was N m away".

**2. The walk has no shape, and for somebody good it does not end.** Flat from 100 m (score 4). The product brief asks for walks of 30 to 120 s; a practised thumb's middle walk is 313 s and a quarter last ten minutes. `hard-check` stops that player at 240 s, so nobody has seen it; `fun-check` prints a middle go of 120 s for the clumsy one beside its own target of 50 to 80 and says "Within the limits". Five flat minutes are not "one more go" in a queue. **Numbers will not mend it.** On a copy I let him walk 1.6 m/s faster far out (5.5 m/s at 1500 m, camera wider to keep the 0.6 s) and then took 30 % off the slack as well: the perfect player still never fell, and the practised middle walk went from 313 s to 305 s and 287 s. Speed is not difficulty here, because the windows widen with it. It needs rules.

**3. What he does well is rewarded where nobody looks, and the big moments are small.** He stands 14 % in from the left, so the lid he came down on is off the screen in a quarter of a second: the red "4" hangs half cut at the left edge (`b-strip-2.png`) while the eye is at the right edge, where the next thing comes from. A new record is three digits dancing under the street, with "Best: 150 m" written straight through them and two other texts arriving at the same moment (`c-record-zoom.png`). Skill to see is 1.2 to 1.8 a minute for whoever only survives, against a target of 2 to 6. And the one thing that happens to him without the player, his own hiccup, is announced by a small x on the pavement and by sound, not by him.

## The next level

Ranked by fun gained for the work. S = a day or less.

**1. Where he sat down last time (S).**
- *Notices:* a chalk outline of himself on the pavement where the last walk ended, and a thinner line for the best since the app was opened.
- *Why:* half of all walks pass the last one, on day 20 as on day 1; the best of this sitting is beaten one time in five at the fifth go. Today a line is passed in 1 walk of 100.
- *Build:* `Session.last`, `Session.sitting` (run.ts), set where `bank()` is called in `ending.ts`; `game.ts:159` writes them beside `recordLine`; two more styles in `PavementText` (contract.ts:131); the test at `step.ts:240` again for each, with an event; `ground.ts:208` gets an outline next to `recordLine()`; after a fall "9 m short of last time" where "Best" would stand. Optional `last` in the save, missing = none. The street does not know about it, like the flag of `?beat`.
- *Check:* `days.mjs`: from go 30 on, at least half the walks pass a line or end within a fifth of one. A test that the street is the same with and without.

**2. He feels it coming (S).**
- *Notices:* in the last half second before his own hiccup his chest jumps twice and his eyes go wide.
- *Why:* the fall that feels like the game's fault becomes his own, also with the sound off; and it is the joke of the game shown on the hero instead of on the pavement.
- *Build:* `HikView.due` (seconds, only under 0.6, from what `footsteps()` in `step.ts` already works out), one pose in `art/hik.ts`, one changed drawing for calm motion. No rule, no save.
- *Check:* for 200 of his own hics `due` falls to 0 and is absent while he holds, has drunk water or is cured; the picture at `due` 0.2 differs from the walk inside his box. Whether it helps: only people.

**3. The reward comes along (S to 2 days).**
- *Notices:* the count of lids and the centimetres of a near miss are written over his hat and stay with him; a record gets the kick of the page that a big one has, every window lit, and its line to itself; 500 m and 1000 m get the same.
- *Why:* skill that is seen is skill that is tried again. Now it is written on what he has left behind.
- *Build:* drawing only, first. `juice.ts numbers()` anchors to him while `rideOf()` holds; the near-miss text likewise; `ground.ts:171–183` keeps `record` clear of the crew's box (`crew-walk.ts`) and of a measurement that is still standing; `punch()` also for `record`. No slow motion: it would make a hold lie. Second step, a rule: three lids without the pavement are worth what a hat is worth, one bonk. Showing off halves a walk today and pays a number.
- *Check:* playwright: 0.1 s after `bounce` with n ≥ 2 the number is whole on the screen and within 80 px of him; 0.35 s after `record` no two boxes of text overlap, in three languages at 390 and 360. For the second step: `fun-check`'s show-off walks no shorter than the one who only survives, and `hard-check` stays inside its limits.

**4. The album of evenings (2 days).**
- *Notices:* on the fridge twenty small frames, the evenings he has not had are empty; under each its own best, and that evening's chalk line on the street.
- *Why:* twenty records instead of one dead one (the second washing day beats the first one time in two), and the six rare evenings become something to wait for. Today nobody knows they exist.
- *Build:* optional `bests` by evening in the save (`saves.ts read()`), written in `bank()`; `begin()` writes the line when it is under the best ever; a section in `screens.ts fridge()` before the slips; twenty small stickers from the palettes in `eve-colours.ts`; one sentence in three languages. Bookkeeping only.
- *Check:* an old save opens with twenty empty frames; `days.mjs`: a quarter of the walks from go 30 on end within a fifth of a line that is drawn.

**5. This street again, against himself (bold, 5 to 7 days).**
- *Notices:* after a fall there is a second, small way to go on: the same street from the start, and on the far side, upside down, the Hik of a minute ago, who falls where he fell. The link that is sent carries the street and that Hik: the friend walks *his* street against *him*.
- *Why:* a street that comes twice can be learnt, which is the first mastery here beyond reflex; oneself is always a near goal; a dare on the same street is fair; and the answer comes back as a link, which is a reason to open the game that is a person and not a timer.
- *Build:* `GameOptions.street` makes `streetFor()` ignore the save (nothing to fetch, nobody kinder, rows on). `session.ts` notes the step of every press and release; it already brings the game up to the touch, so it is exact. A second `createGame` is stepped beside the first in the loop of `main.ts` and fed from the notes; `GameView.other` gives it to the drawing that the evening `other` already has. Link: `?street=<seed>.<evening>&ghost=<step differences, base64url>`, about 270 characters for 400 m, read as strictly as `beat.ts` reads. Records on such a street are kept apart ("On this street: 212 m"). One optional entry in the save. The deterministic core is what makes it possible.
- *Check:* 50 walks of a bot replayed from their notes end on the same step at the same thing (worth having today); 1000 links there and back; a broken ghost is ignored; the long proof with the new option.

**6. Nights that are nights (4 to 6 days).**
- *Notices:* every 500 m is another night with its name on the pavement, its own look and one rule more: the looks of the rare evenings in a fixed order (turned round, then dark, …), each harder than the last.
- *Why:* metre 800 stops being metre 180, "how far" becomes "which night", and somebody good meets a wall instead of walking till he is bored.
- *Build:* a table of nights in `tuning.ts`; `street.spot(x).night` picks the weights and look that an evening picks now (`content/tonight.ts`, `stretch.ts`); the place change at a door already repaints; "Night 3" beside the metres after a fall and on the fridge. Optional best night in the save. Night 3 is on the shelf in STORY section 12.
- *Check:* `walks.mjs`: the mix of things differs between nights by 15 points or more; practised middle walk 220 s or less (313 now); the ordinary 95 % inside `hard-check`'s own 1312 m; perfect player, 60 streets of 2000 m, no fall.

**7. Her list goes on after he has been home (2 to 3 days).**
- *Notices:* now and then a postcard with one wish made of two things he knows: "On washing day: three lids."
- *Why:* the list is the only goal that is always near, and it is over at go 60.
- *Build:* past the 26th, `content/wishes.ts` makes them from verb × evening × place; `core/wishes.ts attend()` already judges by events; sentences written for each language, which is most of the work. Ids in the save that a build does not know are dropped, as now.
- *Check:* `wish-check`: the bot that tries gets each kind within 20 goes on 8 saves; no sentence with a hole in any language.

**8. The gate, and the ducks (S, two hours).**
- *Notices:* nothing, except that the jogger is somebody again.
- *Build:* `NEARLY.waltz.least` 0.3 → 0.45; the full family of ducks a little later (`DUCKLINGS.below`); `hard-check` and `fun-check` in `.github/workflows`; `hard-check` without the 240 s cap, and `fun-check` failing on its own "middle go" line.
- *Check:* both exit 0; jogger 2 to 4 falls per 100 for the ordinary player.

## Leave exactly as it is

- The hiccup: its numbers, its drawing, and the loop that gives every touch its own moment.
- x and o, the red circle and arrow after a fall, and the generator that proves every street.
- The door: centimetres, twelve ways to miss, the sandwich for nerve.
- One second from fall to walking, the finger that may stay down, the excuse, "Home was N m away".
- Evenings told in one line and nothing more. The power cut above all.
- "Nearly": the belly-flop and "That was the plan."
- Home, once, quiet, with no button. Do not loop it and do not hang anything on it.
- No coins, no streaks, no reminders. Nothing above needs them.
- The words, in all three languages.

## Surprises

- **`hard-check` fails on the released commit**: newcomer 12.2 falls per 100 at the ducks (limit 12), practised 4.6 (3 of 65, it was 0.8), ordinary 95 % at 1338 m (limit 1312). `nearly-1.md` had 325 m for the ordinary middle walk; it is 412 now. Nothing runs these checks on a push.
- The practised walk of five minutes, hidden by a cap in the tool that measures it.
- Speed does not make it harder. Two prototypes say so.
- The thing the owner complained about is now the mildest on the street, and the cone, which nobody mentioned, ends more walks than anything.
- The digits are bigger than the hero.
- Another reviewer's dev server held vite's lock on the repo; mine needed `--bypass-lock`.

## Only people can tell

Whether a stranger reads the pencil thumb. Whether his own hiccup feels like his fault. Whether five minutes of walking is pleasure or duty. Whether anybody answers a dare. And all of the sound.
