# Sound review, round 3: does it last an hour?

A new reviewer, who also repaired what he found. **Nobody has listened, me included.** Everything here is read off the code, the notes and measurements. Where I write "tiring" or "funny" it is a judgement on paper.

**How.** `tools/audio-hour.py` (new) plays an hour with the sofa bot in one save (38 to 48 runs, middle one about a minute) and counts every sound; then it measures six rendered pieces of five minutes. "Wear" is loudness times how often, more for a hard edge, a hiss or a rattle: a rough scale of my own for finding what to look at, nothing more.

**Verdict.** Before: two good rebuilds that would hold for about twenty minutes. Now: no must-fix fault open that a machine can find. Whether it is pleasant for an hour is for the owner to say.

| Aspect | Before | Now | What keeps it there |
|---|---|---|---|
| Stays fresh for an hour | 7 | 9 | The song at the door is still the most frequent melody |
| Tunes on paper | 7.5 | 8.5 | The two waltzes and the slow trumpet tune are better than the rest |
| Neighbours warm, not a computer | 8 | 8.5 | Synthesis through a wall; only ears can judge |
| What is heard most: feet, landings, small hiccup | 6.5 | 8.5 | 7,000 steps an hour stay 7,000 steps |
| Big hiccups | 9 | 9 | |
| Lids, as a reward | 9 | 9 | |
| The big one | 9 | 9 | |
| Evenings, by ear alone | 6 | 9 | `glasses`, `hurry` and `glasswater` lie closest to an ordinary one in colour |
| Door and ending | 8.5 | 9 | |
| Information is heard | 7 | 8.5 | 8 % of the counted steps rise less than 6 dB |
| Voices apart | 9 | 9 | |
| Technical | 7 | 9 | Not tried on a phone in this round |

## Must fix: found, and repaired

1. **The most frequent sounds were the hardest.** 1,667 landings an hour, one kind, starting in 0.8 ms; paper feet that hissed. Now a landing that is nothing special is a sound of its own, about as quiet as a step (`alight`, 5 dB down), both start in 4 ms, feet have eight versions, and the shoe has 16 % of its energy at 2 to 5 kHz instead of 34.
2. **Tunes came back too soon.** The same tune after 1 minute at the soonest, 8 in the middle, always from its first bar, and nobody is heard for more than five bars or so. Now each is heard from the beginning one time and from the middle the next: 32 openings; the same one after 6 to 7 minutes at the soonest, 15 to 16 in the middle.
3. **Eleven evenings were the ordinary evening with another noise in it.** See below.
4. **One melody at every other door.** 49 times an hour, always the same seven notes. Now 32 to 37 times, in three versions, and rarest at the second door, so that it belongs to those who get far.
5. **Sounds were made in the frame that needed them,** 165 times in half an hour, some of them at the door, where it matters most. Two causes: things in the street were numbered from 1 again after a fall, and taken for old acquaintances; and a full shelf threw away what is always needed. Now 37 in a whole hour, and the notes of the song are never thrown away. (Counted without a worker; a phone has one.)
6. **The four steps were covered after a door.** The gag was still being told. Now everything that is being told steps back while they are heard: 25 dB over what was there (21), the worst tenth 7 (1), 8 % by less than 6 dB (18 %).

Also: six answers from the house instead of four, at two doors in three; keys and cutlery with less glitter; a barrier's tone was weaker than the bass under it; `audio-check.py` stopped at a rare sight called `late`.

## Three tunes, written out in C

A number is a length in beats; without one it is 1.

**The best: trumpet, the slow one.** `G3½ B3½ | Cmaj7 E4(2) D4½ E4½ B4 | Am7 A4(2½) G4½ E4½ G4½ | Dm7 F4(2) E4½ F4½ C5 | G7 B4(2½) A4½ F4½ D4½ | Em7 G4(1½) F#4½ G4 B4 | A7 A4(1½) G4½ C#4(2) | Dm7 D4 F4 A4 C5 | G7 B4(3)`
One idea, a long note, a turn, a leap, and then the same a step higher. The leap lands on the sweetest note of the chord. C sharp is the one surprise, and in the right place. Easy to sing, and it stops one chord from home.

**The weakest, as it was: brass, the ländler.** `C E4(2) C4 | C G4(2) E4 | G7 F4(2) A4 | G7 D4(3) | G7 F4(2) D4 | G7 B4(2) F4 | C E4 A4 G4 | C E4(3) | F C5(2) A4 | Fm C5(2) Ab4 | ...`
Only chords taken apart: one interval in four is a step, eight leaps larger than a fourth, three of them never answered. Nothing to hum.

**The same, new.** `C G4(2) F#4½ G4½ | C E5 C5(2) | G7 D5(2) C5½ B4½ | G7 F4(3) | G7 F4(2) E4½ F4½ | G7 D5 B4(2) | C A4(2) G4½ E4½ | C G4(3) | F A4(2) G#4½ A4½ | Fm C5 Ab4(2) | C G4(2) A4½ C5½ | A7 E5(3) | Dm7 D5(2) C5½ A4½ | D7 C5 F#4(2) | G7 G4 B4 D5 | G7 F5(2)`
A small bow and a jump: it hiccups, and this is that game. Half of it moves by step, the idea comes four times, each time somewhere else, and it ends with raised eyebrows. Still below the trumpet: the third line is ordinary.

Rewritten: brass 2, choir 2, piano 2, shower 2. Repaired in a bar or two: brass 1 (began like a reel, for nine intervals), accordion 1 (its first half ended at home, and nobody gets home). First drafts of the new ones brushed against the Danish royal anthem, Drømte mig en drøm, and Hedwig; the checker caught them. All sixteen are clear of the 101 well-known tunes. Among the folk tunes the longest shared run is 8 intervals.

## Evenings

Seven had only small noises on top of the same band, four a slightly different tempo. Now a duck has the melody, the bins are the drums, the artist's musical box is running down, somebody whistles on the way to work, a wet glass, a singing saw, a clock at everybody's heels, a wash that goes round, singing from down in the hole, lullabies over a snoring bass, and a party. The first neighbour comes 5 to 8 s into such an evening, before he falls. Five instruments are heard on one evening only.

## What was good and stays

- **Loudness:** over the hour the middle moves by 1 dB; 3 s windows lie between -32 and -14 LUFS. 2 to 5 kHz holds 6 to 8 % of what a phone plays. Music 30 to 33 % of the time.
- **Silence:** 7 % of the time below -45 dB. His feet are the silence of this game. More of it would be a decision about walking, not about sound.
- **Big hiccups:** 28 kinds; none came back within eight.
- **Lids** 1, 3, 5, 8: a tone, then bass and pah, then a choir and a clap, then horns, a trumpet and a bell. The next step of the stair is always there, never the G. Level hardly rises (-20 to -19 dB); what grows is the company. That is right.
- **The big one:** from -23 dB to nothing, then -12; an ordinary big one is -15, a small one -28.
- **The end:** digital silence for as long as he holds; one G, 391.4 Hz, 7 s after the click if he holds for 2, dying by itself. Not heard anywhere before (2,197 notes of the song, none of them a G).
- **Gags:** every joke at least 4 dB over the rest.
- **Clicks:** what the detector reports is crackling paper and pencil ticks. **CPU:** about 10 ms of sound code a second here.
- **iOS:** ambient session, so the silent switch works and his podcast goes on; comes back after a call or at the next touch.

## Still open, not must-fix

- "Morning!" comes up to 1.8 times a minute on evenings with many joggers. It is information.
- `glasses` is the ordinary evening twice. Dry, but one has to be told.
- The `duck` and the `whistler` are the boldest guesses here. If either is not funny or not pleasant, take away its `lead` in `tonight.ts`; the evening still works.

## For the owner, on a phone

1. **Two times ten minutes, on two days.** When do you want to turn it off, and what made you?
2. **A row of bins.** Is the third better than the second, the eighth better than the fifth?
3. **Ducks, musical box, moon,** with closed eyes (`audio.html`, "evening ..."). Can you name them? Is the duck still funny the second time?
4. **Right after a door:** do you hear that his own hiccup is coming?
5. **The end,** with headphones and alone. Late enough, soft enough, the right note?
