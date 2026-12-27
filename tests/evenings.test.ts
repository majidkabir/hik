// Wave 2 of docs/FUN.md: evenings, sentences, the wave, room for two, sights and rare things.
import { describe, expect, it } from 'vitest';
import type { GameEvent, RareId, TonightId } from '../src/contract';
import { createFeel } from '../src/app/feel';
import { TONIGHT, tonightOf } from '../src/content/tonight';
import { TEXT_KEYS } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createDeck, draw } from '../src/core/evening';
import { createGame, type Game, type GameOptions } from '../src/core/game';
import { fateOf } from '../src/core/rare';
import { createRandom } from '../src/core/random';
import { createProgress } from '../src/core/run';
import { SIGHT_IDS } from '../src/core/sights';
import { createStreet } from '../src/core/street';
import { CONE, EVENING, HAMMOCK, LATER, PHRASES, RARE, SIGHTS, STEP, FRESH } from '../src/core/tuning';
import { emptyStreet, hold, pass, put, until } from './play';

const kinds = (kind: string): TonightId[] => TONIGHT.filter(t => t.kind === kind).map(t => t.id);
const knows = (walks: number) => ({ ...createProgress(), firstDone: true, walks });
it('a deck with nothing in it but what has just been is dealt again', () => {
  const { id, deck } = draw({ walks: 20, deck: { ...createDeck(), left: ['bins'], recent: ['bins'] } }, () => 0.5);
  expect(id).toBeDefined(); expect(id).not.toBe('bins'); expect(deck.left.length).toBeGreaterThan(5);
});
/** Somebody plays this for so many seconds, and we look at every step. */
function watch(o: Partial<GameOptions>, seconds: number, each: (g: Game, events: GameEvent[]) => void): Game {
  const g = createGame({ seed: 5, rows: true, ...o }), bot = createBot(g, PERFECT, 5); g.run.touched = true;
  for (let i = 0; i < seconds / STEP && !g.run.fallen; i++) { bot.play(); g.step(); each(g, g.drainEvents()); }
  return g;
}

describe('every go is another evening', () => {
  it('500 goes: no common one within ten, a rare one in twenty, and one that comes only once by the 200th', () => {
    let rare = 0, goes = 0;
    for (let player = 1; player <= 12; player++) {
      const r = createRandom(player), seen: TonightId[] = []; let deck = createDeck();
      for (let walks = 0; walks < 500; walks++) {
        const d = draw({ walks, deck }, r); deck = d.deck;
        if (walks < EVENING.from) { expect(d.id).toBeUndefined(); continue; }
        expect(seen.slice(-EVENING.apart)).not.toContain(d.id); seen.push(d.id!);
        const { kind } = tonightOf(d.id)!;
        if (kind === 'rare') { rare++; expect(walks).toBeGreaterThanOrEqual(EVENING.rareFrom); }
        if (kind === 'once') expect(walks).toBeGreaterThanOrEqual(EVENING.onceFrom);
        if (walks >= EVENING.rareFrom) goes++;
      }
      const once = seen.filter(id => kinds('once').includes(id));
      expect(seen.slice(0, 200 - EVENING.from).some(id => kinds('once').includes(id))).toBe(true); expect(once[0]).toBe('swapped'); expect(once[1]).toBe('none');
      expect(new Set(seen.slice(0, 16))).toEqual(new Set([...kinds('common'), ...seen.slice(0, 16)])); // all of them, before one comes back
    }
    expect(Math.abs(rare / goes - 1 / 20)).toBeLessThan(0.015);
  });
  it('says which one where the name of the place would be, keeps it in the save, and knows the next one while he lies there', () => {
    const save = knows(20), g = createGame({ seed: 7, save });
    expect(save.deck.recent).toEqual([]); g.press(); g.release(); // only now it counts
    expect(save.deck.recent).toEqual([g.view().tonight]);
    for (let i = 0; i < 12; i++) {
      put(g, 'bin', g.run.body.x + 4); until(g, () => !!g.run.fallen, 40); const { after } = g.view();
      g.restart(); expect(g.view().tonight).toBe(after!.tonight); expect(g.run.place).toBe(after!.place);
      expect(g.run.texts.map(t => t.key)).toContain(`tonight.${after!.tonight}`); expect(save.deck.recent.at(-1)).toBe(after!.tonight);
    }
  });
  it('the line is written whole when he lands, and stands still long enough to be read twice', () => {
    const g = createGame({ seed: 7, save: knows(20) }); g.press(); g.release(); put(g, 'bin', g.run.body.x + 4); until(g, () => !!g.run.fallen, 40); while (!g.over) g.step(); g.restart();
    const line = () => g.view().texts.find(t => t.key.startsWith('tonight.')), v = () => g.view();
    expect(line()).toBeUndefined(); until(g, () => !!line(), 2); const from = g.run.t; expect(line()!.x - v().camX).toBeCloseTo(0.25, 2); expect(line()!.t).toBeLessThan(0.05);
    until(g, () => { g.run.safe = 1; return line()!.x - v().camX < 0.2; }, 10); expect(g.run.t - from).toBeGreaterThan(2.8);
  });
  it('has a line for each', () => { for (const { id } of TONIGHT) expect(TEXT_KEYS).toContain(`tonight.${id}`); });
  it('nothing before the fifth go', () => { for (const walks of [0, 3]) expect(createGame({ seed: 1, save: knows(walks) }).view().tonight).toBeUndefined(); });
  it('puts more of it in the street', () => {
    const count = (tonight: TonightId | undefined, id: string): number => { let n = 0; for (let seed = 1; seed <= 12; seed++) { const s = createStreet(seed, { later: true, evening: tonightOf(tonight) }); for (let x = 0; x < 500; x = s.at(x).door) n += [...s.at(x).things, ...s.at(x).treats].filter(t => t.id === id).length; } return n; };
    for (const [tonight, id, times] of [['bins', 'bin', 1.4], ['family', 'hammock', 2], ['ducks', 'ducks', 2], ['laundry', 'washing', 1.5], ['laundry', 'boo', 2], ['glasswater', 'water', 1.5], ['digging', 'barrier', 1.4], ['morning', 'jogger', 1.5]] as const) expect(count(tonight, id) / count(undefined, id), `${tonight}`).toBeGreaterThan(times);
  });
  it('the house in a hurry: a door every 55 m; and it can be morning already', () => {
    const s = createStreet(3, { later: true, evening: tonightOf('hurry') }); for (let x = 45; x < 430; x += 55) expect(s.spot(x).door - x).toBe(55);
    for (let seed = 1; seed < 20; seed++) { const m = createStreet(seed, { later: true, evening: tonightOf('morning'), opens: 1 }); expect([m.spot(0).place, m.spot(150).place]).toEqual([5, 5]); expect(m.spot(50).place).not.toBe(5); }
  });
  it('tidied up: every hic spoils it for a moment', () => {
    const g = createGame({ seed: 3, tonight: 'tidy', dist: 20 }); g.run.live = []; until(g, () => g.run.body.sinceHic > 0 && g.run.body.sinceHic < 0.1); expect(g.view().boo).toBe(0);
    until(g, () => g.run.body.sinceHic > EVENING.untidy + EVENING.tidies); expect(g.view().boo).toBe(1);
  });
  it('the hat has a birthday: he comes with one more', () => { expect(createGame({ seed: 3, tonight: 'birthday' }).run.hats).toBe(1); });
  it('they have only just gone to sleep: says how many he woke', () => {
    const g = createGame({ seed: 3, tonight: 'hush', dist: 60 }); until(g, () => !g.run.body.flying); g.run.street.at(80).things.length = 0; g.run.live = []; hold(g, 0.8); until(g, () => !g.run.body.flying); hold(g, 0.2);
    put(g, 'bin', g.run.body.x + 2.5); until(g, () => !!g.run.fallen); expect(g.view().texts.find(t => t.key === 'woke')).toMatchObject({ vars: { n: 1 } });
  });
  it('no hiccups tonight: he walks up to the wrong door, the key fits, and then they are back', () => {
    const g = createGame({ seed: 3, tonight: 'none' }); g.press(); g.release();
    const events = until(g, () => (g.view().nextDoor ?? -1) > 0, 30); expect(events.filter(e => e.type === 'hic')).toEqual([]);
    expect(g.view()).toMatchObject({ boo: 1, marks: [], house: { x: 25, phase: 'waiting' } }); const { x } = g.run.body; expect(25 - x).toBeCloseTo(0.45, 1);
    pass(g, 3); expect(g.run.body.x).toBeCloseTo(x, 5); until(g, () => g.run.body.flying); expect(g.view().boo).toBe(0);
    until(g, () => !g.run.body.flying); expect(g.run.body.x).toBeCloseTo(29.5, 1); expect(g.progress.missed).toBe(0); pass(g, 4); expect(g.view().house?.x).not.toBe(25);
  });
});

describe('the street talks in sentences', () => {
  const streets = Array.from({ length: 25 }, (_, i) => createStreet(i + 1, { later: true, rows: true }));
  const said = streets.flatMap(s => { const out: { name: string; x: number; place: number; night: number }[] = []; for (let x = 0; x < 1000; x = s.at(x).door) { let last = ''; for (const t of s.at(x).things) { if (t.phrase && t.phrase !== last) out.push({ name: t.phrase, x: t.x, place: s.at(x).place, night: s.at(x).night }); last = t.phrase ?? ''; } } return out; });
  it('all of them, each in its own places, the late ones only from 140 m, and none before the first door', () => {
    expect(new Set(said.map(p => p.name))).toEqual(new Set([...Object.keys(PHRASES).filter(n => PHRASES[n]!.ids.every(id => (FRESH[id]?.from ?? 0) < 950)), 'row'])); // what is made of something from beyond these 1000 m has its own test (tests/further-b.test.ts)
    for (const { name, x, place, night } of said) {
      expect(x).toBeGreaterThan(45); const p = PHRASES[name]; if (!p) continue;
      expect(p.places, `${name} in ${place}`).toContain(place); if (p.late) expect(x).toBeGreaterThan(135); if (p.firstNight) expect(night).toBe(1);
    }
  });
});

describe('the wave', () => {
  it("a cone's own hic is heard by the next one, once, and runs away from him", () => {
    const g = emptyStreet(200), b = g.run.body, cones = [3.6, 6.4, 9.2, 12].map(x => put(g, 'cone', b.x + x)); hold(g, 0.1);
    const hopped: number[] = []; pass(g, 3.2, () => cones.forEach((q, i) => { if (q.y > 0 && !hopped.includes(i)) hopped.push(i); q.x += g.run.street.speed(b.x) * STEP; })); // the street stands still, and only they move
    expect(hopped).toEqual([0, 1, 2, 3]); expect(cones.map(q => !!q.rung)).toEqual([false, true, true, true]);
  });
  it('can be strolled under, and he is told nothing false on the way', () => {
    const g = emptyStreet(300), v = g.run.street.speed(300), first = g.run.body.x + 0.25 + v * 1.0, cones = [0, 1, 2, 3].map(i => put(g, 'cone', first + i * 0.61 * v));
    pass(g, 0.05); hold(g, 0.08); const events = pass(g, 3); expect(g.run.fallen).toBeUndefined(); expect(events.filter(e => e.type === 'hic' && e.how === 'cone').length).toBeGreaterThanOrEqual(4); expect(cones.every(q => q.passed)).toBe(true);
    expect(CONE.puff).toBeCloseTo(0.6, 5);
  });
});

describe('room for two', () => {
  const into = (g: Game, seconds: number, ahead: number) => { const q = put(g, 'hammock', g.run.body.x + ahead); hold(g, seconds); const o = g.run.live[0]; until(g, () => !!g.run.body.bed || !g.run.body.flying || !!g.run.fallen, 3); return { q, o }; };
  it('from above he lies down beside Preben, who sleeps on, and is thrown out again', () => {
    const g = emptyStreet(230), v = g.run.street.speed(230), { q } = into(g, 0.7, v * (0.7 + 0.62) + 0.25);
    expect(g.run.body.bed).toBeDefined(); const { inBed } = g.view().hik; expect(inBed).toBeDefined(); expect(g.view().obstacles[0]!.guest).toBe(inBed);
    const from = g.run.t, events = until(g, () => { g.view(); return !g.run.body.bed; }); expect(g.run.t - from).toBeCloseTo(HAMMOCK.time, 1); expect(g.run.body.x).toBeCloseTo(q.x + q.w * HAMMOCK.middle, 1); expect(events.some(e => e.type === 'hic')).toBe(false);
    let top = 0; until(g, () => { top = Math.max(top, g.run.body.y); return !g.run.body.flying; }); expect(top).toBeCloseTo(HAMMOCK.y + HAMMOCK.throws, 1); expect(g.run.fallen).toBeUndefined(); expect(g.progress.lids).toBe(1);
  });
  it('the o says so before', () => {
    const g = emptyStreet(230), v = g.run.street.speed(230); put(g, 'hammock', g.run.body.x + v * (0.7 + 0.62) + 0.25); g.press(); pass(g, 0.7);
    const o = g.view().marks.find(m => m.kind === 'o')!; expect(o.y).toBe(HAMMOCK.y); g.release(); until(g, () => !!g.run.body.bed); until(g, () => !g.run.body.bed); expect(g.run.body.x).toBeCloseTo(o.x, 1);
  });
  it('not on the way up, not with a small one, and not in a word', () => {
    for (const [seconds, ahead, word] of [[0.7, 0.9, false], [0.3, 1.2, false], [0.7, 1.32, true]] as const) {
      const g = emptyStreet(230), v = g.run.street.speed(230), q = put(g, 'hammock', g.run.body.x + v * (seconds + ahead - 0.7) + 0.25); q.word = word || undefined; if (seconds === 0.3) q.x = g.run.body.x + v * (0.3 + 0.45) + 0.25;
      hold(g, seconds); until(g, () => !g.run.body.flying || !!g.run.fallen || !!g.run.body.bed, 3); expect(g.run.fallen?.kind).toBe('woken');
    }
  });
});

describe('behind the garden wall', () => {
  it('somebody every half a minute, never one of the last eighteen, never close to a door, each answering once', () => {
    const seen: string[] = [], answers: string[] = [], at: number[] = [];
    const g = watch({ later: true }, 240, (h, events) => { for (const e of events) { if (e.type === 'sight') { seen.push(e.id); at.push(h.run.t); expect(h.run.visit).toBeUndefined(); } if (e.type === 'sightHic') answers.push(e.id); } for (const q of h.run.sights) if (h.run.body.x < h.run.street.at(q.x).door) expect(h.run.street.at(q.x).door - q.x).toBeGreaterThan(SIGHTS.beforeDoor - 2); });
    expect(seen.length).toBeGreaterThan(6); expect(new Set(seen).size).toBe(seen.length); expect(new Set(answers).size).toBe(answers.length); expect(at[0]).toBeLessThan(13);
    expect(answers.length).toBeGreaterThan(seen.length / 2); expect(g.progress.seen.slice(0, seen.length)).toEqual(seen);
  });
  it('there are 24', () => { expect(new Set(SIGHT_IDS).size).toBe(24); });
});

describe('hardly ever', () => {
  it('as often as it should', () => {
    const n: Partial<Record<string, number>> = {}; for (let i = 0; i < 20000; i++) { const id = fateOf(createRandom(i * 7919), 50, ['lace'], undefined) ?? 'nothing'; n[id] = (n[id] ?? 0) + 1; }
    for (const [id, chance] of Object.entries(RARE.chance)) expect(n[id]! / 20000).toBeCloseTo(chance, 1.6);
    expect(fateOf(() => 0.99, 50, [], undefined)).toBeUndefined(); expect(fateOf(() => 0.65, 50, [], undefined)).toBeUndefined(); expect(fateOf(() => 0.65, 50, ['lace'], undefined)).toBe('lampWalk'); expect(fateOf(() => 0, 2, [], undefined)).toBeUndefined();
  });
  const story = (rare: RareId, seed = 5, seconds = 110): { phases: string[]; g: Game } => { const phases: string[] = []; const g = watch({ rare, seed }, seconds, h => { const r = h.view().rare, k = r && (r.phase ?? 'on') + (r.landed ? ' landed' : ''); if (k !== phases.at(-1)) phases.push(k ?? '-'); }); return { phases: phases.filter(p => p !== '-'), g }; };
  it.each([['late', ['on']], ['gust', ['on', 'on landed']], ['friend', ['on']], ['hand', ['draw', 'wait', 'in', 'out']], ['horse', ['up', 'ride', 'down']]] as const)('%s, once, and he is still on his feet', (id, phases) => { const s = story(id); expect(s.phases).toEqual(phases); expect(s.g.run.fallen).toBeUndefined(); });
  it('through the drawn door he comes out behind the next real one', () => {
    let was = 0, to = 0; watch({ rare: 'hand' }, 60, (h, events) => { if (h.run.rare?.phase === 'in') was = h.run.body.x; if (h.run.rare?.phase === 'out' && !to) to = h.run.body.x; void events; });
    const s = createStreet(5, { later: true, rows: true, clear: RARE.space.hand, opens: 1 }); expect(to - (s.spot(was).door + 4.5)).toBeLessThan(0.1); expect(to).toBeGreaterThan(was + 10);
  });
  it('nothing stands where a street has to be clear', () => { for (let seed = 1; seed < 30; seed++) { const s = createStreet(seed, { later: true, clear: RARE.space.late }), all = [100, 200, 300].map(x => s.at(x)).filter(q => q.space); expect(all.length).toBe(1); for (const q of all) for (const t of q.things) expect(t.x + t.w < q.space!.from || t.x > q.space!.to || t.id === 'jogger').toBe(true); } });
});

it('what the hand feels', () => {
  const felt: string[] = [], feel = createFeel({ tick: () => felt.push('tick'), firm: () => felt.push('firm'), thump: () => felt.push('thump'), touch: () => felt.push('touch') }), view = { ...emptyStreet(100).view(), t: 1 };
  const after = (...events: GameEvent[]): string[] => { felt.length = 0; feel(events, view); view.t += 0.2; feel([], view); view.t += 1; return [...felt]; };
  const lid = (n: number): GameEvent[] => [{ type: 'bounce', id: 'bin', n, power: 0 }, { type: 'hic', how: 'let', power: 0 }];
  expect([1, 2, 3, 4, 5, 8].map(n => after(...lid(n))[0])).toEqual(['tick', 'tick', 'firm', 'tick', 'firm', 'firm']);
  expect(after({ type: 'big' })).toEqual(['firm']); expect(after({ type: 'hic', how: 'let', power: 1, big: true })).toEqual(['thump', 'tick']); expect(after({ type: 'hic', how: 'own', power: 0 })).toEqual(['thump']);
  expect(after({ type: 'stumble' })).toEqual(['tick', 'tick']); expect(after({ type: 'hatLost', left: 0 })).toEqual(['tick']); expect(after({ type: 'pavement', n: 3 })).toEqual([]);
  // The thumb: a finger going down is felt where the motor is fine enough, coming down hard on every phone, alighting on none. A lid, a hiccup or a fall in the same moment has the hand to itself.
  expect(after({ type: 'record' })).toEqual(['thump', 'tick']); view.t += 0.2; felt.length = 0; feel([], view); expect(felt).toEqual(['tick']); view.t += 1; // the record: thump, tick, tick
  expect(after({ type: 'holdStart' })).toEqual(['touch']); expect(after({ type: 'land', power: 0.8 })).toEqual(['tick']); expect(after({ type: 'land', power: 0.3 })).toEqual([]);
  expect(after({ type: 'land', power: 1 }, { type: 'holdStart' })).toEqual(['tick']); expect(after({ type: 'holdStart' }, { type: 'hic', how: 'own', power: 0 })).toEqual(['thump']);
  expect(LATER.goes).toBeLessThan(EVENING.from);
});
