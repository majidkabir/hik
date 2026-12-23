# Sound review, round 2

Against commit 2523455. **Still nobody has listened, the reviewer included.** Measured with a private, instrumented copy: all scenes, about 8 minutes of the real game (seeds 5, 6, 7, 9 from 0 m, and starts at 60, 280, 390 and 560 m), 12 takes of each house line. "On a phone" is after a 450 Hz high-pass.

**Verdict: nearly. Two must-fix faults are open.** Both are small. The six from round 1 are closed.

| Aspect | Round 1 | Now | What keeps it there |
|---|---|---|---|
| Idea | 9.5 | 9.5 | |
| Melody | 5 | 7.5 | Fault 1, and the tune is seldom finished |
| Hiccup | 9 | 9 | |
| Voices | 7 | 8.5 | The house climbs into Hik's range |
| Hum and steps as information | 6.5 | 9 | |
| Place variations | 8 | 8.5 | |
| Gags | 6 | 7.5 | Fault 2 |
| Mix | 7.5 | 8.5 | |
| Technical safety | 7.5 | 8.5 | The shelf throws away the wrong sounds |
| Code | 7 | 9 | |

## Must fix

**1. Phrase E contains the opening of Zelda's Lullaby.** `src/audio/song.ts`, `E`.
- The document names the overlap in A. That one is harmless: it lies across the middle of the lullaby's phrase, and the lengths are 1 1 2 3 against 1 3 2 1.
- The one it leaves out is worse. From its second note, E goes **F#4 A4 E4 D4**: up a minor third, down a fourth, down a tone. Those are the lullaby's first four notes. The lengths are 2 1 2 1 against 2 1 3 ½, also in three. The B before them sounds like an upbeat.
- So yes, it can be heard as that tune, and many players know it. It came once in each of two of the four long games.
- Change to `B4 F#4 - | C5 A4 - | E4 F#4 · | C5 - -`:
  `[[0, 71, 1], [1, 66, 2]], [[0, 72, 1], [1, 69, 2]], [[0, 64, 1], [1, 66, 1]], [[0, 72, 3]]`
  The chords stay. It has no three intervals in common with any of the 101 tunes in `audio-tunes.py`, and the missing stair is now approached by step, as in A and D. Run it against the ABC collection too.
- `tools/audio-tunes.py` said CLEAR. It should also fail on three equal intervals when they start at **the first note of the known tune**, whatever the rhythm. Then look at C (Three Blind Mice, first four notes, in lengths 2 1 1 2 against 1½ 1½ 3 1½). I find that one harmless, because E B follows at once.

**2. The measurement tone covers the last word of six gags.** `src/audio/gags.ts`, `src/audio/index.ts` `land()`, `src/audio/mix.ts`. This came with my own advice to play it at the landing.
- The tone starts at 1.26 s. The checker compares cues only with the bare hiccup, where everything after 1.6 s looks fine (+150 dB against silence).
- Against tone and band together, in dB on a phone, best moment of each cue:

| Gag | Cue | Now |
|---|---|---|
| `overRoof` | `hQ` 1.95, **the joke**, and the first gag anybody sees | -10 |
| `doormat` | `hSigh` 1.95 | -10 |
| `straightThrough` | `politely` 2.12, **the joke** / `hYes` 2.4 | -6 / -9 |
| `highDoor` | `hSigh` 1.7 | -8 |
| `turnsRound` | `hDizzy` 2.2 | -4 |
| `goodEvening` | `hEvening` 1.6, **the joke** | -1 |

- Change: `measure` from -23 to -26, and these cues up: `hQ` in `overRoof` +9, `hSigh` in `doormat` +9, `politely` +7 both, its `hYes` +7, `hSigh` in `highDoor` +8, `hDizzy` +5, `hEvening` +4.
- Goal: every joke at least 3 dB over everything else, every last word at least 0.
- In `audio-check.py` 5c, compare with hiccup, tone and band together. Give the gag scenes a `measure` event and a walk. They have neither now, which is why this was not seen.

## Should fix

**3. The shelf throws the ready hiccups away first.** `src/audio/desk.ts`, `put()`.
- 230 places are full after about 50 s. The oldest go first, and the oldest are the spare hiccups, because they are made first and not touched until used. In 150 s it dropped `let:0.3`, `slip`, `after`, `house:itself` and `cone`.
- They are not ordered again. The next one is then made at the moment of take-off, in the main thread, worker or not. The house's own took about 8 ms on the server.
- Change: never evict a slot that starts with `hic:`. Take the first other key.

**4. Sounds that are never made ahead.** `index.ts`, `NOTES`, `STREET`.
- Notes: `reed` 72 and 81 and `hum` 78 in place 1 (81 is needed at the first door of every run), `whistle` 81 to 87 in place 2, `cone` 81 in place 3, all of `bla`.
- Noises: `pop`, `flutter`, `squeak`, `cloth`, `boo`, `cshoe`, `sash`, `paper`, `splat`, `mmYes`, `glug`, `quack`, `peep`, `clatter`, `gong`, `chalk`, `hey`, `snore`, and the four `sorry…` of the things.
- They are made in the frame that needs them. Order each when its obstacle, pick-up or trick comes alive, and raise `SHELF` to about 300.

**5. The house speaks too high.** `voices.ts`, `home()`.
- With key and end shifts on top of the written notes, her lines now reach about 320 to 335 Hz. The document says 290. Hik mumbles from 240 to 366, so the two can be mistaken for each other.
- Change: `k = between(-3, 1)`, `end = between(-1.5, 0.5)`, and no written note over +6.

**6. The tune is still seldom heard far.** `band.ts`, `start()`.
- Between a landing and the next stop there are now 3 to 5 tune notes in the middle (5 to 6 before), because the band starts the phrase again after a stumble.
- The opening F#-C-B is in A and B, 4 of the 8 phrases in `SONG`, and with the retries it came 13 times in 150 s.
- Change: when the phrase is A or B, go on instead of starting again. Keep the retry for C, D and E.

**7. B leans on The Simpsons.** B4 D5 C5 A4 is that theme's third to sixth note, and B opens with the same rising tritone the theme is known for. The rhythm and accents differ. Not an error, but put it to people by name: play B alone and ask what it reminds them of.

**8. `audio-check.py` stops half-way** when used as the document says. `audio-render.py all` leaves out `door hic`, and 5c needs it. Add `BARE` to `hikScenes` and to `all`.

**9. `docs/SOUND.md`:** name the overlap in E instead of only A, and correct the range of the house after fault 5.

## Closed, with the number that closed it
- Silent Night is gone. No phrase shares more than three intervals with a tune in the list.
- Gags: turn cues from 0.3 s are 0 to 14 dB over the hiccup. `highDoor` rings at 0.18 and 1.02.
- `stumble` sounds, and a test asks for every event.
- Door, in motion: the pulse goes 13.5 Hz at 62 cm, 9.6 at 43, 7.8 at 34, 5.4 at 23. Theory: 13.0, 9.0, 7.3, 4.9. At a standstill at 11 cm 2.4, theory 2.3.
- The house: takes differ by 4 to 6 semitones in line and 50 to 135 ms in length. "Sorry" has three melodies.
- One step is one beat in every place and night measured. F#ø has its right bass.
- She hops in when he sleeps, with her light, and sings when she is there. Things say sorry.
- Steps in the hat's family are 7 dB clear above 2.5 kHz (3 before). The hiccup in the margin is 20 dB over the band (30 before).
- Stopped from outside, the sound comes back by itself (Chromium). Sound off from the start builds nothing.

## The new tune on paper
Range D4 to E5, a ninth, fine for anybody. The hook is right for this game: it hiccups up a tritone and comes down by step. It is harder to sing than the old one. Four of five phrases have a leap of a fourth or more in the middle, so expect people to remember the hiccup and the limp rather than the whole line. That may be enough. Only the owner's ears can say, with the eight questions already in `docs/SOUND.md`. Ask question 2 with phrases A and B alone.
