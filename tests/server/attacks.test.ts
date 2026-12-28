// Everything that we could think of to get further than one's own thumb. Each of these must be refused, or at least never be seen by anybody.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { TIME } from '../../src/app/board-wire';
import { createBot, PERFECT } from '../../src/core/bot';
import { createRandom } from '../../src/core/random';
import { createShared, LONGEST, rerun, RULES, type Walk } from '../../src/core/shared';
import { put, read, START, toBytes, toText, type Touch } from '../../src/core/tape';
import { createSealer } from '../../server/crypto';
import { ask, aWalk, look, mark, NIGHT, phone, SECRET, town, type Phone, type Town } from './phone';

vi.spyOn(console, 'error').mockImplementation(() => {});
let t: Town, me: Phone, w: Walk; // w: an honest walk with something to steal
beforeAll(() => { w = aWalk(5, { least: 4000 }); }, 240_000);
const fresh = async (): Promise<void> => { t = town(); me = await phone(t); };
const shown = async (): Promise<number> => { t.wait(20); return (await look(t, `/v1/list/tonight/${RULES}`)).out!; };
/** Nobody lies there, and he got this answer. */
async function no(answer: { status: number; error?: string }, error: string, others = 0): Promise<void> { expect(answer.error).toBe(error); expect(answer.status).toBeGreaterThanOrEqual(400); expect(await shown()).toBe(others); }
const tape = (list: readonly Touch[]): string => { const bytes: number[] = [], at = { ...START }; for (const q of list) put(bytes, at, q); return toText(bytes); };
const touchesOf = (x: Pick<Walk, 'touches'>): Touch[] => read(toBytes(x.touches)!)!;

describe('the metres', () => {
  it('1 forged: what the phone says it got is never what is shown', async () => { await fresh(); const a = await me.walk(w, { hint: 99_999 }); expect(a.metres).toBe(w.ending!.metres); });
  it('2 forged again and again: the phone is out for the night', async () => { await fresh(); for (let i = 0; i < 3; i++) { await me.walk(w, { hint: 99_999 - i }); t.wait(5); } await no(await me.walk(w, { hint: 99_999 }), 'out'); });
  it('3 sent along as if somebody had asked', async () => { await fresh(); await no(await me.walk(w, { metres: 99_999 }), 'form'); });
  it('4 said to be fewer, so that nobody looks at the thumb: it is looked at all the same', async () => {
    await fresh(); for (let i = 0; i < 11; i++) await (await phone(t, `198.51.100.${i}`)).walk(aWalk(20 + i)); // the first ten are taken
    const g = createShared(NIGHT), bot = createBot(g, PERFECT, 1); while (g.walk.steps < 14_000) { bot.play(); g.step(); g.drainEvents(); } if (g.run.finger) g.release(); while (!g.walk.ending) g.step();
    expect((await me.walk(g.walk, { hint: 1 })).state).toBe('held'); expect(await shown()).toBe(11);
  });
});
describe('the touches', () => {
  it('5 changed: one touch is left out', async () => { await fresh(); const list = touchesOf(w); await no(await me.walk({ ...w, touches: tape(list.slice(0, 6).concat(list.slice(8))) }), 'wrong'); });
  it('6 of a walk that is still going on', async () => { await fresh(); await no(await me.walk({ ...w, steps: w.steps - 60, touches: tape(touchesOf(w).filter(q => q.step < w.steps - 60)) }), 'wrong'); });
  it('7 of a walk that was over long ago', async () => { await fresh(); await no(await me.walk({ ...w, steps: w.steps + 600 }), 'wrong'); });
  it('8 after the end', async () => { await fresh(); await no(await me.walk({ ...w, touches: tape([...touchesOf(w), { step: w.steps + 5, down: true }, { step: w.steps + 9, down: false }]) }), 'form'); });
  it('9 a million of them', async () => { await fresh(); await no(await me.walk({ ...w, touches: 'B'.repeat(1_000_000) }), 'size'); await no(await me.walk({ ...w, touches: 'B'.repeat(20_000) }), 'form'); });
  it('10 as many as fit: it costs little, and he falls where he falls', async () => {
    await fresh(); const list: Touch[] = []; for (let i = 0; i < 11_000; i++) list.push({ step: Math.floor(i / 4), down: i % 2 === 0 });
    const ticket = await me.ticket(); t.wait(23); const from = performance.now(); await no(await me.end(ticket, { steps: 2750, touches: tape(list), ending: undefined }), 'wrong'); expect(performance.now() - from).toBeLessThan(5000);
  });
  it('11 in encodings that are none', async () => { await fresh(); for (const touches of ['A', 'AAAA\u0000', '====', 'AAAB=', '§§§§', 'gICAgICA', 'AAAA', 'gAA', '%41', ' ']) await no(await me.walk({ ...w, touches }), 'form'); });
  it('12 of another night, or none at all', async () => { await fresh(); await no(await me.walk(aWalk(6, { night: NIGHT + 1, least: 3000 })), 'wrong'); await no(await me.walk({ ...w, touches: '' }), 'wrong'); });
});
describe('somebody else\'s walk', () => {
  it('13 played again as it was', async () => { await fresh(); await (await phone(t)).walk(w); expect((await me.walk(w)).state).toBe('held'); expect(await shown()).toBe(1); });
  it('14 with a thumb that trembles a little, and still falls no sooner', async () => {
    await fresh(); await (await phone(t)).walk(w); const r = createRandom(8), his = touchesOf(w);
    for (let i = 0; ; i++) { // until the trembling does no harm: as somebody would who cheats at home
      const mine = his.map(q => ({ ...q, step: q.step + (r() < 0.5 ? Math.round(2 * r() - 1) : 0) })).sort((a, b) => a.step - b.step), g = createShared(NIGHT);
      for (let k = 0; !g.walk.ending && g.walk.steps < 40_000; g.step()) { while (k < mine.length && mine[k]!.step === g.walk.steps) { if (mine[k]!.down) g.press(); else g.release(); k++; } }
      if (g.walk.touches === w.touches || (g.walk.steps < w.steps * 0.9 && i < 200)) continue;
      const a = await me.walk(g.walk); expect(a.state === 'held' || a.state === 'known').toBe(true); break;
    }
    expect(await shown()).toBe(1);
  });
  it('15 with his ticket', async () => { await fresh(); const his = await (await phone(t)).ticket(); t.wait(w.steps / 120); await no(await me.end(his, w), 'ticket'); });
  it('16 with his key, but not his signature', async () => { await fresh(); const he = await phone(t), ticket = await he.ticket(), json = JSON.stringify({ key: he.key, ticket, steps: w.steps, touches: w.touches, marks: [], hint: 1, roll: 0 }); t.wait(w.steps / 120); await no(await me.raw('end', `${await me.sign('/v1/end', json)}.${json}`), 'sign'); });
  it('17 being forgotten by somebody else', async () => { await fresh(); const he = await phone(t); await he.walk(w); await no(await me.post('forget', { ticket: await he.ticket() }), 'ticket', 1); const json = JSON.stringify({ key: he.key, ticket: await he.ticket() }); await no(await me.raw('forget', `${await me.sign('/v1/forget', json)}.${json}`), 'sign', 1); });
});
describe('the ticket', () => {
  it('18 used twice', async () => { await fresh(); const ticket = await me.ticket(), a = aWalk(1), other = { ...aWalk(2) }; t.wait(a.steps / 120); await me.end(ticket, a); await no(await me.end(ticket, { ...other, steps: a.steps + 1 }, { hint: 999 }), 'twice', 1); });
  it('19 used twice in the same moment', async () => { await fresh(); const ticket = await me.ticket(); t.wait(w.steps / 120); const both = await Promise.all([me.end(ticket, w), me.end(ticket, w)]); const errors = both.flatMap(x => x.error ?? []); /* Either the second is refused, or the first was already done and it hears the same answer again, as after a lost one. Never more than one walk. */ if (errors.length) { expect(errors).toHaveLength(1); expect(['two', 'twice']).toContain(errors[0]); } else { const [one, two] = both.map(x => ({ ...x, ticket: undefined })); /* each has its own ticket for the next walk */ expect(two).toEqual(one); } expect(await shown()).toBe(1); });
  it('20 two walks at once', async () => { await fresh(); const [one, two] = [await me.ticket(), await me.ticket()]; t.wait(w.steps / 120); await me.end(one, w); await no(await me.end(two, w, { hint: 9999 }), 'two', 1); });
  it('21 changed, in any letter', async () => { await fresh(); const ticket = await me.ticket(); t.wait(w.steps / 120); for (const i of [0, 5, 30, ticket.indexOf('.') + 1, ticket.length - 2]) await no(await me.end(`${ticket.slice(0, i)}${ticket[i] === 'A' ? 'B' : 'A'}${ticket.slice(i + 1)}`, w), 'ticket'); });
  it('22 sealed by somebody else', async () => { await fresh(); t.wait(w.steps / 120); await no(await me.end(await createSealer(`${SECRET}!`).seal('ticket', [me.kid, NIGHT, RULES, t.clock.now - w.steps * 1000 / 120, 'x']), w), 'ticket'); });
  it('23 another kind of slip instead of one', async () => { await fresh(); const ticket = await me.ticket(), m = await mark(me, ticket, { touches: '' }, 0, 0); t.wait(w.steps / 120); await no(await me.end(m.mark!, w), 'ticket'); await no(await me.end(ticket, w, { marks: [ticket] }), 'marks'); await no(await me.end(ticket, w, { seen: m.mark }), 'ticket'); });
  it('24 for last night, or tomorrow', async () => { await fresh(); for (const night of [NIGHT - 1, NIGHT + 1, 0, 1e6]) await no(await me.post('ticket', { night, rules: RULES }), 'night'); });
  it('25 of last night, tonight', async () => { await fresh(); const ticket = await me.ticket(); t.clock.now += 86_400_000; await no(await me.end(ticket, w), 'late'); });
  it('26 for rules that there are not', async () => { await fresh(); for (const rules of [RULES + 1, 999_999]) await no(await me.post('ticket', { night: NIGHT, rules }), 'rules'); for (const rules of [0, -1, 1.5, '1', 'constructor', null]) await no(await me.post('ticket', { night: NIGHT, rules }), 'form'); });
});
describe('real time', () => {
  it('27 made in a second', async () => { await fresh(); const ticket = await me.ticket(); t.wait(1); await no(await me.end(ticket, w), 'early'); });
  it('28 a little too fast', async () => { await fresh(); const ticket = await me.ticket(); t.wait(w.steps / 120 - TIME.early - 0.1); await no(await me.end(ticket, w), 'early'); });
  it('29 in slow motion', async () => { await fresh(); const ticket = await me.ticket(); t.wait(w.steps / 120 * 2); await no(await me.end(ticket, w), 'late'); });
  it('30 step by step, with pauses for thinking', async () => { await fresh(); const ticket = await me.ticket(), marks: string[] = []; for (let i = 0; i < 10; i++) { marks.push((await mark(me, ticket, { touches: '' }, 0, 0, true)).mark!); t.wait(12); } t.wait(w.steps / 120); await no(await me.end(ticket, w, { marks }), 'late'); });
  it('31 a mark for a step that he cannot have reached', async () => { await fresh(); const ticket = await me.ticket(); t.wait(1); await no(await mark(me, ticket, w, 3000, 0), 'early'); });
  it('32 a mark, and then other touches before it', async () => {
    await fresh(); const ticket = await me.ticket(), bytes = toBytes(w.touches)!; t.wait(10); const m = await mark(me, ticket, { touches: toText([5, 5, 5]) }, 1200, 3); t.wait(w.steps / 120 - 10); await no(await me.end(ticket, w, { marks: [m.mark] }), 'marks');
    const other = await me.ticket(); t.wait(10); const none = await mark(me, other, { touches: '' }, 1200, 0); t.wait(w.steps / 120 - 10); expect(read(bytes)![0]!.step).toBeLessThan(1200); await no(await me.end(other, w, { marks: [none.mark] }), 'marks');
  });
  it('33 a mark of another walk', async () => { await fresh(); const one = await me.ticket(), m = await mark(me, one, { touches: '' }, 0, 0), two = await me.ticket(); t.wait(w.steps / 120); await no(await me.end(two, w, { marks: [m.mark] }), 'marks'); });
  it('34 a long walk without a single mark', async () => { await fresh(); const ticket = await me.ticket(); t.wait(400); await no(await me.end(ticket, { steps: 48_000, touches: w.touches, ending: undefined }), 'marks'); });
  it('35 the proof that an end was in time, for another walk', async () => {
    await fresh(); const ticket = await me.ticket(), sealer = createSealer(SECRET), nonce = (await sealer.open('ticket', ticket))![4]!; t.wait(3000);
    const { hash } = await import('../../server/crypto'), at = t.clock.now - 3000_000 + w.steps * 1000 / 120, seen = await sealer.seal('seen', [nonce, w.steps, await hash(aWalk(1).touches), at]); await no(await me.end(ticket, w, { seen }), 'ticket');
  });
});
describe('what is no question at all', () => {
  const evil = ['\'; DROP TABLE people; --', '" OR 1=1 --', '1); DELETE FROM people; --', '%27%20OR%201=1', '<script>alert(1)</script>', '../../etc/passwd', '\u0000', '\u202e', '__proto__', 'constructor', '𝒽𝒾𝓀', '{{7*7}}', '$(id)'];
  const forms: Record<string, () => Promise<Record<string, unknown>>> = {
    ticket: async () => ({ night: NIGHT, rules: RULES }), mark: async () => ({ ticket: await me.ticket(), steps: 0, bytes: 0, tape: 'A'.repeat(22) }), end: async () => ({ ticket: await me.ticket(), steps: w.steps, touches: w.touches, marks: [], hint: 1, roll: 0, seen: 'x'.repeat(30) }),
    around: async () => ({ list: 'week', rules: RULES }), name: async () => ({ ticket: await me.ticket(), roll: 1 }), forget: async () => ({ ticket: await me.ticket() }),
  };
  it('36 SQL and worse in every field', async () => {
    await fresh(); await me.walk(w); let n = 0;
    for (const [what, form] of Object.entries(forms)) for (const field of ['key', ...Object.keys(await form())]) for (const e of evil) { const a = await me.post(what, { ...await form(), [field]: e }); expect(a.status, `${what}.${field} ${e}`).toBeGreaterThanOrEqual(400); expect(['form', 'ticket', 'sign', 'often']).toContain(a.error); if (++n % 15 === 0) t.wait(61); }
    expect(await shown()).toBe(1); expect((await (await ask(t, 'state')).json() as { people: number }).people).toBe(1);
  });
  it('37 numbers that are none, and huge ones', async () => {
    await fresh(); const ticket = await me.ticket(); t.wait(w.steps / 120); const rest = `"key":"${me.key}","ticket":"${ticket}","touches":"${w.touches}","marks":[],"roll":0`;
    for (const [steps, hint] of [['NaN', '1'], ['1e999', '1'], ['-1', '1'], ['0', '1'], ['1.5', '1'], ['9007199254740993', '1'], [`${LONGEST + 1}`, '1'], ['"4000"', '1'], ['[4000]', '1'], [`${w.steps}`, '1e999'], [`${w.steps}`, '-5'], [`${w.steps}`, 'null'], [`${w.steps}`, 'NaN']]) { const json = `{${rest},"steps":${steps},"hint":${hint}}`; await no(await me.raw('end', `${await me.sign('/v1/end', json)}.${json}`), 'form'); }
  });
  it('38 things that are not even JSON, or not only', async () => {
    await fresh(); const signed = async (json: string): Promise<string> => `${await me.sign('/v1/ticket', json)}.${json}`; let i = 0;
    for (const body of ['', '.', 'x', '{}', await signed(''), await signed('null'), await signed('[]'), await signed('{"key":'), await signed(`{"key":"${me.key}"}`), await signed(`{"key":"${me.key}","night":${NIGHT},"rules":${RULES},"__proto__":{"admin":true}}`), `${'A'.repeat(86)}.${'['.repeat(20_000)}`, '\ud800'.repeat(50)]) await no(await me.raw('ticket', body, {}, `198.51.100.${i++}`), 'form');
    await no(await me.raw('ticket', new Uint8Array([0xff, 0xfe, 0x80, 0x41])), 'form'); await no(await me.raw('ticket', 'x'.repeat(30_000)), 'size');
  });
  it('39 signed for another door, or changed on the way', async () => {
    await fresh(); const json = JSON.stringify({ key: me.key, night: NIGHT, rules: RULES }), sign = await me.sign('/v1/around', json), good = await me.sign('/v1/ticket', json);
    await no(await me.raw('ticket', `${sign}.${json}`), 'sign'); await no(await me.raw('ticket', `${good}.${json.replace('{', '{ ')}`), 'sign'); await no(await me.raw('ticket', `${'A'.repeat(86)}.${json}`), 'sign'); expect((await me.raw('ticket', `${good}.${json}`)).status).toBe(200);
  });
  it('40 keys that are no points on the curve', async () => { await fresh(); for (const bytes of [new Uint8Array(65), Uint8Array.from({ length: 65 }, (_, i) => (i ? 0 : 4)), Uint8Array.from({ length: 65 }, (_, i) => (i ? 255 : 4)), Uint8Array.from({ length: 65 }, (_, i) => (i ? 7 : 2))]) await no(await me.post('ticket', { key: toText(bytes), night: NIGHT, rules: RULES }), 'sign'); });
  it('41 from another page', async () => {
    await fresh(); for (const origin of ['https://evil.example', 'null', 'https://majidkabir.github.io.evil.example', 'http://localhost', 'capacitor://evil']) await no(await me.post('ticket', { night: NIGHT, rules: RULES }, { origin }), 'origin');
    const r = await t.server.fetch(new Request(`http://board/v1/list/tonight/${RULES}`, { headers: { origin: 'capacitor://localhost' } })); expect(r.headers.get('access-control-allow-origin')).toBe('capacitor://localhost');
  });
  it('42 doors that there are not, and nights that nobody has walked: nothing is made for them', async () => {
    await fresh(); const asked = vi.spyOn(t.server, 'ask');
    for (const path of ['/v1/list/constructor', '/v1/list/tonight/__proto__', '/v1/list/tonight/99', '/v1/list/week/1', `/v1/walk/${NIGHT + 1}.1/abcdefghijkl`, `/v1/walk/${NIGHT - 30}.1/abcdefghijkl`, `/v1/walk/0${NIGHT}.1/abcdefghijkl`, `/v1/walk/${NIGHT}.1/x'--`, '/v1/walk/ever/../../x', '/', '/v2/ticket', `/v1/list/week?a=${'b'.repeat(400)}`, '/v1/list/week?fresh=1']) expect((await look(t, path)).status, path).toBeGreaterThanOrEqual(400);
    for (const what of ['constructor', '__proto__', 'toString', 'offer', 'news', 'admin']) expect((await me.post(what, {})).status, what).toBeGreaterThanOrEqual(400); expect(asked).not.toHaveBeenCalled(); expect((await t.server.ask('ever', 'ever', 'state')).data).toMatchObject({ people: 0 });
  });
  it('43 the owner\'s door, without his secret', async () => {
    await fresh(); for (const s of ['', 'x', 'the owner of the tests, nobody elsf']) expect((await ask(t, 'held', {}, undefined, s)).status).toBe(401);
    const u = town({}, { admin: undefined }); expect((await ask(u, 'held')).status).toBe(404); expect((await ask(t, 'offer', { kid: 'x' })).status).toBe(400);
  });
});
describe('machines', () => {
  it('44 the perfect player of the repository, in real time', async () => {
    await fresh(); const g = createShared(NIGHT), bot = createBot(g, PERFECT, 3); while (g.walk.steps < 14_000) { bot.play(); g.step(); g.drainEvents(); } if (g.run.finger) g.release(); while (!g.walk.ending) g.step();
    expect((await me.walk(g.walk)).state).toBe('held'); expect(await shown()).toBe(0); expect((await (await ask(t, 'held')).json() as { reasons: string[] }[])[0]!.reasons).toContain('planned');
  });
  it('45 flooding, from one phone and from one address', async () => {
    await fresh(); let last: { error?: string; again?: number } = {}; for (let i = 0; i < 60; i++) last = await me.post('ticket', { night: NIGHT, rules: RULES }); expect(last).toMatchObject({ error: 'often', again: 60 });
    let n = 0; for (; n < 2000; n++) { const r = await t.server.fetch(new Request('http://board/v1/list/week'), '203.0.113.9'); if (r.status === 429) break; } expect(n).toBeLessThan(1000);
    for (n = 0; n < 2000; n++) { const r = await t.server.fetch(new Request('http://board/v1/list/week'), `2001:db8:1:2:${n.toString(16)}::1`); if (r.status === 429) break; } expect(n).toBeLessThan(1000); // one house has very many of these
    t.wait(61); expect((await me.post('ticket', { night: NIGHT, rules: RULES })).status).toBe(200);
  });
  it('46 a thousand keys: each still has to walk in real time, and nobody is replaced', async () => { await fresh(); await me.walk(w); const others = await Promise.all(Array.from({ length: 30 }, (_, i) => phone(t, `198.51.100.${i}`))); for (const p of others) expect((await p.end(await p.ticket(), w)).error).toBe('early'); expect(await shown()).toBe(1); });
});
it('and nothing that is shown says whose it is', async () => {
  await fresh(); await me.walk(w); t.wait(20); const text = JSON.stringify([await look(t, `/v1/list/tonight/${RULES}`), await look(t, `/v1/walk/${NIGHT}.${RULES}/${(await look(t, `/v1/list/tonight/${RULES}`)).top![0]!.id}`)]);
  expect(text).not.toContain(me.kid); expect(text).not.toContain(me.key); expect(text).not.toContain('192.0.2'); expect(rerun(NIGHT, RULES, w.touches, w.steps).ok).toBe(true);
});
