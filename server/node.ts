// The same server in Node, with node:sqlite: for the tests, for the load test (tools/board-load.mjs), and for a machine of one's own one day. Each object has a database of its own, as at Cloudflare.
/// <reference types="node" />
import { DatabaseSync, type StatementSync } from 'node:sqlite';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { createDoor, ORIGINS, type DoorOptions } from './door';
import { createEver } from './ever';
import { SETTINGS, type Answer, type Kind, type Row, type Settings, type Sql, type Thing } from './host';
import { createNight } from './night';
import { createReplay } from './replay';

export function openSql(file = ':memory:'): Sql & { close(): void } {
  const db = new DatabaseSync(file), ready = new Map<string, StatementSync>(); let written = 0, read = 0;
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL');
  const of = (q: string): StatementSync => { let s = ready.get(q); if (!s) ready.set(q, s = db.prepare(q)); return s; };
  return { all(q, ...v) { const list = of(q).all(...v) as Row[]; read += list.length; return list; }, run(q, ...v) { written += Number(of(q).run(...v).changes); }, rows() { const n = { written, read }; written = read = 0; return n; }, close: () => db.close() };
}
export interface LocalOptions extends Partial<Omit<DoorOptions, 'ask'>> { secret: string; settings?: Partial<Settings>; folder?: string; /** Lets the alarms ring by themselves. In tests `ring` does it. */ alarms?: boolean; replay?: (job: unknown) => Promise<unknown> }
export interface Local { fetch(request: Request, address?: string): Promise<Response>; ask(kind: Kind, name: string, what: string, data?: unknown): Promise<Answer>; /** Every alarm that is due. */ ring(): Promise<void>; /** As if the object had been put away: what it did not write down is gone. */ forget(kind: Kind, name: string): void; close(): void }

export function createLocal(o: LocalOptions): Local {
  const now = o.now ?? Date.now, settings: Settings = { ...SETTINGS, ...o.settings }, things = new Map<string, Thing>(), stores = new Map<string, Sql & { close(): void }>(), alarms = new Map<string, number>(), clocks = new Map<string, NodeJS.Timeout>();
  function thing(kind: Kind, name: string): Thing {
    const id = `${kind}.${name}`; let t = things.get(id); if (t) return t;
    if (!stores.has(id)) stores.set(id, openSql(o.folder && kind !== 'replay' ? `${o.folder}/${id}.db` : undefined));
    const host = { sql: stores.get(id)!, now, ask, alarm(at: number) { alarms.set(id, at); if (o.alarms) { clearTimeout(clocks.get(id)); clocks.set(id, setTimeout(() => { alarms.delete(id); void thing(kind, name).ring(); }, Math.min(2 ** 31 - 1, Math.max(0, at - now()))).unref()); } }, wipe() { stores.get(id)?.close(); stores.delete(id); things.delete(id); alarms.delete(id); } };
    t = kind === 'night' ? createNight(name, host, settings) : kind === 'ever' ? createEver(host, settings) : createReplay(host);
    things.set(id, t); return t;
  }
  async function ask(kind: Kind, name: string, what: string, data: unknown = {}, requests = 0): Promise<Answer> {
    if (kind === 'replay' && o.replay) return { data: await o.replay(data), level: 'open' };
    return JSON.parse(JSON.stringify(await thing(kind, name).ask(what, JSON.parse(JSON.stringify(data)), requests))) as Answer; // as if it went over a wire
  }
  const door = createDoor({ origins: ORIGINS, ...o, now, ask });
  return {
    ask, fetch: (request, address = '192.0.2.1') => door(request, address),
    async ring() { for (const [id, at] of [...alarms]) if (at <= now()) { alarms.delete(id); const [kind, ...name] = id.split('.'); await thing(kind as Kind, name.join('.')).ring(); } },
    forget(kind, name) { things.delete(`${kind}.${name}`); },
    close() { for (const c of clocks.values()) clearTimeout(c); for (const s of stores.values()) s.close(); },
  };
}
export function listen(local: Local, port: number, host = '127.0.0.1', addressOf: (q: IncomingMessage) => string = q => q.socket.remoteAddress ?? ''): Promise<Server> {
  const server = createServer((q, s) => {
    const parts: Buffer[] = []; let size = 0;
    q.on('data', (b: Buffer) => { size += b.length; if (size < 100_000) parts.push(b); else q.destroy(); });
    q.on('end', () => { void local.fetch(new Request(`http://${q.headers.host ?? 'board'}${q.url}`, { method: q.method, headers: q.headers as Record<string, string>, body: parts.length ? Buffer.concat(parts) : undefined }), addressOf(q)).then(async r => { s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); }); });
  });
  return new Promise(done => server.listen(port, host, () => done(server)));
}
