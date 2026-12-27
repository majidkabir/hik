// The sound board (audio.html) and the renderer that tools/audio-render.py drives.
import type { FallKind, GagId, GameEvent, GameView, ObstacleId, PlaceId, TrickId } from '../contract';
import { bake } from './bake';
import { createDesk } from './desk';
import { createFinale } from './finale';
import { createWorld } from './world';
import { TUNES, type Player } from './tunes';
import { COMMON, forgetHiccups, hiccup, HUGE, RARE } from './hic';
import { createAudio } from './index';
import { seedRnd } from './dsp';
import { GAGS } from './gags';
import { EVENING } from './quiet';
import { VOICES } from './voices';
import { createWalk, type Walk } from './pretend';
import { createGame } from '../core/game';
import { CLUMSY, createBot } from '../core/bot';
import { createProgress } from '../core/run';
import { STEP } from '../core/tuning';
import { NEARLY_IDS, WAYS } from '../core/nearly';
import { createStagehand } from '../app/stagehand';
import { evening, SOFA } from './evening';
import { ANSWERS } from './sights';
import { EVES } from './tonight';
import type { FetchId, RareId, SightId, TonightId } from '../contract';

type Timed = [number, GameEvent];
interface Scene { d: number; sound?: string; events?: Timed[]; walk?: Parameters<typeof createWalk>[0]; game?: { dist: number; first?: boolean; seed?: number; gag?: GagId; nearly?: string; sofa?: boolean; walks?: number; /** His record so far, in metres: he will walk past it. */ best?: number };
  /** This cue of the gag is left out, so that the rest can be measured. */ without?: number; press?: [number, number][]; each?: (v: GameView, t: number) => void; seed?: number; /** false: with the music switched off. */ music?: boolean }
const PLACES: Record<PlaceId, string> = { 1: 'Our street', 2: 'Nearly our street', 3: "The hat's family", 4: 'The margin', 5: 'Tomorrow' };
const TRICKS: TrickId[] = ['oneEye', 'dejaVu', 'catching', 'words', 'lean'];
const FALLS: [FallKind, ObstacleId][] = [['trip', 'bin'], ['trip', 'bikes'], ['trip', 'ducks'], ['trip', 'jogger'], ['bonk', 'lamp'], ['bonk', 'washing'], ['woken', 'hammock'], ['out', 'undrawn']];
const now = (...e: GameEvent[]): Timed[] => e.map((x) => [0.1, x]);
const measured = (cm: number): Timed[] => now({ type: 'measure', cm }, { type: 'land', power: 1 });
const bikes = [0, 1, 2, 3, 4, 5].map((i): Timed => [0.1 + i * 0.08, { type: 'bikeFall', i }]);

/** Everything that can be pressed or rendered, by name. */
export const EVENTS: Record<string, Scene> = {
  'hic own': { d: 0.8, events: now({ type: 'hic', how: 'own', power: 0 }) },
  'hic let small': { d: 0.8, events: now({ type: 'hic', how: 'let', power: 0.2 }) },
  'hic let half': { d: 0.8, events: now({ type: 'hic', how: 'let', power: 0.55 }) },
  'hic let full': { d: 2.4, events: now({ type: 'hic', how: 'let', power: 1 }) },
  'hic slip': { d: 1.2, events: now({ type: 'hic', how: 'slip', power: 0.35 }) },
  'hic after': { d: 0.7, events: now({ type: 'hic', how: 'after', power: 0 }) },
  'hic house': { d: 1.8, events: now({ type: 'hic', how: 'house', power: 1 }) },
  'hic house itself': { d: 1.6, events: now({ type: 'hic', how: 'house', power: 1 }, { type: 'gag', id: 'houseHasIt', phase: 'turn' }) },
  'hic cone': { d: 0.6, events: now({ type: 'hic', how: 'cone', power: 0.5 }) },
  'last four steps': { d: 1.6, events: [0.25, 0.5, 0.75, 1].map((pitch, i): Timed => [0.1 + i * 0.22, { type: 'step', pitch }]).concat([[0.98, { type: 'hic', how: 'own', power: 0 }]]) },
  steps: { d: 1.6, events: [0, 1, 2, 3, 4, 5].map((i): Timed => [0.1 + i * 0.22, { type: 'step', pitch: 0 }]) },
  land: { d: 0.5, events: now({ type: 'land', power: 0.2 }) }, 'land hard': { d: 0.6, events: now({ type: 'land', power: 1 }) },
  full: { d: 0.4, events: now({ type: 'full' }) },
  stumble: { d: 0.5, events: now({ type: 'stumble' }) },
  near: { d: 0.7, events: now({ type: 'near' }) }, hat: { d: 0.9, events: now({ type: 'hat' }) },
  bikes: { d: 2.2, events: bikes }, 'lamp bends': { d: 1.3, events: now({ type: 'lampBend' }) },
  'cone catches it': { d: 1.4, events: [[0.1, { type: 'coneCaught' }], [0.7, { type: 'hic', how: 'cone', power: 0.6 }]] },
  jogger: { d: 1.1, events: now({ type: 'joggerHi' }) }, ducks: { d: 1.2, events: now({ type: 'ducks' }) },
  water: { d: 1.5, events: now({ type: 'pickup', id: 'water' }) }, boo: { d: 1.2, events: now({ type: 'pickup', id: 'boo' }) },
  sandwich: { d: 1.4, events: now({ type: 'pickup', id: 'sandwich' }) }, 'sandwich used': { d: 0.8, events: now({ type: 'sandwichUsed' }) },
  gate: { d: 1.3, events: now({ type: 'gate' }) },
  'measure 3 cm': { d: 3.2, events: measured(3) }, 'measure 11 cm': { d: 3.2, events: measured(11) },
  'measure 64 cm': { d: 3.2, events: measured(64) }, 'measure 3 m': { d: 3.2, events: measured(300) },
  record: { d: 2.4, events: now({ type: 'record' }) }, restart: { d: 0.8, events: now({ type: 'restart' }) },
  'line last': { d: 1.4, events: now({ type: 'line', id: 'last', n: 30 }) }, 'line sitting': { d: 1.6, events: now({ type: 'line', id: 'sitting', n: 48 }) },
  // the score: every 100 m, 500 m, and one thing after another that he gets past
  ...Object.fromEntries([100, 200, 500, 1000].map((m) => [`metres ${m}`, { d: 2.4, each: (v: GameView, t: number) => { v.hik.mode = 'walk'; v.dist = m - 2 + t * 2.2; } } satisfies Scene])),
  tally: { d: 6.4, each: (v, t) => { const k = Math.floor(t / 0.6); v.hik.mode = 'walk'; v.obstacles = k ? [{ key: k, id: 'bin', x: v.hik.x - 1.2, w: 0.5, lo: 0, hi: 1, t, act: 0 }] : []; } },
  ...Object.fromEntries(TRICKS.map((id) => [`trick ${id}`, { d: 1.2, events: now({ type: 'trick', id, on: true }) } satisfies Scene])),
  ...Object.fromEntries(FALLS.map(([kind, by]) => [`fall ${kind} ${by}`, { d: 2, events: now({ type: 'fall', kind, by }) } satisfies Scene])),
  ...Object.fromEntries((Object.keys(GAGS) as GagId[]).map((id) => [`gag ${id}`, { d: 4, events: [[0.1, { type: 'hic', how: 'house', power: 1 }], [0.1, { type: 'gag', id, phase: 'turn' }], [0.45, { type: 'gag', id, phase: 'tag' }], [1.3, { type: 'land', power: 1 }]] } satisfies Scene])),
};

/** A player who hiccups about as often as people do: [press, release]. */
const thumbs = (d: number): [number, number][] => { const p: [number, number][] = []; for (let t = 5; t < d - 2; t += 5.3) p.push([t, t + 0.35 + ((t * 7) % 5) * 0.12]); return p; };

export const WALKS: Record<string, Scene> = {
  ...Object.fromEntries(([1, 2, 3, 4, 5] as PlaceId[]).map((place) => [`place ${place}`, { d: 30, walk: { place }, press: thumbs(30) } satisfies Scene])),
  'place 1 alone': { d: 24, walk: { place: 1, auto: false } }, 'place 2 alone': { d: 24, walk: { place: 2, auto: false } }, 'place 3 alone': { d: 24, walk: { place: 3, auto: false } }, 'place 4 alone': { d: 24, walk: { place: 4, auto: false } }, 'place 5 alone': { d: 24, walk: { place: 5, auto: false } },
  'place 1 night 2': { d: 16, walk: { place: 1, night: 2 } },
  ...Object.fromEntries(TRICKS.map((t) => [`walk ${t}`, { d: 14, walk: { place: t === 'words' ? 3 : t === 'lean' ? 5 : t === 'catching' ? 3 : 2, tricks: [t] }, press: [[6, 6.8]] } satisfies Scene])),
  'hold to the slip': { d: 5, walk: { place: 1 }, press: [[0.6, 2.4]] },
  'hold and let go': { d: 4, walk: { place: 1 }, press: [[0.6, 1.5]] },
  'door 11 cm': { d: 6, walk: { place: 1, gag: 'overRoof', doorAt: 2 }, press: [[1.7, 2.945]] },
  ...Object.fromEntries([64, 30, 11].map((cm) => [`door at ${cm} cm`, { d: 3, each: (v) => { // time stands still, with the key this far away
    v.hik.mode = 'visit'; v.hik.holding = true; v.hik.hold = 1.2; v.hik.strain = 0.6; v.house = { x: v.hik.x + 0.5, gag: 'spoon', phase: 'approach', p: 1, keyCm: cm };
  } } satisfies Scene])),
  'door own': { d: 6, walk: { place: 1, gag: 'houseHasIt', doorAt: 2 } },
  'house behind': { d: 6, walk: { place: 1 }, each: (v, t) => { v.house = t > 1 && t < 4 ? { x: v.hik.x + 5, gag: 'spoon', phase: 'behind', p: (t - 1) / 3 } : undefined; } },
  'cured': { d: 9, walk: { place: 1 }, events: [[3, { type: 'pickup', id: 'boo' }], [7, { type: 'cureEnd' }]], each: (v, t) => { if (t > 3 && t < 7) v.hik.mode = 'cured'; else if (v.hik.mode === 'cured') v.hik.mode = 'walk'; } },
  'trip while walking': { d: 7, walk: { place: 1 }, events: [[4, { type: 'fall', kind: 'trip', by: 'bin' }]], each: (v, t) => { if (t > 4) v.hik.mode = t > 4.3 ? 'sit' : 'fall'; } },
  'asleep': { d: 14, walk: { place: 1 }, each: (v, t) => { v.hik.mode = t > 1 ? 'asleep' : 'walk'; v.house = t > 1 ? { x: v.hik.x - 2, gag: 'overRoof', phase: 'waiting', p: Math.min(1, (t - 1) / 2.6) } : undefined; } },
  'bin says sorry': { d: 3, walk: { place: 1 }, each: (v, t) => { v.obstacles = [{ key: 1, id: 'bin', x: v.hik.x + 1, w: 0.7, lo: 0, hi: 1, t, act: 0, ...(t > 1 ? { shoved: Math.min(1, t - 1) } : {}) }]; } },
};
/** The real game with the test player's thumb. This is the one that counts. */
const GAMES: Record<string, Scene> = {
  'game sofa': { d: 180, game: { dist: 0, sofa: true, seed: 22 } },
  'game first run': { d: 40, game: { dist: 0, first: true } }, 'game from 0': { d: 60, game: { dist: 0 } },
  // Six pieces of five minutes make the hour of tools/audio-hour.py. Each finds the save where somebody who has played that long would have it.
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [`hour ${k}`, { d: 300, game: { dist: 0, sofa: true, seed: 60 + k, walks: 5 + 9 * k } } satisfies Scene])),
  'hour 0 without music': { d: 300, music: false, game: { dist: 0, sofa: true, seed: 60, walks: 5 } }, // the same five minutes with the music switched off: what is left over is the band (tools/audio-band.py)
  // He passes his record in the real game, with whatever else is sounding there: for tools/audio-band.py.
  ...Object.fromEntries(([[22, 140], [61, 180], [62, 230], [63, 150]] as const).map(([seed, best], k) => [`game record ${k + 1}`, { d: 30 + best / 3.4, game: { dist: 0, sofa: true, seed, best } } satisfies Scene])),
  ...Object.fromEntries([60, 170, 280, 390, 560].map((dist) => [`game from ${dist}`, { d: 30, game: { dist } } satisfies Scene])),
};
function real(o: NonNullable<Scene['game']>): Walk {
  const game = createGame({ seed: o.seed ?? 5, ...(o.sofa ? { save: { ...createProgress(), firstDone: true, walks: o.walks ?? 5, lids: 9, ...(o.best ? { best: o.best } : {}) } } : { dist: o.dist }), firstRun: o.first ?? false }), bot = createBot(game, o.sofa ? SOFA : CLUMSY, 3), hand = o.nearly ? createStagehand(game, o.nearly) : undefined;
  let left = 0, down = false;
  const door = (): void => { // a steady thumb: down just before the doormat, up at 11 cm, so that there is a measurement
    const v = game.run.visit, cm = v ? game.view().house?.keyCm : undefined;
    if (v && v.since === undefined) v.gag = o.gag!; else if (!v) game.run.gag = o.gag!;
    if (cm === undefined) return;
    if (!down && cm < 100 + game.view().hik.speed * 5) { down = true; game.press(); } else if (down && cm <= 11) game.release();
  };
  const w: Walk = { view: game.view(), tick(dt) {
    left += dt;
    for (; left >= STEP; left -= STEP) { if (o.gag) door(); else if (hand) hand.play(); else bot.play(); game.step(); if (!o.gag && game.over && game.run.fallen!.t > 2) game.press(); }
    w.view = game.view(); return game.drainEvents();
  } };
  return w;
}
/** Every gag as it really happens, at the first door and at the one before the hat's family, whose band is the loudest thing to land in. */
const DOORS: Record<string, Scene> = Object.fromEntries((Object.keys(GAGS) as GagId[]).flatMap((gag) =>
  ([[1, 51], [3, 161]] as const).map(([p, dist]) => [`visit ${gag} ${p}`, { d: 8, game: { dist, gag } } satisfies Scene])));
/** Every way of nearly going wrong, twice in each. */
const NEAR: Record<string, Scene> = Object.fromEntries(NEARLY_IDS.flatMap((id) => Array.from({ length: WAYS[id] }, (_, way) => [`nearly ${id}.${way}`, { d: 10, game: { dist: 62, nearly: `${id}.${way}` } } satisfies Scene])));
/** Only the hiccup at the door, to compare the gags with. */
const BARE: Record<string, Scene> = { 'door hic': { d: 4, events: [[0.1, { type: 'hic', how: 'house', power: 1 }], [1.3, { type: 'land', power: 1 }]] } };
/** Anything that bake.ts can make, on its own. */
const SPEECH: Record<string, Scene> = {
  ...Object.fromEntries(Object.keys(VOICES).map((n) => [`voice ${n}`, { d: 1.8, sound: `kit:${n}` }])),
  ...Object.fromEntries(['small', 'mid', 'slip', 'itself', 'answer1', 'answer2', 'answer3', 'answer4', ...COMMON, ...RARE].map((n) => [`kind ${n}`, { d: 2.2, sound: `hic:${n}` }])),
  ...Object.fromEntries([...new Set(Object.values(EVENING).flat())].map((n) => [`quiet ${n}`, { d: 2.2, sound: `kit:${n}` }])),
};
/** A ride: a lid every 0.516 s, as in a row of bins, and then the pavement. */
const ride = (n: number, ids: ObstacleId[] = ['bin'], power = 0): Scene => { const gap = 2 * Math.sqrt((2 * (0.8 + 1.8 * power)) / 24), at = 0.5 + n * gap + 0.06;
  return { d: at + 2.2, events: [[0.4, { type: 'restart' }], ...Array.from({ length: n }, (_, i): Timed[] => [[0.5 + i * gap, { type: 'hic', how: 'let', power }], [0.5 + i * gap, { type: 'bounce', id: ids[i % ids.length]!, n: i + 1, power }]]).flat(), [at, { type: 'land', power: 0.4 }], ...(n > 1 ? [[at, { type: 'pavement', n }] as Timed] : [])] }; };
const LID_SCENES: Record<string, Scene> = {
  'lid bin': ride(1), 'lid barrier': ride(1, ['barrier']), 'lid cone': ride(1, ['cone']), 'lids 2': ride(2), 'lids 3': ride(3), 'lids 5': ride(5), 'lids 5 cones': ride(5, ['cone']), 'lids 5 mixed': ride(5, ['bin', 'cone', 'barrier'], 0.35), 'lids 8': ride(8), 'lids 14': ride(14),
  'hat on': { d: 1.2, events: now({ type: 'hatOn', n: 1 }) }, 'hat on 2': { d: 1.2, events: now({ type: 'hatOn', n: 2 }) }, 'hat on 3': { d: 1.2, events: now({ type: 'hatOn', n: 3 }) }, 'hat lost': { d: 1.4, events: now({ type: 'hatLost', left: 1 }) }, 'lamp startled': { d: 1.4, events: now({ type: 'startle' }) },
'a really big one': { d: 6.5, walk: { place: 1, auto: false }, press: [[1.4, 2.7]] },
  ...Object.fromEntries(Array.from({ length: HUGE }, (_, i) => [`huge ${i}`, { d: 2.6, sound: `hic:huge${i}` } satisfies Scene])),
};
/** The end, in the times that core and art have agreed on: 64 cm away at 0, the click at 1.58, two seconds of holding on. */
const HELD = 2;
const homeView = (again: boolean) => (v: GameView, t: number): void => {
  const cm = t < 0.75 ? 64 - 72 * t : Math.max(0, 10 - 12 * (t - 0.75)), at = 1.583, ends = [HELD, 4.4, 17, 4, 5.4], h = v.hik; h.mode = 'visit'; h.holding = t < at + HELD; h.hold = t + 0.6; h.homing = true; if (again) h.shoes = true;
  v.house = { x: h.x + 0.45, gag: 'spoon', phase: 'approach', p: 1, keyCm: cm, climb: 2 }; if (t < at) return;
  let x = t - at, k = 0; while (k < 4 && x >= ends[k]!) x -= ends[k++]!; v.home = { phase: (['lock', 'in', 'dark', 'hic', 'out'] as const)[k]!, t: x, held: k ? HELD : x };
};
const near = (more: (v: GameView, t: number) => void) => (v: GameView, t: number): void => { more(v, t); };
const LATER: Record<string, Scene> = {
  home: { d: 34, each: homeView(false) }, 'home again': { d: 34, each: homeView(true) },
  ...Object.fromEntries([2, 3, 4, 5].map((climb) => [`door number ${climb}`, { d: 7, walk: { place: 1, gag: 'spoon', doorAt: 2 }, press: [[1.7, 2.945]], each: near((v) => { if (v.house) v.house.climb = climb; }) } satisfies Scene])),
  ...Object.fromEntries((Object.keys(EVES) as TonightId[]).map((id) => [`evening ${id}`, { d: 32, walk: { place: 1 }, press: [[3.4, 4.25], [9, 9.6], [15, 15.9], [22, 22.5]], each: near((v) => { v.tonight = id; }) } satisfies Scene])),
  'evening ordinary': { d: 32, walk: { place: 1 }, press: [[3.4, 4.25], [9, 9.6], [15, 15.9], [22, 22.5]] },
  ...Object.fromEntries((Object.keys(ANSWERS) as SightId[]).map((id) => [`sight ${id}`, { d: 7.5, each: near((v, t) => { v.camX = t * 2.4; v.sights = t > 0.1 ? [{ id, x: 0, t, ...(t > 2.5 ? { hic: t - 2.5 } : {}) }] : []; }) } satisfies Scene])),
  ...Object.fromEntries(['late', 'gust', 'friend', 'horse up', 'horse ride', 'horse down', 'hand draw', 'hand in', 'hand out', 'hand rub'].map((n) => { const [id, phase] = n.split(' ') as [RareId, NonNullable<NonNullable<GameView['rare']>['phase']>?]; return [`rare ${n}`, { d: 5, ...(n === 'horse ride' ? { walk: { place: 1, auto: false } } : {}), each: near((v, t) => { if (t > 0.3) v.rare = { id, x: v.hik.x + 2, t: t - 0.3, ...(phase ? { phase } : {}) }; }) } satisfies Scene]; })),
  'wish crossed out': { d: 1.6, each: near((v, t) => { if (t > 0.1) v.wished = { id: 'lid', t: t - 0.1 }; }) }, 'next door': { d: 3.4, each: near((v, t) => { if (t > 0.1) { v.tonight = 'none'; v.nextDoor = t - 0.1; } }) },
  ...Object.fromEntries((['milk', 'postcard', 'bread', 'pate', 'pencil', 'bulb'] as FetchId[]).map((id) => [`fetch ${id}`, { d: 1.2, each: near((v, t) => { if (t > 0.1) v.hik.carry = id; }) } satisfies Scene])),
};
const NEIGHBOURS = (Object.keys(TUNES) as Player[]).flatMap((w) => [`neighbour ${w} 1`, `neighbour ${w} 2`]), BANDS = (Object.keys(TUNES) as Player[]).flatMap((w, i) => [`neighbour ${w} ${(i % 2) + 1} with 3`, `neighbour ${w} ${((i + 1) % 2) + 1} with 5`]);
const spoken = (c: BaseAudioContext, what: string): void => {
  const { data, sr } = bake(what), b = c.createBuffer(1, data.length, sr), s = c.createBufferSource(); b.getChannelData(0).set(data); s.buffer = b; s.connect(c.destination); s.start(c.currentTime + 0.1);
};
const ALL: Record<string, Scene> = { ...LATER, ...LID_SCENES, ...BARE, ...DOORS, ...NEAR, ...SPEECH, ...EVENTS, ...WALKS, ...GAMES };
const idle = (): Walk => { const w = createWalk({ place: 1 }); w.view.hik.mode = 'sit'; return w; };

function play(scene: Scene, walk: Walk, from: number, to: number, fire: (e: GameEvent[]) => void, wander: boolean): void {
  const press = scene.press?.some(([a, b]) => to >= a && to < b) ?? false;
  scene.each?.(walk.view, to);
  const cured = !scene.game && walk.view.hik.mode === 'cured';
  const frozen = !scene.game && ['fall', 'sit', 'asleep'].includes(walk.view.hik.mode);
  const ev = wander && !frozen ? walk.tick(to - from, press) : [];
  if (cured) for (let i = ev.length; i--;) if (ev[i]!.type === 'hic' || ev[i]!.type === 'land') ev.splice(i, 1);
  for (const [t, e] of scene.events ?? []) if (t > from && t <= to) ev.push(e);
  scene.each?.(walk.view, to);
  fire(ev);
}

async function render(name: string, seed = 7, without = -1): Promise<{ sr: number; ch: string[]; log: [number, string][]; ms: number; worst: number }> {
  if (name.startsWith('neighbour ')) { const [, who, n, , more, falls] = name.split(' '); return neighbour(who as Player, Number(n) - 1, seed, Number(more ?? 0), falls ? 9 : 0); } // 'neighbour trumpet 1 with 3 falls': he falls after 9 s
  const s = ALL[name]!, sr = 44100, cues = GAGS[s.game?.gag ?? 'spoon'].cues, kept = cues[without];
  if (kept) cues[without] = [kept[0], kept[1], -90, kept[3] ?? 1];
  const ctx = new OfflineAudioContext(2, Math.ceil(s.d * sr), sr), log: [number, string][] = [], audio = createAudio({ ctx, seed, spy: (n, at) => log.push([at, JSON.stringify({ voice: n })]), late: (slot) => log.push([ctx.currentTime, JSON.stringify({ late: slot })]), heard: (slot, at, db, seconds) => log.push([at, JSON.stringify({ heard: slot, db: Math.round(db), ...(seconds ? { s: +seconds.toFixed(2) } : {}) })]) });
  if (s.music === false) audio.setMusic?.(false);
  seedRnd(seed); forgetHiccups();
  if (s.sound) spoken(ctx, s.sound);
  const walk = s.game ? real(s.game) : s.walk ? createWalk(s.walk) : idle(), dt = 1 / 60;
  for (let i = 0; i < 90; i++) audio.frame(walk.view); // half a second and more of standing at the gate before the first touch
  audio.unlock();
  let t = 0, ms = 0, worst = 0, seen = '';
  const go = (): void => {
    let c = 0; const timed = (f: () => void): void => { const a = performance.now(); f(); c += performance.now() - a; }; // the sound's own time, not the game's
    play(s, walk, t, t + dt, (e) => { for (const x of e) log.push([ctx.currentTime, JSON.stringify(x)]); seen = e.map((x) => x.type).join(); timed(() => audio.events(e)); }, !!(s.walk || s.game));
    timed(() => audio.frame(walk.view)); t += dt; ms += c; if (c > worst) worst = c; if (c > 8) log.push([ctx.currentTime, JSON.stringify({ slow: Math.round(c), ev: seen })]);
  };
  let q = 0;
  for (let k = 1; k * dt < s.d - 0.01; k++) {
    const at = Math.ceil((k * dt * sr) / 128) * 128; if (at <= q) continue; q = at;
    void ctx.suspend(at / sr).then(() => { go(); void ctx.resume(); });
  }
  const b = await ctx.startRendering();
  if (kept) cues[without] = kept;
  return { sr, ch: [b64(b.getChannelData(0)), b64(b.getChannelData(1))], log, ms, worst };
}

/** Every note of the song, at many doors, for a sleeping man and when he hums it: the check that the last one is really missing. */
function notes(): number[] {
  const all: number[] = [], f = createFinale({ note: (_i, m) => all.push(Math.round(m)) });
  for (let r = 0; r < 60; r++) { const from = r * 20; for (let t = from; t < from + 5; t += 0.05) { f.due = from + 1.4 + (r % 9) * 0.2; f.run(t); } f.due = undefined; f.run(from + 6); f.lullaby(from + 7); f.hums(from + 15); }
  return all;
}
/** One neighbour, passed at walking speed. */
async function neighbour(who: Player, tune: number, seed: number, company = 0, fallAt = 0): Promise<{ sr: number; ch: string[]; log: [number, string][]; ms: number; worst: number }> {
  const sr = 44100, d = 19, ctx = new OfflineAudioContext(2, d * sr, sr), log: [number, string][] = [], desk = createDesk({ ctx, seed, heard: (slot, at) => { if (slot.startsWith('band') || slot.startsWith('world')) log.push([at, JSON.stringify({ heard: slot, until: ctx.currentTime })]); } }), world = createWorld(desk), walk = createWalk({ place: 2, auto: false });
  desk.build(ctx, true); world.ask(who, tune, company); for (let i = 0; i < 900; i++) desk.bakeOne(); let t = 0, q = 0;
  for (let k = 1; k / 60 < d - 0.01; k++) {
    const at = Math.ceil(((k / 60) * sr) / 128) * 128; if (at <= q) continue; q = at;
    void ctx.suspend(at / sr).then(() => { walk.tick(1 / 60, false); desk.comeOn(); for (let i = 0; i < 3; i++) desk.bakeOne(); if (fallAt && t < fallAt && t + 1 / 60 >= fallAt) { log.push([ctx.currentTime, JSON.stringify({ type: 'fall' })]); world.tumble(); } world.frame(walk.view, 0.25, !fallAt || t < fallAt, 0); t += 1 / 60; void ctx.resume(); });
  }
  const b = await ctx.startRendering(); return { sr, ch: [b64(b.getChannelData(0)), b64(b.getChannelData(1))], log, ms: 0, worst: 0 };
}
/** The way out by itself, for tools/audio-phone.py: tones [Hz, dB, from, to] straight into the desk, dry. `end`: through what the end of it all goes through. */
async function master(tones: [number, number, number, number][], d = 2, end = false): Promise<{ sr: number; ch: string[] }> {
  const sr = 44100, ctx = new OfflineAudioContext(2, Math.ceil(d * sr), sr), desk = createDesk({ ctx, seed: 1 });
  desk.build(ctx, true); desk.ending(end);
  for (const [f, db, a, z] of tones) { const n = Math.floor((z - a) * sr), b = ctx.createBuffer(1, n, sr), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = 0.1414 * Math.sin((6.283185 * f * i) / sr) * Math.min(1, i / 300, (n - i) / 300); desk.play(b, { db, t: a, to: desk.front }); }
  const b = await ctx.startRendering(); return { sr, ch: [b64(b.getChannelData(0)), b64(b.getChannelData(1))] };
}
const b64 = (f: Float32Array): string => { const u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let o = ''; for (let i = 0; i < u.length; i += 0x8000) o += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(o); };
Object.assign(window, { hikEvening: evening, hikRender: render, hikMaster: master, hikNotes: notes, hikGags: GAGS, hikHic: hiccup, hikBake: bake, hikKinds: { common: COMMON, rare: RARE }, hikScenes: { events: [...Object.keys(EVENTS), ...Object.keys(BARE)], walks: Object.keys(WALKS), games: Object.keys(GAMES).filter((n) => !n.startsWith('hour') && !n.startsWith('game record')), records: Object.keys(GAMES).filter((n) => n.startsWith('game record')), hour: Object.keys(GAMES).filter((n) => /^hour \d$/.test(n)), visits: Object.keys(DOORS), nearly: Object.keys(NEAR), voices: Object.keys(SPEECH), neighbours: NEIGHBOURS, bands: BANDS, later: Object.keys(LATER), lids: Object.keys(LID_SCENES) } });

// ---------- the board
const audio = createAudio();
let scene: Scene = { d: 1e9 }, walk: Walk = idle(), t0 = 0, t = 0, walking = false, thumb = false;
const start = (s: Scene, w?: Walk): void => { audio.unlock(); if (w) { walk = w; walking = true; audio.events([{ type: 'restart' }]); } scene = s; t0 = performance.now() / 1000; t = 0; };
let was = 0;
const loop = (): void => {
  const n = performance.now() / 1000, dt = Math.min(0.05, n - was); was = n;
  if (!t0) audio.frame(walk.view);
  else { const from = t; t = from + dt; play(thumb ? { ...scene, press: [[0, 1e9]] } : scene, walk, from, t, (e) => audio.events(e), walking); audio.frame(walk.view); }
  requestAnimationFrame(loop);
};
if (!location.search.includes('render')) loop();
const el = (id: string): HTMLElement => document.getElementById(id)!;
const button = (into: string, label: string, go: () => void): void => { const b = document.createElement('button'); b.textContent = label; b.onclick = go; el(into).append(b); };
for (const n of Object.keys(EVENTS)) button(n.startsWith('hic') ? 'hics' : n.startsWith('gag') ? 'gags' : n.startsWith('fall') ? 'falls' : 'events', n.replace(/^(hic|gag|fall) /, ''), () => { if (walking) audio.events(EVENTS[n]!.events!.map((x) => x[1]).slice(0, 1)); else start(EVENTS[n]!); });
for (const [p, n] of Object.entries(PLACES)) button('places', n, () => start({ d: 1e9 }, createWalk({ place: Number(p) as PlaceId })));
for (const n of Object.keys(WALKS).filter((k) => !/^place \d/.test(k))) button('walks', n, () => start(WALKS[n]!, createWalk(WALKS[n]!.walk!)));
let speaker: AudioContext | undefined;
for (const n of Object.keys(SPEECH)) button(n.startsWith('kind') ? 'kinds' : n.startsWith('quiet') ? 'quiets' : 'voices', n.replace(/^\w+ /, ''), () => spoken(speaker ??= new AudioContext(), SPEECH[n]!.sound!));
for (const n of [...NEIGHBOURS, ...BANDS]) button('neighbours', n.slice(10), () => { void neighbour(n.split(' ')[1] as Player, Number(n.split(' ')[2]) - 1, Date.now() % 1000, Number(n.split(' ')[4] ?? 0)).then((r) => { const c = speaker ??= new AudioContext(), f = r.ch.map((x) => new Float32Array(Uint8Array.from(atob(x), (y) => y.charCodeAt(0)).buffer)), b = c.createBuffer(2, f[0]!.length, r.sr), s = c.createBufferSource(); f.forEach((x, i) => b.getChannelData(i).set(x)); s.buffer = b; s.connect(c.destination); s.start(); }); });
for (const n of Object.keys(LID_SCENES)) button('lids', n, () => { const c = LID_SCENES[n]!; if (c.sound) spoken(speaker ??= new AudioContext(), c.sound); else start(c, c.walk ? createWalk(c.walk) : undefined); });
for (const n of Object.keys(LATER)) button('later', n, () => start(LATER[n]!, LATER[n]!.walk ? createWalk(LATER[n]!.walk) : idle()));
for (const n of Object.keys(GAMES)) button('games', n.slice(5), () => start(GAMES[n]!, real(GAMES[n]!.game!)));
button('places', 'Stop', () => { walking = false; walk = idle(); scene = { d: 1e9 }; audio.events([{ type: 'restart' }]); });
const hold = el('hold');
hold.onpointerdown = () => { audio.unlock(); thumb = true; }; window.addEventListener('pointerup', () => { thumb = false; });
(el('on') as HTMLInputElement).onchange = (e) => audio.setOn((e.target as HTMLInputElement).checked);
document.addEventListener('visibilitychange', () => (document.hidden ? audio.suspend() : audio.resume()));
