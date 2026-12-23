# Hik: sound

## The idea: the missing stair
There is one song. Everybody has a part of it, and **nobody ever gets to the last note.** That note is G. It is not in the tune, the chords, the bass, the bells or the singing. The tune climbs E, F sharp, and then there is a hole where the next stair should be. (A hiccup or a spoken voice may slide past it, the way he goes over the house.)

- **Hik** remembers the beginning. After about 18 s on his feet he sings phrase A, off-key, and stops before the end.
- **The band** has the middle. It has no clock: one footstep is one beat, in three, so with one shoe and one sock the downbeat keeps changing feet. A hiccup stops it dead. A landing is always beat one, and it comes in again slightly wrong: late bass, first note off, last bar's chord, one man alone.
- **The house** has the end, in tune. She hums phrase D one note to a hop behind the roofs, and sings it to him when he falls asleep, up to the note before the last.
- **At the door it comes together.** From the gate everybody plays phrase D, timed so that its F sharp falls when the key is 100 cm away. While he creeps they come in one by one and swell by the centimetre. Then *hic*.

What the player can use:
- **The last four steps** before his own hiccup are tongue clicks: C, D, E, F sharp.
- **Holding** is a shut mouth climbing the notes of the current chord to F sharp at full power, where it starts to shake.
- **At the door 1 cm is 1 cent.** He starts a semitone under the house and closes on her. The beating slows down: 64 cm is 13 a second, 11 cm is 2.3, 3 cm is 0.6. `measure` plays the interval back.
- **Cured:** no band, no echo, both feet identical.

Everything is a mouth or an object. A throat-and-mouth model makes the voices, most of the band and the hiccups. Struck and scraped wood, iron, plastic, glass and paper do the rest.

## The song, "Trinnet der mangler"
3/4. `·` is the missing stair, `-` holds. Three bars and a hiccup make a phrase: the flight is bar 4.

| | Bar 1 | Bar 2 | Bar 3 | Bar 4 | Chords |
|---|---|---|---|---|---|
| A | A4. B4 A4 | F#4 - D4 | E4 F#4 · | A4 - - | D7 Bm Am D7 |
| B | A4. B4 A4 | C5 - B4 | A4 · F#4 | D#4 - - | D7 Am F#ø B7 |
| C | B4. C5 B4 | A4 - E4 | F#4 · A4 | B4 - - | Bm Am D7 B7 |
| D | D5 C5 A4 | B4 - F#4 | E4 F#4 · | D4 - - | D7 Bm A7 D7 |
| E | D#5. E5 D#5 | B4 - A4 | B4 C5 A4 | · F#4 - | B7 E5 Am D7 |

Order A B A D C E A D. Bicycle bells as they fall: D5 F#5 A5 C6 E6 (G skipped) B6.

## Voices
Wordless, so nothing to translate. One at a time. Hik and the cones stop at once when a finger goes down or the four steps begin; the others drop 14 dB. Six versions of each, never the same twice running.

| Who | Pitch | Vowels | Rhythm | When |
|---|---|---|---|---|
| Hik | 200 to 440 Hz | o ø ə, behind m b l | limping, long-short | mumbles (at most every 9 s), grunts when ducking, "oh?" at the x, small "hm-HMM" after clearing something tall |
| Hik, sorry | 185 to 410 Hz | o ə ø | LONG short short LOOONG | after every fall |
| Hik, cured | D4 E4 F#4 exactly | a e i | three equal syllables | once |
| Hik, asleep | 150 to 440 Hz | ə u | snore, thin whistle | up to nine times, then silence |
| The house | 155 to 280 Hz, heard from 370 up | o u m, through timber | a board creaks, then slowly | worried when she waits, last word in the gags, sometimes after a fall |
| Preben | 75 to 165 Hz | ø a | very slow; "mm? nø-ha-ja" | breathing as you pass, friendly when woken |
| Jogger | 360 to 560 Hz | o i | two quick notes, two breaths | "Morning!" |
| Cones | 1100 to 1900 Hz | i e | in threes, never quite together | when he comes near |
| Ducks | 270 to 380, ducklings 1450 to 1900 Hz | a, i | one quack, four peeps | when they look |

## Places
1. **Our street:** neighbours hum it behind the curtains, harmonium, somebody saying "bom".
2. **Nearly our street:** parts handed out wrong. The bass has the tune, a whistle has the bass. F natural for F sharp.
3. **The hat's family:** cones in thirds, grandmother on bass, a blinking relay, a plank.
4. **The margin:** a pencil keeps time and Hik hums when he remembers. No chords, no bass, no echo, pencil footsteps.
5. **Tomorrow:** the postman whistles it far too well, milk bottles, birds. Hik is half a beat behind.

From night 2 one player falls asleep every fourth bar in places 1 to 3.

**Tricks:** `oneEye` every note has a late double, gone while you hold. `dejaVu` two bars go round, every third time with a wrong note. `words` nobody plays, he says the notes, all on one pitch. `lean` the pitch follows the slope. `catching` has only its own sounds.

## Levels
`MIX` in `src/audio/index.ts`: dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter.

| hiccup own / let / slip / after | door / cone | falls | four steps | talk | things | hold hum, rest to shake | tune | chords, bass | plain steps |
|---|---|---|---|---|---|---|---|---|---|
| -16 / -14 / -14 / -20 | -13 / -18 | -18 | -20 | -24 | -23 | -29 to -20 | -31 to -38 | -33 to -44 | -33 |

Then high-pass 95 Hz, limiter at -9 dB, soft roof near -1 dBFS. The real game measures -14 to -15.5 LUFS.

## Checking it
`audio.html` is the sound board. `python3 tools/audio-render.py [events|walks|games|voices|all]` renders to `/tmp/hik-audio`, `python3 tools/audio-check.py` measures pitch, beating, levels, who speaks when, and counts the Gs. `games` is the real simulation with the test player. All of this is measurement. **Nobody has listened to it yet.**
