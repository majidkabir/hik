# Hik: story and rules

Units: 1 m is Hik's body without the hat. Seconds and metres throughout. "Hic" is one hiccup. The numbers here and in `src/core/tuning.ts` are the same; `node tools/story-check.mjs` checks them on the real game code (results in section 10).

**Where things are.** One line of metres, never reset. Hik's position is the middle of his feet; x and o mark that point. An obstacle's position is its front edge. "Seconds before an obstacle" is counted to the front of his hit box, 0.25 m ahead of his feet. 0 m is where he lands the first time. The first door is at −4.5 m, the others at 60, 170, 280, 390 and 500, and he lands 4.5 m past each.

**Three rules that make it this game**
1. Every hiccup has to come out somewhere. The player only decides where.
2. Hik is not looking for his house. His house is out looking for him.
3. When he loses, he writes home to apologise. When he misses home, home writes back.

## 1. The story

1. Hik lives at number 7, and all he has to do is get a key into a lock.
2. That takes about four seconds of standing still, and he has the hiccups.
3. Every time the key is nearly in, *hic*, and he goes over the roof and lands further down the street, facing the wrong way.
4. The house was worried, so it put on the only shoe left at home (his other blue one) and hopped out to find him.
5. It keeps overtaking him and waiting round the next corner with the porch light on, and he keeps going over the top of it.

**Why it never ends:** the thing that carries him forward is the thing that stops him getting in. The house always gets ahead of him again, because it hops on one shoe but it does not stop to talk to lamp posts. The player sees it in the background about 15 m before each visit, hopping past behind the rooftops with its light on.

The missing shoe on the character sheet is therefore the plot. Never mention it in text. Let people notice.

**Drink:** nobody in the game drinks, including Hik. The mug is never lifted to the mouth. Its job is to be a spirit level (trick 5) and to be in the way.

## 2. The control

One finger, anywhere on the screen. No swipe, no second button.

| The player | Hik |
|---|---|
| does nothing | Hics by himself every 2.6 s, falling evenly to 2.0 s at 500 m (formula in section 10), counted from his last landing. A small hop, 0.8 m. |
| touches | Holds it in. Cheeks fill, he goes red, knees bend: hit height drops from 0.85 to 0.60 m within 0.08 s. He keeps walking at full speed. |
| lets go | It comes out at once. Longer hold, higher hic. |
| holds past 0.90 s | No higher. He shakes, hums, and the hat lifts. This is the warning. |
| holds past 1.35 s | It slips out by itself: 1.4 m, spinning. Two aftershocks follow, 0.8 m each, 1.0 s after a landing. |
| touches in the air | Already holding the next one. It grows as normal but stops at 0.90 s, and goes on from there when he lands. So he always has 0.45 s left on the ground. |
| lets go in the air | He cannot hiccup in the air. It comes out when his feet touch. |

The small print:
- Let go and touch again in the air: the last hold counts, the earlier one is forgotten.
- After a slip the finger does nothing until it has been lifted.
- A touch before an aftershock swallows that one and is a normal hold. The other still comes.
- Water sets the limit to 2.0 s, at the touch or, if he is already holding, when he drinks it. The shaking still starts at 0.90 s and builds more slowly.
- While he is cured (section 7) touches do nothing. A finger still down when it ends counts from that moment.

| Hold (s) | Height (m) | In the air (s) | Distance at 3.2 / 5.6 m/s |
|---|---|---|---|
| tap, up to 0.10 | 0.80 | 0.52 | 1.7 / 2.9 |
| 0.30 | 1.25 | 0.65 | 2.1 / 3.6 |
| 0.50 | 1.70 | 0.75 | 2.4 / 4.2 |
| 0.70 | 2.15 | 0.85 | 2.7 / 4.7 |
| 0.90 | 2.60 | 0.93 | 3.0 / 5.2 |

Height is a straight line from 0.10 s to 0.90 s. Gravity 24 m/s². Up-speed at release is `sqrt(2 × 24 × height)`. Walking speed is never changed by holding or hopping, except at his own door.

**What this gives that a jump button cannot**
- **Holding does two jobs.** It ducks him *and* loads the next hic. Going under something low always leaves you with a hiccup to spend, so every low thing is a question about what comes after it.
- **Sometimes the skill is not going up.** Under Preben's hammock (section 6) the hiccup he would have had anyway is the danger. You hold on and hope it is a short hammock.
- **Doing nothing is a move.** Now and then his own hic lands perfectly. Good players learn to leave him alone.
- **Things hear it.** Bicycles fall over, cones catch it, Preben wakes.

**x and o.** Hik has a small x for a belly button. The same x is drawn on the pavement where the next hic will happen if the player changes nothing.
- Not touching: x marks his own next hic. It is drawn from 1.2 s before.
- Holding: x marks the place where it will slip out. An o marks where he lands if you let go now, and it slides forward as you hold.
- In the air with a hic waiting: x is on the landing spot.

It looks like somebody's noughts and crosses. It is the whole tutorial, and it is why a death is never a mystery. x and o differ in shape, not only colour.

**Sound carries it too:** the last four footsteps before his own hic go up in pitch. While holding, a closed-mouth hum rises, and wobbles after 0.90 s. Vibration: a light tick every 0.15 s after 0.90 s, one thump on release.

**Fairness**
- Hit box: 0.50 wide, 0.85 tall (0.60 held). **The hat does not count.** If only the hat is touched it flies off, spins and lands back on his head. That is the near miss.
- Sizes in section 6 are hit sizes. A drawing may be up to 10 % larger, never smaller.
- For pits only the middle of his feet counts.
- Knees bend in the frame of the touch. The hic is in the frame of the release. No input is ignored, except for 0.35 s after a fall and while he is cured.
- Held in the air, the hit box shrinks from the top.

## 3. How the world is drunk

Five tricks.

- **Length:** 30 to 45 m, except `dejaVu`, which is as long as its three rounds.
- **First night:** each trick once, at the distance in the table. In places 3, 4 and 5 there is an even chance of one older trick (never `dejaVu`) from 62 m into the place.
- **From 500 m:** two slots in each place, 14 and 62 m into it. Each is used three times in four, half of those by a pair. Allowed pairs: `oneEye`+`lean`, `dejaVu`+`catching`, `dejaVu`+`words`, `dejaVu`+`lean`. Our street is too short for any.
- A trick changes what a place is made of only by leaving out things it cannot use. `catching` adds cones. No trick runs into the last 10 m before a door.

| # | Trick and first use | Rule | How you can tell | Calm motion version |
|---|---|---|---|---|
| 1 | **One eye shut** `oneEye`, 85 m (first run ever: 83 m) | Things are drawn twice, 1.6 m apart. One is not there. Holding makes Hik shut one eye, as people do, and the false one fades in 0.12 s for as long as you hold. Looking costs you a hiccup. Only `kerb`, `bin`, `lamp`, `cone`, `barrier`, `crossout` and `jogger` are doubled, and only they stand here. The false one is before or after, at random. | The real one has a shadow and touches the ground (for a lamp: the foot of the post). The false one floats 0.1 m up with no shadow, always. | Same pairs, same distance. They stand still instead of drifting 0.05 m. |
| 2 | **Been here** `dejaVu`, 121 m | A washing line or a loaded pair, then one plain thing. The group comes three times with identical gaps and background, down to the same cat in the same window. The third time the plain thing has been swapped. The gaps fit the harder of the two, with less slack than elsewhere but never under 1.0. On the first night it is about 38 m long. If it does not fit before the door, it is left out. | The swapped one is still wet: thick ink and drips, visible as soon as it is on screen. The cat has turned its head. | No change needed. Drips are drawn, not moving. |
| 3 | **It's catching** `catching`, 170 m | Cones catch his hiccups, always, everywhere, whether the trick is on or not. The trick is a stretch with extra cones, opening with one. A cone less than 4 m ahead when he hics does one of its own 0.6 s later, 1.9 m high, in the air for 0.80 s. Hic late and you are over it before it goes. Hic early and you stroll underneath. In between, you meet. A cone already in the air cannot catch another. | A cone that has caught it opens its eyes, puffs up for the full 0.6 s and shows its own x. | Same timing. The puff is one changed drawing, no shaking. |
| 4 | **Couldn't be bothered** `words`, 280 m | The artist stops drawing things and writes what they are. BIN is a bin. LAMP hangs where a lamp hangs. It hits just as hard. Only `bin`, `lamp`, `kerb`, `washing` and `hammock` are written, and only they stand here. | The word is stretched to fill the hit size, inside a dashed box. Hanging words start exactly at the underside: LAMP is 0.6 m tall, WASHING and PREBEN 1.0 m. Two pencil strings go up from each out of the picture, because it is solid all the way up. | Same. Nothing moves. |
| 5 | **Ask the mug** `lean`, 390 m | The street slopes gently up and down, and he walks up to 12 % slower uphill and faster downhill: `speed × (1 + 0.12 × ease × sin(x / 9))`. `ease` goes smoothly from 0 to 1 over the first 4 m and back over the last 4, so it begins and ends flat. | The beer in the mug is always level, so its tilt against the glass shows the slope. x and o already include it. | The view does not tilt. The pavement is drawn as low hills, with small arrow strokes on the downhill parts. Same speeds. |

The opposite trick is a pick-up, `boo` (section 7): for four seconds he has no hiccups and the world is drawn properly. Straight lines, correct colours, no music. It is so tidy that he keeps apologising to it.

Everything else that wobbles is only looks and must never move a hit box or change its apparent place by more than 0.05 m.

## 4. Missing home

The house visit is a small game of nerve, not a cut scene. The player holds; the house does the joke.

**The house:** 3.2 m wide, 3.6 m tall, number 7, door in the side facing Hik, porch light on, standing on one large blue lace-up shoe. It hops, turns, bends and looks worried with its two upstairs windows.

**How a visit runs** (2.5 to 4.8 s from the gate, by speed and nerve)

| When | What happens |
|---|---|
| Gate, 8 m before the door | Clear pavement. The key comes out. The x settles on the doormat, 1.45 m before the door: that is where his feet are when the key, held out 0.45 m, is 1 m from the lock. |
| T0: key is 100 cm from the lock | His own hic is due exactly now. If the player is not holding, it happens, and that is a measurement too: "100 cm from the door". |
| T0 onwards, holding | He creeps. Key to lock shrinks 72 cm per second. The number is written beside the key. The 1.35 s limit still counts from the touch, and water does not help: nerves. |
| Let go | That is the measurement: "11 cm from the door". |
| Slips out | No measurement. |
| The hic | Normally over the house: 5.0 m high, 1.2 s, gravity 27.8 for this one flight. Gags 4, 5, 7 and 8 send him under, through, past or round instead, in the same 1.2 s. The turn and tag play meanwhile. From wherever he was, he lands 4.5 m past the door, walking, and control is back at once. |

- Letting go early, before T0, is a hic there and then. The flight stretches to the same landing, and it is measured in metres ("3 m from the door").
- **30 cm or closer:** the house has packed him a sandwich and throws it after him from the window. It is in his hand before he lands, whichever way he went (section 7). To get there, touch no more than 0.38 s before T0 and let go in the last moment.
- Best possible is 3 cm. Touch exactly on time, let go exactly before it slips. Never 0. Nobody gets in.
- **The house answers.** The measurement is written on the pavement 0.6 m past the landing. The house's note is written 4.6 m past it, every time, not only the first, and scrolls away with the street. The gift kerb is at least 8 m on, so the note never covers anything.

**The twelve gags.** Same control, same timing, different disaster. Unseen ones come first, in this order; after that, shuffled without repeats. "Turn" is at the hic, "tag" is during the flight and the first metres after.

| # | id | On the way in | Turn | Tag |
|---|---|---|---|---|
| 1 | `overRoof` | Key out, tongue out, concentrating | Straight up and over | The house looks up, then behind it, then takes its porch lamp and looks underneath itself |
| 2 | `spoon` | Holds the key up proudly. It is a spoon. | He stirs the lock | The house checks its own keyhole. The real key was on his nose. |
| 3 | `turnsRound` | The house turns to give him the door | The door is now on the far side; he hics against bare wall | It keeps turning to find him, one full lap |
| 4 | `doormat` | He wipes his feet, one shoe, one sock, very thoroughly | The doormat shoots off under the house with him on it (he goes under, not over) | He surfs out of the back, steps off, wipes his feet again |
| 5 | `straightThrough` | The door opens by itself. Warm light. | He flies in at the front | Lights go on window by window as he passes through, then out at the back. Both doors close politely. |
| 6 | `withThePost` | He gives up on the key and tries the letter box | He is posted, flat | Out of the chimney, still flat, with two letters. Pops back to round. |
| 7 | `houseHasIt` | The house is holding its breath. Red gutters. | *House* hics, right over him | He walks on underneath, looking for a door. The house lands behind him. |
| 8 | `otherSide` | No house. Just a tree with a porch light behind it. He tries the key in a knot in the bark. | He looks round the left as it looks round the right | Two heads round the same tree, twice, always the wrong side |
| 9 | `birdBox` | A house far away in the distance. He gets there. It is a bird box. | His nose is in the hole | The real house tiptoes past behind him, not to disturb |
| 10 | `highDoor` | The artist has put the door upstairs, 2.6 m up. The house pretends this is normal. | On the way up he passes it at arm's length and rings. Ding. | The house spins round to open. On the way down he passes it again and rings. Dong. |
| 11 | `goodEvening` | He does not know it. He lifts his hat to it. | Hics in the middle of the bow | The house lifts its chimney back |
| 12 | `lace` | Its lace is undone. He kneels to help. | Hic, with the bow half tied | It is tied to a lamp post. The house hops off, and so does the lamp post. |

Up to 100 cm, gag 5 measures "from the bed", 8 "from the wrong tree" and 9 "from the bird". Everything else, and everything over 100 cm, says "from the door".

**Build it as a kit, not twelve films.** One house with poses (hop, turn, bend, squash, door open, lights, chimney lift), Hik's existing poses, and one prop slot. Each gag is a row of timed poses in `src/content/`. Calm motion: same poses, cut between them, no shake or zoom.

## 5. Places

A night is 500 m. Each place ends at a door. Then it is the same street again, later. What each place is made of is in section 6.

| # | Place | Metres | Mood and light | Colours in words | Only here |
|---|---|---|---|---|---|
| 1 | **Our street** | 0 to 60 | Late evening, everyone nice, windows lit | Butter-yellow sky, tomato roofs, hedge green, long lilac shadows | Every neighbour's window has someone closing the curtain as he waves |
| 2 | **Nearly our street** | 60 to 170 | The same street, printed wrong. Quiet. | The same drawings with swapped colours: mint sky, pink grass, blue brick. Colour sits 0.1 m beside its outline. | House numbers 7, 7, 7, 7. The wrong houses look away. |
| 3 | **The hat's family** | 170 to 280 | Roadworks at night. Blinking lamps, a family party. | Deep blue-violet, orange, one white stripe through everything | Cones have faces. The hat turns to look at each one. The big one in the background is the grandmother. |
| 4 | **The margin** | 280 to 390 | He has walked off the picture. Paper silence, pencil footsteps. | Off-white squared paper, blue ballpoint, one red line down the side. Hik is the only thing in colour. | The artist's notes, a shopping list (`noteList`: the red pencil on it is the one that circles his falls), a coffee ring for a moon, arrows pointing at Hik with "?" |
| 5 | **Tomorrow** | 390 to 500 | Sunrise. Everybody else has slept. | Washed-out peach, pale milk blue, thin long shadows pointing at him | People going to work, bread smell drawn as a line he follows with his nose. The sun is the only one looking straight at him. |

**The next night.** Same order, one thing worse in each. Only the bins change a hit size. From 1000 m night 2 repeats, with the number going up.

| Place | From 500 m |
|---|---|
| Our street | Bins lie down in nightcaps. Curtains already closed. |
| Nearly our street | All the wrong houses wear one shoe |
| The hat's family | The cones wear small pink Hiks as hats |
| The margin | The artist has started correcting himself: notes crossed out and written again, still wrong |
| Tomorrow | It is called The day after tomorrow. The jogger has yesterday's shirt on, and still comes towards him. |

Place names are written on the pavement 11 m past the landing. When Our street begins again, "Night 2" is written 4 m further on. They never stop play.

## 6. Obstacles

Twelve. "From" is the place it first appears. The windows are for the slowest speed you can meet it at, the hardest case. "Window at the best hold" is how early or late the release may be. At the shortest hold given it is at least 0.16 s.

| id | What | Size w × h (m) | What it does | How to beat it | From | Window at the best hold | The joke |
|---|---|---|---|---|---|---|---|
| `kerb` | A kerb | 0.3 × 0.2 | Nothing | Any hic, often his own | 1 | 0.64 s | He looks at it with respect. |
| `bin` | Wheelie bin, put out a day early | 0.7 × 1.0 | Lid nods as he passes over | Hold 0.6 s or more | 1 | 0.35 s | It is the most reliable person on the street. |
| `lamp` | Street lamp | 0.6 wide, underside 0.7, up out of reach | Stands straight, then bends down from 5 m away to see if he is all right. Fully down at 3 m. | Hold to duck, at least 0.42 s | 1 | 0.93 s spare | It is concerned. It shines in his face. |
| `washing` | Washing line, always with a `kerb` under it, 0.75 m in | 1.8 wide, underside 2.0 | Sheets swing, underside does not move | Small hic only: tap to 0.25 s | 2 | 0.33 s | The pants are his. He does not say so. |
| `bikes` | Six parked bicycles | 3.0 × 1.0 | Too long to clear on the first night. Later it can be done, just. Any hic less than 5 m away tips the first one, then the rest, 0.08 s apart, each flat 0.15 s after it starts. Flat ones he walks over. | Hic within the last 5 m, but at least 0.2 s before. Do not arrive quietly. | 2 | 1.2 s (0.6 s at top speed) | Every bell rings as he walks across. |
| `hammock` | Preben, asleep between two trees | 2.4 wide, underside 1.05 | Clear if Hik walks. Not if he hics. | If the x is under Preben, hold until you are out | 2 | 0.54 s spare | Preben is never angry. |
| `undrawn` | A hole in the drawing. The artist rubbed the pavement out until the paper tore: ragged dark edge, near-black inside, the pavement line stopping in an ink blot on both sides. The same in every place. | 1.2 wide, 2.4 from place 4 | He falls out of the drawing | Hic across. Wide one: hold 0.5 s or more | 3 | 0.64 / 0.35 s | A pencil note above it: "remember pavement". |
| `cone` | Traffic cone, a relative of the hat | 0.5 × 0.7 | Catches hiccups (trick 3) | Late: hold 0.3 s or more, over it. Early: under it. | 3 | 0.55 s | It and the hat greet each other. |
| `barrier` | Roadworks barrier with a lamp | 0.3 × 1.6 | Lamp blinks once a second | Hold 0.65 s or more | 3 | 0.38 s | Sign shows a man digging. Behind it, no digging. |
| `crossout` | A mistake the artist scribbled out | 0.9 × 1.5 | Scribble redraws itself in place | Hold 0.75 s or more | 4 | 0.27 s | You can just see it was a horse. |
| `ducks` | A duck and four ducklings, in a row | 2.0 × 0.35 | They stop and look at him. They are never hurt: if he fails, he sits down and they walk round him. | Hold 0.65 s or more, for length not height | 5 | 0.27 s | The last one has a small cone on. |
| `jogger` | Someone out running | 0.5 × 1.25 | Comes in from the right edge, 8.6 m ahead, towards him at 1.0 m/s. The gap is measured where they meet, so nobody runs through another obstacle. | Hold 0.5 s or more | 5 | 0.48 s | Says "Morning!" whatever happens. |

After 500 m the bins have gone to bed: `bin` lies down, 1.1 × 0.7, hold 0.45 s or more.

`lamp`, `hammock` and `washing` hang from above and are solid as high as he can go. They cannot be jumped.

**What each place is made of**

| Place | Drawn from |
|---|---|
| 1 | `kerb`, `bin`, `lamp` |
| 2 | `bin`, `washing`, `bikes`, `hammock`, `lamp` |
| 3 | `cone` (twice as likely), `barrier`, `undrawn`, `lamp`+`barrier` |
| 4 | wide `undrawn`, `crossout`, `bin`, `washing`, `hammock`, `lamp` |
| 5 | `ducks`, `jogger`, `bikes`, `washing`, `kerb`, `hammock`+`ducks` |

**Gaps.** Gaps are measured in time, then turned into metres at the walking speed at that spot. From the back edge of A to the front edge of B:

    gap = speed × (exit(A) + 0.30 + entry(B)) × slack × random(1.00 to 1.25)
    slack = 1 + 0.7 × e^(−distance / 220)        1.7 at the start, 1.2 at 280 m, close to 1.0 from 900 m

| | exit(A): time until he can be back on his feet | entry(B): time needed before it |
|---|---|---|
| ones you hop | flight of a full hic released as late as possible | shortest hold with a 0.16 s window + time to rise to its height + 0.10 (`cone`: + 0.35) |
| `lamp`, `hammock` | 0.10 + flight of the hic you had to hold | 0.30 |
| `bikes` | 0.10 | 0.45 |
| `washing` | 0.35 | 0.35 + 0.75 / speed |

- The 0.30 is time to notice. Holding in the air is a bonus the formula does not count on.
- **Loaded pairs** break the rule on purpose: the hic you held under the first clears the second. `lamp` then `barrier` 0.76 s later (from 170 m, release window 0.38 s). `hammock` then `ducks` 0.40 s later (from 390 m, release window 0.25 s).
- **Gift:** after every house, and at every start, the first obstacle is a `kerb`. Its front edge is 0.25 m + 0.10 s × speed past the x of his own first hic. Leave him alone and he clears it. It can never end a run: if he walks into it he stumbles for 0.3 s, says nothing, and goes on at the same speed.
- **The generator tests itself.** Nothing is put down until a way past it has been found with every release 0.05 s early or late. If there is none, it moves 0.3 s further on and is tested again, up to 12 times. A pair moves as one; its inner gap is fixed.
- Never the same obstacle twice running, except `cone`.
- The last 10 m before a door are clear.

## 7. Pick-ups, score, and the fridge

Three, and all of them are well-meaning. Take one by touching it, 0.6 m reach from his middle. No coins, nothing to hoover up.

| id | What | Where | Effect |
|---|---|---|---|
| `water` | A glass of water on a window sill, 2.1 m up | One in each place from 60 m on. Reached by a hold of 0.3 s or more, always on a clear stretch. | 8 s: his own hiccups stop and he can hold for 2.0 s instead of 1.35. The x is drawn lying down. |
| `boo` | A bedsheet on a washing line that says boo | Every 200 to 300 m from 170 m, at walking height, on a clear stretch. Never less than 6.6 s of walking before the last 10 m of a place, and never inside a trick other than `catching`. | **Cured** for 4 s. No hiccups, no control, no danger: he walks upright, things step out of his way, the drawing is suddenly correct. Then one hic, and everything is back. Things keep stepping aside until 1.0 s after he lands. |
| `sandwich` | Rye bread and liver pâté, from the house | Only by getting within 30 cm of the door. It is thrown after him. | Rides in his free hand. The next fall is forgiven: the sandwich takes it, he pops up 1.0 m and is safe for 1.0 s. Over `undrawn`, the artist quickly draws a plank. He carries one at most. |

**Score.** One number: metres past his first landing. It is written on the pavement as "212 m too far". A second record is kept: closest to the door, in centimetres. One is for nerve, one is for stamina.

**The fridge.** The only thing kept between runs, and it is not a currency.
- Every way of falling gives an **excuse**, a note from Hik to the house. There are 29.
- Every gag gives a **note**, from the house to Hik. There are 12. He has already read it on the pavement; the fridge is where they are kept.
- The first time you get one, it goes up on the fridge door with a magnet. Empty magnets show how many are missing. That is all it does.
- Together they read as a very patient marriage. For excuses, one not yet seen is always picked first.

**Why one more go**
- After a fall he is told how far away home was. It is always less than 110 m.
- Your record is a chalk line across the pavement. You can see it coming.
- Falling over something new is worth it.
- 11 cm.

## 8. The end of a run

| Way | When | Picture |
|---|---|---|
| Trip | Walks or lands into something standing (`kerb`, `bin`, `bikes`, `cone`, `barrier`, `crossout`, `ducks`, `jogger`) | Trip pose, then sits. Nobody is hurt, including him. |
| Bonk | Touches something from below (`lamp`, `washing`, a cone in the air) | The hat is pushed down over his eyes |
| Woken | Hics under `hammock` | Preben sits up, and they shake hands |
| Out of the drawing | `undrawn` | He falls below the paper's edge. His hand comes up and puts the hat on the pavement. |

**What is shown**

| Time (s) | |
|---|---|
| 0.00 | Freeze. The artist's red pencil circles the thing that hit him and draws an arrow. The takeoff x stays visible. So: what, and where it went wrong. |
| 0.35 | Touch is live. The excuse is written on the pavement: "Sorry I'm late." and one line. Under it: "212 m too far", and "Home was 68 m away". |
| tap | He drops in from above, as if over the roof, and is walking 0.5 s later |

The restart is anywhere on the screen. Fridge and settings are two small drawings at the top, outside the thumb area. Not touched for 4 s: he falls asleep, and the house hops in from behind and stands over him with its porch light on.

Pause: a small button at the top, or leaving the app. Touching to carry on also starts a hold, and the street eases back to full speed in 0.6 s.

## 9. The first 60 seconds

There is no title screen in front of the game. The game is running and the name is written on the pavement he walks on.

- **Every launch opens at the gate**, 3.5 m before the first door, as below. A restart after a fall opens at 0 m, dropping from above.
- **Before the first touch of a launch nothing can go wrong.** Whatever he walks into says sorry (`shoved`) and shuffles 4 m on. Things behind it make room, always at least 1.9 s apart. In the last 10 m before a door they step aside instead. If nobody has touched by the door at 60 m, he lands at 0 m again. So an untouched phone shows a man apologising to a bin all evening, and no record is set.
- **First run ever:** the layout to 170 m is fixed, and after the first touch two more mistakes are free in the same way. With the sorry comes a pencil thumb on the pavement: it presses where to press and lifts where to let go.

| Second | Metres | What happens | What the player learns |
|---|---|---|---|
| 0 | −8 | He is at his own gate. Key out. The house is lit. He tiptoes. | He wants to go in there |
| 2.2 | −6 | Not touched: *hic*. Over the roof. First laugh. (Touched: he puffs up, creeps, and then the same.) | The hiccup is the problem |
| 3.4 | 0 | Lands. "Too far" starts to count. "You went over me. I was the one with the light on." | Further is the score. The house talks. |
| 5 | 5 | An x appears on the pavement ahead, footsteps climb | Something will happen there |
| 6 | 8.4 | He hics on the x, over the gift kerb, alone | He does it himself, at the x |
| 9 | 18 | A bin, taller than that hop. The x is under the far end of it: his own hic will come too late. Any touch makes his cheeks fill and an o slide forward. | Touch holds it, letting go throws him, o is where he lands |
| 12 | 29 | A lamp bends down. Holding ducks. Letting go after it: the biggest hic so far, over nothing, for fun. | Holding is also ducking, and it has to come out |
| 15 | 38 | A bin, then a kerb at 47 | Repeat it properly |
| 17 to 19 | 44 to 51 | Behind the roofs, the house overtakes him on one shoe | It is looking for him |
| 19 | 52 | The gate. The key. The number beside the lock counts down. | Hold as long as you dare |
| 22 to 23 | 60 to 64.5 | "64 cm from the door." The real key was on his nose. | He nearly had it |
| 26 | 74 | Nearly our street. Gift kerb. | |
| 27 | 79 | Six bicycles. They fall over at his hic. | Things hear him |
| 28 to 35 | 83 to 106 | One eye shut: bin 88, lamp 94, bin 102.3, each with a false twin. It fades while you hold. | Holding is also looking |
| 36 | 112.5 | Preben. Land normally after the last bin, do nothing, and the x is under him. | Now do not let go |
| 39 to 48 | 122 to 160 | Been here, been here, been here. Third time, one is wet. | Look, don't only remember |
| 49 to 53 | 162 to 174.5 | Third house. By now there may be a sandwich. | Being brave pays |
| 56 | 184 | Gift kerb. The hat's family. | |
| 59 | about 195 | The first cone opens its eyes | He is contagious |

From 170 m the street is random. About one first run in five ends before 30 s (section 10). The next go starts at 0 m and in half a second.

## 10. Difficulty

    speed = 3.2 + 2.4 × (1 − e^(−distance / 350))   m/s

| Distance (m) | Walking time (s) | Speed | His own hic every | Slack in gaps | Street seen ahead | New |
|---|---|---|---|---|---|---|
| 0 | 0 | 3.2 | 2.6 s | 1.70 | 6.0 m, 1.9 s | hop, hold, duck |
| 60 | 18 | 3.6 | 2.5 s | 1.53 | 6.2 m, 1.7 s | don't hic, small hic, `oneEye`, `dejaVu` |
| 170 | 46 | 4.1 | 2.4 s | 1.32 | 6.5 m, 1.6 s | pits, `catching`, loaded pair |
| 280 | 72 | 4.5 | 2.3 s | 1.20 | 6.9 m, 1.5 s | wide pits, `words` |
| 390 | 95 | 4.8 | 2.1 s | 1.12 | 7.2 m, 1.5 s | length, oncoming, `lean`, second loaded pair |
| 500 | 118 | 5.0 | 2.0 s | 1.07 | 7.6 m, 1.5 s | night 2: two tricks together |
| 1000 | 212 | 5.5 | 2.0 s | 1.01 | 7.6 m, 1.4 s | nothing. He is just tired. |

The screen shows 7.5 m of street at the start and 9.5 m from 500 m. Hik stands one fifth in from the left. The camera moves back slowly, so he starts large.

Obstacles do not need finer timing as it gets faster (windows get wider with speed). It gets harder because there is less time to think, less gap to recover in, and one hic starts to decide the next.

His own hic: `max(2.0, 2.6 − 0.6 × distance / 500)` seconds.

**Checked** with `node tools/story-check.mjs` (about half a minute). It runs the real rules in `src/core`, not a copy. The results below are with the changes in section 13 made.

- **Single things:** all can be beaten at every speed they are met at, slope included. The best hold gives 0.27 s or more, the shortest hold given at least 0.16 s.
- **Loaded pairs:** 0.38 s and 0.25 s to let go. The tightest in the game is the second.
- **Gift:** with the middle of his feet as origin, his own hop is 0.50 m up at the front of the kerb and 0.64 m or more over the back. The kerb is 0.20 m.
- **Been here:** fits in 198 of 200 streets on the first night, 38 m long. In the other two it is left out.

| Player (60 runs each, model) | Middle run | Half of all runs | Under 30 s |
|---|---|---|---|
| Clumsy, first run ever | 43 s, 145 m | 33 to 105 s | 11 of 60 |
| Clumsy, later runs | 43 s, 153 m | 10 to 95 s | 19 of 60 |
| Perfect | all 12 still walking at 240 s, 1150 m, where the test stops | | none |

Clumsy means 0.2 s to react, 0.05 s of tremble, and one hold in twelve badly wrong. It is a model, not a person. The false twin and the wet swap change what you know and not what you hit, so no simulated player can tell us whether they are fair. People have to.

## 11. All text

Hik writes the excuses. The house writes the notes. The artist writes everything else. Nobody uses exclamation marks except the jogger.

**Screens**

| Key | English | Danish |
|---|---|---|
| `title` | Hik | Hik |
| `score` | {n} m too far | {n} m for langt |
| `best` | Best: {n} m too far | Rekord: {n} m for langt |
| `newBest` | Further than ever | Længere væk end nogensinde |
| `closest` | Closest: {n} cm | Tættest på: {n} cm |
| `newClosest` | Closer than ever | Tættere på end nogensinde |
| `homeWas` | Home was {n} m away | Der var {n} m hjem |
| `missedCount` | Missed home {n} times | Næsten hjemme {n} gange |
| `missedCountOne` | Missed home once | Næsten hjemme én gang |
| `night` | Night {n} | Nat {n} |
| `recordLine` | You got this far | Så langt nåede du |
| `again` | Again | Igen |
| `pause` | Pause | Pause |
| `resume` | Carry on | Videre |
| `settings` | Settings | Indstillinger |
| `sound` | Sound | Lyd |
| `vibration` | Vibration | Vibration |
| `calm` | Calm motion | Rolige bevægelser |
| `language` | Language | Sprog |
| `on` / `off` | On / Off | Til / Fra |
| `back` | Back | Tilbage |
| `fridge` | The fridge | Køleskabet |
| `fridgeCount` | {n} of 41 | {n} af 41 |
| `fridgeEmpty` | Nothing yet. Go for a walk. | Ikke noget endnu. Gå en tur. |
| `a11yPlay` (screen reader only) | Touch and hold to hold the hiccup in. Let go to let it out. | Hold fingeren på skærmen for at holde hikket inde. Slip, så kommer det ud. |

**Places and things**

| Key | English | Danish |
|---|---|---|
| `place1` | Our street | Vores vej |
| `place2` | Nearly our street | Næsten vores vej |
| `place3` | The hat's family | Hattens familie |
| `place4` | The margin | Margenen |
| `place5` | Tomorrow | I morgen |
| `place5b` | The day after tomorrow | I overmorgen |
| `wordBin` | BIN | SKRALD |
| `wordLamp` | LAMP | LYGTE |
| `wordKerb` | KERB | KANT |
| `wordWashing` | WASHING | VASKETØJ |
| `wordHammock` | PREBEN | PREBEN |
| `noteUndrawn` | remember pavement | husk fortov |
| `noteWho` | who is this? | hvem er det her? |
| `noteList` | milk, liver pâté, a new red pencil | mælk, leverpostej, en ny rød blyant |
| `shoved` | Sorry. I'll stand over there. | Undskyld. Jeg stiller mig derover. |
| `joggerSays` | Morning! | Godmorgen! |
| `doormat` | WELCOME | VELKOMMEN |

**Pick-ups**

| Key | English | Danish |
|---|---|---|
| `water` | A glass of water. Thank you, whoever you are. | Et glas vand. Tak, hvem du end er. |
| `booSheet` | BOO | BØH |
| `cured` | They've gone. | Det gik over. |
| `curedEnd` | Oh. No. | Nå. Nej. |
| `sandwich` | The house has made you a sandwich. | Huset har smurt en madpakke. |
| `sandwichUsed` | Saved by liver pâté. | Reddet af leverpostej. |

**At the door**

| Key | English | Danish |
|---|---|---|
| `fromDoor` | {n} cm from the door | {n} cm fra døren |
| `fromDoorM` | {n} m from the door | {n} m fra døren |
| `fromBed` | {n} cm from the bed | {n} cm fra sengen |
| `fromBird` | {n} cm from the bird | {n} cm fra fuglen |
| `fromTree` | {n} cm from the wrong tree | {n} cm fra det forkerte træ |
| `slipped` | It slipped out. That doesn't count. | Det smuttede. Det tæller ikke. |

**Notes from the house** (key `miss.<gag id>`)

| Gag | English | Danish |
|---|---|---|
| `overRoof` | You went over me. I was the one with the light on. | Du røg lige hen over mig. Det var mig med lys i. |
| `spoon` | That was a spoon. | Det var en ske. |
| `turnsRound` | I was only turning so you could reach. | Jeg vendte mig bare, så du bedre kunne nå døren. |
| `doormat` | I would like the doormat back. | Jeg vil gerne have min dørmåtte tilbage. |
| `straightThrough` | You were home. For 0.8 seconds. | Du var hjemme. I 0,8 sekunder. |
| `withThePost` | You came with the post. And left with it. | Du kom med posten. Og gik med den igen. |
| `houseHasIt` | Now I've got them too. | Nu har jeg også fået hikke. |
| `otherSide` | I said stay there. So did you. | Jeg sagde: Bliv der. Det sagde du også. |
| `birdBox` | That was the bird box. They were asleep. | Det var fuglekassen. De sov. |
| `highDoor` | You rang twice. I was on my way. | Du ringede på to gange. Jeg var på vej. |
| `goodEvening` | We have met. I'm your house. | Vi har mødt hinanden før. Jeg er dit hus. |
| `lace` | Thank you for tying my shoe. To the lamp post. | Tak, fordi du bandt mit snørebånd. Til lygtepælen. |

**Excuses from Hik.** Each begins with `sorry`: "Sorry I'm late." / "Undskyld, det blev lidt sent." (key `fall.<cause>.<n>`)

| Cause | English | Danish |
|---|---|---|
| `kerb.1` | The kerb was higher than we agreed. | Kantstenen var højere, end vi havde aftalt. |
| `kerb.2` | There was a step. There wasn't one yesterday. | Der var et trin. Det var der ikke i går. |
| `bin.1` | I got talking to a bin. | Jeg faldt i snak med en skraldespand. |
| `bin.2` | The bin was there first. | Skraldespanden var der først. |
| `lamp.1` | A lamp post wanted a word. | Der var en lygtepæl, der lige ville tale med mig. |
| `lamp.2` | The lamp post bowed. I should have bowed too. | Lygtepælen bukkede. Det skulle jeg også have gjort. |
| `washing.1` | I have found my trousers. | Jeg har fundet mine bukser. |
| `washing.2` | I am in somebody's sheets. Not like that. | Jeg ligger i fremmede lagner. Altså dem på tørresnoren. |
| `bikes.1` | I only touched one bicycle. | Jeg rørte kun ved den ene cykel. |
| `bikes.2` | The bicycles say I should have coughed. | Cyklerne siger, at jeg skulle have hostet. |
| `hammock.1` | I woke Preben. He says hello. | Jeg kom til at vække Preben. Han hilser. |
| `hammock.2` | Preben is up now. It's quite cosy. | Nu er Preben også oppe. Det er meget hyggeligt. |
| `undrawn.1` | The pavement isn't finished. I am. | Fortovet er ikke færdigt. Det er jeg. |
| `undrawn.2` | I have fallen out of the drawing. It's quiet here. | Jeg er faldet ud af tegningen. Her er meget stille. |
| `cone.1` | My hat ran into family. It took a while. | Min hat mødte noget familie. Det trak ud. |
| `cone.2` | I gave my hiccups to a cone. It gave them back. | Jeg smittede en kegle. Den gav igen. |
| `barrier.1` | The road is closed. I have checked. | Vejen er spærret. Jeg har tjekket. |
| `barrier.2` | I am roadworks now. | Nu er jeg vejarbejde. |
| `crossout.1` | I walked into a mistake. | Jeg gik ind i en fejl. |
| `crossout.2` | I think it was a horse. | Jeg tror, det var en hest. |
| `ducks.1` | The ducks had right of way. | Ænderne havde forkørselsret. |
| `ducks.2` | I am number six in a row of ducks. | Jeg er nummer seks i en række ænder. |
| `jogger.1` | Someone is out running. On purpose. | Der er en, der er ude at løbe. Helt frivilligt. |
| `jogger.2` | It is morning. I would like to complain. | Det er blevet morgen. Det vil jeg gerne klage over. |
| `oneEye` | There were two. I took the other one. | Der var to. Jeg tog den anden. |
| `dejaVu` | I have been here before. I fell better then. | Her har jeg været før. Dengang faldt jeg pænere. |
| `words` | I can read. I just didn't believe it. | Jeg kan godt læse. Jeg troede bare ikke på det. |
| `lean` | It was the street that leaned on me. | Det var vejen, der lænede sig op ad mig. |
| `slipped` | I tried to be polite. The hiccup didn't. | Jeg prøvede at være høflig. Det gjorde hikket ikke. |

Which excuse: if a trick was running, or the hic had slipped out by itself, use that line the first time it applies and then one time in three. Otherwise use the obstacle's.

## 12. Scope

**Version 1**
- The hiccup exactly as in section 2, with x and o. This gets the most time: the hum, the red, the squash and the release must feel good on an empty street before anything else is built.
- 12 obstacles, 5 tricks, 3 pick-ups, 5 places, the night 2 changes.
- The house's notes on the pavement from the very first visit, long before there is a fridge.
- The house visit with measurement, and all 12 gags from the pose kit.
- The fridge as one scrolling screen of notes.
- Fixed first run, chalk record line, settings, two languages, calm motion.

**Build in this order.** Each step is playable. If the day runs out, stop here and keep what is above the line.
1. Hiccup, x and o, `kerb`, `bin`, `lamp`, fall, restart
2. House visit with gags 1, 4, 5 and 7
3. `bikes`, `hammock`, `washing`, places 1 and 2, `oneEye`, `dejaVu`
4. Place 3 with `catching`, `sandwich`, all text
5. Places 4 and 5, `words`, `lean`, `water`, `boo`
6. The other eight gags, the fridge, night 2

**Cut from version 1:** a third night of its own (mirrored street, notes with your real number of missed doors, The day after that, bigger ducklings), outfits, daily street, sharing a picture, leaderboards, a second character, allotment gardens as a sixth place, keys as pick-ups (he already has the key; that was never the problem), and the lost shoe as a pick-up (the house is wearing it).

**Save file:** record metres, closest cm, times missed, seen excuses, seen notes, first run done, settings. Nothing else.

**For the store.** Never sell it as "drunk man walks home"; there are several of those. Sell the hiccup you can only postpone and the house that is out looking for him. Never use the words sober, cured or drunk in store text. The age rating form must declare alcohol references: the mug is always in the picture.

## 13. Changes since round 1

"Review" numbers are those in `docs/reviews/story-1.md`.

**Developer** (against `src/` as it was on 23 December)

| # | File | Change | Review |
|---|---|---|---|
| D1 | `core/tuning.ts` | `PAIR_GAP['hammock+ducks']`: 0.25 becomes 0.40 | 1 |
| D2 | `core/body.ts` | In the air `hold` stops at `HIC.full` and goes on after landing. Now it runs on and can slip the moment he lands. | 12 |
| D3 | `core/stretch.ts`, `core/live.ts` | Mark the gift kerb. Walking into it is a 0.3 s stumble at full speed: never a fall, and it never uses up a sandwich or a free mistake. | 28 |
| D4 | `core/tricks.ts` | `oneEye` pool by list, not by width: `kerb`, `bin`, `lamp`, `cone`, `barrier`, `crossout`, `jogger`. This drops `washing` and `undrawn`. | 11 |
| D5 | `core/tuning.ts` | `FIRST.eye`: to 106, lamp at 94, third bin at 102.3. Then Preben hangs over his own hic after a normal landing (about 114 m). | 6 |
| D6 | `core/visit.ts` | Own hic at the doormat: `cm = 100`, measured and written like any other | 15 |
| D7 | `content/gags.ts` | `otherSide` is measured with `fromTree` | 31 |
| D8 | `core/game.ts` | Every launch starts at the gate, as `startAtGate` does. Restart as now. | 26 |
| D9 | `core/game.ts`, `core/first.ts` | Until the first touch of a launch: `forgive` without counting. In the last 10 m before a door, step aside instead. Untouched at the door at 60 m: land at 0 m, no record. In the first run ever the two free mistakes count from the first touch. | 26, 27 |
| D10 | `core/first.ts` | Write `shoved` on the pavement in front of the thing that says sorry | 27 |
| D11 | `core/stretch.ts` | `boo` never inside a trick, except `catching` | 23 |
| D12 | `core/game.ts`, `content/strings.ts` | `place5c` is gone. Every Tomorrow from night 2 is `place5b`. | 29 |
| D13 | `content/strings.ts` | New: `noteList`, `shoved`, `fromTree`. Changed: `recordLine`, `water`, `curedEnd`, `slipped`; notes `overRoof`, `turnsRound`, `doormat`, `otherSide`, `highDoor`, `goodEvening`, `lace`; excuses `kerb.1`, `bin.2`, `washing.2`, `bikes.1`, `bikes.2`, `undrawn.1`, `cone.1`, `cone.2`, `barrier.2`, `dejaVu`, `lean`, `slipped`. Section 11 is the source. | 27, 29, 31, 32, 34, 35 |
| D14 | `core/body.ts` or `core/visit.ts` | From the gate to the door the limit is 1.35 s, also with water. A hold that began before the gate is counted the same way. | found on the way |

Not changed; the document now follows the code: one line of metres with the first door at −4.5, `lean` with its ease, `dejaVu` at 121 m with a washing line or loaded pair in the group, trick slots, shuffling things, what water does in the middle of a hold, how the generator tests itself.

**Artist**

| # | Change | Review |
|---|---|---|
| A1 | `undrawn` is torn: ragged dark edge, near-black inside, an ink blot where the pavement line stops. Never squared paper inside. Check it in The margin first. Fridge sticker too. | 7 |
| A2 | `oneEye`: the false copy floats 0.1 m up, no shadow. For `lamp` it is the post that floats. | 11 |
| A3 | Hanging words (LAMP, WASHING, PREBEN): two pencil strings up out of the picture | 25 |
| A4 | `highDoor`: door 2.6 m up in an ordinary house, no steps. The house spins half round during the flight, so the door is there again on his way down. Two rings. | 30 |
| A5 | `otherSide`: tree with a knot at key height | 31 |
| A6 | `overRoof` tag: the house looks up, behind, then holds its porch lamp down and looks underneath itself | humour |
| A7 | The margin: shopping list with `noteList` | 32 |
| A8 | Sandwich thrown after him, also when he goes under, through or round | 31 |
| A9 | Gift kerb stumble: trip pose for 0.3 s, still moving | 28 |
| A10 | Night 2 jogger: another shirt, same direction as before | 24 |
| A11 | With water, the x is drawn lying down | clearer |

**Sound**

| # | Change | Review |
|---|---|---|
| S1 | `highDoor`: ding at 0.18 s, dong at 1.02 s after the hic, the second one lower | 30 |
| S2 | Gift kerb stumble: one soft scuff, not the fall sound | 28 |

**Taken otherwise, or not taken**

| Review | What and why |
|---|---|
| 2 | The code already fits three rounds in 38 m by testing them, with a group of two parts. Kept, at 121 m. |
| 5 | Metres do not stop at the door. The code has one unbroken line with the first door at −4.5, which gives the same clean 0 at the first landing and no special case anywhere. |
| 6 | Preben is not hung live. A fixed place that suits a normal landing does the same, and the layout can be tested. |
| 10 | `words` and `catching` may come back in other places from 500 m. The code can do it, and a cone in Tomorrow is a guest, not an error. Cones still always catch. |
| 12 | With water the shaking starts at 0.90 s as always, because that is where height stops growing. It only builds more slowly. |
| 19 | The code's `ease` cures the same jump in speed. |
| 25 | Word boxes keep the drawn heights, 0.6 and 1.0 m, which read better. Strings show that they go on up. |
| 27 | The whole street does not move, only what is in the way. The house stays put. |
| 30 | The door went down, not the house up. Then the bell can be reached twice, and the note is better for it. |
| 34, 35 | All taken, except `highDoor` and `slipped`, which have new jokes in both languages. So have five lines the review called fine but not memorable: `kerb.1`, `undrawn.1`, `lean`, `otherSide`, `water`. |
