// A phone for the tests, and a server with a clock that the test winds.
import type { Ended, List, No, Ticket } from '../../src/app/board-wire';
import { CLUMSY, createBot, PRACTISED, type Player } from '../../src/core/bot';
import { createShared, nightBegins, nightOf, RULES, type Walk } from '../../src/core/shared';
import { toBytes, toText } from '../../src/core/tape';
import { bytesOf, hash, kidOf } from '../../server/crypto';
import type { Settings } from '../../server/host';
import { createLocal, type Local } from '../../server/node';

export const SECRET = 'a secret for the tests, and for nothing else', ADMIN = 'the owner of the tests, nobody else';
export const NIGHT = nightOf(Date.UTC(2027, 0, 13, 20)); // a Wednesday
export interface Town { server: Local; clock: { now: number }; wait(seconds: number): void }
export function town(settings: Partial<Settings> = {}, more: Partial<Parameters<typeof createLocal>[0]> = {}): Town {
  const clock = { now: nightBegins(NIGHT) + 3_600_000 };
  return { clock, wait(s) { clock.now += s * 1000; }, server: createLocal({ secret: SECRET, admin: ADMIN, now: () => clock.now, settings: { requests: 0, objects: 0, rows: 0, reads: 0, ...settings }, ...more }) };
}
export type Answer<T> = { status: number } & Partial<T> & Partial<No>;
export interface Phone {
  key: string; kid: string;
  sign(path: string, json: string): Promise<string>;
  /** Signs and sends. `raw`: sends exactly this. */
  post<T>(what: string, form: Record<string, unknown>, headers?: Record<string, string>): Promise<Answer<T>>;
  raw<T>(what: string, body: string | Uint8Array, headers?: Record<string, string>, address?: string): Promise<Answer<T>>;
  ticket(night?: number, rules?: number): Promise<string>;
  end(ticket: string, walk: Pick<Walk, 'steps' | 'touches' | 'ending'>, more?: Record<string, unknown>): Promise<Answer<Ended>>;
  /** Takes a ticket, walks for as long as it takes, and ends. */
  walk(walk: Walk, more?: Record<string, unknown>): Promise<Answer<Ended>>;
}
export async function phone(t: Town, address = '192.0.2.1'): Promise<Phone> {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']), key = toText(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)));
  const p: Phone = {
    key, kid: await kidOf(key),
    async sign(path, json) { return toText(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, bytesOf(`${path}\n${json}`)))); },
    async post(what, form, headers) { const json = JSON.stringify({ key, ...form }); return p.raw(what, `${await p.sign(`/v1/${what}`, json)}.${json}`, headers); },
    async raw(what, body, headers = {}, from = address) { const r = await t.server.fetch(new Request(`http://board/v1/${what}`, { method: 'POST', body: body as BodyInit, headers }), from); return { status: r.status, ...await r.json() as object } as never; },
    async ticket(night = nightOf(t.clock.now), rules = RULES) { const a = await p.post<Ticket>('ticket', { night, rules }); if (!a.ticket) throw new Error(`no ticket: ${a.error}`); return a.ticket; },
    end: (ticket, w, more = {}) => p.post<Ended>('end', { ticket, steps: w.steps, touches: w.touches, marks: [], hint: w.ending?.metres ?? 0, roll: 0, ...more }),
    async walk(w, more) { const ticket = await p.ticket(); t.wait(w.steps / 120 + 0.3); return p.end(ticket, w, more); },
  };
  return p;
}
export async function mark(p: Phone, ticket: string, w: Pick<Walk, 'touches'>, steps: number, bytes: number, pause?: boolean): Promise<Answer<{ mark: string }>> { return p.post('mark', { ticket, steps, bytes, tape: await hash(toBytes(w.touches)!.slice(0, bytes)), ...(pause && { pause }) }); }
export async function look<T = List>(t: Town, path: string, headers?: Record<string, string>): Promise<Answer<T>> { const r = await t.server.fetch(new Request(`http://board${path}`, { headers })); return { status: r.status, ...await r.json() as object } as never; }
export const ask = (t: Town, what: string, data: unknown = {}, night: string = `${NIGHT}.${RULES}`, secret = ADMIN): Promise<Response> => t.server.fetch(new Request('http://board/v1/admin', { method: 'POST', body: JSON.stringify({ secret, night, what, data }) }));

/** Some walks of one night, not longer than so many steps, made once. */
const made = new Map<string, Walk>();
export function aWalk(seed: number, { who = seed % 2 ? CLUMSY : PRACTISED, night = NIGHT, most = 12_000, least = 600 }: { who?: Player; night?: number; most?: number; least?: number } = {}): Walk {
  const id = JSON.stringify([seed, who, night, most, least]); let w = made.get(id); if (w) return w;
  for (let n = seed * 1000; ; n++) { // as long as it takes to find one that ends in time
    const g = createShared(night), bot = createBot(g, who, n), stop = createStop(n); let lazy = false;
    while (!g.walk.ending && g.walk.steps < most) { if (g.walk.steps > stop * most) { if (!lazy && g.run.finger) g.release(); lazy = true; } if (!lazy) bot.play(); g.step(); g.drainEvents(); }
    if (g.walk.ending && g.walk.steps >= least) { made.set(id, w = g.walk); return w; }
  }
}
const createStop = (n: number): number => 0.2 + 0.6 * ((n * 0.618) % 1); // from here on he only walks, so that it ends
