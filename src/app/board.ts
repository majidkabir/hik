// Tonight's street, from the phone's side (server/README.md). No drawing in here. It takes tickets, sends the end of a walk that is his best of tonight, and fetches lists.
// Nothing in here ever holds up the game, throws, or shows an error: without a network, or with a server that is tired, every question is answered with `undefined`, and the walk goes on as a walk of his own.
// Nothing is sent before somebody has opened tonight's gate: only `play`, `list`, `around`, `watch`, `rename` and `forget` talk to the server.
import { createShared, createShow, nightBegins, nightOf, RULES, type SharedGame, type Show, type Walk } from '../core/shared';
import { toBytes, toText } from '../core/tape';
import { nameOf, ROLLS, TIME, type Around, type Ended, type Level, type List, type Name, type No, type Refused, type Sleeper, type Ticket, type Watched, type Which } from './board-wire';

/** Where the server is. The only place in the app where it is written. Empty: there is none, and `there` is false. */
export const ADDRESS = 'https://hik-board.majidkabir.workers.dev';
export type { Around, Ended, List, Name, Sleeper, Which } from './board-wire';
export { NAME_PARTS } from './board-wire';

/** What became of a walk. 'alone': it does not count, because there was no ticket for it, no network, or it was too long under way; or it was no better than his best of tonight. */
export type Outcome = { state: 'alone'; metres: number; why: 'offline' | 'notBetter' | 'refused'; error?: Refused } | (Ended & { night: number }); // night: the one that he walked in, which may be over by now.
// error: for looking for mistakes, and for nobody's eyes
export interface BoardOptions {
  address?: string; letters?: (key: string) => number;
  fetch?: typeof fetch; now?(): number; wait?(ms: number, then: () => void): void; store?: Storage; keys?: Keys; random?(): number;
  /** Something has changed that a screen may want to draw: a list has come, he has a new place, he is called something else. */
  changed?(): void;
}
export interface Board {
  readonly there: boolean;           // is there a server at all, and has it not said that it has had enough for today?
  readonly night: number;            // the night it is, by the server's clock as soon as it has been heard
  readonly ends: number;             // ms, by this phone's clock: when the next one begins
  /** The game for tonight's street, for createSession. Every go is on the same street, and is taken care of. One at a time. */
  play(done?: (o: Outcome) => void): SharedGame;
  /** The walk stands still (session.stop and session.away): the server is told, so that up to a minute of it is forgiven. */
  paused(): void;
  /** And it goes on: however long the pause was, the walk still counts. */
  resumed(): void;
  /** His best of tonight that the server has walked again, and his place then. */
  readonly best?: { metres: number; rank?: number; by?: string };
  /** Which of the sleepers he is, as soon as the phone knows it. */
  readonly id?: string;
  name(): Promise<Name>;             // what he is called; works without a network
  rename(): Promise<Name>;           // rolls again, as often as he likes
  list(which: Which): Promise<List | undefined>;      // at most once a minute from the server, otherwise the last one
  last(which: Which): List | undefined;               // the last one, at once
  around(which: Which): Promise<Around | undefined>;  // who lies near him
  /** Who lies on the street, nearest to the gate first, without him. Out of what is there already: it never asks. */
  sleepers(): readonly Sleeper[];
  watch(which: Which, sleeper: Sleeper): Promise<{ show: Show; seen: Watched } | undefined>; // not for the week: those metres are of several walks. Nothing: too old for these rules, or no network
  forget(): Promise<boolean>;        // everything on the server and here. False: no network, and nothing is forgotten
}
/** Where the key is kept. */
export interface Keys { get(): Promise<CryptoKeyPair>; drop(): Promise<void> }

const PLACE = 'hik.board', FRESH = 60_000, SOON = 8000, PATIENCE = 9000, LONG = 30_000, HOUR = 3_600_000, MARK = TIME.mark * TIME.steps, STEPS_MORE = 5, LATE = 45_000, SIGNED = 15_000; // LONG: walking an hour again takes a while. LATE: so long after a walk has begun its ticket may still come
/** told: the name that the server knows. */
interface Kept { roll: number; told?: number; rules?: number; night?: number; metres?: number; rank?: number; by?: string }

export function createBoard(o: BoardOptions = {}): Board {
  const { address = ADDRESS, letters, changed = () => {} } = o, now = o.now ?? Date.now, ask = o.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a)), random = o.random ?? Math.random;
  const wait = o.wait ?? ((ms: number, then: () => void) => { setTimeout(then, ms); }), store = o.store ?? storage(), keys = o.keys ?? createKeys(store);
  const lists = new Map<Which, { list: List; at: number }>(), near = new Map<Which, Around>(), asked = new Map<string, Promise<unknown>>();
  let kept: Kept = readKept(store), shift = 0, quiet = 0, level: Level = 'open', me: Promise<{ pair: CryptoKeyPair; key: string; kid: string }> | undefined, spare: { t: Ticket; at: number } | undefined, owed: Promise<unknown> | undefined, mineIs: string | undefined, telling: Promise<void> | undefined;
  let going: { walk: Walk; ticket: Promise<{ t: Ticket; at: number } | undefined>; marks: Promise<string | undefined>[]; marked: number; since: number; still?: number } | undefined;

  const night = (): number => nightOf(now()) + shift, there = (): boolean => !!address && now() >= quiet;
  function keep(change: Partial<Kept>): void { kept = { ...kept, ...change }; try { store?.setItem(PLACE, JSON.stringify(kept)); } catch { /* full, or private */ } }
  const mine = (): { metres: number; rank?: number; by?: string } | undefined => (kept.night === night() && (kept.rules ?? 1) === RULES && kept.metres ? { metres: kept.metres, rank: kept.rank, by: kept.by } : undefined), rest = (ms: number): Promise<void> => new Promise(r => { if (ms > 0) wait(ms, r); else r(); });
  function who(): NonNullable<typeof me> {
    return me ??= (async () => { const pair = await keys.get(), raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)), key = toText(raw); const kid = await hash(key); mineIs = (await hash(`id.${kid}`)).slice(0, 12); return { pair, key, kid }; })().catch(e => { me = undefined; throw e; });
  }
  /** One question. Whatever goes wrong, the answer is that there is none. */
  async function send<T>(path: string, body?: string, patience = PATIENCE): Promise<T | No | undefined> {
    if (!there()) return undefined;
    try {
      const stop = new AbortController(); wait(patience, () => stop.abort());
      const r = await ask(`${address}${path}`, body === undefined ? { signal: stop.signal } : { method: 'POST', body, signal: stop.signal, headers: { 'content-type': 'text/plain' } }); // plain text, so that the browser does not ask first
      const a: unknown = await r.json(); if (typeof a !== 'object' || a === null) return undefined;
      const no = a as Partial<No>; if (no.error === 'closed' || no.error === 'often') quiet = now() + Math.min(6 * HOUR, 1000 * (Number(no.again) || 600));
      if (typeof no.night === 'number' && no.error === 'night') { shift = no.night - nightOf(now()); changed(); }
      if (r.ok) level = (a as Partial<Ticket>).level ?? level;
      return r.ok || no.error ? a as T | No : undefined;
    } catch { return undefined; }
  }
  async function post<T>(what: string, form: Record<string, unknown>, patience?: number): Promise<T | No | undefined> {
    if (!there()) return undefined;
    try {
      const { pair, key } = await who(), json = JSON.stringify({ key, ...form }), sign = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, new TextEncoder().encode(`/v1/${what}\n${json}`));
      return await send<T>(`/v1/${what}`, `${toText(new Uint8Array(sign))}.${json}`, patience ?? SIGNED);
    } catch { return undefined; }
  }
  /** Two who want the same at once get the same answer. */
  function once<T>(id: string, get: () => Promise<T>): Promise<T> { const p = asked.get(id) as Promise<T> | undefined ?? get().finally(() => asked.delete(id)); asked.set(id, p); return p; }

  async function ticket(): Promise<Ticket | undefined> {
    for (let i = 0; i < 2; i++) { const a = await post<Ticket>('ticket', { night: night(), rules: RULES }); if (a && !('error' in a)) return a; if (a?.error !== 'night') return undefined; } // our clock was wrong: once more, for the night that it is
    return undefined;
  }
  function begins(walk: Walk): void {
    const fresh = spare && now() - spare.at < SOON && spare.t.night === walk.night ? spare : undefined, since = now(), before = owed; spare = undefined;
    async function get(): Promise<{ t: Ticket; at: number } | undefined> { // the walk does not wait for it, and one request that gets lost must not cost him the walk
      await before; const from = now();
      for (let i = 0; now() - from < LATE; i++) { const t = await ticket(); if (t) return t.night === walk.night ? { t, at: now() } : undefined; if (!there()) return undefined; await rest(Math.min(8000, 700 * 2 ** i)); }
      return undefined;
    }
    going = { walk, ticket: fresh ? Promise.resolve(fresh) : get(), marks: [], marked: 0, since };
  }
  /** The server lets nobody walk faster than time goes by, counted from the ticket. When that came late he has been walking for longer than the server knows: then we wait until it is as far. */
  const caughtUp = (at: number, steps: number): Promise<void> => rest(at + steps / TIME.steps * 1000 - (TIME.early - 0.5) * 1000 - now());
  function mark(pause?: boolean): void {
    const g = going; if (!g || g.walk.ending || g.marks.length >= 20) return;
    const { steps, touches } = g.walk, bytes = toBytes(touches)!; g.marked = steps;
    g.marks.push((async () => {
      const k = await g.ticket; if (!k) return undefined; await caughtUp(k.at, steps); const form = { ticket: k.t.ticket, steps, bytes: bytes.length, tape: await hash(bytes), ...(pause && { pause }) };
      for (let i = 0; i < 4; i++) { const a = await post<{ mark: string }>('mark', form); if (a && !('error' in a)) return a.mark; if (a) return undefined; await rest(Math.min(8000, 700 * 2 ** i)); } // without it a walk of more than five minutes does not count
      return undefined;
    })());
  }
  function ends(walk: Walk, done: (o: Outcome) => void): void {
    const g = going!, metres = walk.ending!.metres, best = mine()?.metres ?? 0, alone = (why: 'offline' | 'notBetter' | 'refused', error?: Refused): void => { done({ state: 'alone', metres, why, ...(error && { error }) }); };
    if (metres <= best + (level === 'slow' && best ? STEPS_MORE : 0)) { alone('notBetter'); return; }
    const sent = (async () => { // every walk by itself: one that has to wait does not hold up the next, which would then be too late as well
      const k = await g.ticket; if (!k) { alone('offline'); return; }
      const { t } = k, marks = (await Promise.all(g.marks)).filter(m => m !== undefined), form = { ticket: t.ticket, steps: walk.steps, touches: walk.touches, marks, hint: metres, roll: kept.roll }; let seen: string | undefined;
      await caughtUp(k.at, walk.steps);
      for (let i = 0, since = now(); now() - since < HOUR && i < 12; i++) {
        const a = await post<Ended>('end', { ...form, ...(seen && { seen }) }, LONG);
        if (a && !('error' in a)) {
          if (a.ticket) spare = { t: a.ticket, at: now() };
          if (a.state !== 'held' && !((mine()?.metres ?? 0) > a.metres && kept.night === t.night)) keep({ rules: RULES, night: t.night, metres: a.metres, rank: a.rank, by: a.by, ...(a.state === 'shown' && { told: form.roll }) });
          near.set('tonight', { list: 'tonight', rank: a.rank, out: a.out, around: a.around }); for (const l of lists.values()) l.at = -Infinity; // the lists that are here do not know of it yet
          changed(); done({ ...a, night: t.night }); void tell(); return;
        }
        if (a && a.error !== 'busy') { if (a.error === 'closed' && a.seen) seen = a.seen; alone('refused', a.error); return; }
        seen = a?.seen ?? seen; if (!seen && i > 4) break; // nobody has heard of it, and it is too late now
        await rest(seen ? 1000 * (a?.again ?? 30) * (1 + random()) : Math.min(8000, 700 * 2 ** i));
      }
      alone('offline');
    })().catch(() => alone('offline'));
    owed = undefined; void g.ticket.then(k => { if (k && k.at - g.since > (TIME.early - 0.5) * 1000) { const o = sent.finally(() => { if (owed === o) owed = undefined; }); owed = o; } }); // the next ticket only when this walk is over for the server too
  }
  /** What he is called now: the server has to know as soon as he lies anywhere, tonight or before. Asked again until it does; of several names in a row the last one counts. */
  function tell(): Promise<void> {
    return telling ??= (async () => { for (let i = 0; i < 4 && kept.night !== undefined && kept.told !== kept.roll && there(); i++) { const { roll } = kept, t = await ticket(), a = t && await post<object>('name', { ticket: t.ticket, roll }); if (a && !('error' in a)) { keep({ told: roll }); near.clear(); for (const l of lists.values()) l.at = -Infinity; changed(); } else await rest(Math.min(8000, 1000 * 2 ** i)); } })().catch(() => {}).finally(() => { telling = undefined; });
  }

  async function list(which: Which): Promise<List | undefined> {
    const old = last(which), at = lists.get(which)?.at ?? -Infinity; if (old && now() - at < (level === 'open' ? FRESH : 10 * FRESH)) return old;
    return once(`list ${which}`, async () => {
      const a = await send<List>(which === 'tonight' ? `/v1/list/tonight/${RULES}` : `/v1/list/${which}`); if (!a || 'error' in a || !Array.isArray(a.top) || !Array.isArray(a.along)) return old;
      if (which === 'tonight') { shift = a.night - nightOf(now()); if (mine()) a.out = Math.max(a.out, near.get('tonight')?.out ?? 1); } // the server's list may be some seconds old
      await who().catch(() => {}); lists.set(which, { list: a, at: now() }); changed(); return a; // who: so that he can be told from the others
    });
  }
  function last(which: Which): List | undefined { const l = lists.get(which)?.list; return l && (which !== 'tonight' || l.night === night()) ? l : undefined; }

  return {
    get there() { return there(); }, get night() { return night(); }, get ends() { return nightBegins(night() + 1 - shift); }, get best() { return mine(); }, get id() { return mineIs; },
    play(done = () => {}) {
      const game = createShared(night, { letters, begins, ends: w => ends(w, done) }), step = game.step.bind(game);
      game.step = () => { step(); if (going && going.walk.steps - going.marked >= MARK) mark(); };
      return game;
    },
    paused: () => { if (going?.still !== going?.walk.steps) { mark(true); if (going) going.still = going.walk.steps; } }, resumed: () => { if (going && going.still === going.walk.steps) { mark(); going.still = undefined; } }, // a phone may tell of one pause twice
    async name() { return who().then(({ kid }) => nameOf(kid, kept.roll), () => nameOf('nobody', kept.roll)); },
    async rename() {
      keep({ roll: Math.floor(random() * ROLLS) }); changed(); void tell(); // and at once, wherever he lies already
      return this.name();
    },
    list, last,
    async around(which) { return once(`around ${which}`, async () => { const a = await post<Around>('around', { list: which, rules: RULES }); if (!a || 'error' in a) return near.get(which); near.set(which, a); if (which === 'tonight' && a.rank && mine()) keep({ rank: a.rank }); void tell(); changed(); return a; }); },
    sleepers() { const l = last('tonight'), all = new Map([...(l ? [...l.top, ...l.along] : []), ...(l ? near.get('tonight')?.around ?? [] : [])].filter(s => s.id !== mineIs).map(s => [s.id, s])); return [...all.values()].sort((a, b) => a.metres - b.metres); }, // he is not one of the others, whatever he was called and wherever he lay when the list was made
    async watch(which, { id }) {
      if (which === 'week') return undefined;
      const seen = await once(`walk ${id}`, () => send<Watched>(which === 'ever' ? `/v1/walk/ever/${id}` : `/v1/walk/${night()}.${RULES}/${id}`)); if (!seen || 'error' in seen || seen.rules !== RULES) return undefined;
      const show = createShow(seen); return show && { show, seen };
    },
    async forget() {
      const t = await ticket(), a = t && await post<object>('forget', { ticket: t.ticket }); if (!a || 'error' in a) return false;
      try { await keys.drop(); store?.removeItem(PLACE); } catch { /* then a new one is made over it */ }
      me = undefined; mineIs = undefined; kept = { roll: 0 }; spare = undefined; near.clear(); lists.clear(); changed(); return true;
    },
  };
}
/** His place on a list that he may not be on himself, from his metres. */
export const rankOn = (l: List, metres: number): number => { const i = Math.min(l.least.length - 1, Math.floor(metres / 10)); return metres / 10 >= l.least.length ? 1 : Math.max(1, (l.least[i + 1] ?? 0) + 1); };

async function hash(data: string | Uint8Array): Promise<string> { return toText(new Uint8Array(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data)))).slice(0, 22); } // as in server/crypto.ts
function storage(): Storage | undefined { try { return globalThis.localStorage; } catch { return undefined; } }
function readKept(store?: Storage): Kept {
  try { const k = JSON.parse(store?.getItem(PLACE) ?? 'null') as Partial<Kept> | null, whole = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0; if (k && whole(k.roll) && k.roll <= ROLLS) return { roll: Math.floor(k.roll), ...(whole(k.told) && { told: k.told }), ...(typeof k.by === 'string' && { by: k.by }), ...(whole(k.rules) && { rules: k.rules }), ...(whole(k.night) && whole(k.metres) && { night: k.night, metres: k.metres, rank: whole(k.rank) ? k.rank : undefined }) }; } catch { /* not one of ours */ }
  return { roll: 0 };
}

const KIND = { name: 'ECDSA', namedCurve: 'P-256' } as const;
/**
 * The key is made on the phone and stays there. IndexedDB keeps it as a thing that can sign and cannot be read, not even by this app.
 * Where that is not to be had it lies in localStorage, where it can be read by whoever has the phone open anyway; and where nothing is kept, it lasts until the app is closed, and he is somebody else the next time.
 */
export function createKeys(store: Storage | undefined, db: IDBFactory | undefined = globalThis.indexedDB): Keys {
  const PLAIN = 'hik.key';
  const inside = <T>(how: IDBTransactionMode, what: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => new Promise((good, bad) => {
    if (!db) { bad(new Error('none')); return; }
    const open = db.open('hik', 1); open.onupgradeneeded = () => { open.result.createObjectStore('keys'); }; open.onerror = open.onblocked = () => bad(open.error ?? new Error('blocked'));
    open.onsuccess = () => { const t = open.result.transaction('keys', how), q = what(t.objectStore('keys')); t.oncomplete = () => { open.result.close(); good(q.result); }; t.onerror = t.onabort = () => { open.result.close(); bad(t.error ?? new Error('aborted')); }; };
  });
  const make = (open: boolean): Promise<CryptoKeyPair> => crypto.subtle.generateKey(KIND, open, ['sign', 'verify']) as Promise<CryptoKeyPair>;
  return {
    async get() {
      try {
        const old = await inside<CryptoKeyPair | undefined>('readonly', s => s.get('me')); if (old?.privateKey) return old;
        const pair = await make(false); await inside('readwrite', s => s.put(pair, 'me')); const back = await inside<CryptoKeyPair | undefined>('readonly', s => s.get('me')); if (back?.privateKey) return back;
      } catch { /* some cannot keep a key like that */ }
      try {
        const old = JSON.parse(store?.getItem(PLAIN) ?? 'null') as JsonWebKey | null;
        if (old) { const { d: _, key_ops: __, ...open } = old; return { privateKey: await crypto.subtle.importKey('jwk', old, KIND, true, ['sign']), publicKey: await crypto.subtle.importKey('jwk', open, KIND, true, ['verify']) }; }
      } catch { /* not whole */ }
      const pair = await make(true); try { store?.setItem(PLAIN, JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey))); } catch { /* until the app is closed */ }
      return pair;
    },
    async drop() { try { store?.removeItem(PLAIN); await inside('readwrite', s => s.delete('me')); } catch { /* there was none */ } },
  };
}
