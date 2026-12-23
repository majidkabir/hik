# Review 2: the drawing

Reviewed: commit `2523455`, 23 December, about 20:45. Only what is still open.

**Verdict: not passed, but close.** 7 must fix, 11 should fix. None needs a new idea. The hiccup is now the best thing in the game: the pulled-out body, the feet that have not heard yet, the word hanging in the street. All twelve jokes read without their note.

Of the 16 must fix in round 1, 14 are closed. Number 1 (held face) and number 7 (written words) are half done and come back below.

| Aspect | Round 1 | Now | What keeps it from more |
|---|---|---|---|
| The idea | 9 | 9 | |
| Hik: appeal, likeness | 9 | 9 | |
| Hik: acting | 7 | 8 | 6 |
| Line quality | 9 | 9 | |
| Colour | 8 | 9 | |
| Another hand in each place | 9 | 9 | |
| Tall screen | 8 | 9 | |
| Reading obstacles, marks, the way ahead | 7 | 7 | 1, 7 |
| Upside-down street | 8 | 9 | |
| Lettering | 7 | 8 | 2, 7 |
| Gags | 7 | 8 | 3, 4 |
| Falls | 7 | 9 | |
| Pages | 6 | 8 | 5 |
| Icon at 60 px | 8 | 9 | |
| Small phone | 7 | 7 | 3, 5 |
| Contrast | 8 | 9 | Red words 4.4:1 or more |
| Calm motion | 9 | 9 | |

**How it was looked at.** The real simulation in frame bursts: opening, tap, full hold, slip, all 12 gags, all five places, second night, calm. Falls in play: every obstacle except `washing`, which I never met. The opening, pause, settings and fridge in the real app by touch, both languages, 390 × 844 and 360 × 640. Not judged: frame rate, a real phone, `dejaVu` over three rounds, `privacy`.

## Must fix

1. **The written LAMP hangs in the wrong place, so it lies about where the danger is.** *Artist.* `src/art/index.ts`, `stillLife()`: a word is cached as `id + width`, without its height. The picture is made when the lamp is still up at 2.6 m and never again. The box stays there while the real one comes down to 0.7 m. Only the two strings come down, and they end in the air below it. He is hit by nothing.
   - Draw the word at `lo = 0` in the cached picture and move the picture by `lo`. Or do not cache `lamp` words.
   - The box must sit on the end of its strings in every frame, and its underside must be the underside in `?debug=1`.
   - The L of LAMP is also lost in play. Check all four letters after the fix.

2. **The title is cut off at the left.** *Developer.* It is written on the pavement at −6.6 m, and the camera leaves during the first hic. After 1.4 to 2 s it reads "lik", then "ik". It is the only time the player sees the name.
   - Keep it whole on the screen, 16 px from the left, from the first frame until he lands. `stay` already does this for the measurement. Then let it go with the pavement, as now.
   - It has to be gone before "100 cm from the door" is written. `visit.ts:84` takes care of that.

3. **After landing he walks into the right edge.** *Developer.* `CAMERA.follow: 0.9`. For about 0.5 s the mug is cut off, on both phone sizes, at every door.
   - `atHouse` 0.74, `follow` 0.80. His mug reaches 0.55 m past his middle. That is 10 % of the screen at 5.8 m.
   - The house's reaction is over before he lands, so nothing is lost.

4. **The slips cover the joke, and the joke covers a slip.** *Artist.* `ground.ts`, `houseNotes()`, and the front layer in `house.ts`.
   - `otherSide`: the crown of the tree lies over the first letters: "said stay there." Slips go in front of the tree as well.
   - Sandwich: its white slip lands on the door, the number and one eye of the house while she is acting, then touches the yellow slip. Do not show it over the house. Tie it to the sandwich in his hand with a string, as a small label, once he has landed. Or show it only when the yellow slip has gone.

5. **Pause hides Hik on small phones.** *Artist.* `ui.css`. At 360 × 640 the torn strip cuts off his hat and the fridge button lies on his face. At 390 it touches his mug.
   - Under 700 px high: move the strip up by 60 px and make it 40 px lower. Both buttons go on the pavement, under the black line, not on the wall.
   - He must be seen whole on every pause screen. He is the joke: standing on one leg, waiting.

6. **The held face is a black knot at playing size.** *Artist.* `hik.ts`, `face()` and the `cover` hand. The outline is right now, and "too late" with the popped eyes is superb. But between 0.3 and 0.9 s the squeezed eyes slide under the brim, and the three knuckle lines look like the teeth of a skull.
   - Hand: no lines inside. A plain mitten with **one** thumb line, in lighter pink `#ffc2d8`, so it separates from the red body.
   - Hat: 5 cm higher while he holds, so that both eyes are free of the brim.
   - Eyes: 1.25 times as wide, one line each, the left clearly bigger than the right.
   - Test: 390 wide, device scale 1. I should see eyes, nose, hand, two cheeks.

7. **SKRALD cannot be read, LYGTE hardly.** *Artist.* `things.ts`, `stretched()`. Six letters turned on their side in a box of 0.7 × 1.0 m touch each other and the box.
   - SKRALD: two lines, SKR over ALD, upright, pen 0.13 of the letter's width.
   - LAMP and LYGTE: upright letters, two over two, and LYG over TE.
   - Leave one pen width to the dashes everywhere.

## Should fix

8. **The small "hik" is invisible in Our street.** *Artist.* `words.ts`. Cream on a cream wall, half behind him. Tap is the first hic most people see. Make it at least 0.6 m tall, start it 0.2 m further from his mouth, and give it its outline at full strength.
9. **His shadow falls on the hole.** *Artist.* `index.ts`, the `shadow()` call. While he flies over `undrawn`, a violet scribble floats on the black. No shadow over a hole. Clip it at the torn edges.
10. **The hole eats the place name.** *Artist.* `drawTexts()`. In The hat's family it cuts into the letters. Place names start 0.4 m lower while a hole is on the screen, or the hole is 15 % less deep.
11. **Doodles run into writing in The margin.** *Artist.* `places.ts`. The "?" with its arrow is drawn straight across the shopping list, and "who is this?" across a horse. The list is a joke that has to be read in two seconds. Keep 0.3 m of empty squares around both.
12. **The window with the water** is a navy block, heavier than anything else in Tomorrow, and it often hangs half on a roof. *Artist.* Take the inside from the place (`PAL.win`, darker by a third) and keep only the glass and the sill in full black line. On low houses, put it in a gable.
13. **The number 7 on the house** clots into a key at playing size. *Artist.* `house.ts`. Pen thinner by a third, plate 1.25 times as large. She is number 7, and the whole second place is a joke about it.
14. **Under 40 cm the red measuring line** lies across his hat, the porch lamp and the door window. *Artist.* `dimension()`. Shorten the two ticks to end above the hat, and move the number 20 px to the left, clear of the lamp.
15. **Lonely last words**: "leaned on / me.", "left with / it.", "med lys / i." *Artist.* `lettering.ts`, `layout()` and the slips in `ui.css`. If the last line is a single word of up to three letters, take one more word down with it. In CSS: `text-wrap: pretty`.
16. **First frame.** *Developer.* `CAMERA.home` 0.10 leaves his mug against the left edge. 0.16.
17. **The floor in Settings** is empty on tall phones. *Artist.* Put things there that belong inside that door: one blue shoe with room for another, a pile of unopened post, a cone on the coat hook.
18. **The ring at the barrier and the horse** goes over the thing itself and hides the horse's nose. *Artist.* `redPencil()`: at least 14 px of air on each side.

## Two last ideas

- **The hat bumps the i.** On the way down from a full hic he can pass his own word. If his hat touches the letters, the I tips over and leans on the K. No points, no sound of success. People will try it for an hour.
- **She keeps the word.** The HIK he says at the door stays on her wall after he has gone over, and she looks at it. On the next visit the wall has a small, badly painted patch in that place.
