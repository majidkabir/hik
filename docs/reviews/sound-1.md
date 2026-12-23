# Sound review, round 1

**Nobody has listened to this, and neither has the reviewer.** Everything below is reading, rendering and measuring: all event, voice and walk scenes, about 7 minutes of the real game with the test player (CLUMSY, seeds 5, 6, 7, 9 and the five start distances), 48 of each hiccup, 12 of each voice. "On a phone" means after a 450 Hz high-pass. Times in ms of computing are from a shared 2-core server, not a phone.

**Verdict: does not pass.** The idea is the best thing here and nobody else has it. Six must-fix faults are open. The first one matters most: the tune opens with the first bar of "Silent Night".

| Aspect | Score | Why |
|---|---|---|
| Idea | 9.5 | A song whose last note never comes, footsteps as beat, the house knowing the end. It is the story, not decoration. |
| Melody | 5 | Good shape and range, but the hook is a carol everybody in Denmark knows. The rest is seldom heard. |
| Hiccup | 9 | Built like a real one, and it varies. |
| Voices | 7 | Well separated. The house has one take of each line, not six. |
| Hum and steps as information | 6.5 | Four steps and hum work in the street. At the door the information is drowned by our own tremolo. |
| Place variations | 8 | Five real ideas. The tune almost disappears from place 4 on, and the tempo halves in Tomorrow. |
| Gags | 6 | Good choice of noises, scored against the wrong clock. |
| Mix | 7.5 | No clipping. Hiccup is too far above place 4, and the measurement tone fights the gag. |
| Technical safety | 7.5 | Sound structure, a few gaps. |
| Code | 7 | Clear names and comments. A missing event went unnoticed, and there are no tests. |

## What is right, keep it
- **Hiccup.** Main burst 114 ms for his own (82 to 145), 151 at half, 182 at full (118 to 230). Rises in 3 to 7 ms, shuts from -6 to -20 dB in about 4 ms: that is a throat closing, not a fade. Consecutive ones differ by about 6 dB in spectrum shape.
- **G is really missing** from the written song: tune, chords, bells, lullaby, slips.
- **Voices do not overlap in pitch:** Preben 68 to 158 Hz, house 156 to 271, Hik 240 to 366 when mumbling, jogger 381 to 547, cones 1146 to 1764. Measured formants sit where the written vowels are (house 313 to 407 / 567 to 720 Hz, which is o and u in a large mouth).
- **Band stop and restart.** 20 dB down 45 ms after the hic (median), back 5 ms after the landing.
- **The climbing steps** stand 6 to 11 dB (median) above everything else in all five places. The hum is 12 dB above the rest from 0.3 s into a hold.
- **13 events in one frame** peak at -2.4 dBFS, nothing lost.

## Must fix

**1. The hook is "Silent Night" ("Glade jul").** `src/audio/song.ts`, `P1`, `P2`.
- Bar 1 is A4 (1.5) B4 (0.5) A4 (1), then F#4 long. In D that is 5. 6 5 | 3, in three: the same notes, the same dotted rhythm and the same metre as the opening of the carol.
- It is not hidden. Every run and every restart begins with it, 3 of 8 phrases are A, and B starts with the same bar. In 150 s of play the full four-note opening came **14 times**: at 1, 7, 14, 20 and 30 s, and so on.
- Change both openings. A starting point that keeps the chords and limps, long then short:
  - `P1` bar 1 `[[0, 66, 2], [2, 69, 1]]`, bar 2 `[[0, 71, 1.5], [1.5, 69, 0.5], [2, 62, 1]]`, bars 3 and 4 unchanged.
  - `P2` bar 1 `[[0, 69, 2], [2, 66, 1]]`, bars 2 to 4 unchanged.
- C and E use the same dotted neighbour figure. Give it to one of them only.
- Before it goes in, write the scale degrees of every phrase down and compare them with carols, nursery songs and national songs, Danish ones too. My suggestion has not been through that check.

**2. Gags are timed for 0.8 s, the game gives 0.35 s.** `src/audio/gags.ts`, `src/audio/board.ts` (the `gag` scenes put the tag at 0.9).
- `HOUSE.turn` is 0.35. In every logged visit the tag came 0.33 to 0.35 s after the turn.
- So the first tag cue lands on top of the house's hiccup: 2 to 18 dB **under** it in all twelve. Turn cues before that are 10 to 20 dB under.
- `straightThrough` plays its two runs of window panes at exactly the same moment (turn cue at 0.35, tag cue at 0).
- Change: tag at 0.45 in `board.ts` (0.1 + 0.35), then score all twelve again. No tag cue before 0.25. Turn cues that carry the joke (`spoon`, `slide`, `flap`, `knock`) should start or go on after 0.30. Check each against the poses in `src/art/house.ts`.

**3. `highDoor` rings at the wrong times.** `gags.ts`, story section 13, S1.
- Asked: ding 0.18 s and dong 1.02 s after the hic. Now 0.35 and 0.85.
- Change: `turn: [[0.12, 'whoosh', -5], [0.18, 'ding', 6]]`, `tag: [[0.67, 'dong', 3], [1.3, 'hSigh', -2]]`. The ding needs the extra level, because it is under the hiccup.

**4. The gift kerb stumble is silent.** `src/audio/index.ts`, `one()`, story S2.
- The event `stumble` is sent by `core/step.ts` and appears nowhere in `src/audio`. Rendered: digital silence. It happened in one of the four long games.
- Change: `case 'stumble': hit('scuff', MIX.thing - 4); break;`
- So that it cannot happen again, end the switch with `default: { const never: never = e; void never; }`, and list `holdStart` and `place` as they are now.

**5. At the door you hear a tremolo, not the beating.** `index.ts`, `startHum`, `moveHum`, `door`; `sounds.ts`, `INST.house`.
The document promises that the beating slows as he gets closer. In the last 0.4 s before the lock, four things break it:
- After 0.90 s the hum gets a 6 to 11 Hz loudness shake, and that is always the last 35 cm. The hum **alone** is modulated at 7.7 Hz (depth 0.33). The full mix shows 7.6 Hz (depth 0.21). It speeds up while the real beating should slow down.
- The hum's two oscillators are 9 cents apart. They beat with each other at 1.9 Hz, and at 3 cm one of them is 6 cents above the house.
- The house's held note has a vibrato of ±12 cents. That is wider than the 11 cm it should show.
- The porch light is 12 dB weaker than the hum, so the two can hardly beat.

Change, when `home` is true:
- `depth` and `trem` to 0. The warning is then the breath (`airGain`) and the vibration.
- second oscillator `detune` to 0
- a house note without vibrato for `tutti`
- hum and house within 3 dB of each other: `homeHum` up about 6 dB, hum down about 3

Check: the strongest modulation of the band 340 to 400 Hz must fall steadily, about 13 Hz at 64 cm, 6 at 30, 2.3 at 11.

**6. The house says exactly the same thing every time.** `src/audio/voices.ts`, `hHmm` to `hOh`.
- "Six versions of each" is true of the buffers, not of what is said. Between takes the pitch line of `hQ` differs by 0.1 semitone, `hWorry` 0.2, `hYes` 0.2, `hSigh` 0.4, and the lengths by 2 to 13 ms. Hik's mumble: 4.8 semitones and 66 ms.
- She is the second lead and has the last word. `hQ` closes `overRoof`, `spoon` and `turnsRound`, the first three doors anybody ever sees, and it also closes `otherSide` and `lace`.
- Change: at least three written lines for each, chosen with `pick`, with start and end notes ±2 semitones and lengths ±15 %. Give `spoon` and `turnsRound` another ending than `hQ`. `spoon`: `hYes` after the keys. `turnsRound`: a short dizzy `hOh`.

## Should fix

**7. In Tomorrow and after 500 m the song goes at half speed.** `src/audio/band.ts`, `start()`.
- Under 0.235 s a step, one beat becomes two steps. Steps there are 0.232 s, so a beat is 0.46 s just when the street is fastest. From 390 m a median of 2 tune notes is heard between a landing and the next stop. In place 1 and 2 it is 5 to 6.
- Change 0.235 to 0.20, and the way back from 0.26 to 0.22. The shortest step in the game is about 0.22 s. Then update the sentence "one footstep is one beat".

**8. The tune is seldom finished.** A landing gives a median of 2.6 bars. 42 % reach three.
- `lead()` is mute for the whole hold, which is 11 to 22 % of the time. Let the tune go on 12 dB softer until 0.3 s, then stop. The hum is only 12 dB clear from 0.3 s anyway.

**9. The measurement cannot be heard as a measurement.** `index.ts`, `measure`; `sounds.ts`, `twoNotes`.
- It plays 0.3 to 1.8 s after the hic, over the gag: between 3.6 dB under and 6.7 dB over the gag's cues.
- At 3 cm one beat takes 1.56 s and the tone lasts 1.5 s, so the best result in the game sounds the same as no beating at all.
- Change: play it at the landing (1.2 s), when the number is on the pavement, with the music down 8 dB, for `max(1.5, 1.6 / beats per second)` s, at most 2.6.

**10. A wrong bass note.** `band.ts`, `bassM`. In F#ø the alternate bass is root + 7 = C#, a minor ninth under the C in the chord. Use C3 (48) for `Fo`.

**11. When he sleeps, the house arrives in silence, and sings before she is there.** `index.ts`, `frame`, `moveLamp`.
- She hops in for 2.6 s (`FALL.houseIn`), phase `waiting`. Hops are only played in `behind`, and the porch light only in walking modes. The lullaby begins at 1.8 s.
- Change: while `asleep` and `house.p < 1`, five `hop` sounds, one for each hop in `house.ts`. Porch light on. Lullaby from `p = 1`.

**12. The things that say sorry do not.** Before the first touch the event is `hat`, so the bin that apologises gives a tock and a flutter. This is the picture an untouched phone shows all evening. Make a small `mmHm` in the material of the thing (`through` with `BIN`, `WOOD`, `LAMP`). It needs an event or a look at `obstacle.shoved`.

**13. Plain steps are lost in the hat's family.** On a phone they are 12 dB under the rest in places 1 and 3. In place 1 their own top band is 20 dB clear. In place 3 it is only 3 dB, because cones and relay sit there. In place 3: steps +4 dB, `relay` -4 dB.

**14. The hiccup is 30 dB above the margin.** On a phone the band there is at -47 dB and the hiccup at -17. Elsewhere the gap is 14 to 20. Take 4 dB off every hiccup in place 4.

**15. "Sorry" is one melody.** `voices.ts`, `sorry`. Key and speed change, the line does not. It plays after every fall. Write three lines in the same LONG short short LOOONG rhythm.

**16. When 44 sounds are playing, the newest is thrown away,** and that can be the hiccup. `index.ts`, `play`. The real game reached 31, so this is insurance. An artificial storm lost 100. Always let `voice` through, and stop the oldest band note instead.

**17. Work inside a frame.** Measured here: house hiccup 5.4 ms, whistle 4.3, reed 4.2, house note 3.7, talking 2.6 to 3.4 each. 40 frames in 150 s took more than 8 ms, the worst 29 (the server was busy). A phone may be several times slower, which means a dropped frame at take-off. Voices and gag noises are not rehearsed at all. Make them in `rehearse`, make the gag's cues between `behind` and the gate, or move the synthesis to a Worker. Measure on a real mid-range phone.

**18. Interruptions.** `index.ts`, `wake`.
- If the context is stopped from outside without the page being hidden (a call, Siri), nothing starts it again before the next touch. Confirmed in Chromium: still `suspended` after 0.5 s. Listen to `onstatechange`.
- `resume()` promises are not caught. On iOS a refused one is an unhandled rejection. Add `.catch(() => {})`.
- With sound switched off from the start, the first touch still makes a running context, although the comment says "off costs no battery". Do not build it until sound is on.
- The iOS session is `ambient`, so the silent switch works and other music goes on. Good. Only a device can confirm it.

**19. Code.** 35 lines are longer than 220 characters, and `index.ts` (489 lines) has plumbing, hum, door, talk and events in one closure. Split out the hum, the door and the talk. There is no test for sound: test that every event type has a case, that no note is a G, and that no tag cue starts before 0.25.

## Only ears can settle
For the owner, on a phone, 10 minutes, once without headphones:
1. Is the first hiccup funny? Is the fiftieth still fine?
2. Hum the tune an hour later. Does it make you think of another song?
3. Do you notice that the last note is missing, or does it just sound broken?
4. Can you tell with closed eyes when his own hiccup is coming?
5. At the door: do you hear yourself getting closer?
6. Is the house a "she", warm and made of wood, or only a dull hum?
7. Do the cones and the plastic sounds hurt at full volume?
8. After 15 minutes, do you want to turn the sound off? What made you?
