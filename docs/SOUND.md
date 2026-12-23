# Hik: sound

## The idea: the missing stair
There is one song. Everybody has a part of it, and **nobody ever gets to the last note.** That note is G. It is not in the tune, the chords, the bass, the bells or the singing. The tune climbs E, F sharp, and then there is a hole where the next stair should be. (A hiccup or a spoken voice may slide past it, the way he goes over the house.)

- **Hik** remembers the beginning. After about 18 s on his feet he sings phrase A, off-key, and stops before the end.
- **The band** has the middle. It has no clock: one footstep is one beat all night, in three, so with one shoe and one sock the downbeat keeps changing feet. A hiccup stops it dead. A landing is always beat one, and it comes in again slightly wrong: late bass, first note off, last bar's chord, one man alone.
- **The house** has the end, in tune. She hums phrase D one note to a hop behind the roofs, and sings it to him when he falls asleep, up to the note before the last.
- **At the door it comes together.** From the gate everybody plays phrase D, timed so that its F sharp falls when the key is 100 cm away. While he creeps they come in one by one and swell by the centimetre. Then *hic*.

What the player can use:
- **The last four steps** before his own hiccup are tongue clicks: C, D, E, F sharp.
- **Holding** is a shut mouth climbing the notes of the current chord to F sharp at full power, where it starts to shake.
- **At the door 1 cm is 1 cent.** He starts a semitone under the house and closes on her, and the beating between them slows down: 13 a second at 64 cm, 6.4 at 30, 2.3 at 11, 0.6 at 3. Nothing else may shake there: no vibrato, no tremolo. The warning is the breath through his nose. When he lands, the two notes are played once more, long enough for one slow beat.
- **Cured:** no band, no echo, both feet identical.

Everything is a mouth or an object. A throat-and-mouth model makes the voices, most of the band and the hiccups. Struck and scraped wood, iron, plastic, glass and paper do the rest.

## The song, "Trinnet der mangler"
3/4, G major without its G. `·` is the missing stair, `-` holds. Three bars and a hiccup make a phrase: the flight is bar 4.

| | Bar 1 | Bar 2 | Bar 3 | Bar 4 | Chords | Degrees |
|---|---|---|---|---|---|---|
| A | F#4 C5 - | B4 - A4 | E4 F#4 · | A4 - - | D7 Bm Am D7 | 7 4 / 3 2 / 6 7 / 2 |
| B | C5 F#4 - | B4 A4 - | C5 A4 · | F#4 - - | D7 Bm F#ø B7 | 4 7 / 3 2 / 4 2 / 7 |
| C | E5 - C5 | B4 D5 - | A4 F#4 · | E4 - - | Am Bm D7 E5 | 6 4 / 3 5 / 2 7 / 6 |
| D | D5 C5 - | A4 - B4 | E4 F#4 · | D4 - - | D7 Bm A7 D7 | 5 4 / 2 3 / 6 7 / 5 |
| E | B4 F#4 - | C5 A4 - | E4 F#4 · | C5 - - | Bm Am D7 D7 | 3 7 / 4 2 / 6 7 / 4 |

Order A B A D C E A D. Bicycle bells as they fall: D5 F#5 A5 C6 E6 (G skipped) B6.

- **The hook is a hiccup:** F sharp leaps up a tritone to C, late, on the second beat, and then finds its feet: B, A. B answers with the same hiccup going down.
- **The limp:** every first bar is short LONG or LONG short, one shoe and one sock. No dotted rhythm anywhere.
- Knocked off C, D or E before the third bar, the band starts that phrase again, once. In A and B it goes on, so that the rest of the tune is heard too.

**Is it somebody else's?** `tools/audio-tunes.py` compares every phrase, interval by interval and beat by beat, with 101 well-known openings: carols, nursery rhymes, Danish songs, drinking songs, waltzes, film and game music (typed from memory). It fails on 4 equal intervals in a row, on 3 with the same rhythm, and on 3 that are the first notes of the known tune, whatever the rhythm. With `--abc` it also searches 12,978 folk tunes (the music21 collection) for 5 in a row.

It has caught these, all gone now: "Silent Night" in the first A, Zelda's Lullaby in the second E (its first four notes), Three Blind Mice in the second C. B lost its rising tritone and its B D C A because they made people think of The Simpsons. What is left: A E F# in the middle of A is also in the middle of the lullaby, in another rhythm. A list cannot prove it: play A and B alone to people and ask.

## Voices
Wordless, so nothing to translate. One at a time. Hik and the cones stop at once when a finger goes down or the four steps begin; the others drop 14 dB. Six versions of each, never the same twice running. The house has three ways of putting every line, a few semitones and 15 % apart, and Hik has three ways of being sorry.

| Who | Pitch | Vowels | Rhythm | When |
|---|---|---|---|---|
| Hik | 200 to 440 Hz | o ø ə, behind m b l | limping, long-short | mumbles (at most every 9 s), grunts when ducking, "oh?" at the x, small "hm-HMM" after clearing something tall |
| Hik, sorry | 185 to 410 Hz | o ə ø | LONG short short LOOONG | after every fall |
| Hik, cured | D4 E4 F#4 exactly | a e i | three equal syllables | once |
| Hik, asleep | 150 to 440 Hz | ə u | snore, thin whistle | up to nine times, then silence |
| The house | 110 to 285 Hz, heard from 370 up | o u m, through timber | a board creaks, then slowly | worried when she waits, last word in the gags, sometimes after a fall |
| Preben | 75 to 165 Hz | ø a | very slow; "mm? nø-ha-ja" | breathing as you pass, friendly when woken |
| Jogger | 360 to 560 Hz | o i | two quick notes, two breaths | "Morning!" |
| Cones | 1100 to 1900 Hz | i e | in threes, never quite together | when he comes near |
| Things that get out of his way | 200 to 430 Hz | m, through plastic, wood or iron | "mm-hm" | when they say sorry (`shoved`) |
| Ducks | 270 to 380, ducklings 1450 to 1900 Hz | a, i | one quack, four peeps | when they look |

## Places
1. **Our street:** neighbours hum it behind the curtains, harmonium, somebody saying "bom".
2. **Nearly our street:** parts handed out wrong. The bass has the tune, a whistle has the bass. F natural for F sharp.
3. **The hat's family:** cones in thirds, grandmother on bass, a blinking relay, a plank.
4. **The margin:** a pencil keeps time and Hik hums when he remembers. No chords, no bass, no echo, pencil footsteps.
5. **Tomorrow:** the postman whistles it far too well, milk bottles, birds. Hik is half a beat behind.

From night 2 one player falls asleep every fourth bar in places 1 to 3.

**Tricks:** `oneEye` every note has a late double, gone while you hold. `dejaVu` two bars go round, every third time with a wrong note. `words` nobody plays, he says the notes, all on one pitch. `lean` the pitch follows the slope. `catching` has only its own sounds.

## The gags
`gags.ts` has one line for each, in seconds since the hiccup, read off the poses in `src/art/house.ts`. The first 0.3 s belong to the hiccup, except the bell in `highDoor` (0.18 and 1.02). One cue in each carries the joke. For a third of a second everybody else steps back 11 dB for it, because turning it up would only make the limiter push it down. The checker plays each visit in the real game with and without each cue: every joke must be 3 dB or more over band, hiccup and measurement together, and the last word at least 0. While the house is `behind` or waiting, the noises for its next gag are made ready.

## Levels
All in `src/audio/mix.ts`: dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.

| hiccup own / let / slip / after | door / cone | falls | four steps | talk | things | hold hum, rest to shake | tune | chords, bass | plain steps |
|---|---|---|---|---|---|---|---|---|---|
| -16 / -14 / -14 / -20 | -13 / -18 | -18 | -20 | -24 | -23 | -29 to -20 | -31 to -39 | -33 to -46 | -33 |

In the margin every hiccup is 4 dB softer. With the hat's family the steps are 4 dB louder. The music steps back 5 dB for a gag and 8 for the measurement. Then high-pass 95 Hz, limiter at -9 dB, soft roof near -1 dBFS. The real game measures -14 to -15.5 LUFS.

## How it is built
`bake.ts` turns a name into samples. A worker does that ahead of time, about 200 sounds before the first touch, and the rest when a thing comes alive; without a worker the game makes one every third frame. `desk.ts` is the mixer and the shelf, `band.ts` plays, `hum.ts` holds, `door.ts` brings everybody together, `talk.ts` speaks, `index.ts` listens to the game. With the sound off nothing is built.

## Checking it
`audio.html` is the sound board. `python3 tools/audio-render.py [events|walks|games|voices|visits|all]` renders to `/tmp/hik-audio`; `python3 tools/audio-check.py` measures pitch, beating, gags, levels and who speaks when; `tests/audio.test.ts` counts the Gs and makes sure that every event has a sound. All of this is measurement. **Nobody has listened to it yet.**

## Only ears can settle
On a phone, ten minutes, once without headphones:
1. Is the first hiccup funny? Is the fiftieth still fine?
2. Hum the tune an hour later. Can you? Does it make you think of another song?
3. Do you notice that the last note is missing, or does it just sound broken?
4. Can you tell with closed eyes when his own hiccup is coming?
5. At the door: do you hear yourself getting closer?
6. Is the house a "she", warm and made of wood, or only a dull hum?
7. Do the cones and the plastic sounds hurt at full volume?
8. After 15 minutes, do you want to turn the sound off? What made you?
