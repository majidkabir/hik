# Hik: how it is drawn

**The paper was turned round.** One page of a squared exercise book, used from both ends: the near side of the street stands on the pavement, then he turned the paper round and drew the far side hanging from the top. What matters gets the effort (black cut-marker line, loud colour); what is far away gets one lazy zigzag. Where he did not colour, the squares show. Every place is the same street in another hand, and only the red pencil (x, o, centimetres, the ring round what hit you) is ever sober.

## Line rules
- One pen: a cut marker held at a fixed angle, so lines are thick one way and thin the other (`pen.ts`). It overshoots where it started. No even strokes, no perfect circles, no gradients, no soft shadows.
- Line on things that matter: 2.35 px at 390 wide. Backdrop lines are never black and never as thick.
- **The hiccup comes first.** Held: three drawings that grow into each other. *Caught it*: crouched, hand over the mouth, one eye open. *Full*: cheeks past the brim, on tiptoe. *Too late*: uneven cheeks, hat lifted, eyes pointing two ways. Between the first and the second he goes up **a stair** (`STAIR` in `hik.ts`: 0.16, 0.42, 0.68 s, and full at 0.9): on each step cheeks, colour, width and hat jump one size, with a pop of a tenth of a second, and at full he shakes. The first step is the biggest jump of the four, because it is the one a thumb has to feel. Pitch means power in the hum, size means power on him: no step is a hop, one clears a bin, two a barrier. He never gets taller while he holds: he is ducking. Let out: 0.08 s of body pulled to 1.6 times its length with the feet still on the pavement. Landing: flat, and the hat comes down a moment later, too far. All of it scales with `powerOf()`.
- **The word is the hiccup** (`words.ts`). hik, HIK or, when it slipped out, KIH, as big as the hold was long, in one pale colour behind everything in the way. It stays where it was said.
- Nothing but Hik and real obstacles between 0 and 1.8 m above the pavement in The margin.
- The house reacts while he is in the air. Every punchline is over before he lands.
- No white rims. The black line separates things from the backdrop; by day there is only a 1.5 px sliver of missed paper on one side, and in place 3, where black on black would vanish, a thin warm scratched rim.
- A hole (`undrawn`) is torn: white fibres, the page below, then near-black, with an ink blot on both sides. Dark in every place, never squares.
- The house answers on a butter-yellow slip pinned to the wall (white in place 4), still on the screen for 2.6 s, clear of the thumb. The same slip hangs on the fridge.
- One piece of writing at a time on the pavement. When room is short, leave out (`FITS` in `ground.ts`) before writing smaller.
- After the landing the house hops a little way after him (`follow()` in `house.ts`), so that her reaction stays in the picture.
- What needs an early touch (`crossout`, `barrier`, `jogger`) is announced by a torn corner at the right edge, 1.8 m or more above the pavement: a red scribble of it and an arrow, until the thing is in the picture.
- Lines boil on 9 drawings a second, at most 0.6 px. Calm: one drawing, no boil, no shake.
- Red `#cf1126` means "this is true": x, o, the ring, the measuring line at the door. Red words are `#a80a1c`, for contrast. Red is never used for anything else on the pavement.
- The strip 0 to 0.95 m behind the pavement line stays one quiet tone, so obstacles stand out. Pavement is light in every place.
- `boo` is the opposite of all this: ruler lines, brown and grey, empty sky, the far side gone.

## Lids, hats and the big one (`juice.ts`)
- **A lid is a drum skin.** Two pictures flat (he and the thing, eyes shut on both), one picture pulled long, then the acting. The thing goes on by itself: the bin claps its lid twice and something it keeps comes up and goes back in, the barrier bends and its digger drops his spade, a cone comes along.
- **His face is the score.** 1 cannot believe it, 2 looks who did it, 3 hand on hip, 4 eyes shut and proud, 5 a grand jeté, 6 lying down (`RIDE` in `hik.ts`; after that 5 and 6 take turns). Two or more end like a gymnast. The beer goes up and all of it comes back.
- 1 knocks, 3 bangs, 5 is a firework: size of the star, number and colours of the scraps, size of the number, and from 3 on the page jumps. Everything that flies goes to the left and stays where it happened. Nothing is ever drawn over what is ahead, x or o.
- The number rides along (`tally()` in `feats.ts`): on top of his hat, or of the last cone on it, for as long as the row lasts and until he has taken his bow. 3 is underlined, 5 twice, with a tick. Never a ring: a ring means let go here.
- The o lies flat on the lid it will land on, and hops once when it gets there.
- **Going still:** at 1.15 s nothing shakes, not even the lines of the page (`step` stands still). Both eyes wide and level, hats straight up, white paper all round him, second ring round the o.
- **The biggest there is** (over 3 m, `isBig()`): every light goes on for a second, on both ends of the page, with somebody in it, black, bolt upright. Cones wake up, the sun opens its eyes, the margin has no windows and gets exclamation marks. A new record and every 500 m switch on the same lights (`lightsOn()` in `feats.ts`).
- **Hats** are `HAT_SIZE`, each half a beat later than the one below. The newest comes up behind his back. The top one has a face. When he takes his hat off there is another one under it. When he falls they fly on over the thing and wait on the other side, biggest first, asleep.
- Calm: same poses and numbers, half the squash, no star, no scraps, no jump of the page.

## What he does well, where the eye is (`feats.ts`, `chalk.ts`)
Version 1.3. The eye is on him and on the right edge, so nothing that matters is written on what he has left behind.
- **A new record is the biggest moment of a walk.** The line is a finishing line in chalk squares. In the step in which he crosses it (event `record`; the chalk line gets `passed` in the same step): a star on the line for two pictures, the page jumps as for the biggest hiccup, every window lights up, paper comes down along the whole street for 1.7 s, the metres leap one after the other and then dance, and "Further than ever" is slammed down in red, as big as fits between the row of x and o and the hats of the metres (`featWords()` in `ground.ts`). His free hand goes up, never the mug.
- **Its words stand alone.** From 0.35 s before the line until they have gone (1.9 s) nothing else is written on the pavement, a wish come true and the centimetres of a door included; only the chalk words he is walking towards stay until he is over the line. No slow motion, ever: a hold would lie.
- **Every 500 m** the same, smaller: half the jump, the lights for a second, a third of the paper, the number in red, underlined twice, for one second (it is usually a door, and the centimetres come when he lands). There is no event for it: it is the first picture in which `dist` is past it (`Feats`).
- The paper falls behind the garden wall, so it is never in front of anything that is in the way. Scraps are six small pictures in the two loud colours of the place, made once (`scrapsOf()`); the words are one picture, made a few metres before they are needed.
- **Every fall has a hit** (`fallHit()`, in the tenth of a second that everything stands still): two pictures of a star where he met it, the page jumps once, and what he ran into gives (`recoil()`). *trip*: white star with long points at his shin, the thing rocks on its foot. *bonk*: yellow star on his head, the hat is knocked up and comes down over his eyes, three small stars go round it, the lamp swings on its post. *woken*: nothing sharp, a pillow: a round puff where his hat met the hammock, three feathers, the hammock bobs. *out* has none: over a hole nothing is hit, and the look at us is the joke.
- **A near miss**: the centimetres stand over his hat, half as big again as they were, with a measuring line under them. He looks back, and wipes his brow.
- **Landings have weight**: three pencil curls roll away from where he came down (`dust()`), two behind and one well ahead so that he does not hide it, bigger after a long way down, and his shadow shrinks with height, to a third at the top of a big one.
- **He feels his own hiccup coming** (`HikView.due`): two beats, and the third is the hiccup. At 0.5 and at 0.25 s before it his whole body jolts and the hat jumps clear of his head, the second time higher; between them he walks stiff and stares. It is big so that it is caught from the corner of an eye.
- **Chalk from his own walks** (`chalk.ts`): the record is the finishing line, the best of this sitting one thin stroke, and where the last walk ended he sits, drawn round as the police do it, mug and all (his real sitting pose, turned into a ring). Every stroke lies on a smudge in the colour of the shadows of the place, or white chalk would be lost on a pale pavement. None of it lies across a hole: it moves to the nearer side. Chalk does not boil. Walked over, the red pencil ticks it, and for half a second he carries his chin higher. What is written beside it stands above the hats of the metres, however high they jump.
- **After a fall, one thing at a time, and he is not in the corner.** He falls to the left of what stopped him, and then the page itself slides to the right in half a second until he sits where he walks, a fifth of the way in (`settle()` in `ring.ts`; the button of `boast.ts` looks through the same slide, so it stays clear of the ring and of a lamp's post). Order: the hit and the ring (0 s), his excuse, the number lies down (0.5), the button (0.9), her list (1.55, `wishes.ts`), the LOST poster (3), the house. A slide is a look, not slow motion.
- What is written beside chalk is left out where it would stand in the ascenders of something bigger (the centimetres of a door): the chalk says it without words.
- x and o never lie on top of each other: where they meet, the o goes up as far as the line allows and the x passes under it (`apart()`).
- Calm: no star, no jump of the page, no paper. The windows go on, the words are there and then they are not, the metres stand proud, a fall has three ticks that stand still where he met it, the dust does not roll, and the coming hiccup is one picture for the whole half second: stiff, staring, cheeks out, the hat hanging in the air above his head.
- What it costs: see Memory and speed.

## The crew: the metres walk along (`crew.ts`, `crew-walk.ts`)
- **The handwriting has got legs.** Solid ink like everything he writes, white eyes, one coloured thing each. The shape of the figure is never touched; the joke is in legs, faces and timing. 0 rolls, 1 is stiff in a bow tie, 2 is a swan that swims backwards, 3 is all tongue, 4 hops on its one leg, 5 wears a cap, 6 is 9 on a bad night, 7 leans, 8 is out of breath, 9 carries its hat high. The m is a dog. Persian ones are others: ۰ is very small and runs, ۵ is a heart upside down, ۷ is ۸ walking on its hands. Persian figures are drawn thinner, or ۲ ۳ ۴ close up.
- How to call them is written at the top of `crew.ts`. Their pen is the pen of the place: ballpoint in The margin, chalk in the power cut.
- **In the walk** they stand on the kerb, above the home bar, each in a place of the same width, so that nobody moves when the last one changes. **The eye belongs on the street**, so a metre only changes: the new one is there, and one small thing of his is late (`comes` in `crew.ts`: a hat that lands, a tie still turning, a foot, a blink). Every tenth metre, and only when nothing is coming, the next one jumps on the last one and stamps it flat (0.1 s, `stamps()`). A new figure at 10, 100 and 1000 runs in 0.6 s late and does not stop in time. Every full 100 m from 200 on: one of six small things (`turn()`), under a second. A new record: they leap, the one at the right first, and then a chorus line, and one of them always kicks the wrong way. Every 500 m they leap too. Only so high (`HIGH`) that what is written above them stays whole.
- **After a fall they are the score.** They fall like dominoes, all the same way, or two of them become one letter, and slide to the margin; he only writes "too far" beside them. `drawTexts()` keeps clear of their hats. The names of the places stand higher than before for the same reason.
- Shoes, hands, eyes and bodies are kept as small pictures. Calm: they stand, and only change.
- Look at them: `PORT=5311 python3 tools/crew-sheet.py out.png "lang=fa&moods=walk,heap&ns=397&h=60"` (`film=8`, `eve=dark`, `look=4`, `bench=1`), and in the film tool `dist=97`, `dist=100&best=101`.

## Tonight, sights and rare things
- **Every evening is another page of the same book.** Colours in `eve-colours.ts` (`keep`: how much of the place stays; the hat's family has a night for each), sky, props and windows in `eves.ts`, pavement and things in `eve-ground.ts`. Recognisable within a second, or it is not an evening.
- dark: white pencil on black, candles in the windows, colour only while a hiccup gives light; when he falls the power comes back. snow: paper left bare, prints stay. turned: one mirrored page, `drawText` turns itself back (`turned`, `unturn` in `lettering.ts`). bed: pencil lines, colour stops halfway. glasses: printed twice. hush: one hic wakes one window. other: the blue one does everything 0.4 s later and simply goes in. swapped, none: `swap.ts`.
- **Sights** (`sights.ts`): one narrow house or one thing on the wall, one person who minds his own business, one answer. Never below the top of the wall, in the pens of the place.
- **Rare** (`rare.ts`): `late` stays below the line, `gust` above everything, `friend` on the wall: nothing covers what is in the way.
- Look at them with `?tonight=snow`, `?sight=cat@4.7@0.5` (metres since it was born, seconds since it answered), `?rare=horse@1.1@ride@0.5`, `?play=bed`, `?play=door&gag=spoon`, `?tonight=none&nd=2`; in the film tool `&tonight=`, `&sight=1`.
- The next page is drawn while he lies there (`view.after`). Without it a restart costs one frame of 50 to 90 ms.

## Nearly (`nearly.ts`)
- **The face is the joke.** Whatever is done to him, there is one picture in it where he looks straight at us: on his head behind the barrier, over the hole before he goes. Hold that one.
- Poses are read off `p`, 0 to 1, and `after`. `belly`: he walks on, swims, see-saws, or has a lie-down, and goes on with it the other way up (`onHisHead`). `waltz`: a turn with his hat on her head, a dip, overhead, or his feet no longer take part; they are one drawing, so she is left out of the things. `duckling`: splits, both feet pulled up, running on the spot, over children who lie flat, hide under the hat, or put their heads down as on a lake. `look`: three ways of being over a hole that one does not want to know about (hat over his eyes, lying down in the air, hat in hand), and three of saying goodbye. `ear`: it leaves the pavement foot and all, a spring, its shade goes up without it.
- **In The margin and in the power cut she is drawn in the pen of the place** (`inHerPen`), only he has any colour. Whoever is drawn together with him has to be told.
- What is in his hand stays between them, not in front of a face.
- On the evening `swapped` she carries the house.
- Look at them with `?nearly=waltz` in the game (again and again; `waltz.2` for one drawing, `down` for the hole), and `tools/art-film.py x "nearly=belly.1&dist=175&when=nearly&n=8&gap=0.18&near=250,250"`. `thing=2`: the second thing it happens with (mistake), 3 the bin.

## Home, wishes, and what the street remembers
- **The end** (`home.ts`) is quiet and exact. While there is a `view.home` the drawing directs everything: camera (`staged`), who is at the windows (`panes`), night (`veil`: blue first, then dark, or a yellow sky turns to mud), what still gives light, on top of the night (`lights`), and the words. The clock is `T`, in seconds. The porch light goes last. No joke before the *hik*.
- Lines stop boiling from the moment he cannot slip any more until he lets go.
- Afterwards: `shoes` on him, `sock` on her. In every picture, and nobody mentions it.
- **Her slip** (`wishes.ts`) hangs above the red arrow, so that nothing is drawn through her writing except the pencil that crosses it out. On the fridge: `<ul class="wants">` with two `magnet` stickers and then `li`, `li.done`; `.wants.just` for "Just you". The six things are stickers too: `milk postcard bread pate pencil bulb`.
- What she wants fetched low stands in a window, high on somebody's chimney; three small strokes above it mean: this is on the list.
- `ready` 1 to 8, `climb` 1 to 5 and `clap` are in `house.ts`. `remembers` is one small drawing each, never a text that explains it.
- Look at it with `?end=homing@0.6`, `lock@2`, `in@1`, `dark@5`, `hic@1`, `out@2` (with `&strip=`), `?ready=5`, `?climb=3`, `?mem=mats,sign`, `?mem=cushion@bin`, `?list=lid!,milk,near*`, `?wish=closer`, `?carry=milk`, `?pick=pate@2@3.3`.
- `hik.ts`, `house.ts`, `home.ts`, `juice.ts` and `wishes.ts` import each other: use nothing from another file outside a function, or the game does not start.

## Tonight's street (`asleep.ts`, `street.ts`, `passing.ts`, `signs.ts`; `src/app/street.ts`, `tonight.ts`, `along.ts`, `others.ts`)
- **There is no table.** The board is painted with the street of the game (a view with `nobody` in it), and everybody sleeps in what felled him: `SCENES` in `asleep.ts` has the ones worth a drawing of their own, `plain()` the rest. Each is a picture made once in two poses; what moves is moved. The caller's row, blanket and ring are never part of it.
- **Three streets.** Tonight: the evening `moon`, and the night eats the moon from one side until there is another street. The week: `laundry`; whoever is on it is on the line, in the basket or in the pile, because those metres are of several walks and he fell over nothing; his own week is seven socks. Ever: dawn, and statues of how they fell, on stones that get taller.
- `along.ts` lays them out: order, never metres. Two rows where the pavement is deep enough, tall ones always behind, an empty stretch is one step long and has a lamp, and a crowd too big to draw is hats over the wall.
- **Nobody out, or no answer:** Preben has his hammock back, and is pleased.
- **While he walks** the others are grey-blue, on the pavement below the line, and never come above it: nothing there has ever been in his way. At most three in a picture. The slip in the corner under the button announces one at a time and gets a tick; the furthest of tonight is the finishing line of a record, his own best of tonight the thin stroke.
- After a fall the card hangs from the far side of the street, above the ring. Red letters and paper only for a first time, a bed, and the first place.
- Look at it: `?board=47` (so many made-up people; `0`, `1`, `3`, `5000`), `&mood=away` or `tired`, `&crowd=3785` (another crowd); `PORT=5471 python3 tools/asleep-sheet.py out.png "by=all&cols=11"` (`stir=1`, `cover=1`, `ink=pale`, `ink=bronze`).

## Places
| | Hand | Sky | Pavement | Loud | Lines |
|---|---|---|---|---|---|
| 1 Our street | marker | `#ffd23c` | `#d8c0f2` | `#ee4327` `#2c9a55` | `#8a2a16` |
| 2 Nearly our street | misprint, colour 0.1 m beside its outline | `#9fe8c8` | `#fdeb83` | `#5b86f5` `#ff86b4` | `#0f4a56` |
| 3 The hat's family | scratched out of black, one white stripe at one height | `#1d1757` | `#c8bbf6` | `#ff6a10` `#ffffff` | `#ffb067` |
| 4 The margin | ballpoint; only Hik has colour | `#fdfdf8` | `#d3e0fa` | none | `#1b36b0` |
| 5 Tomorrow | watercolour, no outlines | `#ffcfa6` | `#cfe2e8` | `#ffd45e` | none |

From 500 m every place has a second set (`LATER`): coral sky and violet roofs, pink sky and green walls, bottle green instead of violet, yellow paper and a green pen, lilac dawn. She wears a nightcap, the sun has bags under its eyes. All in `places.ts`; `PAL` is what is on the page in this frame. Hik: pink `#ff8ab3`, hat `#ff5b04`, shoe `#2742e8`, sock green `#00884f`. The house: brick `#cf3a26`, roof `#24406e`, door `#0a8f57`, his other shoe.

## Lettering
`drawText(ctx, text, x, y, size, opts)` and `measureText(text, size, opts)` in `src/art/lettering.ts`. What sticks out of a letter at one height only does not count in full for its width (`TUCK`: the bar of t and f, the arm of r, the tail of j): measured by the whole bar, "Settings" read "Se t tings" and "off" read "of f", on the canvas and in the font. `spread` gives a word of fat capitals air between its letters. For pages use the font **Hik Hand** (400 and 700, three versions of each letter that take turns), made from the same strokes by `node tools/art-font.mjs` into `src/art/fonts/` (run it after every change to a letter or to `TUCK`; it holds only what the English and Danish pages write, 31 kB). Smallest size 18 px.

### Persian (`src/art/persian.ts`)
Drawn by hand as strokes, like the Latin letters; no font was used or traced (Playpen Sans Arabic was looked at beside it, for proportions). Every letter has up to four forms. The pen starts at the right, y 0 is the line, and a joined word is **one stroke**; second strokes, dots and marks come after the word, as people write, so writing-on runs from the right by itself. Pieces stand as close as their outlines allow (`beside()`): the tail of a ر goes under what follows.
- `await learn(lang)` fetches the letters (11 kB) and sets `script.lang`. Without it nothing Persian is drawn. English and Danish never load them.
- `drawText` finds out by itself: numbers run from the left inside a line, brackets and « » are mirrored, half spaces lift the pen. `box`: the writing stands at the right of a box of this width. `fromRight()`: does this page begin at the right? On the evening `turned` it does not, the mirror does it.
- `local()` turns what the drawings themselves say: digits, `cm`, and the words in `SAYS` (hik, KIH, snoring, the street sign).
- On the pavement (`drawTexts`) a Persian text is whole on the page from the first moment, stands at the right edge for as long as others stand at the left, and leaves with the street. He still walks to the right.
- Title: the last dot of the ی is the red x. In the street the word is one piece and gets longer with ـ when it is loud. A word that is an obstacle is pulled at a joint, then as a whole; in a tall narrow box it stands on its side and begins at the top.
- Font for pages: **Hik Hand Persian**, `node tools/art-font-fa.mjs` (also after a change to a letter; then `node tools/art-ui.mjs` for the doormat). Pages: the end of `ui.css`, under `[dir='rtl']`. Never `letter-spacing`: it tears the words.
- Look at it: `?lang=fa` with everything else, and `?lang=fa&write=fall.*&size=18` (or `miss.*`, `wish.*`, any words). In the film tool `&lang=fa`.

## Pages (`src/art/ui.css`)
`import '../art/ui.css'`. Every target is at least 44 px.

| Class | |
|---|---|
| `.top` | small buttons, top right, on the far pavement. Buttons inside are `.icon` |
| `.page[data-screen=settings / fridge / pause]` | a page over the street. `header` with an `.icon` and `h1` first; it sticks to the top, so the way back is under the thumb on the longest fridge. While a page is open everything behind it is `inert` (`screens.ts`), and the frame is `.paged` unless it is the pause: on a phone on its side the page is then as wide as a phone (`style.css`) |
| `.rows` > `.row[data-key=sound / music / vibration / calm][aria-checked]` | a thing on the wall inside the front door; its picture follows `aria-checked`. State also in words, `b.on` or `b.off`. It says what is true: no music while the sound is off (`aria-disabled`, greyed), and Off when the phone has refused the sound (`src/app/hears.ts`) |
| `.rows` > `div.row` > `button[lang=en / da / fa]` | the doormats; the picked one `.chosen` |
| `.carry-on`, `.big`, `footer` | pause: a strip torn across the street, which stays visible behind it |
| `.facts`, `.door` > `.slip.house`, `.slip.hik`, `.slip.empty` | the fridge: paper from the house, paper from Hik, a lone magnet |
| `.unseen` | for screen readers only |

```html
<section class="page" data-screen="fridge">
  <header><button class="icon" aria-label="Back"><canvas></canvas></button><h1>The fridge</h1></header>
  <div class="facts"><p>7 of 41</p></div>
  <ul class="door"><li class="slip house"><canvas></canvas><canvas></canvas><p>You went over me.</p></li></ul>
</section>
```
In a slip, the first canvas is `sticker('magnet', 22)`, the second `sticker(gag or cause, 84)`.

## The LOST poster (`poster.ts`, `small.ts`)
- 360 x 450 units, sent as 1080 x 1350. Plan in `PLAN`: title, picture, name, three lines, the red one, nine strips of which one is gone. A line that is too long is written smaller; under 14.6 it is too long, and `tools/lost-check.mjs` says so.
- **The wall is the place, the evening is the look:** moon (bigger picture), other (hangs upside down), turned (filled in from the bottom), dark (one candle, light ends where the candle's does), snow, bed (he only wrote what it is), hush (small letters), tidy (ruler and staples), laundry (pegs), digging (hazard tape), bins (one of them reads along), ducks, birthday, glasswater, hurry (one piece of tape). From the second night on yesterday's poster is still under it.
- **The picture** is a `GameView` that was kept (`src/app/moments.ts`: which moments, how close by) and is drawn again. He must be recognised when the whole poster is 300 px wide, so the frame ends where he does. How it ended is put in order a little (`ending()`): he sits to the left of what stopped him, hangs from the washing line, or shakes hands with Preben. A Preben who walks in his sleep has him beside him on the wall.
- **The name** is a real field that nobody can see; what is typed is written on the canvas by the hand, with a red caret of our own (iOS shows none while text interaction is off). Letters with accents are put together in `glyphs.ts`. One letter that the hand does not have, and the whole name is in the most hand-like font of the phone. An Å is written smaller, or it touches the frame.
- **On the page** the paper is there at once, then the words, then the picture. Two canvases, for ever the same two: the paper, and the name on top of it.
- **The small one** in the street hangs above her roof, in front of the smoke, and clear of her slip; `posterSpot()` also tells the app where the button goes.
- Look at them: `python3 tools/lost-posters.py` (`--rare`, `--each`, `--small`), and read them: `node tools/lost-check.mjs en`.

## The record, to send (`record.ts`, `boast.ts`, `flag.ts`)
- 360 x 450 units, sent as 1080 x 1350. **The number is read first**, also at 300 px: the crew as big as fits (`crewWidth`), black with a rim of paper, on one loud flat sky. Under it, on the pavement: a caption that goes on from the number, one dry line, the dare in red, and at the bottom the name and majidkabir.github.io/hik (`signature()`), from the left in Persian too: some chats keep only the picture. No number is written again.
- **Twelve scenes** in `SCENES`, each from and to so many metres: they carry him, he hiccups and they jump, they sleep against him, he shakes hands, he walks away from home while they point, a chorus line, a team photo, he balances and they cannot look, he only leaned on the first one, he looks over the top, he walks over their heads, he holds them up. 
- The same number begins with the same scene; a tap on the picture gives the next.
- **The whole number is on the paper**, hands and shoes too: `fit` makes them smaller and pushes them aside, and Hik is drawn before them, so nothing of his is over a figure. For the team photo they stand on a bench.
- **The button** has the number on its feet, the word and a paper plane. It goes beside the red ring or above it (`ringOf` in `ring.ts`), never over it, and never across the post of a lamp (`POST` in `boast.ts`), as a card or, where there is little room, as a row; her slip ends 3.2 m up to make room. 0.9 s after a fall; for 0.65 s more it lets fingers through to "again". Bigger and pink after a new record, and they dance. The small LOST poster is smaller than it, comes at 3 s, and not at all after a new record (then it is on the fridge).
- **The flag** (`?beat=397`) is his sock: white, two green stripes. On the garden wall, never on the pavement, so that it is not taken for something in the way. A small sign at 7 m says how far. Passed, it pulls itself up, hops along for 2.7 s, turns round and says "Fine."
- Look at them: `npx vite --port 5199`, then `python3 tools/record-pictures.py x.png --scenes 397` or `--lang fa --n 7,48,1204`.

## Stickers
Ids: the 12 gags, the 12 obstacles, `oneEye dejaVu words lean slipped`, `water sandwich`, `gear fridge pause play back`, `hik house x o magnet` (eight different ones, in turn), `icon` (square, full bleed) and `icon-source` (see-through).

## Gallery
`art.html` takes everything from the address, for example `?place=3&obs=cone@2:1,undrawn@4&hik=hold`, `?gag=lace&phase=tag&p=0.3`, `?place=5&fall=bonk&by=lamp`, `?stickers=icon&size=500`, `?ui=fridge`, `&hik=stumble`, `&calm`, `&run`, `&bench`. Without the rules: `?play=ride&n=5&thing=bin` (or `barrier`, `cone`, `asleep`), `?play=fly&up=3.4`, `?play=hold`, `?play=shout`, with `&at=` seconds, `&hats=3`, `&lost=0.1`, and `&strip=8&gap=0.04&near=200,260&zoom=1.5` for a film strip in one picture. Version 1.3: `?record=0.2` (seconds since he crossed his line, negative: still ahead), `?mile=0.3&pre=0.6` (500 m; `pre`: so many seconds of pictures first, for what the art remembers), `?fall=bonk&by=lamp&obs=lamp@0.4:1&ft=0.04`, `?near=-1&nt=0.3&cm=7`, `?due=0.27`, `?text=last@lastLine@2&passed=0.1`, `?play=hold&at=0.5`; in a strip all of them go on. `tools/art-shots.py` makes contact sheets in `/tmp/hik-art`.

**Judge movement in the real game:** `tools/art-film.py` steps the real rules and puts frames side by side, for example `python3 tools/art-film.py hic "dist=9&play=w0.8,p,w0.9,r&from=1.6&gap=0.04&n=12&near=150,220"`. `&bench=20` measures 20 s of play: milliseconds and shapes a frame.

Made by code: `node tools/art-font.mjs` and `node tools/art-font-fa.mjs` (fonts), `node tools/art-ui.mjs` (settings pictures), `python3 tools/art-icon.py <port>` then `npm run icons`.

## Shared numbers
`src/art/sheet.ts`: `PAVEMENT`, the pavement line as a share of the height. `boxes.ts` and `ui.css` use the same.

## Memory and speed
- Finished pictures live on a `Shelf` (`pen.ts`), counted in bytes: backdrop 43 MB, figures 9, texts 5, words 4. Only what is on the screen or about to be is kept; `Backdrop.ahead()` draws the next place 2 ms at a time during the last 26 m, and Our street while he lies there.
- At a door the street gets wider, so `ppm` changes every frame. Whatever is cached is made once for the closest view and shown smaller; whatever repeats in fixed pixels scrolls by `Cam.ref`, never by `ppm`.
- How sharp a phone can draw (`quality.ts`: 2.5, 2 or 1.5 times) is judged between two walks and at every door, kept until the next launch under the key `hik-sharp` (not in the save), and begins a step down on a phone with four cores or fewer. At 1.5 a 60 Hz screen may show every second picture.
- Keep the pictures used in one frame small: past a limit Chrome stops and waits, 25 ms and more in every frame (skies are therefore halves, and The margin has none).
- Clip only to rectangles. A ragged clip over the whole height cost up to 130 ms a frame; draw the ragged edge on top instead.
- A record, with the processor made four times slower (`Emulation.setCPUThrottlingRate`), 390 × 844 at 2×: the drawing code takes about 7 ms a picture in the middle, before 1.3 and now; the windows and the paper together cost about 1 ms of that while they last. Nothing new is built in the moment itself.
- `paused` in the view: he stands on one leg, the eyes move, the bin looks at its watch, and nothing is written on the pavement. If he was in the air above the strip he hangs from its edge: keep `.carry-on` in `ui.css` and `0.64` in `index.ts` the same.

## Night 3: the page from the back (`src/art/otherway.ts`)

The whole page is drawn as always, under one mirrored canvas transform; there is no second canvas. `turned.on` (lettering.ts) says so to whoever writes: `drawText` and `unturn` turn each piece of writing back where it stands, `beginsRight()` says at which end of its box a line begins, and pictures with writing on them are kept once for each side (keys with `T`, on the backdrop `~`, and only for the two places that have any writing there). A letter drawn with plain strokes has to call `unturn` itself: the z of a sleeper (`zzz` in further/kit.ts), the clock and the notes in sights.ts. While the page is being turned over he and the house are drawn after it, in front of it (`apartFrom` in index.ts), so nobody gets as thin as paper. `python3 tools/otherway-shots.py` makes the pictures.
