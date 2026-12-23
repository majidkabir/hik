// Hik's ears. A quiet street at night: his feet, his breath, somebody's window with somebody practising in it.
// What can be recognised comes seldom (budget.ts), and the big hiccups are many different animals (hic.ts, kinds.ts).
// There is one song, kept for the door, and nobody ever gets to its last note. docs/SOUND.md explains; mix.ts has every level.
import type { GagId, GameAudio, GameEvent, GameView, HikMode, ObstacleId, PickupId, PlaceId } from '../contract';
import { HIC, LID } from '../core/tuning';
import { createBudget } from './budget';
import { createDesk, type AudioOptions, type HitOptions } from './desk';
import { atDoor, centsFor, createDoor, recording } from './door';
import { clamp, rnd } from './dsp';
import { GAGS, type Cue as Rung } from './gags';
import { HUGE, type How, type Kind } from './hic';
import { createFinale, type Out } from './finale';
import { createHum } from './hum';
import { createLids } from './lids';
import { createKinds, KIND_LEVEL } from './kinds';
import { gain, HIC_BY_PLACE, MIX } from './mix';
import { createQuiet, EVENING } from './quiet';
import type { Inst, Name } from './sounds';
import { BELLS, climb, ENDING } from './song';
import { createTalk } from './talk';
import { createWorld } from './world';

const WALKING: ReadonlySet<HikMode> = new Set(['walk', 'air', 'visit']);

/** What it sounds like to walk into each thing. */
const INTO: Record<ObstacleId, Rung[]> = {
  kerb: [[0, 'curb'], [0.02, 'scuff', -3]], bin: [[0, 'bin', 2]], lamp: [[0, 'gong', 2]], washing: [[0, 'cloth', 2], [0.12, 'cloth']],
  bikes: [[0, 'clatter', 1], [0.11, 'clatter', -1], [0.2, 'clatter', -3, 1.2]], hammock: [[0, 'cloth']], undrawn: [[0, 'tear', 1]],
  cone: [[0, 'tock', 1], [0.09, 'tock', -3, 1.2]], barrier: [[0, 'plank', 1], [0.1, 'plank', -3, 0.85], [0.2, 'relay', -6]],
  crossout: [[0, 'stroke', 1], [0.08, 'stroke', 0, 1.3], [0.17, 'strokelet']], ducks: [[0.05, 'quack'], [0.5, 'quack', -4, 1.1], [0.62, 'peep', -5]],
  jogger: [[0, 'tomp'], [0.32, 'morning']],
};
/** The four ways a run ends. */
const ENDS: Record<'trip' | 'bonk' | 'woken' | 'out', Rung[]> = {
  trip: [[0.05, 'oof', -1], [0.17, 'curb', -6, 0.7], [0.3, 'tomp', -1], [0.42, 'tock', -9, 1.2]],
  bonk: [[0, 'tock', -1, 0.8], [0.07, 'pop', -2, 0.6], [0.4, 'inhat', -6], [0.85, 'tomp', -4]],
  woken: [[0.12, 'preben', -1], [1.3, 'shake', -4]],
  out: [[0.06, 'waaah', -2], [0.98, 'psock', -7], [1.12, 'psock', -7, 1.1], [1.4, 'tock', -3]],
};
/** The end of the song needs everybody at once. */
const TOGETHER: [Inst, number, number][] = [['still', 54, 66], ['house', 51, 75], ['reed', 57, 66], ['bom', 45, 51], ['hum', 63, 75], ['hik', 63, 75], ['horn', 81, 81]];
const STREET: Name[] = ['shoe', 'sock', 'land', 'oof', 'whoosh', 'curb', 'latch', 'keys', 'tock', 'scuff', 'circle', 'tomp', 'bend', 'hop', 'breath', 'stagger', 'whoa', 'lean'];
/** Who has something to say about a really big one. Three or four of them, but nobody who has said it a moment ago: after the third big one in a row they have all gone to bed. */
const NEIGHBOURHOOD: Name[] = ['shutter', 'sash', 'fardog', 'cough', 'shh', 'meow', 'claps', 'cutlery', 'knock'];
const SORRY = { trip: 0.72, bonk: 1.05, woken: 1.15, out: 1.6 };
/** What may be heard of a thing, ordered when it comes alive, well before he gets there. */
const THINGS: Record<ObstacleId, Name[]> = {
  kerb: ['curb', 'scuff', 'stagger', 'whoa', 'sorryWood'], bin: ['bin', 'lidBin', 'sorryBin', 'tock', 'flutter'], lamp: ['lamp', 'ahem', 'gong', 'tock', 'pop', 'inhat', 'sorryLamp'],
  washing: ['cloth', 'pop', 'inhat', 'sorryWood'], bikes: ['clatter', 'sorryIron'], hammock: ['cloth', 'presleep', 'preben', 'shake', 'mmYes'],
  undrawn: ['tear', 'waaah', 'psock', 'paper'], cone: ['lidCone', 'hat1', 'hat2', 'hat3', 'hatBye', 'squeak', 'cones', 'tock', 'flutter', 'sorryBin'], barrier: ['lidPlank', 'plank', 'relay', 'tock', 'sorryWood'],
  crossout: ['stroke', 'strokelet'], ducks: ['quack', 'peep', 'tock'], jogger: ['morning', 'tomp', 'flutter'],
};
const SNACKS: Record<PickupId, Name[]> = {
  water: ['glug'], boo: ['cloth', 'boo', 'proper', 'cshoe', 'gasp'], sandwich: ['sash', 'paper', 'splat', 'mmYes', 'mmHm', 'pop'],
};
const TALKING: Name[] = ['sorry', 'grunt', 'mumble', 'proud', 'ohq', 'sigh', 'hHmm', 'hWorry', 'cones', 'presleep', 'preben', 'morning', 'proper', 'hiksnore'];
/** Hiccups that lie ready besides the next big one. The number is how many of them. */
const STOCK: [string, number][] = [['small', 4], ['mid', 2], ['slip', 1], ['itself', 1], ['cone', 1], ['answer1', 1], ['answer2', 1], ['answer3', 1], ['answer4', 1]];

/** What is heard at nearly every fall, and need not be. */
const TUMBLE: ReadonlySet<Name> = new Set<Name>(['oof', 'curb', 'tock', 'tomp']);

export function createAudio(opts: AudioOptions = {}): GameAudio {
  const desk = createDesk(opts), { hit } = desk;
  let on = true, music = true, away = false, touched = false, view: GameView | undefined;

  const out: Out = {
    note(inst, midi, t, len, db, pan = 0) {
      const [slot, rate] = recording(inst, midi);
      desk.play(desk.get(slot), { t, db, rate, pan, len, band: true, ...(inst === 'hik' ? { says: 'shut' as const } : {}) });
    },
  };
  const budget = createBudget(() => desk.now), finale = createFinale(out), hum = createHum(desk), door = createDoor(desk, finale), talk = createTalk(desk, budget);
  const world = createWorld(desk), quiet = createQuiet(desk, budget), kinds = createKinds(), lids = createLids(desk, world);

  // ---------- everything is made ahead of time, the street first
  let comes: Kind = 'plain', atHome: Kind = 'double'; // the next big one is known before he knows it himself, and so is the one at the door
  for (const [s, n] of STOCK) for (let i = 0; i < n; i++) desk.want(`hic:${s}#${i}`);
  desk.want('hic:plain'); desk.want('hic:double'); kinds.run();
  let giants: number[] = [], giant = 0; // the biggest ones, all of them before any comes back
  const nextGiant = (): void => { if (!giants.length) { giants = Array.from({ length: HUGE }, (_, i) => i).sort(() => rnd() - 0.5); if (giants[0] === giant) giants.reverse(); } giant = giants.shift()!; desk.want(`hic:huge${giant}`); };
  let ready: PlaceId | 0 = 0, gagReady = '', carries = false, onPaper = false, chalked = false, material = 0, key = 0;
  const met = new Set<number>();
  const wantNotes = (list: [Inst, number, number][]): void => { for (const [i, a, z] of list) for (let m = a; m <= z; m += 3) desk.want(`inst:${i}:${m}`); };
  function prepare(v: GameView): void {
    if (ready !== v.place) {
      const first = !ready; ready = v.place;
      if (first) { desk.want('leak'); counting(); desk.wantKit(STREET); desk.wantKit(TALKING); nextGiant(); desk.wantKit(['pane', ...NEIGHBOURHOOD], 2); wantNotes(TOGETHER); for (const m of BELLS) desk.want(`bell:${m}`); }
      
      desk.wantKit(EVENING[v.place], 2);
    }
    const paper = v.place === 4 || (v.nextPlace === 4 && v.placeBlend > 0); if (paper && !onPaper) desk.wantKit(['pshoe', 'psock']); onPaper = paper;
    for (const q of v.obstacles) if (!met.has(q.key)) { met.add(q.key); desk.wantKit(THINGS[q.id], 3); lids.ready(q.id); }
    for (const q of v.pickups) if (!met.has(q.key)) { met.add(q.key); desk.wantKit(SNACKS[q.id], 3); }
    if (met.size > 400) met.clear();
    if (v.hik.sandwich && !carries) desk.wantKit(SNACKS.sandwich); carries = v.hik.sandwich;
    const line = v.texts.some((q) => q.style === 'record'); if (line && !chalked) desk.wantKit(['chalk', 'hey']); chalked = line;
    if (v.house?.gag && v.house.phase === 'approach' && v.house.p < 0.1) desk.wantKit(['sash', 'paper', 'splat', 'mmYes'], 2); // there may be a sandwich
    const g = v.house && v.house.phase !== 'done' && v.house.phase !== 'tag' ? v.house.gag : '';
    if (g && g !== gagReady) { gagReady = g; desk.wantKit(GAGS[g].cues.map((c) => c[1]), 2); }
  }

  /** What counts him down, and from which note: another one every run. */
  function counting(): void {
    material = (material + 1 + Math.floor(rnd() * 2)) % 3; key = Math.floor(rnd() * 8) - 4;
    for (const p of [0.25, 0.5, 0.75, 1]) desk.want(`cluck:${climb(p, key)}:${material}`);
  }

  // ---------- events
  let foot = 0, lastHic = -1, cured = false, result = 0, story = 0, stock = 0, song = false, still = 0, eased = false, bikes = 0;
  const climbs = (list: readonly Rung[], db: number): void => { for (const [t, n, d = 0, rate = 1] of list) hit(n, db + d, { t, rate }); };
  /** Makes room in the music for something that is being told. */
  function dim(db: number, seconds: number): void { story = Math.max(story, desk.now + seconds); desk.music.gain.setTargetAtTime(gain(db), desk.now, 0.05); }
  const ring = (i: number, db: number): void => { desk.play(desk.get(`bell:${BELLS[clamp(i, 0, 5)]}`), { db, pan: (i - 2.5) * 0.14, rate: 0.998 + 0.004 * rnd() }); };

  function step(pitch: number): void {
    foot ^= 1;
    if (cured) { hit('cshoe', MIX.step + 3); return; }
    const paper = view?.place === 4, shoe: Name = paper ? (foot ? 'pshoe' : 'psock') : foot ? 'shoe' : 'sock';
    hit(shoe, MIX.step + (foot ? 1.5 : -1) + 2 * rnd() - 1, { pan: foot ? 0.08 : -0.08, rate: 0.94 + 0.12 * rnd() });
    if (pitch > 0.05) { talk.hush(); world.under(); desk.play(desk.get(`cluck:${climb(pitch, key)}:${material}`), { db: MIX.count + (pitch - 1) * 4 + (world.playing ? 4 : 0) }); }
    // Bicycles that are lying down ring once more as he walks across them.
    const x = view?.hik.x ?? 0, o = view?.obstacles.find((b) => b.id === 'bikes' && b.fallen && x > b.x && x < b.x + b.w);
    if (o) ring(Math.floor(((x - o.x) / o.w) * 6), MIX.bells - 9);
  }

  /** Something short is a jerk of the body. Something that was held for more than half a second is an event. */
  function hic(how: How, power: number, itself: boolean, big: boolean, lid: boolean): void {
    const p = clamp(power, 0, 1), here = HIC_BY_PLACE[view?.place ?? 1];
    if (how === 'cone') { if (budget.fair('cone hic', 20)) desk.play(desk.take('hic:cone#0'), { db: MIX.cone, pan: 0.3, to: desk.voice }); return; }
    if (desk.now - lastHic < 0.05) return; // nobody can hiccup twice at once
    lastHic = desk.now; thaw(); desk.lightsUp(); hum.stop(); talk.hush(); talk.tookOff(view); door.letGo(); finale.due = undefined;
    desk.hushSong(0.012);
    if (how === 'house') {
      if (itself) { desk.play(desk.take('hic:itself#0'), { db: MIX.itself, to: desk.voice }); return; }
      desk.play(desk.take(`hic:${atHome}`, false), { db: MIX.big + 1 + (KIND_LEVEL[atHome] ?? 0), to: desk.voice }); kinds.heard(atHome, desk.now);
      atHome = kinds.choose(desk.now + 20, true, comes); desk.want(`hic:${atHome}`);
      const says = budget.any(['answer1', 'answer2', 'answer3', 'answer4'] as const, 50); if (says) desk.play(desk.take(`hic:${says}#0`), { db: MIX.answer, t: desk.now + 0.1, to: desk.voice });
      return;
    }
    if (how === 'slip') { desk.play(desk.take('hic:slip#0'), { db: MIX.slip + here, to: desk.voice }); world.startle(); return; }
    if (big) { giantHic(); return; }
    if (how !== 'let' || p < 0.3) { desk.play(desk.take(`hic:small#${(stock = (stock + 1) % 4)}`), { db: MIX.small + here + 3 * p - (lid ? 5 : 0), rate: 0.9 + 0.2 * rnd(), to: desk.voice }); return; }
    if (p < 0.55) { desk.play(desk.take(`hic:mid#${(stock = (stock + 1) % 4) % 2}`), { db: MIX.mid + here, to: desk.voice }); return; }
    desk.play(desk.take(`hic:${comes}`, false), { db: MIX.big + here + (KIND_LEVEL[comes] ?? 0) + (p - 1) * 4, rate: 0.9 + 0.14 * p, to: desk.voice });
    kinds.heard(comes, desk.now); comes = kinds.choose(desk.now + 6, false, atHome); desk.want(`hic:${comes}`);
    world.startle();
  }

  /** He stands quite still, and so does everything else. Not at the door: there he has to hear how close he is. */
  function hush(): void {
    if (atDoor(view!) !== undefined) return;
    still = desk.now; eased = false; hum.stop(); talk.hush(); desk.freeze(true);
  }
  function thaw(): void { if (still) { still = 0; desk.freeze(false); } }
  /** And then the biggest there is. Lights go on, and in a while the street has an opinion, never in quite the same order. */
  function giantHic(): void {
    desk.play(desk.take(`hic:huge${giant}`, false), { db: MIX.huge + HIC_BY_PLACE[view?.place ?? 1], to: desk.voice }); nextGiant(); world.startle(true);
    if (budget.fair('pane', 50)) for (let i = 0; i < 3; i++) hit('pane', MIX.thing - 4 - i, { t: 0.42 + i * 0.13 + 0.05 * rnd(), rate: 0.84 + i * 0.12, pan: [-0.5, 0.4, 0][i]! });
    for (let i = 0, t = 1.35 + 0.3 * rnd(); i < 4; i++, t += 0.32 + 0.4 * rnd()) { const n = budget.any(NEIGHBOURHOOD, 65); if (n) hit(n, MIX.thing - 3, { t, pan: rnd() * 1.4 - 0.7, rate: 0.92 + 0.16 * rnd() }); }
    desk.wantKit(NEIGHBOURHOOD, 2);
  }

  function land(power: number): void {
    const p = clamp(power, 0, 1);
    hit('land', MIX.land + 9 * p, { rate: 1.12 - 0.22 * p + 0.06 * rnd() }); foot = 1;
    if (cured) return;
    if (p > 0.5 && !story && budget.fair('oof', 80)) hit('oof', MIX.land + 4 + 3 * p, { t: 0.03, rate: 0.95 + 0.2 * rnd() });
    if (result) { // it was a good one, and the number is on the pavement now: the house on her note, and him on his
      dim(MIX.underMeasure, 2.2);
      desk.play(desk.get(`two:${result}`), { db: MIX.measure, t: desk.now + 0.06, to: desk.voice, says: 'dip' }); result = 0;
    } else if (!world.playing && music && talk.since > 25 && !view?.house && !view?.hik.holding && budget.fair('he hums the song', 400)) { talk.busy(finale.hums(desk.now + 0.1)); desk.heard('song:hik', desk.now, 1.5); }
    else talk.landed(view, p);
  }

  function fall(kind: keyof typeof ENDS, thing: ObstacleId): void {
    thaw(); lids.over(); hum.stop(); desk.hushSong(0.16);
    climbs(INTO[thing], MIX.fall - 1); climbs(ENDS[kind].filter(([, n]) => !TUMBLE.has(n) || budget.fair(n)), MIX.fall);
    if (budget.fair('circle')) hit('circle', MIX.pencil, { t: 0.03, pan: 0.15 });
    // He is always sorry. He does not always say so.
    const n = budget.any(['sorry', 'sigh', 'mumble', 'mmHm'] as const, 50); if (n) hit(n, MIX.fall - 7, { t: SORRY[kind], rate: 0.95 + 0.1 * rnd() });
    if (rnd() < 0.4 && budget.fair('hWorry', 90)) hit('hWorry', MIX.homeTalk - 6, { t: 2.3, pan: 0.5 }); // somewhere, she heard that
  }

  /** The gag, with the light on the one noise that is the joke. If he hiccups again meanwhile, the light goes out. */
  function tell(id: GagId): void {
    const { cues, joke } = GAGS[id], at = lastHic;
    climbs(cues, MIX.story);
    desk.soon(cues[joke]![0] - 0.02, () => { if (lastHic === at && !hum.on) desk.spotlight(0.32); });
  }

  function cure(yes: boolean): void {
    cured = yes;
    if (!yes) { desk.room(view?.place ?? 1); return; }
    hum.stop(); world.stop(0.02); desk.hushSong(0.012); desk.room(0); hit('proper', MIX.talk, { t: 1.05 });
  }

  function one(e: GameEvent, all: GameEvent[]): void {
    const T = MIX.thing, a = (t: number, more: HitOptions = {}): HitOptions => ({ t, ...more });
    switch (e.type) {
      case 'step': step(clamp(e.pitch, 0, 1)); break;
      case 'holdStart': break; // frame() follows hik.holding, so the hum cannot get stuck
      case 'full': break; // the hum shakes, and says so better
      case 'hic': hic(e.how, e.power, e.how === 'house' && all.some((x) => x.type === 'gag' && x.id === 'houseHasIt'), !!e.big, all.some((x) => x.type === 'bounce')); break;
      case 'bounce': lids.bounce(e.id, e.n, clamp(e.power, 0, 1), all.some((x) => x.type === 'hic') ? HIC.low + (HIC.high - HIC.low) * e.power : LID.held, music); break;
      case 'pavement': lids.pavement(e.n); break;
      case 'big': hush(); break;
      case 'startle': hit('ahem', T - 1, { t: 0.14, pan: 0.35 }); break;
      case 'hatOn': hit((['hat1', 'hat2', 'hat3'] as const)[clamp(e.n, 1, 3) - 1]!, T + 4, { t: 0.13, pan: 0.05 }); break;
      case 'hatLost': if (budget.fair('tock')) hit('tock', T - 1); hit('flutter', T - 3, a(0.05)); hit('hatBye', T, a(0.09, { pan: -0.3 })); break;
      case 'land': land(e.power); break;
      case 'near': { const n = budget.any(['gasp', 'whoosh'] as const, 40); if (n) hit(n, T - 5, { rate: n === 'gasp' ? 1.5 : 1 }); break; }
      case 'hat': if (budget.fair('tock')) hit('tock', T - 2); if (budget.fair('flutter')) hit('flutter', T - 3, a(0.05)); break;
      case 'stumble': hit('stagger', T - 2, { rate: 0.94 + 0.12 * rnd() }); if (budget.fair('whoa', 25)) hit('whoa', MIX.talk + 1, a(0.13)); break; // he stays on his feet, and nobody is more surprised
      case 'bikeFall': if (!e.i) bikes = budget.fair('bikes', 45) ? 0 : 6; hit('clatter', T - 5 - bikes - e.i * 0.5, a(0.03, { rate: 0.92 + e.i * 0.04, pan: (e.i - 2.5) * 0.12 })); ring(e.i, MIX.bells - bikes / 2); break;
      case 'coneCaught': if (budget.fair('squeak', 45)) hit('squeak', T - 1, { pan: 0.3 }); break;
      case 'lampBend': if (budget.fair('lamp', 80)) hit('lamp', T - 2, { pan: 0.25 }); else if (budget.fair('bend', 40)) hit('bend', T - 9, { pan: 0.25, rate: 0.85 + 0.3 * rnd() }); break;
      case 'joggerHi': hit('morning', T + 2, { pan: 0.3 }); break;
      case 'ducks':
        hit('quack', T - 1, { pan: 0.2 }); hit('tock', T - 9, a(0.62, { rate: 1.9, pan: 0.5 }));
        for (let i = 0; i < 4; i++) hit('peep', T - 4 - i, a(0.2 + i * 0.11, { rate: 0.94 + i * 0.07, pan: 0.2 + i * 0.08 }));
        break;
      case 'pickup':
        if (e.id === 'water') hit('glug', T + 2);
        else if (e.id === 'sandwich') climbs([[0, 'sash', -1], [0.3, 'paper'], [0.42, 'splat', -6, 1.3], [0.6, 'mmYes', 1]], T);
        else { hit('cloth', T); hit('boo', T + 1, a(0.03)); cure(true); }
        break;
      case 'cureEnd': cure(false); break;
      case 'sandwichUsed': climbs([[0, 'splat', 4], [0.12, 'mmHm', 1], [0.22, 'pop', 3, 0.8]], T); break;
      case 'gate': if (budget.fair('latch', 90)) hit('latch', T - 3); if (budget.fair('keys')) hit('keys', T - 7, a(0.55)); break;
      case 'gag': if (e.phase === 'turn') { if ((view?.dist ?? 0) > 10) world.door(); dim(MIX.underStory, 2.7); tell(e.id); } break; // scored from the hiccup on, the tag included
      case 'measure': if (e.cm <= 30) { result = centsFor(e.cm); desk.want(`two:${result}`); } break; // heard when he lands, if it was close
      case 'fall': fall(e.kind, e.by); break;
      case 'restart':
        // Another go in the same evening. What was heard a moment ago is still a moment ago.
        thaw(); lids.over(); world.alone(); hum.stop(); desk.hushAll(0.02); talk.restart(); kinds.run(); counting(); finale.due = undefined; cured = false; result = 0; song = false; desk.room(view?.place ?? 1);
        hit('whoosh', T - 9, { rate: 0.75 + 0.2 * rnd() }); break;
      case 'place': break; // other things can be heard there, see quiet.ts
      case 'trick': if (e.on && e.id === 'lean' && budget.fair('lean')) hit('lean', T - 6); break;
      case 'record': hit('chalk', T); hit('hey', T, a(0.12)); break;
      default: { const nothing: never = e; void nothing; } // a new event has to be given a sound, or a reason
    }
  }

  // ---------- each frame
  let stride = 0, last = 0, hat = 0, gruntAt = -9, hopPhase = 0, hops = 0, snoreAt = 0, snores = 0, sung = false, found = 0;

  let sings = false, tiptoes = false;
  function behind(dt: number): void { // a note to a hop: now and then she hums the end of his song, in tune, behind the roofs
    const old = hopPhase; hopPhase = (hopPhase + dt / 0.46) % 1;
    if (hopPhase >= old) return;
    if (!hops) { tiptoes = !budget.fair('hops', 150); sings = music && !world.playing && budget.fair('she hums the song', 300); }
    if (sings && !hops) desk.heard('song:behind', desk.now, 3);
    if (!tiptoes) hit('hop', MIX.thing - 13, { rate: 0.9 + 0.2 * rnd(), pan: 0.35 });
    const tune = ENDING.filter(([x]) => x >= 0), n = tune[hops++ % tune.length]!;
    if (sings) out.note('house', n[1] - 12, desk.now, 0.4, MIX.homeTalk - 5, 0.4);
  }

  /** He snores a few times. She comes hopping in, stands over him and sings it to him, up to the note before the last. */
  function asleep(v: GameView): void {
    const t = desk.now, p = v.house?.phase === 'waiting' ? v.house.p : 0;
    if (!snoreAt) { snoreAt = t + 0.4; snores = 0; found = 0; sung = false; }
    if (t > snoreAt && snores < 6) { hit('hiksnore', MIX.asleep + 1); snoreAt = t + 3.1; snores++; }
    const at = Math.floor(p * 5 + 1e-6);
    if (at > found) { found = at; hit('hop', MIX.thing - 8 + at * 1.5, { pan: -0.6 + at * 0.1, rate: 0.95 + 0.1 * rnd() }); }
    if (p >= 1 && !sung) { sung = true; if (music && budget.fair('lullaby', 240)) { finale.lullaby(t + 0.7); desk.heard('song:lullaby', t, 7); } }
  }

  function frame(v: GameView): void {
    if (on && !away) { prepare(v); desk.bakeOne(); }
    const was = view; view = v;
    if (!running()) return;
    const t = desk.now, h = v.hik, free = WALKING.has(h.mode), dt = t - last;
    desk.comeOn();
    // Feet are the clock.
    const ds = h.stride - stride;
    if ((h.mode === 'walk' || h.mode === 'visit') && was?.hik.mode === h.mode && ds > 0 && ds < 3 && dt > 0.001 && dt < 0.1)
      finale.stepTime += (clamp((Math.PI * dt) / ds, 0.11, 0.7) - finale.stepTime) * 0.12;
    stride = h.stride; last = t;
    if (was && was.place !== v.place && !cured) desk.room(v.place);
    finale.holding = h.holding;
    if (story && t > story) { story = 0; desk.music.gain.setTargetAtTime(gain(MIX.music), t, 0.3); }

    // He may pick up the sheet in mid-air, so being cured lasts until we are told, or until he plainly is not.
    if (h.mode === 'cured' && !cured) cure(true); else if (cured && h.mode === 'walk' && was?.hik.mode === 'walk') cure(false);
    // The song at the door: not every time, or it would be a doorbell.
    const near = v.house?.phase === 'behind' || v.house?.phase === 'waiting' || v.house?.phase === 'approach' || v.house?.phase === 'turn' || v.house?.phase === 'tag';
    if (atDoor(v) === undefined) song = false; else if (atDoor(was ?? v) === undefined || !was) { song = music && budget.fair('the song', 140); if (song) { desk.heard('song:door', t, 3); world.rest(13); } }
    if (free) door.together(v, dt, song); else finale.due = undefined;
    finale.run(t);
    world.frame(v, finale.stepTime, music && !cured && !near && h.mode !== 'asleep', v.tricks.includes('lean') ? h.slope : 0);
    if (free && !cured) quiet(v, world.playing || near || lids.busy);

    if (still && !h.holding) thaw(); else if (still && !eased && t - still > 0.2) { eased = true; desk.freeze(true, 0.2); } // with a glass of water it may take longer than a moment
    if (h.holding && free && !still) {
      if (!hum.on) { talk.hush(); hum.start(v); if (atDoor(v) === undefined && talk.grunts(v)) gruntAt = t; }
      if (t - gruntAt > 0.07) hum.move(v);
    } else hum.stop();
    if (free && !cured) talk.frame(v);
    if (v.house?.phase !== 'behind') hops = 0; else if (free) behind(dt);
    door.lamp(v, free);
    if (hat > 0 && h.hatOff === 0 && free && budget.ago('tock') < 3) hit('tock', MIX.thing - 4, { rate: 0.9 });
    hat = h.hatOff;
    if (h.mode === 'asleep') asleep(v); else if (snoreAt) { if (sung) desk.hushSong(0.05); snoreAt = 0; }
  }

  // ---------- on, off, away
  const real = (): AudioContext | undefined => (opts.ctx ? undefined : (desk.ctx as AudioContext | undefined));
  const running = (): boolean => !!desk.ctx && on && !away && (!!opts.ctx || desk.ctx.state === 'running');
  /** Safe to call at any time. A phone may refuse; then the next touch tries again. */
  function wake(): void {
    if (!on || away || !touched) return;
    if (!desk.ctx) {
      const C = opts.ctx ? undefined : globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!opts.ctx && !C) return;
      try { desk.build(opts.ctx ?? new C!({ latencyHint: 'interactive' }), on); } catch { return; }
      const c = real(); // a call or Siri stops the sound without hiding the page; come back when it lets go
      if (c) c.onstatechange = () => { if (c.state !== 'running') setTimeout(wake, 250); };
    }
    const c = real();
    if (c && c.state !== 'running') c.resume().catch(() => {});
  }
  const rest = (): void => { real()?.suspend().catch(() => {}); };
  const silence = (): void => { thaw(); hum.stop(); world.stop(0.01); finale.due = undefined; desk.hushAll(0.01); };
  return {
    unlock() { touched = true; wake(); }, // with the sound off there is nothing to build
    setOn(v) {
      on = v;
      if (v) wake();
      if (!desk.ctx) return;
      desk.master.gain.setTargetAtTime(v ? 1 : 0, desk.now, 0.015);
      if (!v) { silence(); setTimeout(() => { if (!on) rest(); }, 200); }
    },
    setMusic(v) { // the neighbours and the song. Feet, hum, the four steps and the note at the door go on
      music = v;
      if (!v && desk.ctx) { world.stop(0.1); finale.due = undefined; song = false; desk.hushSong(0.1); }
    },
    suspend() { away = true; silence(); rest(); },
    resume() { away = false; wake(); },
    events(list) { if (running()) for (const e of list) one(e, list); },
    frame,
  };
}
