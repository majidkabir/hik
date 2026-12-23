# Review 1: STORY.md

Reviewed: STORY.md as saved 23 December, 19:19 (with the "Checked" part in section 10).

**Verdict: not passed.** The idea, the story and the voice are the strong part and need polish only. The numbers contradict each other in places a developer hits on day one, one pair of obstacles breaks the document's own fairness limit, and one trick does not fit in the street it is given.

12 must fix, 23 should fix.

| Aspect | Score | Why |
|---|---|---|
| Originality | 9 | The house that hunts him, the hiccup he can only postpone and the centimetre measurement belong to this game only. "Drunk walks home" alone does not. |
| Humour | 8 | About four lines in five are really dry. The first house note, the first thing everybody reads, is one of the flattest. |
| Control | 8 | One finger, two jobs, x and o: excellent. Edge cases are undefined and two sentences are wrong. |
| Fairness | 7 | Every single obstacle holds up. `hammock` + `ducks` does not, and pits are invisible in place 4. |
| Consistency of numbers | 6 | See 1 to 6 and 13 to 17. |
| Buildability | 6 | Pools, trick placement, coordinates, launch and where the notes appear all need guessing. |
| Brief compliance | 9 | Nobody drinks, nobody is hurt or mocked. One wording risk (33). |
| English | 9 | Short and dry. Two weak lines. |
| Danish | 8 | Better than most shipped Danish. About a dozen lines are slightly off. |
| Scope | 8 | The build order is good. Night 3 is both in and out. |

## What I checked

**Similar games (5 searches).**
- The walk home is crowded: [Drunk Walk](https://polimi-game-collective.itch.io/drunk-walking) (from the pub, score in metres), [FunRun Tipsy](https://apps.apple.com/us/app/-/id6741318328) (a tipsy old man, bins, pits, endless), [Drunk Run](https://toucharcade.com/games/drunk-run) (tilt), [drunk guy](https://meristudio.itch.io/drunk-guy) (balance).
- A hiccuping hero exists: [Hiccups Knight](https://achino-tsitsi.itch.io/hiccups-knight), a jam platformer. Its page does not explain the rule. I did not play it. A page called "hiccup" by jclopes would not open.
- I found no game where the hiccup is held in, where the house does the chasing, or where the score is a missed door.
- So: never sell this as "drunk man walks home". Sell the hiccup and the house.

**Numbers.** `story-check.mjs` runs clean (over 2 minutes). I redid the arc table, the single windows, the gate and the clock: they are right. I also searched 25 to 30 generated streets of 1000 m exhaustively (a decision every 1/15 s, no holding in the air, so slightly stricter than a real thumb):

| Timing error allowed | Unbeatable stretches |
|---|---|
| none | 0 in 30 streets |
| 0.08 s early or late (the document's own 0.16 s) | 37 in 25 streets, **all 37 are `hammock` + `ducks`** |
| same, that pair 0.40 s apart | 0 in 25 streets |

That is a very good result for the gap formula. It does not cover tricks, and neither does the script.

## Must fix

**1. Section 6, loaded pairs: `hammock` then `ducks` is unfair.**
At 0.25 s there is about 0.12 s to let go at the slowest speed: later than Preben's edge, earlier than the duck. The limit elsewhere is 0.16 s. (`lamp` + `barrier` is fine: about 0.38 s.)
Replace "`hammock` then `ducks` 0.25 s later (from 390 m)" with: "`hammock` then `ducks` 0.40 s later (from 390 m). Release window 0.26 s."
Add pair windows to the script; at present it does not test them. Correct section 10 too: "the tightest release window is 0.27 s" is true of single obstacles only. The self-testing generator is a good idea, but at its 0.05 s margin it lets most of these pairs through (it would catch 3 in 25 streets), and "add 0.3 s to the gap" must be said to include the gap inside a pair.

**2. Section 3, trick 2 and section 9: `dejaVu` does not fit.**
By the gap formula, three rounds of three obstacles at 125 m need at least 71 m, and 48 m with no slack at all. The trick is given 30 to 45 m, and there are 35 m left before the clear stretch.
Replace the first sentence of the rule with: "A group of **two** obstacles comes three times with identical gaps and background, down to the same cat in the same window. The third time, one of the two has been swapped. Slack is 1.0 inside the trick. Its length is whatever the three rounds need (30 to 40 m on the first night), and only groups that end 10 m before the door are used." First use: **120 m**. Section 9: "112 to 120" for Preben and "120 to 170" for Been here.

**3. Section 6, "Gift": measured from where?**
If his position is the middle of his feet (as the x implies, and as `contract.ts` says), a kerb 0.10 s past the x is touched when his feet are 0.13 m up at the start and 0.18 m at 60 m. The kerb is 0.20 m. The gift trips him.
Replace with: "**Gift:** after every house, and at every start, the first obstacle is a `kerb`. Its front edge is 0.25 m + 0.10 s × speed past the x of his own first hic."
Add to section 2: "His position is the middle of his feet. The x and the o mark that point. Obstacle positions are front edges. 'Seconds before an obstacle' is counted to the front of his hit box, 0.25 m ahead."

**4. Section 9, second 9: "No x near it" is false.**
His second own hic, if left alone, comes at 18.5 m. The bin stands at 18.0 to 18.7. The x is drawn on the bin.
Replace with: "A bin, taller than that hop. The x is under the far end of it: his own hic will come too late." (This teaches more.) Second 6: x is at 8.4 m, not 8.6.

**5. Sections 4, 5 and 9: where is 0 m, the door or the landing?**
Section 9 starts 8 m before the door at −8 (door at 0), but he lands 4.5 m beyond the door, also at 0. The same clash at 52 and 60.
Add to section 4: "Metres stop counting at the door and go on from the same number where he lands. Door and landing are both '60 m'. Score, speed, places and gaps use this count." Then every number in section 9 is right.

**6. Section 9: the script for 60 to 175 m has no rule behind it.**
Only the layout to 60 m is fixed, but the table promises bicycles, one eye, Preben "with the x right under him" and Been here in that order. A random street will not do that, and where the x falls depends on the player.
Replace "First-ever run only: the layout to 60 m is fixed" with: "First-ever run only: the order and places of everything to 170 m are fixed. Preben is hung at the moment of Hik's first landing past 100 m, with his middle on the own hic that follows if nobody touches (about 9 m on, so still off screen). Been here starts after him, with a normal gap." The hand-made layout may ignore slack but never goes below slack 1.0.

**7. Section 6, `undrawn` in place 4 is invisible.**
The hole is "bare squared paper". Place 4 is made of off-white squared paper. The wide holes start exactly there.
Replace "bare squared paper" with: "a hole **torn** in the drawing: ragged dark edge, near-black inside, the pavement line stops in a small ink blot on both sides. The same in every place." Keep the pencil note above it.

**8. Section 7 and 8: nobody says where the house's notes are shown.**
Rule 3 of the game is "home writes back", and the only place mentioned is the fridge, the last thing built. Most players would never read half the jokes.
Add to section 4: "**The answer.** The measurement is written on the pavement 0.6 m past the landing. The house's note is written 4.6 m past it, always, not only the first time, and scrolls away with the street. It never covers an obstacle: the gift kerb is at least 8 m on."

**9. Section 6: which obstacles belong to which place?**
"From" says where a thing first appears, not where it may appear later. Are there cones in Tomorrow? The script uses closed lists. Put them in the document:

| Place | Drawn from |
|---|---|
| 1 | `kerb`, `bin`, `lamp` |
| 2 | `bin`, `washing`, `bikes`, `hammock`, `lamp` |
| 3 | `cone` (twice as likely), `barrier`, `undrawn`, `lamp`+`barrier` |
| 4 | wide `undrawn`, `crossout`, `bin`, `washing`, `hammock`, `lamp` |
| 5 | `ducks`, `jogger`, `bikes`, `washing`, `kerb`, `hammock`+`ducks` |

**10. Section 3: when does a trick run, and is `catching` one?**
A trick lasts 30 to 45 m, but section 6 says a cone catches hiccups, full stop. A cone that sometimes does not is unfair.
Add: "Cones always catch, in every night; `catching` is on whenever a cone is on screen and has no length. A cone catches once. `words` is only in place 4, `catching` only in place 3. First night: only the tricks in the table, once, at their first use. From 500 m every place except Our street (too short) has one trick or one allowed pair, starting 14 to 62 m into it and over 10 m before the door."

**11. Section 3, `oneEye`: impossible for half the obstacles.**
"The real one has a shadow and touches the ground" cannot be told of a hole, a line or a hammock, and two copies 1.6 m apart overlap for anything wider.
Add: "Only `kerb`, `bin`, `lamp`, `cone`, `barrier`, `crossout` and `jogger` are doubled. For `lamp` it is the foot of the post that touches the ground. Real one first or second: random. For gaps, the pair counts as one thing from the first front edge to the last back edge."

**12. Section 2: holding in the air, touching twice, letting go of a slip.** The x and o cannot be drawn without these. Add:
- "In the air the hold counts to 0.90 s and stops. It goes on from there when he lands, so he then has 0.45 s left."
- "Let go and touch again in the air: the last hold counts, the earlier one is forgotten."
- "After a slip the finger does nothing until it has been lifted."
- "Aftershocks are 0.8 m. A touch before one swallows that one and is a normal hold. The other still comes."
- "Water sets the limit at the moment of touch. With water, shaking starts at 1.55 s."

## Should fix: rules and numbers

**13. Section 8.** "212 m too far" and "Home was 14 m away" cannot be the same run: the next door is at 280 m. Write "Home was 68 m away".

**14. Section 9, row 175 m.** The gift kerb after the third house is at 180 m, so the first cone is at 190 m or later. Replace with "58 to 63 | 170 to 190 | Gift kerb. Then the first cone opens its eyes | He is contagious".

**15. Section 4.** "The x stays there whatever the player does" contradicts "Letting go early also counts". Replace with: "The x settles 1 m before the doormat. If he lets go earlier, the hic happens there and the flight stretches: always 1.2 s, always landing 4.5 m beyond the door." Add: "Not touched at T0 is also a measurement: 1 m from the door."

**16. Section 4.** "About 5 s" is wrong. It is 3.4 s untouched at the start, 2.6 s at 500 m, at most 4.7 s. Write "2.6 to 4.7 s".

**17. Section 6, `bikes`.** "Too long to clear" stops being true at about 4.8 m/s, reached at 390 m. Write "Too long to clear on the first night. Later it can be done, just."

**18. Section 6, column "Window".** The figures are for the best hold, not the hold printed beside them. At the printed minimum the window is 0.16 to 0.20 s (bin at 0.6 s: 0.18, not 0.35). Head it "Window at the best hold" and add the sentence "At the shortest hold given, it is at least 0.16 s."

**19. Section 3, `lean`.** `sin(x / 9)` starts wherever x happens to be: at 390 m he loses 7 % of his speed in one frame. Use `speed × (1 + 0.12 × sin(2π × (x − start) / length))`, faster is downhill. It begins and ends flat. Gaps use the speed with lean.

**20. Section 2, Fairness.** "Jump and landing are at the frame of the touch" is wrong; the jump is at release. Write: "Knees bend in the frame of the touch. The hic is in the frame of the release. No input is ignored, except for 0.35 s after a fall and while he is cured." Also: "Held in the air, the hit box shrinks from the top."

**21. Section 2.** "Walking speed is never changed by holding" has one exception. Add "except at his own door".

**22. Section 2, own hics.** The formula now stands in section 10 only. In the first row of the control table write "every 2.6 s, falling evenly to 2.0 s at 500 m (formula in section 10)".

**23. Section 7, `boo`.** Cure, last hic and safe time come to about 5.5 s, or 30 m at speed. Add: "Never within 35 m of a gate, never during a trick. A finger still down when it ends counts from that moment."

**24. Section 6, `jogger`.** Add: "The gap is measured at the place where they meet. He enters from the right edge and never runs through another obstacle. On night 2 he still comes towards Hik; only his clothes say he is on the way back."

**25. Section 3, `words`.** `lamp` and `washing` go up "out of reach", so a word cannot fill them. Add: "Word boxes for hanging things end at 2.6 m for LAMP, 3.2 m for WASHING, 2.0 m for PREBEN. `crossout` and `undrawn` stay as they are. In `words` a hanging thing is still solid all the way up."

**26. Section 9: what happens on the second launch?** "The game is running" also means he falls over before anybody has touched the phone. Add: "Every launch opens at the gate, as in the first run. Until the first touch only gift kerbs come, one on each of his own hics. A restart after a fall opens at 0 m."

**27. Section 9, free mistakes.** If a thing shuffles 4 m on, it lands too close to the next. Add: "Everything after it moves too, the house included." There is also no text for "says sorry". Add key `shoved`: "Sorry. I'll stand over there." / "Undskyld. Jeg stiller mig derover."

**28. Sections 8 and 10: too short for beginners.** Section 10 reports a middle run of 32 s for new players, from 30 streets. The same script with 60 streets gives 26 s; 34 of 60 runs end before 30 s (the brief asks for 30 to 120), and 11 of 60 end on the gift kerb. A bot is not a person, but dying on the friendly one is not funny. Add to Gift: "The gift kerb never ends a run. If he touches it he stumbles for 0.3 s and walks on." Report section 10 from 60 streets or more.

**29. Section 5 against section 12.** Night 3 is cut, but its column and `place5c` are still in. Move the column to the cut list, delete `place5c`, add "From 1000 m night 2 repeats". Say where `night` is shown: "under the place name, each time Our street begins again."

## Should fix: story and pictures

**30. Gag 10 `highDoor`.** At the top he is at 5.0 m; the house is 3.6 m. He cannot be level with its door. In British English "second floor" is also one too high. Replace with: "The artist has put the door upstairs. The house stands on tiptoe to be helpful, which makes it worse: the doorstep is now at 5.0 m." The turn then works.

**31. Gags 8, 9 and the sandwich.** The sandwich is dropped "as he goes over", but in five gags he does not go over, and in gag 8 there is no house and no door to measure. Replace with "throws it after him; it lands in his hand as he lands". Give gag 8 its own line, `fromTree`: "{n} cm from the wrong tree" / "{n} cm fra det forkerte træ".

**32. Section 5, place 4.** There is a visible shopping list and no text for it. Add `noteList`: "milk, liver pâté, a new red pencil" / "mælk, leverpostej, en ny rød blyant". (It is the pencil that circles his falls.)

**33. Section 3, `boo`.** "It is unsettling" about a world drawn soberly can be read by a store reviewer as "sober is worse". Replace with: "It is so tidy that he keeps apologising to it." Never use the words sober or cured in store text. Say in the file that the age rating form must declare alcohol references.

## Should fix: words

**34. English**

| Key | Now | Use |
|---|---|---|
| `miss.overRoof` | You went over me. | You went over me. I was the one with the light on. |
| `miss.goodEvening` | You said good evening. So did I. | We have met. I'm your house. |
| `fall.cone.1` | My hat met its cousin. | My hat ran into family. It took a while. |
| `fall.bikes.2` | I was too quiet for the bicycles. | The bicycles say I should have coughed. |
| `recordLine` | You got to here | You got this far |

**35. Danish**

| Key | Now | Use | Why |
|---|---|---|---|
| `miss.overRoof` | Du røg lige hen over mig. | Du røg lige hen over mig. Det var mig med lys i. | follows English |
| `miss.goodEvening` | Du sagde godaften. … | Vi har mødt hinanden før. Jeg er dit hus. | follows English |
| `miss.turnsRound` | …, så du kunne nå. | Jeg vendte mig bare, så du bedre kunne nå døren. | "nå" alone reads as "be in time" |
| `miss.doormat` | … have dørmåtten igen. | Jeg vil gerne have min dørmåtte tilbage. | "igen" reads as "once more" |
| `miss.highDoor` | Du ringede på, på vej ned. | Du ringede på døren på vej ned. | "på, på" stumbles |
| `miss.lace` | …, fordi du bandt min sko. … | Tak, fordi du bandt mit snørebånd. Til lygtepælen. | it is the lace that is tied to the post |
| `fall.bin.2` | Skraldespanden kom først. | Skraldespanden var der først. | "kom først" means it won |
| `fall.washing.2` | Jeg ligger i nogens lagner. … | Jeg ligger i fremmede lagner. Altså dem på tørresnoren. | "nogens" is translated English |
| `fall.bikes.1` | Jeg rørte kun den ene cykel. | Jeg rørte kun ved den ene cykel. | "røre ved" |
| `fall.bikes.2` | Jeg var for stille for cyklerne. | Cyklerne siger, at jeg skulle have hostet. | follows English |
| `fall.cone.1` | Min hat mødte sin fætter. | Min hat mødte noget familie. Det trak ud. | follows English |
| `fall.cone.2` | … Den smittede igen. | Jeg smittede en kegle. Den gav igen. | the idiom for paying back |
| `fall.barrier.2` | Jeg er vejarbejde nu. | Nu er jeg vejarbejde. | word order |
| `fall.dejaVu` | … Der faldt jeg pænere. | Her har jeg været før. Dengang faldt jeg pænere. | "der" is place, "dengang" is time |
| `slipped` | Den smuttede. | Det smuttede. | "hikket" is neuter in `a11yPlay` |
| `fall.slipped` | Jeg holdt den inde, … | Jeg holdt det inde, så længe jeg kunne. | same |
| `curedEnd` | Nå nej. | Nå. Nej. | the pause is the joke |
| `recordLine` | Hertil nåede du | Så langt nåede du | spoken Danish |

All other Danish lines: correct, leave them alone. Best in the file: "Helt frivilligt." (`jogger.1`) and "Det skulle jeg også have gjort." (`lamp.2`).

## Line by line, what is funny

- **Keep, do not touch:** `spoon`, `birdBox`, `withThePost`, `straightThrough`, `houseHasIt`, `lamp.2`, `undrawn.2`, `barrier.1`, `barrier.2`, `crossout.2`, `ducks.2` (the count is right: he is number six), `jogger.1`, `jogger.2`, `oneEye`, `dejaVu`, `words`, `sandwichUsed`, `fridgeEmpty`.
- **Fine, not memorable:** `kerb.1`, `undrawn.1`, `slipped`, `otherSide`, `lean`, `water`.
- **Weak:** the ones in table 34.

## First 60 seconds

The first laugh at 2.2 s and the hop-at-the-x at 6 s are excellent. Ducking and the second house by 24 s: right. After that, 36 seconds hold bicycles, one eye, Preben, Been here and cones, five new ideas in a row. That is acceptable only because most first runs end earlier.

## To pass

Fix 1 to 12, then the script must also test loaded pairs, the length of `dejaVu` and the gift kerb with the middle of the feet as origin. I will rerun the exhaustive search on the new numbers.
