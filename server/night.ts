// One night on one street: who lies where. One object for each night and version of the rules. It takes a walk only after walking it again, and shows nobody whose walk it has not walked.
import type { Around, Ended, Level, List, No, Watched } from '../src/app/board-wire';
import { nameOf, TIME } from '../src/app/board-wire';
import { nightBegins } from '../src/core/shared';
import { hash, idOf } from './crypto';
import type { Answer, Host, Settings, Thing, Row } from './host';
import { createPages } from './pages';
import { createOrder, type Standing } from './order';
import { createJudge } from './replay';

/** The end of a walk, as the door hands it on: signature, ticket and clock are in order. `hint`: how far the phone thinks it was. Nobody is ever shown that number. */
export interface Offer { kid: string; roll: number; nonce: string; issued: number; steps: number; touches: string; hint: number; at: number }
/** What is told to the object for the week and for ever. */
export interface News { kid: string; id: string; roll: number; metres: number; by: string; steps: number; touches: string; at: number }
export interface Held { metres: number; by: string; steps: number; touches: string; reasons: string[]; numbers: Record<string, number>; at: number }

/** A walk of tonight that has been walked again: from its ticket to its end, ms. Nobody can be on two at once. `state`: what was said about it, in case the answer got lost. */
interface Done { from: number; to: number; nonce: string; steps: number; state?: Ended['state'] }
interface Person extends Standing { print: string; nonce: string; busy: number; held: number; wrong: number; out: boolean; changed: number; walks: Done[] }
const PUSH = 300_000, SOON = 20_000, KEEPS = 9 * 86_400_000, FRESH = 5000, BATCH = 400; // ms: news for the week and for ever, at the latest, and at most so often while the day still allows it; until the night is thrown away; a list is made again. People in one piece of news
const WRONG = 3;                    // walks that do not end as the phone said, and this phone is out for tonight
const LOST = 500;                   // walks that did not count, written down in a night: enough to see what is wrong, and no way to fill the place
const PRINTED = 16;                 // touches: the same ones by chance? Not so many

export function createNight(name: string, host: Host, settings: Settings): Thing {
  const [night, rules] = name.split('.').map(Number) as [number, number], { sql } = host, ends = nightBegins(night + 1), over = ends + KEEPS;
  sql.run('CREATE TABLE IF NOT EXISTS people (kid TEXT PRIMARY KEY, id TEXT, roll INTEGER, metres REAL, fell TEXT, steps INTEGER, touches TEXT, at INTEGER, print TEXT, nonce TEXT, busy INTEGER, held TEXT, out INTEGER, changed INTEGER) WITHOUT ROWID');
  sql.run('CREATE INDEX IF NOT EXISTS lately ON people (changed)');
  sql.run('CREATE TABLE IF NOT EXISTS lost (at INTEGER, id TEXT, why TEXT, steps INTEGER, hint REAL, behind REAL)');
  sql.run('CREATE TABLE IF NOT EXISTS notes (what TEXT PRIMARY KEY, n REAL) WITHOUT ROWID');
  const people = new Map<string, Person>(), ids = new Map<string, string>(), prints = new Map<string, string>(), under = new Map<string, { nonce: string; steps: number; answer: Promise<Ended | No> }>(), watched = new Set<string>();
  const note = (what: string): number => Number(sql.all('SELECT n FROM notes WHERE what = ?', what)[0]?.n ?? 0);
  let pushed = note('pushed'), tenth = note('tenth'), level: Level = 'open', rung = 0, made: { list: List; at: number } | undefined, stale = true, told = -Infinity;
  const tally = { requests: 0, objects: 0 };
  const pages = createPages<Omit<Person, 'walks'>>(sql, k => { const p = people.get(k); return p && { ...p, walks: undefined }; }); for (const p of pages.load()) keep({ ...p, walks: [] }); // everybody as at the last news, and who has changed since
  for (const r of sql.all('SELECT kid, id, roll, metres, fell, at, print, nonce, busy, json_extract(held, \'$.metres\') AS held, out, changed FROM people WHERE changed > ?', pushed)) keep(personOf(r));
  const order = createOrder([...people.values()].filter(p => p.metres > 0 && !p.out)), judge = createJudge(host, settings.replays, settings.slice);
  function personOf(r: Row): Person { return { kid: r.kid as string, id: r.id as string, roll: r.roll as number, metres: r.metres as number, by: r.fell as string, at: r.at as number, print: r.print as string, nonce: r.nonce as string, busy: r.busy as number, held: Number(r.held ?? 0), wrong: 0, out: !!r.out, changed: r.changed as number, walks: [] }; }
  function keep(p: Person): void { people.set(p.kid, p); ids.set(p.id, p.kid); if (p.print) prints.set(p.print, p.kid); }
  /** Somebody lies further than before: the week and for ever hear of it at once, but not more often than SOON. Whoever looks there after his walk wants to see it. */
  function tellSoon(): void { ringAt(level === 'open' ? Math.max(host.now(), told + SOON) : host.now() + PUSH); }
  function ringAt(at: number): void { if (rung && rung <= at) return; rung = at; host.alarm(at); }

  async function offer(o: Offer): Promise<Ended | No> {
    let p = people.get(o.kid);
    if (p?.out) return { error: 'out' };
    const now = under.get(o.kid); if (now) return now.nonce === o.nonce && now.steps === o.steps ? now.answer : { error: 'busy', again: 2 }; // he asks again because it took long; or two of his walks arrive together, one after the other then
    const again = p?.walks.find(w => w.nonce === o.nonce); if (p && again?.state && again.steps === o.steps) return ended(p, again.state); // the answer got lost on its way
    if (again || p?.nonce === o.nonce) return { error: 'twice' };
    const to = Math.min(o.at, o.issued + o.steps / TIME.steps * 1000); // a ticket that came late does not make the walk end later than it did
    if (p && (p.walks.length ? p.walks.some(w => Math.min(w.to, to) - Math.max(w.from, o.issued) > TIME.early * 1000) : o.issued + TIME.early * 1000 < p.busy)) return { error: 'two' };
    if (p && o.hint <= p.metres) return ended(p, 'known');
    if (judge.busy >= settings.replays * 6) return { error: 'busy', again: 10 + Math.ceil(judge.busy / settings.replays) };
    const answer = judged(o, to); under.set(o.kid, { nonce: o.nonce, steps: o.steps, answer });
    try { return await answer; } finally { under.delete(o.kid); }
  }
  async function judged(o: Offer, to: number): Promise<Ended | No> {
    const job = { night, rules, touches: o.touches, steps: o.steps }, matters = (m: number): boolean => m >= order.at(10) || (tenth > 0 && m >= tenth);
    let strict = matters(o.hint), result = await judge.judge({ ...job, strict, others: strict ? seenOnes(o.kid) : [] });
    if (result !== 'busy' && result.ok && !strict && matters(result.ending.metres)) { strict = true; result = await judge.judge({ ...job, strict, others: seenOnes(o.kid) }); } // he had said less, so as not to be looked at
    if (result === 'busy') return { error: 'busy', again: 30 };
    const p: Person = people.get(o.kid) ?? { kid: o.kid, id: await idOf(o.kid), roll: o.roll, metres: 0, by: '', at: 0, print: '', nonce: '', busy: 0, held: 0, wrong: 0, out: false, changed: 0, walks: [] };
    const walk: Done = { from: o.issued, to, nonce: o.nonce, steps: o.steps }; if (!p.walks.length && p.busy) p.walks.push({ from: 0, to: p.busy, nonce: p.nonce, steps: 0 }); // it was put away in between, and only knows when the last one ended
    p.walks = [...p.walks, walk].slice(-30); p.nonce = o.nonce; p.busy = Math.max(p.busy, to); keep(p);
    if (!result.ok || Math.abs(result.ending.metres - o.hint) > 0.001) { if (++p.wrong >= WRONG) { p.out = true; order.drop(p.kid); stale = true; write(p); } }
    if (!result.ok) return { error: 'wrong' };
    const { ending, look } = result, print = await hash(o.touches), whose = prints.get(print);
    if (p.out) return { error: 'out' };
    if (whose && whose !== p.kid && (look.numbers.touches ?? 0) >= PRINTED && !look.reasons.includes('copied')) look.reasons.push('copied');
    if (look.reasons.length) {
      if (ending.metres > p.held) { p.held = ending.metres; hold(p, { ...ending, steps: o.steps, touches: o.touches, reasons: look.reasons, numbers: look.numbers, at: host.now() }); }
      walk.state = 'held';
      return { ...ended(p, 'held'), metres: ending.metres, by: ending.by };
    }
    if (ending.metres > p.metres) { Object.assign(p, { metres: ending.metres, by: ending.by, at: host.now(), print, roll: o.roll }); show(p, o.steps, o.touches); }
    walk.state = 'shown';
    return ended(p, 'shown');
  }
  const ended = (p: Person, state: Ended['state']): Ended => ({ state, metres: p.metres, by: p.by, rank: order.rank(p.kid), out: order.size, around: order.around(p.kid) });
  /** The walks of others that can be seen, and so copied. */
  function seenOnes(kid: string): string[] {
    return [...new Set([...order.first(20).map(p => p.kid), ...watched])].filter(k => k !== kid).slice(0, 40).flatMap(k => sql.all('SELECT touches FROM people WHERE kid = ?', k).map(r => r.touches as string)).filter(t => t);
  }
  function show(p: Person, steps: number, touches: string): void {
    p.changed = host.now(); keep(p); order.put(p); stale = true;
    sql.run('INSERT INTO people (kid, id, roll, metres, fell, steps, touches, at, print, nonce, busy, out, changed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?) ON CONFLICT (kid) DO UPDATE SET roll = excluded.roll, metres = excluded.metres, fell = excluded.fell, steps = excluded.steps, touches = excluded.touches, at = excluded.at, print = excluded.print, nonce = excluded.nonce, busy = excluded.busy, changed = excluded.changed',
      p.kid, p.id, p.roll, p.metres, p.by, steps, touches, p.at, p.print, p.nonce, p.busy, p.changed);
    tellSoon();
  }
  function write(p: Person): void {
    p.changed = host.now(); tellSoon();
    sql.run('INSERT INTO people (kid, id, roll, metres, fell, steps, touches, at, print, nonce, busy, out, changed) VALUES (?, ?, ?, 0, \'\', 0, \'\', 0, \'\', ?, ?, ?, ?) ON CONFLICT (kid) DO UPDATE SET roll = excluded.roll, nonce = excluded.nonce, busy = excluded.busy, out = excluded.out, changed = excluded.changed', p.kid, p.id, p.roll, p.nonce, p.busy, Number(p.out), p.changed);
  }
  function hold(p: Person, held: Held): void { write(p); sql.run('UPDATE people SET held = ? WHERE kid = ?', JSON.stringify(held), p.kid); }
  const heldOf = (kid: string): Held | undefined => { const h = sql.all('SELECT held FROM people WHERE kid = ?', kid)[0]?.held; return typeof h === 'string' ? JSON.parse(h) as Held : undefined; };

  const answers: Record<string, (data: never) => unknown> = {
    offer,
    list(): List { if (!made || (stale && host.now() - made.at > FRESH)) { made = { list: order.list('tonight', night, rules, ends), at: host.now() }; stale = false; } return made.list; },
    around: ({ kid }: { kid: string }): Around => ({ list: 'tonight', rank: order.rank(kid), out: order.size, around: order.around(kid) }),
    watch({ id }: { id: string }): Watched | No {
      const kid = ids.get(id), p = kid && people.get(kid); if (!p || !order.rank(p.kid)) return { error: 'nowhere' };
      const [r] = sql.all('SELECT steps, touches FROM people WHERE kid = ?', p.kid); if (watched.size < 200) watched.add(p.kid);
      return { night, rules, steps: r!.steps as number, touches: r!.touches as string, metres: p.metres, by: p.by, name: nameOf(p.kid, p.roll) };
    },
    name({ kid, roll }: { kid: string; roll: number }) { const p = people.get(kid); if (p && p.roll !== roll) { p.roll = roll; if (order.rank(kid)) { order.put(p); stale = true; } write(p); } return {}; },
    forget({ kid }: { kid: string }) { const p = people.get(kid); if (p) { order.drop(kid); people.delete(kid); ids.delete(p.id); prints.delete(p.print); watched.delete(kid); stale = true; made = undefined; sql.run('DELETE FROM people WHERE kid = ?', kid); pages.save([kid]); } return {}; },
    // for the owner
    held: () => [...people.values()].filter(p => p.held > 0).slice(0, 100).map(p => { const h = heldOf(p.kid)!; return { id: p.id, name: nameOf(p.kid, p.roll), shown: p.metres, ...h }; }),
    async let({ id }: { id: string }) {
      const kid = ids.get(id), p = kid ? people.get(kid) : undefined, h = p && heldOf(p.kid); if (!p || !h) return { error: 'nowhere' };
      p.held = 0; if (h.metres > p.metres) { Object.assign(p, { metres: h.metres, by: h.by, at: h.at, print: await hash(h.touches) }); show(p, h.steps, h.touches); }
      sql.run('UPDATE people SET held = NULL WHERE kid = ?', p.kid); write(p); return {};
    },
    drop({ id }: { id: string }) { const kid = ids.get(id), p = kid ? people.get(kid) : undefined; if (!p) return { error: 'nowhere' }; p.out = true; order.drop(p.kid); stale = true; write(p); return {}; },
    async measure({ touches, steps }: { touches: string; steps: number }) { const from = host.now(), result = await judge.judge({ night, rules, touches, steps, strict: false, others: [] }), ms = host.now() - from; return { ms, slice: judge.slice, result }; },
    /** A walk that did not count, and why: so that somebody whose best one is missing can be told. The last ones only, without the walk itself. */
    async lost({ kid, why, steps, hint, behind }: { kid: string; why: string; steps: number; hint: number; behind: number }) { const n = note('lost') + 1; if (n <= LOST) { sql.run('INSERT INTO lost VALUES (?, ?, ?, ?, ?, ?)', host.now(), await idOf(kid), why, steps, hint, behind); sql.run('INSERT OR REPLACE INTO notes VALUES (\'lost\', ?)', n); } return {}; },
    losses: () => sql.all('SELECT * FROM lost ORDER BY at DESC LIMIT 100'),
    state: () => ({ night, rules, people: people.size, shown: order.size, busy: judge.busy, slice: judge.slice, tenth, level }),
  };

  /** News for the week and for ever, in pieces. What was pushed and what was not can be told from the times, also after the object was away. */
  async function push(): Promise<void> {
    told = host.now();
    const list = sql.all('SELECT kid, id, roll, metres, fell, steps, touches, at, out, changed FROM people WHERE changed > ? ORDER BY changed LIMIT ?', pushed, BATCH), last = list.at(-1)?.changed as number | undefined;
    const news = list.filter(r => (r.metres as number) > 0 || r.out).map((r): News & { out: boolean } => ({ kid: r.kid as string, id: r.id as string, roll: r.roll as number, metres: r.metres as number, by: r.fell as string, steps: r.steps as number, touches: r.touches as string, at: r.at as number, out: !!r.out }));
    const counts = { requests: tally.requests, objects: tally.objects + judge.asked, rows: sql.rows() }; tally.requests = tally.objects = 0;
    const { data, level: now } = await host.ask('ever', 'ever', 'news', { night, rules, news, counts }); level = now;
    const { out, tenth: t } = data as { out: string[]; tenth: number }; if (t !== tenth) { tenth = t; sql.run('INSERT OR REPLACE INTO notes VALUES (\'tenth\', ?)', t); }
    for (const kid of out) { const p = people.get(kid); if (p && !p.out) { p.out = true; order.drop(kid); stale = true; write(p); } }
    if (last === undefined) return;
    pushed = list.length === BATCH ? last - 1 : last; pages.save(list.map(r => r.kid as string)); sql.run('INSERT OR REPLACE INTO notes VALUES (\'pushed\', ?)', pushed); // the same moment may go on in the next piece
    if (list.length === BATCH) ringAt(host.now() + 1000); else if ([...people.values()].some(p => p.changed > pushed)) tellSoon();
  }
  if ([...people.values()].some(p => p.changed > pushed)) ringAt(host.now() + PUSH); // it was away in between, and does not know what the alarm was set to
  return {
    async ask(what, data, requests): Promise<Answer> {
      tally.requests += requests; tally.objects++;
      if (tally.requests > 500 || what === 'offer') ringAt(host.now() + PUSH); else if (!rung) ringAt(over);
      const answer = Object.hasOwn(answers, what) ? answers[what] : undefined; if (!answer) return { data: { error: 'nowhere' }, level };
      return { data: await answer(data as never), level };
    },
    async ring() {
      rung = 0;
      if (host.now() >= over) { host.wipe(); return; }
      try { await push(); } catch { ringAt(host.now() + 5 * PUSH); } // it will be told later
      if (!rung) ringAt(over);
    },
  };
}
