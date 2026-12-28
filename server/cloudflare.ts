// The server at Cloudflare: a Worker in front, Durable Objects behind it. Nothing in here but the plugs; tools/board-bundle.mjs makes one file of it, and server/README.md says what to do with that.
import { createDoor, ORIGINS } from './door';
import { createEver } from './ever';
import { SETTINGS, type Answer, type Ask, type Host, type Kind, type Row, type Settings, type Sql, type Thing, type Value } from './host';
import { createNight } from './night';
import { createReplay } from './replay';

// Only what is used of Cloudflare's own types.
interface Cursor { toArray(): Row[]; readonly rowsWritten: number; readonly rowsRead: number }
interface State { id: { name?: string }; storage: { sql: { exec(q: string, ...v: unknown[]): Cursor }; setAlarm(at: number): Promise<void>; deleteAlarm(): Promise<void>; deleteAll(): Promise<void> }; waitUntil(p: Promise<unknown>): void }
interface Space { idFromName(name: string): object; get(id: object): { fetch(url: string, init: { method: string; body: string }): Promise<Response> } }
export interface Env { NIGHT: Space; EVER: Space; REPLAY: Space; BOARD_SECRET: string; BOARD_ADMIN?: string; PLAN?: string; REPLAYS?: string; SLICE?: string }

const settingsOf = (env: Env): Settings => ({ ...SETTINGS, ...(env.PLAN === 'paid' ? { requests: 0, objects: 0, rows: 0, reads: 0 } : {}), replays: Math.min(64, Math.max(1, Number(env.REPLAYS) || SETTINGS.replays)), slice: Math.max(60, Number(env.SLICE) || SETTINGS.slice) });
const asker = (env: Env): Ask => async (kind, name, what, data, requests = 0) => {
  const space = { night: env.NIGHT, ever: env.EVER, replay: env.REPLAY }[kind], answer = await space.get(space.idFromName(name)).fetch('https://object/', { method: 'POST', body: JSON.stringify({ name, what, data, requests }) });
  if (!answer.ok) throw new Error(`${kind} ${answer.status}`);
  return await answer.json() as Answer;
};
/** One Durable Object. Its name comes with every question; the alarm has none, so it is written down. */
abstract class Plug {
  private thing: Thing | undefined; private written = 0; private read = 0;
  constructor(private readonly state: State, private readonly env: Env) {}
  protected abstract readonly kind: Kind;
  private count(c: Cursor): Row[] { const list = c.toArray(); this.written += c.rowsWritten; this.read += c.rowsRead; return list; } // counted when all of it has been read
  private open(name: string): Thing {
    const { storage } = this.state, plug = this, sql: Sql = {
      all(q, ...v: Value[]) { return plug.count(storage.sql.exec(q, ...v)); }, run(q, ...v) { plug.count(storage.sql.exec(q, ...v)); }, rows() { const { written, read } = plug; plug.written = plug.read = 0; return { written, read }; },
    };
    const host: Host = { sql, now: Date.now, ask: asker(this.env), alarm: at => { this.written++; this.state.waitUntil(storage.setAlarm(at)); }, wipe: () => { this.thing = undefined; this.state.waitUntil(storage.deleteAlarm().then(() => storage.deleteAll())); } };
    if (this.kind === 'replay') return createReplay(host);
    storage.sql.exec('CREATE TABLE IF NOT EXISTS me (name TEXT PRIMARY KEY) WITHOUT ROWID'); if (!storage.sql.exec('SELECT name FROM me').toArray().length) sql.run('INSERT INTO me VALUES (?)', name);
    return this.kind === 'night' ? createNight(name, host, settingsOf(this.env)) : createEver(host, settingsOf(this.env));
  }
  async fetch(request: Request): Promise<Response> {
    const { name, what, data, requests } = await request.json() as { name: string; what: string; data: unknown; requests: number };
    this.thing ??= this.open(name); return Response.json(await this.thing.ask(what, data, requests));
  }
  async alarm(): Promise<void> {
    if (!this.thing) { let name: unknown; try { name = this.state.storage.sql.exec('SELECT name FROM me').toArray()[0]?.name; } catch { /* wiped */ } if (typeof name !== 'string') return; this.thing = this.open(name); }
    await this.thing.ring();
  }
}
export class NightObject extends Plug { protected readonly kind = 'night'; }
export class EverObject extends Plug { protected readonly kind = 'ever'; }
export class ReplayObject extends Plug { protected readonly kind = 'replay'; }

let door: ReturnType<typeof createDoor> | undefined; // one for as long as this Worker lives, so that its lists and its counting last
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if ((env.BOARD_SECRET ?? '').length < 32) return Response.json({ error: 'closed', again: 3600 }, { status: 503 }); // not set up yet: rather nothing than a seal that anybody can make
    door ??= createDoor({ secret: env.BOARD_SECRET, admin: env.BOARD_ADMIN, origins: ORIGINS, now: Date.now, ask: asker(env) });
    return door(request, request.headers.get('cf-connecting-ip') ?? '');
  },
};
