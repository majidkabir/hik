# Review 2: STORY.md

Reviewed: STORY.md as saved 23 December, 19:53. Only open faults are listed. Checked by reading, by hand calculation and against `src/core`. No simulation was run, and no part of section 13 was checked off against the code.

**Verdict: one must fix, eleven should fix.** Eleven of the twelve old must-fixes are gone. Number 8 (the house's notes) is only half gone, and that is my doing: the position I proposed cannot be read. The rejections in section 13 are all accepted; the door on gag 10 is better than what I asked for.

| Aspect | Round 1 | Now | |
|---|---|---|---|
| Originality | 9 | 9 | |
| Humour | 8 | 8 | 9 with the lines in fault 12 |
| Control | 8 | 9 | |
| Fairness | 7 | 9 | On the old speed. The new speed must be proved again. |
| Consistency of numbers | 6 | 8 | Right in itself; behind the new speed and camera |
| Buildability | 6 | 8 | 9 with fault 1 |
| Brief compliance | 9 | 9 | |
| English | 9 | 9 | |
| Danish | 8 | 9 | All old faults corrected, the new lines are good Danish |
| Scope | 8 | 9 | |

## Must fix

**1. Section 4, "The house answers": nobody can read it.**
A note about 3.4 m wide, lying on the pavement, is whole on the screen for about 0.8 s, at every speed. "You went over me. I was the one with the light on." needs about 2.5 s. This is rule 3 of the game and its best jokes. The time is there: he walks 2.0 to 2.6 s from the landing before the gift kerb asks for anything, and the kerb cannot hurt.
Replace the paragraph with:

> - **The house answers.** The measurement is written on the pavement 0.6 m past the landing. The house's note comes after him like the sandwich: a slip of paper out of the window. As he lands it settles in the upper third of the picture and hangs still **on the screen**, not on the street, for 2.6 s. Then the wind takes it. It comes every time, not only the first. At most three lines, never over Hik, the x or an obstacle. If he falls while it hangs there, it goes at once. Calm motion: it appears and disappears.

In section 9 nothing changes. In section 13 add for the artist: "House note as a slip of paper, still on the screen", and for the developer: "`miss.*` is fixed to the screen for 2.6 s from the landing".

## Should fix: new or left over

**2. Section 9, second bullet: the joke is the wrong way round.** The thing says sorry, not Hik. Replace "So an untouched phone shows a man apologising to a bin all evening, and no record is set." with:
"So an untouched phone shows a bin apologising to a man all evening. Apart from the very first visit of a launch, none of it counts: no record, no missed door, nothing on the fridge, no gag used up."
(The code already does this. The document does not say it.)

**3. Section 2, x and o: the x can be off the screen.** With water the slip point is 6.6 m ahead at 60 m, and the screen shows 5.2. Without water it happens late in a run. Add:
"If the x lies beyond the right edge, it waits at the edge, half size, until its place comes into view."

**4. Section 3, "From 500 m": `words` everywhere is not true.** In The hat's family nothing can be written. Add:
"A trick is only used where at least two different things are left to stand in it. So `words` never comes in The hat's family."

**5. Section 3, `oneEye`: does a false cone catch hiccups?** Add to the rule:
"The false one does nothing: a false cone catches nothing, a false lamp does not bend, a false jogger says nothing."

**6. Section 3, `boo`: "he keeps apologising to it" has no text and no picture.** Replace the sentence with one that can be drawn:
"It is so tidy that he wipes his feet on it."

**7. Section 4: two questions about the flight.** Add to the row "The hic":
"A touch during the flight works like any touch in the air. A slip at the door gives no aftershocks."

**8. Section 4, gag 10: the lock is 2.6 m up, the key is not.** Add to "On the way in": "He holds the key straight up." Add under the table: "The number is always measured along the pavement."

**9. Section 9, third bullet: a free mistake inside Been here** breaks the identical gaps. Add: "Inside `dejaVu` the thing steps aside instead of moving on."

**10. Section 4, gag 1 tag.** The house "takes its porch lamp", but it has no hands. Replace with: "The house looks up, then behind it, then bends down and shines its porch light underneath itself."

**11. Section 9, row 26 s** has an empty last cell. Write: "Home was not here either".

**12. Section 11: the lines that are not yet a 9.** All others are. Leave them alone.

| Key | English | Danish | Why |
|---|---|---|---|
| `miss.turnsRound` | I turned to help. Then I couldn't stop. | Jeg vendte mig for at hjælpe. Så kunne jeg ikke stoppe. | It is what the picture shows |
| `miss.houseHasIt` | Now I've got them too. All the pictures are crooked. | Nu har jeg også fået hikke. Billederne hænger skævt. | A fact, now a joke |
| `miss.otherSide` | (as it is) | Jeg sagde: Bliv, hvor du er. Det sagde du også. | "Bliv der" is bare; this is what people say |
| `fall.bin.2` | The bin was there first. It always is. | Skraldespanden var der først. Det er den altid. | Stopped one step early |
| `fall.hammock.1` | I woke Preben. He sends his love. | Jeg kom til at vække Preben. Jeg skulle hilse. | "Jeg skulle hilse" is exactly right, and drier |

## Not faults: where the document must follow the new speed and camera

Speed `3.0 + 2.0 × (1 − e^(−d/350))`, street 5.8 to 7.4 m, Hik 14 % in. I assume the camera still reaches its far end at 500 m. My figures are by hand; the script's count.

| Where | What |
|---|---|
| Section 2, hold table | Head it "Distance at 3.0 / 5.0 m/s": 1.5 / 2.6, 1.9 / 3.2, 2.3 / 3.8, 2.5 / 4.2, 2.8 / 4.7 |
| Section 4 | Length of a visit |
| Section 3 | Length of `dejaVu` (38 m) and in how many streets it fits |
| Section 6, table | All windows and shortest holds. Slower is tighter: about bin 0.33, `crossout` 0.24, `ducks` 0.21 s. `lamp` needs 0.45 s, not 0.42. |
| Section 6, `lamp` | It bends from 5 m, which is now the edge of the screen at the start. It is never seen standing straight, so the bend is lost as a joke. Suggest: from 4.2 m, fully down at 2.6 m. |
| Section 6, `jogger` | "Comes in from the right edge, 8.6 m ahead": the edge is now about 6.1 m ahead at 390 m |
| Section 6, `bikes` | "Later it can be done, just" is now true only from about 800 m. Write "Too long to clear before the second night is well on." |
| Section 6, loaded pairs | `hammock`+`ducks` about 0.21 s, now set by the ducks and not by the gap. `lamp`+`barrier`: run the script. |
| Section 9, 6 s | x at 7.8 m, not 8.4 |
| Section 9, 9 s | His second own hic is now at 17.3 m, before the bin at 18. "The x is under the far end of it" is no longer true. Move the first bin to 16.8 m and the line stands. |
| Section 9, Preben | "The x is under him" depends on the speed. Move him with it. |
| Section 9, all times | Bin about 9, lamp 13, second bin 16, gate 20 s. The first cone now comes after the first minute. |
| Section 10 | Formula, screen sentence ("5.8 m … 7.4 m", "14 % in"), "Checked", and this table: |

| Distance (m) | Walking time (s) | Speed | Street seen ahead |
|---|---|---|---|
| 0 | 0 | 3.0 | 5.0 m, 1.7 s |
| 60 | 19 | 3.3 | 5.2 m, 1.6 s |
| 170 | 50 | 3.8 | 5.5 m, 1.4 s |
| 280 | 78 | 4.1 | 5.8 m, 1.4 s |
| 390 | 104 | 4.3 | 6.1 m, 1.4 s |
| 500 | 129 | 4.5 | 6.4 m, 1.4 s |
| 1000 | 234 | 4.9 | 6.4 m, 1.3 s |

"Under 30 s" deserves a look when the players are run again: in the present table a quarter of later runs by the clumsy player end within 10 s. The brief asks for 30 to 120.

## To pass

Paste 1 to 12, let the numbers follow, and show the script's output on the new speed with no PROBLEM line. I need no third full round, only the changed numbers.
