// Hik's ears. A quiet street at night: his feet, his breath, somebody's window with somebody practising in it.
// What can be recognised comes seldom (budget.ts), and the big hiccups are many different animals (hic.ts, kinds.ts).
// There is one song, kept for the door, and nobody ever gets to its last note. docs/SOUND.md explains; mix.ts has every level.
import type { GagId, GameAudio, GameEvent, GameView, HikMode, ObstacleId, PickupId, PlaceId } from '../contract';
import { wayOf } from '../core/otherway';
import { HIC, LID } from '../core/tuning';
import { createBudget } from './budget';
import { createDesk, type AudioOptions, type HitOptions } from './desk';
import { atDoor, centsFor, createDoor, recording } from './door';
import { clamp, rnd } from './dsp';
import { GAGS, type Cue as Rung } from './gags';
import { HUGE, type How, type Kind } from './hic';
import { createFinale, type Out } from './finale';
import { createHome, createTimeline } from './home';
import { ANSWERS, COMES, FETCHED, NEXT_DOOR, RARES, type Say } from './sights';
import { EVES, type Eve } from './tonight';
import { createHum } from './hum';
import { createLids, slotFor, stairs } from './lids';
import { cuesOf, FOR, WALTZ } from './nearly';
import { createKinds, KIND_LEVEL } from './kinds';
import { gain, HIC_BY_PLACE, MIX, SEND } from './mix';
import { createPulse } from './pulse';
import { createQuiet, EVENING } from './quiet';
import { chime, climb, cluckFor, CLUCKS, fanfare, fit, fromG, nearest, rateFor, rising } from './key';
import { GLUG, HEY, type Inst, type Name } from './sounds';
import { BELLS, ENDING } from './song';
import { createTalk } from './talk';
import { createWorld } from './world';

const WALKING: ReadonlySet<HikMode> = new Set(['walk', 'air', 'visit']);

/** What it sounds like to walk into each thing. */
const INTO: Record<ObstacleId, Rung[]> = {
  arcade: [[0, 'pageturn']],
  marathon: [[0, 'tomp'], [0.12, 'tomp', -3]],
  neon: [[0, 'clang'], [0.09, 'zap', -4]],
  queue: [[0, 'tuts']],
  gum: [[0, 'stretch']],
  zebra: [[0, 'clop']],
  cold: [[0, 'shiver']],
  owl: [[0, 'hoot']],
  musician: [[0, 'wheeze']],
  scarecrow: [[0, 'rustle']],
  // band J, from 5100 m
  statue: [[0, 'clang'], [0.1, 'flutter']], lampsabed: [[0, 'clang', -5]], moon: [[0, 'gong']], hand: [[0, 'bin'], [0.08, 'stroke']], everything: [[0, 'topple'], [0.12, 'tock', -3]], preben: [[0, 'mmHm']], desk: [[0, 'clonk'], [0.08, 'tock']],
  eraser: [[0, 'rustle']], joggerwalks: [[0, 'morning']], house: [[0, 'knock']],
  // band F, from 2500 m
  walkway: [[0, 'belt']], carpet: [[0, 'unroll']], plank: [[0, 'twang'], [0.3, 'curb', -4]], bubble: [[0, 'pop']], band: [[0, 'pah'], [0.12, 'tomp', -4]], fountain: [[0, 'jet'], [0.1, 'splish', -3]], castle: [[0, 'bouncy']], feather: [[0, 'flutter']], revolving: [[0, 'pane']], springs: [[0, 'boink']], /*Fi*/
  kerb: [[0, 'curb'], [0.02, 'scuff', -3]], bin: [[0, 'bin', 2]], lamp: [[0, 'gong', 2]], washing: [[0, 'cloth', 2], [0.12, 'cloth']],
  bikes: [[0, 'clatter', 1], [0.11, 'clatter', -1], [0.2, 'clatter', -3, 1.2]], hammock: [[0, 'cloth']], undrawn: [[0.8, 'tear', 1]],
  cone: [[0, 'tock', 1], [0.09, 'tock', -3, 1.2]], barrier: [[0, 'plank', 1], [0.1, 'plank', -3, 0.85], [0.2, 'relay', -6]],
  crossout: [[0, 'stroke', 1], [0.08, 'stroke', 0, 1.3], [0.17, 'strokelet']], ducks: [[0.05, 'quack'], [0.5, 'quack', -4, 1.1], [0.62, 'peep', -5]],
  jogger: [[0, 'tomp'], [0.32, 'morning']],
  mattress: [[0, 'pomf']], football: [[0, 'pok']], puddle: [[0, 'splish']], cyclist: [[0, 'brring', -3], [0.08, 'clatter', -4]], yawn: [[0, 'haah']], hose: [[0, 'thwap']], parrot: [[0, 'morning']], cement: [[0, 'squelch']], newspaper: [[0, 'newsflap']], // version 1.5
  squeak: [[0, 'eek']], mower: [[0, 'tock', 1], [0.08, 'whirr', -3]], letterbox: [[0, 'gulp']], leaves: [[0, 'rustle']], cure: [[0, 'tut']], kite: [[0, 'thrum'], [0.12, 'flutter', -4]],
  alarm: [[0, 'weeoo']],
  beachball: [[0, 'bop']],
  boom: [[0, 'dingding']],
  trampoline: [[0, 'sproing']],
  balloons: [[0, 'squeeky']],
  underpass: [[0, 'dripdrop']],
  bags: [[0, 'bagful']],
  scaffold: [[0, 'clonk']],
  // band G into
  snail: [[0, 'slither']],
  sweeper: [[0, 'bristles']],
  moles: [[0, 'popup']],
  drawbridge: [[0.6, 'splish']],
  crystal: [[0, 'tomp'], [0.08, 'tut']],
  torch: [[0, 'torchclick'], [0.25, 'tut']],
  yesterday: [[0, 'dulltumble']],
  wedding: [[0, 'plates'], [0.1, 'cloth', -3]],
  // band C into
  duckling: [[0, 'peep']],
  photo: [[0, 'click']],
  geese: [[0.05, 'honk']],
  bucket: [[0, 'tock', 1, 0.7], [0.06, 'slosh', -1]],
  scooters: [[0, 'tring', -3], [0.1, 'tomp', -2]],
  blower: [[0, 'blow']],
  stairs: [[0, 'curb']],
  fog: [[0, 'foglow', -2]],
  followers: [[0, 'mrow', -4]],
  icecream: [[0, 'bin', -2, 0.7]],
  wind: [[0, 'gust']],
  skates: [[0, 'clatter', -5]],
  drum: [[0, 'thump']],
  roofs: [[0, 'bin', -3, 0.75]],
  film: [[0, 'slate']],
  gnomes: [[0, 'tock', 1, 0.7], [0.07, 'tock', -2, 0.62]],
  swing: [[0, 'tock', 0, 0.8], [0.08, 'swoosh', -5]],
  steam: [[0, 'puff']],
  paperboy: [[0, 'bundle', 1], [0.1, 'paper', -4]],
  otherhik: [[0, 'otherhic']],
  bus: [[0, 'bin', 1, 0.6], [0.12, 'tock', -4, 0.8]],
  drone: [[0, 'bin', 0, 0.8], [0.06, 'hover', -4]],
  garage: [[0, 'bin', 0, 0.62], [0.08, 'roller', -5]],
  cat: [[0.03, 'mrow', -2]], sprinkler: [[0, 'scuff', 1], [0.1, 'splat', -3]], skateboard: [[0, 'deck']], pigeons: [[0, 'wings']], dog: [[0, 'woof']],
  gate: [[0, 'bolt', 1], [0.11, 'bolt', -5, 0.84]],
  crossing: [[0, 'bin', -1, 0.72], [0.1, 'tock', -5, 0.9]], // a bonnet
  seesaw: [[0, 'plank', 0, 0.8], [0.12, 'tock', -5]], flowers: [[0, 'flutter', -2]], watchman: [[0, 'plank', 0, 0.9], [0.1, 'tock', -4]], sofa: [[0, 'cloth', 1], [0.1, 'tomp', -3]], lead: [[0, 'tomp'], [0.12, 'yip', -4], [0.4, 'morning']],
  trolley: [[0, 'bolt', 0, 1.4], [0.09, 'bolt', -5, 1.7], [0.2, 'tock', -6, 1.3]],
  pram: [[0.04, 'coo', 3, 1.45], [0.3, 'pane', -3], [0.43, 'pane', -6, 1.15], [0.58, 'pane', -8, 0.9]], // it is awake, and one window after the other goes up
};
/** The four ways a run ends. */
const ENDS: Record<'trip' | 'bonk' | 'woken' | 'out', Rung[]> = {
  trip: [[0.05, 'oof', -1], [0.17, 'curb', -6, 0.7], [0.3, 'tomp', -1], [0.42, 'tock', -9, 1.2]],
  bonk: [[0, 'tock', -1, 0.8], [0.07, 'pop', -2, 0.6], [0.4, 'inhat', -6], [0.85, 'tomp', -4]],
  woken: [[0.12, 'preben', -1], [1.3, 'shake', -4]],
  out: [[0.16, 'ohq', -3], [0.5, 'mmHm', -4], [0.84, 'waaah', -2], [1.78, 'psock', -7], [1.92, 'psock', -7, 1.1], [2.2, 'tock', -3]], // he looks down, he looks at us
};
/** The end of the song needs everybody at once. */
const TOGETHER: [Inst, number, number][] = [['still', 54, 66], ['house', 51, 75], ['reed', 57, 66], ['bom', 45, 51], ['hum', 63, 75], ['hik', 63, 75], ['horn', 81, 81]];
const STREET: Name[] = ['shoe', 'sock', 'land', 'alight', 'mp', 'oof', 'whoosh', 'curb', 'latch', 'keys', 'tock', 'scuff', 'circle', 'tomp', 'bend', 'hop', 'breath', 'stagger', 'whoa', 'lean'];
/** Who has something to say about a really big one. Three or four of them, but nobody who has said it a moment ago: after the third big one in a row they have all gone to bed. */
const NEIGHBOURHOOD: Name[] = ['shutter', 'sash', 'fardog', 'cough', 'shh', 'meow', 'claps', 'cutlery', 'knock'];
/** The rest of what may be wanted without a warning: a wish that comes true, somebody who is glad, a door that has been missed again. */
const ALWAYS: Name[] = ['crossed', 'gasp', 'flutter', 'strokelet', 'crowd', 'claps', 'hYes', 'mmHm', 'creak', 'hat1', 'hatBye', 'mattress', 'pane', 'chalk', 'hey', 'cshoe', 'shutters'];
const SORRY = { trip: 0.72, bonk: 1.05, woken: 1.15, out: 2.4 };
/** What may be heard of a thing, ordered when it comes alive, well before he gets there. */
const THINGS: Record<ObstacleId, Name[]> = {
  arcade: ['pageturn'],
  marathon: ['tomp', 'morning'],
  neon: ['clang', 'zap'],
  queue: ['tuts'],
  gum: ['stretch'],
  zebra: ['clop'],
  cold: ['shiver'],
  owl: ['hoot', 'flutter'],
  musician: ['wheeze'],
  scarecrow: ['rustle'],
  statue: ['clang', 'flutter'], lampsabed: ['clang'], moon: ['gong'], hand: ['bin', 'stroke', 'strokelet'], everything: ['topple', 'tock'], preben: ['mmHm'], desk: ['clonk', 'tock'], eraser: ['rustle'], joggerwalks: ['morning'], house: ['knock', 'casters'],
  // band F, from 2500 m
  walkway: ['belt'], carpet: ['unroll'], plank: ['twang', 'tock'], bubble: ['blop', 'pop'], band: ['pah', 'tomp'], fountain: ['jet', 'splish'], castle: ['bouncy'], feather: ['tehee', 'flutter'], revolving: ['revolve', 'tock'], springs: ['boink'], /*Ft*/
  kerb: ['curb', 'scuff', 'stagger', 'whoa', 'sorryWood'], bin: ['bin', 'lidBin', 'sorryBin', 'tock', 'flutter'], lamp: ['lamp', 'ahem', 'gong', 'tock', 'pop', 'inhat', 'sorryLamp'],
  washing: ['cloth', 'pop', 'inhat', 'sorryWood'], bikes: ['clatter', 'sorryIron'], hammock: ['cloth', 'presleep', 'preben', 'shake', 'mmYes'],
  undrawn: ['ohq', 'mmHm', 'gasp', 'proud', 'tear', 'waaah', 'psock', 'paper'], cone: ['lidCone', 'hat1', 'hat2', 'hat3', 'hatBye', 'squeak', 'cones', 'tock', 'flutter', 'sorryBin'], barrier: ['lidPlank', 'plank', 'relay', 'tock', 'sorryWood'],
  crossout: ['stroke', 'strokelet'], ducks: ['quack', 'peep', 'tock'], jogger: ['morning', 'tomp', 'flutter'],
  mattress: ['pomf'], football: ['pok', 'yay'], puddle: ['splish'], cyclist: ['brring', 'clatter'], yawn: ['haah'], hose: ['thwap', 'fsst'], parrot: ['morning', 'flutter'], cement: ['squelch'], newspaper: ['newsflap', 'paper'], // version 1.5
  squeak: ['eek', 'paper'], mower: ['whirr', 'tock'], letterbox: ['gulp', 'flutter', 'hat1'], leaves: ['rustle'], cure: ['ahem', 'tut', 'mmHm'], kite: ['thrum', 'flutter'],
  alarm: ['weeoo'],
  beachball: ['bop'],
  boom: ['dingding'],
  trampoline: ['sproing'],
  balloons: ['squeeky'],
  underpass: ['dripdrop'],
  bags: ['bagful'],
  scaffold: ['clonk'],
  // band G things
  snail: ['slither'],
  sweeper: ['bristles', 'splish', 'hat1'],
  moles: ['popup'],
  drawbridge: ['tolling', 'splish'],
  crystal: ['glassgone', 'tut', 'tomp'],
  torch: ['torchclick'],
  yesterday: ['dulltumble'],
  wedding: ['plates'],
  // band C things
  duckling: ['peep', 'quack'],
  photo: ['click', 'paper'],
  geese: ['honk', 'peep'],
  bucket: ['slosh', 'tock'],
  scooters: ['tring', 'yay', 'wheels', 'tomp'],
  blower: ['blow', 'flutter'],
  stairs: ['curb', 'tock'],
  fog: ['foglow', 'foghigh'],
  followers: ['mrrp', 'peep', 'tock'],
  icecream: ['jimmies', 'bin'],
  wind: ['gust', 'flutter'],
  skates: ['casters', 'clatter'],
  drum: ['thump'],
  roofs: ['tinroof', 'bin'],
  film: ['slate', 'tut'],
  gnomes: ['topple', 'tock'],
  swing: ['swoosh', 'tock'],
  steam: ['puff', 'lidrattle'],
  paperboy: ['bundle', 'brring', 'paper'],
  otherhik: ['otherhic', 'flutter'],
  bus: ['busdoor', 'bin', 'tock'],
  drone: ['hover', 'bin', 'flutter'],
  garage: ['roller', 'bin', 'tock'],
  cat: ['mrow', 'prrt', 'bin', 'tock'], sprinkler: ['sprinkle', 'scuff', 'splat', 'paper'], skateboard: ['deck', 'wheels', 'bin', 'tock', 'whoa'], pigeons: ['wings', 'hatBye', 'hat1', 'flutter'], dog: ['woof'],
  gate: ['bolt', 'creak'], pram: ['coo', 'pane'], trolley: ['cart', 'bolt', 'tock'], crossing: ['signal', 'bin', 'tock'], seesaw: ['fling', 'plank', 'tock'], flowers: ['atchoo', 'flutter'], watchman: ['hrmph', 'plank', 'tock'], sofa: ['cushion', 'cloth', 'tomp'], lead: ['yip', 'morning', 'tomp'],
};
const SNACKS: Record<PickupId, Name[]> = {
  water: ['glug'], boo: ['cloth', 'boo', 'proper', 'cshoe', 'gasp'], sandwich: ['sash', 'paper', 'splat', 'mmYes', 'mmHm', 'pop'],
};
const TALKING: Name[] = ['sorry', 'grunt', 'mumble', 'proud', 'ohq', 'sigh', 'hHmm', 'hWorry', 'cones', 'presleep', 'preben', 'morning', 'proper', 'hiksnore'];
/** Hiccups that lie ready besides the next big one. The number is how many of them. */
const STOCK: [string, number][] = [['small', 4], ['mid', 2], ['slip', 1], ['itself', 1], ['cone', 1], ['answer1', 1], ['answer2', 1], ['answer3', 1], ['answer4', 1], ['answer5', 1], ['answer6', 1]];

/** What is heard at nearly every fall, and need not be. */
const TUMBLE: ReadonlySet<Name> = new Set<Name>(['oof', 'curb', 'tock', 'tomp']);

/** The tally ticks this long after he is past a thing. He is usually just coming down then, and a landing and its tick are two things to hear, not one. */
const TALLY_AFTER = 0.13;
export function createAudio(opts: AudioOptions = {}): GameAudio {
  const desk = createDesk(opts), { hit } = desk;
  let on = true, music = true, away = false, touched = false, view: GameView | undefined;

  const out: Out = {
    note(inst, midi, t, len, db, pan = 0) {
      const [slot, rate] = recording(inst, midi);
      desk.play(desk.get(slot), { t, db, rate, pan, len, band: true, ...(inst === 'hik' ? { says: 'shut' as const } : {}) });
    },
  };
  const budget = createBudget(() => desk.now), finale = createFinale(out), hum = createHum(desk, () => world.key), door = createDoor(desk, finale), talk = createTalk(desk, budget);
  const world = createWorld(desk), quiet = createQuiet(desk, budget), kinds = createKinds(), lids = createLids(desk, world), home = createHome(desk), aside = createTimeline(), slip = createTimeline(), funny = createTimeline();

  // ---------- everything is made ahead of time, the street first
  let comes: Kind = 'plain', atHome: Kind = 'double'; // the next big one is known before he knows it himself, and so is the one at the door
  for (const [s, n] of STOCK) for (let i = 0; i < n; i++) desk.want(`hic:${s}#${i}`);
  desk.want('hic:plain'); desk.want('hic:double'); kinds.run();
  let giants: number[] = [], giant = 0; // the biggest ones, all of them before any comes back
  const nextGiant = (): void => { if (!giants.length) { giants = Array.from({ length: HUGE }, (_, i) => i).sort(() => rnd() - 0.5); if (giants[0] === giant) giants.reverse(); } giant = giants.shift()!; desk.want(`hic:huge${giant}`); };
  let ready: PlaceId | 0 = 0, gagReady = '', carries = false, onPaper = false, chalked = false, hundreds = 0, material = 0, from = 0, keyWas = 0;
  const met = new Set<number>();
  const wantNotes = (list: [Inst, number, number][]): void => { for (const [i, a, z] of list) for (let m = a; m <= z; m += 3) { desk.keep([`inst:${i}:${m}`]); desk.want(`inst:${i}:${m}`); } };
  /** What a list of cues needs. */
  const wantSaid = (list: readonly Say[] = []): void => desk.wantKit(list.map((c) => c[1]), 2);
  let eveReady = '', rareReady = '', choral = false; const seen = new Map<number, { came: boolean; said: boolean }>();
  function prepare(v: GameView): void {
    const next = v.after?.tonight ?? v.tonight ?? '';
    if (next && next !== eveReady) { // known while he still lies there
      eveReady = next; const e = EVES[next as keyof typeof EVES]; desk.wantKit([...(e.open ? [e.open[0]] : []), ...(e.quiet ?? []), ...(e.feet ?? []), ...(e.says?.[0] ?? [])], 6);
      if (next === 'other') for (const k of ['small', comes]) desk.want(`hic:~${k}`); if (next === 'none') wantSaid(NEXT_DOOR);
    }
    for (const s of v.sights ?? []) if (!seen.has(s.x)) { seen.set(s.x, { came: false, said: false }); wantSaid(ANSWERS[s.id]); if (COMES[s.id]) desk.wantKit([COMES[s.id]!], 1); }
    if (seen.size > 40) seen.delete(seen.keys().next().value!);
    const r = v.rare ? v.rare.id : ''; if (r !== rareReady) { rareReady = r; for (const k in RARES) if (r && k.startsWith(r)) wantSaid(RARES[k]); if (r === 'horse') desk.wantKit(['clop']); if (r === 'friend') desk.wantKit(['slippers', 'politely', 'presleep']); if (r === 'lampWalk') desk.wantKit(['drag']); }
    for (const q of v.pickups) if (q.fetch && !met.has(-q.key - 1)) { met.add(-q.key - 1); desk.wantKit([FETCHED[q.fetch]], 2); }
    if (ready !== v.place) {
      const first = !ready; ready = v.place;
      if (first) { desk.want('leak'); counting(); desk.keep([...STREET, ...TALKING, ...ALWAYS].map((n) => `kit:${n}`)); desk.wantKit(ALWAYS); desk.wantKit(STREET); desk.wantKit(TALKING); nextGiant(); desk.wantKit(['pane', ...NEIGHBOURHOOD], 2); wantNotes(TOGETHER); for (const m of BELLS) { desk.keep([`bell:${m}`]); desk.want(`bell:${m}`); } for (const m of PANES) { desk.keep([`pane:${m}`]); desk.want(`pane:${m}`); } for (let m = 57; m <= 90; m += 3) { desk.keep([`lid:tick:${m}`]); desk.want(`lid:tick:${m}`); } }
      
      desk.wantKit(EVENING[v.place], 2);
    }
    if (doors >= 2 && !choral) wantNotes([['cello', 57, 57], ['choir', 57, 66], ['trumpet', 63, 75], ['recorder', 75, 87]]); choral = doors >= 2; // the door will need them
    const paper = v.place === 4 || (v.nextPlace === 4 && v.placeBlend > 0); if (paper && !onPaper) desk.wantKit(['pshoe', 'psock']); onPaper = paper;
    for (const q of v.obstacles) if (!met.has(q.key)) { met.add(q.key); desk.wantKit(THINGS[q.id], 3); if (FOR[q.id]) desk.wantKit(FOR[q.id]!, 1); lids.ready(q.id); }
    for (const q of v.pickups) if (!met.has(q.key + 0.5)) { met.add(q.key + 0.5); desk.wantKit(SNACKS[q.id], 3); }
    if (met.size > 400) met.clear();
    if (v.hik.sandwich && !carries) desk.wantKit(SNACKS.sandwich); carries = v.hik.sandwich;
    const line = v.texts.some((q) => q.style === 'record'); if (line && !chalked) { desk.wantKit(['chalk', 'hey']); if (music) wantNotes([['trumpet', 57, 87], ['reed', 48, 75]]); } chalked = line; // his record lies ahead: what it takes to pass it
    if (v.house?.gag && v.house.phase === 'approach' && v.house.p < 0.1) desk.wantKit(['sash', 'paper', 'splat', 'mmYes'], 2); // there may be a sandwich
    const g = v.house && v.house.phase !== 'done' && v.house.phase !== 'tag' ? v.house.gag : '';
    if (g && g !== gagReady) { gagReady = g; desk.wantKit(GAGS[g].cues.map((c) => c[1]), 2); }
  }

  /** What counts him down, and from which step of the stair: another one every walk. The hum takes other stairs, too. Which key, the street decides (key.ts). */
  function counting(): void {
    material = (material + 1 + Math.floor(rnd() * 2)) % 3; from = Math.floor(rnd() * 3); hum.walk();
    for (const m of CLUCKS) desk.want(cluckFor(m, material)[0]);
  }
  /** A light goes on behind a window: a pane, on a step of the key. */
  const PANES = [87, 90, 93, 96], light = (m: number, db: number, t: number, pan: number): void => { const base = Math.round(m / 3) * 3; desk.soon(t, () => { desk.play(desk.get(`pane:${base}`), { db, pan, rate: 2 ** ((m - base) / 12) }); }); };

  // ---------- events
  let foot = 0, lastHic = -1, cured = false, result = 0, story = 0, stock = 0, song = false, still = 0, eased = false, bikes = 0, cleared = 0, eeks = 0;
  const ticked = new Set<number>();
  let eve: Eve = {}, tonight = '', opened = false, doors = 0, cones = 0, lastCone = -9, nth = 1;
  const climbs = (list: readonly Rung[], db: number): void => { for (const [t, n, d = 0, rate = 1] of list) hit(n, db + d, { t, rate }); };
  /** Makes room in the music for something that is being told. */
  function dim(db: number, seconds: number): void { story = Math.max(story, desk.now + seconds); desk.music.gain.setTargetAtTime(gain(db), desk.now, 0.05); }
  const ring = (i: number, db: number): void => { desk.play(desk.get(`bell:${BELLS[clamp(i, 0, 5)]}`), { db, pan: (i - 2.5) * 0.14, rate: (0.998 + 0.004 * rnd()) * 2 ** (fromG(world.key) / 12) }); }; // the same six, in the key of whoever is playing

  function step(pitch: number): void {
    foot ^= 1;
    if (view?.hik.over !== undefined) return; // there is nothing to step on, and that is how it sounds
    if (cured) { hit('cshoe', MIX.step + 3); return; }
    if (view?.rare?.phase === 'ride') { hit('clop', MIX.step + 9, { rate: foot ? 1.06 : 0.92 }); return; }
    const spoilt = tonight === 'tidy' && desk.now - lastHic < 2.5, feet = spoilt ? undefined : eve.feet, both = view?.hik.shoes; // he has them both now
    const paper = view?.place === 4, shoe: Name = feet ? feet[foot]! : both && !paper ? 'shoe' : paper ? (foot ? 'pshoe' : 'psock') : foot ? 'shoe' : 'sock';
    hit(shoe, MIX.step + (spoilt ? 0 : eve.step ?? 0) + (foot ? 1.5 : both ? 0.5 : -1) + 2 * rnd() - 1 - (pitch > 0.05 ? 8 : 0), { pan: foot ? 0.25 : -0.25, rate: 0.94 + 0.12 * rnd() });
    if (pitch > 0.05) { talk.hush(); world.under(); desk.under(); const [slot, rate] = cluckFor(climb(pitch, world.key, from), material); desk.play(desk.get(slot), { to: desk.front, rate, db: MIX.count + (pitch - 1) * 4 + (world.playing ? 4 : 0) }); }
    if (music) world.foot(!!foot); // with a band, his feet are its bass
    if (tonight === 'other' && !doors) hit(foot ? 'sock' : 'shoe', MIX.step - 5, { t: 0.13, pan: -0.6, rate: 0.9 }); // there is one more out tonight
    // Bicycles that are lying down ring once more as he walks across them.
    const x = view?.hik.x ?? 0, o = view?.obstacles.find((b) => b.id === 'bikes' && b.fallen && x > b.x && x < b.x + b.w);
    if (o) ring(Math.floor(((x - o.x) / o.w) * 6), MIX.bells - 9);
  }

  /** Something short is a jerk of the body. Something that was held for more than half a second is an event. */
  function hic(how: How, power: number, itself: boolean, big: boolean, lid: boolean): void {
    const p = clamp(power, 0, 1), here = HIC_BY_PLACE[view?.place ?? 1];
    if (how === 'cone') { // one is a cone. Four in a row are a wave, and it runs away from him
      const more = desk.now - lastCone < 0.95; cones = more ? cones + 1 : 0; lastCone = desk.now;
      if (more || budget.fair('cone hic', 20)) desk.play(desk.take('hic:cone#0'), { db: MIX.cone - 1.5 * cones, pan: Math.min(0.9, 0.3 + 0.2 * cones), rate: 2 ** ([0, 4, 7, 10, 12][Math.min(4, cones)]! / 12), to: desk.voice });
      return;
    }
    if (desk.now - lastHic < 0.05) return; // nobody can hiccup twice at once
    lastHic = desk.now; home.let(); thaw(); answered(how, p, big); desk.lightsUp(); hum.stop(); talk.hush(); talk.tookOff(view); door.letGo(); finale.due = undefined;
    desk.hushSong(0.012);
    if (how === 'house') {
      if (itself) { desk.play(desk.take('hic:itself#0'), { db: MIX.itself, to: desk.voice }); return; }
      desk.play(desk.take(`hic:${atHome}`, false), { db: MIX.big + 1 + (KIND_LEVEL[atHome] ?? 0), to: desk.voice }); kinds.heard(atHome, desk.now);
      atHome = kinds.choose(desk.now + 20, true, comes); desk.want(`hic:${atHome}`);
      const says = rnd() < 0.65 ? budget.any(['answer1', 'answer2', 'answer3', 'answer4', 'answer5', 'answer6'] as const, 110) : undefined; if (says) desk.play(desk.take(`hic:${says}#0`), { db: MIX.answer, t: desk.now + 0.1, to: desk.voice });
      return;
    }
    if (tonight === 'swapped') { // tonight he is the house
      if (p < 0.3) desk.play(desk.take(`hic:answer${1 + (stock = (stock + 1) % 4)}#0`), { db: MIX.small + 1 - (lid ? 4 : 0), to: desk.voice }); else desk.play(desk.take('hic:itself#0'), { db: MIX.big + (big ? 3 : 0) + (p - 1) * 4, rate: 1.12 - 0.18 * p, to: desk.voice });
      world.startle(big); return;
    }
    if (how === 'slip') { desk.play(desk.take('hic:slip#0'), { db: MIX.slip + here, to: desk.voice }); world.startle(); return; }
    if (big) { giantHic(); return; }
    if (how !== 'let' || p < 0.3) { desk.play(desk.take(`hic:small#${(stock = (stock + 1) % 4)}`), { db: MIX.small + here + 3 * p - (lid ? 5 : how === 'echo' ? 6 : 0), rate: 0.9 + 0.2 * rnd(), to: desk.voice }); return; }
    if (p < 0.55) { desk.play(desk.take(`hic:mid#${(stock = (stock + 1) % 4) % 2}`), { db: MIX.mid + here, to: desk.voice }); return; }
    desk.play(desk.take(`hic:${comes}`, false), { db: MIX.big + here + (KIND_LEVEL[comes] ?? 0) + (p - 1) * 4, rate: 0.9 + 0.14 * p, to: desk.voice });
    kinds.heard(comes, desk.now); comes = kinds.choose(desk.now + 6, false, atHome); desk.want(`hic:${comes}`); if (tonight === 'other') desk.want(`hic:~${comes}`);
    world.startle();
  }

  /** Whatever this evening has to say about it. */
  function answered(how: How, p: number, big: boolean): void {
    if (tonight === 'other' && !doors && how !== 'house') { // he hics when you do, a little later, and the other way up
      const slot = `hic:~${p < 0.55 || how !== 'let' || big ? 'small' : comes}`, loud = (big ? MIX.big : slot.endsWith('small') ? MIX.small : MIX.big) - 6;
      desk.soon(0.4, () => { desk.play(desk.take(slot, slot.endsWith('small')), { db: loud, pan: -0.65, to: desk.behind }); });
    }
    if (eve.says && how === 'let' && p > 0.3) { const [list, rest, db] = eve.says, n = budget.any(list, rest); if (n) hit(n, MIX.thing + db + (big ? 3 : 0) + 3 * (p - 1), { t: tonight === 'dark' ? 0.02 : 0.42 + 0.25 * rnd(), pan: 1.2 * rnd() - 0.6, rate: 0.93 + 0.14 * rnd() }); }
  }

  /** He stands quite still, and so does everything else. Not at the door: there he has to hear how close he is. */
  function hush(): void {
    if (atDoor(view!) !== undefined) return;
    still = desk.now; eased = false; hum.stop(); talk.hush(); desk.freeze(true);
  }
  function thaw(): void { if (still) { still = 0; desk.freeze(false); } }
  /** And then the biggest there is. Lights go on, and in a while the street has an opinion, never in quite the same order. */
  function giantHic(): void {
    desk.play(desk.take(`hic:huge${giant}`, false), { db: MIX.huge + HIC_BY_PLACE[view?.place ?? 1], to: desk.voice, far: SEND.huge }); nextGiant(); world.startle(true); // far: this one really goes over the roofs
    if (budget.fair('pane', 50)) for (let i = 0; i < 3; i++) light(nearest([90, 93, 95][i]!, world.key), MIX.thing - 4 - i, 0.42 + i * 0.13 + 0.05 * rnd(), [-0.5, 0.4, 0][i]!);
    for (let i = 0, t = 1.35 + 0.3 * rnd(); i < 4; i++, t += 0.32 + 0.4 * rnd()) { const n = budget.any(NEIGHBOURHOOD, 65); if (n) hit(n, MIX.thing - 3, { t, pan: rnd() * 1.4 - 0.7, rate: 0.92 + 0.16 * rnd() }); }
    desk.wantKit(NEIGHBOURHOOD, 2);
  }

  function land(power: number): void {
    const p = clamp(power, 0, 1);
    hit(p < 0.45 ? 'alight' : 'land', MIX.land - (p < 0.45 ? 1 : 0) + 6 * p - (story ? 5 : 0), { rate: 1.12 - 0.22 * p + 0.06 * rnd() }); foot = 1;
    if (cured) return;
    if (tonight === 'snow') hit('floomp', MIX.landed + 8 + 6 * p, { rate: 1.1 - 0.2 * p });
    if ((view?.house?.climb ?? 0) >= 3 && p > 0.5 && view?.hik.mode === 'visit') hit('mattress', MIX.landed + 13); // she thinks of everything
    if (p > 0.5 && !story && budget.fair('oof', 80)) hit('oof', MIX.landed + 4 + 3 * p, { t: 0.03, rate: 0.95 + 0.2 * rnd() });
    if (result) { // it was a good one, and the number is on the pavement now: the house on her note, and him on his
      dim(MIX.underMeasure, 2.2);
      desk.play(desk.get(`two:${result}`), { db: MIX.measure, t: desk.now + 0.06, to: desk.voice, says: 'dip' }); result = 0;
    } else if (!world.playing && music && talk.since > 25 && !view?.house && !view?.hik.holding && budget.fair('he hums the song', 400)) { talk.busy(finale.hums(desk.now + 0.1)); desk.heard('song:hik', desk.now, 1.5); }
    else talk.landed(view, p);
  }

  function fall(kind: keyof typeof ENDS, thing: ObstacleId): void {
    home.let(); thaw(); lids.over(); hum.stop(); world.tumble(); desk.hushSong(0.16);
    // And the red pencil runs back down the stairs it had got up.
    if (cleared > 1) { const many = Math.min(cleared, 10), gap = clamp(0.36 / many, 0.03, 0.06); for (let k = 0; k < many; k++) tick(cleared - k, MIX.tally - 1 - k * 0.4, 0.22 + k * gap); }
    climbs(INTO[thing], MIX.fall - 1); climbs(ENDS[kind].filter(([, n]) => !TUMBLE.has(n) || budget.fair(n)), MIX.fall);
    if (budget.fair('circle')) hit('circle', MIX.pencil, { t: 0.03, pan: 0.15 });
    // He is always sorry. He does not always say so.
    const n = budget.any(['sorry', 'sigh', 'mumble', 'mmHm'] as const, 50); if (n) hit(n, MIX.fall - 7, { t: SORRY[kind], rate: 0.95 + 0.1 * rnd() });
    if (rnd() < 0.4 && budget.fair('hWorry', 90)) hit('hWorry', MIX.homeTalk - 6, { t: 2.3, pan: 0.5 }); // somewhere, she heard that
  }

  /** The score can be heard. The red pencil ticks one step higher on the stair for everything he has got past: soft, in the key, and it never arrives. */
  function tick(n: number, db: number, t = 0, pan = 0.1): void {
    for (const [m, d] of stairs(world.key, 0, Math.max(1, n))) if (d > -9) { const [slot, rate] = slotFor('tick', m), go = (): void => { desk.play(desk.get(slot), { db: db + d, rate, pan }); }; if (t > 0.02) desk.soon(t, go); else go(); }
  }
  /** Every 100 m a bicycle bell, a third higher than the last. 500 and 1000 m are small records: three bells and a hey, six and two (key.ts `chime`). */
  function milestone(h: number): void {
    const [bells, heys] = chime(h);
    if (bells.length === 1) { ring(bells[0]!, MIX.bells - 3); return; }
    bells.forEach((i, k) => desk.soon(k * 0.08, () => ring(i, MIX.bells - 1)));
    rising(HEY, world.key, heys).forEach((d, k) => hit('hey', MIX.record - 7 + k, { t: 0.3 + k * 0.32, rate: 2 ** (d / 12), tuned: true, pan: k ? 0.3 : -0.3 }));
  }
  /** He passes his record: the biggest sound of a walk. All six bells, three who shout hey, each a step higher, and two bars from whoever is at a window:
   *  five notes up the chord that wants to go home, and it stops one short. For a moment everything else steps back. */
  function celebrate(): void {
    const home = world.key; desk.spotlight(0.6); dim(MIX.underStory, 2.2); hit('chalk', MIX.thing);
    for (let k = 0; k < 6; k++) desk.soon(k * 0.07, () => ring(k, MIX.bells + 3));
    rising(HEY, home, 3).forEach((d, k) => hit('hey', MIX.record + k, { t: 0.12 + k * 0.34, rate: 2 ** (d / 12), tuned: true, pan: [-0.3, 0.3, 0][k]! }));
    if (music) fanfare(home).forEach((m, k) => { for (const [inst, low, db, pan] of [['trumpet', 0, -1, -0.2], ['reed', 12, -5, 0.3]] as const) { const [slot, rate] = recording(inst, m - low); desk.play(desk.get(slot), { t: desk.now + 0.5 + k * 0.15, db: MIX.record + db, rate, len: k === 4 ? 0.6 : 0.14, tail: 0.05, pan }); } });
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

  /** Version 1.5, band A: what the further things sound like when they do what they do. Each is soft, seldom, and none of them a note. */
  function farSound(id: ObstacleId, what: string): void {
    const T = MIX.thing;
    switch (id) {
      case 'mattress': if (what !== 'up' && budget.fair('pomf', 4)) hit('pomf', T - 3, { pan: 0.1, rate: 0.95 + 0.1 * rnd() }); break;
      // Wet cement: one foot into it, slowly. A newspaper: all of it round his head, and paper going when it goes
      case 'cement': if (what === 'wade' && budget.fair('squelch', 2)) hit('squelch', T - 3, { pan: 0.05, rate: 0.94 + 0.12 * rnd() }); break;
      case 'newspaper': if (what === 'face' && budget.fair('newsflap', 2)) hit('newsflap', T - 2, { pan: 0.1 }); if (what === 'off' && budget.fair('paper', 3)) hit('paper', T - 6, { pan: -0.2, rate: 1.15 }); break;
      // A parrot: her word, exactly as she says it, from where she would be. That is the joke: it has no sound of its own until it is pleased with itself, seldom
      case 'parrot': if (what === 'morning') { hit('morning', T + 2, { pan: 0.3 }); if (budget.fair('flutter', 30)) hit('flutter', T - 8, { t: 1.3, pan: 0.4, rate: 1.3 }); } break;
      // A garden hose: water finding its way when it twitches, and the whole length of it off the pavement when she pulls
      case 'hose': if (what === 'twitch' && budget.fair('fsst', 2)) hit('fsst', T - 7, { pan: 0.35 }); if (what === 'tight' && budget.fair('thwap', 1)) hit('thwap', T - 4, { pan: 0.3, rate: 0.95 + 0.1 * rnd() }); break;
      // The neighbour yawns: all of it, once, from where he stands
      case 'yawn': if (what === 'breath' && budget.fair('haah', 8)) hit('haah', T - 4, { pan: 0.4, rate: 0.94 + 0.12 * rnd() }); break;
      // A cyclist: her bell, behind him and to the left, where she is
      case 'cyclist': if (what === 'bell') hit('brring', T - 2, { pan: -0.6, rate: 0.97 + 0.06 * rnd() }); break;
      // A puddle: both feet in it, and the water that leaves
      case 'puddle': if (what === 'slide' && budget.fair('splish', 2)) hit('splish', T - 2, { pan: 0.05, rate: 0.94 + 0.12 * rnd() }); break;
      // A football: a foot on leather, far off. His head on it, nearer; and a child who has seen it, seldom
      case 'football': if (what === 'kick' && budget.fair('pok', 2)) hit('pok', T - 6, { pan: 0.45, rate: 0.95 + 0.1 * rnd() }); if (what === 'header') { hit('pok', T - 2, { pan: 0.05, rate: 1.25 }); if (budget.fair('yay', 20)) hit('yay', T - 6, { t: 0.25, pan: 0.5, rate: 0.96 + 0.08 * rnd() }); } break;
      // Band C. A car alarm: two tones taking turns, small and far too pleased with itself, once; nothing while it is sorry
      // A beach ball: plastic with holiday air in it, where it lands
      case 'beachball': if (what === 'land' && budget.fair('bop', 0.5)) hit('bop', T - 9, { pan: 0.45, rate: 0.95 + 0.1 * rnd() }); break;
      // The boom of a level crossing: a small bell on top of a post, before it comes down
      case 'boom': if (what === 'bell' && budget.fair('dingding', 4)) hit('dingding', T - 8, { pan: 0.4 }); break;
      // A trampoline: all its springs, going up with him
      case 'trampoline': if (what === 'throw') hit('sproing', T - 5, { pan: 0.05, rate: 0.95 + 0.1 * rnd() }); break;
      // Balloons: a hand on rubber. They leave without a word
      case 'balloons': if (what === 'grab' && budget.fair('squeeky', 3)) hit('squeeky', T - 9, { pan: 0.05, rate: 0.95 + 0.1 * rnd() }); break;
      // The underpass: a drop from the ceiling, when he comes in
      case 'underpass': if (what === 'in' && budget.fair('dripdrop', 5)) hit('dripdrop', T - 8, { pan: 0.3 }); break;
      // Her shopping: paper, and what is in it settling
      case 'bags': if (what === 'take' || what === 'back') hit('bagful', T - 6, { pan: what === 'take' ? 0.1 : 0.2, rate: what === 'take' ? 1 : 1.1 }); break;
      // Scaffolding: one plank that is not quite fast
      case 'scaffold': if (what !== 'end' && budget.fair('clonk', 3)) hit('clonk', T - 7, { pan: 0.05, rate: what === 'up' ? 1 : 0.85 }); break;
      // Band G. A wedding: he is on the table, and the plates have noticed
      case 'wedding': if (what !== 'past' && budget.fair('plates', 1.5)) hit('plates', T - 7, { pan: 0.1, rate: 0.95 + 0.1 * rnd() }); break;
      // Band G. Yesterday's Hik falls over again, exactly as he did
      case 'yesterday': if (what === 'falls') hit('dulltumble', T - 8, { pan: 0.25 }); break;
      // Band G. The neighbour's torch: its switch, when the light has found him
      case 'torch': if (what === 'light') hit('torchclick', T - 7, { pan: 0.4 }); else if (what === 'ok' && budget.fair('mmHm', 20)) hit('mmHm', T - 7, { pan: 0.4, rate: 0.85 }); break;
      // Band G. The crystal shop: one piece less
      case 'crystal': if (what === 'glass') hit('glassgone', T - 7, { pan: 0.35, rate: 0.95 + 0.1 * rnd() }); else if (budget.fair('tut', 8)) hit('tut', T - 6, { pan: 0.35, rate: 0.85 }); break;
      // Band G. A drawbridge: its bell, before it opens
      case 'drawbridge': if (what === 'bell' && budget.fair('tolling', 3)) hit('tolling', T - 9, { pan: 0.4 }); break;
      // Band G. Molehills: earth, and a helmet, each a little higher than the one before
      case 'moles': if (what === 'pop') hit('popup', T - 7, { pan: 0.05, rate: 0.9 + 0.2 * rnd() }); break;
      // Band G. The street sweeper: its brushes when it is behind him, once more half-way; and the wash
      case 'sweeper': if (what === 'comes') hit('bristles', T - 8, { pan: -0.6 }); else if (what === 'gulp') { hit('bristles', T - 5, { rate: 0.85 }); hit('splish', T - 6, { t: 0.35 }); } break;
      // Band G. A snail goes past: one small wet slide, from left to right, and it is not sorry
      case 'snail': if (what === 'level' && budget.fair('slither', 8)) hit('slither', T - 9, { pan: 0.05, rate: 0.95 + 0.1 * rnd() }); break;
      case 'alarm': if (what === 'off' && budget.fair('weeoo', 10)) hit('weeoo', T - 5, { pan: 0.35 }); break;
      // Band C, from 1760 m. A lost duckling: one peep when it is up there; and when it is home, its mother, once
      case 'duckling': if (what === 'up') hit('peep', T - 5, { pan: 0.1, rate: 1.05 }); if (what === 'home') { hit('peep', T - 7, { pan: 0.25, rate: 1.15 }); if (budget.fair('duckHome', 20)) hit('quack', T - 6, { t: 0.45, pan: 0.35, rate: 1.05 }); } break;
      // The stairs: a bar of a glockenspiel for each tap, in the key of whoever is playing, up and down again; a shoe against a step for each beat without one; and all six are worth a last one
      case 'stairs': { const i = what.startsWith('note') ? Number(what[4]) : what === 'all' ? 6 : -1; if (what === 'stub') hit('curb', T - 9, { pan: 0, rate: 1.1 }); if (i < 0) break;
        for (const [m, d] of stairs(world.key, 0, [1, 3, 5, 6, 4, 2, 8][i]!)) if (d > -9) { const [slot, rate] = slotFor('tick', m), go = (): void => { desk.play(desk.get(slot), { db: MIX.lid - 2 + d, rate, pan: 0.02 * i }); }; if (i === 6) desk.soon(0.12, go); else go(); } break; }
      // A leaf blower: as long as he is in it, once, and not often
      case 'blower': if (what === 'rev' && budget.fair('blow', 6)) hit('blow', T - 8, { pan: 0.4, rate: 0.95 + 0.1 * rnd() }); break;
      // Three children on scooters: one bell between them, and the last of them has something to say about him
      case 'scooters': if (what === 'bell') hit('tring', T - 3, { pan: 0.5, rate: 0.97 + 0.06 * rnd() }); if (what === 'whee' && budget.fair('yay', 20)) hit('yay', T - 7, { pan: -0.3, rate: 1.12 }); break;
      // A bucket on a rope: the water in it, at the end of a swing, now and again
      case 'bucket': if (budget.fair('slosh', 2)) hit('slosh', T - 8, { pan: 0.3, rate: 0.92 + 0.16 * rnd() }); break;
      // A goose, and somebody hiccuped behind her
      case 'geese': if (what === 'honk' && budget.fair('honk', 3)) hit('honk', T - 3, { pan: 0.25, rate: 0.94 + 0.12 * rnd() }); break;
      // A street photographer: a shutter, and seldom the paper of the picture
      case 'photo': if (what === 'flash') hit('click', T - 4, { pan: 0.3 }); if (what === 'new' && budget.fair('photoPaper', 10)) hit('paper', T - 9, { t: 0.35, pan: 0.3, rate: 1.2 }); break;
      // Band I, from 4000 m. The street musician: his concertina takes a breath. From then on he is one of the band (world.ts)
      case 'musician': if (what === 'breath') hit('wheeze', T - 7, { pan: 0.3 }); break;
      // The arcade: the page is turned, with him on it, once up and once down
      case 'arcade': if (what === 'up' || what === 'down') hit('pageturn', T - 7, { pan: 0.1, rate: what === 'up' ? 1.06 : 0.92 }); break;
      // The marathon: feet, and now and again one of them says it. The neon sign: current, and tin on the pavement. The queue tuts
      case 'marathon': if (what === 'come') { hit('tomp', T - 12, { pan: 0.6, rate: 1.1 }); hit('tomp', T - 13, { t: 0.13, pan: 0.6, rate: 1.25 }); if (budget.fair('marathonHi', 4)) hit('morning', T - 6, { t: 0.2, pan: 0.6, rate: 0.9 + 0.25 * rnd() }); } break;
      case 'neon': if (what === 'flick') hit('zap', T - 9, { pan: 0.35, rate: 0.95 + 0.1 * rnd() }); if (what === 'down') hit('clang', T - 5, { pan: 0.2, rate: 0.94 + 0.12 * rnd() }); break;
      case 'queue': if (what === 'tut' && budget.fair('tuts', 1.5)) hit('tuts', T - 5, { pan: 0.1 }); break;
      // The zebra has views on that; and chewing gum, which holds him for as long as it takes to say so
      case 'zebra': if (what === 'kick') hit('clop', T, { t: 0.04, pan: 0.2 }); break;
      case 'gum': if (what === 'tight') hit('stretch', T - 5, { pan: -0.1, rate: 0.95 + 0.1 * rnd() }); break;
      // The owl, once; and a corner where it is winter
      case 'owl': if (what === 'hoot') hit('hoot', T - 1, { pan: 0.3, rate: 0.97 + 0.06 * rnd() }); break;
      case 'cold': if (what === 'cold') hit('shiver', T - 7, { pan: 0.15 }); break;
      // The scarecrow: straw, and a hat that is lifted to it
      // Band J: the pencil, Preben who has heard something, the eraser at his heels, a tired "morning", and the wheels of a suitcase
      case 'hand': if (what === 'draws') hit('stroke', T - 6, { pan: 0.35 }); break;
      case 'preben': if (what === 'hm') hit('mmHm', T - 6, { pan: 0.3, rate: 0.9 }); break;
      case 'eraser': if (what === 'rubs') { hit('rustle', T - 6, { pan: -0.5, rate: 0.8 }); hit('rustle', T - 4, { pan: -0.4, rate: 0.9 }); } break;
      case 'joggerwalks': if (what === 'morning') hit('morning', T - 6, { pan: 0.2, rate: 0.82 }); break;
      case 'house': if (what === 'passes') hit('casters', T - 8, { pan: 0.2 }); break;
      case 'scarecrow': if (what === 'greet') hit('rustle', T - 11, { pan: 0.35, rate: 1.25 }); break;
      // Band D. Another Hik: his hiccup, on top of ours, from where he is
      case 'otherhik': if (what === 'meet') hit('otherhic', T - 2, { t: 0.05, pan: 0.45, rate: 0.95 + 0.1 * rnd() }); break;
      // The paper boy: a small bell behind him, and then every bundle as it comes down, which is the beat to hop in
      case 'paperboy': if (what === 'bell') hit('brring', T - 5, { pan: -0.5, rate: 1.28 }); else if (what === 'down') hit('bundle', T - 3, { pan: 0.35, rate: 0.96 + 0.08 * rnd() }); break;
      // The steam lid: iron that rattles, and then the street breathes out
      case 'steam': if (what === 'rattle' && budget.fair('lidrattle', 1.2)) hit('lidrattle', T - 9, { pan: 0.25 }); if (what === 'puff' && budget.fair('puff', 1.2)) hit('puff', T - 7, { pan: 0.2, rate: 0.95 + 0.1 * rnd() }); if (what === 'up') hit('puff', T - 1, { rate: 0.8 }); break;
      // The swing: its hooks, and the air that he goes through
      case 'swing': if (what === 'throw') hit('swoosh', T - 2, { pan: 0.1, rate: 0.95 + 0.1 * rnd() }); break;
      // The gnomes: one on the next, as fast as he walks
      case 'gnomes': if (what === 'tip') hit('topple', T - 3, { pan: 0.3, rate: 0.96 + 0.08 * rnd() }); break;
      // Band H. Who walks behind him: the cat asks, the duckling peeps, the snail has wheels; and the duckling again, twice, when there is a hole
      case 'followers': if (what === 'cat') hit('mrrp', T - 5, { pan: -0.4, rate: 0.97 + 0.06 * rnd() }); if (what === 'duckling') hit('peep', T - 8, { pan: -0.45 }); if (what === 'snail') hit('tock', T - 12, { pan: -0.5, rate: 1.6 }); if (what === 'hole') for (const t of [0, 0.13]) hit('peep', T - 7, { t, pan: -0.35, rate: 1.1 }); break;
      // The ice-cream van: four small bells in the key of whoever is playing, never the home note; and sprinkles for a hiccup on one of them
      case 'icecream': if (what.startsWith('note')) light(nearest([93, 90, 88, 90][Number(what[4])]!, world.key), T - 9, 0, 0.35); if (what === 'hit') hit('jimmies', T - 7, { t: 0.05 }); if (what === 'all') light(nearest(95, world.key), T - 8, 0.05, 0.1); break;
      // The wind gets up; and turns: the flags first
      case 'wind': if (what === 'blows' || what === 'turns') { if (budget.fair('gust', 1.5)) hit('gust', T - 6, { pan: what === 'turns' ? -0.2 : 0.3, rate: 0.93 + 0.12 * rnd() }); hit('flutter', T - 11, { pan: 0.4 }); } break;
      // The roller skates: when he has them on, and when he comes down on them
      case 'skates': if (what === 'on') hit('casters', T - 6, { rate: 0.95 + 0.1 * rnd() }); if (what === 'land' && budget.fair('casters', 1.4)) hit('casters', T - 11, { rate: 1.1 }); if (what === 'off') hit('casters', T - 10, { pan: 0.5, rate: 1.25 }); break;
      // The big drum: a beat for every landing, and one step brighter for each that he was on
      case 'drum': { const n = Number(what.at(-1)); if (what === 'on') hit('thump', T - 6, { rate: 0.9 }); if (what.startsWith('beat') || what.startsWith('throw')) hit('thump', T - 3 + n * 0.5, { rate: 0.94 + n * 0.11, pan: 0.05 }); break; }
      // The parked cars: he is up on the first bonnet, or walks by
      case 'roofs': if (what === 'up') hit('tinroof', T - 4, { t: 0.2, rate: 0.95 + 0.1 * rnd() }); if (what === 'end') hit('tinroof', T - 12, { pan: -0.3, rate: 1.1 }); break;
      // The film: the board, once for every take; and somebody who had asked for quiet
      case 'film': if (what === 'clap') hit('slate', T - 5, { pan: 0.45, rate: 0.96 + 0.08 * rnd() }); if (what === 'spoiled') hit('tut', T - 6, { t: 0.25, pan: 0.4 }); if (what === 'again') hit('slate', T - 9, { rate: 0.85 }); break;
      // Fog: whatever is in it, once: low for what stands, high for what hangs, from where it is
      case 'fog': if (what === 'low') hit('foglow', T, { pan: 0.35 }); if (what === 'high') hit('foghigh', T, { pan: 0.35 }); break;
      // The night bus: its bell, and 0.45 s later both doors
      case 'bus': if (what === 'bell') hit('busdoor', T - 5, { pan: 0.25, rate: 0.97 + 0.06 * rnd() }); break;
      // A drone: its four rotors, once, when it has found him
      case 'drone': if (what === 'comes' && budget.fair('hover', 5)) hit('hover', T - 8, { pan: 0.2, rate: 0.96 + 0.08 * rnd() }); break;
      // A garage door: a motor and all its slats, once, when it can first be seen
      case 'garage': if (what === 'rolls' && budget.fair('roller', 3)) hit('roller', T - 7, { pan: 0.4, rate: 0.95 + 0.1 * rnd() }); break;
      // Band F, from 2500 m. Each once for each time it does it, and as far away as it is
      case 'carpet': if (what === 'unrolls') hit('unroll', T - 7, { pan: 0.35, rate: 0.96 + 0.08 * rnd() }); break;
      case 'band': if (what === 'plays' && budget.fair('pah', 6)) hit('pah', T - 5, { pan: 0.4, rate: 0.97 + 0.06 * rnd() }); break;
      case 'fountain': if (what === 'jet' && budget.fair('jet', 1.6)) hit('jet', T - 9, { pan: 0.3, rate: 0.93 + 0.14 * rnd() }); break;
      case 'castle': if (what !== 'spin') hit('bouncy', T - (what === 'bounce' ? 4 : 2), { rate: (what === 'high' ? 1.25 : what === 'out' ? 1.1 : 0.95) + 0.08 * rnd() }); break;
      case 'feather': if (what === 'tickles' && budget.fair('tehee', 5)) hit('tehee', MIX.talk - 2, { rate: 0.96 + 0.08 * rnd() }); break;
      case 'revolving': if (what === 'in') hit('revolve', T - 6, { rate: 0.96 + 0.08 * rnd() }); if (what === 'out') hit('tock', T - 6, { t: 0.02, rate: 1.4 }); if (what === 'back') hit('whoosh', T - 8, { rate: 1.1 }); break;
      case 'springs': if (what === 'on' || budget.fair('boink', 0.9)) hit('boink', T - (what === 'on' ? 4 : 8), { rate: 0.92 + 0.16 * rnd() }); break;
      case 'plank': if (what === 'swings') hit('twang', T - 1, { t: 0.1 }); break;
      case 'bubble': if (what === 'up') hit('blop', T - 4, { t: 0.05, rate: 0.95 + 0.1 * rnd() }); if (what === 'pop') hit('pop', T - 4, { rate: 1.3 }); break;
      case 'walkway': if (what === 'on') hit('belt', T - 8, { rate: 0.96 + 0.08 * rnd() }); break;
      default: break;
    }
  }

  function one(e: GameEvent, all: GameEvent[]): void {
    const T = MIX.thing, a = (t: number, more: HitOptions = {}): HitOptions => ({ t, ...more });
    switch (e.type) {
      case 'step': step(clamp(e.pitch, 0, 1)); if (e.squeak && (++eeks <= 6 || budget.fair('eek', 1.7))) hit('eek', MIX.step + (eeks <= 6 ? 5 : 2), { pan: -0.25, rate: 0.93 + 0.14 * rnd() }); break; // band B, the new shoe: it is heard at once, and then now and again
      // The finger is down: his lips shut on it, at once, dry and in the hand. Tuned to where the hum begins. The hum itself follows hik.holding in frame(), so it cannot get stuck.
      case 'holdStart': if (!cured) desk.play(desk.get(desk.version('mp')), { to: desk.front, db: MIX.pop + rnd() - 0.5, rate: 2 ** ((hum.bottom - 57) / 12) * (0.99 + 0.02 * rnd()) }); break;
      case 'full': break; // the hum shakes, and says so better
      case 'hic': hic(e.how, e.power, e.how === 'house' && all.some((x) => x.type === 'gag' && x.id === 'houseHasIt'), !!e.big, all.some((x) => x.type === 'bounce')); break;
      case 'bounce': lids.bounce(e.id, e.n, clamp(e.power, 0, 1), all.some((x) => x.type === 'hic') ? HIC.low + (HIC.high - HIC.low) * e.power : LID.held, music); break;
      case 'pavement': lids.pavement(e.n); break;
      case 'big': hush(); break;
      case 'startle': hit('ahem', T - 1, { t: 0.14, pan: 0.35 }); break;
      case 'hatOn': hit((['hat1', 'hat2', 'hat3'] as const)[clamp(e.n, 1, 3) - 1]!, T + 4, { t: 0.13, pan: 0.05 }); break;
      case 'hatLost': if (budget.fair('tock')) hit('tock', T - 1); hit('flutter', T - 3, a(0.05)); hit('hatBye', T, a(0.09, { pan: -0.3 })); break;
      case 'land': land(e.power); break;
      case 'near': { const n = budget.any(['gasp', 'flutter'] as const, 45); if (n) hit(n, T - 5, { rate: n === 'gasp' ? 1.5 : 1 }); break; }
      case 'hat': if (budget.fair('tock')) hit('tock', T - 2); if (budget.fair('flutter')) hit('flutter', T - 3, a(0.05)); break;
      case 'stumble': hit('stagger', T - 2, { rate: 0.94 + 0.12 * rnd() }); if (budget.fair('whoa', 25)) hit('whoa', MIX.talk + 1, a(0.13)); break; // he stays on his feet, and nobody is more surprised
      case 'bikeFall': if (!e.i) bikes = budget.fair('bikes', 45) ? 0 : 6; hit('clatter', T - 5 - bikes - e.i * 0.5, a(0.03, { rate: 0.92 + e.i * 0.04, pan: (e.i - 2.5) * 0.12 })); ring(e.i, MIX.bells - bikes / 2); break;
      case 'coneCaught': if (budget.fair('squeak', 45)) hit('squeak', T - 1, { pan: 0.3 }); break;
      case 'lampBend': if (budget.fair('lamp', 80)) hit('lamp', T - 2, { pan: 0.25 }); else if (budget.fair('bend', 40)) hit('bend', T - 9, { pan: 0.25, rate: 0.85 + 0.3 * rnd() }); break;
      case 'joggerHi': hit('morning', T + 2, { pan: 0.3 }); break;
      // Version 1.4. The cat is off: once, and softly. What it knocks over is heard from further up the street, and then what it thinks of it, seldom
      case 'bark': hit('woof', T - 1, { pan: 0.4, rate: 0.96 + 0.08 * rnd() }); break; // the dog: once, where it stands
      // Pigeons: up they go. With his hat, the hat says goodbye; and hello when it is back, louder if he fetched it himself
      case 'pigeons': if (budget.fair('wings', 4)) hit('wings', T - 5, { pan: 0.3, rate: 0.94 + 0.12 * rnd() }); if (e.hat) hit('hatBye', T - 2, a(0.18, { pan: 0.3 })); break;
      case 'hatBack': hit('hat1', e.caught ? T + 2 : T - 3, a(0.12, { pan: 0.05 })); if (!e.caught && budget.fair('flutter')) hit('flutter', T - 5); break;
      // A skateboard: the plank, and its wheels for as long as it carries him (the same sound, so once every ride and no more). Backwards he has something to say about it, seldom. What it bowls over climbs a little, pin by pin
      case 'skate': if (e.on) { hit('deck', T - 2); hit('wheels', T - 9, a(0.05, { rate: 0.95 + 0.1 * rnd() })); if (e.back && budget.fair('whoa', 25)) hit('whoa', MIX.talk + 1, a(0.2)); } else if (e.hopped) hit('deck', T - 7, { rate: 1.2 }); break;
      case 'strike': hit(e.id === 'cone' ? 'tock' : 'bin', T - 5, { rate: 0.9 + 0.08 * Math.min(4, e.n), pan: 0.2 }); break;
      case 'sprinkler': if (e.on && budget.fair('sprinkle', 1.5)) hit('sprinkle', T - 8, { pan: 0.35, rate: 0.96 + 0.08 * rnd() }); break; // it is heard when it comes round, as far away as it is seen
      // Band B. The gate: its latch lifts and the hinges go, once; at one that was too small the latch only rattles, seldom
      case 'gateOpen': hit('bolt', T - 3, { pan: 0.35 }); hit('creak', T - 9, a(0.1, { pan: 0.35, rate: 1.25 + 0.1 * rnd() })); break;
      case 'gateDeaf': if (budget.fair('bolt', 5)) hit('bolt', T - 11, { pan: 0.35, rate: 1.5 }); break;
      // The trolley: its basket and its wheels for as long as it carries him (one sound, so once a ride); when it stands on its nose, the basket once more
      case 'trolley': if (e.on) hit('cart', T - 7, a(0.04, { rate: 0.96 + 0.08 * rnd() })); else if (e.tipped) hit('bolt', T - 8, { rate: 1.45 }); break;
      // The pedestrian light: when the green man begins to flash it ticks, quicker and quicker, and then an engine comes down the drive. One sound for the whole of it, so once a round
      case 'crossing': if (e.light === 'warn' && budget.fair('signal', 2.5)) hit('signal', T - 8, { pan: 0.35 }); break;
      case 'seesaw': hit('fling', T - 4, { pan: 0.3, rate: 0.95 + 0.1 * rnd() }); break; // the plank comes down, and a bin goes up and away
      case 'sneeze': hit('atchoo', MIX.talk, { rate: 0.95 + 0.1 * rnd() }); break; // his own, once for each bed
      case 'watchman': if (!e.up && budget.fair('hrmph', 4)) hit('hrmph', T - 5, { pan: 0.35, rate: 0.96 + 0.08 * rnd() }); break; // a snore that stops, and a man who was never asleep
      case 'sofa': if (e.on) hit('cushion', T - 3, { pan: 0.1 }); break; // he sits, and two men find that it has got heavier
      case 'leadTug': if (budget.fair('yip', 4)) hit('yip', T - 6, { pan: 0.3, rate: 0.95 + 0.1 * rnd() }); break; // a small dog has seen him, and is delighted
      case 'pramStir': if (budget.fair('coo', 6)) hit('coo', T - 9, { pan: 0.3, rate: 0.96 + 0.08 * rnd() }); break; // the baby turns over: once, and small
      case 'post': if (!e.back) hit('gulp', T - 4, { pan: 0.3, rate: 0.95 + 0.1 * rnd() }); else { hit('flutter', T - 8, { pan: 0.3 }); hit('hat1', T - 6, a(0.45)); } break; // it swallows once; the next one sends the hat back, and it lands
      case 'leaves': hit('rustle', T - 3, { rate: 0.95 + 0.1 * rnd() }); break; // a heap of dry leaves goes up, and comes down
      case 'kite': hit('thrum', T - (e.over ? 9 : 7), { pan: 0.2, rate: (e.over ? 1.12 : 0.94) + 0.06 * rnd() }); break; // the string, as he gets past it: brushed by a shoe, or by his hat
      case 'cure': if (e.phase === 'says') hit('ahem', T - 4, { pan: 0.4, rate: 1.25 }); else if (e.phase === 'did') hit('mmHm', MIX.talk - 2, { pan: 0.4, rate: 1.2 }); else hit('tut', T - 3, { pan: 0.4, rate: 0.95 + 0.1 * rnd() }); break; // he clears his throat; a nod; or his tongue, twice
      case 'mower': if (e.out && budget.fair('whirr', 1.8)) hit('whirr', T - 8, { pan: 0.35, rate: 0.95 + 0.1 * rnd() }); break; // it is heard when it drives out, as far away as it is seen
      case 'squeak': if (e.on) { eeks = 0; hit('paper', T - 6, { pan: 0.2 }); } break; // the parcel is torn open. What the shoe says is said at every other step
      case 'catOff': if (budget.fair('mrow', 6)) hit('mrow', T - 3, { pan: 0.3, rate: 0.95 + 0.1 * rnd() }); break;
      case 'catKnock': hit(e.id === 'cone' ? 'tock' : 'bin', T - 7, { pan: 0.55, rate: e.id === 'cone' ? 0.8 : 0.9 }); if (budget.fair('prrt', 40)) hit('prrt', T - 8, a(0.6, { pan: 0.5 })); break;
      // Version 1.5, band A. A mattress: all of him on it at once, and one spring that has something to say
      case 'thing': farSound(e.id, e.what); break;
      case 'ducks':
        hit('quack', T - 1, { pan: 0.2 }); hit('tock', T - 9, a(0.62, { rate: 1.9, pan: 0.5 }));
        for (let i = 0; i < 4; i++) hit('peep', T - 4 - i, a(0.2 + i * 0.11, { rate: 0.94 + i * 0.07, pan: 0.2 + i * 0.08 }));
        break;
      case 'nearly': talk.hush(); if (e.id === 'waltz' && music) { world.hush(1.6); for (const [t, inst, m, db] of WALTZ) out.note(inst, m, desk.now + t, 0.17, MIX.lid - 2 + db, 0.1); } break; // the rest is read off the view, see passes()
      case 'pickup':
        if (e.id === 'water') { if (!view?.pickups.some((q) => q.fetch && !q.taken && Math.abs(q.x - view!.hik.x) < 1.2)) hit('glug', T + 2, { rate: rateFor([GLUG], world.key), tuned: true }); } // hers have sounds of their own, see frame()
        else if (e.id === 'sandwich') climbs([[0, 'sash', -1], [0.3, 'paper'], [0.42, 'splat', -6, 1.3], [0.6, 'mmYes', 1]], T);
        else { hit('cloth', T); hit('boo', T + 1, a(0.03)); cure(true); }
        break;
      case 'cureEnd': cure(false); break;
      case 'sandwichUsed': climbs([[0, 'splat', 4], [0.12, 'mmHm', 1], [0.22, 'pop', 3, 0.8]], T); break;
      case 'gate': if (budget.fair('latch', 90)) hit('latch', T - 3); if (budget.fair('keys')) hit('keys', T - 7, a(0.55)); break;
      case 'gag': if (e.phase === 'turn') { if ((view?.dist ?? 0) > 10) { world.door(); doors++; } if (nth >= 4 && budget.fair('crowd', 80)) hit('crowd', T - 1, a(0.62 + 0.1 * rnd())); if (tonight === 'none') { tonight = ''; eve = {}; desk.evening(); desk.room(view?.place ?? 1); } dim(MIX.underStory, 2.7); tell(e.id); } break; // scored from the hiccup on, the tag included
      case 'measure': if (e.cm <= 30) { result = centsFor(e.cm); desk.want(`two:${result}`); } break; // heard when he lands, if it was close
      case 'fall': fall(e.kind, e.by); break;
      case 'restart':
        // Another go in the same evening. What was heard a moment ago is still a moment ago.
        met.clear(); ticked.clear(); cleared = 0; // another street, and its things are numbered from the beginning again
        home.stop(); thaw(); lids.over(); world.alone(); doors = 0; nth = 1; opened = false; hum.stop(); desk.hushAll(0.02); talk.restart(); kinds.run(); counting(); finale.due = undefined; cured = false; result = 0; song = false; desk.room(view?.place ?? 1);
        hit('whoosh', T - 9, { rate: 0.75 + 0.2 * rnd() }); break;
      case 'place': break; // other things can be heard there, see quiet.ts
      case 'trick': if (e.on && e.id === 'lean' && budget.fair('lean')) hit('lean', T - 6); break;
      case 'record': celebrate(); break;
      case 'line': { // he walks over where he sat down last time: the pencil ticks it off, two steps up. Over the furthest of this sitting: three, and somebody says hey. Never the same twice
        const more = e.id === 'sitting' || !!e.both, pan = rnd() < 0.5 ? -0.3 : 0.3;
        hit('strokelet', MIX.pencil - 3, { pan, rate: 0.9 + 0.3 * rnd() });
        for (let k = 0; k < (more ? 3 : 2); k++) tick(cleared + 2 + k, MIX.tally + 3 + k, 0.08 + k * (0.09 + 0.03 * rnd()), pan);
        if (more) hit('hey', T - 8, { t: 0.44, rate: 2 ** (fit(HEY, world.key) / 12), tuned: true, pan: -pan });
        break;
      }
      case 'sight': case 'sightHic': case 'rare': case 'wish': case 'wishes': case 'homing': case 'lock': case 'homeIn': case 'homeHic': break; // frame() reads them off the view, picture by picture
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
    if (!tiptoes) hit('hop', MIX.thing - 13 - (view?.house?.sock && hops % 2 ? 4 : 0), { rate: 0.9 + 0.2 * rnd(), pan: 0.35 });
    if (view?.rare?.id === 'lampWalk') hit('drag', MIX.thing - 8, { t: 0.15, rate: 0.95 + 0.1 * rnd(), pan: 0.2 });
    const tune = ENDING.filter(([x]) => x >= 0), n = tune[hops++ % tune.length]!;
    if (sings) out.note('house', n[1] - 12, desk.now, 0.4, MIX.homeTalk - 5, 0.4);
  }

  /** Reads a list of cues against a clock that is not ours. */
  const say = (line: ReturnType<typeof createTimeline>, key: string, t: number, list: readonly Say[], db: number, pan = 0): void => line(key, t, list.map(([at, n, d = 0, rate = 1]) => [at, () => hit(n, db + d, { rate, pan })] as const));

  /** What kind of evening it is. One stroke when it is written on the pavement, and everything after that sounds a little like it. */
  function dusk(v: GameView): void {
    const now = v.tonight ?? '';
    if (now !== tonight && !(now === 'none' && opened)) { tonight = now; opened = false; eve = now ? EVES[v.tonight!] : {}; desk.evening(eve.room, eve.air); if (!cured) desk.room(v.place); world.tonight(eve.mood); }
    if (!opened && v.hik.mode === 'walk' && v.t > 0.9) { opened = true; if (eve.open && budget.fair(`eve ${now}`, 100)) { hit(eve.open[0], MIX.thing - 4 + (eve.open[1] ?? 0), { t: 0.3, rate: eve.open[2] ?? 1, pan: 0.2 }); if (eve.twice) hit(eve.open[0], MIX.thing - 7, { t: 0.44, pan: -0.3 }); } }
  }

  /** Things that go on whether he looks or not: behind the wall, on the pavement, in her hand. */
  function passes(v: GameView): void {
    for (const s of v.sights ?? []) {
      const q = seen.get(s.x), d = v.camX - s.x, pan = clamp(0.85 - (d - 1) * 0.12, -0.8, 0.85); if (!q) continue;
      if (!q.came && d > 2.2) { q.came = true; const n = COMES[s.id]; if (n && s.hic === undefined && !v.hik.holding) hit(n, MIX.sight - 3, { pan }); }
      if (!q.said && s.hic !== undefined) { q.said = true; if (s.hic < 0.3) for (const [t, n, db = 0, rate = 1] of ANSWERS[s.id]) hit(n, MIX.sight + db, { t: Math.max(0, t - s.hic) + 0.04, rate, pan }); }
    }
    const full = Math.floor(v.dist / 100); if (full > hundreds && v.dist % 100 < 1 && !v.hik.fall && !v.home) milestone(full); hundreds = full;
    // Everything he has got past and is still on his feet: one tick, one step higher. A lid has sung already.
    if (WALKING.has(v.hik.mode) && !v.hik.fall) for (const o of v.obstacles) if (!ticked.has(o.key) && !o.ghost && v.hik.x > o.x + o.w + 0.15) { ticked.add(o.key); cleared++; if (!lids.busy) { tick(cleared, MIX.tally, TALLY_AFTER); desk.heard(`tally:${cleared}`, desk.now + TALLY_AFTER, 0.05); } } // after his feet are down: pat, tick
    const r = v.rare;
    if (r) { const key = r.phase ? `${r.id} ${r.phase}` : r.id, list = RARES[key]; if (list) say(aside, key, r.t, list, MIX.thing - 1, r.id === 'late' ? -0.1 : 0);
      if (r.id === 'friend') { const far = clamp((r.x - v.hik.x) / 6, -0.9, 0.9); if (budget.fair('friend', 2.1)) hit(rnd() < 0.7 ? 'slippers' : 'presleep', MIX.thing - 4, { pan: far }); if (past.door && v.house?.phase === 'turn') hit('politely', MIX.thing - 2, { t: 2.0 }); } }
    const n = v.hik.nearly; if (n) say(funny, `${n.id} ${n.way} ${n.x.toFixed(1)}`, n.t, cuesOf(n, v.obstacles.find((q) => q.nearly)?.id ?? 'barrier'), MIX.thing + 1); else funny('', 0, []);
    if (v.nextDoor !== undefined) say(aside, 'next door', v.nextDoor, NEXT_DOOR, MIX.thing);
    if (v.wished) say(slip, `wish ${v.wished.id}`, v.wished.t, [[0.28, 'crossed', 1]], MIX.thing - 2); // the red pencil is pleased
    else if (v.hik.fall && v.wishes?.length) say(slip, 'her slip', v.hik.fall.t, [[1, 'paper', -4], ...v.wishes.filter((q) => q.done).map((_, i): Say => [1.6 + i * 0.12, 'crossed', 0, 1 - i * 0.05]), ...v.wishes.filter((q) => q.fresh).flatMap((_, i): Say[] => [[2.3 + i * 0.5, 'strokelet', -2], [2.52 + i * 0.5, 'strokelet', -3, 1.15]])], MIX.thing - 4, 0.4);
    if (v.hik.carry && v.hik.carry !== past.carry) hit(FETCHED[v.hik.carry], MIX.thing + 2);
    if (v.house?.took && !past.took) { hit(FETCHED[v.house.took.id], MIX.thing - 2, { t: 0.42, rate: 0.95, pan: 0.2 }); hit('hYes', MIX.homeTalk + 2, { t: 0.75, pan: 0.2 }); }
    if (v.house?.clap !== undefined && !past.clap) hit('shutters', MIX.thing + 1, { pan: 0.2 });
    if (v.hik.inBed && !past.bed) { hit('cloth', MIX.thing); hit('creak', MIX.thing - 5, { t: 0.1, rate: 0.7 }); hit('mmHm', MIX.talk, { t: 0.15, rate: 0.6 }); }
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

  /** What was already so a frame ago. The view may be the same object every time, so it is written down here. */
  let past: { door: boolean; home: boolean; took: boolean; clap: boolean; bed: boolean; carry: string } = { door: false, home: false, took: false, clap: false, bed: false, carry: '' };
  function frame(v: GameView): void {
    if (on && !away) { prepare(v); desk.bakeOne(); }
    const was = view, card = real(); view = v;
    if (!card || !on || away || !touched) pulse.rest(); else if (pulse.look(card, performance.now())) wake(true);
    if (!running()) return;
    const t = desk.now, h = v.hik, free = WALKING.has(h.mode), dt = t - last;
    desk.comeOn(); desk.side(wayOf(v).side); dusk(v);
    if (world.key !== keyWas) desk.heard(`key:${keyWas = world.key}`, t, 0); // for measuring
    if (home.frame(v, music)) { // for once nobody else has anything to say
      if (!past.home) { past.home = true; desk.ending(true); hum.stop(); door.letGo(); desk.hushSong(0.1); finale.due = undefined; world.stop(0.05); talk.hush(); desk.hushTalk(); }
      door.lamp(v, false); last = t; stride = h.stride; return;
    }
    if (past.home) desk.ending(false);
    passes(v);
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
    if (atDoor(v) === undefined) song = false; else if (!past.door) { nth = clamp(v.house?.climb ?? doors + 1, 1, 5); finale.voices = nth; song = music && nth > 1 && nth < 5 && !v.hik.homing && budget.fair(`the song, door ${nth}`, [300, 200, 120][nth - 2]); if (song) { desk.heard('song:door', t, 3); world.rest(13); } }
    if (free) door.together(v, dt, song, nth); else finale.due = undefined;
    finale.run(t);
    world.frame(v, finale.stepTime, music && !cured && !near && h.mode !== 'asleep' && tonight !== 'none' && v.nextDoor === undefined, v.tricks.includes('lean') ? h.slope : 0);
    if (free && !cured) quiet(v, world.playing || near || lids.busy || nth > 4 && near, eve.quiet, eve.twice);

    if (still && !h.holding) thaw(); else if (still && !eased && t - still > 0.2) { eased = true; desk.freeze(true, 0.2); } // with a glass of water it may take longer than a moment
    if (h.holding && free && !still) {
      if (!hum.on) { talk.hush(); hum.start(v); if (atDoor(v) === undefined && talk.grunts(v)) gruntAt = t; }
      if (t - gruntAt > 0.07) hum.move(v);
    } else hum.stop();
    if (free && !cured) talk.frame(v);
    if (v.house?.phase !== 'behind') hops = 0; else if (free) behind(dt);
    door.lamp(v, free && tonight !== 'dark' && !(nth > 4 && atDoor(v) !== undefined));
    if (hat > 0 && h.hatOff === 0 && free && budget.ago('tock') < 3) hit('tock', MIX.thing - 4, { rate: 0.9 });
    hat = h.hatOff;
    if (h.mode === 'asleep') asleep(v); else if (snoreAt) { if (sung) desk.hushSong(0.05); snoreAt = 0; }
    past = { door: atDoor(v) !== undefined, home: false, took: !!v.house?.took, clap: v.house?.clap !== undefined, bed: !!h.inBed, carry: h.carry ?? '' };
  }

  // ---------- on, off, away
  const real = (): AudioContext | undefined => (opts.ctx ? undefined : (desk.ctx as AudioContext | undefined));
  const running = (): boolean => !!desk.ctx && on && !away && (!!opts.ctx || desk.ctx.state === 'running');
  /** Safe to call at any time. A phone may refuse; then the next touch tries again. */
  const pulse = createPulse();
  function wake(another = false): void {
    if (!on || away || !touched) return;
    const old = real(), dead = !!old && (another || old.state === 'closed'); // a phone may take it away for good. Then another one is made, and everything that lived on the old one is forgotten
    if (dead) { hum.forget(); door.forget(); world.forget(); try { home.stop(); } catch { /* it was on the old one */ } still = 0; finale.due = undefined; }
    if (!desk.ctx || dead) {
      const C = opts.ctx ? undefined : globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!opts.ctx && !C) return;
      try { desk.build(opts.ctx ?? new C!({ latencyHint: 'interactive' }), on); } catch { return; }
      const c = real(); // a call or Siri stops the sound without hiding the page; come back when it lets go
      if (c) c.onstatechange = () => { if (c === real() && c.state !== 'running') setTimeout(() => wake(), 250); };
      if (dead && old) { pulse.renewed(performance.now()); old.onstatechange = null; if (old.state !== 'closed') old.close().catch(() => {}); }
    }
    const c = real();
    if (c && c.state !== 'running') c.resume().catch(() => {});
  }
  const rest = (): void => { real()?.suspend().catch(() => {}); };
  const silence = (): void => { home.let(); thaw(); hum.stop(); world.stop(0.01); finale.due = undefined; desk.hushAll(0.01); };
  return {
    unlock() { touched = true; wake(pulse.touch()); }, // with the sound off there is nothing to build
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
