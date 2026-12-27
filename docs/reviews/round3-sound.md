# Hik 1.2.3, round 3: sound review

Strict reviewer, new to this sound. **I cannot hear, and nobody here can.** Everything below is measured from renders or read from `src/audio`. Where only ears can decide, it says so. Comparisons with other games come from how those games are known to be built, not from measurements made here.

**What I rendered** (all in `/tmp/rev-sound`, nothing in the repo was changed): 30 minutes of the real game with the sofa bot in six pieces of five minutes (`hour/`, the one long render), every single event (`events/`), holds, lids, voices and big hiccups (`act/`), neighbours, doors and an empty street (`mus/`), a first run, the homecoming and two evenings (`more/`), the hold with six seeds (`hum1` to `hum6`). Scripts in `py/`. Levels are dBFS of the mono sum; "on a phone" is after a 350 Hz high-pass; LUFS is BS.1770.

## Verdict

Each sound is made with more care than in most games. The sum is quiet, dark, mono, dry and without music, and almost nobody will notice it. Two rebuilds answered "it tires me" by taking things away. The team has a precise instrument for what annoys (`budget.ts`, the wear table in `audio-hour.py`) and none for what pleases, so every round has moved towards silence. On paper it is a radio play. In the hand it is a game that hardly answers the thumb.

The 9s of the last review measured the paper. These measure the phone.

## Scores

| # | Aspect | Score | Evidence |
|---|---|---|---|
| 1 | Action feedback | **4** | A finger going down gets no sound and no vibration. The hum is 2.8 dB over the street at 0.3 s and 5.6 dB at 0.5 s, so it can be heard in 48 % of holds; 36 % of the bot's holds are over before it begins. Its pitch says nothing about power: 0.85 s into six holds it stood anywhere from 294 to 441 Hz (`hum.ts` picks a new key and new stairs every time). Letting go: the tap hiccup is within 3 dB of its peak after 40 ms, the full one after 65 ms, the door one after 110 ms. A landing has 76 % of its energy below 350 Hz, peaks at -23 dBFS, and rises less than 6 dB over what is there in about 55 % of landings. A near miss sounds at most once in 45 s, at -30 LUFS. Lids (8 on their own) and falls are clear and different from each other. |
| 2 | Character | **6** | The owner said of 1.0 that it sounds funny, and the repertoire is wide now: 35 kinds of big hiccup in 30 minutes, none more than 21 times. But there is no signature. The hiccup heard most (14 a minute) is built to be forgotten (`small()`: "nothing to remember"), the ones worth remembering never come twice running, and his voice has 0 % of its energy above 2 kHz (mumble, sorry, proud): on a phone, a hum behind a hand. A child can imitate "hic"; nothing else comes back often enough to learn. Whether he is lovable: ears. |
| 3 | Music | **3** | Something pitched sounds 32 % of the time. A neighbour alone measures -28 to -31 LUFS with 99 % of his energy below 2 kHz, is heard for 7.5 to 13 s, stops in the middle of a phrase, and the same tune returns after 15 minutes: nothing can be learned, so nothing can be hummed. The one build that exists is good (+3.6 LU with three more neighbours, +7.1 with five; the lid stair), but it lives inside those ten seconds and is lost at every fall. The six five-minute pieces are the same piece: -18.1 to -18.7 LUFS, the same spectrum, the same events a minute. Metre 300 sounds like metre 30. |
| 4 | Staying fresh | **7.5** | The strongest part. 253 kinds of sound in 30 minutes, 28 tune openings and none more than three times, the same big hiccup again after 125 s in the middle. What does come back: the twelve door jokes in a fixed round, each 5 to 7 times in 30 minutes with the same cues, and they are the loudest thing in the game (-11 to -17 LUFS); "Morning!" 37 to 65 times; the four climbing steps 253 times, 23 dB over the street; and cue lists walk round the budget (gasp 63 times with a middle gap of 5 s, against 45 s in `index.ts`). New sounds per five minutes: 197, 24, 11, 8, 5, 8. From minute 10 it is about one new small noise a minute. |
| 5 | On a phone speaker | **4** | -18.1 to -18.7 LUFS, 2 to 4.5 LU under other games, and the number flatters: the middle moment is -24.7 LUFS, 28 % of the time is under -30, and 24 s of plain walking measure -39.8. The range is 14 LU (3 s windows from -28.9 to -14.6): whoever turns it up to hear his feet gets the door joke at -2 dBFS. Only 18 to 22 % of the energy is below 350 Hz, so little is lost as a whole, but the landing (76 %), the sock, the thud of a fall (37 to 56 %) and the bass under the lids are. Of what a phone can play, 79 % sits between 350 and 1000 Hz; 2 to 5 kHz, where a phone is clearest, holds 3.5 to 4.5 %. The limiter has almost nothing to do (0.15 % of samples over -6 dBFS; with everything 4 dB higher it would still be 1 %): those 4 dB are simply not used. |
| 6 | Synthesis quality | **6** | Better models than most web games have: a throat with formants, bodies that ring, players who breathe and have two takes. But it is served mono (left and right correlate 0.99, side 22 dB under middle), dry (two echo taps at 127 and 291 ms; a full hiccup is gone after 0.33 s) and dark (instruments are made at 24 kHz and filtered again; 1 % of the game's energy is above 5 kHz). The crudest sound in the game is the one under the thumb: the hum is two detuned oscillators through a low-pass. |
| 7 | Sound and picture | **5** | Sound and vibration are sent at the touch itself (`session.ts`, `react()`), and the end is read off the picture's own clock: right. But every sound is about 6 ms late through the limiter's look-ahead before the phone adds its own, the body of a hiccup comes 40 to 110 ms after the event, a landing has no vibration, and menus and buttons are silent. The big moments are small on purpose: a record is chalk and "hey" at -20.6 LUFS, 4 LU under an ordinary full hiccup (V12.md: "at most a tiny one"); 100 m is a hat at -37 dB; a new evening is one noise at -29 dB. Getting home is worthy of the moment, and hardly anybody gets there. |
| 8 | Silence and dynamics | **5** | Twice silence is used as well as in any game: everything gone within 30 ms before the really big one, and the end. But a drop from -28 dBFS of hum to nothing cannot be heard as a drop on a phone, because the street was nearly silent already. The ordinary state is not quiet used as a tool, it is absence: a flat line in `mus/place-1-alone.png`. The 14 LU between street and door were not shaped by anybody; they are what was left when things were turned down. |
| 9 | Overall | **4** | A stranger would not say it sounds great. He would not mention the sound, or he would check whether it is on. |

## Why the owner is still unhappy

**1. It does not answer his thumb, and it is thin on his phone.** (most likely)
He presses: nothing. He lets go: 12 times a minute a small "hk" at -24 dB, 9 times a real hiccup that swells for 65 ms where it should crack. He lands: nothing to hear, nothing to feel. In between, feet at -41 dBFS. At the volume he uses for everything else, half of every minute is under -25 LUFS; at the volume where he can hear it, the door shouts. No sparkle (1 % above 5 kHz), no weight (a phone has none), no room. He would say "weak", not "wrong".

**2. There is no music any more, and nothing gets better when he does.**
In 1.0 he tired of "that music". The answer was to put it behind a wall for ten seconds in every fifty. What is left cannot be hummed, does not follow the play, and does not know whether this is metre 30 or 300. A good walk and a bad one sound the same until the door. The record he has just broken is quieter than a hiccup.

**3. It all comes out of one small box.**
Every voice is the same throat with nothing above 2 kHz, every knock the same family of ringing modes, all of it in the middle, all of it dry. 253 kinds on paper may be five to the ear. This is the reason I can prove least: only ears can say whether Hik is a little man or a speech chip. The picture `act/voice-mumble.png` shows flat, even harmonics and two steps of level, no glide.

**Behind all three: the method.** The wear table counts loudness times frequency. It can only say "less". SOUND.md says: "So far one person has listened, to a version before this one." The five questions at its end have never been asked. The cheapest step is not in the list below: ask the owner what he meant. One word is enough.

## The next level

The quiet street stays, as where a walk begins and not as where it stays. What is frequent becomes information and reward instead of small. PRODUCT.md allows it: what is heard more than once a minute must be "silent, tiny or information".

Ranked by gain over work.

### 1. Master it for a phone (half a day)
- **Hears:** at the volume of any other game, feet, landings and the hum are there, and the door no longer jumps out.
- **Plays longer because:** nobody stays with what he must strain to hear, or ride the volume for.
- **Build:** `mix.ts`: step -38 to -31, land -38 to -29, hum -36 to -28, world -33 to -28, breath and evening +5, master -2.5 to +1. Hiccups and gags stay where they are: they were the 1.0 complaint. `sounds.ts`: `land`, `alight`, `sock`, `tomp` get their body an octave up (modes from 120 to 410 Hz moved to 350 to 900) and a 3 ms tick at 2.5 to 4 kHz. `hic.ts`: `tilt` 5200 to 7000 in `gulp`, the `k` stop up to 3 to 5 kHz. `desk.ts`: a slow compressor in front of the limiter (-24 dB, 2.5:1, 20 ms, 300 ms).
- **Check:** `audio-hour.py`: -15 ± 1 LUFS; 3 s windows within 9 LU (now 14); under -30 LUFS less than 8 % of the time (28); 2 to 5 kHz 10 to 14 % (4); a landing rises 6 dB or more in 85 % of cases (45); the joke-cue check still passes; peaks under -1 dBFS.
- **Ears:** at full volume on the phone's own speaker, is it sharp? After ten minutes, do the feet get on his nerves?

### 2. The thumb plays an instrument (one day)
- **Hears:** finger down is a small "mp" at once. The hum slides up like a swanee whistle, always the same pitch for the same power. Letting go cracks in the first millisecond. Feet come down with a pat, and the phone ticks.
- **Plays longer because:** this is what he does 28 times a minute. When pitch means power he can jump by ear, and gets better at it: skill that can be heard.
- **Build:** `index.ts` `case 'holdStart'`: a 25 ms lip pop (new `mp` in `sounds.ts`: strike at 600 and 1200 Hz, 1 ms attack, noise at 2.5 kHz). `feel.ts`: `tick()` on `holdStart` and on a `land` over 0.45. `hum.ts`: take out the `there` fade (in within 40 ms instead of 360), choose `key` and `stairs` once a run in `counting()` and not at every hold, open `bright` from 700 to 2600 Hz with power. `hic.ts` `plain()` and `small()`: chest strike and stop at t = 0 with the breath after them (now 20 to 50 ms of breath come first).
- **Check:** within 3 dB of its peak after 10 ms or less (now 40, 65, 110); hum 6 dB over the street at 0.15 s in 80 % of holds (now 9 % at 0.1 s, 36 % at 0.3 s); pitch at 0.85 s the same within 20 cents through a run (now 7 semitones apart). Both belong in `tests/audio.test.ts`.
- **Ears:** A against B. Is the pop at 28 a minute pleasant or a tic? Is one fixed stair dull by minute ten (that is why it was made random)?

### 3. A band that follows a good walk, and falls over when he does (two days)
- **Hears:** the first hundred metres are today's quiet street. After the first door the neighbour does not stop when he has passed: the next window takes the tune up where it was. One more player for each door, the wall opens, his feet become the bass. He falls: the band tumbles down the stair in half a second, the tuba last. Quiet again.
- **Plays longer because:** the music is the score. He hears how well he is doing, loses it when he falls, and wants it back. It is the only one of the seven that makes metre 300 different from metre 30.
- **Build:** the parts exist. `world.ts`: `QUIET` and `PASS` become functions of `doors` (0: as now; 1: 14 to 22 s quiet, 12 to 18 s heard; 2: 4 to 8 and 16 to 22; 3 and more: a relay, the next player begins at the bar where the last one stopped, same key and beat, so the bar index lives in `world` and not in `part`); +1.5 dB a door. `scores.ts` `perform()` already writes bass, chords, cello, choir and a second voice for up to five. `desk.ts`: `wall` from 2100 Hz up a third of an octave a door, to 5 kHz. `index.ts` `fall()`: in place of `hushSong(0.16)` a run down `STAIR`, one instrument leaving every 80 ms; then `world.alone()` as now.
- **Not 1.0 again because:** it is earned on every walk, begins with another of 32 openings, and is lost at every fall. The bars budget (not within 6 minutes) stays.
- **Check:** music share by doors reached in the walk: with none at most 35 %, with three at least 80 %; +1.5 LU or more a door; with the clumsy bot the full band less than a quarter of the time; no G (existing check); 0.8 s after a fall the music is 30 dB down.
- **Ears:** the big question. Ten minutes with it and ten without: which one does he put down first? Is the collapse funny the fifth time?

### 4. The score can be heard (one day; needs the product owner, because V12.md says "at most a tiny one" for 100 m and the record)
- **Hears:** for every thing he clears the red pencil ticks one step higher on the stair the lids use. Every 100 m a bicycle bell, a third higher than the last. Passing his record: all six bells, three "hey"s, two bars from whoever is at a window ending on F sharp, and thump, tick, tick in the hand. A fall runs the pencil back down.
- **Plays longer because:** "am I beating myself" is why anybody plays an endless game, and today he must read a number to know.
- **Build:** `index.ts` `passes()`: a thing is cleared when its far edge is behind him and he has not fallen (read off the view as `talk.landed` does; no change in core). New `lids.tally(n)`: `slotFor('tick', …)` with `stairs()` at `MIX.count - 4`. `case 'record'`: `ring(0…5)` 70 ms apart at `MIX.bells + 3`, `desk.spotlight(0.6)`, `out.note` trumpet and reed on D, F sharp, A, D, F sharp in `world.key`, `hey` three times at rates 0.9, 1 and 1.12. Hundreds: `ring(hundreds % 6, MIX.bells - 3)` in place of the hat at -37. `feel.ts`: a record is thump, tick, tick.
- **Check:** the record 3 LU over a full hiccup and 8 dB over the street at that moment in the real game; a tally tick 6 dB over the street in 70 % of cases and never over -30 dB; no G.
- **Ears:** is the tick a friend or a metronome? A loud record: proud, or embarrassing on a bus?

### 5. One key for everything (half a day)
- **Hears:** the four steps before his own hiccup, the hum, the water and the bells belong to the tune that is playing, as the lids already do. He will not know why it sounds better.
- **Plays longer because:** sourness tires people who cannot name it. Effects that are in key do not wear.
- **Build:** `index.ts` `counting()`: `key` from `world.key` and not from `rnd()`; `song.ts` `climb()` on four steps of `STAIR` (`lids.ts`) and not on whole tones; `hum.ts`: `key` from `world.key`; `glug`, `pane`, `hey` moved by `rate` to the nearest step.
- **Check:** pitch (`f0` in `audio-check.py`) of the steps, the top of the hum and the pick-ups within 20 cents of a step of the key while a neighbour plays: always (now by chance).
- **Ears:** none before. Afterwards: does anything sound more like music?

### 6. A street to stand in (half a day)
- **Hears:** the hiccup rings down the street and comes back from both sides, neighbours are left or right, the big one really goes over the roofs. On the phone's own speaker: a longer, softer end to everything.
- **Plays longer because:** room is most of what "sounds expensive" means, and it carries quiet sounds without making them louder.
- **Build:** `desk.ts`: one `ConvolverNode` fed by sends from `fx`, `voice` and `music` (0.08, 0.14, 0.2; the big one 0.4). Its impulse is made in `bake.ts` (`'room:1'`): two channels of different noise falling 60 dB in 1.1 s, 400 to 3500 Hz, today's two taps in front. About 100,000 samples made once in the worker, no file. Per place and evening through `room()`: none on paper and in snow, long on the moon. Steps at ±0.25 instead of ±0.08.
- **Check:** a full hiccup 40 dB down after 0.9 to 1.2 s (now 0.33); side 12 dB under middle (22); the mono sum within 0.5 LU of stereo, because a phone speaker is nearly mono; the joke-cue check still passes.
- **Ears:** mud on the phone speaker? With headphones: wide, or washed out?

### 7. A real throat (half a day, and ten minutes of the owner)
- **Hears:** Hik's small hiccup, his "oh?" and his sigh are a person, played a fourth higher. At once he is somebody.
- **Plays longer because:** people forgive a character anything. They tire of a device.
- **Legal and possible:** nothing usable is on this machine. The only recordings are `/usr/share/sounds/sf2/TimGM6mb.sf2`, GPL-2, which cannot go into an App Store app, and nothing can be downloaded. The owner's own voice is his: one minute of hiccups, hums and "oh"s in a voice memo, sent as a file. `ffmpeg` is here: cut, level, mono 22 kHz MP3 at 64 kbit/s. Thirty clips of 0.4 s are about 100 KB; the build goes from 1.3 to 1.4 MB.
- **Build:** `public/hik.mp3` and a table of offsets. `desk.ts`: `decodeAudioData` once after `unlock()`, the slices `put()` on the shelf as `hic:small#…` and `kit:ohq#…`, so nothing else changes. Synthesis stays as the fallback and for the big kinds, which can later send the real clip `through()` the hat, the bottle and the room.
- **Check:** size; every clip through `level()`; share above 2 kHz; eight takes or more of the small one, never the same twice running (the desk does that already).
- **Ears, and only ears:** does he want to hear himself? Do real and made hiccups sound like one man?

### Before building all of it: ten minutes of his ears
Put 1 and 2 behind a switch (`?b`) and ask, on his phone, on its own speaker:
1. What made you say "sounds"? One word.
2. At the volume of your other games: can you hear his feet?
3. A or B: which thumb feels better after two minutes?
4. Five holds with closed eyes: can you tell how high he will jump?
5. Is Hik's voice a little man or a machine?
6. When did you last notice the music, and did you miss it?

## Leave exactly as it is

- **The end** (`home.ts`, `lastnote.ts`): nothing at all for as long as the finger is down, then one G. And the rule that the G is heard nowhere else.
- **The lids** (`lids.ts`, `tin.ts`): the stair without its home note, the oom and the pah, more company the longer the row. It is the model for 3 and 4.
- **The really big one:** everything gone within 30 ms, one of seven, then the street's opinion.
- **The door:** 1 cm is 1 cent, and more of the song for whoever gets further.
- **`kinds.ts` and `budget.ts`:** keep the budget. Give it a twin that counts what is gained.
- **How it is built:** no sample files, everything made fresh in a worker, 10 ms of sound code a second, sound sent at the touch itself, the ambient session on iPhone, the two switches.
- **The sixteen tunes as written,** and voices without words. Change where and how long they are heard, not the notes.

## Small faults found on the way

1. **Hik hums the G.** `hum.ts`: `key = pick([-4, -2, 0, 1, 3])` on stairs that all end on 66. With `1` the top stair is 67: G4, 392 Hz, held for as long as he shakes, in one full hold of five (by reading; measured in passing at 390 Hz with seed 2). The check for "never played" counts only the notes of the song. Take the `1` out.
2. **The four steps are in a key of their own** (`counting()`: `rnd()`), also when a neighbour is playing, and so is the hum. See 5.
3. **Without a worker** the worst frame of sound code is 209 ms in `home`, 154 ms in `door number 4`, 66 ms in play, and 17 to 27 sounds every five minutes are made in the frame that needs them. A phone has a worker; nobody has measured it there. Put the `late` count and `ctx.outputLatency` into the `?fps=1` line of PHONE-TEST.md.
4. **Clicks:** the detector reports two or three per five minutes; five of the nine I looked at sit within half a second after a door joke changes `place` (`desk.room()` moves filter and echo at once). Ears.
5. **The limiter listens to bass a phone cannot play:** the house's own hiccup has 42 % below 300 Hz, the high-pass in front of the limiter is at 95 Hz.
6. **"Morning!"** is still 1.2 to 2.2 a minute, in bursts 3 to 6 s apart.

## Numbers

| | |
|---|---|
| 30 minutes of play | -18.1 to -18.7 LUFS; middle moment -24.7; 28 % under -30, 48 % under -25, 6 % over -14; 3 s windows 10/50/95 %: -28.9 / -21.9 / -14.6; peak -1.6 to -2.0 dBFS |
| Spectrum | under 350 Hz 18 to 22 %; 350 to 2000 Hz 73 to 78 % (350 to 1000 alone 64 %); 2 to 5 kHz 3.4 to 4.5 %; over 5 kHz 0.9 to 1.1 % |
| Stereo | L/R correlation 0.989; side 21 to 22 dB under middle |
| Walking, no thumb, 24 s | -39.8 LUFS, peak -18.3 dBFS |
| Tap hiccup | peak -12.3, loudest 100 ms -25.9 dBFS, -30.2 LUFS; within 3 dB of peak after 40 ms |
| Full hiccup | peak -9.9, loudest 100 ms -14.8, -16.3 LUFS; 90 % at 350 to 2000 Hz; within 3 dB after 65 ms |
| Landing | peak -22.9, loudest 100 ms -36.7; 76 % under 350 Hz; in play -30 to -33 dB on a phone |
| Steps | loudest 100 ms -41.4 dBFS; in play 4.3 dB over what was there |
| Hum, in play | 0.1 s: -40.4 dB, heard in 9 % of holds; 0.3 s: -31.4, 36 %; 0.5 s: -27.1, 48 %; 0.8 s: -24.8, 61 % |
| Record | -20.6 LUFS; in play -23.2 dB against -17.3 for a full hiccup and -14 at the door |
| Neighbour | alone -28.2 to -31.4 LUFS, peak -16 to -18; with three -24.6; with five -21.1 |
| Door 4 / home | -14.6 LUFS, peak -2.6 / -23.0 LUFS, peak -5.3 |
| Events a minute | steps 132 to 151, holds 25 to 31, landings 28 to 31, doors 2.0 to 2.6, falls 0.2 to 0.4 |
| The team's own tool, 30 min | 8 runs, middle 175 s; music 32 %; wear 589, of it 53 % feet, landings, small hiccups and the four steps; same tune after 8 minutes at the soonest, 15 in the middle |

The sofa bot walks for nearly three minutes at a time and reaches a door every 25 s. A person falls sooner, so he hears fewer doors, fewer neighbours together, and more of the empty street than these numbers show.
