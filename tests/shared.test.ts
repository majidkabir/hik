// Tonight's street: the same for everybody, and a walk on it can be walked again to the last digit.
import { describe, expect, it, vi } from 'vitest';
import type { GameEvent } from '../src/contract';
import { TONIGHT } from '../src/content/tonight';
import { CLUMSY, createBot, PRACTISED } from '../src/core/bot';
import { createRandom } from '../src/core/random';
import { beginning, createShared, eveningOf, firstNightOf, keepStreets, LONGEST, nightBegins, nightOf, openStreet, rerun, RULES, seedOf, weekOf } from '../src/core/shared';
import { put, read, START, toBytes, toText, type Touch } from '../src/core/tape';
import { walkIt } from './shared-play';

const NIGHT = nightOf(Date.UTC(2027, 0, 15, 20));

describe('nights and weeks', () => {
  it('change at noon, UTC', () => {
    const noon = Date.UTC(2027, 0, 15, 12);
    expect(nightOf(noon) - nightOf(noon - 1)).toBe(1); expect(nightOf(noon)).toBe(nightOf(noon + 86_399_999)); expect(nightBegins(nightOf(noon))).toBe(noon);
  });
  it('a week goes from Monday to Sunday', () => {
    const monday = nightOf(Date.UTC(2027, 0, 11, 13)), sunday = nightOf(Date.UTC(2027, 0, 17, 13));
    expect(weekOf(monday)).toBe(weekOf(sunday)); expect(weekOf(monday - 1)).toBe(weekOf(monday) - 1); expect(weekOf(sunday + 1)).toBe(weekOf(monday) + 1); expect(firstNightOf(weekOf(sunday))).toBe(monday);
  });
  it('every night and every version is another street', () => {
    const seeds = new Set<number>(); for (let n = 20_000; n < 22_000; n++) for (const v of [1, 2, 3]) seeds.add(seedOf(n, v));
    expect(seeds.size).toBe(6000);
    const evenings = new Set(Array.from({ length: 200 }, (_, i) => eveningOf(NIGHT + i))); expect(evenings.size).toBe(TONIGHT.filter(t => t.kind === 'common').length);
  });
});

/** All that stands on the first 1200 metres. */
const street = (g: ReturnType<typeof openStreet>): string => { const out: unknown[] = []; for (let x = 0; x < 1200; x += 20) { const s = g.run.street.at(x); out.push(s.things, s.treats, s.zones, s.door); } return JSON.stringify(out); };
it('one street for everybody, whatever their own save, language or settings are', () => {
  const one = street(createShared(NIGHT));
  localStorageWith({ version: 1, best: 4000, walks: 900, firstDone: true, met: ['barrier'], wishes: ['loud'], home: 3, settings: { language: 'fa', calm: true } }, () => {
    expect(street(createShared(NIGHT, { letters: () => 90 }))).toBe(one);
  });
  const g = createShared(NIGHT), bot = createBot(g, CLUMSY, 4); while (!g.run.fallen) { bot.play(); g.step(); g.drainEvents(); } // and what somebody has done tonight changes nothing either
  g.restart(); expect(street(g)).toBe(one);
  expect(street(createShared(NIGHT + 1))).not.toBe(one);
});
function localStorageWith(save: unknown, then: () => void): void { vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(save), setItem() {} }); then(); vi.unstubAllGlobals(); }
it('nobody learns anything, wishes for anything or gets home on it', () => {
  const p = beginning(); p.firstDone = true; expect(p.firstDone).toBe(false);
  const g = createShared(NIGHT), bot = createBot(g, PRACTISED, 11), seen: GameEvent[] = [];
  while (!g.run.fallen && g.walk.steps < 40_000) { bot.play(); g.step(); seen.push(...g.drainEvents()); }
  expect(seen.filter(e => ['wish', 'wishes', 'homing', 'homeIn'].includes(e.type))).toEqual([]); expect(g.view().wishes).toBeUndefined();
});

describe('a tape', () => {
  const some = (r: () => number, n: number): Touch[] => { let step = 0, down = false; return Array.from({ length: n }, () => { step += Math.floor(r() ** 4 * 3000); down = r() < 0.9 ? !down : down; return { step, down }; }); };
  const write = (list: readonly Touch[]): number[] => { const bytes: number[] = [], at = { ...START }; for (const t of list) put(bytes, at, t); return bytes; };
  it('says what was put on it, whole or in pieces', () => {
    const r = createRandom(3);
    for (let i = 0; i < 300; i++) {
      const list = some(r, Math.floor(r() * 80)), bytes = write(list), text = toText(bytes);
      expect([...toBytes(text)!]).toEqual(bytes); expect(read(bytes)).toEqual(list); expect(text).toBe(Buffer.from(bytes).toString('base64url'));
    }
  });
  it('and there is one way only to write it', () => {
    for (const bad of [[0], [0, 0], [128], [128, 0], [129, 0], [255, 255, 255, 255, 255, 1], [5, 0]]) expect(read(bad), String(bad)).toBeUndefined();
    for (const bad of ['A', 'AB', 'AAB', 'A A=', 'AA==', 'Zz+/', 'é123', 'AAAA\n']) expect(toBytes(bad), bad).toBeUndefined();
    const r = createRandom(9); let good = 0; // whatever can be read is written the same way again
    for (let i = 0; i < 20_000; i++) { const bytes = Array.from({ length: 1 + Math.floor(r() * 5) }, () => (r() < 0.3 ? 0 : Math.floor(r() * 256))), list = read(bytes); if (list) { good++; expect(write(list)).toEqual(bytes); } }
    expect(good).toBeGreaterThan(1000);
  });
});

describe('walked again, it ends at the same last digit', () => { // some; the 400 are in tests/long/shared.test.ts
  const again = (seed: number, bot?: typeof CLUMSY): void => {
    const { walk } = walkIt(NIGHT + seed % 7, { bot, seed, most: 36_000 });
    if (!walk.ending) return;
    expect(rerun(walk.night, RULES, walk.touches, walk.steps), `${seed}`).toEqual({ ok: true, ...walk.ending });
  };
  it('bots, with pauses, lost fingers and slow pictures', () => { for (let i = 1; i <= 10; i++) again(i, i % 2 ? CLUMSY : PRACTISED); });
  it('thumbs that do anything', () => { for (let i = 1; i <= 30; i++) again(i); });
  it('also when many walk on one and the same street, and none of them changes anything on it', () => {
    const freeze = (o: unknown): void => { if (typeof o === 'object' && o !== null && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } }, open = keepStreets(), { street } = open(NIGHT).run;
    for (let x = 0; x < 2600; x += 20) freeze(street.at(x));
    for (const seed of [71, 72, 73, 74]) { const { walk } = walkIt(NIGHT, { bot: seed % 2 ? PRACTISED : CLUMSY, seed, most: 60_000 }); if (walk.ending) expect(rerun(NIGHT, RULES, walk.touches, walk.steps, open)).toEqual({ ok: true, ...walk.ending }); }
    expect(open(NIGHT).run.street).toBe(street);
  });
  it('also on a phone whose sine is a little different', () => {
    const { walk } = walkIt(NIGHT, { bot: PRACTISED, seed: 5, most: 36_000 }), { ...real } = Object.fromEntries((['sin', 'cos', 'tan', 'exp', 'log', 'pow', 'hypot'] as const).map(f => [f, Math[f]]));
    try { for (const f of Object.keys(real)) (Math as unknown as Record<string, unknown>)[f] = (...a: number[]) => (real[f] as (...a: number[]) => number)(...a) * (1 + 1e-9); expect(rerun(walk.night, RULES, walk.touches, walk.steps)).toEqual({ ok: true, ...walk.ending }); }
    finally { Object.assign(Math, real); }
  });
  it('the pieces make the whole, and nobody asks twice for the same', () => {
    const g = createShared(NIGHT), bot = createBot(g, CLUMSY, 3); let text: number[] = [];
    while (!g.walk.ending) { bot.play(); g.step(); if (g.walk.steps % 1200 === 0) text.push(...toBytes(g.walk.piece())!); }
    text.push(...toBytes(g.walk.piece())!); expect(toText(text)).toBe(g.walk.touches); expect(g.walk.piece()).toBe('');
  });
  it('the finger that says "again" is written down, too', () => {
    const g = createShared(NIGHT), walks = [g.walk]; for (let i = 0; i < 4000 && walks.length < 3; i++) { g.step(); if (g.over) { g.press(); walks.push(g.walk); if (i % 2) for (let k = 0; k < 9; k++) g.step(); g.release(); } }
    while (!g.walk.ending) g.step();
    expect(walks[1]!.touches).not.toBe(''); for (const w of walks) expect(rerun(w.night, RULES, w.touches, w.steps)).toEqual({ ok: true, ...w.ending });
  });
  it('five minutes are about a thousand letters', () => {
    let letters = 0, steps = 0; for (let i = 0; i < 6; i++) { const { walk } = walkIt(NIGHT, { bot: PRACTISED, seed: 40 + i, calm: true, most: 36_000 }); letters += walk.touches.length; steps += walk.steps; }
    expect(letters / steps * 36_000).toBeLessThan(1000);
  });
});

it('says why a walk is none', () => {
  const { walk } = walkIt(NIGHT, { bot: CLUMSY, seed: 2 }), { touches, steps } = walk, why = (n: number, v: number, t: string, s: number): unknown => { const r = rerun(n, v, t, s); return r.ok || r.why; };
  expect(why(NIGHT, RULES, touches, steps)).toBe(true);
  expect(why(NIGHT, RULES + 1, touches, steps)).toBe('rules'); expect(why(NaN, RULES, touches, steps)).toBe('night');
  for (const s of [0, -1, 1.5, NaN, Infinity, LONGEST + 1, 1e300]) expect(why(NIGHT, RULES, touches, s)).toBe('steps');
  expect(why(NIGHT, RULES, touches, steps + 1)).toBe('fellBefore'); expect(why(NIGHT, RULES, '', steps - 1)).not.toBe(true); expect(why(NIGHT, RULES, `${touches}A`, steps)).not.toBe(true); expect(why(NIGHT, RULES, '!!', steps)).toBe('touches');
  expect(why(NIGHT + 1, RULES, touches, steps)).not.toBe(true);
});
