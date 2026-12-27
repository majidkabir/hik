// Night 3, the other way (src/core/otherway.ts): from 1000 to 1500 m the picture is mirrored. The street, the rules and the proofs do not know about it.
import { describe, expect, it } from 'vitest';
import type { GameView } from '../src/contract';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { nightAt, sideAt, wayOf, type Way } from '../src/core/otherway';
import { createProgress } from '../src/core/run';
import { createStreet } from '../src/core/street';
import { FRESH_IDS, HOUSE, OTHERWAY, STEP } from '../src/core/tuning';
import { posterSpot } from '../src/art/small';
import { boastSpot } from '../src/art/boast';
import { emptyStreet, put, until } from './play';

const start = (dist: number, tonight?: 'turned' | 'snow'): Game => createGame({ seed: 11, dist, later: true, tonight, save: { ...createProgress(), firstDone: true, walks: 9, met: [...FRESH_IDS] } });
/** Somebody walks from `from` to `to`; every picture on the way. */
function walk(from: number, to: number, look: (v: GameView, g: Game) => void, tonight?: 'turned'): void {
  const g = start(from, tonight), bot = createBot(g, PERFECT, 3);
  for (let i = 0; i < 60 / STEP && g.run.body.x < to && !g.run.fallen; i++) { bot.play(); g.step(); look(g.view(), g); }
  expect(g.run.body.x).toBeGreaterThanOrEqual(to);
}
describe('night 3 goes the other way', () => {
  it('from 1000 to 1500 m, one night long, on every walk, and then back again', () => {
    expect([0, 499, 500, 999.9, 1000, 1499.9, 1500, 2700].map(nightAt)).toEqual([1, 1, 2, 2, 3, 3, 4, 6]);
    expect([0, 999.9, 1000, 1499.9, 1500, 2700].map(x => sideAt(x))).toEqual([1, 1, -1, -1, 1, 1]);
    expect([0, 1000, 1500].map(x => sideAt(x, 'turned'))).toEqual([-1, 1, -1]); // on the evening he turned round it is the one that goes the right way
  });
  it('and there is a door at both ends, whatever the order of the places', () => {
    for (const seed of [1, 2, 3]) for (const later of [false, true]) { const street = createStreet(seed, { later }); for (const x of [1000, 1500]) { expect(street.spot(x - 0.01).door).toBe(x); expect(street.spot(x).from).toBe(x); expect(street.spot(x).night).toBe(nightAt(x)); } }
  });
  it('is only a way of looking: the view is the same, and reading it changes nothing', () => {
    const run = (read: boolean): string[] => { const g = start(985), bot = createBot(g, PERFECT, 3), out: string[] = []; for (let i = 0; i < 25 / STEP; i++) { if (!g.run.fallen) bot.play(); g.step(); const v = g.view(); if (read) { const was = JSON.stringify(v); wayOf(v); wayOf(v, true); expect(JSON.stringify(v)).toBe(was); } if (i % 40 === 0) out.push(`${g.run.body.x.toFixed(6)} ${g.run.body.y.toFixed(6)} ${v.obstacles.map(q => q.key + ':' + q.x.toFixed(4)).join()}`); } return out; };
    expect(run(true)).toEqual(run(false));
  }, 60000);
  it('is asked by nothing that makes or proves a street, and by no rule but the words after a fall', () => {
    const files = Object.entries(import.meta.glob<string>('../src/core/*.ts', { query: '?raw', import: 'default', eager: true })).map(([path, text]) => [path.split('/').at(-1)!, text] as const), who = (what: RegExp): string[] => files.filter(([, text]) => what.test(text)).map(([name]) => name).sort(), asks = who(/from '\.\/otherway'/);
    expect(asks).toEqual(['ending.ts']);
    const numbers = who(/OTHERWAY/);
    expect(numbers).toEqual(['ending.ts', 'otherway.ts', 'step.ts', 'tuning.ts']); // step.ts writes the line on the pavement
  });
  it('is walked by the same thumb: a thing at 1200 m stops him where the same thing at 700 m does', () => {
    const at = (dist: number): number => { const g = emptyStreet(dist), q = put(g, 'barrier', g.run.body.x + 6); g.run.body.clock = -9; until(g, () => !!g.run.fallen, 6); return q.x - g.run.body.x; };
    expect(at(1200)).toBeCloseTo(at(700), 1);
  });
});

describe('the page is turned over', () => {
  const film = (door: number, tonight?: 'turned'): { w: Way; v: GameView; t: number }[] => { const out: { w: Way; v: GameView; t: number }[] = []; walk(door - 14, door + 14, v => { out.push({ w: wayOf(v), v, t: v.t }); }, tonight); return out; };
  it('in the air behind the house, in one second, once, and lies flat before his feet are down', () => {
    for (const door of [1000, 1500]) {
      const all = film(door), moves = all.filter(q => Math.abs(q.w.page) < 0.9999), from = door === 1000 ? 1 : -1;
      expect(all[0]!.w).toMatchObject({ side: from, page: from, turning: false }); expect(all.at(-1)!.w).toMatchObject({ side: -from, page: -from, him: -from, turning: false });
      const long = moves.at(-1)!.t - moves[0]!.t; expect(long).toBeGreaterThan(0.8); expect(long).toBeLessThanOrEqual(1.05);
      for (const q of moves) { expect(q.v.hik.mode).toBe('visit'); expect(q.v.obstacles.some(o => o.x < q.v.hik.x + 0.5 && o.x + o.w > q.v.hik.x - 0.5)).toBe(false); }
      for (let i = 1; i < all.length; i++) { const d = (all[i]!.w.page - all[i - 1]!.w.page) * from; expect(d).toBeLessThanOrEqual(1e-9); expect(d).toBeGreaterThan(-0.05); } // one way, and never a jump
      const landed = all.find(q => q.v.hik.mode !== 'visit' && q.v.hik.x > door)!; expect(landed.w.page).toBe(-from);
    }
  }, 60000);
  it('he first, then the page, and she a moment after everybody else', () => {
    const all = film(1000), half = (f: (w: Way) => number): number => all.find(q => f(q.w) < 0)!.t, him = half(w => w.him), page = half(w => w.page), her = half(w => w.home ?? 1);
    expect(him).toBeLessThan(page - 0.2); expect(her).toBeGreaterThan(page + 0.3);
    expect(all.at(-1)!.w.home).toBeUndefined();
  });
  it('at no other door', () => { walk(890, 910, v => { expect(wayOf(v)).toEqual({ side: 1, page: 1, him: 1, turning: false }); }); });
  it('is a plain cut for calm motion, and in a pause', () => {
    const seen = new Set<number>(); walk(986, 1010, v => { const w = wayOf(v, true); seen.add(w.page); expect(w.turning).toBe(false); expect(w.page).toBe(w.side); expect(Math.abs(w.him)).toBe(1); expect(Math.abs(w.home ?? 1)).toBe(1); expect(wayOf({ ...v, paused: 1 }).turning).toBe(false); });
    expect([...seen]).toEqual([1, -1]);
  });
  it('is over before the first thing behind the door has to be thought about', () => {
    expect(OTHERWAY.page[1]).toBeLessThan(1); expect((OTHERWAY.page[1] - OTHERWAY.page[0]) * HOUSE.flight).toBeCloseTo(1, 1);
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { const street = createStreet(seed, { later: true, known: FRESH_IDS }); street.at(990); for (const door of [1000, 1500]) { const first = street.at(door).things[0]!; expect((first.x - door - HOUSE.landing) / street.speed(door + 5)).toBeGreaterThan(0.3); } }
  }, 60000);
});

describe('its words', () => {
  it('stand on the pavement when "Night 3" has gone, and nowhere else', () => {
    const keys = new Set<string>(); let at = 0; walk(986, 1040, v => { for (const t of v.texts) { keys.add(t.key); if (t.key === 'seen.otherway' && !at) { at = v.hik.x; const night = v.texts.find(q => q.key === 'night'); expect(!night || night.x < v.camX).toBe(true); } } });
    expect(keys.has('night')).toBe(true); expect(keys.has('seen.otherway')).toBe(true); expect(at).toBeGreaterThan(1000);
    const later: string[] = []; walk(1488, 1518, v => { later.push(...v.texts.map(t => t.key)); }); expect(later).toContain('night'); expect(later).not.toContain('seen.otherway');
  }, 60000);
  it('he blames it the first time that the night stops him, and after that the thing again', () => {
    const save = createProgress(), fall = (dist: number): string => { const g = emptyStreet(dist, { save }); put(g, 'barrier', g.run.body.x + 3); g.run.body.clock = -9; until(g, () => !!g.run.fallen, 6); return g.run.texts.find(t => t.key.startsWith('fall.'))!.key; };
    expect(fall(560)).toMatch(/^fall\.barrier/); expect(fall(1100)).toMatch(/^fall\.otherway\.[123]$/); expect(fall(1100)).not.toMatch(/otherway/);
    const g = emptyStreet(1100); put(g, 'gate', g.run.body.x + 3); g.run.body.clock = -9; until(g, () => !!g.run.fallen, 6); expect(g.run.texts.find(t => t.key.startsWith('fall.'))!.key).toMatch(/^fall\.gate/); // what is new out here has words of its own
    for (const lang of ['en', 'da', 'fa'] as const) for (const i of [1, 2, 3]) expect(translate(lang, `fall.otherway.${i}`)).not.toMatch(/otherway/);
  });
});

describe('what the app puts over the picture', () => {
  const size = { w: 390, h: 844, safeTop: 47 }, ground = 603;
  const fallen = (dist: number): GameView => { const g = emptyStreet(dist); put(g, 'barrier', g.run.body.x + 3); g.run.body.clock = -9; until(g, () => !!g.run.fallen && g.run.fallen.t > 3.1, 9); return { ...g.view(), thumb: undefined, poster: { title: 'LOST', name: '' } }; };
  it('the small poster and the button with the record stand at the other side', () => {
    const right = fallen(700), left = fallen(1200), a = posterSpot(right, size, ground)!, b = posterSpot(left, size, ground)!, c = boastSpot(right, size, ground, 700, false)!, d = boastSpot(left, size, ground, 700, false)!;
    expect(a.x + a.w / 2).toBeLessThan(195); expect(b.x).toBeCloseTo(390 - a.x - a.w, 1); expect(c.x + c.w).toBeCloseTo(380, 0); expect(d.x).toBeCloseTo(10, 0);
  });
});
