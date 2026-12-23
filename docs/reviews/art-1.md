# Review 1: the drawing

Reviewed: commit `4d51959`, 23 December, about 20:05. Shot from a copy with the coming camera (5.8 to 7.4 m of street, Hik 14 % in).

**Verdict: not passed.** Nobody will mistake this for another game. The turned paper, the five hands, the house on a shoe and the red pencil are studio work. It fails on the thing the game is about: the hiccup being held and coming out. After that come jokes that finish off screen, one ending that never plays, and pages that could belong to any app.

16 must fix, 19 should fix, 8 ideas.

| Aspect | Score | Why |
|---|---|---|
| The idea | 9 | One page used from both ends, and a red pencil that is the only sober one. Original and it explains itself. |
| Hik: appeal, likeness | 9 | The approved character, with a better line. Funny standing still. |
| Hik: acting | 7 | The walk is drunk and lovely, near misses and the slip are funny. Hold and release, the two poses seen most, are the weakest. |
| Line quality | 9 | A real pen with a real angle. |
| Colour | 8 | 1, 3, 4 and 5 are sure of themselves. 2 is loud everywhere at once. |
| Another hand in each place | 9 | Truly five hands, not five palettes. |
| Tall screen | 8 | The two streets frame it well. The lower quarter is empty while he walks. |
| Reading obstacles, marks, the way ahead | 7 | Good in 1, 2 and 5. The margin has false obstacles, and written words cannot be read. |
| Upside-down street | 8 | Not distracting in 1, 3, 4, 5. In 2 it shouts as loud as the near side. |
| Lettering | 7 | The title and the notes are superb. Full stops vanish and the score clogs. |
| Gags | 7 | `houseHasIt`, `doormat`, `turnsRound`, `highDoor`, `otherSide` read at once. Three do not read, and several punchlines leave the screen. |
| Falls | 7 | Ring, arrow and excuse are the best game-over I have seen in this genre. `out` is broken, texts collide. |
| Pages (pause, settings, fridge) | 6 | The fridge slips are charming. Pause and settings are nearly empty squared paper. |
| Icon at 60 px | 8 | Face and hat read. The mouth does not. |
| Small phone (360 × 640) | 7 | Everything fits. Long Danish excuses run into the score. |
| Contrast | 8 | Ink on pavement 10:1 or more. Red on lilac only 3.2 to 3.4:1. |
| Calm motion | 9 | Same picture, still. Loses nothing. |

## How it was looked at

- The real simulation, stepped, drawn by the real `createArt()`: frames every 65 to 75 ms for walk, hold, release, landing and slip. Every gag in 10 frames, six of them enlarged.
- Falls in the simulation: `bin`, `lamp`, `cone`, `barrier`, `ducks`, `jogger`, `bikes`, `hammock`, `undrawn`, `kerb`. `crossout` and `washing` only as posed gallery scenes.
- Obstacles in the places whose pool has them, all five tricks, second night, first run, 360 × 640 in Danish, the squint test at 25 %.
- Pause, settings and fridge in the real app by touch, in both languages.
- Not judged: frame rate, a real phone in the hand, `dejaVu` over all three rounds.

## Must fix

### The hiccup

1. **The held face cannot be read.** `hik.ts`, `face()`, mouth `puff`. The two cheek arcs are `>` and `<` directly under the squeezed eyes `>` and `<`, so he has four eyes. The mouth is a small zigzag that touches the belly x. At playing size it is a scribble.
   - Draw: no arcs. Two real cheeks as shapes, each about 15 cm across, outlined, **outside** the body line at mouth height, lighter pink with one white shine.
   - Mouth: one short, thick, tight line right under the nose, bent down at both ends. At least 10 cm clear of the belly x. Move the x down, or stretch it flat.
   - The icon and the `slipped` sticker use the same face. Fix them with it.

2. **Holding does not grow.** `hik.ts`, `holdFace()`. After 0.08 s the silhouette is finished. From 0.1 to 0.9 s only the colour changes, and colour alone is against the brief.
   - Draw three silhouettes. *Caught it* (0 to 0.3 s): crouched, lips pressed, one eye open. *Full* (0.9 s): cheeks past the hat brim, shoulders up to the hat, on tiptoe. *Too late* (strain): cheeks different sizes, hat lifted 10 cm by the pressure, eyes popped and pointing two ways.
   - The free hand goes over his mouth at the first touch and stays there. Now it waves, as if nothing were the matter. This is the gesture everybody knows for holding something in.

3. **The hic has no picture.** `hik.ts`, `air`; `burst()`. He goes from squashed to normal in one frame, 9 cm taller, with a few small dashes. It is the loudest moment in the game and the quietest drawing.
   - Draw: 0 to 0.06 s, one stretched drawing, body 1.5 times as long and 0.7 as wide, feet still on the pavement, mouth as wide as the body, hat already 30 cm above. Then snap to the present pose. Scale it with `power`: a tap is a burp of a jump, a full one is an explosion.
   - Landing: 0.1 s as flat as the hold, hat arriving 0.08 s later and too low. Now it is a dip of 13 cm that nobody sees.

### Broken

4. **`out` never plays its joke.** `index.ts:87` draws the fall and the hand only while `mode === 'fall'`. `core/view.ts` turns that into `sit` after 0.9 s, and the hand starts at 1.0 s. So nobody ever sees the hand put the hat on the pavement. Instead a whole Hik sits at the bottom of the page on top of "Home was 53 m away", and his shadow is scribbled inside the hole (`index.ts:44`).
   - Test `h.fall?.kind === 'out'` in both lines, whatever the mode. Asleep: the hat alone on the pavement, with z's coming out of the hole.

5. **There is a hanged man in The margin.** `places.ts`, `doodle()` case 2. It is a children's game, but it is a figure on a gallows, more than once on a screen, in a game about a drunk man. The brief says no violence to people, and a store reviewer may see worse.
   - Draw instead: a stick man asking a stick house "is it you?", or the artist's six failed attempts at a hand.

6. **The margin is full of false obstacles.** Same function. Scribbled balls, stairs, a horse and noughts and crosses stand on the ground line, in the same blue, 0.5 to 1.5 m tall. The scribbled ball looks exactly like a small `crossout`.
   - Nothing between 0 and 1.8 m above the pavement except obstacles and Hik. Move the doodles up. What must stay low is pencil grey `#b9bfca` and thin. Drop case 5 entirely, scribbling out belongs to `crossout`.

7. **The written things cannot be read.** `things.ts`, `stretched()`. BIN reads as "BI N", LAMP as "IAMP", KERB is a smudge. In Danish SKRALD, LYGTE and VASKETØJ lose their crossbars and side strokes at the edge of the box. A joke about reading must be readable.
   - Pen no thicker than 0.16 of the narrowest letter, and a gap of one pen width between letters and to the box.
   - LAMP / LYGTE and SKRALD: write downwards, one letter per row, or turn the word on its side. KERB / KANT: write it at normal size above a low dashed box, with a small arrow down.

8. **Windows hang in front of the garden wall.** `backdrop.ts`, live window slots. On low houses in Our street the coloured window is drawn over the cream wall, as a loose orange or violet square. It is there in the first ten seconds of the first run.
   - Clip the slots at the top of the wall, or draw the wall after them.

### Jokes that do not land

9. **The second half of the joke is off screen.** `overRoof`, `spoon`, `goodEvening`, `turnsRound`. By the time the house looks behind itself, checks its keyhole or lifts its chimney, it is cut by the left edge; 0.6 s after he lands only a wall is left. The closer camera makes it worse.
   - Art: start the tag while he is in the air. The house has 1.2 s with the whole screen to itself. It must have reacted before he lands.
   - Developer: keep the camera at the house 0.7 s longer after landing. The first 8 m after the door hold nothing dangerous.

10. **`spoon` looks like a key.** `drawSpoon()` is 24 cm long and thin. At playing size only the note tells you.
    - Draw a soup spoon 60 cm long with a bowl as big as his nose, held up like a trophy, with a shine. At the turn he stirs in the lock and the door handle goes round with it. The real key hangs from his nose from the start, so the player sees it before he does.

11. **`withThePost` has no posting.** He stands, then a few pink lines are at the edge of the door, then he is gone.
    - Hold one picture for 0.35 s: the letter box at belly height, his bottom half sticking out of it, legs kicking, hat left on the doormat. Then the flap snaps shut, and the house swallows: walls bulge, the bulge travels up to the chimney.

12. **`straightThrough` shows a black blob.** The thing passing through is a rounded rectangle, and it slides over brick and eyes as if in front of the house.
    - Draw his silhouette, with cone and mug, **only inside the lit windows**: ground floor, then upstairs across the house's own pupils, which follow it. Nothing on the brick.

### Writing on the pavement

13. **Texts run into each other.** `ground.ts`, `drawTexts()`.
    - After a fall his x lies on the S of "Sorry". Ducks: the red ring lies on "Undskyld".
    - Three-line excuses touch the number: "går." disappears into 25, "while." into 197.
    - After a door: "3 cm from the door", "The margin" and "The house has made you a sandwich." form one knot in three sizes.
    - Give the excuse block its own top, under the marks and the ring, and at least 0.35 of the number's height above the number. The place name waits until the measurement has left the screen, or stands 6 m further on. The sandwich line belongs on a slip thrown with the sandwich.

14. **Full stops vanish.** `glyphs.ts` / `lettering.ts`. A full stop is thinner than one stroke of the letter, and floats half a letter away. "0.8 seconds" reads "0 8 seconds". These lines live from their full stops.
    - A dot as wide as 1.3 pen strokes, pressed hard, close to the letter. Same for `,` `!` `?` `:` and the dots of i. The font too.

15. **The house covers the evidence.** When he falls asleep she stands in front of the lamp head, and the red ring points at brick.
    - Draw the sleeping-scene house before the obstacles. She should stand behind both, and lean over.

### Pages

16. **Pause and settings are templates.** Squared paper, a title, a row of words. Take the font away and it is any app.
    - Pause: do not cover the street. Stop it and tear only a strip of paper across the middle with "Pause" and "Carry on". Hik keeps the pose he had, balancing on one foot, and only his eyes move. The bin looks at its watch.
    - Settings: four switches on the wall inside the front door of the house. Sound: a door bell with a sock in it when off. Vibration: a washing machine that walks. Calm: the house sits or hops. Language: two doormats, WELCOME and VELKOMMEN. Keep the words and the On / Off beside them, and the 66 px rows.

## Should fix

17. **Far zoom.** 7.4 m of street makes him 67 px tall with hat, the size that was just called too small. If the way ahead needs 7.4 m, make eyes, nose and mouth 1.2 times larger on the same body.
18. **Nearly our street, far side** has the same strength as the near side. Leave two colours out of three uncoloured, outline only. Quiet, says the story.
19. **Bicycles** look like six birds with white beaks. One wheel clearly in front of another, a chain, a pedal, handlebars seen from the side, baskets on two of them only. Fallen: wheels in the air, one still turning.
20. **`crossout`** hides its horse completely. Let head, one ear and a worried eye stick out of the scribble at the top left, tail out at the right.
21. **Night 2 bin** wears a Santa hat: red with a white bobble. Make it a striped nightcap, lilac and white, long, over the edge.
22. **Score digits** clog. The holes in 8, 6 and 0 close at this weight. Weight down by a fifth.
23. **The number at the key** ("75 cm") lies over neighbours' windows. See idea B.
24. **Red writing on lilac** (places 1 and 3) is 3.2 to 3.4:1. Use `#a80a1c` for words there. Keep `#cf1126` for x, o and ring.
25. **Kerb** is a grey crumb on cream. Give it 1.5 times the line and a solid yellow top, so it reads at the right edge.
26. **The hat's family** has too many white eyes. Only the grandmother and the one he is passing look at him. The rest have closed eyes. His hat then stands out from the orange.
27. **Curtains fade** over people like a slide show. Two cut drawings: half drawn, drawn.
28. **The sandwich** starts in the middle of the roof. An upstairs window opens, it flies out, the window shuts.
29. **`birdBox`**: he hics a metre away. His nose must be in the hole at the turn, and come out with a small pop.
30. **Boo** hangs from posts that end 0.3 m above the pavement. The **glass of water** stands on a plank between two windows. Posts to the ground, glass on a sill with a hand just letting go of it.
31. **The sun** often has a roof ridge through its nose. Keep spires out of its face.
32. **First frame**: mug and arm are cut by the left edge, and the title comes later. Start at 18 %, with the title already half written.
33. **The red ring** often encloses Hik too, and in `kerb` and `lamp` he covers the culprit. He should fall to the left of it.
34. **Lower pavement** is blank while he walks. One dry thing every 15 m, in the pavement's own tone, below the x line: a hopscotch that goes 1, 2, 7, 7, 7.
35. **Empty fridge**: 41 identical red dots. Eight different magnets, a letter, a banana, a cow, and a handle on the door.

## From good to unforgettable

- **A. The word is the hiccup.** When he hics, HIK comes out of his mouth in marker, as big as the hold was long. A tap is a tiny "hik". A full one is a metre tall. It stays where it was said, hanging in the street, and scrolls away. The slip comes out misspelt: "KIH". On the way down he can bump his hat on the dot of the i. This is the trailer, the store picture and the title in one. Keep it behind the things in the way, in one pale colour, so it never hides anything.
- **B. The sober dimension line.** At the door the red pencil draws a proper technical measurement between key and lock: two ticks, two arrow heads, "75 cm" in the middle. It is squeezed as he creeps. At 11 cm the number no longer fits and is written above with a small arrow. The only accurate drawing in the game measures his failure.
- **C. The arm that wants to get home.** While he holds at the door, the key arm grows. Below 40 cm it is as long as he is, thin, trembling, and the rest of him leans back with the hiccup. Then the hic takes him, and for one frame the hand is still at the lock.
- **D. The far side notices.** The upside-down street has the same evening. Once in each place, somebody up there walks past the other way, upside down, with a cone on his head. He lifts it. Never explained.
- **E. The artist gives up on him.** The eraser and the pencil come in from the edge of the screen after the third fall in the same place: a hand rubs out the thing that hit him, thinks, and draws it again exactly where it was.
- **F. The hat has its own evening.** It turns to every lamp, bin and cone, sulks after a bonk, and is always last to land. In the family it introduces itself. On the end screen it falls asleep before he does.
- **G. The house practises.** In the 8 m before the door she straightens her number, breathes in, and tries out her open door. When he is through or over, all of it drops at once.
- **H. The icon hiccups.** Cheeks as in 1, past both edges of the square, and the hat cut by the top as it lifts off. A face about to burst is a better promise than a face looking surprised.

## Keep, whatever happens

The torn change of place at the door. Night 2 cones with small Hiks as hats. Preben. The wrong houses' eyes. The slips pinned to the wall. The house's blue shoe. The level beer. `houseHasIt`, exactly as it is.
