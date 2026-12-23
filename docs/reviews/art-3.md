# Review 3: the drawing

Reviewed: commit `7205951`, 23 December, 21:58. Only what is open.

**Verdict: not passed. 4 must fix, 7 should fix.** All seven must-fixes of round 2 are closed. All four new ones have the same cause: new writing lands on top of something that matters. Each is a change of place, not a new drawing.

| Aspect | Round 2 | Now | Held back by |
|---|---|---|---|
| The idea | 9 | 9 | |
| Hik: appeal, likeness | 9 | 9 | |
| Hik: acting | 8 | 9 | |
| Line quality | 9 | 9 | |
| Colour | 9 | 9 | |
| Another hand in each place, night 2 included | 9 | 9 | |
| Tall screen | 9 | 9 | |
| Reading obstacles, marks, the way ahead | 7 | 8 | 2, 4 |
| Upside-down street | 9 | 9 | |
| Lettering | 8 | 9 | |
| Gags | 8 | 9 | |
| Falls | 9 | 8 | 1, 3 |
| Pages | 8 | 9 | |
| Icon at 60 px | 9 | 9 | Not looked at again |
| Small phone | 7 | 8 | 3 |
| Contrast | 9 | 9 | Red words on the night 2 pavements 5.7:1 or more |
| Calm motion | 9 | 9 | Not looked at again |

**How it was looked at.** The real simulation in bursts: opening, written LAMP, notes, falls, thumb, all five places from 500 m, nightcap in seven gags. The real app by touch for pause (walking and in the air) and settings, at 390 × 844 and 360 × 640.

**Not seen in play.** The near miss I only met at kerbs; beside a bin it was a posed scene. In poses only: night 2 jogger and the water window. Not judged: the hanging pause pose, falls at `washing`, `jogger` and `hammock` in this round, the sign at the right edge, frame rate, a real phone.

## Must fix

1. **"Again" is written over the score.** *Artist.* `ground.ts`, `again()`. At 390 it lies on "far" in "35 m too far", on the first fall a player ever has. At 360 in Danish it touches "langt" at 89 m and up.
   - Move thumb and word to the row of "Home was … away": the thumb's tip at that baseline, right edge 14 px from the screen.
   - Put the word to the **left** of the thumb, same baseline, size 22. No writing above the thumb.
   - If "Home was" and the word come closer than 16 px, leave the word out. The tapping thumb is enough.
   - Test: 35 and 100 m, both languages, both sizes.

2. **The near miss is written across Hik's stomach.** *Artist.* `ground.ts`, `nearMisses()`. The number is born when the thing is already behind him, and `clamp` holds it at the left edge, where he stands. So it covers him for its whole 1.2 s. It is a reward nobody can read.
   - Write it on the pavement, where centimetres already live: row `top` of the measurement, x = 16 px, size 27, `#a80a1c`, no halo.
   - From it, one short red pencil tick up to the pavement line, below the thing, moving off with it.
   - Do not show it while a measurement or a place name is on the screen.
   - *Developer:* leave out `kerb` (`step.ts`, `leaveBehind()`). 27 cm over a 20 cm kerb is not a near miss, and it takes the shine off the real ones.

3. **On small phones the ring round the hole crosses out "Sorry I'm late."** *Artist.* `index.ts`, `redPencil()` call, and `drawTexts()`. At 360 × 640, both languages.
   - The ring for `undrawn` goes round the upper half of the hole only: its lower edge at 0.6 of the hole's depth.
   - The excuse starts 8 px below the ring, not at a fixed share of the pavement.
   - To make room, leave out "Home was …" before shrinking. The excuse is now under the 18 px that `ART.md` promises.

4. **The sandwich label hides things that hang.** *Artist.* `houseNotes()`. A white sheet 170 px wide goes along with him for up to 8 s, from 1.75 m up. It covered Preben's trees and his head. The underside of the washing is at 2.0 m, so it would cover that too.
   - Show it for 2.2 s, and never while something that hangs is less than 4 m ahead.
   - Make it a luggage label, two lines, at most 120 px wide, size 18, trailing **behind** him to the left on its string.

## Should fix

5. **The broken o** reads as a horseshoe magnet. *Artist.* `drawMark()`. Lid shorter than the ring is wide, tilted 12°, with two small knock strokes above it. Then it is a bump and not a shape.
6. **The snail on the pavement** is often only a "Q". *Artist.* `ground.ts`, line 80 on. Draw all of it, body and horns, 40 px long, or drop it.
7. **The margin at night 2** is crowded: hands on "7 × 7 = 77", struck-out sums across two coffee rings. *Artist.* `places.ts`. One sum per ring, hands 0.4 m from any writing.
8. **"who is this?"** still runs under the water house and the written words. *Artist.* Leave the note out where something that hangs, or the water, is within 2 m.
9. **Lamp in The hat's family, night 2**: dark teal on bottle green. *Artist.* Pole and shade `#58c9bb` there. The yellow light stays.
10. **The yellow slip** jumps in at 1.35 times its size and is cut by the right edge for a moment. *Artist.* Grow it from the right edge inwards, so that the pin is the fixed point.
11. **The lower half of the pause page** is empty on tall phones. *Artist.* Nothing new: let the hopscotch or a chalk drawing always lie there.

## Better than asked for

Leave these alone: the nightcap on the house, the sun with bags under its eyes, small Hiks on the cones, the bin that sits up in bed, the sock in the bell, the coat stand with a cone, the pale mitten, and "24 cm" with the arm stretched to the lock.
