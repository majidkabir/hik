# Hik: story and rules

Units: 1 m is Hik's body without the hat. Seconds and metres throughout. "Hic" is one hiccup. The numbers here and in `src/core/tuning.ts` are the same; `node tools/story-check.mjs` checks them on the real game code (results in section 10).

**Where things are.** One line of metres, never reset. Hik's position is the middle of his feet; x and o mark that point. An obstacle's position is its front edge. "Seconds before an obstacle" is counted to the front of his hit box, 0.25 m ahead of his feet. 0 m is where he lands the first time. The first door is at −4.5 m, the others at 60, 170, 280, 390 and 500, and he lands 4.5 m past each. **From the third go after somebody has been at a door with his own thumb** ("he knows the way") they are at 45, 140, 245, 350 and 500 m, and the places come in another order every go (section 5).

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
| holds past 1.15 s, on the ground | **The big one.** The shaking stops, the hum stops, he is completely still. Let go now and it is 3.4 m. The o has a second ring. |
| holds past 1.35 s | It slips out by itself: 1.4 m, spinning. Two aftershocks follow, 0.8 m each, 1.0 s after a landing. |
| touches in the air | Already holding the next one. It grows as normal but stops at 0.90 s, and goes on from there when he lands. So he always has 0.45 s left on the ground. |
| lets go in the air | He cannot hiccup in the air. It comes out when his feet touch. |

The small print:
- Let go and touch again in the air: the last hold counts, the earlier one is forgotten.
- After a slip the finger does nothing until it has been lifted.
- A touch before an aftershock swallows that one and is a normal hold. The other still comes.
- Water sets the limit to 2.0 s, at the touch or, if he is already holding, when he drinks it. The shaking still starts at 0.90 s and builds more slowly.
- While he is cured (section 7) touches do nothing. A finger still down when it ends counts from that moment.

| Hold (s) | Height (m) | In the air (s) | Distance at 3.0 / 4.7 m/s |
|---|---|---|---|
| tap, up to 0.10 | 0.80 | 0.52 | 1.5 / 2.4 |
| 0.30 | 1.25 | 0.65 | 1.9 / 3.0 |
| 0.50 | 1.70 | 0.75 | 2.3 / 3.5 |
| 0.70 | 2.15 | 0.85 | 2.5 / 4.0 |
| 0.90 | 2.60 | 0.93 | 2.8 / 4.4 |
| 1.15 to the slip | 3.40 | 1.06 | 3.2 / 5.0 |

Height is a straight line from 0.10 s to 0.90 s. Gravity 24 m/s². Up-speed at release is `sqrt(2 × 24 × height)`. Walking speed is never changed by holding or hopping, except at his own door.

**What this gives that a jump button cannot**
- **Holding does two jobs.** It ducks him *and* loads the next hic. Going under something low always leaves you with a hiccup to spend, so every low thing is a question about what comes after it.
- **Sometimes the skill is not going up.** Under Preben's hammock (section 6) the hiccup he would have had anyway is the danger. You hold on and hope it is a short hammock.
- **Doing nothing is a move.** Now and then his own hic lands perfectly. Good players learn to leave him alone.
- **Things hear it.** Bicycles fall over, cones catch it, Preben wakes.

**Lids.** The thing that kills him also throws him. If he comes down on a `bin`, a `barrier` or a `cone` (going down, feet no lower than 25 cm under the lid), he does not fall: it throws him on, in the same step.
- Nothing touched: 0.8 m above the lid. That is heard like any hic, except by cones: they would go up just where he comes down.
- Let go in the air: that hic comes out on the lid, as if it were the pavement.
- Still holding: he bobs 0.5 m and goes on holding. No hic, and nobody hears it.
- Never on people, ducks, mistakes or a false copy. BIN is a bin. The thing is harmless from then on. His own clock starts at the next pavement.
- The red pencil writes 1, 2, 3 on each lid until his feet touch the pavement. Then `noPavement`, for 3 or more, or 2 if that is the best in this go. The best ever is on the fridge (`bestChain`).

**Hats.** A cone he comes down on comes along on top of his hat, three at most, through doors too. Something he would bonk into (`lamp`, `washing`, a cone in the air) takes the top one instead of him, before the sandwich does. They do not count for his hit box.

**x and o.** Hik has a small x for a belly button. The same x is drawn on the pavement where the next hic will happen if the player changes nothing.
- Not touching: x marks his own next hic. It is drawn from 1.2 s before.
- Holding: x marks the place where it will slip out. An o marks where he lands if you let go now, and it slides forward as you hold. If letting go now would hit something that hangs (`lamp`, `hammock`, `washing`), the o is broken open at the top. If he comes down on a lid, the o lies on the lid. About things that he walks into it says nothing: those he has to judge himself.
- In the air with a hic waiting: x is on the landing spot. On his way to a lid, x is on the lid.
- If the x lies beyond the right edge, it waits at the edge, half size, until its place comes into view.

It looks like somebody's noughts and crosses. It is the whole tutorial, and it is why a death is never a mystery. x and o differ in shape, not only colour.

**Sound carries it too:** the last four footsteps before his own hic go up in pitch. While holding, a closed-mouth hum rises, and wobbles after 0.90 s. Vibration: a light tick every 0.15 s after 0.90 s, one thump on release.

**He feels it coming.** In the last 0.6 s before a hic that comes by itself, his own or an aftershock, the picture is told how long it will be (`hik.due`): counted in steps, never jumping, and 0 in the last picture before it. In the last half second his chest jumps twice and he stares; with calm motion nothing jumps and he only stares. It is not there while he holds one in, in the air, after water, while he is cured, at a door, or when he will be at his own gate before it comes. It is no rule and nothing is kept: it says on his body what the x and the footsteps say on the pavement, so that the hic that takes him into Preben is his own, also with the sound off.

**Fairness**
- Hit box: 0.50 wide, 0.85 tall (0.60 held). **The hat does not count.** If only the hat is touched it flies off, spins and lands back on his head. 
- **Near miss:** less than 25 cm over something that stands, except a kerb. The red pencil writes how close it was beside it, "4 cm", for 1.2 s. Things that hang do not count.
- Sizes in section 6 are hit sizes. A drawing may be up to 10 % larger, never smaller.
- For pits only the middle of his feet counts.
- Knees bend in the frame of the touch. The hic is in the frame of the release. No input is ignored, except while he is cured. A touch in the first 0.5 s after a fall is remembered.
- Held in the air, the hit box shrinks from the top.

## 3. How the world is drunk

Five tricks.

- **Length:** 30 to 45 m, except `dejaVu`, which is as long as its three rounds.
- **First night:** each trick once, at the distance in the table. In places 3, 4 and 5 there is an even chance of one older trick (never `dejaVu`) from 62 m into the place.
- **From 500 m:** two slots in each place, 14 and 62 m into it. Each is used three times in four, half of those by a pair. Allowed pairs: `oneEye`+`lean`, `dejaVu`+`catching`, `dejaVu`+`words`, `dejaVu`+`lean`. Our street is too short for any.
- **Once he knows the way:** the same two slots on the first night too, 14 and 54 m into a place and at least 30 m long, with any trick but never a pair, and none before the first door. Everywhere `dejaVu` is half as likely as the others.
- A trick changes what a place is made of only by leaving out things it cannot use. `catching` adds cones. No trick runs into the last 10 m before a door.
- A trick is only used where at least two different things are left to stand in it. So `words` never comes in The hat's family.

| # | Trick and first use | Rule | How you can tell | Calm motion version |
|---|---|---|---|---|
| 1 | **One eye shut** `oneEye`, 85 m (first run ever: 83 m) | Things are drawn twice, 1.6 m apart. One is not there. Holding makes Hik shut one eye, as people do, and the false one fades in 0.12 s for as long as you hold. Looking costs you a hiccup. Only `kerb`, `bin`, `lamp`, `cone`, `barrier`, `crossout` and `jogger` are doubled, and only they stand here. The false one is before or after, at random. It does nothing: a false cone catches nothing, a false lamp does not bend, a false jogger says nothing. | The real one has a shadow and touches the ground (for a lamp: the foot of the post). The false one floats 0.1 m up with no shadow, always. | Same pairs, same distance. They stand still instead of drifting 0.05 m. |
| 2 | **Been here** `dejaVu`, 121 m | A washing line or a loaded pair, then one plain thing. The group comes three times with identical gaps and background, down to the same cat in the same window. The third time the plain thing has been swapped. The gaps fit the harder of the two, with less slack than elsewhere but never under 1.0. On the first night it is about 38 m long. If it does not fit before the door, it is left out. | The swapped one is still wet: thick ink and drips, visible as soon as it is on screen. The cat has turned its head. | No change needed. Drips are drawn, not moving. |
| 3 | **It's catching** `catching`, 170 m | Cones catch his hiccups, always, everywhere, whether the trick is on or not. The trick is a stretch with extra cones, opening with one. A cone less than 4 m ahead when he hics does one of its own 0.6 s later, 1.9 m high, in the air for 0.80 s. Hic late and you are over it before it goes. Hic early and you stroll underneath. In between, you meet. A cone already in the air cannot catch another. | A cone that has caught it opens its eyes, puffs up for the full 0.6 s and shows its own x. | Same timing. The puff is one changed drawing, no shaking. |
| 4 | **Couldn't be bothered** `words`, 280 m | The artist stops drawing things and writes what they are. BIN is a bin. LAMP hangs where a lamp hangs. It hits just as hard. Only `bin`, `lamp`, `kerb`, `washing` and `hammock` are written, and only they stand here. | The word is stretched to fill the hit size, inside a dashed box. Hanging words start exactly at the underside: LAMP is 0.6 m tall, WASHING and PREBEN 1.0 m. Two pencil strings go up from each out of the picture, because it is solid all the way up. | Same. Nothing moves. |
| 5 | **Ask the mug** `lean`, 390 m | The street slopes gently up and down, and he walks up to 12 % slower uphill and faster downhill: `speed × (1 + 0.12 × ease × sin(x / 9))`. `ease` goes smoothly from 0 to 1 over the first 4 m and back over the last 4, so it begins and ends flat. | The beer in the mug is always level, so its tilt against the glass shows the slope. x and o already include it. | The view does not tilt. The pavement is drawn as low hills, with small arrow strokes on the downhill parts. Same speeds. |

The opposite trick is a pick-up, `boo` (section 7): for four seconds he has no hiccups and the world is drawn properly. Straight lines, correct colours, no music. It is so tidy that he wipes his feet on it.

Everything else that wobbles is only looks and must never move a hit box or change its apparent place by more than 0.05 m.

## 4. Missing home

The house visit is a small game of nerve, not a cut scene. The player holds; the house does the joke.

**The house:** 3.2 m wide, 3.6 m tall, number 7, door in the side facing Hik, porch light on, standing on one large blue lace-up shoe. It hops, turns, bends and looks worried with its two upstairs windows.

**How a visit runs** (2.5 to 4.8 s from the gate: 3.4 s untouched the first time, 3.2 s at 60 m, 2.7 s at 500 m, and up to 1.35 s more for nerve)

| When | What happens |
|---|---|
| Gate, 8 m before the door | Clear pavement. The key comes out. The x settles on the doormat, 1.45 m before the door: that is where his feet are when the key, held out 0.45 m, is 1 m from the lock. |
| T0: key is 100 cm from the lock | His own hic is due exactly now. If the player is not holding, it happens, and that is a measurement too: "100 cm from the door". |
| T0 onwards, holding | He creeps. Key to lock shrinks 72 cm per second. The number is written beside the key. The 1.35 s limit still counts from the touch, and water does not help: nerves. |
| Let go | That is the measurement: "11 cm from the door". |
| Slips out | No measurement. |
| The hic | Normally over the house: 5.0 m high, 1.2 s, gravity 27.8 for this one flight. Gags 4, 5, 7 and 8 send him under, through, past or round instead, in the same 1.2 s. The turn and tag play meanwhile. From wherever he was, he lands 4.5 m past the door, walking, and control is back at once. A touch during the flight works like any touch in the air. A slip at the door gives no aftershocks. |

- Letting go early, before T0, is a hic there and then. The flight stretches to the same landing, and it is measured in metres ("3 m from the door").
- **30 cm or closer:** the house has packed him a sandwich and throws it after him from the window. It is in his hand before he lands, whichever way he went (section 7). To get there, touch no more than 0.38 s before T0 and let go in the last moment.
- Best possible is 3 cm. Touch exactly on time, let go exactly before it slips. Never 0, but for one evening, and after that for the very best (section 16).
- **The door climbs.** The sandwich is thrown at 30 cm at the first two doors of a go, then at 25, 20, and 15 from the fifth on. She bends her knees, then there is a mattress, then the neighbours are at their windows, then nobody breathes. Two doors running within 30 cm: she claps with her shutters.
- If he misses his own best by 10 cm or less, it is written under the number (`closest`).
- **The house answers.** As he lands the measurement is written on the pavement at the left edge of the screen. It waits there for 1.6 s, so that it is always read whole, and then scrolls away. The house's note comes after him like the sandwich: a slip of paper out of the window. As he lands it settles high up against the wall, clear of the thumb, and hangs still **on the screen**, not on the street, for 2.6 s. Then the wind takes it. It comes every time, not only the first. At most three lines, never over Hik, the x or an obstacle. If he falls while it hangs there, it goes at once. Calm motion: it appears and disappears.

**The twelve gags.** Same control, same timing, different disaster. Unseen ones come first, in this order; after that, shuffled without repeats. "Turn" is at the hic, "tag" is during the flight and the first metres after.

| # | id | On the way in | Turn | Tag |
|---|---|---|---|---|
| 1 | `overRoof` | Key out, tongue out, concentrating | Straight up and over | The house looks up, then behind it, then bends down and shines its porch light underneath itself |
| 2 | `spoon` | Holds the key up proudly. It is a spoon. | He stirs the lock | The house checks its own keyhole. The real key was on his nose. |
| 3 | `turnsRound` | The house turns to give him the door | The door is now on the far side; he hics against bare wall | It keeps turning to find him, one full lap |
| 4 | `doormat` | He wipes his feet, one shoe, one sock, very thoroughly | The doormat shoots off under the house with him on it (he goes under, not over) | He surfs out of the back, steps off, wipes his feet again |
| 5 | `straightThrough` | The door opens by itself. Warm light. | He flies in at the front | Lights go on window by window as he passes through, then out at the back. Both doors close politely. |
| 6 | `withThePost` | He gives up on the key and tries the letter box | He is posted, flat | Out of the chimney, still flat, with two letters. Pops back to round. |
| 7 | `houseHasIt` | The house is holding its breath. Red gutters. | *House* hics, right over him | He walks on underneath, looking for a door. The house lands behind him. |
| 8 | `otherSide` | No house. Just a tree with a porch light behind it. He tries the key in a knot in the bark. | He looks round the left as it looks round the right | Two heads round the same tree, twice, always the wrong side |
| 9 | `birdBox` | A house far away in the distance. He gets there. It is a bird box. | His nose is in the hole | The real house tiptoes past behind him, not to disturb |
| 10 | `highDoor` | The artist has put the door upstairs, 2.6 m up. The house pretends this is normal. He holds the key straight up. | On the way up he passes it at arm's length and rings. Ding. | The house spins round to open. On the way down he passes it again and rings. Dong. |
| 11 | `goodEvening` | He does not know it. He lifts his hat to it. | Hics in the middle of the bow | The house lifts its chimney back |
| 12 | `lace` | Its lace is undone. He kneels to help. | Hic, with the bow half tied | It is tied to a lamp post. The house hops off, and so does the lamp post. |

Up to 100 cm, gag 5 measures "from the bed", 8 "from the wrong tree" and 9 "from the bird". Everything else, and everything over 100 cm, says "from the door". The number is always measured along the pavement.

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

**The next night.** Same order, one thing worse in each, and three new rules. From 1000 m night 2 repeats, with the number going up, and night 3 is walked from right to left (below).

| Place | From 500 m |
|---|---|
| Our street | Bins lie down in nightcaps. **A bin that hears a hic less than 3 m away sits up:** from 0.7 to 1.0 m in 0.5 s. Curtains already closed. The house wears a nightcap. |
| Nearly our street | All the wrong houses wear one shoe. **Four washing lines in ten have a hole under them** instead of the kerb: 1.2 m, a tap clears it. |
| The hat's family | The cones wear small pink Hiks as hats |
| The margin | The artist has started correcting himself: notes crossed out and written again, still wrong |
| Tomorrow | It is called The day after tomorrow. The jogger has yesterday's shirt on, and still comes towards him. **Her "Morning!" makes him start:** after jumping over her his own hic comes 1.0 s after the landing, with its x. Holding swallows it. |

**Night 3 goes the other way** (`otherway`, number 15 of the further things). From 1000 to 1500 m, one night long, on every walk, he walks from right to left. Night 4 goes the old way again. A night begins and ends at a front door, like everything else here: at 1000 and at 1500 m there is one in every street, whatever order the places come in. It is a night and not a thing, so it never comes 200 m sooner.
- *Only the picture and the sound.* The street, the rules, the seeds and the proofs do not know about it: `wayOf()` in `src/core/otherway.ts` reads a finished `GameView` and says how the page lies, and no rule asks it (`tests/otherway.test.ts` holds that). He stands at the right edge, so the way ahead is as long as before. Left and right in the sound change places with the picture.
- *The turn* happens in the air behind the house: 1.2 s that were always there, in which the thumb has nothing to do and nothing is in the way. First he turns round. Then the page is turned over about him, in one second, and lies flat before his feet are down; beside its edge the next sheet of squared paper is seen, with nothing on it but the pavement line. Home has not noticed: she goes on standing and looking the old way, with her door at his back for once, and turns round when he has landed. Where he goes through her, round her or up her front (`straightThrough`, `withThePost`, `otherSide`, `highDoor`, `birdBox`, `lace`) she turns with the page. Calm motion, and a pause in the middle of it: a plain cut.
- *What is written is never mirrored:* signs, notes, number plates, the metres, his hiccup, a snoring z, a clock. A line begins at its own side, left in English and Danish, right in Persian. The buttons after a fall change sides with the picture; the buttons of the app, the LOST poster and the record picture stay as they are.
- *Its words:* when "Night 3" has gone from the pavement, `seen.otherway` stands there for 1.8 s. The first fall in that night over something he has known for long he blames on the direction (`fall.otherway.1` to `.3`), later now and then. A thing from further out is blamed itself.
- On the evening `turned` everything is the other way already, so there night 3 is the one that goes the right way.

**Once he knows the way** the five places come in an order drawn from the seed, and every night is drawn again. No place follows itself, and the first two are never those of the go before. Opening the app is always in Our street: that is where his gate is. The stretch before the first door is easy wherever it is: no `jogger`, `ducks`, `barrier`, `crossout`, `undrawn`, no `washing` (except on washing day) and no trick; if fewer than two kinds are left, `lamp` and `bin` come to help.

Place names are written on the pavement when he is 9.5 m past the landing (at once after a restart): whole, in front of him, at the left edge. There they stand still for 1.8 s and then scroll away. When the night changes, "Night 2" stands under it. They never stop play. What he says about a glass of water and the like waits 1.4 s in the same way.

## 6. Obstacles

Twelve. "From" is the place it first appears. The windows are for the slowest speed you can meet it at, the hardest case. "Window at the best hold" is how early or late the release may be. At the shortest hold given it is at least 0.16 s.

| id | What | Size w × h (m) | What it does | How to beat it | From | Window at the best hold | The joke |
|---|---|---|---|---|---|---|---|
| `kerb` | A kerb | 0.3 × 0.2 | Never ends a go. He stumbles for 0.3 s, and if he is not holding, his own hic comes 1.0 s later, with its x. | Any hic, often his own | 1 | 0.62 s | He looks at it with respect. |
| `bin` | Wheelie bin, put out a day early | 0.7 × 1.0 | Lid nods as he passes over | Hold 0.65 s or more | 1 | 0.32 s | It is the most reliable person on the street. |
| `lamp` | Street lamp | 0.6 wide, underside 0.7, up out of reach | Stands straight. From 4.2 m away it bends down to see if he is all right, and is fully down at 3 m. **A hic of 1.7 m or more less than 4.2 m in front of it startles it:** it stands up straight, ashamed, and is not solid until he has gone. | Hold to duck, at least 0.45 s, or shout (hold 0.5 s) | 1 | 0.90 s spare | It is concerned. It shines in his face. |
| `washing` | Washing line, always with a `kerb` under it, 0.75 m in | 1.8 wide, underside 2.0 | Sheets swing, underside does not move | Small hic only: tap to 0.25 s | 2 | 0.32 s | The pants are his. He does not say so. |
| `bikes` | Six parked bicycles | 3.0 × 1.0 | Too long to clear before the second night is well on. Any hic less than 5 m away tips the first one, then the rest, 0.08 s apart, each flat 0.15 s after it starts. Flat ones he walks over. | Hic within the last 5 m, but at least 0.2 s before. Do not arrive quietly. | 2 | 1.4 s (0.8 s at top speed) | Every bell rings as he walks across. |
| `hammock` | Preben, asleep between two trees | 2.4 wide, underside 1.05 | Clear if Hik walks. Not if he hics. | If the x is under Preben, hold until you are out | 2 | 0.46 s spare | Preben is never angry. |
| `undrawn` | A hole in the drawing. The artist rubbed the pavement out until the paper tore: ragged dark edge, near-black inside, the pavement line stopping in an ink blot on both sides. The same in every place. | 1.2 wide, 2.4 from place 4 | He falls out of the drawing | Hic across. Wide one: hold 0.65 s or more | 3 | 0.60 / 0.27 s | A pencil note above it: "remember pavement". |
| `cone` | Traffic cone, a relative of the hat | 0.5 × 0.7 | Catches hiccups (trick 3) | Late: hold 0.3 s or more, over it. Early: under it. | 3 | 0.52 s | It and the hat greet each other. |
| `barrier` | Roadworks barrier with a lamp | 0.3 × 1.6 | Lamp blinks once a second | Hold 0.65 s or more | 3 | 0.35 s | Sign shows a man digging. Behind it, no digging. |
| `crossout` | A mistake the artist scribbled out | 0.9 × 1.5 | Scribble redraws itself in place | Hold 0.85 s or more | 4 | 0.21 s | You can just see it was a horse. |
| `ducks` | A duck and four ducklings, in a row | 2.0 × 0.35 | They stop and look at him. They are never hurt: if he fails, he sits down and they walk round him. | Hold 0.9 s, for length not height | 5 | 0.18 s | The last one has a small cone on. While he walks slower than 4.4 m/s (the first 600 m) only two of the children are out: 1.2 wide, which is exactly as long as the three of them are drawn, 0.35 s. |
| `jogger` | Someone out running | 0.5 × 1.25 | Sets off 8.6 m ahead, off the screen, and comes in from the right edge at 1.0 m/s. The gap is measured where they meet, so nobody runs through another obstacle. | Hold 0.5 s or more | 5 | 0.45 s | Says "Morning!" whatever happens. |

After 500 m the bins have gone to bed: `bin` lies down, 1.1 × 0.7. The hic that takes him over it also wakes it, so hold 0.65 s or more (best window 0.30 s).

`barrier`, `crossout` and `jogger` need an early touch. They are announced at the right edge before they can be seen (section 18), so that there is always 0.45 s or more to decide.

`lamp`, `hammock` and `washing` hang from above and are solid as high as he can go. They cannot be jumped.

**Further out** (version 1.4). Five things that nobody meets on the first night, so that whoever gets further always finds something new. Each has a behaviour of its own that plays with the one control, and is funny before it is hard. "First at" is the first metre at which it may stand for a save that has not met it. The first one a save meets stands alone, with 0.9 s of street before and after, outside every trick and sentence. Once met (`met` in the save; an old save has met none), it may stand 200 m sooner on later walks, never before 300 m: the street remembers. None of them stands where the world is drunk, or in the easy stretch a walk begins with. Rules: `FRESH`, `CAT`, `SPRINKLER`, `SKATE`, `PIGEONS`, `DOG` in `tuning.ts`; `tests/further.test.ts`.

| id | What | First at | Size w × h (m) | What it does | How to play it | Window | The joke |
|---|---|---|---|---|---|---|---|
| `cat` | A cat asleep on the pavement, and 1.7 s behind it a `bin` (in The hat's family a `cone`) | 550 m | 0.5 × 0.25, and only the middle of his feet counts | Sleeps through a small hic, with one eye open while he is over it. **A hic of 1.7 m or more less than 4 m in front of it sends it off:** up in 0.15 s, ahead at 9 m/s, and it knocks what stands behind it flat, where it then sits. He walks over what is flat. If he comes down on the cat it is off from under his feet, and takes the bin with it all the same: only whoever walks into it falls over it. | Quiet: a small hop, and then the bin as always. Loud and early (hold 0.5 s): a present | 0.33 s for a tap | It was never his cat. It still expects dinner. |
| `sprinkler` | A lawn sprinkler | 650 m | 1.0 wide, the wet part; only the middle of his feet counts | Begins when he is 7 m away, at one of eight moments of its round: **1 s of water on the pavement, 1 s of none.** Wet, and on his feet, he slips. It spits for 0.3 s before it comes round. Announced 0.5 s before it is seen. | Read the beat: walk through while it rests, hop while it waters. The first thing where not jumping is often right | 0.29 s for a tap; nothing to time when it rests | The lawn is plastic. |
| `skateboard` | A skateboard | 750 m | 0.8 × 0.12 | **Never ends a walk.** Come down on it (his feet touch it within 0.1 s of landing) and it carries him 2.5 s at his own pace, the right way round: his own hiccups rest, and the next one is a whole wait after he steps off. Walk into it and it carries him anyway, backwards, arms going, and his hiccups do not rest. Either way kerbs do not count and bins and cones go over. Any hic takes him off it; he can hold and duck on it as on foot. | Land on it for a rest and a strike | 0.28 s to come down on it | "I wanted to see where I had been." |
| `pigeons` | A flock on the pavement | 850 m | 1.6 wide, nothing solid | **Never end a walk.** Any hic less than 5 m in front of them sends them up. If he gets there without one, they go up with his hat: one of them waits with it 6.5 m on, 2.1 m up (never under something that hangs), and a jump gets it back as it gets a glass of water. Walked under three times, it lets go by itself. A hat with a cone on it they leave alone. | Make a noise, or win the hat back | none needed | The hat comes back with opinions. |
| `dog` | A dog behind a garden fence | 950 m | nothing solid | **Never ends a walk by itself.** It barks when his front is 2 m from it, and the bark sets off his own hic at once, 0.8 m; in the air, when his feet touch. Not if he is holding. The x on the pavement stands where it will bark. Announced 0.5 s before it is seen. Once he knows it, a `lamp` may stand right behind it: then that hic goes into the lamp. | Hold while passing, 0.85 s with the lamp | 0.25 s for the touch | The dog is smaller than the bark. Its sign is not. |

- **Proved like everything else.** The way-finder knows the sprinkler's beat and what the bark does to him on his feet, in the air and holding; it hops the cat and the board and walks through the pigeons. It does not count on the cat's present or on a ride: those are bonuses, as holding in the air is. A cone that is the cat's passes no hiccup on, so that the street behind it is the same whether the cat went or not.
- **The strike:** for whoever knows the board, a sentence: `skateboard`, `bin`, `bin`, 0.95 s apart (places 1, 2, 4). On foot it is a hop and two bins; on the board it is two bins lying down.
- **Sounds** (each seldom, soft, and none of them a note): `mrow` and `prrt`, `sprinkle`, `deck` and `wheels`, `wings`, `woof`.

**Further out, band A** (version 1.5): nine more, from 780 to 980 m. The same rules of meeting and memory as above. Rules: `MATTRESS`, `FOOTBALL`, `PUDDLE`, `CYCLIST`, `YAWN`, `HOSE`, `PARROT`, `CEMENT`, `NEWS`, `ROOM`, `SOFT`, `NOBODYS` in `tuning.ts`; `src/core/far.ts`; `tests/far-a.test.ts`. Words: `src/content/further.*.ts` (three excuses, a note, a name), by the keys `fall.<id>.1` to `.3`, `note.<id>`, `name.<id>`. Try one alone: `?far=mattress` (the scenes are in `src/app/farhand.ts`); pictures: `tools/far-shots.py`.

| id | What | First at | What it does | How to play it | Ends a walk |
|---|---|---|---|---|---|
| `mattress` | A mattress on the pavement, 1.9 × 0.34 m | 780 m | Come down on it (the middle of his feet, on the way down) and he lies 0.5 s on his back, and **his next own hic is skipped**: the one after is two waits away. Walk into it and he lies on his face, and nothing is skipped. A hic let go lying down comes out when he is up | Land on it for a breath; or hop it (0.55 s of hold) | never |
| `football` | A child on a garden wall, with a ball | 800 m | When his toes are 5 m from the wall the leg goes back for 0.45 s; then the ball comes, 4.5 m/s, at the height of a head in a small hop (1.3 m). In the air with any of him at its height: **a header**, it flies home and the child cheers. On his feet it goes over his hat | Jump into it. Missing costs nothing | never |
| `puddle` | A puddle, 1.4 m | 820 m | Walking through is nothing. If the middle of his feet **comes down** in it he slides 1.5 m further in 0.35 s; a hic ends the slide. Once he knows it, it lies 0.4 s behind a `bin` (`bin+puddle`), where a hop over the bin wants to end | Count the slide into the jump | never; 1.5 m + 0.3 s of street behind it are kept clear |
| `cyclist` | A cyclist from behind | 850 m | She rings when his toes are at her mark, behind him and out of the picture (her bell hangs at the left edge), and 1.6 s later she is beside him for 0.375 s (time to hear her, let go of what he was holding and come down again). **Whoever is more than 0.1 m off the pavement then meets the bicycle.** | Do nothing. If his own hic is due just then: hold it in | yes |
| `yawn` | A neighbour at his gate | 880 m | Breathes in when his toes are 3.5 m away; 0.5 s later the yawn is catching: **1.5 s without a hiccup of any kind.** His own does not come, one that waited for his feet is swallowed, a finger only bends his knees and loads nothing. After it his own is a whole wait away | Jump before the yawn, or plan to walk | never; nothing that needs a hiccup stands in those 1.5 s |
| `hose` | A garden hose across the pavement, 2.2 m | 900 m | Flat it is nothing. It twitches when his toes are 3 m from the tap, and 0.55 s later **it is pulled tight at shin height (0.34 m) for 0.4 s**: a moment before he is there, and slack again before he is across | A small hop when it twitches (a tap 0.1 to 0.2 s before the tap) | yes |
| `parrot` | A parrot in a window, sill at 1.9 m | 930 m | Says "Morning!" with the jogger's sign at the edge of the picture and her voice, as long before it can be seen as she is. **Nobody comes.** | Tell the parrot from the jogger | never |
| `cement` | Wet cement, 2 m | 950 m | **Half his pace** while the middle of his feet is in it (0.44 s lost). A footprint at every 0.42 m; the last ten are kept in the save (`street.cement`) and are in every piece of wet cement on every walk after | Hop it (0.25 s of hold), or leave a mark for ever | never |
| `newspaper` | Yesterday's paper, in the wind | 980 m | Comes at 3 m/s, 1.2 m up, and lands on his face where his toes are at its mark: **for 1 s the street ahead is behind a page of it.** Any hic blows it off at once. Bent knees let it go over him | Hiccup to see again | never; 1.3 s of street behind it are empty |

- **Proved like everything else.** The way-finder hops the mattress, the cement (like a hole) and the hose for as long as it is tight; never comes down in a puddle; stays on its feet while the cyclist is beside him, and asks for no touch sooner than 0.45 s after her bell; and plans no hiccup while he yawns. Lying on the mattress, sliding, wading and a header are bonuses or costs that it does not count on: none of them ends a walk. The football, the parrot and the newspaper are in nobody's way.
- **First meetings come when he is far enough.** From 1.5 on, the first of each further thing that a save has not met is the next thing chosen once he is past its distance (outside tricks and the easy stretch): somebody who walks further than ever meets them in order. After three of them running (`NEW.running`) the street says a sentence, the one it has said least: without that there were a third fewer sentences out there. It stands alone, and its name is written behind it. Of those he knows, five are on offer at a time, those first that have stood least on this street (`NEW.most`).
- **Blame.** If he falls within 3 s of one of them doing something to him (`NEW.blames`), the excuse is about that one.
- **Sounds** (each seldom and soft, none of them a note): `pomf`, `pok` and `yay`, `splish`, `brring`, `haah`, `fsst` and `thwap`, her `morning` for the parrot, `squelch`, `newsflap`.

**Further out, band B** (from 1050 m). The same law as above: first alone and announced, 200 m sooner once met, never before 300 m, proved like everything else. Their words are in `src/content/further.*.ts` (three excuses each; the name, written where the first one stands; and the line from the house, once in a walk, when he has got past one or on to it). Rules: `GATE`, `PRAM`, `TROLLEY`, `CROSSING`, `SEESAW`, `FLOWERS`, `WATCHMAN`, `SOFA`, `LEAD` in `tuning.ts` (the ride itself is `skate.ts`); `tests/further-b.test.ts`.

| id | What | First at | Size w × h (m) | What it does | How to play it | Window | The joke |
|---|---|---|---|---|---|---|---|
| `gate` | An iron gate across the pavement, with an ear trumpet on its post | 1050 m | 1.2 wide, taller than any hiccup | Shut. **A hic of 1.7 m or more (a hold of 0.5 s) with his front less than 6 m from it, and it swings open in 0.4 s;** from then on nothing of it is solid. A smaller one it shrugs off, with a question mark. Whoever gets there while it is shut walks into it. Announced 0.6 s before it is seen, because the last moment to press is 0.9 s before he is there. | Shout early, walk through. The first thing that wants him loud | 0.8 s in which to let go | It opens for noise. It has never opened for a knock. |
| `pram` | A pram at the edge of the pavement, with a baby asleep in it | 1080 m | 1.05 × 1.05, nothing solid | He walks past it. **From 5 m in front of it until he is past, a hic of 1.7 m or more wakes the baby, and every window opens: the walk ends there, and nobody is hurt.** One of 1.2 m or more makes it turn over, with one eye open; his own hiccups it sleeps through. Announced 0.5 s before it is seen. Once he knows it, a `bin` may stand 0.5 s behind it: held in beside the baby, and let go when he is past. | Small hiccups only | from the edge of its hearing on | Asleep at last. The whole street is holding its breath. |
| `trolley` | A shopping trolley that somebody left | 1100 m | 0.95 × 0.8 | In the way like a bin, and hopped like one. **Whoever comes down in it rides: 3 s at his own pace, sitting.** His own hiccups rest, nothing that hangs can touch him, bins and cones go over as under a skateboard. Everything else that stands is as on foot, and a hic takes him out of it at the height he held (it then rolls on a little by itself). At the next kerb, or when its time is up, it stands on its nose and puts him down on his feet, rested; never under something that hangs or less than 2.2 m in front of it: it rolls on until he is out. What he had let go in the air is swallowed when he sits. Once he knows it, a sentence: `trolley`, `lamp`, `lamp` (0.9 s and 0.12 s apart; places 1, 2, 4). | Land in it, and sit under everything | 0.2 s to come down in it | It has one wheel that wants to go somewhere else. |
| `crossing` | A pedestrian light beside a drive | 1130 m | its bonnet: 1.5 × 0.8, from 0.55 m behind the post | Its round begins when he is 8 m from the post, at one of eight moments: **2.1 s of green man, the last second flashing, then 1.6 s of red man; 0.4 s after the red man a car stands across the pavement,** solid until the green man is back, when it backs away. On his feet in front of the bonnet he walks into it; in the air over it nothing happens. The flashing and the car's coming are together long enough that a green man who is not flashing when he has to decide is still safe when he is through. Announced 0.5 s before it is seen. | Walk on green, hop the bonnet on red or when he flashes | 0.3 s for the hop; nothing to time on green | The green man walks better than he does. |
| `seesaw` | A seesaw along the pavement, its near end up and a `bin` sitting on its far end | 1160 m | 2.6 long; the near end 0.84 up, and 0.9 of it to land on | Too long to hop and not to be walked into. **He comes down on the near end** (a whole foot on the edge counts, as in a row of bins): the plank goes over in 0.15 s, the bin is thrown ahead and out of the picture, and the plank throws him on like any lid, over the rest of itself. | Land on the near end and watch a bin fly | 0.3 s to come down on it | The bin has always wanted to fly. |
| `flowers` | A flower bed at the edge of the pavement | 1190 m | 1.6 long, nothing solid | **When the middle of his feet is 1 m along it he sneezes, and the sneeze throws him 0.5 m backwards, at once, on his feet or in the air:** a hop that is in the air there comes down half a metre shorter. Once for each bed. From 2.6 m before that place the flowers lean his way and let go a yellow cloud. Whatever stops him within 1.5 s of a sneeze, he blames the flowers. Once he knows them, a `bin` may stand 0.25 s behind the bed. | Leave room: hop after the sneeze, or half a metre longer | none needed | Planted by number 9. To be admired from a distance. |
| `watchman` | A night watchman asleep beside his barrier, a striped pole lying in two forks | 1280 m | 1.4 × 0.55 down; up, its underside at 0.75 and its top at 0.95 | Down, it is a long low hop. **Any hic with his front less than 6 m from it wakes the man: he waits until the gentleman has his feet on the pavement, lifts the pole in 0.3 s as high as he can, and from then on it hangs,** and is ducked under like a lamp post. He never finishes lifting while somebody is at the pole: what is down when he gets there stays down until he is past, so the hop that woke him is never spoilt. | Wake him early and duck under, or jump the lot | 0.2 s for the hop | Nothing has been stolen on his watch. Or noticed. |
| `lead` | The jogger with a dog on a lead, the dog in front | 1250 m | 2.1 long: the dog 0.75 × 0.42, the lead from 0.3 up to 0.72, she 1.25 | They come towards him at her pace and are one thing from the dog's nose to her back; the lead is as solid as they are. **Low in front and high behind:** whoever comes down between them comes down on the lead. The dog sees him 4.5 m off and pulls the lead tight, and looks up after whoever goes over. She says "Morning!" from round the corner, 0.7 s before they are seen. | One long hiccup over all of it, a little earlier than for her alone | over 0.16 s, at every pace at which they can stand | The dog would rather walk. Nobody asked the dog. |
| `sofa` | Two removal men with a sofa, having a rest | 1220 m | 2.6 long, 1.3 high | Too long to hop and not to be walked into. **He comes down on it from above** (a whole foot on its edge counts) **and sits where he landed; then they carry him for 2 s at his own pace:** his hiccups rest, and whatever stands in the way steps aside for a sofa. When they put it down it throws him on like a lid, over the front man. A hic of his own takes him off it sooner. Announced 0.5 s before it is seen. | A good hiccup at the right moment, and a rest | 0.4 s to come down on it | They charge by the hour. It is a very long street. |

- **Proved:** the way-finder knows how loud every hic on its way was, also when it is let go 0.05 s early or late, and wants the loud one 0.3 m inside the gate's hearing and 0.05 s before the last moment. It knows the light's round as it knows the sprinkler's, and counts the whole of red as shut. A seesaw it comes down on, as on one of a row. Where a flower bed throws him back, `Pace` knows it (he never walks slower or faster because of the player, and a sneeze is not the player), and so do the x and the o.
- **The x and the o** know about the trolley as they know about the board: no x while he sits, and the o stands in the basket when he would come down in it.
- **Sounds:** `bolt` (the latch lifts; at one that was too small it only rattles, seldom); `coo` (the baby turns over; when it wakes, the same a little higher, and three windows going up); `cart` (wire and small wheels, for as long as it carries him); `signal` (the light ticks quicker and quicker while the green man flashes, and then a small engine comes down the drive); `fling` (the plank, and a bin going up and away); `atchoo` (his own); `hrmph` (a snore that stops, and a small cough to cover it); `cushion` (he sits, and two men find that it has got heavier); `yip` (the dog on the lead has seen him, seldom).

**Further out, band B, from 1310 m.** The same law as above: first alone, 200 m sooner once met, never before 300 m, proved like everything else. Their words are in `src/content/further.*.ts` (three excuses each, the line from the house as `note.<id>`, and the name, which is written behind the first one that a save meets, as for band A; all six are in `WORDED`). Rules: `SQUEAK`, `MOWER`, `LETTERBOX`, `LEAVES`, `KITE`, `CURE` in `tuning.ts`, `src/core/squeak.ts`, `post.ts`, `kite.ts`, `cure.ts`; `tests/further-c.test.ts`. Pictures: `?dist=1400&farc=<id>` (`src/app/farhand-c.ts`, `tools/far-shots-c.py`).

| id | What | First at | Size w × h (m) | What it does | How to play it | Window | The joke |
|---|---|---|---|---|---|---|---|
| `squeak` | A parcel on the pavement, and in it one new shoe | 1310 m | 0.46 × 0.32, nothing solid | **Never ends a walk.** He walks into it (his feet on the pavement) and it opens in 0.35 s: for 20 s the shoe is on the foot that had only a sock, and it squeaks at every second step. **Everything hears him coming:** each step counts as a loud hiccup for the `cat` (it is off, and takes its bin with it), the `pigeons` (up before he is there, so his hat stays) and the `bikes` (they go over by themselves), each as far away as it hears a hiccup. Not while he is in the air. Whoever hops the parcel has no shoe. | Walk into it for a present, or hop it to stay quiet | none needed | It came in the post. It has been talking ever since. |
| `mower` | A robot lawn-mower on a strip of lawn | 1340 m | 0.6 × 0.5 while it is out | Its round begins when his front is 7 m away: **1.5 s on the grass**, where nothing of it is in the way, then **0.9 s out on the pavement**, where it is as solid as a low bin. Its lamp flashes 0.45 s before it sets off and it takes 0.3 s to drive out: it is seen coming 0.75 s before it is in the way | Walk through while it is on the grass, or hop it like a low bin | walking: the 1.5 s; hopping: as a thing 0.6 × 0.5 | It has done the lawn. Now it wants the street. |
| `letterbox` | Two letterboxes at the wall, 1.3 s apart | 1370 m | 0.46 × 1.2, nothing solid | **Never ends a walk.** The first eats his hat as he goes by (only a hat of his own that is on his head: not if the pigeons have it, or a cone sits on it), the second gives it back. In between his hat is in the post, and **the cones do not know him**: a cone that stands between the two catches no hiccup and stays where it is. Once he knows them they come with one cone or two between them, where the street is made of cones | Nothing to do about the hat. Between the two, hiccup as you like: the cones stand still | none needed | It has never delivered a letter this fast. |
| `leaves` | A wheelbarrow heaped with leaves (and a hedgehog that stays where it is) | 1400 m | 1.2 × 0.8, nothing that stops him | **Never ends a walk.** Whoever touches it, on his feet or coming down in it, has the leaves **over the whole picture for 1 s**; they slide off one after another. The barrow is empty from then on. The street stays empty for 1.1 s behind it, so what comes next is seen 0.45 s after the last leaf, before anything has to be done | Jump it clean (a hold of 0.3 s or more), or play blind for a second | as a thing 1.2 × 0.8 | A whole afternoon's work. It took him one second. |
| `kite` | A kite on a peg, and its string slanting along the pavement: 0.3 m up at the peg, 1.6 m up 4 m on | 1430 m | the part at head height: 0.65 wide, from 0.66 up, 1.1 m behind the peg | **Two ways past it, at two moments.** *Early:* if his feet are above the string all the way from the peg to 0.5 m on (0.3 m rising to 0.46 m), he has stepped over it and the rest is behind him. *Late:* from 1.1 m to 1.75 m behind the peg the string is at the height of his head; there he bends his knees, as under a lamp post. After that it is over his hat. Whoever does neither walks into it at head height | Hop early (the smallest hiccup does it), or duck late and come out loaded | hop: 0.2 s with his own small one; duck: as a lamp post 0.65 m wide | The kite got away in June. The string is still looking. |
| `cure` | The neighbour with a cure, at the far end of his garden fence (2.4 m; the first picket is red) | 1460 m | 2.4 wide, nothing solid | **Never ends a walk.** He clears his throat when the fence is 5.2 m ahead, and the bubble with the cure in it is up 1 s before the fence: *hold your breath*. Whoever has a finger down from the first picket to the last has done it, and gets a nod. Whoever has not, at any moment there, gets folded arms, and **it comes double**: one more small hiccup a second later (after his next landing, if he is in the air), as after a kerb. A touch swallows it | Finger down before the red picket, up again behind the neighbour | as Preben's hammock: 2.4 m in one breath | He knows a cure. A different one every night. |

- **Proved:** the parcel is in nobody's way, and what hears the shoe only does what a loud hiccup of his own, early enough, would have made it do; so a way that was proved without the shoe holds with it. That is why cones, sleeping bins and lamp posts do not hear it.
- **Who does not hear the shoe:** the baby in the pram and the watchman. A baby that is woken ends the walk, and with the shoe on nobody could walk past one quietly; the watchman's lifted pole is another thing to get past than the one that was proved. `SQUEAK.hears` in `tuning.ts` is the list; `squeaking(run)` in `src/core/squeak.ts` says whether the shoe is on.
- **His excuse while it lasts:** whatever he falls over with the shoe on, he blames the shoe (`fall.squeak.1` to `.3`). The same for the hat in the post, the leaves in his eyes and the cure he did not take (`still` in `ending.ts`, before band A's `run.blame`).
- **The mower, proved:** the way-finder knows its round as it knows the sprinkler's (`mowing` in `way.ts`): he is over it whenever it is out while he is there, and 0.05 s before and after. Sound: `whirr` when it drives out, at most every 1.8 s.
- **The letterbox, proved:** the generator marks the cones between the two (`Thing.posted`) and the second box (`Thing.gives`), and the way-finder takes a marked cone for one that catches nothing, so the street is proved as it is played. If he never gets to the second box (he fell, or it is 9 s away), the post brings the hat back by itself. While his hat is in the post, that is what he blames. Sound: `gulp`.
- **The leaves, proved:** the barrow is in nobody's way, so every way holds; `LEAVES.exit` keeps the street empty while he cannot see. While the leaves are in his eyes, they are what he blames. Sound: `rustle`.
- **The kite string, changed from the design:** as designed (one string from the ground to 2.3 m) nobody could get past it in a picture seen from the side: whoever hops the low end has to come down through it, and whoever is under it cannot have got in. So the low end is *stepped over* (from then on the string is behind him and nothing of it counts), and only the part at head height is in the way of whoever did not. The slant is shallower than drawn at first (`KITE` gives the drawing its numbers) so that the two moments are 0.2 s apart. `passes` in `way.ts` knows both ways; `src/core/kite.ts` settles which one he took. Sound: `thrum`.
- **The neighbour, changed from the design:** the design asks for one second of held breath before the next hiccup, wherever that is, and for a different cure each time. One second in one breath leaves 0.2 s to let go in before it slips, and a hiccup that doubles anywhere cannot be proved. So the breath is held along his fence, which is as long as the hammock (0.6 to 0.7 s) and can be seen; for the generator and the way-finder the fence is a thing that hangs low, so the proved way always does what he says. He has one cure, the breath; the other four that are drawn (water, a fright, sugar, a headstand) have no rule yet. For 3 s after not doing it, the cure is what he blames. Sounds: `tut`, and the lamp post's `ahem` a little higher.

**Further out, band D, from 2050 m.** The same law again. Their words are in `src/content/further.*.ts`, their clocks in `src/core/far-e.ts`, their tests in `tests/far-e.test.ts` (streets made from 1850 m on: `StreetOptions.begins`).

| id | What | First at | Size (m) | What it does, and how to play it |
|---|---|---|---|---|
| `garage` | A roller door that has come loose from its garage | 2200 m | 1.3 wide, its underside 0.05 to 1.35 | It rolls up and down in 4.4 s, by a round that begins when his front is 8 m away. Under **0.97 m** he has to bend his knees, under **0.68 m** nobody gets through, and nobody gets under it in the air. The street only puts one down where it is high enough when he gets there. Look at the arrow: is it still coming down? Sound: `roller`. |
| `drone` | A drone with a parcel for number 7 | 2450 m | a ceiling 2 m up, 20 m long | It finds him and hovers over his head for 20 m (more than 4 s; five small lamps count them down). A small hiccup fits under it, his own too; **anything over 1.15 m bonks it**. Alone the first time; after that two kerbs are under it: two small taps. Sound: `hover`. The design says any jump bonks it, but his own hiccup comes every 2 s and nobody can hold for five |
| `bus` | The night bus at its stop, right across the pavement | 2400 m | 5.2 long, its roof 1.9 up | **Its doors stand open: in at the back, out at the front.** Any hiccup from 6 m in front of it until he is out, his own too, frightens the driver: a bell for 0.45 s, both doors shut for 0.7 s, and open again. Whoever is at a door then walks into it. Be quiet, or hiccup early, or so late that he is out before they shut. Announced. He is seen through the windows. Sound: `busdoor`. The design has doors that open and shut by themselves; nobody can wait here, so it is his hiccup that shuts them |
| `otherhik` | Another Hik, blue, on his way to the other end of the street | 2300 m | nothing of him is solid | He comes at the jogger pace, announced. When they are **2 m apart both hiccup**: a small one for whoever is on his feet, and for whoever is holding one as high as he has loaded, there and then. In the air he has had his already. Once he knows him a bin may stand between them (`otherhik+bin`): load in good time, and they cross over it. The x on the pavement knows about him. Sound: `otherhic` |
| `paperboy` | A paper boy, and his bundles | 2050 m | each bundle 0.4 × 0.22 | He rings behind him, overtakes beside the way and rides 3.3 m ahead; **one bundle after another, 0.85 s apart**, each down 0.8 s before he is there. A small hop for each, in his beat. Three the first time, then also four. The boy himself is in nobody's way. Sound: `brring`, small, for his bell; `bundle` whenever one comes down, which is the beat |
| `steam` | A manhole lid on the boil | 2100 m | 0.7 wide, flat | **Never ends a walk.** Every 1.5 s it rattles for 0.45 s and puffs for 0.36 s; its round begins when he is 8 m away, two times in three so that it puffs just as he is over it. **Any hiccup on it as it puffs goes up 4.4 m, the highest jump in the game**; whoever only walks over it then is lifted 0.9 m; with a finger down he walks on. The x and the o know. The street behind it is empty for as long as the highest jump takes. Sounds: `lidrattle`, `puff` |
| `swing` | A garden swing | 2150 m | its seat 0.5 × 0.6; the frame is in nobody's way | Walked into it is a low thing, and a hop goes over it. **Whoever comes down on its seat is thrown far and flat**: 1.6 s in the air, 7 m on, never higher than 1.5 m; what he had let go in the air is swallowed. The street behind it is empty as far as that. Once he knows it a hole may lie behind it (`swing+undrawn`): under him if he swings, a second hop if not. Sound: `swoosh` |
| `gnomes` | Six garden gnomes in a row, each taller than the last | 2250 m | 3 long, 0.4 to 0.95 | Too long to hop. **Any hiccup less than 5 m in front of them tips the first**, and they fall one on the next, 0.1 s apiece, as fast as he walks. Lying down they are a ramp: he runs up it, and its end, 0.7 m up, throws him on like a lid. Standing they are in the way. Announced. Sound: `topple` |
| `fog` | Fog | 2350 m | 21 long | **He sees 3 m.** In it stand old acquaintances, a bin and a lamp post (then a lamp post and two bins), far apart. Each is heard when his toes are 5.6 m from it, 1.2 s before he is there: low for what stands, high for what hangs, and a ring where the sound came from, for whoever plays without sound. The pavement stays clear, with the x and the o. Whatever he walks into in there, it was the fog. Where he still has to meet it, that part of the street has no trick, so that there is room. Sounds: `foglow`, `foghigh` |
<!-- band D ends -->
**Band I, 4000 to 5000 m, for masters** (things-100.md 81 to 90; rules in `src/core/far-i.ts`, drawings wired in `src/art/further-i.ts`, tests in `tests/far-i.test.ts`).

| Id | What | From | Size | What it does |
|---|---|---|---|---|
| `marathon` | The marathon, thirty runners from the front | 4000 m | six bunches of five, each 1.7 × 1.25 | They come at the jogger's pace, announced, one bunch after another with 1.8 to 2.1 s from front to front. **Hop a bunch, come down in the gap.** They look up after him. Whoever meets a runner sits down, and the runner runs on. Sounds: `tomp`, now and then `morning` |
| `arcade` | An arcade, and he walks on its ceiling | 4150 m | 18 long, the ceiling 3 m up | **A matter of drawing only.** A strip of pavement lifts off, turns over once and takes him up (2.4 m), and another brings him down. In between everything stands on the ceiling, and a hiccup throws him downwards: kerbs, bins and cones, one at a time, nothing on the strips. What is written stays the right way up. From 1.7 m on a hop is drawn lower than it is, so that he does not go through the pavement. Sound: `pageturn` |
| `zebra` | A zebra crossing, with a zebra on it | 4250 m | 2.8 long; nothing of it is solid | It stands beside his line with its back to him. **Any hiccup from 2 m behind its hind legs until he is past them, his own too, and it kicks**: the air, and his hat, and he sits down. Hiccup before it, or hold until its tail is behind him. Announced. Sound: `clop` |
| `neon` | A neon sign that spells his name | 4350 m | each letter 0.7 high | **It lets go of H, I and K one by one, 1.3 s apart**: a flicker of 0.45 s, and down. By a round that begins when he is 12 m away, so that it is one of three: the H is down when he gets there and the others fall behind him (a small hop, and always so the first time), H and I are down (a longer one), or all of them wait until he is by. Under one that falls he is bonked. The design has him walk between the letters, but they are 1.1 m apart, a quarter of a second. Sounds: `zap`, `clang` |
| `musician` | A street musician, a one-man band | 4450 m | nothing of him is solid | He gets up when Hik has passed, falls in behind him and **is one of the band** that already follows a good walk: it is a little nearer, and there is a drum on every step (`world.ts`). For as long as Hik does not fall. Without music he only walks along. Sound: `wheeze` |
| `gum` | Chewing gum | 4550 m | 0.3, flat | Whoever treads in it: **his next hiccup, his own too, starts 0.2 s late, on a string.** Once. The x and the o know. A hop goes over it. For 2.4 s behind it only what everybody knows stands there. Sound: `stretch` |
| `owl` | An owl on a post | 4650 m | nothing of it is solid | It fills up for 0.45 s and hoots: **for 5 s no hiccup comes by itself**, no aftershock either; only the thumb makes him jump. What stands there then is a kerb, a bin, a lamp post or a cone. Sound: `hoot` |
| `cold` | A cold corner | 4750 m | nothing of it is solid | **None by itself for 3 s, and then two at once**: the second as his feet touch. Three breaths, one a second, count for him. In the air by then: both when he lands; held in: none; a touch between the two swallows the second. Nothing stands where the two come out, or for a moment after. Sound: `shiver` |
| `scarecrow` | A scarecrow that looks exactly like him | 4850 m | nothing of it is solid | The neighbours greet it, and not him. Sound: `rustle` |
| `queue` | The queue at the bakery, six people | 4950 m | 3.5 long; nothing of it is solid | **Never ends a walk.** On his feet he joins it, at 0.4 of his pace; a hiccup jumps the queue at his own, and they tut. The longest hiccup goes over all six, and that is the way that is proved. Announced. Sound: `tuts` |
<!-- band I ends -->

**Further out, band H, from 3570 m, for masters** (things 74 to 80). The same law again. Rules in `src/core/far-h.ts`, numbers at the end of `tuning.ts` (`BAND_H`), drawings wired in `src/art/further-h.ts`, tests in `tests/far-h.test.ts` (streets made from 3350 m on).

| id | What | First at | Size (m) | What it does, and how to play it |
|---|---|---|---|---|
| `drum` | A big drum, skin up | 3570 m | 3.2 across, its skin 0.52 up; its side is solid | Walked into, he falls over it. **Whoever comes down on it is on it, and it carries him from star to star, three beats half a second apart** (0.34 of his pace, in the air over it too), and throws him on from the last one: 0.8 m over the skin, and **1.3, 1.9 or 2.6 m for one, two or three beats on which a finger came down** (0.2 s before to 0.08 s after). A touch beside a beat spoils that one, so hammering is no help. No hiccup comes out on it; his own begins again when he is down. The street behind it is empty as far as the highest. Sound: `thump`, a little brighter for each beat |
| `roofs` | Three parked cars, nose to tail | 3710 m | 12 long; nothing of them is in the way | **Two roads.** Whoever is in the air at the first bonnet and will be over it (0.75 m) comes down on it and walks on over the roofs; whoever is on his feet, or too low, walks past them. **Up there two lamp posts bend down to the height of his head**, so near each other that he keeps his knees bent from the one to the other. Below there is a bin to hop and a kerb. What stands on the one road is in nobody's way on the other, and the way-finder proves both, as with the scaffolding. Sound: `tinroof` |
| `followers` | A cat that sits beside the way, and who comes after it | 3780 m | nothing of them is solid | **Never ends a walk.** From the cat on the street counts: three things passed running without a loud hiccup, and the cat walks behind him; three more, a duckling; three more, a snail (it rides on the cat: there is no more room behind him in the picture). A loud one begins the count again and sends nobody away. They only help: the cat clears pigeons 6.5 m ahead with his hat still on, the duckling peeps 1.1 s before a hole. When he falls they sit down and wait. Sounds: `mrrp`, `peep` |
| `icecream` | The ice-cream van | 3850 m | nothing of it is in the way | **Never ends a walk.** It rolls along beside him and plays **four notes, one every 0.82 s**, the first a second after it sets off. A hiccup on one of them (0.16 s early or late, his own too) puts sprinkles on his hat until he falls; all four, and there is a cherry on it and his next own hiccup is skipped. The street is empty for as long as it plays; doing nothing costs nothing. Sounds: four of the bells, in the key of whoever is playing and never the home note; `jimmies` |
| `wind` | Wind, and two poles with flags | 3640 m | nothing of it is solid; 26 m of street | **Never ends a walk by itself.** From the first pole on it blows for 12 m, then there is none for 2 m, and from the second pole on it blows the other way for 12 m. **Against him a hiccup is 0.7 as high, and so shorter; from behind 1.3 times, and longer.** As loud as ever; his own too. Read the flags. The first time it begins against him, later from either side. In it stand only kerbs, bins, lamps, cones, barriers and holes, and what he falls over in there was the wind. Sounds: `gust`, `flutter` |
| `skates` | A pair of roller skates that cannot stand still | 3920 m | nothing of them is solid; 32 m of street | **Never ends a walk by itself.** He has them on from there, also if he hops over them (they come after him), for 32 m: **1.22 times as fast, and he cannot bend his knees.** So nothing that hangs stands in there, only kerbs, bins, cones, barriers, crossed-out things and holes: jump everything. Then they roll on without him. The design says 15 s; that is 85 m, and there is no piece of street between two doors with so much room, so it is 5.6 s. Sound: `casters` |
| `film` | A film is being shot | 3990 m | a set 20 m long; nothing of the crew is in the way | **Never ends a walk by itself.** From the ninth metre of the set to its end the scene runs: the board shuts, "Quiet on set.". **A hiccup as loud as startles a lamp post in the scene spoils the take:** 0.8 s later the page shuts like a clapperboard and he is back on the mark, 9 to 20 m back, and the board says take 2, and 3, and so on. His metres go back with him. What stands on the set stands there as it stood, and what is behind the mark is as he left it. In the scene there is a small hole that any hiccup is enough for; once he knows the film, also a bin on the way there. The way-finder proves the way there and the same again from the mark. Sounds: `slate`, `tut` |
<!-- band H ends -->
- **Sounds:** `eek` (rubber on stone, too short and too rough to be a note): the first six steps with it, then at most every 1.7 s; `paper` when the parcel is torn open.

**Further out, band C** (31 to 38): eight more, from 1500 to 1730 m. The same rules of meeting and memory as above. Rules: `ALARM`, `BALL`, `BOOM`, `TRAMPOLINE`, `BALLOONS`, `UNDERPASS`, `BAGS`, `SCAFFOLD` in `tuning.ts`; `src/core/far-c.ts`; `tests/far-c.test.ts`.

| id | What | First at | What it does | How to play it | Ends a walk |
|---|---|---|---|---|---|
| `underpass` | Night 4: 16 m under the railway | 1500 m | **Every hiccup comes back:** 0.8 s after one came out in there, a small one (0.5 m) comes by itself; if he is still in the air, when his feet touch. A finger that comes down before that swallows it. An echo has no echo. In it stand only kerbs, bins, lamps and cones | Plan two jumps with one thumb | never by itself |
| `trampoline` | A garden trampoline, 1.6 × 0.5 m, and a shed 1 m behind it | 1540 m | Come down on it and **it throws him 4 m up, over the shed**, whatever his thumb does; no hiccup, nobody hears it. Jump over it and there is the shed | Land on it and do nothing | yes: walked into, or the shed |
| `alarm` | A car parked beside the way | 1570 m | A hic of 1.7 m or more less than 4 m in front of it sets it off: **for 4 s his own hiccups are twice as high** (1.6 m). Those he lets go himself are as always. Its noise comes in from the left edge when it is behind him | Pass quietly, or hold on | never |
| `boom` | The boom of a level crossing, 2.65 m | 1600 m | Goes its round, counted in the metres he walks: up 1.7 s, 0.5 s of bell, down in 0.3 s, down 1.4 s. **It is either down for all the time that he is under it, or up.** Underside 0.74 m | Duck when it is down, walk when it is up. Bent knees are right both times | yes |
| `beachball` | A beach ball, 0.6 m | 1630 m | Bounces towards him, high (1.75 m of air under it) and low (0.28 m) in turn. The first is low. Announced 0.5 s before it is seen | Walk under the high bounce, hop the low one | yes |
| `bags` | A neighbour with her shopping | 1660 m | Hands him both bags as he goes by. **Until her door, 30 m on, every hiccup is half as high.** What stands there can be got past like that (`BAGS.made`) | Plan small | never by itself |
| `scaffold` | Scaffolding, 10 m, its deck 1.5 m up | 1700 m | Whoever comes to the plank **walks up it; whoever has his knees bent there goes under.** Up there it is a pavement with a `bin` on it. Below there is a `kerb`, and no hiccup gets higher than 0.5 m | The high road or the low road | never by itself |
| `balloons` | Three balloons on a railing | 1730 m | Taken from the air (the knot is 1.5 m up). **From the top of that hop he comes down three times slower**, and when his feet touch they are off. Once he knows them, they also stand right in front of a hole 3.2 m wide (`balloons+undrawn`) | A small hop at the balloons, over the hole | never |

- **Proved like everything else.** The way-finder plans the echo of each hop, half hops with the bags, the slow fall, the landing on the trampoline and both roads of the scaffolding (a street where only one of them has a way through is not built). It is never loud where the car can hear. An underpass and the way to her door are whole: nothing drunk in them, and 4 m before the last thing at a gate they are over.
- **Sounds** (each seldom and soft): `dripdrop`, `sproing`, `weeoo`, `dingding`, `bop`, `bagful`, `clonk`, `squeeky`.

**Further out, band G, from 3000 m, for masters** (things 66 to 73). The same law as above: first alone, 200 m sooner once met, proved like everything else. Their words are in `src/content/further.*.ts`. Rules: `SNAIL`, `WEDDING`, `YESTERDAY`, `TORCH`, `CRYSTAL`, `DRAWBRIDGE`, `MOLES`, `SWEEPER` in `tuning.ts`, and `src/core/far-g.ts`; pictures `src/art/far-g.ts`; tests `tests/far-g.test.ts`, and `band G` in `tests/long/fair.test.ts`.

| Id | What | From | What it does | How to play it | Ends a walk? |
|---|---|---|---|---|---|
| `wedding` | A wedding, one table 6.5 m long | 3000 m | He goes up a stool and runs along the table, 0.8 m up, without doing anything; up there everything is as on the pavement. At the end stands the cake, 1.1 m high | Hop the cake | yes, the cake |
| `crystal` | A crystal shop | 3080 m | A hiccup of half a second or more, less than 10.5 m away, breaks a piece; when his feet are down the shopkeeper comes out and is as tall as the jogger, but only if there are 4.2 m left. Announced 1.5 s before | Tiptoe, or hop the shopkeeper | yes, he does |
| `sweeper` | A street sweeper, right behind him for 30 m | 3150 m | **A kerb that he trips over is a wash:** 1.3 s in its belly, out at the back, clean, and his hat comes by post. What he gets to meanwhile steps aside. The picture shows more of the street behind him | Do not stumble | never |
| `drawbridge` | A canal, 4.6 m, and a bridge of two halves | 3220 m | The gap goes from nothing to 2.4 m and back in 2.6 s, counted in the metres that he walks. When he is there it is closing and narrow (always the first time), wide, opening, or shut | Jump the water, or walk over | yes |
| `snail` | A snail | 3290 m | Overtakes him | Nothing | never |
| `torch` | A neighbour's torch | 3360 m | Its light finds him 4.2 m away and goes with him until 0.7 m. **No hiccup in it, of any kind,** and he may not be in the air when it finds him. The light can be seen for a second before | Hold while it is on him | yes |
| `yesterday` | Himself, a day ago | 3430 m | Walks ahead and falls where the last walk ended (`Progress.last`), if that is within 12 m; otherwise 4 m on. Once met, he is also there wherever the last walk ended this far out. The street does not know where that is | Pass himself | never |
| `moles` | Four molehills | 3500 m | Each comes up under his feet and throws him on to the next, 0.6 m up; the last throws him 2.6 m. Whoever is in the air by himself is not lifted. Once he knows them there may be 3.6 m of missing pavement behind them (`moles+undrawn`) | Stay on your feet, and ride | never by itself |

- **Sounds** (each seldom and soft): `plates`, `glassgone`, `bristles`, `tolling`, `slither`, `torchclick`, `dulltumble`, `popup`.
- **To test out there quickly** a street may begin far out (`StreetOptions.begins`); a game that starts at 2500 m or further does so by itself.

**Further out, band C, from 1760 m** (things 39 to 45). The same law as above: first alone, 200 m sooner once met, never before 300 m, proved like everything else. Their words are in `src/content/further.*.ts`. Rules: `DUCKLING`, `BUCKET`, `BLOWER`, `STAIRS`, `PHOTO`, `GEESE`, `SCOOTERS` in `tuning.ts`, and `far-d.ts`; `tests/further-d.test.ts`.

| id | What | First at | Size w × h (m) | What it does | How to play it | Window | The joke |
|---|---|---|---|---|---|---|---|
| `duckling` | A lost duckling | 1760 m | 0.3 × 0.26, nothing solid | **Whoever comes to it, on his feet or down on it, has it on his hat;** whoever hops over it leaves it. Its mother stands 80 m on, clear of everything else, and has it back. Until then the ducks step aside, lamp posts bend 1.2 m sooner for the taller hat (they hang no lower), and pigeons and letterboxes leave that hat alone. If he falls it stays on, and it was steering | Bring it home | none needed | It is very good at it. |
| `bucket` | The window cleaner's bucket on a rope, swinging along the pavement | 1790 m | swings over 2.1; its underside 0.69 up where it is lowest, over his hat at both ends | There and back in 2.6 s, from when his toes are 9 m away, at one of eight moments, so that it is the same for whoever walks at his pace. **Half the time it is away and he walks on; the other half it is at the height of his head.** Only the bucket is solid, not the rope | Look where it is going; bent knees are always low enough | as for a lamp post | It swings like a clock. It is not the right time. |
| `blower` | A man with a leaf blower, at the far end of his wind | 1820 m | 4 m of wind and 0.8 of him, nothing solid | The machine shakes when his toes are 2.4 m from the wind, and it blows while he is in it. **A hiccup that comes out in the wind throws him only 0.7 as high,** and so less far; it is as loud as ever. Once he knows it, there is an `undrawn` in the wind, 1.4 m in (`blower+undrawn`) | Hold longer, or jump before the wind | that of the hole, 0.25 s and more | He blows them to number 9. Number 9 blows them back. |
| `stairs` | Six steps up and six down, painted like a glockenspiel | 1850 m | 3.6 long, 1.08 at the top; nothing stops him | He takes them two at a time at 0.32 of his pace: six beats of 0.4 s. No real hiccup comes out of him there, his own neither. **A tap in a beat is a small skip and a note;** a beat without one, and he stubs his toe. All six played, and his next own hic is skipped. Behind them his clock begins again, and a finger that is still down begins to load | Tap in a rhythm | never ends a walk | The artist wanted to draw stairs. |
| `photo` | A street photographer beside the way | 1880 m | nothing solid | Three, two, one, 0.27 s each, and a flash takes his picture 2 m before the camera, **in whatever pose he is in;** then it is held up. Twelve poses (`PHOTOS`): walking, feeling one come, knees bent, shaking, up, high, at the top, down, landed, slipped, with cones on, without his hat. They are in the save (`photos`, optional) and hang on the fridge; what is still to come is a magnet | Twelve to collect | none needed | He has never caught him with both feet on the ground. |
| `geese` | A goose and her three children, walking his way | 1910 m | 2.1 long: she 0.8 × 0.8, the children 0.35 | They walk at 0.6 m/s, so he is over them for 0.64 s. Any hic less than 5 m behind them, and she turns on him: her neck goes flat (0.5) and she honks. That only makes it easier; the way-finder reckons with her neck up. Announced 0.5 s before they are seen | One long hiccup past the whole family | over 0.16 s | They are not the ducks. They'd like that understood. |
| `scooters` | Three children on scooters, from the front | 1950 m | each 0.75 × 0.55 | 2 m/s, one after another, 0.95 s of street between them: **three quick small hops in the same beat.** The first one rings the only bell from out of the picture, and each is announced. A child looks up after whoever goes over it. Whoever does not has them go round him, and sits down | Three quick hops | over 0.16 s with a hold of 0.25 s | Three scooters, one bell between them. |

- **Nobody is ever touched** by the geese or the children, and nothing happens to the duckling.
- **Proved:** the way-finder knows where the bucket is at every step (`bucketAt`) and follows him under it also when he lands right in front of it; what the wind leaves of a hiccup (`Pace.part`), and asks for none where it could not be told whether it comes out in the wind; how long the stairs take (`Pace.setSlows`); and who moves by themselves, and how fast (`RUNS`; the geese less than none).
- **Sounds** (each seldom and soft): `peep` and `quack`, `slosh`, `blow`, the bars of the stairs (the lids' stair, in the key of whoever is playing) and a shoe against a step, `click`, `honk`, `tring`.

**Further out, band F, from 2500 m.** The same law as above: first alone, 200 m sooner once met, proved like everything else. Rules: `WALKWAY` to `SPRINGS` in `tuning.ts`, `src/core/far-f.ts`, and `src/core/belts.ts` for the pieces of street that have a pace of their own (the street itself knows them, so he, the way-finder, the bot, the x and the o all walk at the same one). `tests/far-f.test.ts` makes single stretches far out; `tests/long/far-f.test.ts` begins at 2350 m. Pictures: `?dist=2600&farf=<id>` (`src/app/farhand-f.ts`, `tools/far-shots-c.py --what farf`).

| id | What | First at | Size w × h (m) | What it does | How to play it | Never ends a walk |
|---|---|---|---|---|---|---|
| `bubble` | A soap bubble as big as he is | 2500 m | 1.5 × 1.5, nothing solid | Walking through it is nothing. **A hiccup in it takes him up instead of throwing him:** 1.15 m a second, on at his own pace, for 2 s or until a finger comes down; then it pops and he falls from there. What he floats into pops it and does no harm. Once he knows it, a `bin` may stand 0.7 s behind it | Tap at the height he wants | yes |
| `band` | A marching band, coming towards him | 2550 m | flute 0.45 × 0.8, drum 0.7 × 1.1, tuba 0.8 × 1.5 | Three in a row, each a hop of its own; the first time low, higher, high. Once he knows them also in other orders, and in twos. Announced 0.5 s before it is seen | A sentence of low and high hops | no |
| `castle` | A bouncy castle | 2600 m | 3.6 × 0.5 | Has everybody who gets there, and throws him over three spots and out. **Every tap as he lands makes this and all bounces after it 0.5 m higher.** No hiccup comes out of him on it | Tap on each landing | yes |
| `carpet` | A red carpet that unrolls towards him | 2650 m | 12 long | On it his own hiccups rest; the next one is a whole wait after it | A stretch of peace | yes |
| `feather` | A pillow fight in a window | 2700 m | 0.9, over his hat | A feather finds his nose: three small hiccups (0.5 m) running, each as soon as he is on his feet. Whoever holds it in at that moment has none; a touch in between swallows the rest | Three little hops, or hold | yes |
| `plank` | A trench, and one plank over it | 2750 m | 4 long | **Any hiccup on it is the end:** his own, one let go, one that slips | Hold all the way across, or have none due | no |
| `revolving` | A revolving door that was delivered to the wrong address | 2800 m | 1.7 × 2.4 | Takes 1.6 s. **One tap while the arrow is lit (0.9 s) and he is out at the far side.** A tap at any other time, or none, puts him 5 m back; the third time it lets him through | Tap when the arrow is lit | yes |
| `fountain` | Three stone frogs that spit in turn | 2850 m | 3.2 long; a jet 0.3 × 1.0 | One every 0.9 s, each for 0.55 s, after filling its cheeks for 0.75 s. A jet is in the way only while it stands. Announced 0.4 s before it is seen | Walk or land between the jets | no |
| `springs` | Shoes with springs under them | 2900 m | 0.66 × 0.4 | They jump on to his feet, also in the air. **For 5 s every landing bounces once more by itself (0.45 m).** Only things of the first evenings stand there meanwhile | Each jump is two | yes |
| `walkway` | A moving walkway | 2950 m | 8 × 0.12 | He is half as fast again on it, on his feet and in the air. Once he knows it, a `bin` may stand 0.6 s behind it | Everything comes sooner | yes |

- **Changed from the design:** the band is hopped one after another as it marches at him, with the flute first the first time. The castle throws him whether he taps or not, always in the same time, so that every street behind it can be proved. The door gives up after two mistakes, or a walk could end in it without ending. The jets are 1 m high and not 1.7, or a hop over one would need everything he has. The shoes last 5 s and not 10: they want 30 m of street to themselves between two doors.
- **Sounds:** `blop`, `pah`, `bouncy`, `unroll`, `tehee`, `twang`, `revolve`, `jet`, `boink`, `belt`: soft, seldom, and none of them a note.

**What each place is made of**

| Place | Drawn from |
|---|---|
| 1 | `kerb`, `bin`, `lamp` |
| 2 | `bin`, `washing`, `bikes`, `hammock`, `lamp` |
| 3 | `cone` (twice as likely), `barrier`, `undrawn`, `lamp`+`barrier` (twice as likely) |
| 4 | wide `undrawn`, `crossout`, `bin`, `washing`, `hammock`, `lamp` |
| 5 | `ducks`, `jogger`, `bikes`, `washing`, `kerb`, `hammock`+`ducks` |

**Gaps.** Gaps are measured in time, then turned into metres at the walking speed at that spot. From the back edge of A to the front edge of B:

    gap = speed × (exit(A) + 0.05 + entry(B)) × slack × random(1.00 to 1.15)
    slack = (1 + 0.38 × e^(−distance / 220) + 0.75 × e^(−distance / 30)) × part, never under 0.7
    part  = 1.05 in the first quarter of the way between two doors, 0.85 up to 60 %, 0.7 to the door

| | exit(A): time until he can be back on his feet | entry(B): time needed before it |
|---|---|---|
| ones you hop | flight of a full hic released as late as possible | shortest hold with a 0.16 s window + time to rise to its height + 0.10 (`cone`: + 0.2, after another cone + 0.15) |
| `lamp`, `hammock` | 0.10 + flight of the hic you had to hold | 0.30 |
| `bikes` | 0.10 | 0.45 |
| `washing` | 0.35 | 0.35 + 0.75 / speed |

- The first gap after a door has no slack: nothing has happened there for a while.
- **One more go:** in a restart his clock begins at 1.3 s and the first gap has a slack of 1.5, so the first thing that counts comes 4.4 s after the touch (middle of 200 streets). The gap after it is 1.4 times as long. Not for somebody new (section 9).
- The 0.05 is time to notice, on top of all that. The slack may go under 1 because exit(A) is a full hic released as late as possible, and nearly nobody needs all of that; what is too tight fails the proof and moves on. Holding in the air is a bonus the formula does not count on.
- **Loaded pairs** break the rule on purpose: the hic you held under the first clears the second. `lamp` then `barrier` 0.76 s later (from 170 m, release window 0.36 s). `hammock` then `ducks` 0.40 s later (from 390 m, release window 0.18 s, set by the length of the ducks and not by the gap).
- **The row:** three to five bins (in The hat's family four cones), front to front exactly one throw apart, 0.516 s. Come down on the first and they carry him along. Once in a stretch at most, 0.45 likely at each choice, only after three lids in all, never before 60 m, in a trick, on the second night or in Tomorrow. It cannot be passed without riding, so the proof rides it too. Cones in a row stand to attention: they catch nothing. The release may be 0.10 s early and 0.06 s late if the touch was right, 0.18 and 0.12 s if touch and release are off together.
- **Behind a door,** once he knows the way, his clock begins at 0.8 s, so that the first thing that counts comes about 4 s after the landing. That is the breath. The last thing before a door, or the hardest sentence of the place (section 14), stands as close to the clear 10 m as it can.
- **Gift:** after every house, and at every start, the first obstacle is a `kerb`. Its front edge is 0.25 m + 0.10 s × speed past the x of his own first hic. Leave him alone and he clears it. It can never end a run: if he walks into it he stumbles for 0.3 s, says nothing, and goes on at the same speed.
- **The generator tests itself.** Nothing is put down until a way past it has been found with every release 0.05 s early or late. If there is none, it moves 0.3 s further on and is tested again, up to 12 times. A pair moves as one; its inner gap is fixed.
- Never the same obstacle twice running, except `cone`.
- The last 10 m before a door are clear. If there is room before them, one more thing is put down with no random part in its gap, so that the way to the door is not empty.

## 7. Pick-ups, score, and the fridge

Three, and all of them are well-meaning. Take one by touching it, 0.6 m reach from his middle. No coins, nothing to hoover up.

| id | What | Where | Effect |
|---|---|---|---|
| `water` | A glass of water on a window sill, 2.1 m up | One in each place from 60 m on. Reached by a hold of 0.3 s or more, always on a clear stretch. | 8 s: his own hiccups stop and he can hold for 2.0 s instead of 1.35. The x is drawn lying down. |
| `boo` | A bedsheet on a washing line that says boo | The first at 230 to 350 m, then every 440 to 600 m, at walking height, on a clear stretch. Never less than 6.6 s of walking before the last 10 m of a place, and never inside a trick other than `catching`. | **Cured** for 4 s. No hiccups, no control, no danger: he walks upright, things step out of his way, the drawing is suddenly correct. Then one hic, and everything is back. Things keep stepping aside until 1.0 s after he lands. |
| `sandwich` | Rye bread and liver pâté, from the house | Only by getting within 30 cm of the door. It is thrown after him. | Rides in his free hand. The next fall is forgiven: the sandwich takes it, he pops up 1.0 m and is safe for 1.0 s. Over `undrawn`, the artist quickly draws a plank. He carries one at most. |

**Score.** One number: metres past his first landing. It is written on the pavement as "212 m too far". A second record is kept: closest to the door, in centimetres. One is for nerve, one is for stamina.

**The metres come along.** From the first whole metre on the number walks under him on the low edge of the pavement, as figures with legs (`src/art/crew-walk.ts`). It is always exactly the number that is written after a fall: whole metres, rounded down. They jump when he hiccups, look up while he flies, hide their eyes at a near miss, fall when he falls, and sleep when he does. When he passes his record they notice, and at the next whole metre, from which on it is one, they dance, once in a go. They only look at the view (`best` was added to it); the rules do not know them. Not there at home. One very small sound every 100 m, none for a metre.

**The fridge.** The only thing kept between runs, and it is not a currency.
- Every way of falling gives an **excuse**, a note from Hik to the house. There are 29.
- Every gag gives a **note**, from the house to Hik. There are 12. He has already had it on a slip of paper; the fridge is where they are kept.
- The first time you get one, it goes up on the fridge door with a magnet. Empty magnets show how many are missing. That is all it does.
- Together they read as a very patient marriage. For excuses, one not yet seen is always picked first.

**Why one more go**
- After a fall he is told how far away home was. It is always less than 110 m.
- Your record is a chalk line across the pavement. You can see it coming.
- Where he sat down last time is there too, in chalk: himself. About half of all walks get past it, on the twentieth day as on the first.
- Falling over something new is worth it.
- 11 cm.

**Where he sat down last time** (version 1.3). The record is soon a fluke that nobody comes near. So there are two more things in chalk, and both are always his own:

- **An outline of himself, sitting,** at the whole metre where the walk before this one ended, with "You sat here" beside it. That metre is kept in the save (`last`). A save from before 1.3 has none; one that is no number, or lies beyond the record, is ignored. A walk that ended at home leaves none, because nobody sat down.
- **A thinner line** than the record's, at the furthest that somebody has walked in this sitting: "Best this sitting". A sitting begins when the game is opened, and again when it has been put away for half an hour. It is not kept.
- **Nothing is drawn** in the first 16 m of a go (25 m when the game has just been opened), where the evening is still being written on the pavement, and nothing within 5 m of something that counts for more: the record line first, then the outline, then the line of the sitting. So the record keeps its line to itself, and two lines are never passed in the same second. When the last walk was also the best of the sitting, the outline stands for both.
- **Walking over one** is small and proud. The red pencil ticks it off, and the game says `line`: which one, at how many metres, and whether the outline stood for both (`Game.drainLines()`; on the chalk itself `passed` counts the seconds since). Not on a walk that nobody walks, and not when he was carried past it.
- **After a fall, one sentence about how far.** Past the record: "Further than ever". Otherwise the nearer of the two, if it is nearer than the record: "9 m short of last time", "3 m past last time", "Same spot as last time", and the same three about this sitting's best; where both are as near, the one that is still ahead. Otherwise "Best", within a fifth of it, as before. It is one line, where "Best" stood.
- **Somebody new has none of it.** Until he has been past the first door the pencil thumb needs the pavement, and his first minute is as it was.
- **The street does not know.** The same seed gives the same street and the same walk, step for step, with and without (`tests/chalk.test.ts`). Nothing is won, nothing is counted, and there is nothing to be done about a line except to walk further.

`node tools/lines-check.mjs` plays one save for 300 goes from the very first, opening the game again every 15, and fails if fewer than half of the walks from the 31st on pass a line or end at four fifths of the way to one. Its table is the answer.

## 8. The end of a run

| Way | When | Picture |
|---|---|---|
| Trip | Walks into something standing (`bin`, `bikes`, `cone`, `barrier`, `crossout`, `ducks`, `jogger`) | Trip pose, then sits. Nobody is hurt, including him. |
| Bonk | Touches something from below (`lamp`, `washing`, a cone in the air) | The hat is pushed down over his eyes |
| Woken | Hics under `hammock` | Preben sits up, and they shake hands |
| Out of the drawing | `undrawn` | He falls below the paper's edge. His hand comes up and puts the hat on the pavement. |

**What is shown**

| Time (s) | |
|---|---|
| 0.00 | Freeze. The artist's red pencil circles the thing that hit him and draws an arrow. The takeoff x stays visible. So: what, and where it went wrong. |
| 0.50 | Touch is live. An earlier one is remembered. The excuse is written on the pavement: "Sorry I'm late." and one line. Under it "Home was 68 m away", and at the bottom the crew, fallen over: "212 m", with "too far" written beside it. |
| 1.20 | Only after the first fall ever: "Again". |
| 1.00 | Her list hangs beside the score for as long as he sits there, once he knows where she lives (section 15). "Best" is only written within a fifth of it, and not when chalk of his own was nearer: then that is what is said (section 7). |
| tap | He drops in from above, as if over the roof, and is walking 0.5 s later. If the finger stays down, he already holds. An excuse that nobody could have read yet comes along (below). |

The restart is anywhere on the screen. Fridge and settings are two small drawings at the top, outside the thumb area. The other end is being home (section 16): "0 m too far", a dark street and no button. Not touched for 4 s after a fall: he falls asleep, and the house hops in from behind and stands over him with its porch light on.

**The excuse rides along.** A touch in the first half second is the touch of somebody who tried to jump a moment too late, which is how most falls happen, and it starts the next walk before the excuse can be read. The quick restart stays exactly as it is. Instead the game works out how long reading takes: half a second to find the sentence and 18 letters a second, never under 1.2 s and never over 2.8 s, in the language on the screen, counted from the moment the pencil begins to write (over nothing that is 0.8 s after the fall). "I am roadworks now." takes 1.6 s, the longest one there is 2.8 s. If the next walk begins sooner than that, the excuse comes with him (`view.slip`): a scrap torn out of the squared book, in his own hand, like his slips on the fridge. It hangs in the corner under the small buttons, right in English and Danish and left in Persian, above everything that a thumb has to watch: Hik, what comes in at the edge, the metres. It stays for as long as the reading takes, 1.8 s at least and 2.4 s at most, and then the wind takes it in 0.45 s. With calm motion it is simply there, and fades. An excuse that was up for long enough stays behind, so a touch after 3 s never takes one along; a touch in the first half second always does. A new fall has an excuse of its own. No rule knows about the slip: the same seed and the same touches give the same street and the same walk with and without (`tests/again.test.ts`).

Pause: a small button at the top, or leaving the app. A hiccup he was holding stays in while the game waits, also when the finger is lifted. Touching anywhere but the two buttons carries on and goes on holding. After a fall there is nothing to pause, and the street eases back to full speed in 0.6 s.

## 9. The first 60 seconds

There is no title screen in front of the game. The game is running and the name is written on the pavement he walks on.

- **Every launch opens at the gate**, 3.5 m before the first door, as below. A restart after a fall opens at 0 m, dropping from above.
- **The second visit knows him.** Whoever opens the game with a record of his own has it in the first picture: "Best: 212 m too far", on the scrap from his squared book that also carries an excuse along (section 8, `view.slip` with key `best`), in the corner under the small buttons, right in English and Danish and left in Persian. The word stands on one line and the metres on the next, so that no number is parted from its m. It hangs there for 2.4 s and the wind has it before the third second is over, which is before he is over his own roof. It is said once: not after a fall, and not again on a phone that nobody touches, however often he goes round. Somebody who has never fallen has no record and gets nothing. The gate, the name on the pavement, his own hic and what the house says are what they were, step for step (`tests/again.test.ts`). Her list and last night's poster are not shown at the gate yet; they still wait for the first fall.
- **Before the first touch of a launch nothing can go wrong.** Whatever he walks into says sorry (`shoved`) and shuffles 5.5 m on. Things behind it make room, always at least 1.9 s apart. In the last 10 m before a door they step aside instead. If nobody has touched by the door at 60 m, he lands at 0 m again. So an untouched phone shows a bin apologising to a man all evening. Apart from the very first visit of a launch, none of it counts: no record, no missed door, nothing on the fridge, no gag used up.
- **Two goes running that were over within 10 s:** in the next one the first thing he walks into before the first door says sorry in the same way, once. Nobody mentions it.
- **Somebody new** is anybody who has not yet been past the door at 60 m with his own thumb. Until then every go has the same fixed street to 170 m and two free mistakes. Before the first door they only count once he has held a hiccup for 0.4 s or more, so whoever only taps is shown the thumb as often as it takes, and that walk does not count as learnt. The thing says sorry in the same way (inside `dejaVu` it steps aside), and a pencil thumb on the pavement presses where to press and lifts where to let go. From the second go on the thumb is there before every kind of thing he has not yet got past. The thumb has the pavement for itself: no apology and no place name beside it.

- **The thumb comes back for what beat him twice.** When the same kind of thing has ended two walks running, each of them within 100 m, the pencil thumb is there once more in the next walk: at the first one of that kind, from where to press to where to let go, and wiped away when he is over it. Never a word, once a walk, and only for that one thing.
  - *Who.* A walk that went further than 100 m, or home, or ended at something else, starts the count again. So somebody whose walks are long never sees it: a thumb that touches at random (middle walk 24 m) begins 14 walks in 100 with it, the newcomer of `hard-check` 1 in 180, the ordinary and the practised player none. Without the 100 m it would be about 13 in 100 for the newcomer and the ordinary player too, and 6 for the practised one, because a bin ends two walks running often enough. And never on a phone that nobody touches.
  - *When it ends.* Getting past the one that the thumb was for starts the count again, and it does not come back until two more short walks have ended there. If he falls over it all the same, the thumb is back next time. A thing that only stepped aside for him has not been got past.
  - *Where, and for how long.* Not from a table: the way-finder that proves the streets is asked, from where he stands and with the hiccup he has in him, for the plainest touch with the kindest margin (0.2 s early or late, if there is such a way, else less). Plain is: over a thing, with the top of the hop over its middle; held in all the way under a lamp post; a hic in time for the bicycles to hear; before Preben, a small one let out in good time. Never a trick like walking under a cone that he has set off. If his own hic comes first, the thumb stands behind its landing. If he presses too early, the thumb is where his own is, and the arrow moves to where to let go from there. If he gets past by doing nothing (under the washing, mostly), there is no thumb, and being past it counts all the same.
  - *How soon.* The pencil thinks about it when he is 3 s away and nothing else stands in between, and again only when he lands, presses or takes off. What is being read on the pavement goes first, until the touch is a second away; at a door the measurement goes first.
  - It is help and not a rule. The count is in the save (`street.stuck`) apart from the one that the street goes by (`street.falls`: the next one stands alone, section 18, and the cushion, section 17), and the same seed and the same touches give the same street and the same walk with and without. Whoever does what it says gets past: every kind of thing, whenever his own hic is due (`tests/again.test.ts`).

| Second | Metres | What happens | What the player learns |
|---|---|---|---|
| 0 | −8 | He is at his own gate. Key out. The house is lit. He tiptoes. | He wants to go in there |
| 2.2 | −6 | Not touched: *hic*. Over the roof. First laugh. (Touched: he puffs up, creeps, and then the same.) | The hiccup is the problem |
| 3.4 | 0 | Lands. "Too far" starts to count. The slip of paper: "You went over me. I was the one with the light on." | Further is the score. The house talks. |
| 5 | 4 | An x appears on the pavement ahead, footsteps climb | Something will happen there |
| 6 | 7.8 | He hics on the x, over the gift kerb, alone | He does it himself, at the x |
| 9 | 16.8 | A bin, taller than that hop. The x (17.3 m) is under the far end of it: his own hic will come too late. Any touch makes his cheeks fill and an o slide forward. | Touch holds it, letting go throws him, o is where he lands |
| 13 | 29 | A lamp stands there. It bends down. Holding ducks. Letting go after it: the biggest hic so far, over nothing, for fun. | Holding is also ducking, and it has to come out |
| 16 | 38 | A bin, then a kerb at 47 | Repeat it properly |
| 17 to 20 | 44 to 51 | Behind the roofs, the house overtakes him on one shoe | It is looking for him |
| 20 | 52 | The gate. The key. The number beside the lock counts down. | Hold as long as you dare |
| 23 to 25 | 60 to 64.5 | "64 cm from the door." The real key was on his nose. | He nearly had it |
| 27 | 73 | Nearly our street. Gift kerb. | Home was not here either |
| 28 | 78 | Six bicycles. They fall over at his hic. | Things hear him |
| 29 to 36 | 83 to 106 | One eye shut: bin 88, lamp 94, bin 102.3, each with a false twin. It fades while you hold. | Holding is also looking |
| 38 | 112.5 | Preben. Land normally after the last bin, do nothing, and the x (about 113 m) is under him. | Now do not let go |
| 40 to 51 | 121 to 160 | Been here, been here, been here. Third time, one is wet. | Look, don't only remember |
| 51 to 56 | 162 to 174.5 | Third house. By now there may be a sandwich. | Being brave pays |
| 58 | 184 | Gift kerb. The hat's family. | Even the hat has somewhere to go |
| just over 60 | about 195 | The first cone opens its eyes | He is contagious |

From 170 m the street is random. The next go starts at 0 m and in half a second.

## 10. Difficulty

    speed = 3.0 + 1.7 × (1 − e^(−distance / 350))   m/s

| Distance (m) | Walking time (s) | Speed | His own hic every | Slack in gaps, before `part` | Street seen ahead | New |
|---|---|---|---|---|---|---|
| 0 | 0 | 3.0 | 2.6 s | 2.15 | 5.0 m, 1.7 s | hop, hold, duck |
| 60 | 19 | 3.3 | 2.5 s | 1.41 | 5.1 m, 1.6 s | don't hic, small hic, `oneEye`, `dejaVu` |
| 170 | 51 | 3.7 | 2.4 s | 1.19 | 5.3 m, 1.5 s | pits, `catching`, loaded pair |
| 280 | 80 | 3.9 | 2.3 s | 1.11 | 5.5 m, 1.4 s | wide pits, `words` |
| 390 | 107 | 4.1 | 2.1 s | 1.07 | 5.7 m, 1.4 s | length, oncoming, `lean`, second loaded pair |
| 500 | 133 | 4.3 | 2.0 s | 1.04 | 5.8 m, 1.4 s | night 2: two tricks together |
| 1000 | 245 | 4.6 | 2.0 s | 1.00 | 5.8 m, 1.3 s | nothing. He is just tired. |

The screen shows 5.8 m of street at the start and 6.8 m from 500 m. Hik stands 14 % in from the left. The camera moves back slowly, so he starts large. At his house the street widens gently to 8.0 m from the gate on, so that the house can be seen whole. While he flies he gets ahead to 48 % of the screen, never over 55 %, and is back at 14 % 1.5 s after the landing. The street is as narrow as before after 2.5 s.

Obstacles do not need finer timing as it gets faster (windows get wider with speed). It gets harder because there is less time to think, less gap to recover in, and one hic starts to decide the next.

His own hic: `max(2.0, 2.6 − 0.6 × distance / 500)` seconds.

**Checked by calculation**, on the rules in `src/core` with the speed above, the first bin at 16.8 m and the lamp from 4.2 m:

- **Single things:** all can be beaten at the slowest speed they are met at, slope included, and it only gets wider from there. The best hold gives 0.18 s or more (`ducks` uphill, then `crossout` with 0.21), the shortest hold given at least 0.16 s.
- **Loaded pairs:** 0.36 s and 0.18 s to let go.
- **Gift:** with the middle of his feet as origin, his own hop is 0.50 m up at the front of the kerb and 0.67 m or more over the back. The kerb is 0.20 m.
- **Been here:** 37 to 39 m on the first night, and it fits in 200 of 200 streets.

**Whole streets and players** belong to `node tools/story-check.mjs`. Its output is the answer, and is not copied here, because copies go stale. It has to show:

- no PROBLEM line, and no perfect player falling;
- 0.45 s or more to decide about everything, and 5 s or less from a restart to the first thing that counts;
- the middle run of a clumsy player between 30 and 120 s;
- about one in ten clumsy later runs ending within 10 s. (It was one in thirteen when the street began 2.5 s later.)

**The proof** is `npm run test:long`: in 200 streets to 1500 m the way that the generator found is walked, touch by touch, on the real game, and in eight of them every single release is also 0.04 s early and late.

The false twin and the wet swap change what you know and not what you hit, so no simulated player can tell us whether they are fair. People have to.

## 11. All text

Hik writes the excuses. The house writes the notes. The artist writes everything else. Nobody uses exclamation marks except the jogger.

These tables are English and Danish. Persian stands beside them in `src/content/strings.ts` and `wishes.ts`; it has jokes of its own and is explained in `docs/PERSIAN.md`.

**Screens**

| Key | English | Danish |
|---|---|---|
| `title` | Hik | Hik |
| `score` | {n} m too far | {n} m for langt |
| `best` | Best: {n} m too far | Rekord: {n} m for langt |
| `newBest` | Further than ever | Længere væk end nogensinde |
| `closest` | Closest: {n} cm | Tættest på: {n} cm |
| `newClosest` | Closer than ever | Tættere på end nogensinde |
| `homeWas` | Home was due again in {n} m | Huset kom forbi igen om {n} m |
| `noPavement` | {n} lids, no pavement | {n} låg uden at røre fortovet |
| `bestChain` | Lids in a row: {n} | Låg i træk: {n} |
| `missedCount` | Missed home {n} times | Næsten hjemme {n} gange |
| `missedCountOne` | Missed home once | Næsten hjemme én gang |
| `night` | Night {n} | Nat {n} |
| `recordLine` | You got this far | Så langt nåede du |
| `lastLine` | You sat here | Her sad du sidst |
| `sittingLine` | Best this sitting | Omgangens rekord |
| `lastShort` | {n} m short of last time | {n} m kortere end sidst |
| `lastPast` | {n} m past last time | {n} m længere end sidst |
| `lastSame` | Same spot as last time | Samme sted som sidst |
| `sittingShort` | {n} m short of this sitting's best | {n} m fra omgangens rekord |
| `sittingPast` | {n} m past this sitting's best | {n} m forbi omgangens rekord |
| `sittingSame` | Level with this sitting's best | Lige på omgangens rekord |
| `again` | Again | Igen |
| `pause` | Pause | Pause |
| `resume` | Carry on | Videre |
| `settings` | Settings | Indstillinger |
| `sound` | Sound | Lyd |
| `music` | Music | Musik |
| `vibration` | Vibration | Vibration |
| `calm` | Calm motion | Rolige bevægelser |
| `language` | Language | Sprog |
| `on` / `off` | On / Off | Til / Fra |
| `privacy` | Privacy | Privatliv |
| `privacyText` | Hik doesn't know who you are. Your records stay on this phone, unless you send one, or walk tonight's street: that gets your touches, a made-up name and a made-up number. | Hik ved ikke, hvem du er. Dine rekorder bliver på telefonen, medmindre du sender en eller går nattens vej: Den får dine tryk på skærmen, et opdigtet navn og et opdigtet nummer. |
| `back` | Back | Tilbage |
| `fridge` | The fridge | Køleskabet |
| `fridgeCount` | {n} of 46 | {n} af 46 |
| `fridgeEmpty` | Nothing yet. Go for a walk. | Ikke noget endnu. Gå en tur. |
| `lost` | LOST | SAVNET |
| `send` | Send it | Send den |
| `otherWords` | Another one | En anden |
| `whoseName` | Whose name? | Hvem er væk? |
| `makePoster` (screen reader only) | Make a LOST poster | Lav et opslag: SAVNET |
| `showOff` | Show off | Pral lidt |
| `bestWord` | Best | Rekord |
| `recordPicture` (screen reader only) | Your record, to send | Din rekord, lige til at sende |
| `savedBoth` | The picture is saved. The words are copied. | Billedet er gemt. Teksten er kopieret. |
| `savedOnly` | The picture is saved. | Billedet er gemt. |
| `flagBack` | Fine. | Nå. |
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
| `duckSays` | Quack. | Rap. |
| `doormat` | WELCOME | VELKOMMEN |

**Tonight** (key `tonight.<id>`)

| Key | English | Danish |
|---|---|---|
| `tonight.bins` | Somebody put the bins out early. | Nogen har sat skraldet ud for tidligt. |
| `tonight.dark` | Power cut. The lamp posts are sorry. | Strømmen er gået. Lygtepælene beklager. |
| `tonight.family` | Preben has family staying. | Preben har familien på besøg. |
| `tonight.ducks` | The ducks are moving house. | Ænderne flytter. |
| `tonight.birthday` | It's the hat's birthday. | Hatten har fødselsdag. |
| `tonight.hush` | They've only just gone to sleep. | De er lige faldet i søvn. |
| `tonight.bed` | The artist has gone to bed. | Tegneren er gået i seng. |
| `tonight.glasses` | He has found some glasses. Not his. | Han har fundet et par briller. De er ikke hans. |
| `tonight.tidy` | Somebody has tidied up. | Nogen har ryddet op. |
| `tonight.hurry` | The house is in a hurry. | Huset har travlt. |
| `tonight.morning` | It's morning already. Sorry. | Det er allerede morgen. Beklager. |
| `tonight.laundry` | Washing day. Everything. | Storvask. Det hele. |
| `tonight.glasswater` | Everybody has put a glass of water out. | Alle har stillet et glas vand ud. |
| `tonight.digging` | They are digging. They don't know why. | De graver. De ved ikke hvorfor. |
| `tonight.other` | There is one more out tonight. | Der er én til ude i aften. |
| `tonight.snow` | It has snowed. He has noticed. | Det har sneet. Det har han opdaget. |
| `tonight.turned` | He turned round. Don't ask. | Han vendte om. Spørg ikke. |
| `tonight.moon` | The moon came down to have a look. | Månen er kommet ned for at kigge. |
| `tonight.swapped` | Tonight the house is walking home. | I aften går huset hjem. |
| `tonight.none` | No hiccups tonight. | Ingen hikke i aften. |
| `nextDoor` | Next door. | Inde ved siden af. |
| `woke` | You woke {n} of them. | Du vækkede {n} af dem. |
| `wokeNone` | Nobody woke up. | Ingen vågnede. |
| `horse` | It was a horse. | Det var en hest. |

**Pick-ups**

| Key | English | Danish |
|---|---|---|
| `water` | A glass of water. Thank you, whoever you are. | Et glas vand. Tak, hvem du end er. |
| `booSheet` | BOO | BØH |
| `cured` | They've gone. | Det gik over. |
| `curedEnd` | Oh. No. | Nå. Nej. |
| `sandwich` | The house has made you a sandwich. | Huset har smurt en madpakke. |
| `sandwichUsed` | Saved by liver pâté. | Reddet af leverpostej. |

**Further out** (version 1.4): what he says about the things of section 6, "Further out", once in a walk each

| Key | English | Danish |
|---|---|---|
| `skate.back` | I wanted to see where I had been. | Jeg ville lige se, hvor jeg kom fra. |
| `skate.strike` | Strike. Nobody was looking. | Strike. Der var ingen, der kiggede. |
| `pigeons.back` | My hat is back. It has opinions now. | Hatten er tilbage. Nu har den meninger. |
| `pigeons.gave` | They brought it back. It was not their size. | De kom selv tilbage med den. Den passede dem ikke. |
| `dog.small` | The dog was smaller than the bark. | Hunden var mindre end sit bjæf. |
| `dog.held` | I was not startled. I was holding my breath anyway. | Jeg blev ikke forskrækket. Jeg holdt bare vejret. |

**At the door**

| Key | English | Danish |
|---|---|---|
| `fromDoor` | {n} cm from the door | {n} cm fra døren |
| `fromDoorM` | {n} m from the door | {n} m fra døren |
| `fromBed` | {n} cm from the bed | {n} cm fra sengen |
| `fromBird` | {n} cm from the bird | {n} cm fra fuglen |
| `fromTree` | {n} cm from the wrong tree | {n} cm fra det forkerte træ |
| `slipped` | It slipped out. That doesn't count. | Det smuttede. Det tæller ikke. |

**Her list** (key `wish.<id>`), and home

| Key | English | Danish |
|---|---|---|
| `wish.lid` | Say hello to a bin. From above. | Hils på en skraldespand. Ovenfra. |
| `wish.closer` | Come a bit closer. 60 cm is fine. | Kom lidt tættere på. 60 cm er fint. |
| `wish.milk` | Milk. | Mælk. |
| `wish.hat` | Bring one of the cones. They never visit. | Tag en af keglerne med. De kommer aldrig på besøg. |
| `wish.loud` | One really big hiccup. So I know where you are. | Et ordentligt hik. Så ved jeg, hvor du er. |
| `wish.preben` | Let Preben sleep. Twice. | Lad Preben sove. To gange. |
| `wish.three` | Three lids in a row. No touching the pavement. | Tre låg i træk. Uden at røre fortovet. |
| `wish.sandwich` | 30 cm. I've made you a sandwich. | 30 cm. Jeg har smurt en mad. |
| `wish.lamp` | Frighten a lamp post. Only a little. | Giv en lygtepæl et chok. Bare et lille et. |
| `wish.dance` | Dance with the one who runs. Once round is enough. | Dans med hende, der løber. Én gang rundt er nok. |
| `wish.pate` | Liver pâté. It's on the high shelf. | Leverpostej. Den står højt. |
| `wish.near` | You needn't jump that high. 10 cm over is plenty. | Du behøver ikke hoppe så højt. 10 cm over er rigeligt. |
| `wish.postcard` | A picture of the hat's family. | Et billede af hattens familie. |
| `wish.wave` | Give the whole cone family the hiccups. | Giv hele keglefamilien hikke. |
| `wish.two` | 30 cm, twice running. I've made two. | 30 cm to gange i træk. Jeg har smurt to. |
| `wish.quiet` | Eight seconds without a hiccup. Just to hear it. | Otte sekunder uden hik. Bare for at høre det. |
| `wish.pencil` | A new red pencil. The artist keeps borrowing mine. | En ny rød blyant. Tegneren låner altid min. |
| `wish.hats3` | We'll be four for breakfast. All with hats. | Vi bliver fire til morgenmad. Alle med hat. |
| `wish.hammock` | See if there is room next to Preben. | Se, om der er plads ved siden af Preben. |
| `wish.nothing` | Walk across nothing. Just don't look down. | Gå hen over ingenting. Du må bare ikke kigge ned. |
| `wish.far` | Bread. From the good baker. She is quite far away. | Brød. Fra den gode bager. Det er et stykke vej. |
| `wish.bikes` | Ring all the bicycle bells. From far away. | Få alle cykelklokkerne til at ringe. På afstand. |
| `wish.alone` | 20 m without the thumb. You can walk by yourself. | 20 m uden tommelfingeren. Du kan godt selv. |
| `wish.five` | Five in a row. Show-off. | Fem i træk. Pralhals. |
| `wish.eleven` | 11 cm. I will hold the door. | 11 cm. Jeg holder døren. |
| `wish.light` | A bulb. For the light outside. | En pære. Til lampen udenfor. |
| `wish.justYou` | Nothing else. Just you. | Ikke andet. Bare dig. |
| `wish.neverMind` | Never mind. | Glem det bare. |
| `thereYouAre` | There you are. | Der er du jo. |
| `binOut` | Someone has to put the bin out. | Skraldet skal jo ud. |
| `home` | Made it home: {n} | Nået helt hjem: {n} |

**Notes from the house** (key `miss.<gag id>`)

| Gag | English | Danish |
|---|---|---|
| `overRoof` | You went over me. I was the one with the light on. | Du røg lige hen over mig. Det var mig med lys i. |
| `spoon` | That was a spoon. | Det var en ske. |
| `turnsRound` | I turned to help. Then I couldn't stop. | Jeg vendte mig for at hjælpe. Så kunne jeg ikke stoppe. |
| `doormat` | I would like the doormat back. | Jeg vil gerne have min dørmåtte tilbage. |
| `straightThrough` | You were home. For 0.8 seconds. | Du var hjemme. I 0,8 sekunder. |
| `withThePost` | You came with the post. And left with it. | Du kom med posten. Og gik med den igen. |
| `houseHasIt` | Now I've got them too. All the pictures are crooked. | Nu har jeg også fået hikke. Billederne hænger skævt. |
| `otherSide` | I said stay there. So did you. | Jeg sagde: Bliv, hvor du er. Det sagde du også. |
| `birdBox` | That was the bird box. They were asleep. | Det var fuglekassen. De sov. |
| `highDoor` | You rang twice. I was on my way. | Du ringede på to gange. Jeg var på vej. |
| `goodEvening` | We have met. I'm your house. | Vi har mødt hinanden før. Jeg er dit hus. |
| `lace` | Thank you for tying my shoe. To the lamp post. | Tak, fordi du bandt mit snørebånd. Til lygtepælen. |

**Phew** (section 18): what he says when he is on his feet again (key `phew.<gag>.<n>`)

| Key | English | Danish |
|---|---|---|
| `belly.1` | That was the plan. | Det var meningen. |
| `belly.2` | There was no door in it. | Der var ingen dør i den. |
| `belly.3` | I was only having a lie-down. | Jeg lå bare lige og kiggede. |
| `waltz.1` | Same time tomorrow? | Samme tid i morgen? |
| `waltz.2` | She led. | Hun førte. |
| `waltz.3` | I don't even run. | Jeg løber ellers aldrig. |
| `look.1` | Don't tell me. | Nej, sig det ikke. |
| `look.2` | It is quicker without a pavement. | Det går hurtigere uden fortov. |
| `look.3` | Was that a draught? | Trak det ikke lidt dernede? |
| `duckling.1` | They ducked. It runs in the family. | De dukkede sig. Det ligger til familien. |
| `duckling.2` | Counted them twice. Got two numbers. | Jeg talte dem to gange. Det gav to tal. |
| `duckling.3` | She didn't mean me. | Hun mente ikke mig. |
| `ear.1` | Bless you, said the lamp post. | Prosit, sagde lygtepælen. |
| `ear.2` | It is hard of hearing now. | Nu hører den dårligt på det øre. |
| `ear.3` | It asked. I answered. | Den spurgte. Jeg svarede. |

**Nearly**: what she has heard about it, on the fridge (key `nearly.<gag>`)

| Key | English | Danish |
|---|---|---|
| `belly` | I hear you go over things on your stomach now. Mind the buttons. | Jeg hører, du går over ting på maven nu. Pas på knapperne. |
| `waltz` | You have been dancing. The whole street has been round to tell me. | Du har danset. Hele vejen har været forbi for at fortælle det. |
| `look` | There was no pavement there. I didn't like to say. | Der var ikke noget fortov der. Jeg nænnede ikke at sige det. |
| `duckling` | The duck has been here. She would like a word. | Andemor har været her. Hun vil gerne tale med dig. |
| `ear` | The lamp post says you could just have waved. | Lygtepælen siger, at du bare kunne have vinket. |

**Twice** by the same thing: she has had a word with it (key `twice.<thing>`)

| Key | English | Danish |
|---|---|---|
| `bin` | The bin has moved up a bit. It says there are no hard feelings. | Skraldespanden har rykket sig lidt. Den bærer ikke nag. |
| `lamp` | I have asked the lamp post to stand by itself for a while. | Jeg har bedt lygtepælen om at stå lidt for sig selv. |
| `washing` | They have hung the washing where one can see it. | De har hængt vasketøjet, så man kan se det. |
| `bikes` | The bicycles have been told to expect you. | Cyklerne har fået besked om, at du kommer. |
| `hammock` | Preben has moved a little further down. He likes the quiet. | Preben er rykket lidt længere ned ad vejen. Han kan godt lide ro. |
| `undrawn` | I have written to the artist about the hole. He says he knows. | Jeg har skrevet til tegneren om hullet. Han siger, at han ved det. |
| `cone` | The cones have been asked not to stand in a crowd. | Keglerne er blevet bedt om ikke at stå i klynge. |
| `barrier` | They have put the sign up earlier. Somebody complained. | De har sat skiltet op tidligere. Der var en, der klagede. |
| `crossout` | The horse has been given a field of its own. | Hesten har fået sin egen mark. |
| `ducks` | The ducks go for their walk alone now. She insists. | Ænderne går tur for sig selv nu. Det vil hun have. |
| `jogger` | She has promised to shout sooner. | Hun har lovet at råbe lidt før. |
| `cat` | I have asked the cat to sleep somewhere quieter. | Jeg har bedt katten om at sove et roligere sted. |
| `sprinkler` | They have promised to water the lawn, not you. | De har lovet at vande græsset og ikke dig. |

**Excuses from Hik.** Each begins with `sorry`: "Sorry I'm late." / "Undskyld, det blev lidt sent." (key `fall.<cause>.<n>`)

| Cause | English | Danish |
|---|---|---|
| `kerb.1` | The kerb was higher than we agreed. | Kantstenen var højere, end vi havde aftalt. |
| `kerb.2` | There was a step. There wasn't one yesterday. | Der var et trin. Det var der ikke i går. |
| `bin.1` | I got talking to a bin. | Jeg faldt i snak med en skraldespand. |
| `bin.2` | The bin was there first. It always is. | Skraldespanden var der først. Det er den altid. |
| `lamp.1` | A lamp post wanted a word. | Der var en lygtepæl, der lige ville tale med mig. |
| `lamp.2` | The lamp post bowed. I should have bowed too. | Lygtepælen bukkede. Det skulle jeg også have gjort. |
| `washing.1` | I have found my trousers. | Jeg har fundet mine bukser. |
| `washing.2` | I am in somebody's sheets. Not like that. | Jeg ligger i fremmede lagner. Altså dem på tørresnoren. |
| `bikes.1` | I only touched one bicycle. | Jeg rørte kun ved den ene cykel. |
| `bikes.2` | The bicycles say I should have rung first. | Cyklerne siger, at jeg skulle have ringet først. |
| `hammock.1` | I woke Preben. He sends his love. | Jeg kom til at vække Preben. Jeg skulle hilse. |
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
| `cat.1` | I fell over a cat. It never even woke up. | Jeg faldt over en kat. Den vågnede ikke engang. |
| `cat.2` | It is not our cat. It would like dinner anyway. | Det er ikke vores kat. Den vil gerne have mad alligevel. |
| `sprinkler.1` | The lawn is plastic. They water it anyway. | Græsset er af plastik. De vander det alligevel. |
| `sprinkler.2` | I slipped. The pavement had just been watered. | Jeg gled. Fortovet var lige blevet vandet. |
| `oneEye` | There were two. I took the other one. | Der var to. Jeg tog den anden. |
| `dejaVu` | I have been here before. I fell better then. | Her har jeg været før. Dengang faldt jeg pænere. |
| `words` | I can read. I just didn't believe it. | Jeg kan godt læse. Jeg troede bare ikke på det. |
| `lean` | It was the street that leaned on me. | Det var vejen, der lænede sig op ad mig. |
| `slipped` | I tried to be polite. The hiccup didn't. | Jeg prøvede at være høflig. Det gjorde hikket ikke. |

Which excuse: if a trick was running, or the hic had slipped out by itself, use that line the first time it applies and then one time in three. Within 1.5 s of tripping over a kerb it was really the kerb: use its lines. Otherwise use the obstacle's.

## 12. Scope

**Version 1**
- The hiccup exactly as in section 2, with x and o. This gets the most time: the hum, the red, the squash and the release must feel good on an empty street before anything else is built.
- 12 obstacles, 5 tricks, 3 pick-ups, 5 places, the night 2 changes.
- The house's notes on a slip of paper from the very first visit, long before there is a fridge.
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

**Save file:** record metres, closest cm, times missed, most lids without the pavement, lids in all, goes since he knew the way, the evenings still to come and the last ten, the last 18 sights, seen excuses, seen notes, first run done, settings. Nothing else.

**For the store.** Never sell it as "drunk man walks home"; there are several of those. Sell the hiccup you can only postpone and the house that is out looking for him. Never use the words sober, cured or drunk in store text. The age rating form must declare alcohol references: the mug is always in the picture.

## 13. What changed in this pass

From `docs/reviews/game-1.md`. All of it is in the code.

- **The first minute:** somebody new is taught until he has been at the door at 60 m (section 9).
- **One more go:** 4.4 s to the first thing that counts, not 7.5 (section 6, Gaps).
- **The o** is broken open under things that hang (section 2).
- **Near misses** in centimetres (section 2), and the best at the door when it is narrowly missed (section 4).
- **Second night:** bins sit up, holes under the washing, the jogger makes him start (section 5). A bin under the washing was tried and cannot be beaten: there are 15 cm between its lid and the sheets. A hole can.
- **After a fall:** 0.5 s, touches are remembered, the finger may stay (section 8).
- **The record** is kept when the game is closed in the middle of a walk.
- **Staying fun, wave 1** (`docs/FUN.md`): lids, rows, the big one, hats, startled lamp posts, kerbs that never end a go, doors sooner, and places in another order every go. How it does is what `node tools/fun-check.mjs` prints.

## 14. No two evenings alike

Texts are in section 11, numbers in `src/core/tuning.ts`, the list of evenings in `src/content/tonight.ts`.

**Tonight.** From the fifth go after the first door on, every go is another evening. Its line is written the moment he lands, whole, and stands still for 3.2 s: the first thing that counts comes later than that. Two short sentences get a line each. That is all the explanation. Fourteen common ones come from a deck: all of them before one returns, and none within ten goes. One go in 20 is a rare one, from the 15th on. One in 100 is one of the two that come only once, from the 40th on, and at the latest 149 goes after the last one: first `swapped`, then `none`, and never where the app has just been opened. What an evening changes in the street are weights, a trick in every slot, the doors, the order of the places, water, bedsheets, and an extra hat.
- `tidy`: the world is drawn properly. Every hic spoils it for 1.2 s.
- `hush`: every hic of 1.6 m or more wakes one window, except in The hat's family and The margin. After the fall he is told how many.
- `none`: 25 m without a hiccup, an x or anything in the way. The key fits. Preben opens. 3.2 s later they are back.

**Sentences.** Once he knows the way, more than half of what comes on a free stretch is a phrase: several things with gaps of their own, a breath of 0.2 s after them, never one of the last two again. Those marked `late` come from 140 m on, because he has to begin holding in the air; `moth`, `rush` and `moving` from 245 m and `horses` from 350, because they are the hardest. The proof counts on that inside a phrase and nowhere else. The hardest one that the place has comes last before a door.

**The wave.** When a cone hops it hiccups too, and the next one less than 4 m further on catches it, once each. The family stands 0.61 s of walking apart, so the wave runs at his pace: one hic about a second before the first cone, and he strolls under all four.

**Room for two.** If he comes down over the front edge of Preben's hammock, feet 1.5 m up or more, from a hop of 1.8 m or more, he lies beside him for half a second and is thrown out again, 2.2 m above the hammock. It counts as a lid. It is not a hic. Preben sleeps on.

**Behind the wall** somebody is minding his own business: 24 sights, the first after 6 to 10 s, then one about every half minute, never one of the last 18, never near a door. Each answers his hiccup once.

**Hardly ever,** at most one in a go, from the sixth on, never before 60 m and never on `swapped` or `none`: `late`, `gust`, `lampWalk` (only after `lace`) one go in five each, `horse` and `friend` one in twenty, `hand` one in a hundred. `late` and `hand` get an empty stretch of street. On the horse he is carried 40 m, and everything steps aside. Through the drawn door he comes out behind the next real one, and the pencil rubs the number out afterwards.

## 15. Her list

Three things at a time that she would like, on one slip: on the fridge, and beside the score after a fall. Never during play, except that the red pencil crosses one out on the pavement when it comes true (1.6 s; at a door only after the measurement has been read). What each asks for and in which order: `docs/FUN.md` 3.1. Text and places: `src/content/wishes.ts`. Rules: `src/core/wishes.ts`.

- Only what is on the list when a go begins can come true in it, and only once he knows where she lives (`firstDone`).
- A bin means a bin: a barrier does not say hello. Hats, bin and carton count when he goes through the door with them; what he carries is hers if the key gets within 60 cm, also when it slips out. He has one hand free, so one thing at a time. If he falls it is gone, and stands there again next time.
- What she wants fetched is once on every street, in the clear, never inside a trick: `low` 2.1 m up, `high` 3.3 m. The postcard only in The hat's family, the pencil only in The margin, the bread after 350 m, the bulb behind the last thing before a door.
- "Eight seconds without": once in a go there are 6.3 s of empty street behind a glass of water.
- After eight goes with the same one: "Never mind." where it hung, and it goes to the back of the line.
- **How long it lasts.** The first six are replaced at once. After that she thinks of a new one at most every seventh go. But an empty list is no reason for another go: if nothing is left, one of six that take a while hangs there at once (`near`, `hats3`, `wave`, `far`, `five`, `quiet`), and when those are used up, a new one after three goes. `node tools/wish-check.mjs` plays it with somebody who reads the list and tries.
- 3, 6, 9, 12, 15, 18, 19 and 20 of them: each time one thing at the house is ready for him, for good.
- After 20: "Nothing else. Just you." The other four come back when he has been home.

## 16. Home

Once, for those who want it. Times in `HOME` (`tuning.ts`), rules in `src/core/home.ts`, pictures in `src/art/home.ts`.

| When | |
|---|---|
| "Just you" is on the list when the go begins | Every third go is an ordinary evening: no `tonight`, nothing rare. (Not all of them, or the street would go dull for whoever needs a while.) The door looks like any other, and she just stands there. Every door is a chance |
| The key is at 100 cm and he is holding, for 0.75 s or less | This hold cannot slip. Nothing says so. The pause button is gone |
| 10 cm | 0.72 m/s becomes 0.12, and his steps get smaller |
| 0 | Click (`lock`). He stands there for as long as the finger is down |
| The finger goes up | He goes in, 4.4 s. From this moment it is in the save |
| Dark, 17 s | A touch counts from 10 s on. Then, from inside: *hic*. As long as you like |
| Touch | Bin bag, 5.4 s, then his own hic, without a measurement. Both shoes, and she hops on a sock, for ever |

- Letting go before 0 is an ordinary miss. So is a touch more than three quarters of a second early.
- **From then on** a hold that is within 7 cm when it would slip (touched 0.05 s or less before it is due) lets him in, at any door; whatever she was pretending to be, she is herself at once. That go is over; a touch begins another. `swapped` is the only evening without it.
- **Leaving the app:** no page comes up. On the way in, the street waits, he does the rest by himself when somebody is back, and stands at the lock until a finger goes down and up again. A finger that the system takes away has not let go.
- Screen reader: "Sorry I'm late. There you are.", "0 m too far", and the line about the bin.

## 17. The street remembers

One drawing each and not a word. Counted in the save (`memory.ts`), looked up when a go begins: Preben woken 5 times, 25 lids, 10 lamp posts startled, gag `lace` seen, three hats at once, 25 km in all, having been home. And three falls running over the same kind of thing: for the next go it wears a cushion.

## 18. Nearly is funny

**A clear mistake ends the walk. A near mistake is a gag, and he walks on.** It costs him his dignity and nothing else. No second input, no explanation. Rules: `src/core/nearly.ts`, numbers: `NEARLY` in `tuning.ts`.

| Gag | When | What happens | Else |
|---|---|---|---|
| `belly` | He meets a `barrier` or `crossout` in the air, feet no more than 0.6 m under the top (`bin`: 0.45 m) | He lies across it on his stomach, tips over, stands on his head, looks at us, rolls, and his hat was there first. 1.3 s. The red pencil writes how much was missing: "-34 cm" | From lower down, or on his feet, he walks into it |
| `waltz` | He meets the `jogger` in the air, feet 0.45 m up or more | She catches him, goes round with him and puts him down behind her. 1.35 s | On his feet he walks into her |
| `look` | He walks into, or comes down in, a hole | He walks on over nothing at 0.45 of his speed, for 0.4 s, with silent feet. Any hic in that time takes him away. So does the other side, if it is near enough | He looks down, he looks at us, and after 0.8 s he goes. The pencil and his excuse wait for that |
| `duckling` | He comes down on the last 1.1 m of the `ducks` | The last two duck, he keeps his feet up, lands behind them, and their mother says what she thinks. 0.85 s | On their mother, or on his feet: the ducks have right of way |
| `ear` | He hics under a `lamp` with less than 0.45 m of himself still under it | It has never been so frightened. It is upright and not solid until he has gone | In the middle of it he hits his head |

- **While it lasts** nothing else can happen to him. A hic that was waiting for his feet is knocked out of him; a finger that is down stays down, and a touch counts as in the air. Whoever else is out running waits her turn on the spot. The street waits a little, so that whoever did it stays in the picture (`CAMERA.waits`).
- **What he carries** comes over too, and the sandwich is not used up. His hats fly off in the waltz and land in another order. Preben sits up to watch it.
- **Patience.** The help is 1.4 times as much at his own gate, 0.9 of it at 280 m, and 0.3 of it from 550 m on. In his own street they know him. Further out it is still hard.
- **Never the same twice running:** three or four drawings of each. He has something to say about the first of each kind and about one in three after that. The first of each kind goes on the fridge, in her words. `dance` and `nothing` on her list ask for one.
- **Nobody good needs one.** The generator knows nothing about them, and `npm run test:long` fails if its way through, or the perfect player, ever meets one.

**Smaller kindnesses, because they were measured**
- BIN is a bin, also from above: a written one throws him like a drawn one. Before, it ended a walk four times as often as a drawn one.
- In a row the lid counts from 0.45 m under it, because there is no way out of a row.
- A lamp post sees that his knees are bending, and counts him as down from the touch.
- The ducks bring all the children from 4.4 m/s on (about 600 m), not from 4.0 or 4.3.
- While there are two children the row is 1.2 m long, not 1.4. That is how long it is drawn; the last 20 cm were a duckling that nobody could see.

**Being warned.** `barrier` and `crossout` are announced 0.5 s before they can be seen, on a larger sign that says how high; the `ducks` 0.4 s, on one that says how long; the `jogger` 0.55 s, and that is when she says good morning.

**Kinder.** The first `barrier`, `crossout`, hole, row of ducks and jogger that a save ever meets stand alone: 0.9 s of street more before and after, outside every sentence and trick, and announced 0.3 s sooner. So does the next one of whatever has stopped him twice running. The house has had a word with it, and says so on the fridge until he has got past (`twice.<thing>`). Nobody calls it anything. If both of those walks were short, the pencil thumb comes back for it as well (section 9).

**Is it hard in the right way?** `node tools/hard-check.mjs`, four minutes on two free processors: 1440, 720 and 108 walks of three players with human thumbs. Falls for every 100 of a thing met, how far they get, how often a gag took them past something. Until 1.2.3 it took a third of the walks, which are the first 40 goes of each save and the kindest; with so few the middle walk of the ordinary player moves by 40 m from one roll of the dice to the next. Version 1.2.3 failed three limits with a third of the walks and keeps every one with all of them (the ducks stop 8.4 newcomers in 100, not 12.2). It runs on every push, with `fun-check` (`.github/workflows/ci.yml`).

| | newcomer | ordinary |
|---|---|---|
| Falls per 100 met, any thing | 12 or less | 6 or less |
| Middle walk | 130 to 190 m | 240 to 480 m (420 until 1.5) |
| 95th percentile | | at most 80 % over version 1.0 (729 m) |

Also moved: the clumsy player of the long tests, from 110 s on any evening to 200, and from 300 m to 450.

**Version 1.3: the jogger is somebody again.** Her waltz had made her the mildest thing on the street: 1.0 falls for every 100 of her for the ordinary player, where a bin has 2.5. Now she only catches him from 0.45 m up, and it is 2.1 (for a newcomer 3.4, where it was 2.6); between 2 and 4 is where she belongs. Nothing else was made harder, and for somebody new nothing but her.

**Open, for version 1.4.** Somebody good does not fall: the practised player's middle walk is 338 s and 1390 m, and one in eleven is still walking after a quarter of an hour, where 30 to 120 s were asked for. The check used to take him off the street after 240 s, so nobody saw it. It prints it now, under a heading of its own, and it fails nothing yet. Walking faster and standing things closer together do not shorten it, because the windows widen with the speed; it needs rules of its own. And the limit on the ordinary player's 95th walk (1312 m) lies inside what chance does to that number, about 80 m either way with 720 walks: a change that has nothing to do with it can trip it.

The brief said 170 and 330 m and a third. The product owner moved them: they could only be kept by making the street harder elsewhere, and nobody had asked for that.

## 19. Showing off

After every fall with a number there is a button, **Show off**. It opens a picture of the best ever, and one button sends it with the system's own share sheet. It is on the record line of the fridge too. The LOST poster is about an evening; this is about the number.

- **The words** (`src/content/record.ts`). The number and the caption are the set-up and always the same: "397 metres past his own front door". The line under it is the joke ("The door was open. It is still open."), so it never says the number again and never cheers. 40 and more in each language, by distance: up to 49 m, 149, 299, 599, 999, beyond, and a few for exactly 1, 7, 100 and 1000. He is Hik, who is in the picture. A comparison has the real length in `tests/record.test.ts`. Then the dare: "Miss it by more."
- **With it goes** one line and a link with `?beat=397`. Where a browser has no share sheet for pictures the picture is saved and the words are copied, and it says so.
- **Whoever opens the link** finds a flag at 397 m. The metres point at it. It is passed when the score would be higher, so one whole metre later; that is heard and felt like a record, once, and then it is gone from the save (`beat`). A new link takes the place of an old one. Only 1 to 99999, written as a plain whole number, counts. The street is the same with and without it.
- A walk that nobody touched has no button.

