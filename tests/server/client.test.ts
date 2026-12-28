// The phone's side (src/app/board.ts) against the real server, with one clock for both; and against no server at all.
import { describe, expect, it, vi } from 'vitest';
import { createBoard, createKeys, rankOn, type Board, type BoardOptions, type Outcome } from '../../src/app/board';
import { NAME_PARTS } from '../../src/app/board-wire';
import { CLUMSY, createBot, PRACTISED } from '../../src/core/bot';
import { nightBegins, type SharedGame } from '../../src/core/shared';
import { NIGHT, town, type Town } from './phone';

vi.spyOn(console, 'error').mockImplementation(() => {});
const shelf = (): Storage => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } } as Storage; };
interface Handset { board: Board; calls: string[]; store: Storage; off: { now: boolean; next: number }; done: Outcome[] }
function handset(t: Town, more: BoardOptions = {}): Handset {
  const calls: string[] = [], off = { now: false, next: 0 }, store = more.store ?? shelf(), done: Outcome[] = [];
  const board = createBoard({ address: 'http://board', now: () => t.clock.now, store, wait: (ms, then) => { if (![9000, 15_000, 30_000].includes(ms)) setTimeout(() => { t.wait(ms / 1000); then(); }, 0); }, fetch: async (url, init) => { calls.push(new URL(String(url)).pathname); if (off.now || off.next-- > 0) throw new TypeError('no network'); flying++; try { return await t.server.fetch(new Request(url as string, init)); } finally { flying--; } }, ...more });
  return { board, calls, store, off, done };
}
let flying = 0;
/** Long enough for what has been asked to be answered: the clock of these tests stands still in the meantime. */
const settle = async (): Promise<void> => { do await new Promise(r => setTimeout(r, 60)); while (flying); };
/** Walks until he falls, in the time that it takes. */
async function walk(t: Town, g: SharedGame, seed: number, { stop = 9000, at }: { stop?: number; at?: (step: number) => Promise<void> | void } = {}): Promise<void> {
  const bot = createBot(g, seed % 2 ? CLUMSY : PRACTISED, seed); await settle();
  while (!g.walk.ending) { if (g.walk.steps < stop) bot.play(); else if (g.walk.steps === stop && g.run.finger) g.release(); g.step(); g.drainEvents(); t.clock.now += 1000 / 120; const w = at?.(g.walk.steps); if (w) await w; }
}
const until = async (ready: () => boolean): Promise<void> => { for (let i = 0; i < 300 && !ready(); i++) await settle(); expect(ready()).toBe(true); };

describe('with a server', () => {
  it('a walk counts, a better one counts, a worse one costs one request', async () => {
    const t = town(), h = handset(t), g = h.board.play(o => h.done.push(o)); expect(h.calls).toEqual([]);
    for (let i = 1; i < 6; i++) { await walk(t, g, i, { stop: 1000 * i }); await until(() => h.done.length === i); g.restart(); }
    let best = 0; for (const o of h.done) { if (o.state === 'alone') { expect(o).toMatchObject({ why: 'notBetter' }); expect(o.metres).toBeLessThanOrEqual(best); } else { expect(o.state).toBe('shown'); expect(o.metres).toBeGreaterThan(best); best = o.metres; } }
    expect(h.board.best?.metres).toBe(best); expect(h.calls.filter(c => c === '/v1/end')).toHaveLength(h.done.filter(o => o.state === 'shown').length);
    t.wait(20); const l = await h.board.list('tonight'); expect(l).toMatchObject({ out: 1, night: NIGHT }); expect(l!.top[0]!.name).toEqual(await h.board.name()); expect(rankOn(l!, best)).toBe(1);
  });
  it('others lie on the street, and one can see how they fell', async () => {
    const t = town(), a = handset(t), b = handset(t), g = a.board.play(o => a.done.push(o)); await walk(t, g, 3, { stop: 3000 }); await until(() => a.done.length === 1); t.wait(20);
    const other = (await b.board.list('tonight'))!.top[0]!; expect(b.board.sleepers()).toEqual([other]); await a.board.list('tonight'); expect(a.board.sleepers()).toEqual([]); // not himself
    const { show } = (await b.board.watch('tonight', other))!; let n = 0; while (!show.ready) { show.work(300); n++; } expect(show.over).toBe(false); expect(n).toBeGreaterThan(0);
    let s = 0; while (!show.over) { show.step(); s++; } expect(s).toBeLessThanOrEqual(1200); expect(show.view().hik.fall).toBeTruthy(); expect(show.view().dist).toBeCloseTo(other.metres, 0);
  });
  it('a pause is told, and the walk still counts', async () => {
    const t = town(), h = handset(t), g = h.board.play(o => h.done.push(o)); await walk(t, g, 2, { stop: 3000, at: async step => { if (step === 1500) { h.board.paused(); await settle(); t.wait(40); } } });
    await until(() => h.done.length === 1); expect(h.done[0]!.state).toBe('shown'); expect(h.calls).toContain('/v1/mark');
  });
  it('a phone whose clock is a day wrong finds out which night it is', async () => { const t = town(), h = handset(t, { now: () => t.clock.now + 86_400_000 }); expect(h.board.night).toBe(NIGHT + 1); expect((await h.board.list('tonight'))!.night).toBe(NIGHT); expect(h.board.night).toBe(NIGHT); });
  it('the next go after noon is on the next street', async () => { const t = town(), h = handset(t), g = h.board.play(); await settle(); expect(g.walk.night).toBe(NIGHT); t.clock.now = nightBegins(NIGHT + 1) + 5; expect(g.walk.night).toBe(NIGHT); g.restart(); expect(g.walk.night).toBe(NIGHT + 1); expect(h.board.best).toBeUndefined(); });
  it('names: rolled as often as he likes, the same everywhere; and forgotten', async () => {
    const t = town(), h = handset(t), g = h.board.play(o => h.done.push(o)); await walk(t, g, 1, { stop: 2000 }); await until(() => h.done.length === 1);
    const names = new Set<string>(); for (let i = 0; i < 5; i++) { const n = await h.board.rename(); names.add(String(n)); expect(n.every((x, k) => x >= 0 && x < NAME_PARTS[k]!)).toBe(true); } expect(names.size).toBeGreaterThan(2);
    await settle(); await settle(); t.wait(20); expect((await h.board.list('tonight'))!.top[0]!.name).toEqual(await h.board.name());
    expect(await h.board.forget()).toBe(true); expect(h.board.best).toBeUndefined(); t.wait(70); expect((await h.board.list('tonight'))!.out).toBe(0);
  });
  it('the same key the next time', async () => { const t = town(), store = shelf(), one = await handset(t, { store }).board.name(); expect(await handset(t, { store }).board.name()).toEqual(one); expect(await handset(t).board.name()).not.toEqual(one); });
});
describe('without one', () => {
  it('no address: nothing is asked, and the street is there all the same', async () => {
    const f = vi.fn(), b = createBoard({ address: '', fetch: f as never, store: shelf() }), done: Outcome[] = [], g = b.play(o => done.push(o)); expect(b.there).toBe(false); while (!g.walk.ending) g.step();
    await until(() => done.length === 1); expect(done[0]).toMatchObject({ state: 'alone', why: 'offline' }); expect(await b.list('ever')).toBeUndefined(); expect(await b.around('week')).toBeUndefined(); expect(await b.forget()).toBe(false); expect(b.sleepers()).toEqual([]); expect((await b.name()).length).toBe(2); expect(f).not.toHaveBeenCalled();
  });
  it('the network goes away in the middle: the walk goes on, and comes to nothing', async () => {
    const t = town(), h = handset(t), g = h.board.play(o => h.done.push(o)); await walk(t, g, 1, { stop: 1500, at: s => { if (s === 500) h.off.now = true; } }); await until(() => h.done.length === 1); expect(h.done[0]).toMatchObject({ state: 'alone', why: 'offline' }); h.off.now = false; g.restart(); await walk(t, g, 3, { stop: 1500 }); await until(() => h.done.length === 2); expect(h.done[1]!.state).toBe('shown');
  });
  it('a request that fails once is asked again', async () => { const t = town(), h = handset(t), g = h.board.play(o => h.done.push(o)); await walk(t, g, 1, { stop: 1500 }); h.off.next = 2; await until(() => h.done.length === 1); expect(h.done[0]!.state).toBe('shown'); });
  it('a server that has had enough is left alone, and one that talks nonsense harms nobody', async () => {
    const t = town(); let n = 0; const tired = handset(t, { fetch: (async () => { n++; return Response.json({ error: 'closed', again: 3600 }, { status: 503 }); }) as never }); expect(await tired.board.list('ever')).toBeUndefined(); expect(tired.board.there).toBe(false); await tired.board.list('week'); expect(n).toBe(1); t.wait(3601); expect(tired.board.there).toBe(true);
    for (const answer of ['', 'null', '[]', '<html>', '{"top":1}', '{"error":7}']) { const h = handset(t, { fetch: (async () => new Response(answer)) as never }), g = h.board.play(o => h.done.push(o)); expect(await h.board.list('tonight')).toBeUndefined(); expect(await h.board.watch('ever', { id: 'x', name: [0, 0], metres: 1, by: 'bin', rank: 1 })).toBeUndefined(); while (!g.walk.ending) g.step(); await until(() => h.done.length === 1); expect(h.done[0]!.state).toBe('alone'); }
  });
  it('a phone that keeps nothing still has a key', async () => { const none = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); }, removeItem() {} } as unknown as Storage; expect((await createKeys(none, undefined).get()).privateKey.type).toBe('private'); expect((await handset(town(), { store: none }).board.name()).length).toBe(2); });
});
it('the pretended board says the same kind of things', async () => {
  const { createPretendBoard } = await import('../../src/app/board-pretend'), done: Outcome[] = [], b = createPretendBoard({ store: shelf() }, { slow: 0, people: 80 }), l = (await b.list('tonight'))!; expect(l.out).toBe(80); expect(l.top).toHaveLength(50); expect(b.sleepers()).toHaveLength(80);
  const g = b.play(o => done.push(o)); while (!g.walk.ending) g.step(); await until(() => done.length === 1); expect(done[0]!.state).toBe('shown'); expect((await b.around('tonight'))!.rank).toBeGreaterThan(1);
  const w = (await b.watch('tonight', l.top[3]!))!; while (!w.show.ready) w.show.work(); while (!w.show.over) w.show.step(); expect(await createPretendBoard({ store: shelf() }, { slow: 0, mood: 'away' }).list('ever')).toBeUndefined();
});
