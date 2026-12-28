// The plugs for Cloudflare (server/cloudflare.ts), in a make-believe Cloudflare: the same calls, on node:sqlite. What the real one does differently only the first deployment can say (server/README.md).
import { expect, it } from 'vitest';
import worker, { EverObject, NightObject, ReplayObject, type Env } from '../../server/cloudflare';
import { openSql } from '../../server/node';
import { nightOf, RULES } from '../../src/core/shared';
import { toText } from '../../src/core/tape';
import { bytesOf } from '../../server/crypto';
import { aWalk } from './phone';

type Plug = InstanceType<typeof NightObject>;
function pretend(): { env: Env; alarms: Map<string, number>; put(): void; ring(): Promise<void> } {
  const objects = new Map<string, Plug>(), stores = new Map<string, ReturnType<typeof openSql>>(), alarms = new Map<string, number>(), env = { BOARD_SECRET: 'a secret that only the test knows, truly' } as Env;
  const state = (id: string) => ({ id: {}, waitUntil() {}, storage: { sql: { exec(q: string, ...v: never[]) { const s = stores.get(id) ?? openSql(); stores.set(id, s); const rows = /^\s*SELECT/i.test(q) ? s.all(q, ...v) : (s.run(q, ...v), []); return { toArray: () => rows, rowsWritten: 1, rowsRead: rows.length }; } }, async setAlarm(at: number) { alarms.set(id, at); }, async deleteAlarm() { alarms.delete(id); }, async deleteAll() { stores.delete(id); } } });
  const space = (kind: string, Of: new (s: never, e: Env) => Plug) => ({ idFromName: (n: string) => ({ n }), get: (id: object) => { const key = `${kind} ${(id as { n: string }).n}`; make.set(key, () => new Of(state(key) as never, env)); if (!objects.has(key)) objects.set(key, make.get(key)!()); return { fetch: (url: string, init: RequestInit) => objects.get(key)!.fetch(new Request(url, init)) }; } });
  const make = new Map<string, () => Plug>(); Object.assign(env, { NIGHT: space('night', NightObject as never), EVER: space('ever', EverObject as never), REPLAY: space('replay', ReplayObject as never) });
  return { env, alarms, put: () => objects.clear(), async ring() { for (const id of [...alarms.keys()]) { alarms.delete(id); const o = objects.get(id) ?? make.get(id)!(); objects.set(id, o); await o.alarm(); } } };
}
it('a walk goes all the way, and is still there after the objects were put away', async () => {
  const p = pretend(), night = nightOf(Date.now()), w = aWalk(1, { night, most: 1500, least: 100 }), pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']), key = toText(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)));
  const get = async (path: string): Promise<Record<string, never>> => (await worker.fetch(new Request(`https://x${path}`), p.env)).json() as never;
  const post = async (what: string, form: object): Promise<Record<string, unknown>> => { const json = JSON.stringify({ key, ...form }), s = toText(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, bytesOf(`/v1/${what}\n${json}`)))); return (await worker.fetch(new Request(`https://x/v1/${what}`, { method: 'POST', body: `${s}.${json}`, headers: { 'cf-connecting-ip': '192.0.2.7' } }), p.env)).json() as never; };
  expect(await get('/health')).toMatchObject({ ok: true, night });
  const { ticket } = await post('ticket', { night, rules: RULES }); await new Promise(r => setTimeout(r, Math.max(0, w.steps / 120 * 1000 - 2500))); // real seconds here
  expect(await post('end', { ticket, steps: w.steps, touches: w.touches, marks: [], hint: w.ending!.metres, roll: 0 })).toMatchObject({ state: 'shown', metres: w.ending!.metres });
  p.put(); await p.ring(); p.put(); expect(await get('/v1/list/ever')).toMatchObject({ out: 1 }); expect(await get(`/v1/list/tonight/${RULES}`)).toMatchObject({ out: 1 }); expect([...p.alarms.keys()]).toHaveLength(2);
});
it('without its secret it does nothing at all', async () => { const r = await worker.fetch(new Request('https://x/health'), { BOARD_SECRET: 'short' } as Env); expect(r.status).toBe(503); });
