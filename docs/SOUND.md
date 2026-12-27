# Hik: sound

## What went wrong, and what it is now
The owner played for ten minutes on his phone: the hiccup "sounds funny, but after playing for 10 minutes it's not staying funny", and he got tired of the music. He was right to. There were about 20 loud hiccups a minute, all cousins, over a band that never stopped and began with the same phrase after every fall.

**A quiet street at night.** His feet, his breath, a mumble, a halyard against a flagpole. Then somebody's window with somebody practising in it. He walks past, and it is quiet again. What can be recognised comes seldom, and nobody on the street ever gets to the last note. It is played in one place only: at home (see The end).

**1.3: the quiet street is where a walk begins, not where the sound stays.** A strict review (`docs/reviews/round3-sound.md`) measured what a phone makes of all this: 3 LU under other games, half of every minute under -25 LUFS, and a thumb that gets no answer. Nothing was wrong with it; it was weak. Two rebuilds had answered "it tires me" by taking things away. So now what is heard often is clear, and still never loud: the sound is mastered for a phone, the thumb plays an instrument, everything is in one key, and there is a street to stand in (the four sections marked 1.3 below). Loud and frequent together is still forbidden, and the budget is still in force. Since phase B a band follows a good walk and falls over when he does, and the score can be heard (the two sections after the neighbours).

## The neighbours (`world.ts`, `scores.ts`, `tunes.ts`, `instruments.ts`)
The music belongs to them, not to the game. Each has an instrument, two tunes and one fault. He walks towards the window, past it and away: 7 to 13 s, then 34 to 54 s of quiet. Everybody has had a turn before anybody has another. Each tune is heard from the beginning one time and from the middle another (`fromTheMiddle`), so there are 32 openings, not 16. Another key every time, out of five (see One key), and a beat that falls in with his steps if it is nearly the same anyway. Nobody plays into the front door.

| Who | Plays | What goes wrong, alone |
|---|---|---|
| Trumpet with a cup in it | a slow one for nobody in particular; one with its collar up | the high note breaks. He looks for it further down, goes back a bar, gets it, and is so surprised that the next one is wrong |
| Kitchen radio | a foxtrot; something with a rose in its teeth | somebody leans on the dial: weather, and the orchestra has gone on without us |
| Choir, four parts | a hymn that forgot what for; a round shoulder in minor | tap, tap; one is sure of herself and a little high; tap, tap, tap |
| Accordion on a balcony | a waltz with the lamp on; one with the lamp off | a button stays down; he plays on, stops, shakes it |
| Child on a recorder | what one plays when one has decided to play it right | squeaks, tries another; somebody shows her on the piano next door |
| Brass band, far away | a march; a ländler | the drum is further away than the rest |
| Piano | a nocturne; a rag with one foot | one key is only wood. He tries it, with the ones on either side |
| Man in the shower | two ballads | runs out of air, and of words, and comes back as if nothing had happened |

**They are tunes now.** Each is 8 to 16 bars with a small idea, the idea again somewhere else, a high place and a way home that stops one chord short, over real harmony. The accompaniment is led by voice from chord to chord.

**They play like people** (`FEEL`): time gives at the end of every second and fourth bar, the middle leans forward, loud and soft follow the line, off-beats swing, breaths are heard, some notes are slid into. Every note of a tune has two takes, played in turn and never quite at the same pitch: the same recording twice in a row is how one hears a machine.

**They sound like things.** `tone.ts`: a waveform that gets brighter as it gets louder, a pitch that wanders, vibrato that waits, and a body. On top lips, bow hair, felt, buttons, bellows. Then a room with walls, and a hole in the wall.

**The payoff.** For every door he has reached in this walk one more neighbour opens a window and joins in: bass, chords, a cello line, a choir, a second voice, up to five. One after another as he comes, and they shut them again one after another; whoever began is the last. From two on, the fault does not happen: she gets the note when somebody helps her. It comes a few seconds after the door, if it has been quiet for a while. After a fall only the one who was playing anyway is left. Alone they measure -29 to -37 dB on a phone in the middle, five more bring 4 to 10 dB.

## The band (1.3; `world.ts`, `scores.ts`, `desk.ts`)
The music is the score. A walk begins on the quiet street; what he hears then is by how many doors he has reached in this walk (`STAYS` in `world.ts`):

| Doors | Quiet between two | Heard for | |
|---|---|---|---|
| 0 | 34 to 54 s | 7.5 to 13 s | as it always was |
| 1 | 14 to 22 s | 12 to 18 s | and one who joins in |
| 2 | 4 to 8 s | 16 to 22 s | from here his feet are the bass (`foot()`): the shoe plays what the chord stands on, the sock its fifth, and nobody else plays the bottom |
| 3 and more | none | all the time | a relay: it is one band now |

- **The relay.** With three doors behind him the next window takes the tune up at the next bar line, on the same home note where its own instrument lies (`keyLike`), at the same pace (`handOver`, `follow`; `perform(…, from)` writes a tune out from any bar, and `marks` says when each bar begins). The door still has the word at the door: the band stops for it, remembers the bar, and goes on from there afterwards with whoever has joined in meanwhile (`cut`, `resume`). In play that is how most tunes are handed on: a door comes every 25 s. A band plays a tune once through, and takes the one of the sixteen that has rested longest, whoever's it is.
- **More of them, a wider wall, a little louder.** One more player a door (up to five, as before), the wall in front of them opens a third of an octave a door up to 3.4 kHz (`desk.open`), +0.6 dB a door (`MIX.door`). A band that plays all the time sits 4.5 dB lower than a window that is passed once (`MIX.band`): it is a bed, and the thumb is on top of it.
- **He falls, and so do they** (`tumble`): one note each down the stair, 55 ms apart, the tuba last, all within 0.45 s, in the key that was playing, with no home note and no G (`tumbling`). Then the street is as quiet as at the beginning, and so is the next walk.
- **With the music switched off** there is no band and no neighbour.
- **Not 1.0 again:** it is earned on every walk and lost at every fall; the same tune does not come back within six minutes (`REST`), and a band that has been through all sixteen waits until one has rested; somebody clumsy has all five for 6 to 10 % of his walking; and it is never the loudest thing: the game with the band measures -15.3 LUFS, without it -16.3.

## The score can be heard (1.3; `index.ts`, `key.ts`, `feel.ts`)
This overrules `docs/V12.md` ("at most a tiny one"): the product owner decided that passing the record is the biggest moment of a walk.
- **The tally.** For everything he gets past on his feet the red pencil ticks one step higher on the lids' stair (`tick`, `lid:tick`), 0.13 s after he is past, so that pat and tick are two things; about 27 a minute, at -34.5 dB, under his feet. The stair never arrives: when it gets too high the octave below carries it on. A lid has sung already and gets no tick. A fall runs the pencil back down.
- **Every 100 m a bicycle bell**, the next of the six each time, which is a third higher (`chime`). 500 m is three bells and one who shouts, 1000 m six and two.
- **The record** (`celebrate`): everything else steps back, all six bells, three who shout "hey", each a step higher, and two bars from a trumpet and an accordion: D, F sharp, A, D, F sharp in G, the chord that wants to go home, and it stops one short (`fanfare`). In the hand: thump, tick, tick. With the music off the bells and the three stay, and nobody is at a window.
- **Last time, and the best of this round** (`line`, since 1.3 one of `GameEvent`): a pencil stroke and two ticks up the stair for where he sat down last time; three and one "hey" for the furthest of this sitting. No bell: bells are for the record.

## The end (`home.ts`, `lastnote.ts`)
Read off the pictures in `src/art/home.ts`, by the clock of `view.home`, so sound and picture cannot come apart. No events needed.
1. From 12 cm his hum and her F sharp close in on each other until they are one, and fade. At 3, 2 and 1 cm the teeth of the key pass a pin. At 0 a brass click with a whole door behind it.
2. Then digital zero, for as long as the finger is down. Not quiet: nothing, echo and street included.
3. He breathes out. The door opens, and out of it hangs, very softly, a chord of D7: F sharp, the note this whole street is stuck on. Four steps on a wooden floor. The door closes on the chord. Nearly a second of nothing again.
4. **The G.** One key, pressed slowly on an old upright with the pedal down: three strings a little apart (a slow wave of 6 to 10 s), soft felt, the strings that nobody touched ringing along, a small room, a different one for each ear. 391.4 Hz, 3 cents tired. Ten seconds, and it dies by itself. It is heard with the music switched off, too.
5. Stairs, a hat on a hook, a switch for every window that goes dark, the bed, the porch light. Night air.
6. A very small hic behind a wall (20 dB over the night, 20 under a big one), and a switch.
7. With the bin bag he has two shoes. The door falls shut. He tries the handle twice.

**Been home before** (`hik.shoes`): the piano plays the end of the song from inside, slowly, with its left hand, and this time it goes on to the G and its chord. From then on both his feet sound the same, and she hops on one sock.

## The door climbs (`house.climb`)
| Door | What is heard while he holds |
|---|---|
| 1 | one note, hers, to measure himself against |
| 2 | she hums the end of the song, with a tuba |
| 3 | and an accordion, a neighbour humming along, Hik himself. A mattress when he lands |
| 4 | and a choir, a trumpet, a recorder, a cello. "Ohhh" when he misses |
| 5 and on | nothing. Only his own breath, not even the porch light |

The second door sings at most every 300 s, the third every 200, the fourth every 120; otherwise there is only the note. So who gets far hears more of it. There are three ways to the last note but one (`ENDINGS`), in turn. Two doors running under 30 cm: she claps with her shutters. What he brings has a sound when he takes it and again when she gets it.

## Evenings (`tonight.ts`)
One line each: a stroke when it is written on the pavement (at most every 100 s), other small noises, sometimes an answer to his hiccup. Small noises alone do not make an evening, so nearly all of them change the music itself (`Mood`, `Twist`), and then the first neighbour is there within 5 to 8 s, before he falls. Five instruments are heard on one evening only.

| | |
|---|---|
| `dark` | the current dies away. No radio, no porch light; voices much closer; what it sounds like when nothing does |
| `snow` | everything below 1500 Hz, no echo, feet that creak, landings that do not |
| `turned` | the neighbours play from the end to the beginning, every note too. Left is right |
| `other` | 0.4 s after him, across the street: the same kind of hiccup upside down, and somebody else's feet. Until the first door |
| `hush` | whispering, "shh", only piano, choir and recorder, softly. He walks on tiptoe |
| `tidy` | no echo, equal feet, the neighbours exactly as printed. For 2.5 s after a hic it is an ordinary street |
| `swapped` | he hiccups like a house and walks in hops |
| `none` | nothing at all but two equal feet, until next door |
| `glasses` | everything twice |
| `ducks` | a duck has been given the melody. One quack to a note, in tune |
| `bins` | whatever is played, bin lids are the drums |
| `birthday` | everybody has come: three more at every window from the start, and clapping. A paper whistle |
| `bed` | the artist's musical box, and it is running down. His pencil rolls |
| `family` | lullabies, slowly, and the bass is snoring already |
| `hurry` | a clock ticks twice to every beat, and the neighbours try to keep up |
| `morning` | somebody walks to work and whistles the tune. Birds |
| `laundry` | the music goes round, once in 1.8 s: nearer and brighter, further and darker |
| `glasswater` | the tune on the edge of a wet glass |
| `digging` | from down in the hole: lower, darker, more echo, a spade at every second bar |
| `moon` | a singing saw, slowly, and a very wide street. It hops when he does |

In night 3 (1000 to 1500 m, `src/core/otherway.ts`) left is right too, from the moment the page stands on its edge, and nothing else is any different: no new sound, and the tunes run forwards.

## Passing by (`sights.ts`)
24 sights, each with one answer cut to its picture; nine make a small noise as they come. Rare things have their own clocks. The red pencil crosses out a wish on the pavement at 0.28 s, on her slip from 1.6 s. A row of cones that hears one another goes up a chord and away. The hammock is a lid too: ropes, and a branch that gives.

## Lids (`lids.ts`, `tin.ts`)
"The thing that kills me also throws me" has to be the best thing on the street to touch.
- **Material:** a bin is a tin drum with a spring in it, a barrier a plank held at one end, a cone rubber lips. Each has a tone that is in tune, and a rattle that is new every time.
- **The stair:** the nth lid is the nth step of a scale that has every step but the home note (A B C D E F#, no G). It starts on another step every chain. From the fifth lid the octave below comes in underneath, so it climbs for as long as he does and never gets shrill.
- **1** the lid alone. **2** a bass under it. **3** he plays the oom, and when he hangs at the top the street plays the pah. **4** a cello. **5** windows open: a choir, and somebody claps. **6** horns. **8** a trumpet that is already on the next step, and a bell.
- If a neighbour is playing, the chain is in his key, and he stops to look. With the music switched off only the lid itself is heard.
- **Back on the pavement:** his shoe, and the red pencil runs up the same stairs again, dry and quick. From 3 it underlines, from 5 somebody claps.

## Nearly (`nearly.ts`)
Each gag is a list of cues against its own clock, made of what is on the street anyway. New are a lamp post with a spring in its neck (`boing`) and two bars of a waltz in a hurry, oom pah pah, without the home note. Over a hole his feet are silent: that is the warning. She says good morning when she is announced, not when she is there, and once more when she lets go of him. Look at them with `python3 tools/audio-render.py nearly`.

## The really big one
At `big` everything is gone within 30 ms, echo and all, until he lets go (with water the street comes back after 0.2 s, very faintly). Then one of seven, dealt like cards: over the roofs, a tenor, a ball, a slide, from mountain to mountain, a ship, and getting it back for a moment. Lights go on. After 1.4 s up to four of the neighbourhood: shutter, window, dog, cough, shh, cat, clapping, cutlery, a knock. None of them again within 65 s, so after the third in a row they have gone to bed. Not at the door: there he needs the hum.

## The hiccup (`hic.ts`, `kinds.ts`)
- **Small** (his own, a tap, an aftershock): a jerk in throat and chest, short and dry. About 11 dB under a big one on a phone (it was 17): felt, and forgotten. On a lid 5 dB less still.
- **Big** (held for more than half a second): one of 28 kinds, each with its own opening, not only its own ending. Plain, squeak, double, swallowed, cork, whistle, words, in the hat, hollow, yodel, tiny after an enormous breath, croak, stutter, sneeze, slide, backwards, hinge, horse; and those that the street answers: echo, a window, a dog, a cat, a bell.
- **Rare,** each about once in 45: opera, the whole street, late, beeps, applause.
- Never the same kind twice within five, nor within a minute while another is free. Every run leans to three or four.
- At the door a short kind, and one of four answers from the house.
- **The crack comes first (1.3).** A tap, a middling one, the honest big one and every kind that begins like it start with the throat letting go: 20 ms of knock and click, for that long as loud as anything that follows, and the breath is drawn in with it (20 to 50 ms of breath used to come before anything else). From the event, with the 6 ms of the limiter in it, a tap, a full one and the one at the door are within 3 dB of their loudest after 7, 6 and 6 ms; it was 40, 65 and 110. Kinds whose joke is how they begin (the enormous breath, the sneeze, nothing at all and then) begin as they did.
- **More edge (1.3).** Nine tenths of a hiccup lay between 350 and 2000 Hz, and on a phone it was dull. His throat falls 6 dB an octave now from about 1.3 kHz, not 12 (`bite` in `dsp.ts`), and the k that shuts it lies at 3 to 4.4 kHz. The small ones stay dull: there are 14 of them a minute.

## The hold: the thumb plays an instrument (1.3; `hum.ts`, `key.ts`, `feel.ts`)
He does it 28 times a minute, so it answers at once, it says something, and it is never loud.
- **Finger down:** his lips shut on it. A pop of 50 ms (`mp`), dry and in the middle, tuned an octave and two octaves over where the hum begins. Eight takes, never the same twice running, each a little different in pitch (1.5 %), length and breath, and soft at both ends.
- **The hum is there within 40 ms** (it took 360, and a tap had none), with a little more of it for the first fifth of a second, as a plucked string has.
- **Its pitch is the power.** Three or four stairs up to F sharp (370 Hz), the note this street is stuck on. Which stairs, he decides once a walk: the same hold is the same note for as long as the walk lasts, and more hold is always a higher note. He is on the top stair at 0.81 s, a little before he is full, so the last tenth of a second says "that is all there is"; from 0.9 s it shakes. 0.85 s into a hold the pitch is the same within 9 cents on six evenings (they were 7 semitones apart).
- **Brighter as it rises:** the mouth opens from 700 to 2600 Hz. What gets louder is mostly what the open mouth lets out. Alone it measures -28.5 / -25.4 / -23.3 dB at 0.2, 0.45 and 0.7 s (it was -48, -30 and -27): at its loudest 9 dB under a full hiccup.
- **Another mouth at every hold** (lips, teeth, nose) and a few cents either way. The note is the same; he is not a machine.
- At the door nothing has changed: he is under the house by a cent for a centimetre.
- **In the hand:** where a phone can tick finely (an iPhone), the finger going down is a light tick. An Android motor is coarse, and a buzz at every press would be a nuisance, so there it is not. Coming down hard is a tick on every phone; alighting is nothing.

## The four steps
Four sounds going up before his own hiccup: four steps in a row of the stair the lids climb, in the key of whoever is playing (they were whole tones from anywhere). Tongue, knuckles or a drop of water, and another step to begin on, every walk. Everything that is being told, and a neighbour who is playing, steps back while they are heard, and so does the foot under each of them (8 dB). In 1.2 they were 25 dB over what was there, the worst tenth 7; the street is louder now, and in three minutes of play it is 22, the worst tenth 6.

## One key (1.3; `key.ts`)
Sourness tires people who cannot name it. So everything with a pitch is in the key of whatever is playing.
- **The street's own key is G:** the key of the song, whose G nobody plays.
- **A neighbour brings one of five:** G, A, B, C sharp or E (or the minor that shares its notes). In all five F sharp is a step of the scale, so the top of the hum never has to move; and none of them has a G in it but G itself, where it is the note he never gets to. He takes one that lies where his instrument does, so it is still another key every time: two to four to choose from.
- **While he plays, in his key:** the lids (as before), the four steps, the lower stairs of the hum (a semitone at most; the top stays), the six bicycle bells (moved as a set), the lights that go on after a really big one (three notes of his key, upwards), the glass after the water and the two who shout "hey" at a record (moved by as little as will do, two semitones at most).
- **Hik never hums the G.** He did: one hold in five ended on it. Now the top stair is F sharp in every key, and even shaking he stays more than half a semitone under. `tests/audio.test.ts` goes through every note the game itself can play in every key the street can be in: stairs, steps, bells, lights, glass, "hey", lids. None is a G.

## A street to stand in (1.3; `room.ts`)
Room is most of what "sounds expensive" means, and it carries quiet sounds without making them louder.
- **One room for everything, and no file.** The worker makes it like any other sound: a second and a half of what a clap would do between two rows of houses. First the house fronts, each ear its own (23 to 305 ms; the two taps that were the whole echo before are among them), then the length of the street, falling 60 dB in 1.4 s, between 400 and 3500 Hz and darker as it goes. Six tenths of it are different in each ear and four are the same in both: two ears that had nothing in common would be widest, and a phone, which adds them up, would lose most of it.
- **How much of each goes in:** things 0.12, voices 0.2, the neighbours behind their wall 0.3, and the really big one 0.4 on top: that one goes over the roofs.
- **Different in every place:** our street 1, nearly our street 1.3, the hat's family 1.1, tomorrow 0.9, and none in the margin, because paper has no echo. Evenings: none in snow or when the street is tidy, half as much in the dark, more down in the hole (1.4), and on the moon more still (1.6), and it comes round again every 0.37 s.
- **When the street holds its breath, so does the room:** before the really big one it is gone within 30 ms like everything else.
- **Wider:** feet are at a quarter left and right (they were at 0.08), and the room is not the same in both ears. Side is 12.7 dB under middle (it was 22). A phone has one loudspeaker; there the two ears add up to a softer room, and the sum is 0.25 LU under stereo. Where little happens the street is wider than where much does (the compressor lifts what rings on): in the sparsest minute we have, a beginner's first, side is 10.5 dB under middle and one loudspeaker loses 0.37 LU. Half a LU is the limit.
- A full hiccup is 40 dB down after 1.13 s (0.54), 20 dB after 0.69 (0.34).

## The song, "Trinnet der mangler" (The missing stair)
Kept for the door, from the second in a walk on, and for rare moments: he hums two bars of it (every 7 minutes), the house hums the end behind the roofs (every 5) or to him when he sleeps, and one neighbour in thirteen has heard it somewhere. 3/4, G major without its G. `·` is the missing stair, `-` holds.

| | Bar 1 | Bar 2 | Bar 3 | Bar 4 | Chords | Degrees |
|---|---|---|---|---|---|---|
| A | F#4 C5 - | B4 - A4 | E4 F#4 · | A4 - - | D7 Bm Am D7 | 7 4 / 3 2 / 6 7 / 2 |
| B | C5 F#4 - | B4 A4 - | C5 A4 · | F#4 - - | D7 Bm F#ø B7 | 4 7 / 3 2 / 4 2 / 7 |
| C | E5 - C5 | B4 D5 - | A4 F#4 · | E4 - - | Am Bm D7 E5 | 6 4 / 3 5 / 2 7 / 6 |
| D | D5 C5 - | A4 - B4 | E4 F#4 · | D4 - - | D7 Bm A7 D7 | 5 4 / 2 3 / 6 7 / 5 |
| E | B4 F#4 - | C5 A4 - | E4 F#4 · | C5 - - | Bm Am D7 D7 | 3 7 / 4 2 / 6 7 / 4 |

**The last note, G, is never played** on the street: not at a door, not by the lids, and since 1.3 not hummed, counted, rung or picked up either (see One key). Only when he gets home: see The end. At the door everybody plays D, timed so that its F sharp falls when the key is 100 cm away. Then *hic*.

**At the door 1 cm is 1 cent.** The house holds F sharp, he starts a semitone under her and closes in, and the beating slows down: 13 a second at 64 cm, 6.4 at 30, 2.3 at 11, 0.6 at 3. This works at every door, with or without the song, and with the music switched off. After 30 cm or closer the two notes are played once more when he lands.

**Is any of it somebody else's?** `tools/audio-tunes.py` compares the song and all sixteen tunes with 101 well-known openings (typed from memory). For the song it fails on 4 equal intervals in a row, 3 with the same rhythm, or 3 from the first note of the known tune. That rule forbids every scale, and is why the first tunes were no tunes; so for the neighbours it is 5 in a row, 4 with the same rhythm, or a known opening where a bar of ours begins. `--abc` searches folk tunes too: among 12,978 of them the longest run shared with a neighbour's tune is 8 intervals, or 6 with the same rhythm; the march began like a reel for 9, and was changed. A list cannot prove it: ask people.

## A quiet evening (`quiet.ts`)
One small thing every 10 to 20 s, none of them twice in 75 s: a dog, cutlery, a television through a wall, a freewheel, a moth and a lamp. Roadworks have relay, tape and chain. The margin has pencil, rubber and sharpener. Tomorrow has blackbird, pigeon, coffee and newspaper.

## The repetition budget (`budget.ts`)
It lasts the whole evening, not one run. `tools/audio-check.py` plays three evenings of 15 minutes and `tools/audio-hour.py` a whole hour, and they count:

| | At first | Now |
|---|---|---|
| Music, the song included | nearly all the time | 30 to 33 % until 1.3; with the band about half of his walking (none before the first door, 80 to 87 % of the street's own time from the third), and never the loudest thing |
| Loud hiccups a minute | about 21, one kind | about 10, 28 kinds, and 2 really big ones, 7 kinds |
| One kind of big hiccup | | at most 10 times in 15 minutes |
| The same bars of the same tune | phrase A at every restart | not within 6 minutes, usually 15 |
| The song at the door | every door | 32 to 37 times an hour, in three versions |
| Anything else that can be recognised | | about once a minute at most (six bicycles in a street: a little more) |
| Only his own body | | about 30 % of the time |

Not counted: feet, landings, small hiccups, the four steps, the pop and the hum of a hold, lids, stumbling, and mumbling, which is new every time. **What is heard most is what tires most:** 7,000 steps and 1,700 landings an hour. They have soft edges (3 to 5 ms), eight versions and little above 2 kHz. Since 1.3 they can be heard at the volume of any other game: a step is at -30.4 dB (it was at -44.7), which is still 16 dB under a full hiccup, and a landing has a pat on top. Feet have none.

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
`gags.ts` has one line for each, in seconds since the hiccup, read off the poses in `src/art/house.ts`. The first 0.3 s belong to the hiccup, except the bell in `highDoor` (0.18 and 1.02). One cue in each carries the joke. For a third of a second everybody else steps back 11 dB for it (since 1.3 what is still ringing in the street, too), because turning it up would only make the limiter push it down. The checker plays each visit in the real game with and without each cue: every joke must be 3 dB or more over everything else together, and the last word at least 0. While the house is `behind` or waiting, the noises for its next gag are made ready.

## For a phone (1.3; `desk.ts`, `mix.ts`)
- **The street comes up, the hiccups stay.** One slow compressor in front of the roof: whatever is over -26 dB is let through for 20 ms and then held at 3 to 1, and let go in 300 ms. So a crack stays a crack, and what follows it is held. What is quiet comes out 11 dB louder than in 1.2; a full hiccup comes out where it was. (The review asked for -24 dB and 2.5 to 1; this is one turn more.)
- **It only hears what a phone can play.** What is below 300 Hz goes round it, through a limiter of its own (-24 dB, 6 to 1), and starts 3 dB lower. The house's own hiccup, a tuba or the bom at the door cannot push the rest down any more: a 110 Hz tone took 3.4 dB off a quiet 1 kHz tone, and takes 0.0 now. Both ways add the same 6 ms, so nothing is later than it was.
- **A shelf of 4 dB from 2.2 kHz** in front of the compressor, for a loudspeaker the size of a coin.
- **Bodies where a phone has air.** `land`, `alight`, `sock` and `tomp` rang at 120 to 410 Hz; now at 350 to 900, with a little left below for headphones. A landing had 76 % of its energy under 350 Hz and has 9. On top of a landing a pat: 9 ms at 2.5 to 3.8 kHz that swell and fade. (Three ms with hard edges is what our own tool counts as a click, and it is right.)
- **The end is left alone.** While `home.ts` plays, everything goes out through the limiter it always had, at the level it always had, with the two taps for an echo and no room (`desk.ending`); its feet and its small hic are pinned where they were (`MIX.endStep`, `MIX.endHic`). Where the door opens, the chord hangs and the G sounds it is within 0.6 dB of 1.2.3, second by second (`tools/audio-phone.py` keeps the seven numbers). The street before it is louder now, so against the street the G is softer than it was: see the questions at the end.

## Levels
All in `src/audio/mix.ts`, in dB as a phone hears it (loudest 100 ms above 350 Hz) on the way into the master. Short knocks are held back by their peaks, and the compressor lifts what is quiet, so the second table is what comes out.

| small / middle / big / really big | answer from the house | falls, gags | four steps | lids | talk | pop / hold hum | landing | neighbours, at the window | the song | evening | steps |
|---|---|---|---|---|---|---|---|---|---|---|---|
| -31 / -26.5 / -18 / -13 | -21.5 | -21 | -30 | -23 to -19.5 | -28 | -30 / -41.5 to -37 | -33 to -26 | -31 | -30 to -42 | -35 | -34 |

Small and middle hiccups, the answers of the house and the two notes of a measurement are written lower than in 1.2 (-26, -23.5, -20, -26) so that they come out where they were: the master lifts what is quiet. A landing in the middle of a gag is 5 dB softer, so that the last word is hers.

| At the loudspeaker, alone, loudest 100 ms | 1.2.3 | 1.3 |
|---|---|---|
| a step | -44.7 | -30.4 |
| a landing / a hard one | -42.5 / -26.8 | -26.1 / -19.1 |
| the hold hum at 0.2 / 0.45 / 0.7 s | -48 / -30 / -27 | -28.5 / -25.4 / -23.3 |
| a tap hiccup | -27.5 | -25.6 |
| a full hiccup | -14.8 | -14.4 |
| 24 s of walking with no thumb (a neighbour begins in it), LUFS | -39.8 | -22.3 |

The real game measures -15.6 LUFS (it was -18.1), with 10.5 LU between the quiet and the loud tenth of its three-second windows (16.2 in the same five minutes, 14.3 over thirty), and is under -30 LUFS 3 % of the time (28). Nothing gets past -1 dBFS.

## Switches
`setOn(false)` is silence, and costs no battery. `setMusic(false)` takes away the neighbours, the band and the song; the tally, the bells and the record stay (the record without its two bars). The four steps, the pop, the hum, the hiccups and the note at the door go on, in the street's own key.

## How it is built
`bake.ts` turns a name into samples; a worker does that ahead of time, and without one the game makes a sound every third frame. `desk.ts` is the mixer and the shelf (at most 52 MB of finished sounds; what is in the street is made before notes for a neighbour who has not begun, and what may be wanted at any moment is never thrown away, `keep`), `index.ts` listens to the game. `evening.ts` and `board.ts` are only for measuring and for the sound board. Since 1.3: `key.ts` says which notes are in the key, `room.ts` makes the street (asked for first, at the rate of the sound card, and handed to the desk instead of the shelf), and the way out of `desk.ts` has two halves, above and below 300 Hz, and a third for the end.

## Checking it
`audio.html` is the sound board. `python3 tools/audio-render.py [events|walks|games|voices|visits|neighbours|bands|lids|later|all]` renders to `/tmp/hik-audio`, then `python3 tools/audio-check.py` measures (`--fast` leaves out the gags, five minutes). `python3 tools/audio-render.py hour --no-png`, then `python3 tools/audio-hour.py`: an hour on the sofa, what comes back how often, and what would wear somebody down. `tests/audio.test.ts` covers what must never break.

**How it sounds in the hand (1.3):** `python3 tools/audio-phone.py` renders five minutes of the real game and a handful of single sounds (about four minutes) and measures them the way the review did. It fails if a row fails. `told` is a target missed on purpose; the tool still holds a floor under each of them.

| | 1.2.3 | Target | 1.3 |
|---|---|---|---|
| The game, LUFS | -18.1 | -15 ± 1 | -15.6 |
| Three-second windows, quiet tenth to loud twentieth, LU | 16.2 | 9 or less | 10.5 (told) |
| Time under -30 LUFS | 28 % | under 8 % | 3 % |
| Energy at 2 to 5 kHz | 3.5 % | 10 to 14 % | 5.2 % (told) |
| Peak | -1.7 dBFS | under -1 | -1.02 |
| Landings that rise 6 dB over what was there | 45 % | 85 % | 37 % (told); by their pat, at 2 to 5 kHz: 79 % (74) |
| A tap, a full and a door hiccup within 3 dB of the loudest | 40, 65, 110 ms | 10 ms | 7, 6 and 6 ms |
| Hum 6 dB over the street 0.15 s into a hold | 9 % of holds | 80 % | 15 % (told) |
| Hum alone at 0.2 s | -48 dB | there at once | -28.5 dB |
| Pitch of the hum at 0.85 s, six evenings | 7 semitones apart | 20 cents | 9 cents |
| The four steps and the top of the hum on a step of the key | by chance | always | by construction (`tests/audio.test.ts`); measured in play in 88 % and 93 %, the rest being something else that was louder |
| A full hiccup 40 dB down after | 0.54 s | 0.9 to 1.2 s | 1.13 s |
| Side under middle | 22 dB | 12 dB | 12.7 dB |
| Mono against stereo | 0 | within 0.5 LU | 0.25 LU |
| A quiet 1 kHz tone, pushed down by a loud 110 Hz one | 3.4 dB | 1 dB or less | 0.0 dB |

**The four that were missed, and why.**
- *9 LU:* 10.5, from 16.2 in the same five minutes. What is left at the top are the gags at the door: short and loud, and a slow compressor lets short things through. One more turn (-28 dB) did not move the number. With the gags written 2 dB lower it was 9.6, but then seven of their jokes were too weak against what else sounds at the door (`tools/audio-check.py`, 5c), and the jokes come first. A tap hiccup is 11 dB under a full one, where it was 12.7.
- *10 to 14 % at 2 to 5 kHz:* 5.2 %. A hiccup is a voice, and nine tenths of it lie under 2 kHz; to get the whole game to 10 % everything would have to be 6 dB brighter still. Brightness is what tires first, and nobody here can hear. The shelf is one number (`PRESENCE` in `desk.ts`).
- *Landings, 85 %:* 37 %, as before. A landing is three times as loud as it was, but so is what it lands in: a neighbour who is playing, the hum of the next hold, the end of his own hiccup. With nothing else sounding two landings in three rise 6 dB; over a neighbour one in four does. To pass, a landing would have to be as loud as a hiccup, 28 times a minute. What it has instead is the pat, where the music is not: there 79 % rise 6 dB.
- *Hum, 80 %:* 15 %. The street before a press is not empty: half the time it is over -26 dB, with feet, a landing, the end of a hiccup. To be 6 dB over that in four holds of five the hum would have to be as loud as a full hiccup for as long as the finger is down, 28 times a minute, and that is the complaint this file begins with. It is 20 dB louder at 0.2 s than it was, and there from the first 40 ms; a note is heard at a level where a noise is not.

**The band and the score (1.3, phase B):** `python3 tools/audio-band.py` renders the neighbours with nobody to five, three falls, four walks past a record and five minutes of the game (eight minutes; `--fast` leaves the five minutes out) and fails if a row fails. What needs no render is in `tests/audio.test.ts` (`the band`, `the score`).

| | Before | Target | Now |
|---|---|---|---|
| Somebody plays, by doors reached (none / three and more) | 32 % whatever the doors (the review) | at most 35 / at least 80 % | 0 / 80 to 87 % of the time that is not the door's own in four evenings of eight minutes, 74 % in the rendered five; 50 to 61 % of all of it (told) |
| Louder with every door (a window passed, nobody to five) | +2.7 with three, +3.6 with five | +1.5 LU a door | +2.3 and +4.2: 0.3 to 1.2 a door (told) |
| Somebody clumsy has all five | | under a quarter | 6 and 10 % (three or more: 25 %) |
| The music 0.8 s after a fall | | 30 dB down | 21 to 23 dB; 36 to 42 dB at 1.2 s (told) |
| The G | | never | never, by construction |
| The record over a full hiccup, in the real game | -5.9 LU (1.2.3) | +3 LU | +3.4 (by itself +5.8) |
| The record over the street at that moment | | 8 dB | +2 to +15, middle +4.8 (told) |
| A tally tick 6 dB over the street | | 70 % | 20 %; above 2 kHz 45 % (told) |
| A tally tick by itself | | never over -30 dB | -33.1 |
| The same tune again | not within 6 min | the same | 360 s at the soonest in 62 minutes |
| The game: LUFS / three-second windows / pat of a landing / hum at 0.15 s | -15.7 / 10.3 LU / 80 % / 13 % | -15 ± 1 / 9 / 70 / 80 | -15.3 / 8.8 / 69 (told) / 9 (told) |

**Missed, and why.**
- *+1.5 LU a door:* with that the band measured -11.3 LUFS with five, as loud as the loudest gag and there half the time; no landing rose over it, and the pat was heard in half. That is loud and frequent together, the 1.0 complaint. It grows by players, by width and by a wall that opens instead, and by being there longer.
- *80 % of all walking:* the door is left exactly as it is, and nobody plays into it; on the sofa a door comes every 25 s and has the word for about 8.
- *30 dB at 0.8 s:* the tumble takes 0.45 s and the street rings for a second (`room.ts`). Dry it would pass, and sound like a switch.
- *Tally and record over the street:* the same sum as for landings. A tick 6 dB over a band would be a tick as loud as a hiccup, 27 times a minute.
- *The thumb pays a little for the band:* the pat of a landing is heard in 69 % (80), the hum early in 9 % (13). With a band playing the pat still rises in 65 %, with nobody 71 %.

## Only ears can settle
So far one person has listened, to a version before this one. On a phone:
1. Ten minutes, and then ten more the next day: when do you want to turn it off, and what made you?
2. A row of bins: is the third better than the second, and the eighth better than the fifth?
3. Three evenings, with closed eyes: the ducks, the musical box, the moon. Could you name them? Is the duck funny the second time?
4. Can you tell that his own hiccup is coming, also past a window and right after a door? Is the small one out of the way?
5. The end, with headphones, alone: does the silence make you hold your breath, and is the G late and soft enough?

Ask in passing: does any tune remind you of something? Can you hum one afterwards?

**New in 1.3, on a phone, on its own loudspeaker:**
6. At the volume of your other games: can you hear his feet? After ten minutes, do they get on your nerves?
7. The pop when your thumb goes down, 28 times a minute: pleasant, or a tic? Two minutes with the vibration on, on an iPhone: the same question for the tick.
8. Five holds with closed eyes: can you tell how high he will jump? Is one top note dull by minute ten (the stairs under it change every walk)?
9. At full volume: is anything sharp? A landing, the crack of a hiccup, the k that shuts it?
10. Is the street mud on the loudspeaker? With headphones: wide, or washed out?
11. After a hiccup the street comes back up in a third of a second: can you hear it breathe?
12. The end is exactly as loud as it was, after a street that is louder: is the G still loud enough to be heard, and still soft enough?

**New with the band and the score:**
13. Ten minutes with the music on and ten with it off: which do you put down first? Does the band feel earned, and do you want it back after a fall?
14. Is the fall of the band funny the fifth time? Is a second of street after it too long?
15. The tally, 27 times a minute: a friend or a metronome? Can you hear it climb?
16. The record: proud, or embarrassing on a bus? It is the loudest thing but the really big hiccup.
17. When a window takes the tune over: one band, or two people who happen to know the same tune?
18. His feet as the bass: can you hear that it is you?

## Silent starts on an iPhone (1.4.1)

Majid: "in ios version sometimes the game start without any voice". An iPhone may tell the page that he has left and never that he is back, or tell both in the wrong order. After a fall no page comes up, so nothing woke the sound again and the next walk was silent. Now every touch that plays also wakes the sound (`session.ts`), the app's own `resume` is listened to (`phone.ts`), and `pulse.ts` watches the card itself: one that stays interrupted is asked again and replaced at the next touch, and one that says it runs while its clock stands still is shaken and then replaced. The silent switch still silences the game; that is on purpose.
