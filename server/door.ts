// The door: every request comes in here. It checks form, signature, ticket and clock, and asks nobody for that: what it has to remember it gives the phone to carry, sealed (crypto.ts). Only the end of a walk that
// may count, and a list that is not fresh, go on to an object. So an ordinary walk costs one request, or two.
import { MARKS, ROLLS, TIME, type Around, type Ended, type Level, type List, type No, type Refused, type Ticket, type Watched, type Which } from '../src/app/board-wire';
import { LONGEST, nightOf, RULES } from '../src/core/shared';
import { read, toBytes } from '../src/core/tape';
import { untimely, type Seen } from './clock';
import { createSealer, hash, isSigned, kidOf } from './crypto';
import { listOf, maybe, number, oneOf, readForm, text, whole } from './form';
import type { Ask } from './host';
import type { Offer } from './night';
import { BOOKS } from './rules';

export interface DoorOptions {
  secret: string; admin?: string;   // from the environment, never in the repository
  origins: readonly string[];
  now(): number; ask: Ask;
  random?(): string;
}
/** The pages of the game: in the iPhone's app, in Android's, and in the browser. */
export const ORIGINS = ['capacitor://localhost', 'https://localhost', 'https://majidkabir.github.io'];
const SIZE = 24_000, TOUCHES = 16_000;             // letters: of a question, of a tape. An hour of quick thumbs is about 8000
const FRESH = { open: 5_000, slow: 300_000, closed: 300_000 }, OLD = 600_000, SEEN = 3_600_000; // ms: a list; a ticket for anything but a walk; the proof that an end was in time
const CROWD = 50_000;                              // phones and addresses that are counted in a minute; more than that is no evening, it is an attack
const OFTEN = { kid: 40, address: 900 };           // questions in a minute. Many phones share one address
const STATUS: Record<Refused, number> = { size: 413, form: 400, origin: 403, sign: 401, nowhere: 404, ticket: 409, night: 409, rules: 409, twice: 409, two: 409, early: 422, late: 422, marks: 422, wrong: 422, out: 403, often: 429, busy: 503, closed: 503 };
class Refusal extends Error { constructor(readonly no: No) { super(no.error); } }
const refuse = (error: Refused, more: Partial<No> = {}): never => { throw new Refusal({ error, ...more }); };

const KEY = { key: text(87, 87) }, TICKET = { ...KEY, ticket: text(20, 400) };
const FORMS = {
  ticket: { ...KEY, night: whole(0, 1e6), rules: whole(1, 1e6) },
  mark: { ...TICKET, steps: whole(0, LONGEST), bytes: whole(0, TOUCHES), tape: text(22, 22), pause: maybe((v): v is true => v === true) },
  end: { ...TICKET, steps: whole(1, LONGEST), touches: text(0, TOUCHES), marks: listOf(text(20, 400), MARKS), hint: number(0, 1e6), roll: whole(0, ROLLS), seen: maybe(text(20, 400)) },
  around: { ...KEY, list: oneOf('tonight', 'week', 'ever'), rules: whole(1, 1e6) },
  name: { ...TICKET, roll: whole(0, ROLLS) },
  forget: TICKET,
};

export function createDoor(o: DoorOptions): (request: Request, address: string) => Promise<Response> {
  const sealer = createSealer(o.secret), random = o.random ?? ((): string => [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(36).padStart(2, '0')).join(''));
  const minutes = new Map<string, number>(), lists = new Map<string, { body: string; at: number }>();
  let minute = 0, requests = 0, level: Level = 'open', asked = 0; // asked: when the level was last heard

  function often(who: string, most: number): void {
    const now = Math.floor(o.now() / 60_000); if (now !== minute) { minute = now; minutes.clear(); }
    const n = (minutes.get(who) ?? 0) + 1; if (n > 1 || minutes.size < CROWD) minutes.set(who, n);
    if (n > most || (n === 1 && minutes.size >= CROWD)) refuse('often', { again: 60 });
  }
  async function ask<T>(kind: 'night' | 'ever', name: string, what: string, data: unknown): Promise<T> {
    const n = requests; requests = 0;
    try { const answer = await o.ask(kind, name, what, data, n); level = answer.level; asked = o.now(); return answer.data as T; }
    catch (e) { console.error(kind, what, e instanceof Error ? e.message : e); requests += n; return refuse('busy', { again: 60 }); } // it fell over, or the day is used up
  }
  /** Near the end of what the day allows nothing goes on to the objects any more; now and then one is let through to hear how it stands. */
  function isOpen(): void { if (level === 'closed' && o.now() - asked < OLD) refuse('closed', { again: Math.min(OLD, 86_400_000 - o.now() % 86_400_000) / 1000 }); }

  async function ticketFor(kid: string, night: number, rules: number): Promise<Ticket> { return { ticket: await sealer.seal('ticket', [kid, night, rules, o.now(), random()]), night, rules, level }; }
  /** Whose question is this, and is it really his? */
  async function signed<F extends keyof typeof FORMS>(what: F, body: string): Promise<{ kid: string; form: NonNullable<ReturnType<typeof readForm<(typeof FORMS)[F]>>> }> {
    const cut = body.indexOf('.'), json = body.slice(cut + 1), form = cut === 86 ? readForm(json, FORMS[what]) : undefined;
    if (!form) return refuse('form');
    const { key } = form as { key: string }; if (!await isSigned(key, body.slice(0, cut), `/v1/${what}\n${json}`)) refuse('sign');
    const kid = await kidOf(key); often(kid, OFTEN.kid); return { kid, form: form as never };
  }
  async function opened(ticket: string, kid: string): Promise<{ night: number; rules: number; issued: number; nonce: string }> {
    const slip = await sealer.open('ticket', ticket); if (!slip || slip[0] !== kid) return refuse('ticket');
    return { night: slip[1] as number, rules: slip[2] as number, issued: slip[3] as number, nonce: slip[4] as string };
  }

  const posts: { [F in keyof typeof FORMS]: (body: string) => Promise<unknown> } = {
    async ticket(body) {
      const { kid, form } = await signed('ticket', body), night = nightOf(o.now()); isOpen();
      if (!Object.hasOwn(BOOKS, form.rules)) refuse('rules');
      if (form.night !== night) refuse('night', { night });
      return ticketFor(kid, night, form.rules);
    },
    /** The walk is so far now, with these touches, and the server has seen it at this moment. Nothing is kept: the phone gets it in writing. */
    async mark(body) {
      const { kid, form } = await signed('mark', body), t = await opened(form.ticket, kid);
      if (o.now() - t.issued < form.steps / TIME.steps * 1000 - TIME.early * 1000) refuse('early');
      return { mark: await sealer.seal('mark', [t.nonce, form.steps, form.bytes, form.tape, o.now(), form.pause ? 1 : 0]) };
    },
    async end(body): Promise<Ended | No> {
      const { kid, form } = await signed('end', body), t = await opened(form.ticket, kid); isOpen();
      let why: Refused | undefined; try { const answer = await ending(kid, form, t); if ('error' in answer) why = answer.error; return answer; } catch (e) { if (e instanceof Refusal) why = e.no.error; throw e; }
      finally { if (why && level === 'open') await ask('night', `${t.night}.${t.rules}`, 'lost', { kid, why, steps: form.steps, hint: form.hint, behind: Math.round((o.now() - t.issued) / 10 - form.steps / TIME.steps * 100) / 100 }).catch(() => {}); }
    },
    async around(body): Promise<Around> {
      const { kid, form } = await signed('around', body); isOpen(); if (!Object.hasOwn(BOOKS, form.rules)) refuse('rules');
      return form.list === 'tonight' ? ask('night', `${nightOf(o.now())}.${form.rules}`, 'around', { kid }) : ask('ever', 'ever', 'around', { kid, which: form.list });
    },
    async name(body) {
      const { kid, form } = await signed('name', body), t = await recent(form.ticket, kid);
      await Promise.all([ask('night', `${t.night}.${t.rules}`, 'name', { kid, roll: form.roll }), ask('ever', 'ever', 'name', { kid, roll: form.roll })]); return {};
    },
    async forget(body) {
      const { kid, form } = await signed('forget', body), t = await recent(form.ticket, kid), nights = await ask<string[]>('ever', 'ever', 'nights', { kid });
      await Promise.all([...new Set([...nights, `${t.night}.${t.rules}`])].map(n => ask('night', n, 'forget', { kid }))); await ask('ever', 'ever', 'forget', { kid }); lists.clear(); return {};
    },
  };
  /** The end of a walk whose phone and ticket are in order. */
  async function ending(kid: string, form: NonNullable<ReturnType<typeof readForm<typeof FORMS.end>>>, t: Awaited<ReturnType<typeof opened>>): Promise<Ended | No> {
    const bytes = toBytes(form.touches), list = bytes && read(bytes); if (!list || (list.at(-1)?.step ?? 0) >= form.steps) return refuse('form');
    const tape = await hash(form.touches); let at = o.now();
    if (form.seen) { const s = await sealer.open('seen', form.seen); if (!s || s[0] !== t.nonce || s[1] !== form.steps || s[2] !== tape || at - (s[3] as number) > SEEN) return refuse('ticket'); at = s[3] as number; }
    const seen: Seen[] = [];
    for (const slip of form.marks) {
      const m = await sealer.open('mark', slip); if (!m || m[0] !== t.nonce) return refuse('marks');
      const [, steps, bytesThen, was, when, pause] = m as [string, number, number, string, number, number]; // what he had done by then cannot be anything else now
      const then = bytes.slice(0, bytesThen), before = bytesThen <= bytes.length ? read(then) : undefined;
      if (!before || await hash(then) !== was || (before.at(-1)?.step ?? 0) > steps || (list[before.length]?.step ?? Infinity) < steps) return refuse('marks');
      seen.push({ steps, at: when, pause: !!pause });
    }
    const wrong = untimely(t.issued, seen, { steps: form.steps, at }); if (wrong) refuse(wrong);
    const offer: Offer = { kid, roll: form.roll, nonce: t.nonce, issued: t.issued, steps: form.steps, touches: form.touches, hint: form.hint, at };
    let answer: Ended | No;
    try { answer = await ask<Ended | No>('night', `${t.night}.${t.rules}`, 'offer', offer); } catch (e) { if (!(e instanceof Refusal)) throw e; answer = e.no; }
    if (!('error' in answer)) return { ...answer, ticket: await ticketFor(kid, nightOf(o.now()), t.rules) }; // for the next walk, if it begins soon
    return answer.error === 'busy' || answer.error === 'closed' ? { ...answer, seen: form.seen ?? await sealer.seal('seen', [t.nonce, form.steps, tape, at]) } : answer; // come again: it was here in time
  }
  async function recent(ticket: string, kid: string): ReturnType<typeof opened> { const t = await opened(ticket, kid); if (o.now() - t.issued > OLD) refuse('ticket'); return t; }

  /** The same for everybody, and so kept here for some seconds: most who ask never reach an object. */
  async function kept(name: string, long: number, get: () => Promise<unknown>): Promise<Response> {
    const old = lists.get(name); if (old && (o.now() - old.at < long || level === 'closed')) return json(old.body, 200, long);
    isOpen(); const data = await get() as List | Watched | No; if ('error' in data) return refuse(data.error);
    const body = JSON.stringify(data); lists.delete(name); lists.set(name, { body, at: o.now() }); if (lists.size > 200) lists.delete(lists.keys().next().value!);
    return json(body, 200, long);
  }
  async function get(url: URL): Promise<Response> {
    const [, v, what, a, b] = url.pathname.split('/'), night = nightOf(o.now()); if (v === 'health') return json(JSON.stringify({ ok: true, night, rules: RULES, level }), 200, 0);
    if (v !== 'v1' || url.search) return refuse('nowhere');
    if (what === 'list' && (a === 'week' || a === 'ever') && b === undefined) return kept(a, FRESH[level], () => ask('ever', 'ever', 'list', { which: a as Which }));
    if (what === 'list' && a === 'tonight' && Object.hasOwn(BOOKS, b ?? '')) return kept(`tonight.${night}.${b}`, FRESH[level], () => ask('night', `${night}.${b}`, 'list', {}));
    if (what === 'walk' && /^[\w-]{12}$/.test(b ?? '') && (a === 'ever' || (/^\d{1,6}\.\d{1,6}$/.test(a ?? '') && isRecent(a!, night)))) return kept(`${a}/${b}`, 60_000, () => (a === 'ever' ? ask('ever', 'ever', 'watch', { id: b }) : ask('night', a!, 'watch', { id: b })));
    return refuse('nowhere');
  }
  /** Only nights that are still there, so that nobody can make objects for all the others. */
  const isRecent = (name: string, now: number): boolean => { const [n, r] = name.split('.').map(Number) as [number, number]; return name === `${n}.${r}` && n <= now && n > now - 8 && Object.hasOwn(BOOKS, r); };

  /** For the owner, with a secret of his own: look at what is held, let it go, take somebody off, measure. */
  async function admin(body: string): Promise<unknown> {
    if (!o.admin || o.admin.length < 24) refuse('nowhere');
    let q: { secret?: unknown; night?: unknown; what?: unknown; data?: unknown }; try { q = JSON.parse(body) as typeof q; } catch { return refuse('form'); }
    const { secret } = q; if (typeof secret !== 'string') return refuse('sign'); if (await hash(secret, 43) !== await hash(o.admin!, 43)) refuse('sign');
    const { what, night } = q, data = q.data ?? {}; if (typeof what !== 'string' || typeof night !== 'string' || !['held', 'let', 'drop', 'measure', 'state', 'losses'].includes(what) || !(night === 'ever' || isRecent(night, nightOf(o.now())))) return refuse('form');
    return night === 'ever' ? ask('ever', 'ever', what, data) : ask('night', night, what, data);
  }
  const json = (body: string, status = 200, long = 0): Response => new Response(body, { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': long ? `public, max-age=${Math.round(long / 1000)}` : 'no-store', 'x-content-type-options': 'nosniff' } });

  return async function door(request, address) {
    requests++;
    const origin = request.headers.get('origin'), ours = !origin || o.origins.includes(origin);
    let response: Response;
    try {
      if (!ours) refuse('origin');
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(origin), 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
      const url = new URL(request.url); if (url.href.length > 300) refuse('size');
      if (url.pathname !== '/health') often(await sealer.mark(`${Math.floor(o.now() / 86_400_000)} ${shorten(address)}`), OFTEN.address); // the address is never written down, only this, in memory, until the minute is over
      if (request.method === 'GET') response = await get(url);
      else if (request.method === 'POST' && !url.search) {
        const what = /^\/v1\/(\w+)$/.exec(url.pathname)?.[1] ?? '', body = await readBody(request);
        const answer = what === 'admin' ? await admin(body) : Object.hasOwn(posts, what) ? await posts[what as keyof typeof posts](body) : refuse('nowhere');
        response = no(answer) ? json(JSON.stringify(answer), STATUS[answer.error]) : json(JSON.stringify(answer));
      } else response = refuse('nowhere');
    } catch (e) {
      if (!(e instanceof Refusal)) console.error('door', e instanceof Error ? e.stack : e); // never what was in the request
      const n: No = e instanceof Refusal ? e.no : { error: 'busy', again: 60 }; response = json(JSON.stringify(n), STATUS[n.error]);
    }
    for (const [k, v] of Object.entries(ours ? cors(origin) : {})) response.headers.set(k, v);
    return response;
  };
}
const no = (v: unknown): v is No => typeof v === 'object' && v !== null && 'error' in v;
const cors = (origin: string | null): Record<string, string> => ({ vary: 'origin', ...(origin && { 'access-control-allow-origin': origin }) });
/** Of the new kind of address everybody has very many: the first half is his. */
const shorten = (address: string): string => (address.includes(':') ? address.split(':').slice(0, 4).join(':') : address);
async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get('content-length') ?? 0) > SIZE) refuse('size');
  const reader = request.body?.getReader(), parts: Uint8Array[] = []; let size = 0;
  for (;;) { const { done, value } = await reader?.read() ?? { done: true, value: undefined }; if (done || !value) break; size += value.length; if (size > SIZE) { void reader!.cancel(); refuse('size'); } parts.push(value); }
  const all = new Uint8Array(size); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(all); } catch { return refuse('form'); }
}
