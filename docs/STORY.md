# Hik: story and rules

Units: 1 m is Hik's body without the hat. Seconds and metres throughout. "Hic" is one hiccup. Every number is a starting value; `node tools/story-check.mjs` checks them (results in section 10).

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
| does nothing | Hics by himself every 2.6 s (2.0 s from 500 m), counted from his last landing. A small hop, 0.8 m. |
| touches | Holds it in. Cheeks fill, he goes red, knees bend: hit height drops from 0.85 to 0.60 m within 0.08 s. He keeps walking at full speed. |
| lets go | It comes out at once. Longer hold, higher hic. |
| holds past 0.90 s | No higher. He shakes, hums, and the hat lifts. This is the warning. |
| holds past 1.35 s | It slips out by itself: 1.4 m, spinning, and two small aftershocks follow, each 1.0 s after a landing. Holding again swallows an aftershock. |
| touches in the air | Already holding the next one. It grows as normal but cannot slip out until he lands. |
| lets go in the air | He cannot hiccup in the air. It comes out when his feet touch. |

| Hold (s) | Height (m) | In the air (s) | Distance at 3.2 / 5.6 m/s |
|---|---|---|---|
| tap, up to 0.10 | 0.80 | 0.52 | 1.7 / 2.9 |
| 0.30 | 1.25 | 0.65 | 2.1 / 3.6 |
| 0.50 | 1.70 | 0.75 | 2.4 / 4.2 |
| 0.70 | 2.15 | 0.85 | 2.7 / 4.7 |
| 0.90 | 2.60 | 0.93 | 3.0 / 5.2 |

Height is a straight line from 0.10 s to 0.90 s. Gravity 24 m/s². Up-speed at release is `sqrt(2 × 24 × height)`. Walking speed is never changed by holding or hopping.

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
- Sizes in section 6 are hit sizes. Drawings may stick out 10 % and never less than the hit size.
- For pits only the middle of his feet counts.
- Jump and landing are at the frame of the touch. No input is ever ignored, except in the 0.35 s after a fall.

## 3. How the world is drunk

Five tricks. One at a time on the first night, at most two together after 500 m (allowed pairs: 1+5, 2+3, 2+4, 2+5). Each lasts 30 to 45 m, and starts only on a clear stretch.

| # | Trick and first use | Rule | How you can tell | Calm motion version |
|---|---|---|---|---|
| 1 | **One eye shut** `oneEye`, 85 m | Every obstacle is drawn twice, 1.6 m apart. One is not there. Holding makes Hik shut one eye, as people do, and the false one fades in 0.12 s for as long as you hold. Looking costs you a hiccup. | The real one has a shadow and touches the ground. The false one has neither, always. | Same pairs, same distance. They stand still instead of drifting 0.1 m. |
| 2 | **Been here** `dejaVu`, 125 m | A group of three obstacles comes three times with identical gaps and background, down to the same cat in the same window. The third time, one of the three has been swapped. | The swapped one is still wet: thick ink and drips, visible as soon as it is on screen. The cat has turned its head. | No change needed. Drips are drawn, not moving. |
| 3 | **It's catching** `catching`, 170 m | Cones catch his hiccups. A cone less than 4 m ahead when he hics does one of its own 0.6 s later, 1.9 m high, in the air for 0.80 s. Hic late and you are over it before it goes. Hic early and you stroll underneath. In between, you meet. | A cone that has caught it opens its eyes, puffs up for the full 0.6 s and shows its own x. | Same timing. The puff is one changed drawing, no shaking. |
| 4 | **Couldn't be bothered** `words`, 280 m | The artist stops drawing things and writes what they are. BIN is a bin. LAMP hangs where a lamp hangs. It hits just as hard. | The word is stretched to fill exactly the hit size, inside a dashed box. | Same. Nothing moves. |
| 5 | **Ask the mug** `lean`, 390 m | The street slopes gently up and down, and he walks up to 12 % slower or faster with it: `speed × (1 + 0.12 × sin(x / 9))`, x in metres. | The beer in the mug is always level, so its tilt against the glass shows the slope. x and o already include it. | The view does not tilt. The pavement is drawn as low hills, with small arrow strokes on the downhill parts. Same speeds. |

The opposite trick is a pick-up, `boo` (section 7): for four seconds he has no hiccups and the world is drawn properly. Straight lines, correct colours, no music. It is unsettling.

Everything else that wobbles is only looks and must never move a hit box or change its apparent place by more than 0.05 m.

## 4. Missing home

The house visit is a small game of nerve, not a cut scene. The player holds; the house does the joke.

**The house:** 3.2 m wide, 3.6 m tall, number 7, door in the side facing Hik, porch light on, standing on one large blue lace-up shoe. It hops, turns, bends and looks worried with its two upstairs windows.

**How a visit runs** (about 5 s, of which the gag is 2.6 s)

| When | What happens |
|---|---|
| Gate, 8 m before the door | Clear pavement. The key comes out. The x settles on the doormat and stays there whatever the player does. |
| T0: key is 100 cm from the lock | His own hic is due exactly now. If the player is not holding, it happens. |
| T0 onwards, holding | He creeps. Key to lock shrinks 72 cm per second. The number is written beside the key. The 1.35 s limit still counts from the touch, and water does not help: nerves. |
| Let go | That is the measurement: "11 cm from the door". |
| Slips out | No measurement. |
| The hic | Normally over the house: 5.0 m high, 1.2 s, gravity 27.8 for this one flight. Gags 4, 5, 7 and 8 send him under, through, past or round instead, in the same 1.2 s. The turn and tag play meanwhile. He comes out 4.5 m beyond the door, walking, and control is back at once. |

- Letting go early, before T0, also counts, in metres ("3 m from the door").
- **30 cm or closer:** the house has packed him a sandwich and drops it out of the window as he goes over (section 7). To get there, touch no more than 0.38 s before T0 and let go in the last moment.
- Best possible is 3 cm. Touch exactly on time, let go exactly before it slips. Never 0. Nobody gets in.

**The twelve gags.** Same control, same timing, different disaster. Unseen ones come first, in this order; after that, shuffled without repeats. "Turn" is at the hic, "tag" is during the flight and the first metres after.

| # | id | On the way in | Turn | Tag |
|---|---|---|---|---|
| 1 | `overRoof` | Key out, tongue out, concentrating | Straight up and over | The house looks up, then behind it, then up again |
| 2 | `spoon` | Holds the key up proudly. It is a spoon. | He stirs the lock | The house checks its own keyhole. The real key was on his nose. |
| 3 | `turnsRound` | The house turns to give him the door | The door is now on the far side; he hics against bare wall | It keeps turning to find him, one full lap |
| 4 | `doormat` | He wipes his feet, one shoe, one sock, very thoroughly | The doormat shoots off under the house with him on it (he goes under, not over) | He surfs out of the back, steps off, wipes his feet again |
| 5 | `straightThrough` | The door opens by itself. Warm light. | He flies in at the front | Lights go on window by window as he passes through, then out at the back. Both doors close politely. |
| 6 | `withThePost` | He gives up on the key and tries the letter box | He is posted, flat | Out of the chimney, still flat, with two letters. Pops back to round. |
| 7 | `houseHasIt` | The house is holding its breath. Red gutters. | *House* hics, right over him | He walks on underneath, looking for a door. The house lands behind him. |
| 8 | `otherSide` | No house. Just a tree with a porch light behind it. | He looks round the left as it looks round the right | Two heads round the same tree, twice, always the wrong side |
| 9 | `birdBox` | A house far away in the distance. He gets there. It is a bird box. | His nose is in the hole | The real house tiptoes past behind him, not to disturb |
| 10 | `highDoor` | The artist has put the door on the second floor | For one frame at the top he is exactly level with it | He rings the bell on the way down. Ding. Then, further down, dong. |
| 11 | `goodEvening` | He does not know it. He lifts his hat to it. | Hics in the middle of the bow | The house lifts its chimney back |
| 12 | `lace` | Its lace is undone. He kneels to help. | Hic, with the bow half tied | It is tied to a lamp post. The house hops off, and so does the lamp post. |

In 5 the measurement is "to the bed", in 9 "to the bird". Everything else says "from the door".

**Build it as a kit, not twelve films.** One house with poses (hop, turn, bend, squash, door open, lights, chimney lift), Hik's existing poses, and one prop slot. Each gag is a row of timed poses in `src/content/`. Calm motion: same poses, cut between them, no shake or zoom.

## 5. Places

A night is 500 m. Each place ends at the house. Then it is the same street again, later.

| # | Place | Metres | Mood and light | Colours in words | Only here |
|---|---|---|---|---|---|
| 1 | **Our street** | 0 to 60 | Late evening, everyone nice, windows lit | Butter-yellow sky, tomato roofs, hedge green, long lilac shadows | Every neighbour's window has someone closing the curtain as he waves |
| 2 | **Nearly our street** | 60 to 170 | The same street, printed wrong. Quiet. | The same drawings with swapped colours: mint sky, pink grass, blue brick. Colour sits 0.1 m beside its outline. | House numbers 7, 7, 7, 7. The wrong houses look away. |
| 3 | **The hat's family** | 170 to 280 | Roadworks at night. Blinking lamps, a family party. | Deep blue-violet, orange, one white stripe through everything | Cones have faces. The hat turns to look at each one. The big one in the background is the grandmother. |
| 4 | **The margin** | 280 to 390 | He has walked off the picture. Paper silence, pencil footsteps. | Off-white squared paper, blue ballpoint, one red line down the side. Hik is the only thing in colour. | The artist's notes, a shopping list, a coffee ring for a moon, arrows pointing at Hik with "?" |
| 5 | **Tomorrow** | 390 to 500 | Sunrise. Everybody else has slept. | Washed-out peach, pale milk blue, thin long shadows pointing at him | People going to work, bread smell drawn as a line he follows with his nose. The sun is the only one looking straight at him. |

**The next nights.** Same order, one thing worse in each. Only the bins change a hit size.

| Place | From night 2 (500 m) | From night 3 (1000 m) |
|---|---|---|
| Our street | Bins lie down in nightcaps. Curtains already closed. | The curtains are holding themselves shut |
| Nearly our street | All the wrong houses wear one shoe | The street is mirrored, except the numbers |
| The hat's family | The cones wear small pink Hiks as hats | The hat has a small Hik on top as well |
| The margin | The artist has started correcting himself: words crossed out and written again, still wrong | Notes are about you: the actual number of times you have missed home |
| Tomorrow | It is called The day after tomorrow. The jogger is on the way back. | The day after that. The ducklings are bigger. |

Place names are written on the pavement as he walks over them. They never stop play.

## 6. Obstacles

Twelve. "From" is the place it first appears (section 5). "Release window" is the time you have to let go with a good hold, at the slowest speed you can meet it: the hardest case. The holds are for that speed too; faster, less is enough.

| id | What | Size w × h (m) | What it does | How to beat it | From | Window | The joke |
|---|---|---|---|---|---|---|---|
| `kerb` | A kerb | 0.3 × 0.2 | Nothing | Any hic, often his own | 1 | 0.64 s | He looks at it with respect. |
| `bin` | Wheelie bin, put out a day early | 0.7 × 1.0 | Lid nods as he passes over | Hold 0.6 s or more | 1 | 0.35 s | It is the most reliable person on the street. |
| `lamp` | Street lamp | 0.6 wide, underside 0.7, up out of reach | Stands straight, then bends down from 5 m away to see if he is all right. Fully down at 3 m. | Hold to duck, at least 0.42 s | 1 | 0.93 s spare | It is concerned. It shines in his face. |
| `washing` | Washing line, always with a `kerb` under it, 0.75 m in | 1.8 wide, underside 2.0 | Sheets swing, underside does not move | Small hic only: tap to 0.25 s | 2 | 0.33 s | The pants are his. He does not say so. |
| `bikes` | Six parked bicycles | 3.0 × 1.0 | Too long to clear. Any hic less than 5 m away tips the first one, then the rest, 0.08 s apart, each flat 0.15 s after it starts. Flat ones he walks over. | Hic within the last 5 m, but at least 0.2 s before. Do not arrive quietly. | 2 | 1.2 s (0.6 s at top speed) | Every bell rings as he walks across. |
| `hammock` | Preben, asleep between two trees | 2.4 wide, underside 1.05 | Clear if Hik walks. Not if he hics. | If the x is under Preben, hold until you are out | 2 | 0.54 s spare | Preben is never angry. |
| `undrawn` | Pavement the artist has not drawn yet: bare squared paper | 1.2 wide, 2.4 from place 4 | He falls out of the drawing | Hic across. Wide one: hold 0.45 s or more | 3 | 0.64 / 0.36 s | A pencil note: "remember pavement". |
| `cone` | Traffic cone, a relative of the hat | 0.5 × 0.7 | Catches hiccups (trick 3) | Late: hold 0.3 s or more, over it. Early: under it. | 3 | 0.55 s | It and the hat greet each other. |
| `barrier` | Roadworks barrier with a lamp | 0.3 × 1.6 | Lamp blinks once a second | Hold 0.65 s or more | 3 | 0.38 s | Sign shows a man digging. Behind it, no digging. |
| `crossout` | A mistake the artist scribbled out | 0.9 × 1.5 | Scribble redraws itself in place | Hold 0.75 s or more | 4 | 0.27 s | You can just see it was a horse. |
| `ducks` | A duck and four ducklings, in a row | 2.0 × 0.35 | They stop and look at him. They are never hurt: if he fails, he sits down and they walk round him. | Hold 0.65 s or more, for length not height | 5 | 0.27 s | The last one has a small cone on. |
| `jogger` | Someone out running | 0.5 × 1.25 | Comes towards him at 1.0 m/s | Hold 0.5 s or more | 5 | 0.48 s | Says "Morning!" whatever happens. |

After 500 m the bins have gone to bed: `bin` lies down, 1.1 × 0.7, hold 0.45 s or more.

`lamp`, `hammock` and `washing` hang from above and cannot be jumped.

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
- **Loaded pairs** break the rule on purpose: the hic you held under the first clears the second. `lamp` then `barrier` 0.76 s later (from 170 m), `hammock` then `ducks` 0.25 s later (from 390 m).
- **Gift:** after every house the first obstacle is a `kerb` 0.10 s past his own first hic. Leave him alone and he clears it.
- Never the same obstacle twice running, except `cone`.
- The last 10 m before a door are clear.
- With `dejaVu`, the gaps fit the harder of the swapped pair.

## 7. Pick-ups, score, and the fridge

Three, and all of them are well-meaning. Take one by touching it, 0.6 m reach from his middle. No coins, nothing to hoover up.

| id | What | Where | Effect |
|---|---|---|---|
| `water` | A glass of water on a window sill, 2.1 m up | One in each place from 60 m on. Reached by a hold of 0.3 s or more, always on a clear stretch. | 8 s: his own hiccups stop and he can hold for 2.0 s instead of 1.35. The x turns sleepy. |
| `boo` | A bedsheet on a washing line that says boo | Every 200 to 300 m from 170 m, at walking height, on a clear stretch | **Cured** for 4 s. No hiccups, no control, no danger: he walks upright, things step out of his way, the drawing is suddenly correct. Then one hic, and everything is back. Things keep stepping aside until 1.0 s after he lands. |
| `sandwich` | Rye bread and liver pâté, from the house | Only by getting within 30 cm of the door | Rides in his free hand. The next fall is forgiven: the sandwich takes it, he pops up 1.0 m and is safe for 1.0 s. Over `undrawn`, the artist quickly draws a plank. He carries one at most. |

**Score.** One number: metres walked since he first missed his door. It is written on the pavement as "212 m too far". A second record is kept: closest to the door, in centimetres. One is for nerve, one is for stamina.

**The fridge.** The only thing kept between runs, and it is not a currency.
- Every way of falling gives an **excuse**, a note from Hik to the house. There are 29.
- Every gag gives a **note**, from the house to Hik. There are 12.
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
| Trip | Walks or lands into something low (`kerb`, `bin`, `bikes`, `cone`, `barrier`, `crossout`, `ducks`, `jogger`) | Trip pose, then sits. Nobody is hurt, including him. |
| Bonk | Touches something from below (`lamp`, `washing`, a cone in the air) | The hat is pushed down over his eyes |
| Woken | Hics under `hammock` | Preben sits up, and they shake hands |
| Out of the drawing | `undrawn` | He falls below the paper's edge. His hand comes up and puts the hat on the pavement. |

**What is shown**

| Time (s) | |
|---|---|
| 0.00 | Freeze. The artist's red pencil circles the thing that hit him and draws an arrow. The takeoff x stays visible. So: what, and where it went wrong. |
| 0.35 | Touch is live. The excuse is written on the pavement: "Sorry I'm late." and one line. Under it: "212 m too far", and "Home was 14 m away". |
| tap | He drops in from above, as if over the roof, and is walking 0.5 s later |

The restart is anywhere on the screen. Fridge and settings are two small drawings at the top, outside the thumb area. Not touched for 4 s: he falls asleep, and the house hops in from behind and stands over him with its porch light on.

Pause: a small button at the top, or leaving the app. Touching to carry on also starts a hold, and the street eases back to full speed in 0.6 s.

## 9. The first 60 seconds

There is no title screen in front of the game. The game is running and the name is written on the pavement he walks on. First-ever run only: the layout to 60 m is fixed, and the first two mistakes are free. The thing he hit says sorry and shuffles 4 m back, and a pencil thumb is drawn on the pavement under it, pressing down for as long as is needed.

| Second | Metres | What happens | What the player learns |
|---|---|---|---|
| 0 | −8 | He is at his own gate. Key out. The house is lit. | He wants to go in there |
| 2.2 | | Not touched: *hic*. Over the roof. First laugh. (Touched: he puffs up, creeps, and then the same.) | The hiccup is the problem |
| 3.4 | 0 | Lands. "Too far" starts to count. | Further is the score |
| 5.0 | 5 | An x appears on the pavement ahead, footsteps climb | Something will happen there |
| 6.0 | 8.6 | He hics on the x, over a kerb, alone | He does it himself, at the x |
| 9 | 18 | A bin, taller than that hop. No x near it. Any touch now makes his cheeks fill and an o slide forward. | Touch holds it, letting go throws him, o is where he lands |
| 12 | 29 | A lamp starts to bend down. Holding ducks. Letting go after it: the biggest hic so far, over nothing, for fun. | Holding is also ducking, and it has to come out |
| 15 | 39 | A bin, then a kerb after a long gap | Repeat it properly |
| 17 | 47 | Behind the roofs, the house overtakes him on one shoe | It is looking for him |
| 19 | 52 | The gate. The key. The number beside the lock counts down. | Hold as long as you dare |
| 24 | 60 | "64 cm from the door." Over, through or under it. | He nearly had it |
| 24 to 31 | 60 to 85 | Nearly our street. Gift kerb, then bicycles: they fall over at his hic. | Things hear him |
| 31 to 38 | 85 to 112 | One eye shut. The second bin fades while you hold. | Holding is also looking |
| 38 to 42 | 112 to 125 | Preben, with the x right under him | Now do not let go |
| 42 to 53 | 125 to 170 | Been here, been here, been here. Third time, one is wet. | Look, don't only remember |
| 53 to 58 | 170 | Third house. By now there may be a sandwich. | Being brave pays |
| 58 to 60 | 175 | The first cone opens its eyes | He is contagious |

Most people fall over somewhere after 20 s. That is planned. The next go starts at 0 m and in half a second.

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
| `recordLine` | You got to here | Hertil nåede du |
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
| `place5c` | The day after that | Dagen efter igen |
| `wordBin` | BIN | SKRALD |
| `wordLamp` | LAMP | LYGTE |
| `wordKerb` | KERB | KANT |
| `wordWashing` | WASHING | VASKETØJ |
| `wordHammock` | PREBEN | PREBEN |
| `noteUndrawn` | remember pavement | husk fortov |
| `noteWho` | who is this? | hvem er det her? |
| `joggerSays` | Morning! | Godmorgen! |
| `doormat` | WELCOME | VELKOMMEN |

**Pick-ups**

| Key | English | Danish |
|---|---|---|
| `water` | Water. It helps a bit. | Vand. Det hjælper lidt. |
| `booSheet` | BOO | BØH |
| `cured` | They've gone. | Det gik over. |
| `curedEnd` | Oh. No. | Nå nej. |
| `sandwich` | The house has made you a sandwich. | Huset har smurt en madpakke. |
| `sandwichUsed` | Saved by liver pâté. | Reddet af leverpostej. |

**At the door**

| Key | English | Danish |
|---|---|---|
| `fromDoor` | {n} cm from the door | {n} cm fra døren |
| `fromDoorM` | {n} m from the door | {n} m fra døren |
| `fromBed` | {n} cm from the bed | {n} cm fra sengen |
| `fromBird` | {n} cm from the bird | {n} cm fra fuglen |
| `slipped` | It slipped out. | Den smuttede. |

**Notes from the house** (key `miss.<gag id>`)

| Gag | English | Danish |
|---|---|---|
| `overRoof` | You went over me. | Du røg lige hen over mig. |
| `spoon` | That was a spoon. | Det var en ske. |
| `turnsRound` | I was only turning so you could reach. | Jeg vendte mig bare, så du kunne nå. |
| `doormat` | I would like the doormat back. | Jeg vil gerne have dørmåtten igen. |
| `straightThrough` | You were home. For 0.8 seconds. | Du var hjemme. I 0,8 sekunder. |
| `withThePost` | You came with the post. And left with it. | Du kom med posten. Og gik med den igen. |
| `houseHasIt` | Now I've got them too. | Nu har jeg også fået hikke. |
| `otherSide` | I was looking for you round the other side. | Jeg ledte efter dig på den anden side. |
| `birdBox` | That was the bird box. They were asleep. | Det var fuglekassen. De sov. |
| `highDoor` | You rang the bell on your way down. | Du ringede på, på vej ned. |
| `goodEvening` | You said good evening. So did I. | Du sagde godaften. Det gjorde jeg også. |
| `lace` | Thank you for tying my shoe. To the lamp post. | Tak, fordi du bandt min sko. Til lygtepælen. |

**Excuses from Hik.** Each begins with `sorry`: "Sorry I'm late." / "Undskyld, det blev lidt sent." (key `fall.<cause>.<n>`)

| Cause | English | Danish |
|---|---|---|
| `kerb.1` | Somebody has moved the kerb. | Der er nogen, der har flyttet kantstenen. |
| `kerb.2` | There was a step. There wasn't one yesterday. | Der var et trin. Det var der ikke i går. |
| `bin.1` | I got talking to a bin. | Jeg faldt i snak med en skraldespand. |
| `bin.2` | The bin was there first. | Skraldespanden kom først. |
| `lamp.1` | A lamp post wanted a word. | Der var en lygtepæl, der lige ville tale med mig. |
| `lamp.2` | The lamp post bowed. I should have bowed too. | Lygtepælen bukkede. Det skulle jeg også have gjort. |
| `washing.1` | I have found my trousers. | Jeg har fundet mine bukser. |
| `washing.2` | I am in somebody's sheets. Not like that. | Jeg ligger i nogens lagner. Altså på tørresnoren. |
| `bikes.1` | I only touched one bicycle. | Jeg rørte kun den ene cykel. |
| `bikes.2` | I was too quiet for the bicycles. | Jeg var for stille for cyklerne. |
| `hammock.1` | I woke Preben. He says hello. | Jeg kom til at vække Preben. Han hilser. |
| `hammock.2` | Preben is up now. It's quite cosy. | Nu er Preben også oppe. Det er meget hyggeligt. |
| `undrawn.1` | Somebody forgot to draw the pavement. | Nogen har glemt at tegne fortovet. |
| `undrawn.2` | I have fallen out of the drawing. It's quiet here. | Jeg er faldet ud af tegningen. Her er meget stille. |
| `cone.1` | My hat met its cousin. | Min hat mødte sin fætter. |
| `cone.2` | I gave my hiccups to a cone. It gave them back. | Jeg smittede en kegle. Den smittede igen. |
| `barrier.1` | The road is closed. I have checked. | Vejen er spærret. Jeg har tjekket. |
| `barrier.2` | I am roadworks now. | Jeg er vejarbejde nu. |
| `crossout.1` | I walked into a mistake. | Jeg gik ind i en fejl. |
| `crossout.2` | I think it was a horse. | Jeg tror, det var en hest. |
| `ducks.1` | The ducks had right of way. | Ænderne havde forkørselsret. |
| `ducks.2` | I am number six in a row of ducks. | Jeg er nummer seks i en række ænder. |
| `jogger.1` | Someone is out running. On purpose. | Der er en, der er ude at løbe. Helt frivilligt. |
| `jogger.2` | It is morning. I would like to complain. | Det er blevet morgen. Det vil jeg gerne klage over. |
| `oneEye` | There were two. I took the other one. | Der var to. Jeg tog den anden. |
| `dejaVu` | I have been here before. I fell better then. | Her har jeg været før. Der faldt jeg pænere. |
| `words` | I can read. I just didn't believe it. | Jeg kan godt læse. Jeg troede bare ikke på det. |
| `lean` | It's the street that leans. | Det er vejen, der er skæv. |
| `slipped` | I held it as long as I could. | Jeg holdt den inde, så længe jeg kunne. |

Which excuse: if a trick was running, or the hic had slipped out by itself, use that line the first time it applies and then one time in three. Otherwise use the obstacle's.

## 12. Scope

**Version 1**
- The hiccup exactly as in section 2, with x and o. This gets the most time: the hum, the red, the squash and the release must feel good on an empty street before anything else is built.
- 12 obstacles, 5 tricks, 3 pick-ups, 5 places, the night 2 changes.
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

**Cut from version 1:** night 3 changes, outfits, daily street, sharing a picture, leaderboards, a second character, allotment gardens as a sixth place, keys as pick-ups (he already has the key; that was never the problem), and the lost shoe as a pick-up (the house is wearing it).

**Save file:** record metres, closest cm, times missed, seen excuses, seen notes, first run done, settings. Nothing else.
