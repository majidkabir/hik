// Band G (3000 to 3500 m, things-100.md 66 to 73): the rules of each. Who meets what and where, and the save, are in further.test.ts for all of them at once; here each street out there is proved again.
import { describe, expect, it } from 'vitest';
import type { GameEvent, ObstacleId } from '../src/contract';
import { createProgress } from '../src/core/run';
import { airTime } from '../src/core/physics';
import { translate } from '../src/content/strings';
import { bridgeAt } from '../src/core/far-g';
import { BODY, CRYSTAL, DRAWBRIDGE, FRESH, FRESH_IDS, MOLES, PROOF, SNAIL, STEP, SWEEPER, TORCH, WEDDING, YESTERDAY } from '../src/core/tuning';
import { createStreet, type Street } from '../src/core/street';
import type { Stretch } from '../src/core/stretch';
import { wake } from '../src/core/live';
import type { Foothold } from '../src/core/way';
import { createBot, PERFECT } from '../src/core/bot';
import { topOf } from '../src/core/body';
import { emptyStreet, hics, hold, pass, put, until } from './play';

export const BAND_G = ['sweeper', 'moles', 'drawbridge', 'crystal', 'torch', 'yesterday', 'wedding', 'snail'] as const satisfies readonly ObstacleId[];
const isG = (id: ObstacleId): boolean => (BAND_G as readonly string[]).includes(id);
const FROM = 2800, TO = 4000;
/** An empty street out there, with nothing drunk about it, and one of the things `ahead` metres in front of his toes. His own hiccup is a long way off. */
const scene = (id: ObstacleId, ahead = 6, dist = 3300) => { const save = createProgress(), g = emptyStreet(dist, { save }); for (const x of [dist, dist + 120]) g.run.street.at(x).zones.length = 0; g.run.touched = true; const b = g.run.body, q = put(g, id, b.x + BODY.half + ahead); b.clock = -9; return { g, b, q, save }; };
const things = (events: GameEvent[], id: string): string[] => events.flatMap(e => (e.type === 'thing' && e.id === id ? [e.what] : []));
const texts = (g: ReturnType<typeof emptyStreet>): string[] => g.view().texts.map(t => t.key);
/** Whoever plays perfectly gets past it, whenever his own hiccup is due. */
export const passed = (id: ObstacleId, set?: (x: ReturnType<typeof scene>) => void, ahead = 12, beyond = 3): void => { for (let k = 0; k < 8; k++) { const x = scene(id, ahead), bot = createBot(x.g, PERFECT, 3); set?.(x); x.b.clock = 2.0 - k * 0.25; until(x.g, () => { bot.play(); return !!x.g.run.fallen || x.b.x > x.q.x + x.q.w + beyond; }, 15); expect(x.g.run.fallen?.by, `own hic ${k}`).toBeUndefined(); expect(x.g.run.gags).toEqual([]); } };
/** Streets out there, made once: for a save that knows it all (odd), and for one that meets all of band G now, one after the other. */
const made = new Map<number, Street>();
const streetOf = (seed: number): Street => { if (!made.has(seed)) made.set(seed, createStreet(seed, { later: true, rows: true, begins: FROM, known: seed % 2 ? FRESH_IDS : FRESH_IDS.filter(id => !isG(id)), kinder: seed % 2 ? [] : [...BAND_G] })); return made.get(seed)!; };
const stretches = function* (st: Street, to = TO): Generator<Stretch> { for (let x = FROM; x < to; x = st.at(x).door) yield st.at(x); };
/** The touches of the way that the generator found, played on the real game; the last release may be `off` seconds early or late (as further.test.ts does it). */
function replay(st: Street, { start: from, things: list, treats }: Stretch, way: Foothold, off = 0): string | undefined {
  const g = emptyStreet(5), { run } = g, plan: { press: number; release: number }[] = [];
  for (let f: Foothold | undefined = way; f?.before; f = f.before) if (!f.own) plan.unshift({ press: f.press, release: f.hop.t });
  if (off && plan.length) plan[plan.length - 1]!.release += off;
  run.street = st; run.live = list.map(wake); run.touched = true;
  for (const t of [...list, ...treats]) run.seen.add(t.key);
  Object.assign(run.body, { x: from, clock: 0, sinceLand: 0 });
  const start = run.t, end = off ? way.hop.t + airTime(way.hop.height) / 2 : Math.max(way.land + 4, (Math.max(...list.map(t => t.x + t.w), from) - from) / st.speed(from) * 1.15 + 1), goal = list.length ? Math.max(...list.map(t => t.x + t.w - (t.id === 'jogger' ? 6 : 0))) + BODY.half : from;
  for (let down = false; run.t - start < end && !run.fallen; g.step()) {
    const t = run.t - start, next = plan[0];
    if (next && !down && t >= next.press) { g.press(); down = true; }
    if (next && down && t >= next.release) { g.release(); down = false; plan.shift(); }
    if (!off && !next && run.body.x > goal) return undefined;
  }
  if (run.gags.length) return `${run.gags[0]} at ${run.body.x.toFixed(1)} m`;
  if (run.fallen) return `${run.fallen.by} at ${run.body.x.toFixed(1)} m`;
  return off ? undefined : `stopped at ${run.body.x.toFixed(1)} m, before ${goal.toFixed(1)} m`;
}

describe('band G: words, and where each first stands', () => {
  it.each(BAND_G)('%s has three excuses, a note and a name in every language, and is met beyond 3000 m', id => {
    for (const lang of ['en', 'da', 'fa'] as const) for (const key of [`fall.${id}.1`, `fall.${id}.2`, `fall.${id}.3`, `note.${id}`, `name.${id}`]) { const text = translate(lang, key); expect(text, key).not.toBe(key); expect(text.length, key).toBeGreaterThan(2); }
    expect(FRESH[id], id).toBeDefined(); expect(FRESH[id]!.from).toBeGreaterThanOrEqual(3000);
  });
});

describe('band G: every street out there is proved', () => {
  it('sixteen streets from 2800 to 4000 m: each thing of band G stands there, and the way that was found is walked on the real game', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 16; seed++) { const st = streetOf(seed); for (const s of stretches(st)) { for (const t of s.things) seen.add(t.id); if (s.things.some(t => isG(t.id))) { const fell = replay(st, s, s.ways[0]!); if (fell) expect.fail(`seed ${seed}, ${s.from} m: ${fell}`); } } }
    for (const id of BAND_G) expect([...seen], id).toContain(id);
  });
  it('and every release in it may be 0.04 s early or late', () => {
    const OFF = PROOF.margin - STEP;
    for (let seed = 1; seed <= 6; seed++) { const st = streetOf(seed); for (const s of stretches(st)) if (s.things.some(t => isG(t.id))) for (let f: Foothold | undefined = s.ways[0]; f?.before; f = f.before) if (!f.own && f.lid === undefined) for (const off of [-OFF, OFF]) { const fell = replay(st, s, f, off); if (fell) expect.fail(`seed ${seed}, ${s.from} m, release at ${f.hop.t.toFixed(2)} s: ${fell}`); } }
  });
});

describe('a wedding in the street', () => {
  const { cake, table } = WEDDING;
  it('he goes up the stool and runs along the table without doing anything; everything up there is as on the pavement, only higher', () => {
    const { g, b, q, save } = scene('wedding', 3); until(g, () => q.act > 0.9, 2); expect(g.view().hik.y).toBe(0);
    const events = until(g, () => b.x > q.x + 1.2, 3); expect(things(events, 'wedding')).toEqual(['up']); expect(g.view().hik).toMatchObject({ y: table, mode: 'walk' }); expect(g.view().obstacles[0]!.at).toBeGreaterThan(1); expect(save.met).toContain('wedding'); expect(texts(g)).toContain('seen.wedding');
    hold(g, 0.05); pass(g, 0.2); expect(g.view().hik.y).toBeCloseTo(table + b.y, 3); expect(things(until(g, () => !b.flying, 1), 'wedding')).toEqual(['plates']); expect(g.run.fallen).toBeUndefined();
  });
  it('and at the end there is the cake: whoever runs on is in it', () => {
    const { g, b, q } = scene('wedding', 3); until(g, () => !!g.run.fallen, 4); expect(g.run.fallen).toMatchObject({ by: 'wedding' }); expect(b.x + BODY.half).toBeCloseTo(q.x + cake.at, 1); pass(g, 0.5); expect(g.view().obstacles[0]!.off).toBeGreaterThan(0.4); expect(g.view().hik.y).toBeGreaterThan(table - 0.01);
    expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.wedding\.[123]$/)]);
  });
  it('whoever hops it comes down in the street behind it, and nowhere does he jump up or down', () => {
    const { g, b, q } = scene('wedding', 3); until(g, () => q.x + cake.at - b.x < 4.1, 4); hold(g, 0.6); let was = g.view().hik.y, most = 0; pass(g, 1.3, () => { const { y } = g.view().hik; most = Math.max(most, Math.abs(y - was)); was = y; });
    expect(g.run.fallen).toBeUndefined(); expect(most).toBeLessThan(0.11); expect(g.view().hik.y).toBe(0); expect(b.x).toBeGreaterThan(q.x + q.w + WEDDING.off); expect(texts(g)).toContain('note.wedding');
  });
  it('is got past by a perfect player whenever his own hiccup is due; the x and the o are on the table', () => {
    passed('wedding', undefined, 8); const { g, b, q } = scene('wedding', 2); until(g, () => b.x > q.x + 1, 3); g.press(); pass(g, 0.15); expect(g.view().marks.find(m => m.kind === 'o')!.y).toBeCloseTo(table, 2);
  });
  it('the cake can be read for 0.45 s before the last moment to touch', () => {
    const { g, b, q } = scene('wedding', 7); until(g, () => q.x + cake.at < g.view().camX + g.view().streetW, 4); const meets = (q.x + cake.at - b.x - BODY.half) / g.run.street.speed(b.x); expect(meets - 0.18 - 0.42).toBeGreaterThan(0.45); // the rise of a hop that clears it, and the hold for it
  });
});

describe('the crystal shop', () => {
  /** He lets go after so long a hold, with his toes `at` metres from where the shopkeeper would stand. */
  const loud = (at: number, held: number) => { const x = scene('crystal', 14); until(x.g, () => x.q.x - x.b.x - BODY.half < at + held * 4.7, 4); const events = hold(x.g, held); return { ...x, events: [...events, ...pass(x.g, 0.02)] }; };
  it('hears whoever holds for half a second: a piece is gone, and when his feet are down the shopkeeper comes out and is in the way', () => {
    const { g, b, q, save, events } = loud(9.5, 0.6); expect(things(events, 'crystal')).toEqual(['glass']); expect(save.met).toContain('crystal'); expect(g.view().obstacles[0]!.shop).toMatchObject({ broken: 1, out: 0 });
    expect(things(until(g, () => !b.flying, 1), 'crystal')).toEqual(['out']); expect(q.x - b.x - BODY.half).toBeGreaterThan(CRYSTAL.room); pass(g, CRYSTAL.comes); expect(g.view().obstacles[0]!.shop!.out).toBe(1);
    until(g, () => !!g.run.fallen, 3); expect(g.run.fallen).toMatchObject({ by: 'crystal' }); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.crystal\.[123]$/)]);
  });
  it('there is always time to hop him, also after the longest hiccup there is', () => {
    for (const held of [0.5, 0.9, 1.2]) for (const at of [8.2, 9.2, 10.2]) { const { g, b, q } = loud(at, held), bot = createBot(g, { ...PERFECT, reaction: 0.45 }, 3); /* so long after the glass */ until(g, () => { bot.play(); return !!g.run.fallen || b.x > q.x + 2; }, 6); expect(g.run.fallen?.by, `${held} s, ${at} m`).toBeUndefined(); }
  });
  it('a small hiccup breaks nothing, and he is free to walk; the window trembles for as long as he holds', () => {
    const { g, b, q, events } = loud(5, 0.4); expect(things(events, 'crystal')).toEqual([]); until(g, () => b.x > q.x + 2, 4); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]); expect(texts(g)).toContain('note.crystal');
    const x = scene('crystal', 6); x.g.press(); pass(x.g, 0.3); expect(x.g.view().obstacles[0]!.shop!.ring).toBeCloseTo(0.6, 1);
  });
  it('a loud one with no room left only gets him as far as the door', () => {
    const { g, b, q, events } = loud(5.5, 0.6); expect(things(events, 'crystal')).toEqual(['glass']); expect(things(until(g, () => !b.flying, 1), 'crystal')).toEqual(['door']); until(g, () => b.x > q.x + 2, 4); expect(g.run.fallen).toBeUndefined();
  });
  it('is announced for 0.45 s and a good hold before anybody can be too loud for it', () => {
    const { g, b, q } = scene('crystal', 16); until(g, () => (g.view().coming ?? []).some(c => c.id === 'crystal'), 3); expect((q.x - b.x - BODY.half - CRYSTAL.hears) / 4.7).toBeGreaterThan(0.4); expect(q.x - CRYSTAL.stands).toBeGreaterThan(g.view().camX + g.view().streetW); // whoever holds already lets go in time
  });
  it('is got past by a perfect player whenever his own hiccup is due, also with a barrier in front of the shop', () => { passed('crystal'); passed('crystal', x => { put(x.g, 'barrier', x.q.x - 7); }); passed('crystal', x => { put(x.g, 'bin', x.q.x + 2.6); }); });
});

describe('the drawbridge', () => {
  const [narrow, wide, opening, shut] = DRAWBRIDGE.beats, at = (beat: number) => { const x = scene('drawbridge', 9); x.q.beat = beat; return x; };
  it('its gap grows and shrinks by the metres that he walks, and its bell rings before it opens', () => {
    const gap = (beat: number, u: number): number => bridgeAt(beat, u).gap; expect(gap(shut, 2.3)).toBe(0); expect(gap(wide, 2.3)).toBe(DRAWBRIDGE.most); expect(gap(narrow, 1.5)).toBeGreaterThan(gap(narrow, 2.3)); expect(gap(narrow, 2.3)).toBeGreaterThan(0.2); expect(gap(narrow, 2.3)).toBeLessThan(1.2); expect(gap(opening, 1.5)).toBeLessThan(gap(opening, 2.3));
    const { g, b, q } = at(shut), bell = until(g, () => b.x > q.x + 2.3, 4); expect(things(bell, 'drawbridge')).toContain('bell'); expect(g.view().obstacles[0]!.bridge!.gap).toBe(0);
    const dry = until(g, () => b.x > q.x + q.w + 0.5, 2); expect(things(dry, 'drawbridge')).toContain('dry'); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).toContain('note.drawbridge'); // shut, he walks over it, and it opens behind him
  });
  it('whoever walks on is in the water; whoever jumps from one half to the other is not', () => {
    for (const beat of [narrow, wide, opening]) { const { g } = at(beat); until(g, () => !!g.run.fallen, 5); expect(g.run.fallen).toMatchObject({ by: 'drawbridge', kind: 'out' }); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.drawbridge\.[123]$/)]); expect(g.run.gags).toEqual([]);
      const j = at(beat); until(j.g, () => j.b.x > j.q.x + 0.8 - 0.6 * 4.7, 4); hold(j.g, 0.6); expect(things(until(j.g, () => j.b.x > j.q.x + 5, 3), 'drawbridge')).toEqual(['over']); expect(j.g.run.fallen).toBeUndefined(); expect(j.save.met).toContain('drawbridge'); }
  });
  it('he goes up and down with its halves, a little, and never in a jump', () => {
    const { g, b, q } = at(wide); let was = 0, most = 0, high = 0; until(g, () => { const { y } = g.view().hik; if (!b.flying) { most = Math.max(most, Math.abs(y - was)); high = Math.max(high, y); } was = y; return b.x > q.x + 1; }, 4); expect(high).toBeGreaterThan(0.15); expect(high).toBeLessThan(0.3); expect(most).toBeLessThan(0.02);
  });
  it('is got past by a perfect player, whichever way it stands and whenever his own hiccup is due; the first one on a street is closing', () => {
    for (const beat of DRAWBRIDGE.beats) passed('drawbridge', x => { x.q.beat = beat; });
    for (let seed = 1; seed <= 16; seed++) for (const s of stretches(streetOf(seed))) for (const t of s.things) if (t.id === 'drawbridge') { expect(DRAWBRIDGE.beats).toContain(t.beat); if (t.kinder) expect(t.beat).toBe(narrow); }
  });
});

describe('molehills', () => {
  const hole = (x: ReturnType<typeof scene>) => { const h = put(x.g, 'undrawn', x.q.x + x.q.w + 0.3); h.w = MOLES.hole; return h; };
  it('come up under his feet one after another, and each throws him on to the next; the last throws him over whatever is behind it', () => {
    const x = scene('moles', 3), { g, b, save } = x, h = hole(x); const tops: number[] = [], events = until(g, () => { if (b.flying && b.airT < 0.02) tops.push(topOf(b)); return b.x > h.x + h.w + 1.2; }, 6);
    expect(things(events, 'moles')).toEqual(['pop', 'pop', 'pop', 'pop', 'over']); expect(hics(events)).toEqual([]); expect(new Set(tops.map(t => t.toFixed(1)))).toEqual(new Set(['1.1', '3.2'])); expect(g.run.fallen).toBeUndefined(); expect(g.run.gags).toEqual([]); expect(save.met).toContain('moles'); pass(g, 0.05); expect(texts(g)).toContain('note.moles');
  });
  it('he comes down on each just as it comes up; and his thumb changes nothing about it', () => {
    for (const thumb of [false, true]) { const { g, b, q } = scene('moles', 2), ys: number[] = []; let n = 0; until(g, () => b.x > q.x - 0.5, 3); if (thumb) g.press(); until(g, () => { if ((q.next ?? 0) > n) { n = q.next!; ys.push(b.y); } if (thumb && n === 2) g.release(); return q.harmless; }, 4); expect(ys).toHaveLength(4); expect(ys[0]).toBe(0); for (const y of ys.slice(1)) expect(Math.abs(y - MOLES.top)).toBeLessThan(0.12); until(g, () => !b.flying, 2); expect(b.x).toBeGreaterThan(q.x + q.w + 0.3 + MOLES.hole); }
  });
  it('whoever is in the air when one comes up is not lifted by it, and the next one has him', () => {
    const { g, b, q } = scene('moles', 3); until(g, () => b.x > q.x - 0.4, 3); hold(g, 0.05); const events = until(g, () => q.harmless, 4); expect(things(events, 'moles')).toEqual(['pop', 'pop', 'pop']); expect(q.pops).toHaveLength(4); expect(g.run.fallen).toBeUndefined();
  });
  it('crack the pavement 0.45 s before they come up; the o and the x know where the ride ends', () => {
    const { g, b, q } = scene('moles', 6); until(g, () => g.view().obstacles[0]!.hills![0]!.crack > 0, 3); expect((q.x + MOLES.at[0]! - b.x) / 4.7).toBeGreaterThan(0.44); until(g, () => q.next === 2, 3); g.press(); const o = g.view().marks.find(m => m.kind === 'o')!; g.release(); b.waiting = 0; until(g, () => !b.flying, 4); expect(b.x).toBeLessThan(o.x);
  });
  it('are ridden by a perfect player whenever his own hiccup is due, with the hole behind them and a bin in front', () => { passed('moles', hole, 9, 6); passed('moles', x => { hole(x); put(x.g, 'bin', x.q.x - 3.5); }, 9, 6); passed('moles', x => { put(x.g, 'barrier', x.q.x + x.q.w + 6); }, 9, 9); });
  it('never have a hole behind them the first time, and later they do', () => {
    let first = 0, later = 0; for (let seed = 1; seed <= 24; seed++) { const all = [...stretches(streetOf(seed), 4400)].flatMap(s => s.things), i = all.findIndex(t => t.id === 'moles'); for (const [k, t] of all.entries()) if (t.id === 'moles') { const wide = all[k + 1]?.w === MOLES.hole; if (k === i && seed % 2 === 0) { first++; expect(wide).toBe(false); } else if (wide) later++; } } expect(first).toBeGreaterThan(3); expect(later).toBeGreaterThan(0);
  });
});

describe('the street sweeper', () => {
  const chase = (kerb = 14) => { const x = scene('sweeper', 2), k = put(x.g, 'kerb', x.q.x + kerb); return { ...x, k }; };
  it('comes up from behind and stays there for 30 m, and nothing happens to whoever hops his kerbs', () => {
    const { g, b, q, k, save } = chase(); expect(g.view().obstacles.some(o => o.id === 'sweeper')).toBe(false); expect(things(until(g, () => q.lay !== undefined, 2), 'sweeper')).toEqual(['comes']); expect(save.met).toContain('sweeper');
    until(g, () => k.x - b.x < 1.2, 5); expect(g.view().obstacles.find(o => o.id === 'sweeper')!.sweep).toMatchObject({ near: 1, gulp: 0 }); expect(b.x - g.view().camX).toBeGreaterThan(1.9); expect(q.x + 3.3).toBeLessThan(b.x - BODY.half); hold(g, 0.1);
    const mark = q.lay!; expect(things(until(g, () => b.x > mark + SWEEPER.long + 0.5, 6), 'sweeper')).toEqual(['gone']); expect(g.run.posted).toBeUndefined(); expect(g.run.fallen).toBeUndefined(); expect(texts(g)).toContain('note.sweeper'); until(g, () => !g.run.live.includes(q), 5);
  });
  it('whoever trips over one is in it, and comes out at the back, clean and without his hat: it is not a fall, and nothing he gets to then is in his way', () => {
    const { g, b, q, k } = chase(); put(g, 'bin', k.x + 2); put(g, 'barrier', k.x + 4); until(g, () => !!q.flat, 6); expect(g.run.stumble).toBe(0); const from = b.x; pass(g, SWEEPER.washes / 2); expect(g.view().hik.washed).toBeCloseTo(0.5, 1); expect(g.view().hik.lies).toBeUndefined(); expect(g.view().obstacles.find(o => o.id === 'sweeper')!.sweep!.gulp).toBeCloseTo(0.5, 1);
    until(g, () => !b.lying, 2); expect(b.x).toBeCloseTo(from + SWEEPER.on, 1); expect(b.y).toBe(0); pass(g, 0.05); expect(g.view().hik.bare).toBe(true); expect(q.x).toBeGreaterThan(b.x - 3.3); pass(g, 1); expect(q.x).toBeGreaterThan(b.x); expect(g.run.fallen).toBeUndefined(); expect(g.run.gags).toEqual([]);
    b.clock = -99; until(g, () => !g.run.posted, 12); expect(texts(g)).not.toContain('note.letterbox'); expect(g.run.fallen).toBeUndefined();
  });
  it('a kerb without it is only a kerb', () => { const { g, k } = chase(40); until(g, () => k.harmless, 12); expect(g.run.stumble).toBeGreaterThan(0); expect(g.view().hik.washed).toBeUndefined(); });
  it('has only what everybody knows in front of it, a kerb among it more often than not, nothing drunk, and is gone before a gate', () => {
    let n = 0, kerbs = 0; for (let seed = 2; seed <= 16; seed += 2) for (const s of stretches(streetOf(seed))) for (const t of s.things) if (t.id === 'sweeper') { n++; const end = t.x + SWEEPER.long, there = s.things.filter(o => o.x > t.x && o.x < end); expect(end).toBeLessThan(s.door - 8); expect(s.zones.some(z => z.to > t.x && z.from < end)).toBe(false); expect(there.length).toBeGreaterThan(1); for (const o of there) expect(SWEEPER.made).toContain(o.id); if (there.some(o => o.id === 'kerb')) kerbs++; } expect(n).toBeGreaterThan(3); expect(kerbs * 2).toBeGreaterThan(n);
  });
});

describe("the neighbour's torch", () => {
  const v = 4.7;
  it('finds him 4.2 m away and goes with him; whoever walks normally gets a nod', () => {
    const { g, b, q, save } = scene('torch', 9); let was = 9; pass(g, 0.5, () => { was = Math.min(was, g.view().obstacles[0]!.beam!.on); }); expect(was).toBe(0);
    const events = until(g, () => q.x - b.x < 3, 4); expect(things(events, 'torch')).toEqual(['light']); expect(g.view().obstacles[0]!.beam!.on).toBe(1); expect(g.view().obstacles[0]!.beam!.spot).toBeCloseTo(b.x - q.x, 3);
    expect(things(until(g, () => b.x > q.x + 1, 3), 'torch')).toEqual(['ok']); pass(g, 0.05); expect(texts(g)).toContain('note.torch'); expect(g.run.fallen).toBeUndefined(); expect(save.met).toContain('torch');
  });
  it('a hiccup in the light, his own or not, ends the walk; and so does being up there when it finds him', () => {
    for (const how of ['own', 'let', 'late'] as const) {
      const { g, b, q } = scene('torch', 9); until(g, () => q.x - b.x < (how === 'late' ? 4.8 : 2.8), 4); if (how === 'own') b.clock = 9; else hold(g, 0.05);
      until(g, () => !!g.run.fallen, 0.5); expect(g.run.fallen).toMatchObject({ by: 'torch' }); expect(texts(g).filter(k => k.startsWith('fall.'))).toEqual([expect.stringMatching(/^fall\.torch\.[123]$/)]); pass(g, 0.4); expect(g.view().obstacles[0]!.beam!.not).toBe(1);
    }
  });
  it('a finger down keeps it in: held from before the light until after it', () => {
    const { g, b, q } = scene('torch', 9); until(g, () => q.x - b.x < TORCH.from + 0.3, 4); b.clock = 1.9; hold(g, (TORCH.from - TORCH.to + 0.5) / v); until(g, () => b.x > q.x + 2, 3); expect(g.run.fallen).toBeUndefined();
  });
  it('is got past by a perfect player whenever his own hiccup is due, also with a bin right in front of the light and one behind the neighbour', () => { passed('torch'); passed('torch', x => { put(x.g, 'bin', x.q.x - TORCH.from - 3.1); put(x.g, 'bin', x.q.x + 1.6); }); });
  it('its light can be seen for a second before it finds him', () => {
    const { g, b, q } = scene('torch', 12); until(g, () => q.x + g.view().obstacles[0]!.beam!.spot < g.view().camX + g.view().streetW, 3); expect((q.x - b.x - TORCH.from) / v).toBeGreaterThan(0.95);
  });
});

describe("yesterday's Hik", () => {
  const down = (last?: number) => { const x = scene('yesterday', 8); x.g.run.lastWas = last === undefined ? 0 : x.q.x + last; const events = until(x.g, () => x.q.off !== undefined, 6); return { ...x, events: things(events, 'yesterday') }; };
  it('walks ahead, and falls exactly where the last walk ended; ours passes himself', () => {
    const { g, b, q, save, events } = down(8.3), at = q.x + q.w / 2; expect(events).toEqual(['walks', 'falls']); expect(at).toBeCloseTo(g.run.lastWas, 3); expect(at - b.x).toBeGreaterThan(2); expect(at - b.x).toBeLessThan(3); expect(save.met).toContain('yesterday');
    expect(things(until(g, () => b.x > at + 1.5, 3), 'yesterday')).toEqual(['past']); const { pale } = g.view().obstacles[0]!; expect(pale).toMatchObject({ fall: 1, seen: 1 }); expect(pale!.fade).toBeGreaterThan(0.2); pass(g, 0.05); expect(texts(g)).toContain('note.yesterday'); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
  });
  it('if the last walk ended anywhere else, or nowhere, he falls a little way on', () => { for (const last of [undefined, -40, 300]) { const { q } = down(last); expect(q.x - q.shovedFrom).toBeCloseTo(YESTERDAY.else, 1); } });
  it('once they have met he is also there wherever the last walk ended this far out; and the street is the same, whatever the last walk was', () => {
    const streets = [undefined, 3400, 3310].map(last => { const g = emptyStreet(3290, { save: { ...createProgress(), met: ['yesterday'], last } }); const t = g.run.street.at(3600).things.map(o => `${o.id} ${o.x}`).join(); g.run.touched = true; if (last === 3310) { expect(g.run.lastWas).toBe(3310); g.run.body.clock = -9; until(g, () => g.run.live.some(o => o.id === 'yesterday' && o.off !== undefined), 4); expect(g.run.live[0]!.x + 0.25).toBeCloseTo(3310, 2); } return t; });
    expect(new Set(streets).size).toBe(1);
    const near = emptyStreet(3100, { save: { ...createProgress(), met: ['yesterday'], last: 3120 } }); near.run.body.clock = -9; pass(near, 3); expect(near.run.live.some(o => o.id === 'yesterday')).toBe(false); // never this near to home
  });
});

describe('a snail', () => {
  it('comes up from behind when he is at its mark, overtakes him, and that is all', () => {
    const { g, b, q, save } = scene('snail', 2); pass(g, 0.2); expect(g.view().obstacles).toEqual([]); // nobody is there yet
    until(g, () => q.off !== undefined, 2); expect(q.x).toBeLessThan(b.x - 1); expect(g.view().obstacles[0]!.id).toBe('snail');
    const events = until(g, () => q.x > b.x + 1.5, 4); expect(things(events, 'snail')).toEqual(['level']); expect(save.met).toContain('snail'); pass(g, 0.05); expect(texts(g)).toContain('note.snail');
    until(g, () => !g.run.live.length, 8); expect(g.run.fallen).toBeUndefined(); expect(g.run.nears).toEqual([]);
  });
  it('is in its shell when he hiccups beside it, and goes on all the same', () => {
    const { g, b, q } = scene('snail', 1); until(g, () => Math.abs(q.x - b.x) < 0.5 && q.off !== undefined, 4); hold(g, 0.05); pass(g, 0.05); expect(g.view().obstacles[0]!.squash).toBe(1); const was = q.x; pass(g, SNAIL.shy); expect(q.x).toBeGreaterThan(was + 4); expect(g.view().obstacles[0]!.squash).toBeUndefined();
  });
});
