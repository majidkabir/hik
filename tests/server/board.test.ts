// The server, end to end, as phones that mean well see it.
import { describe, expect, it } from 'vitest';
import type { Around, Watched } from '../../src/app/board-wire';
import { MARKS, nameOf, NAME_PARTS, TIME } from '../../src/app/board-wire';
import { nightBegins, rerun, RULES, type Walk } from '../../src/core/shared';
import { read, toBytes } from '../../src/core/tape';
import { untimely } from '../../server/clock';
import { createOrder, type Standing } from '../../server/order';
import { openSql } from '../../server/node';
import { createPages } from '../../server/pages';
import { createRandom } from '../../src/core/random';
import { ask, aWalk, look, mark, NIGHT, phone, town } from './phone';

const far = (seed: number): number => Math.floor(aWalk(seed).ending!.metres * 100) / 100;

describe('a walk', () => {
  it('is walked again, and he lies where he fell', async () => {
    const t = town(), a = await phone(t), b = await phone(t), one = aWalk(1), two = aWalk(2);
    expect(await a.walk(one)).toMatchObject({ status: 200, state: 'shown', metres: one.ending!.metres, by: one.ending!.by, rank: 1, out: 1 });
    await b.walk(two); t.wait(20);
    const l = await look(t, `/v1/list/tonight/${RULES}`), order = [far(1), far(2)].sort((x, y) => y - x);
    expect(l).toMatchObject({ status: 200, list: 'tonight', night: NIGHT, out: 2, ends: nightBegins(NIGHT + 1) }); expect(l.top!.map(s => s.metres)).toEqual(order); expect(l.least![0]).toBe(2);
    expect(l.top![0]!.name.every((n, i) => n >= 0 && n < NAME_PARTS[i]!)).toBe(true);
    expect(Object.keys(l.top![0]!).sort()).toEqual(['by', 'id', 'metres', 'name', 'rank']); // and nothing else of anybody
  });
  it('that is no better costs no replay, and the best stays', async () => {
    const t = town(), a = await phone(t), [good, bad] = [aWalk(1), aWalk(2)].sort((x, y) => y.ending!.metres - x.ending!.metres) as [Walk, Walk];
    await a.walk(good); expect(await a.walk(bad)).toMatchObject({ state: 'known', metres: good.ending!.metres });
  });
  it('the answer got lost: asked again, it is the same answer', async () => {
    const t = town(), a = await phone(t), w = aWalk(1), ticket = await a.ticket(); t.wait(w.steps / 120 + 1);
    const first = await a.end(ticket, w), again = await a.end(ticket, w); expect(again).toMatchObject({ state: 'shown', metres: first.metres, out: 1 });
  });
  it('the ticket that comes with an answer is good for the next walk', async () => {
    const t = town(), a = await phone(t), { ticket } = await a.walk(aWalk(2)), w = aWalk(1); t.wait(2 + w.steps / 120);
    expect((await a.end(ticket!.ticket, w)).status).toBe(200);
  });
  it('with pauses, up to a minute in all', async () => {
    const t = town(), a = await phone(t), w = aWalk(3, { least: 3000 }), at = 1500, bytes = toBytes(w.touches)!, cut = (() => { for (let n = 1; n <= bytes.length; n++) { const l = read(bytes.slice(0, n)); if (l && l.at(-1)!.step >= at) return n; } return bytes.length; })(), steps = read(bytes.slice(0, cut))!.at(-1)!.step;
    for (const [pause, status] of [[50, 200], [90, 422]] as const) {
      const ticket = await a.ticket(); t.wait(steps / 120); const m = await mark(a, ticket, w, steps, cut, true); expect(m.status).toBe(200);
      t.wait(pause); t.wait((w.steps - steps) / 120); expect((await a.end(ticket, w, { marks: [m.mark], hint: w.ending!.metres })).status).toBe(status); t.wait(100);
    }
  });
});

it('the week adds up the best of each night, and ever keeps the furthest', async () => {
  const t = town(), a = await phone(t), first = aWalk(1), second = aWalk(4, { night: NIGHT + 1 });
  await a.walk(first); t.wait(330); await t.server.ring();
  t.clock.now = nightBegins(NIGHT + 1) + 1000; await a.walk(second); t.wait(330); await t.server.ring(); t.wait(20);
  const sum = first.ending!.metres + second.ending!.metres, most = Math.max(first.ending!.metres, second.ending!.metres);
  expect((await look(t, '/v1/list/week')).top![0]!.metres).toBeCloseTo(sum, 1); expect((await look(t, '/v1/list/ever')).top![0]!.metres).toBeCloseTo(most, 1);
  expect(await a.post<Around>('around', { list: 'week', rules: RULES })).toMatchObject({ rank: 1, out: 1 });
  t.clock.now = nightBegins(NIGHT + 5) + 1000; t.wait(700); expect((await look(t, '/v1/list/week')).out).toBe(0); expect((await look(t, '/v1/list/ever')).out).toBe(1); // it was a Wednesday
});
it('anybody can watch how somebody fell', async () => {
  const t = town(), a = await phone(t), w = aWalk(1); await a.walk(w); t.wait(20);
  const { id } = (await look(t, `/v1/list/tonight/${RULES}`)).top![0]!, seen = await look<Watched>(t, `/v1/walk/${NIGHT}.${RULES}/${id}`);
  expect(rerun(seen.night!, seen.rules!, seen.touches!, seen.steps!)).toMatchObject({ ok: true, metres: w.ending!.metres });
});
it('one is forgotten, and the others stay, also after everything was put away', async () => {
  const t = town(), a = await phone(t), b = await phone(t); await a.walk(aWalk(1)); await b.walk(aWalk(2)); t.wait(330); await t.server.ring(); await a.post('forget', { ticket: await a.ticket() });
  t.server.forget('night', `${NIGHT}.${RULES}`); t.server.forget('ever', 'ever'); t.wait(400); for (const path of [`tonight/${RULES}`, 'week', 'ever']) expect((await look(t, `/v1/list/${path}`)).top!.map(s => s.metres), path).toEqual([far(2)]);
});
it('another name, and forgotten', async () => {
  const t = town(), a = await phone(t); await a.walk(aWalk(1)); t.wait(330); await t.server.ring();
  expect((await a.post('name', { ticket: await a.ticket(), roll: 7 })).status).toBe(200); t.wait(20);
  for (const path of [`tonight/${RULES}`, 'ever']) expect((await look(t, `/v1/list/${path}`)).top![0]!.name).toEqual(nameOf(a.kid, 7));
  expect((await a.post('forget', { ticket: await a.ticket() })).status).toBe(200); t.wait(400); await t.server.ring(); t.wait(400);
  for (const path of [`tonight/${RULES}`, 'week', 'ever']) expect((await look(t, `/v1/list/${path}`)).out, path).toBe(0);
});
it('what an object has written down is there when it comes back, and the news is told', async () => {
  const t = town(), a = await phone(t), w = aWalk(1); await a.walk(w); t.server.forget('night', `${NIGHT}.${RULES}`); t.wait(20);
  expect((await look(t, `/v1/list/tonight/${RULES}`)).out).toBe(1); t.wait(330); await t.server.ring(); t.server.forget('ever', 'ever'); t.wait(20); expect((await look(t, '/v1/list/ever')).out).toBe(1);
  t.wait(20 * 86_400); await t.server.ring(); expect((await t.server.ask('night', `${NIGHT}.${RULES}`, 'state')).data).toMatchObject({ people: 0 }); // nights are thrown away
});

describe('when it is too much', () => {
  it('too many replays at once: come again, and the walk still counts', async () => {
    const t = town({ replays: 1 }, { replay: () => new Promise(() => {}) });
    const phones = await Promise.all(Array.from({ length: 7 }, () => phone(t))), w = aWalk(1), tickets = await Promise.all(phones.map(p => p.ticket())); t.wait(w.steps / 120 + 1);
    for (const [i, p] of phones.slice(0, 6).entries()) void p.end(tickets[i]!, w); await new Promise(r => setTimeout(r, 300));
    const no = await phones[6]!.end(tickets[6]!, w); expect(no).toMatchObject({ status: 503, error: 'busy' }); expect(no.again).toBeGreaterThan(0); expect(no.seen).toBeTruthy();
    const u = town(); u.clock.now = t.clock.now + 600_000; const p = phones[6]!, json = JSON.stringify({ key: p.key, ticket: tickets[6], steps: w.steps, touches: w.touches, marks: [], hint: w.ending!.metres, roll: 0, seen: no.seen });
    const r = await u.server.fetch(new Request('http://board/v1/end', { method: 'POST', body: `${await p.sign('/v1/end', json)}.${json}` })); expect(r.status).toBe(200); // ten minutes later
  });
  it('near the end of the day\'s allowance it says so and asks nobody any more, until midnight', async () => {
    const t = town({ requests: 60 }), a = await phone(t); await a.walk(aWalk(1)); for (let i = 0; i < 60; i++) await t.server.fetch(new Request('http://board/v1/list/ever'), `198.51.100.${i}`);
    t.wait(330); await t.server.ring(); t.wait(400); await look(t, '/v1/list/week');
    const no = await a.post('ticket', { night: NIGHT, rules: RULES }); expect(no).toMatchObject({ status: 503, error: 'closed' }); expect(no.again).toBeGreaterThan(0);
    expect((await look(t, '/v1/list/ever')).status).toBe(200); // the old list is better than none
    t.clock.now += 86_400_000; await look(t, '/v1/list/ever'); await expect(a.ticket()).resolves.toBeTruthy();
  });
  it('a place that cannot do so many steps in one go is asked for fewer', async () => {
    const t = town(); let calls = 0; const real = town(); t.server = (await import('../../server/node')).createLocal({ secret: 'x'.repeat(40), now: () => t.clock.now, replay: async job => { calls++; if ((job as { go: number }).go > 1000) throw new Error('exceeded its processor time'); return (await real.server.ask('replay', '0', 'go', job)).data; } });
    const a = await phone(t), w = aWalk(1); expect(await a.walk(w)).toMatchObject({ state: 'shown', metres: w.ending!.metres }); expect(calls).toBeGreaterThan(w.steps / 1000);
  });
});
it('the owner can see what is held, let it go, and take somebody off', async () => {
  const t = town(), a = await phone(t), b = await phone(t), w = aWalk(5, { least: 4000 }); await a.walk(w); expect((await b.walk(w)).state).toBe('held');
  const held = await (await ask(t, 'held')).json() as { id: string; reasons: string[] }[]; expect(held).toHaveLength(1); expect(held[0]!.reasons).toEqual(['copied']);
  await ask(t, 'let', { id: held[0]!.id }); t.wait(20); expect((await look(t, `/v1/list/tonight/${RULES}`)).out).toBe(2);
  await ask(t, 'drop', { id: held[0]!.id }); t.wait(20); expect((await look(t, `/v1/list/tonight/${RULES}`)).out).toBe(1);
  expect((await ask(t, 'held', {}, undefined, 'somebody else, who guesses')).status).toBe(401);
  expect(await (await ask(t, 'measure', { touches: w.touches, steps: w.steps })).json()).toMatchObject({ result: { ok: true } });
});

it('the clock: real time, with patience for phones and networks and none for anything else', () => {
  const s = 120, end = (steps: number, seconds: number): Parameters<typeof untimely>[2] => ({ steps, at: seconds * 1000 });
  for (const [steps, seconds, is] of [[60 * s, 60, undefined], [60 * s, 53, undefined], [60 * s, 51, 'early'], [60 * s, 74, undefined], [60 * s, 80, 'late'], [s, 1e6, 'late'], [(TIME.between + 1) * s, TIME.between + 1, 'marks']] as const) expect(untimely(0, [], end(steps, seconds)), `${steps} in ${seconds}`).toBe(is);
  expect(untimely(0, [{ steps: 30 * s, at: 30_000, pause: true }], end(60 * s, 118))).toBeUndefined(); expect(untimely(0, [{ steps: 30 * s, at: 70_000, pause: true }], end(60 * s, 70))).toBe('early'); // stood still, and then ran
  const rings = (n: number, long: number): Parameters<typeof untimely>[1] => Array.from({ length: n * 2 }, (_, i) => ({ steps: (Math.floor(i / 2) + 1) * s, at: ((Math.floor(i / 2) + 1) + Math.ceil(i / 2) * long) * 1000, ...(i % 2 === 0 && { pause: true }) }));
  expect(untimely(0, rings(1, 600), end(60 * s, 660))).toBeUndefined(); expect(untimely(0, rings(5, 100), end(60 * s, 560))).toBeUndefined(); expect(untimely(0, rings(9, 100), end(60 * s, 960))).toBe('late'); // the telephone rings, five times; whoever stops nine times is thinking
  expect(untimely(0, rings(1, 4000), end(60 * s, 4060))).toBe('late'); expect(untimely(0, rings(1, 600), end(60 * s, 700))).toBe('late'); // and what is no pause is not forgiven
  expect(untimely(0, [{ steps: 30 * s, at: 30_000 }, { steps: 20 * s, at: 31_000 }], end(60 * s, 60))).toBe('marks'); expect(MARKS * TIME.mark).toBeGreaterThan(3600);
});
it('everybody in a few big rows, also after some have gone', () => {
  const sql = openSql(), all = new Map(Array.from({ length: 95 }, (_, i) => [`k${i}`, { kid: `k${i}`, n: i }])), a = createPages(sql, k => all.get(k), 10); a.save(all.keys());
  for (const k of ['k3', 'k4', 'k94']) { all.delete(k); a.save([k]); } all.set('new', { kid: 'new', n: -1 }); a.save(['new']); all.get('k50')!.n = 1000; sql.rows(); a.save(['k50']); expect(sql.rows().written).toBe(1);
  const by = (l: { kid: string }[]): unknown => l.sort((p, q) => (p.kid < q.kid ? -1 : 1)); expect(by(createPages<{ kid: string }>(sql, () => undefined, 10).load())).toEqual(by([...all.values()])); expect(sql.rows().read).toBeLessThanOrEqual(10);
});
it('people in order, however they come and go', () => {
  const r = createRandom(4), all = new Map<string, Standing>(), o = createOrder();
  for (let i = 0; i < 3000; i++) { const kid = `k${Math.floor(r() * 400)}`; if (r() < 0.2) { all.delete(kid); o.drop(kid); } else { const p = { kid, id: kid, roll: 0, metres: Math.floor(r() * 300), by: 'bin', at: i }; all.set(kid, p); o.put(p); } }
  const want = [...all.values()].sort((a, b) => b.metres - a.metres || a.at - b.at), l = o.list('tonight', 1, 1, 0); expect(o.first(1e9)).toEqual(want); expect(l.top.map(s => s.id)).toEqual(want.slice(0, 50).map(p => p.kid));
  for (const [i, p] of want.entries()) expect(o.rank(p.kid)).toBe(i + 1); expect(l.along.at(-1)!.rank).toBe(want.length); expect(l.least[10]).toBe(want.filter(p => p.metres >= 100).length);
});
