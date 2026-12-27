# Hik: staying fun

A plan in three waves. Numbers marked **measured** come from simulated players on the real game code; "prototype" means a throwaway copy of `src/core` with the wave 1 rules in it. Simulated players tell us about density, variety and fairness. They cannot laugh. Everything about delight below is a judgement, and needs thumbs.

Players used: **clumsy** (`CLUMSY` in `bot.ts`) and **practised** (reaction 0.2 s, shaky 0.03, lapse 0.02 by 0.28, brave).

---

## 1. Where the fun leaks out

**The first ten seconds of the idea are superb. The second hundred runs are the first run again.** In order of damage:

1. **He has seen it all.** Leaving the excuse line out, 79 % of a clumsy player's runs after the 25th hold *nothing* he has not met in the last ten runs. For a practised player it is all of them. Jokes were the engine, and there are about 60 of them.
2. **Every run has the same beginning.** The first 25 seconds share 60 % of their things with the run before. Our street, the thinnest place (2 things in 10 s, three kinds), takes 26 % of all playing time. The best places are behind it: one clumsy run in three gets to The hat's family, one in six to Tomorrow. The best jokes are shown to the people who need them least.
3. **There is one thing to do with a hiccup: survive.** Nearly every thing has two or more holds that work, but all of them end the same way, so there is nothing to choose. A practised player walks more than 5 times as long as a clumsy one and does nothing different: near misses 1.2 a minute against 0.8. Skill buys metres and nothing else.
4. **The best rule stops halfway.** "Hold longer, fly higher" ends at 0.90 s. From there to 1.35 s is the most exciting moment in the game, and it pays nothing except at the door.
5. **Long empty waits.** 47 % of the time is spent in gaps of over 4 s without a touch. Gaps are random, so they are neither rhythm nor rest.
6. **Dull deaths.** 31 % of clumsy falls are over a kerb 20 cm high. Nobody will ever tell anybody about that.
7. **The door is the best ten seconds, and it never grows.** Door 9 is door 1.

What keeps the great one-button games alive for years, and what we take from it: a move that means more the better you are at it; the thing that kills you being the thing that helps you; short phrases you can learn like a tune; being able to see your own skill; a reason to try something silly. What we leave: coins, unlock bars, streaks, daily anything.

---

## 2. The fun budget

`tools/fun-check.mjs`, built in wave 1 from the same parts as `story-check.mjs`: 100 runs in a row with one save, per player. Prints this table and fails outside the limits marked `!`.

Since 1.3 it also says what it does not keep: a target without a `!` that is not met is printed at the end as OPEN, in words, and fails nothing. Today that is the middle run of the clumsy player, 122 s where 50 to 80 are the target (the walk has no shape after the first 100 m, and that is for version 1.4), the practised player still walking when the check stops him at 240 s, skill to see for whoever only survives (1.7 and 1.3 a minute, target 2) and new things in a go (1.2 to 1.6, target 2). Before, it printed 120 beside "50 to 80" and said "Within the limits". It runs on every push, with `hard-check` (`.github/workflows/ci.yml`).

| Measure | Today, clumsy / practised | Prototype | Target |
|---|---|---|---|
| Touches in 10 s | 3.2 / 3.5 | 3.75 / 3.9 | 4.2 / 4.5 `!` ≥ 3.9 |
| Things in 10 s | 3.1 / 3.5 | 4.0 / 4.3 | 4.3 |
| Time in gaps of over 4 s without a touch | 47 / 42 % | 39 / 35 % | ≤ 25 %, and only after a door |
| Things in 10 s, the four quarters between two doors | 2.1, 4.0, 4.6, 5.7 | 2.6, 5.2, 5.4, 5.7 | 2.5, 4, 5, 6.5 `!` rising |
| Visible skill a minute (lids, big ones, near misses, hats) | 0.8 / 1.2 | not measurable: bots do not show off | 2 / 6, and practised ≥ 2.5 × clumsy |
| New in this run (not in the last ten), without excuses | 0.7 / 0.0 | wave 2 | ≥ 2 |
| Runs with nothing new | 79 / 100 % | wave 2 | ≤ 2 % `!` |
| Something not seen for ten minutes, every | 112 / 217 s | wave 2 | ≤ 35 s `!` ≤ 45 |
| First 25 s the same as last run | 60 / 60 % | 27 / 28 % | ≤ 25 % `!` ≤ 30 |
| Falls over a kerb | 31 % | 0 | 0 `!` |
| Runs without a door | about 21 / 7 % | 6 / 3 % | ≤ 8 % |
| Doors a minute | 1.9 / 2.2 | 2.2 / 2.2 | 2.2 to 2.6 |
| Middle run, clumsy | 43 s | 79 s | 50 to 80 s |
| Runs over within 10 s | 12 % | 5 % | ≤ 6 % |

---

# Wave 1: a hiccup you can be good at

One developer, one artist, an hour. No new button, nothing to explain: every rule is what a player half expects already. Build in this order; each step can be played.

## 1.1 Lids: come down on a thing and it throws you on

> "The thing that kills me also throws me." The most important rule in this document.

**Things with a lid:** `bin` (standing and asleep), `barrier`, `cone`. Never `ducks` or `jogger` (people and animals are not furniture), never `crossout` (you cannot stand on a mistake), never a `word` or the false copy.

**Rule.** In `meetThings()`, before `fall()`: the thing has a lid, he is flying, `vy <= 0`, and `y >= hi + q.y − 0.25`. Then he bounces instead of falling. The 0.25 m is kindness: a toe on the edge counts.

| His finger when he touches the lid | He leaves the lid with |
|---|---|
| nothing | 0.8 m, plain |
| held and let go in the air | that hic, as if the lid were the ground. This is the good one. |
| still holding | 0.5 m, and goes on holding |

- Up-speed is from the lid: `v = upSpeed(h)`, `fly(b, y0 = hi + q.y, v, 24, (v + sqrt(v² + 48·y0)) / 24)`. `waiting = 0`, `afters = 0`, the clock starts at his next landing on the pavement. The thing becomes `harmless`.
- It is a hic: emit `hic` with `how: 'let'`, and everything near hears it.
- **The o must know.** `landing()` in `marks.ts` uses the same function (`lidUnder(live, body)` in `live.ts`). When the flight ends on a lid the o is drawn lying on the lid. That is the whole tutorial.
- The bot's `think()` assumes flights from the ground: for `y0 > 0` use `height = y0 + v0²/2g` and start `(sqrt(v0² + 2g·y0) − v0)/g` earlier.
- The generator never *needs* a lid, so every street stays possible without knowing about them.

**Fair? Measured:** 1374 deliberate landings, each then handed to the perfect player: 2 falls within 2.5 s. Landing works with the release up to 0.15 s early or late.

## 1.2 Without the pavement

`run.chain` counts lids since his feet last touched the pavement. The red pencil writes 1, 2, 3 on each lid as he leaves it, for 1.2 s, where near misses are written. When he lands after 2 or more it writes `noPavement` once on the pavement, small, only if it is his best in this run or 3 or more.

| Key | English | Danish |
|---|---|---|
| `noPavement` | {n} without the pavement | {n} uden at røre fortovet |

No points, no multiplier. The number is the reward, and wave 3 gives it reasons. Best ever is kept (`progress.chain`) and shown on the fridge as `bestChain`: "Without the pavement: {n}" / "Uden at røre fortovet: {n}".

**The row.** Three to five standing bins, front to front exactly one plain bounce apart: `0.516 s × speed`. Land on the first one and they carry him along: hic, hic, hic, hic. **Measured:** the whole row is ridden with a release anywhere from 0.18 s early to 0.12 s late, at 60, 300 and 600 m, for 3 and for 5.
- It cannot be passed without lids, so it is only put down once `progress.lids >= 3`, and never before 60 m, never in a trick, at most once in a stretch. Night 1 only.
- For the proof a row is one `bin`: `entry` of a bin, `exit` of 0.64 s after the last lid. Test the ride itself on the real game (1.7).
- In places 1, 2 and 4. In place 3 the same with four cones, `0.516 s` apart.

## 1.3 The big one: the red zone pays

| Hold | Now | New |
|---|---|---|
| 0.90 to 1.15 s | 2.6 m, he shakes | the same |
| **1.15 to 1.35 s** | 2.6 m, he shakes | **3.4 m, 1.06 s in the air** |
| after 1.35 s | slips, 1.4 m and two aftershocks | the same |

- With water the zone is 1.15 to 2.0 s. So a glass of water means eight seconds of big ones. Water is the strongest thing on the street. Good.
- Holding in the air still stops at 0.90 s, so it always needs 0.25 s of nerve on the ground.
- In `hicHeight(hold)`: `hold >= 1.15 ? 3.4 : …`. Things that hang get `hi = 5` (`HANG`), so nothing can be jumped that could not be before.
- **How he tells you:** at 1.15 s the shaking stops. He is completely still, eyes wide open, hat 10 cm up. The o gets a second ring. One firm tick in the hand, the hum stops dead. Silence is the signal. Then either the biggest hic in the game or a slip. (Calm motion: the same picture.)
- At the door nothing changes; it is where this nerve is practised.
- The word behind him is HIK at its largest, and every window on the screen lights up for 1 s.

## 1.4 Hats

Landing on a **cone** does not only throw him: it comes along, on top of his hat. At most three. They sway after him, half a beat late each.

- A bonk (`lamp`, `washing`, a cone in the air) takes the top hat instead of him: it flies off, the thing becomes harmless, he walks on. Not for things he walks into, holes or Preben.
- Hats never count for his hit box. The `sandwich` is used after the hats.
- They stay until lost, also through doors. "I had three hats" is the first story people will tell.
- State: `run.hats`. A cone that was taken: `gone`, not drawn.

## 1.5 The lamp post can be startled

Any hic from a hold of 0.50 s or more, with a lamp 0 to 4.2 m ahead of his front edge, and it stands bolt upright, ashamed, for 1.4 s. During that time it is not solid. So a lamp is now a question: go politely under it, or shout. Politely keeps your hiccup for what comes after; shouting spends it.
- `landing()` must count such a lamp as gone, so that the o is whole.
- It sends `startle`. It looks the other way until he has gone.

## 1.6 The street: less waiting, never the same start

Small changes, large effect. The prototype has them all.

1. **A kerb never ends a run.** He stumbles as over the gift (0.3 s), any chain is over, and his own hic comes 1.0 s after (`afters = 1`) with its x. Trouble, not death. The excuses `kerb.1` and `kerb.2` stay on the fridge: they are used for a fall within 1.5 s of a stumble, when nothing else applies.
2. **Places in another order every run**, from the third go after `firstDone`: `street.spot(x)` replaces `spotAt(x)` in `street`, `step`, `view`, `game`. The order is drawn from the seed. After 500 m each night is drawn again. The first runs keep the order of the story.
3. **Doors sooner:** ends at 45, 140, 245, 350 and 500 m instead of 60, 170, 280, 390, 500 (same condition as 2). The first door comes about 14 s after a restart.
4. **An easy first stretch,** whatever the place: until the first door no `jogger`, `ducks`, `barrier`, `crossout`, `undrawn`. If that leaves fewer than two kinds, add `lamp` and `bin`. Without this 15 % of runs were over in 10 s; with it 5 %.
5. **Tricks from anywhere:** with the same condition, `planZones` uses the rules of night 2 (two slots, any trick) also in night 1. `oneEye` at 85 m and `dejaVu` at 121 m in *every* run is where people start to feel they have been here before. `dejaVu` at half weight.
6. **Tighter, and rising:** `GAP.slack` 0.7 → 0.55, `GAP.early` 0.6 → 0.45, and slack × 1.05 in the first quarter of a stretch, × 0.85 to 60 %, × 0.7 to the door (the result never under 1.0).
7. **Early Tomorrow:** slower than 4.0 m/s, `ducks` are a duck and two ducklings, `w = 1.4` (the full family leaves only 0.11 s at 3.3 m/s; this leaves 0.29 s), and `hammock+ducks` waits for 4.0 m/s. *(Since 1.3: slower than 4.4 m/s, and `w = 1.2`, which is how long the three of them are drawn; 0.35 s.)*
8. "Night 2" is written when `night` changes, not when place 1 begins. `place5b` as now. `audio/world.ts` counts from `PLACE_ENDS`: give the view `doorAt` and use that. Check that `Backdrop.ahead()` warms `nextPlace` and not `place + 1`.

## 1.7 Contract, events, tests

All optional, all in `contract.ts`:

```ts
HikView:      hats?: number; big?: boolean;          // big: 1.15 s or more, still
ObstacleView: squash?: number;                        // 1..0 after he came down on it
              startled?: number; gone?: boolean;      // lamp upright; cone went along as a hat
Mark:         y?: number; big?: boolean;              // o on a lid; o with a second ring
GameView:     lids?: { x: number; y: number; n: number; t: number }[]; doorAt?: number;
GameEvent:  | { type: 'bounce'; id: ObstacleId; n: number; power: number }
            | { type: 'big' }                         // the moment he goes still
            | { type: 'hatOn'; n: number } | { type: 'hatLost'; left: number }
            | { type: 'startle' } | { type: 'pavement'; n: number }   // a chain of 2 or more has ended
```
Save: `chain`, `lids`, `walks` (goes since `firstDone`), all counts, all missing in old saves and then 0. Version stays 1.

| Sound | |
|---|---|
| `bounce` | the thing's own note: bin a lid and a hollow knock, barrier a plank, cone a rubber "bup". The nth in a chain is the nth step of the *missing stair* scale, so a chain climbs and never arrives. The hiccup on a lid is the small, dry kind, except from a held hic |
| `big` | everything stops. 0.2 s of nothing |
| the big hic | a long kind from the 28, then the street: two windows, one dog, one cough |
| `hatOn`, `hatLost` | two cones greeting; one saying goodbye |
| `startle` | a lamp clearing its throat |
| `pavement` | his shoe, then n dry ticks of the red pencil |

| Art | Effort |
|---|---|
| Lid squash for bin (lid claps, eyes shut), barrier (bends), cone | small |
| Numbers on lids: `nearMisses` with another text | tiny |
| Hats: `drawHat` up to 4 times with lag; in `sit` and `asleep` they lie beside him in order of size | small |
| He goes still: `strain` pose without shake, wide eyes, hat up; o with a second ring | small |
| Startled lamp: straight, neck back, looking away | small |
| Second blue tone for lit windows on a big one | tiny |

**Bot tests (long suite)**
1. Perfect player, 60 streets of 240 s, new order: 0 falls. *Known:* my prototype had 1 in 30 (jogger at 825 m, seed 23, when her "Morning!" makes him start after a phrase). Find and fix that first; do not accept it.
2. The show-off: perfect, but at every second bin and cone aims a 1.3 m (1.0 m) hic at the lid, with the release 0, 0.05, 0.10 and 0.15 s off. At least 75 % land, and at most 0.5 % of bounces are followed by a fall within 2.5 s.
3. The row on the real game: 3 and 5 bins at 60, 300, 600 m, every release from −0.18 to +0.10 s rides all of it.
4. For 200 flights: where the o was at the release is where he touched down, lid or pavement, within 0.05 m.
5. `fun-check`: the table in section 2.

**Built, and what turned out different**

Table of section 2 on the finished game (`node tools/fun-check.mjs 180`; the third player aims for lids and lets out big ones in the open):

| Measure | clumsy / practised / shows off | Target |
|---|---|---|
| Touches in 10 s | 4.0 / 4.1 / 4.6 | 4.2 / 4.5 `!` ≥ 3.9 |
| Things in 10 s | 4.4 / 4.5 / 4.6 | 4.3 |
| Waits of over 4 s | 34 / 32 / 15 % | ≤ 25 % (**not reached** by who only survives) |
| Things in 10 s, four quarters | 2.8, 6.0, 6.3, 6.7 | rising `!` |
| Visible skill a minute | 2.7 / 1.8 / 9.2 | 2 / 6 |
| First 25 s the same as last run | 19 / 19 / 20 % | ≤ 30 `!` |
| Falls over a kerb | 0 | 0 `!` |
| Goes without a door | 7 / 3 / 7 % | ≤ 8 % |
| Doors a minute | 2.2 | 2.2 to 2.6 |
| Middle go, clumsy | 60 to 90 s, from one hundred to the next | 50 to 80 s |
| Over within 10 s | 6 / 2 / 5 % | ≤ 6 % |

- **Gaps:** with "never under 1.0" the street had 3.5 touches in 10 s. Now slack 0.4 / 0.75, notice 0.20, spread 0.18, never under 0.7. The proof still holds with every release 0.05 s early or late.
- **The 1-in-30 death** was two mistakes in the search, not in the street: a jogger who was already running was thought to be up to a second further on, and her "Morning!" was forgotten when he flew over her together with something else. 330 perfect goes of four minutes since then: none fell.
- **Holding on a lid is no hic.** He bobs and keeps it in, and nobody hears it. Otherwise holding would mean two things, and the x would lie.
- **Cones in a row catch nothing.** Otherwise the first throw sends the third one up into his face.
- **A startled lamp stays up until he has gone,** not 1.4 s. On a slope it would have come down on his head.
- **The row** can be ridden from 0.18 s early to 0.12 s late if touch and release are off together. If the touch was right and only the release is off, it is 0.10 and 0.06 s.
- **Deliberate landings:** 100, 99, 91 and 56 % at 0, 0.05, 0.10 and 0.15 s off; no fall after any of 564. At 0.15 s a cone is simply missed. The limit for that one is 50 %.
- **Places:** no go begins with either of the first two places of the go before (that took "the same start" from 29 to 19 %). Opening the app is always in Our street, where his gate is.
- **Second trick slot** at 54 m, not 62: the stretches are shorter.
- **Not offered:** whatever would leave less than 0.16 s at the speed he has there (a horse on a slope at 60 m).
- **No plan of the generator** uses a hold within 0.07 s of 1.15 s.
- **Old saves** of somebody who has been past the door count as knowing the way at once.

**Then people.** Three thumbs, no help: do they find a lid within five runs? If not, let the o jump to the lid with a little hop of its own.

---

# Wave 2: no two evenings alike

## 2.1 Tonight

From the fifth go on, **every run has one**. It is written where the place name is after a restart (5.5 m), one short dry line by the artist, and that is all the explanation there is. A common one never comes back within ten runs (a shuffled deck in the save), which alone brings "runs with nothing new" to zero.

Draw: 1 in 100 `once`; else 1 in 20 `rare`; else the deck. `?night=<id>` in `testing.ts`. Core: `src/content/tonight.ts`, one row each: `{ id, kind, more?: Partial<Record<Pick, number>>, trick?, order?, ends?, look? }`. The street builder reads weights, trick, order and ends; everything else is drawing. Weights are multiplied into every place's pool, except in the easy first stretch where only allowed things count.

| id | English | Danish | What is different | Built from |
|---|---|---|---|---|
| `bins` | Somebody put the bins out early. | Nogen har sat skraldet ud for tidligt. | `bin` × 4 everywhere, a row in every stretch (after 3 lids) | weights |
| `dark` | Power cut. The lamp posts are sorry. | Strømmen er gået. Lygtepælene beklager. | Dark street. Every hic lights it for 0.8 s, bigger is brighter. Things always keep the pale scratched rim of place 3, x and o are never dim | `LATER`, halo |
| `family` | Preben has family staying. | Preben har familien på besøg. | `hammock` × 3 everywhere, each in other pyjamas; two in a row | weights, phrase `prebens` |
| `ducks` | The ducks are moving house. | Ænderne flytter. | short `ducks` × 3 everywhere, each with a small suitcase | weights |
| `birthday` | The hat has a birthday. | Hatten har fødselsdag. | `cone` × 4 everywhere, `catching`; he starts with one extra hat | trick |
| `hush` | They've only just gone to sleep. | De er lige faldet i søvn. | Every hic of 1.7 m or more wakes one window: light on, a face. After the fall `woke` | window slots |
| `bed` | The artist has gone to bed. | Tegneren er gået i seng. | `words` in every slot, a pencil lies where he dropped it | trick |
| `glasses` | He has found some glasses. Not his. | Han har fundet et par briller. De er ikke hans. | `oneEye` in every slot, and he wears them | trick |
| `tidy` | Somebody has tidied up. | Nogen har ryddet op. | The world is drawn as in `boo`. Every hic spoils it for 2.5 s | `view.boo` |
| `hurry` | The house is in a hurry. | Huset har travlt. | A door every 55 m | `ends` |
| `morning` | It's morning already. Sorry. | Det er allerede morgen. Beklager. | Tomorrow comes first and third, `jogger` × 2 | `order` |
| `laundry` | Washing day. Everything. | Storvask. Det hele. | `washing` × 3; a `boo` every 120 to 160 m | weights |
| `glasswater` | Everybody has put a glass of water out. | Alle har stillet et glas vand ud. | `water` every 50 to 70 m: an evening of big ones | treats |
| `digging` | They are digging. They don't know why. | De graver. De ved ikke hvorfor. | `barrier`, `undrawn` × 3 everywhere, one digger always looking into a hole | weights |
| `other` *rare* | There is one more out tonight. | Der er én til ude i aften. | On the far side of the street, upside down, another Hik walks along. He hics 0.4 s after you. At the first door his house opens and he goes in. The light goes out. Yours looks at you | `drawHik` turned over |
| `snow` *rare* | It has snowed. He has noticed. | Det har sneet. Det har han opdaget. | White pavement; footprints, x, and the shape of every landing stay | `drawPavement` |
| `turned` *rare* | He turned round. Don't ask. | Han vendte om. Spørg ikke. | Everything mirrored, he walks left. Only `drawText`, numbers and words are turned back | one `scale(-1, 1)` |
| `moon` *rare* | The moon came down to have a look. | Månen er kommet ned for at kigge. | It hangs a metre over the roofs, follows him, and has caught them: hops when he does. A big one makes it hide | backdrop |
| `swapped` *once* | Tonight the house is walking home. | I aften går huset hjem. | You are the house: same size and hit box as Hik, one blue shoe, porch light on. At the door stands Hik, 3.6 m tall, asleep on his feet, with a keyhole. Notes are signed the other way round | house and Hik drawn at 0.24 and 4.2 |
| `none` *once* | No hiccups tonight. | Ingen hikke i aften. | 25 m of silence, straight lines, no x. He walks up to the door. The key goes in. It turns. Preben opens in a dressing gown: "Next door." / "Inde ved siden af." *Hic.* The run goes on | `boo`, one pose |

`woke`: "You woke {n}." / "Du vækkede {n}." (`{n} = 0`: "Nobody woke up." / "Ingen vågnede.")

Rares do not come before the 15th run, `once` not before the 40th; after 150 runs without a `once`, the next free run gets one, because a story nobody sees is not a story. `swapped` comes first.

## 2.2 Phrases: the street learns to talk in sentences

Random things in random gaps become phrases with a name, a shape and a breath after. In `choose()`: 55 % a phrase that belongs to the place, never the same twice in a run of three, never in the first stretch or in a trick; else a single thing. A phrase is a `Block` with several ids and its own gaps (`gaps: number[]`, seconds from the back of one thing to the front of the next); that is `PAIR_GAP` made longer. After a phrase the next gap gets + 0.4 s: the breath.

All of these were **accepted by the proof** (every release 0.05 s early or late) at all distances tried, if `past()` may count on holding in the air *inside phrases* (`airHold = true`), which every player does by run 10. So: phrases marked `°` only after 140 m.

| id | Things | Gaps (s) | Places | What it feels like |
|---|---|---|---|---|
| `politeTwice` | lamp lamp | 0.12 | 1 2 4 | one long bow |
| `spend` | lamp bin | 0.76 | 1 2 4 | what you saved is what you need |
| `upDownUp` ° | bin lamp bin | 0.70 0.76 | 1 2 4 | over, under, over |
| `march` ° | bin bin bin | 1.15 1.15 | 1 2 4 | three even beats, or one ride on the lids |
| `row` | 3 to 5 bins | 0.516 front to front | 1 2 4 | wave 1.2 |
| `family` | 4 cones | 0.60 | 3 | see 2.3, the wave |
| `prebens` | hammock hammock | 0.10 | 2 4 | say nothing for a long time |
| `hush` ° | hammock lamp bin | 0.15 0.76 | 2 4 | quiet, quiet, HIK |
| `ring` | bikes washing | 0.35 | 2 5 | loud, then very small |
| `digging` ° | barrier barrier | 1.25 | 3 | two full ones in a row |
| `moth` ° | undrawn undrawn | 1.00 | 3 4 | holes in the paper |
| `horses` ° | crossout crossout | 1.30 | 4 | the hardest one |
| `lidWash` | bin washing | 0.70 | 2 4 | big, then tiny |
| `rush` ° | jogger × 3 | 1.20 1.20 | 5, first night only | "Morning! Morning! Morning!" |
| `moving` ° | ducks jogger | 1.25 | 5, from 4.0 m/s | |

Refused by the proof, do not build: three lamps at 0.12, two cones at 0.35 before 250 m, a barrier 0.5 s before a lamp, a hole of 2.4 m after a lamp.

**Prototype with most of these phrases:** clumsy middle run 79 s, 5 % over within 10 s. Falls for each phrase were not counted; `fun-check` should, and none may cause more than twice its share. The last phrase before a door is always the hardest one the place has.

## 2.3 Two more answers

Neither has been tried in the prototype. Build the bot test with them.

- **The wave.** A cone's own hic is heard by the next cone (same 4 m, once per cone, 0.6 s later). In `family` that is a wave running away from him: hic early and stroll underneath it. `coneHops()` takes chains into account: the start time of a cone is the earliest of his hics and its neighbour's start + 0.6.
- **Room for two.** From above, Preben's hammock can be landed in: feet over 1.5 m at its front edge, coming down, `vy <= 0`. He lies beside Preben for 0.5 s, the hammock swings once, throws him 3.0 m up. It counts as a lid. Preben does not wake. Not when it is a word. The hold must be 0.55 s or more, before the front edge, so nobody does it by accident under it.

## 2.4 Things that pass by

A deck of 24 small sights in the backdrop: no hit box, no text, no control. The first at 6 to 10 s, then one every 25 to 32 s, at least 18 others before one returns, never in the last 15 m before a door. Each **answers his hiccup once**; that is what makes it a joke and not decoration. Simulated with this deck and the tonights: something not seen for ten minutes every 33 s (clumsy) and 41 s (practised).

Event for sound: `{ type: 'sight'; id: SightId }` when it comes into the picture and `{ type: 'sightHic'; id }` when it answers.

1 `cat` on the wall, walks along; jumps, pretends it did not. 2 `twins` in two windows; swap. 3 `pianist` behind a curtain; wrong note. 4 `photo` house number 7 on a "missing" poster; the poster covers its eyes. 5 `bath` a man in a bath in a window; the water is outside now. 6 `aerial` a man on a roof with an aerial; finally gets a picture. 7 `goldfish`; bowl hics. 8 `portrait` of an uncle; uncle looks down at him. 9 `chess` two in a window; all pieces move one square. 10 `balcony` bin on a balcony, in a deckchair. 11 `plant` being watered from above; so is the man below. 12 `clock` church tower; strikes thirteen. 13 `snail` on the wall, overtakes a parked bicycle. 14 `baby`, everyone holds their breath; it laughs. 15 `duck` alone, in a telephone box; hangs up. 16 `tuba` out of a window; a bird comes out. 17 `ladder` and a painter; one stripe across a house. 18 `curtain` two hands closing, always one short. 19 `lovers` on a bench; now on the other end. 20 `post` a letter box eating a letter; spits it out. 21 `moonlight` moth at a lamp; it was the moon. 22 `knitting` out of a window all the way to the pavement; one stitch more. 23 `statue`; changes legs. 24 `housePhoto` the house's own holiday picture on a wall, Hik cut off at the edge; now he is in it.

Build eight first, in the order 1, 2, 5, 11, 14, 18, 22, 23. With eight, one every 60 s.

## 2.5 Rare things in the street

Independent of tonight, at most one in a run, never before 60 m. Event `{ type: 'rare'; id }`.

| How often | id | What happens |
|---|---|---|
| 1 in 5 | `late` | The house hops past *in front*, on the pavement side, out of breath, looks at him, realises, tiptoes back |
| 1 in 5 | `gust` | Every hat on the street blows off, his too, and passes him; at the next door they are all on the house |
| 1 in 5 | `lampWalk` | The lamp post tied to the house's lace comes hopping after her (only after gag `lace`) |
| 1 in 20 | `horse` | In The margin the crossed-out horse gets up. He lands on it, facing backwards, and is carried 40 m; everything steps aside (`cured` rules, but he waves). Then it lies down again. `horse`: "It *was* a horse." / "Det *var* en hest." |
| 1 in 20 | `friend` | Preben sleepwalks along behind him from one door to the next, and goes in. The light goes on and off again |
| 1 in 100 | `hand` | The artist's hand comes down with the red pencil, draws a door in the middle of the street and waits. He walks through and comes out at the next one. The score is written as usual, and the pencil has to rub it out twice |

## 2.6 Tests

- 500 runs per player: no common tonight within ten runs; rares 1 in 20 ± 1.5 %; one `once` by run 200 at the latest.
- Perfect player, 10 streets for each tonight and each phrase: 0 falls. Clumsy, 60 runs for each tonight: middle run between 35 and 110 s. Outside that, change its weights, not the gaps.
- `other`, `turned`, `dark`, `swapped`: screenshots at 390 × 844 in both languages; every thing and x and o has at least 3:1 contrast.
- Frames: `turned` and `snow` keep the picture budget in `ART.md` ("Memory and speed").

---

## 2.7 Built, and what turned out different

`node tools/fun-check.mjs 180`, one save per player, clumsy / practised / shows off:

| Measure | Now | Target |
|---|---|---|
| Touches in 10 s | 4.2 / 4.5 / 4.9 | 4.2 / 4.5 `!` ≥ 3.9 |
| Waits of over 4 s | 25 / 19 / 12 %, nearly none of it at a door. For the clumsy one it is just at the limit, and 26 in some hundreds | ≤ 25 % `!` |
| New in a go, without excuses | 2.1 / 1.2 / 2.2 | ≥ 2 |
| Goes with nothing new | 0 | ≤ 2 % `!` |
| First 25 s the same | 15 % | ≤ 30 `!` |
| Middle go, clumsy | 67 s | 50 to 80 s |
| Over within 10 s | 5 / 0 / 5 % | ≤ 6 % |

- **Waits "only after doors" was the wrong way round.** Behind a door his clock now begins at 0.8 s, so nearly none of the waiting is there. What is left is his own hic doing the work, bedsheets, and Preben. Bedsheets come later and half as often, and the last thing before a door stands as close as it may.
- **`family` is 0.61 s front to front,** not 0.60 s apart. Otherwise the wave runs away from him and nobody can stroll under all four.
- **On a cone he sets off no other cones,** and neither does a cone that he stepped on. Otherwise a hat costs a life.
- **`tidy`** is spoiled for 1.2 s, not 2.5: he hiccups every 2.4 s, so it would never have been tidy.
- **Once-only evenings** never come when the app is opened: he starts at his own gate, over the house and all.
- **Weights:** `birthday` was too kind (hats save him) and has barriers and holes as well; `bed` has more bins, washing and Preben; `hurry` has joggers and bins.
- **Sights** wait 19 to 25 s, which with the doors in between makes about half a minute. **Rare things** begin with the sixth go. `late` and `hand` get an empty stretch of street.
- **Checked:** perfect player, all 20 evenings on ten streets each and all sentences ten times each: 0 falls. Clumsy, 60 goes for each evening that changes the street: middle go 35 to 110 s.
- **Falls for each sentence:** the limit is twice its share. `moving`, `moth`, `rush` and `horses` caused two to four times theirs when they began at 140 m. They now begin at 245 m, `horses` at 350. In 540 clumsy goes each causes 1 to 2 % of the falls; that is too few falls for an exact ratio, but it is no longer where goes end.
- **The trap behind a lid is gone:** what a lid throws out of him is heard by everything except cones. A hic that he lets go himself still is.
- **A bedsheet never shares a stretch with something to fetch:** without a hiccup he could not reach it.

# Wave 3: something to walk home for

## 3.1 The list on the fridge

The house wants a few things. Three at a time, in her handwriting, on one slip. It is on the fridge, and after a fall it hangs beside the score for as long as he sits there. Never during play, except: when one comes true the red pencil crosses it out on the pavement (the wish in small, a line through it, 1.6 s).

- **In one run, or in one moment.** Never "in total", never a date, never a number that grows. Nothing is lost by falling.
- The first three are fixed. A new one takes the place of a crossed-out one, in the order below, but never two of the same kind (`door`, `lid`, `fetch`, `quiet`, `street`) if it can be avoided.
- **She is not strict.** After eight runs with the same wish: "Never mind." / "Glem det bare.", and it goes to the back of the line.
- Things to fetch stand where water stands, on a clear stretch, once a run while wished for. `low` at 2.1 m (hold 0.3 s or more), `high` at 3.3 m (from a lid, or a big one). They are in his free hand until the next door: he hands them over if the key gets within 60 cm. If not, he has it still.
- Save: `wishes: string[]` (done), `list: [id, runs][]`. Core: `src/content/wishes.ts`, each a small function of events and run. Event: `{ type: 'wish'; id }`, `{ type: 'wishes'; ids }` for the new one.

| # | id | English | Danish | Comes true when |
|---|---|---|---|---|
| 1 | `lid` | Say hello to a bin. From above. | Hils på en skraldespand. Ovenfra. | 1 lid |
| 2 | `closer` | Come a bit closer. 60 cm is fine. | Kom lidt tættere på. 60 cm er fint. | 60 cm or closer |
| 3 | `milk` | Milk. | Mælk. | fetched, low |
| 4 | `hat` | Bring one of the cones. They never visit. | Tag en af keglerne med. De kommer aldrig på besøg. | through a door with an extra hat |
| 5 | `loud` | One really big hiccup. So I know where you are. | Et ordentligt hik. Så ved jeg, hvor du er. | a big one |
| 6 | `preben` | Let Preben sleep. Twice. | Lad Preben sove. To gange. | past two hammocks in a run |
| 7 | `three` | Three lids in a row. No touching the pavement. | Tre låg i træk. Uden at røre fortovet. | chain of 3 |
| 8 | `sandwich` | 30 cm. I've made you a sandwich. | 30 cm. Jeg har smurt en mad. | 30 cm or closer |
| 9 | `lamp` | Frighten a lamp post. Only a little. | Giv en lygtepæl et chok. Bare et lille et. | `startle` |
| 10 | `pate` | Liver pâté. It's on the high shelf. | Leverpostej. Den står højt. | fetched, high |
| 11 | `near` | You needn't jump that high. 10 cm over is plenty. | Du behøver ikke hoppe så højt. 10 cm over er rigeligt. | near miss of 10 cm or less |
| 12 | `postcard` | A picture of the hat's family. | Et billede af hattens familie. | fetched, low, place 3 |
| 13 | `wave` | Give the whole cone family the hiccups. | Giv hele keglefamilien hikke. | 4 cones hic from one of his |
| 14 | `two` | Two sandwiches in a row. Don't waste them. | To madder i træk. Spild dem ikke. | 30 cm at two doors running |
| 15 | `quiet` | Eight seconds without a hiccup. Just to hear it. | Otte sekunder uden hik. Bare for at høre det. | 8 s between two hics (water helps) |
| 16 | `pencil` | A new red pencil. The artist keeps borrowing mine. | En ny rød blyant. Tegneren låner altid min. | fetched, high, The margin |
| 17 | `hats3` | We are four for breakfast. All with hats. | Vi bliver fire til morgenmad. Alle med hat. | through a door with 3 extra hats |
| 18 | `hammock` | See if there is room next to Preben. | Se, om der er plads ved siden af Preben. | lands in a hammock |
| 19 | `far` | Bread. From the good baker. She is quite far away. | Brød. Fra den gode bager. Det er et stykke vej. | fetched, low, after 350 m |
| 20 | `bikes` | Ring all the bicycle bells. From far away. | Få alle cykelklokkerne til at ringe. På afstand. | tips the bikes from 4 m or more |
| 21 | `alone` | Leave him alone for once. He can do it himself. | Lad ham nu være. Han kan godt selv. | 20 m and 2 things without a touch |
| 22 | `five` | Five in a row. Show-off. | Fem i træk. Pralhals. | chain of 5 |
| 23 | `eleven` | 11 cm. I will hold the door. | 11 cm. Jeg holder døren. | 11 cm or closer |
| 24 | `light` | A bulb. For the light outside. | En pære. Til lampen udenfor. | fetched, high, the last thing before a door |

After **20 of the 24** the list has one line (so the hardest four stop nobody; they come back on the list once he has been home): `justYou`: **"Nothing else. Just you." / "Ikke andet. Bare dig."**

Aim: the 20th at 60 to 90 runs for somebody who tries. **Not measured;** bots do not want anything. What they do without trying, share of runs on the prototype, clumsy / practised: 60 cm 81 / 95 %, two hammocks 49 / 84 %, past 350 m 37 / 81 %, near miss of 10 cm 37 / 33 %, 30 cm 32 / 63 %, a lid by accident 25 / 12 %, a hat by accident 7 / 4 %, two sandwiches running 5 / 14 %, 11 cm 1 / 3 %. Ten seconds of quiet never happened, which is why it is eight. Count the rest with testers; the knobs are the eight runs and the 20.

**She gets ready.** At these numbers of wishes one thing changes on the house for good, seen at every door: 3 a curtain, 6 a flowerpot, 9 a second cup in the window, 12 the picture, 15 a stool by the door, 18 the bed is made (seen in `straightThrough`), 19 his slippers on the mat, 20 the porch light is brighter. No text. No counter.

## 3.2 The door climbs

Within a run each door asks more and gives more. Consecutive doors in one run:

| Door | Sandwich at | She |
|---|---|---|
| 1 | 30 cm | stands and waits |
| 2 | 30 | has bent her knees |
| 3 | 25 | has put a mattress down where he lands |
| 4 | 20 | all the neighbours are in their windows |
| 5 and on | 15 | the whole street holds its breath: no sound but his |

- The last 25 m before a door carry the hardest phrase, then 10 m of nothing: build, silence, nerve.
- Whatever he carries (hats, milk, sandwich) is in the picture at the door, so there is something to bring.
- **After a door comes a breath:** 3.5 to 4 s without danger. The only place where empty street is allowed.
- Two doors running under 30 cm: on the second she leans out and claps with her shutters.

## 3.3 Does he ever get home?

Yes. Once. For those who want it.

When the list says "Just you", every door is a chance. Nothing is announced. It begins like all the others: gate, key, x on the mat.

1. He holds it in. The number falls: 64, 30, 11. The player knows what comes at 1.35 s.
2. It does not come. On this one evening, whoever is holding when the key is at 100 cm (touched at most 0.75 s before; it was 0.5) cannot slip any more. No precision, only trust. From 10 cm he goes slower (0.72 → 0.12 m/s). He stops shaking. The hum stops. **3. 2. 1. 0.** A click.
3. Nothing more happens. He stands there with the key in the lock, holding his breath, **for as long as the finger is down.**
4. The player has to let go. In the whole game letting go has meant one thing. Now he lets go, and it is quiet.
5. The door opens. He goes in. It closes. The last note of the song, **the G that is never played in the whole game, is played.** Once, by a tired piano.
6. On the pavement, in his handwriting: "Sorry I'm late." The house's slip: `thereYouAre`: **"There you are." / "Der er du jo."**
7. The windows go dark one by one. The porch light last. It has been on in every single picture until now.
8. Where the score always is: **"0 m too far" / "0 m for langt".**
9. An empty street at night, for as long as you like. No button, no "Again". After 8 s, from inside, very small: *hic.* One window lights up.

If he lets go before 0 it is an ordinary miss, with an ordinary note, and the next door is another chance. Calm motion: the same, it hardly moves anyway. Screen reader: the lines of 6 and 8.

**And then?** Touch, and the door opens: he comes out in both his blue shoes with a bin bag. "Someone has to put the bin out." / "Skraldet skal jo ud." (`binOut`). Behind him the door falls shut. He looks at the door. He looks at his hand. *Hic.*

From now on he has his shoe back, and the house hops after him on a striped sock. For ever; nobody mentions it. It is the plot of the game, and it is only ever drawn.

**From then on he may go home when he likes.** A hold that has come within 7 cm at the moment it would slip (touch no more than 0.05 s before the key is at 100 cm, and do not let go) lets him in: the run ends with "0 m too far" and a dark street. So the best player on earth has, at every door, a choice between further and home. It is the hardest trick in the game, and it is a good place to put the phone down. The fridge says `home`: "Home: {n}" / "Hjemme: {n}".

Core: `visit.homing?: boolean`; `run.home?: number` (seconds since the lock). Events `{ type: 'homing' }`, `{ type: 'lock' }`, `{ type: 'homeIn' }`, `{ type: 'homeHic' }`. View: `home?: { t: number; phase: 'lock' | 'in' | 'dark' | 'hic' }`, `HikView.shoes?: boolean`, `HouseView.sock?: boolean`, `HouseView.ready?: number` (0 to 8). Save: `home` count. Update STORY section 4 ("Never 0. Nobody gets in.") and SOUND ("never played").

## 3.4 The street remembers

Counters in the save, one drawing each, no text and no announcement. Noticing is the whole fun.

| After | |
|---|---|
| 5 times woken | Preben has a sign: a drawing of a hiccup, crossed out |
| 25 lids | the bins have a doormat on the lid |
| 10 lamps startled | one lamp post wears dark glasses |
| gag `lace` seen | one house has a gap where a lamp post was |
| a run with 3 hats | the grandmother in the background has a photograph of it |
| 3 falls over the same kind of thing in a row | next run that thing has a cushion tied to it (looks only) |
| 25 km in all | a street sign with his name, spelt wrong: "Hickvej", in both languages |
| once home | the curtains no longer close when he waves. They wave back |

**Built, and what turned out different (3.1 to 3.4)**

- **A new wish is not always written at once.** The bots who try were through all 24 in 25 to 50 goes. Now the first six are replaced at once, then at most one every seventh go (`WISH.every`), and if nothing is left, one that takes a while at once (`WISH.long`): an empty list is no reason for another go. Numbers: `tools/wish-check.mjs`.
- **"Say hello to a bin" wants a bin.** A barrier would have made the sentence untrue.
- **"High" can be reached with nearly all he has,** not only from a lid or with a big one. The height stayed.
- **"Never mind."** hangs on her slip, where the wish was.
- **While "Just you" is on the list** the evening is an ordinary one and she waits in her plain way; only the way he misses changes. A tree cannot let him in.
- **Going home again ends the go.** Only the first time does he come out with the bin.
- **After a door** the first thing stands 2.8 to 3.9 s after the landing (middle 3.4), not 3.5 to 4: waiting is already at the limit of section 2, so it was left as it is.
- **Leaving the app on the way in** does not bring up the pause page. He walks the last centimetres alone and waits at the lock.

## 3.5 What a player has seen

| Runs | |
|---|---|
| 5 | Can hold, has met three places, has landed on a lid by accident and then on purpose. First tonight. First wish crossed out |
| 20 | Shouts at lamp posts. Has worn two hats. Knows four phrases by feel. One rare evening he told somebody about. The house has curtains |
| 60 | All commons, most gags, the horse perhaps. Uses the red zone on purpose. The list is short. She has put his slippers out |
| 60 to 90 | Home. Two minutes of silence, a bin bag, and both shoes |
| 200 | Rides rows without looking, goes home when he feels like it. Has been the house. The street knows him. Nothing asks him to come back; he does because of the lids |

## 3.6 Tests

- Every wish: one unit test that makes it true and one that nearly does. For each fetched thing: 200 streets, reachable by the solver, never in the way.
- Home: hold exactly on time, 0.05 s late, let go at 4 cm, touch 0.6 s too early (an ordinary slip), leave the app in step 3 and come back (he still holds), fall with "Just you" on the list. The state after it survives a restart of the app.
- The whole of 3.3 in both languages at 360 × 640, with sound off: does it still work? It must.
- Old saves open: everybody starts with three wishes and keeps records, notes and excuses.

---

## 3. What we cut because it bores

| Cut | Why |
|---|---|
| Death by kerb | A third of all falls, no story |
| Our street as every beginning, for 60 m | A quarter of all playing time in the emptiest place |
| `oneEye` at 85 m and `dejaVu` at 121 m in every run | The joke about repetition had become repetition |
| `dejaVu` half as often | Three times the same is funny once an evening |
| The place name after every restart | Tonight's line stands there. Place names only the first three times each, and at doors |
| "Best: n m too far" after every fall | Only within 20 % of it, or beaten. Otherwise the list hangs there |
| Random gaps as the only rhythm | Phrases and breaths |
| More obstacles, more gags, outfits, currency, levels, daily street, leaderboards | Not needed. What we have has never been allowed to combine |
| A bonus for hitting the x exactly | Considered. The x goes away when you touch, and red must stay the one sign that is only true. The red zone does this job better |

## 4. Order, if time runs out

1.1, 1.6 → 1.3 → 1.2 → 2.1 with the first eight evenings → 3.1 with the first twelve wishes → 3.3 → 2.2 → 1.4, 1.5 → 2.5 → 3.2 → 2.4 → the rest. Never ship 3.1 without 3.3: a list without an end is a chore.

---

# Version 1.3: something of his own to walk to

One save played for 300 goes set its record at go 16, and after that one walk in a hundred came within a fifth of it: with an even risk for every metre the 95th walk in a hundred is four times as long as the middle one, so any record is soon a fluke. "So close" was missing from every fall after the second day.

**Where he sat down last time** (rules in `docs/STORY.md` section 7): an outline of himself in chalk where the last walk ended, and a thinner line for the best of this sitting. Walking over one is an event; after a fall the sentence under the metres is about the nearer one: "9 m short of last time". The street does not know, nothing is counted and nothing is won. `node tools/lines-check.mjs` prints how often there is a line to walk to; half of the walks from the 31st on is the least.

**Two helps for a thumb that is not good at this yet, one hello and one repair** (`docs/STORY.md` sections 8 and 9, `tests/again.test.ts`). None of them changes the street or the walk, and nothing gets harder. *The excuse rides along*: a touch in the first half second of a fall still starts the next walk at half a second, and the excuse comes with him on a slip of paper for as long as reading it takes. *The thumb comes back* for whatever has ended two short walks running, once, at the first one of that kind. *The second visit knows him*: his record is in the first picture of a launch. And a number in a save that nobody could have counted (`1e308`) is not believed: anything beyond what can be counted one by one reads as nothing (`saves.ts`, `count`), so the fridge never says "Missed home 1e+308 times".

**He feels it coming** (section 2): the fall that looks like the game's fault is his own hiccup taking him into something while the player looks at the right edge. In the last half second before it his chest jumps twice. It changes no rule. Whether it helps, only people can tell.

