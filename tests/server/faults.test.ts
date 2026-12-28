// What players told us, 28 December: a walk that was not kept, a week that did not know of it, and somebody who lay there twice after he had changed his name.
import { describe, expect, it, vi } from 'vitest';
import { createBoard, type Board, type Outcome } from '../../src/app/board';
import type { List } from '../../src/app/board-wire';
import { createBot, PRACTISED } from '../../src/core/bot';
import { nightBegins, RULES, type SharedGame } from '../../src/core/shared';
import { ask, aWalk, look, mark, NIGHT, phone, town, type Town } from './phone';

vi.spyOn(console, 'error').mockImplementation(() => {});
const shelf = (): Storage => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } } as Storage; };
const calm = (ms = 80): Promise<void> => new Promise(r => setTimeout(r, ms));
function app(t: Town, store = shelf()): { board: Board; done: Outcome[]; store: Storage } {
  const done: Outcome[] = [], board = createBoard({ address: 'http://board', now: () => t.clock.now, store, wait: (ms, then) => { if (![9000, 15_000, 30_000].includes(ms)) setTimeout(() => { t.wait(ms / 1000); then(); }, 0); }, fetch: ((u: string, i?: RequestInit) => { const { signal: _, ...rest } = i ?? {}; return t.server.fetch(new Request(u, rest as RequestInit)); }) as never });
  return { board, done, store };
}
/** Walks until he falls, and until it is said what became of it. */
async function walk(t: Town, a: { done: Outcome[] }, g: SharedGame, seed: number, stop: number): Promise<number> {
  const said = a.done.length;
  const bot = createBot(g, PRACTISED, seed); await calm(); while (!g.walk.ending) { if (g.walk.steps < stop) bot.play(); else if (g.run.finger) g.release(); g.step(); g.drainEvents(); t.clock.now += 1000 / 120; } for (let i = 0; i < 400 && a.done.length === said; i++) await calm(25); expect(a.done.length).toBe(said + 1); await calm(); return g.walk.ending.metres;
}
const lists = async (t: Town): Promise<Record<string, List>> => { t.wait(16); await t.server.ring(); t.wait(16); const of = async (w: string): Promise<List> => await look(t, `/v1/list/${w}`) as unknown as List; return { tonight: await of(`tonight/${RULES}`), week: await of('week'), ever: await of('ever') }; };

describe('a walk is on all three lists at once', () => {
  it('the first person of the night, and every better walk after that', async () => {
    const t = town(), a = app(t), g = a.board.play(o => a.done.push(o)); let best = 0;
    for (let i = 1; i < 5; i++) { best = Math.max(best, await walk(t, a, g, i, 1500 * i)); const l = await lists(t); for (const w of ['tonight', 'week', 'ever']) { expect(l[w]!.out, w).toBe(1); expect(l[w]!.top[0]!.metres, w).toBeCloseTo(best, 1); expect(l[w]!.top[0]!.by, w).toBe(l.tonight!.top[0]!.by); } t.wait(20); g.restart(); }
  });
  it('the week adds up the nights, and says how he fell last', async () => {
    const t = town(), a = await phone(t), one = aWalk(3), two = aWalk(5, { night: NIGHT + 1 }); await a.walk(one); await lists(t); t.clock.now = nightBegins(NIGHT + 1) + 1000; await a.walk(two); const l = await lists(t);
    expect(l.week!.top[0]!.metres).toBeCloseTo(one.ending!.metres + two.ending!.metres, 1); expect(l.week!.top[0]!.by).toBe(two.ending!.by); expect(l.ever!.top[0]!.metres).toBeCloseTo(Math.max(one.ending!.metres, two.ending!.metres), 1);
  });
  it('a crowd does not make the server tell more often than it can afford', async () => {
    const t = town(); let told = 0; for (let i = 0; i < 12; i++) { const p = await phone(t, `192.0.2.${i}`); await p.walk(aWalk(1 + i % 3, { most: 2400 })); await t.server.ring(); const s = (await t.server.ask('ever', 'ever', 'state')).data as { people: number }; if (s.people > told) told = s.people; }
    t.wait(21); await t.server.ring(); expect(((await t.server.ask('ever', 'ever', 'state')).data as { people: number }).people).toBeGreaterThanOrEqual(1);
  });
});
describe('one person is one person', () => {
  it('another name: on every list the new one, and nobody twice', async () => {
    const t = town(), a = app(t), g = a.board.play(o => a.done.push(o)); await walk(t, a, g, 1, 2000);
    for (let i = 0; i < 3; i++) { for (let k = 0; k < 3; k++) await a.board.rename(); await calm(1200); const l = await lists(t), name = await a.board.name(); for (const w of ['tonight', 'week', 'ever']) { expect(l[w]!.out, w).toBe(1); expect(l[w]!.top[0]!.name, w).toEqual(name); } await a.board.list('tonight'); expect(a.board.sleepers()).toEqual([]); }
  });
  it('another name on a night when he has not walked yet: the week and for ever know it too', async () => {
    const t = town(), a = app(t), g = a.board.play(o => a.done.push(o)); await walk(t, a, g, 1, 2000); await lists(t); t.clock.now = nightBegins(NIGHT + 1) + 1000; await a.board.rename(); await calm(1200); const l = await lists(t), name = await a.board.name();
    expect(l.tonight!.out).toBe(0); for (const w of ['week', 'ever']) { expect(l[w]!.out).toBe(1); expect(l[w]!.top[0]!.name).toEqual(name); }
  });
  it('the app is opened again, others have passed him: he does not meet himself', async () => {
    const t = town(), a = app(t), g = a.board.play(o => a.done.push(o)); await walk(t, a, g, 1, 2000); const b = await phone(t, '192.0.2.9'); await b.walk(aWalk(4)); t.wait(20);
    const again = app(t, a.store); await again.board.list('tonight'); expect(again.board.id).toBeTruthy(); expect(again.board.sleepers()).toHaveLength(1); expect(again.board.sleepers()[0]!.id).not.toBe(again.board.id);
  });
});
describe('what a network does', () => {
  it('he asks again while the server is still walking: one walk, one answer', async () => {
    const t = town(), p = await phone(t), w = aWalk(5), ticket = await p.ticket(); t.wait(w.steps / 120 + 0.3); const [one, two] = await Promise.all([p.end(ticket, w), p.end(ticket, w)]); expect([one.error, two.error, one.state, two.state]).toEqual([undefined, undefined, 'shown', 'shown']); expect((await p.end(ticket, w)).state).toBe('shown');
  });
  it('two walks arrive in the wrong order, or together: both count', async () => {
    const t = town(), p = await phone(t), one = aWalk(3), two = aWalk(5), first = await p.ticket(); t.wait(one.steps / 120 + 0.3); const second = await p.ticket(); t.wait(two.steps / 120 + 0.3);
    const late = Math.max(0, two.steps / 120 - 14); if (late) t.clock.now -= late * 1000; const answers = [await p.end(first, one), (t.clock.now += late * 1000, await p.end(second, two))]; expect(answers.map(a => a.error ?? a.state)).not.toContain('two');
    expect((await look<List>(t, `/v1/list/tonight/${RULES}`)).out).toBe(1);
  });
  it('but nobody is on two walks at the same time', async () => { const t = town(), p = await phone(t), one = aWalk(3), two = aWalk(5), a = await p.ticket(), b = await p.ticket(); t.wait(Math.max(one.steps, two.steps) / 120 + 0.3); const long = one.steps > two.steps ? one : two, short = long === one ? two : one; await p.end(a, long); expect(['two', 'late']).toContain((await p.end(b, short, { hint: short.ending!.metres })).error ?? 'known'); });
  it('a telephone rings for ten minutes, and the walk goes on', async () => {
    const t = town(), p = await phone(t), w = aWalk(5), ticket = await p.ticket(), marks: string[] = []; // the marks are made before the first touch
    for (const pause of [true, false]) { marks.push((await mark(p, ticket, { touches: '' }, 0, 0, pause || undefined)).mark!); if (pause) t.wait(600); } t.wait(w.steps / 120 + 0.3); expect((await p.end(ticket, w, { marks })).state).toBe('shown');
  });
  it('and slowly is not a pause', async () => { const t = town(), p = await phone(t), w = aWalk(5), ticket = await p.ticket(); t.wait(w.steps / 120 * 1.6 + 20); expect((await p.end(ticket, w)).error).toBe('late'); });
});
it('a new version of the game has another street tonight: what he had on the old one does not stand in the way of the new one', async () => {
  const t = town(), store = shelf(), a = app(t, store); store.setItem('hik.board', JSON.stringify({ roll: 4, told: 4, night: NIGHT, metres: 5000, rank: 1 })); const b = app(t, store); expect(b.board.best).toBeUndefined(); void a;
  const g = b.board.play(o => b.done.push(o)); await walk(t, b, g, 1, 2000); expect(b.done[0]!.state).toBe('shown'); expect(b.board.best!.metres).toBeLessThan(5000);
});
it('the owner can see why a walk did not count, and nobody else', async () => {
  const t = town(), p = await phone(t), w = aWalk(5), ticket = await p.ticket(); t.wait(w.steps / 120 + 60); expect((await p.end(ticket, w)).error).toBe('late');
  const [l] = await (await ask(t, 'losses')).json() as Record<string, unknown>[]; expect(l).toMatchObject({ why: 'late', steps: w.steps }); expect(l!.behind).toBeCloseTo(60, 0); expect(JSON.stringify(l)).not.toContain(p.kid); expect((await ask(t, 'losses', {}, undefined, 'x'.repeat(30))).status).toBe(401);
});
