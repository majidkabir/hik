# Hik: sound

## What went wrong, and what it is now
The owner played for ten minutes on his phone: the hiccup "sounds funny, but after playing for 10 minutes it's not staying funny", and he got tired of the music. He was right to. There were about 20 loud hiccups a minute, all cousins, over a band that never stopped and began with the same phrase after every fall.

**A quiet street at night.** His feet, his breath, a mumble, a halyard against a flagpole. Then somebody's window with somebody practising in it. He walks past, and it is quiet again. What can be recognised comes seldom, and nobody on the street ever gets to the last note.

## The neighbours (`world.ts`, `tunes.ts`)
The music belongs to them, not to the game. Each has an instrument, two tunes and one fault. He walks towards the window, past it and away: 8 to 16 s, then at least 14 s without. Everybody has had a turn before anybody has another. Another key every time, and a beat that falls in with his steps if it is nearly the same anyway. Nobody plays into the front door. After a fall the neighbour is still at it.

| Who | What goes wrong |
|---|---|
| Trumpet | breaks on the same high note; gets past it, and is so surprised that the next one is wrong |
| Kitchen radio | somebody leans on the dial: weather forecast, and back |
| Choir | tap, tap; one is sure of herself and a little high; tap, tap, tap |
| Accordion on a balcony | a button stays down; he shakes it |
| Child on a recorder | squeaks, corrects herself, needs air |
| Brass band, far away | the drum is further away than the rest |
| Piano | an exercise, a semitone higher each time; one key is only wood |
| Man in the shower | runs out of air, and of words |

## The hiccup (`hic.ts`, `kinds.ts`)
- **Small** (his own, a tap, an aftershock): a jerk in throat and chest, short and dry, hardly louder than a shoe.
- **Big** (held for more than half a second): one of 28 kinds, each with its own opening, not only its own ending. Plain, squeak, double, swallowed, cork, whistle, words, in the hat, hollow, yodel, tiny after an enormous breath, croak, stutter, sneeze, slide, backwards, hinge, horse; and those that the street answers: echo, a window, a dog, a cat, a bell.
- **Rare,** each about once in 45: opera, the whole street, late, beeps, applause.
- Never the same kind twice within five, nor within a minute while another is free. Every run leans to three or four.
- At the door a short kind, and one of four answers from the house.

## The hold
A shut mouth on three or four stairs, never quite the same ones, with one of three ways of keeping it shut. Not there at a tap; there from about 0.35 s. It shakes from 0.90 s.

## The four steps
Four sounds going up a tone at a time before his own hiccup. Tongue, knuckles or a drop of water, and another starting note, every run.

## The song, "Trinnet der mangler" (The missing stair)
Kept for the door, at most every 140 s, and for rare moments: he hums two bars of it (every 7 minutes), the house hums the end behind the roofs (every 5) or to him when he sleeps, and one neighbour in thirteen has heard it somewhere. 3/4, G major without its G. `·` is the missing stair, `-` holds.

| | Bar 1 | Bar 2 | Bar 3 | Bar 4 | Chords | Degrees |
|---|---|---|---|---|---|---|
| A | F#4 C5 - | B4 - A4 | E4 F#4 · | A4 - - | D7 Bm Am D7 | 7 4 / 3 2 / 6 7 / 2 |
| B | C5 F#4 - | B4 A4 - | C5 A4 · | F#4 - - | D7 Bm F#ø B7 | 4 7 / 3 2 / 4 2 / 7 |
| C | E5 - C5 | B4 D5 - | A4 F#4 · | E4 - - | Am Bm D7 E5 | 6 4 / 3 5 / 2 7 / 6 |
| D | D5 C5 - | A4 - B4 | E4 F#4 · | D4 - - | D7 Bm A7 D7 | 5 4 / 2 3 / 6 7 / 5 |
| E | B4 F#4 - | C5 A4 - | E4 F#4 · | C5 - - | Bm Am D7 D7 | 3 7 / 4 2 / 6 7 / 4 |

**The last note, G, is never played.** At the door everybody plays D, timed so that its F sharp falls when the key is 100 cm away. Then *hic*.

**At the door 1 cm is 1 cent.** The house holds F sharp, he starts a semitone under her and closes in, and the beating slows down: 13 a second at 64 cm, 6.4 at 30, 2.3 at 11, 0.6 at 3. This works at every door, with or without the song, and with the music switched off. After 30 cm or closer the two notes are played once more when he lands.

**Is any of it somebody else's?** `tools/audio-tunes.py` compares the song and all sixteen tunes with 101 well-known openings (typed from memory). It fails on 4 equal intervals in a row, 3 with the same rhythm, or 3 from the first note of the known tune. With `--abc` it also searches 12,978 folk tunes. A list cannot prove it: ask people.

## A quiet evening (`quiet.ts`)
One small thing every 10 to 20 s, none of them twice in 75 s: a dog, cutlery, a television through a wall, a freewheel, a moth and a lamp. Roadworks have relay, tape and chain. The margin has pencil, rubber and sharpener. Tomorrow has blackbird, pigeon, coffee and newspaper.

## The repetition budget (`budget.ts`)
It lasts the whole evening, not one run. `tools/audio-check.py` plays three evenings of 15 minutes, in runs with a median of 43 to 76 s, and counts:

| | Before | Now |
|---|---|---|
| Music | nearly all the time | 31 to 34 % |
| Loud hiccups a minute | about 21, one kind | about 9, 28 kinds |
| One kind of big hiccup | | at most 8 times in 15 minutes |
| One neighbour's tune | phrase A at every restart | at most twice in 15 minutes |
| Anything else that can be recognised | | about once a minute at most |
| Only his own body | | 38 to 40 % of the time |

Not counted: feet, landings, small hiccups, the four steps, and mumbling, which is new every time.

## Voices
Wordless, so nothing to translate. One at a time. Hik and the cones stop at once when a finger goes down or the four steps begin; the others drop 14 dB. Everything anybody says is made new each time.

| Who | Pitch | Vowels | Rhythm | When |
|---|---|---|---|---|
| Hik | 200 to 440 Hz | o ø ə, behind m b l | limping, long-short | mumbles, about twice a minute and new every time; the grunt, "oh?" and "hm-HMM" at most once a minute |
| Hik, sorry | 185 to 410 Hz | o ə ø | LONG short short LOOONG | after some falls; else a sigh, a mumble or nothing |
| Hik, cured | D4 E4 F#4 exactly | a e i | three equal syllables | once |
| Hik, asleep | 150 to 440 Hz | ə u | snore, thin whistle | up to nine times, then silence |
| The house | 110 to 285 Hz, heard from 370 up | o u m, through timber | a board creaks, then slowly | worried when she waits, last word in the gags, sometimes after a fall |
| Preben | 75 to 165 Hz | ø a | very slow; "mm? nø-ha-ja" | breathing as you pass, friendly when woken |
| Jogger | 360 to 560 Hz | o i | two quick notes, two breaths | "Morning!" |
| Cones | 1100 to 1900 Hz | i e | in threes, never quite together | when he comes near |
| Things that get out of his way | 200 to 430 Hz | m, through plastic, wood or iron | "mm-hm" | when they say sorry (`shoved`) |
| Ducks | 270 to 380, ducklings 1450 to 1900 Hz | a, i | one quack, four peeps | when they look |

## The gags
`gags.ts` has one line for each, in seconds since the hiccup, read off the poses in `src/art/house.ts`. The first 0.3 s belong to the hiccup, except the bell in `highDoor` (0.18 and 1.02). One cue in each carries the joke. For a third of a second everybody else steps back 11 dB for it, because turning it up would only make the limiter push it down. The checker plays each visit in the real game with and without each cue: every joke must be 3 dB or more over everything else together, and the last word at least 0. While the house is `behind` or waiting, the noises for its next gag are made ready.

## Levels
All in `src/audio/mix.ts`: dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.

| small / middle / big hiccup | answer from the house | falls, gags | four steps | talk | hold hum | neighbours, at the window | the song | evening | steps |
|---|---|---|---|---|---|---|---|---|---|
| -25 / -22 / -17 | -20 | -21 | -32 | -28 | -36 to -30 | -31 | -30 to -42 | -37 | -38 |

The real game measures -17 to -19 LUFS. Before it was -14 to -15.5.

## Switches
`setOn(false)` is silence, and costs no battery. `setMusic(false)` takes away the neighbours and the song. The four steps, the hum, the hiccups and the note at the door go on.

## How it is built
`bake.ts` turns a name into samples; a worker does that ahead of time, and without one the game makes a sound every third frame. `desk.ts` is the mixer and the shelf, `index.ts` listens to the game. `evening.ts` and `board.ts` are only for measuring and for the sound board.

## Checking it
`audio.html` is the sound board. `python3 tools/audio-render.py [events|walks|games|voices|visits|neighbours|all]` renders to `/tmp/hik-audio`, then `python3 tools/audio-check.py` measures. `tests/audio.test.ts` covers what must never break.

## Only ears can settle
So far one person has listened, to the version before this one. On a phone, once more for ten minutes:
1. Is a long hold still worth it after ten minutes? Which kinds are not funny?
2. Is the small hiccup too small, or finally out of the way?
3. Do you notice the neighbours without waiting for them to stop? Which one do you want to throw something at?
4. Is it too quiet anywhere?
5. Can you tell with closed eyes when his own hiccup is coming?
6. At the door: do you hear yourself getting closer?
7. After ten minutes, do you want to turn the sound off? What made you?
