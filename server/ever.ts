// The week and for ever: one row for each person. It only hears of walks that a night has walked again. It also counts what the day has cost, because the free plan ends for everybody at once.
import type { Around, Level, List, Watched, Which } from '../src/app/board-wire';
import { nameOf } from '../src/app/board-wire';
import { firstNightOf, nightBegins, nightOf, weekOf } from '../src/core/shared';
import type { Answer, Host, Settings, Thing } from './host';
import type { News } from './night';
import { createOrder, type Order, type Standing } from './order';

/** nights: metres in each of the last nights, by `night.rules`. It is also how we know where to look when somebody wants to be forgotten. */
interface Person extends Standing { night: number; rules: number; nights: Record<string, number>; out: number; seen: number }
export interface Told { night: number; rules: number; news: (News & { out: boolean })[]; counts: { requests: number; objects: number; rows: number } }
const DAY = 86_400_000, FRESH = 10_000, KEPT = 10; // ms; nights in `nights`: as long as a night is kept
const FAR = 1000, GONE = 400, SHORT = 60;          // whoever is not among so many and has not come for so many nights is forgotten; everybody after so many
const OUTS = 3;                                    // nights on which a phone was shut out, and it is for good

export function createEver(host: Host, settings: Settings): Thing {
  const { sql } = host;
  sql.run('CREATE TABLE IF NOT EXISTS people (kid TEXT PRIMARY KEY, id TEXT, roll INTEGER, metres REAL, fell TEXT, at INTEGER, night INTEGER, rules INTEGER, steps INTEGER, touches TEXT, nights TEXT, out INTEGER, seen INTEGER) WITHOUT ROWID');
  sql.run('CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, requests INTEGER, objects INTEGER, rows INTEGER)');
  const people = new Map<string, Person>(), ids = new Map<string, string>(), made = new Map<Which, { list: List; at: number }>();
  for (const r of sql.all('SELECT kid, id, roll, metres, fell, at, night, rules, nights, out, seen FROM people')) {
    const p: Person = { kid: r.kid as string, id: r.id as string, roll: r.roll as number, metres: r.metres as number, by: r.fell as string, at: r.at as number, night: r.night as number, rules: r.rules as number, nights: JSON.parse(r.nights as string) as Record<string, number>, out: r.out as number, seen: r.seen as number };
    people.set(p.kid, p); ids.set(p.id, p.kid);
  }
  let day = Math.floor(host.now() / DAY), spent = countsOf(day), week = weekNow(), weekly!: Order, rung = 0, waiting = { requests: 0, objects: 0 };
  const ever = createOrder([...people.values()].filter(shows)); newWeek();
  function countsOf(d: number): { requests: number; objects: number; rows: number } { const [r] = sql.all('SELECT requests, objects, rows FROM days WHERE day = ?', d); return { requests: Number(r?.requests ?? 0), objects: Number(r?.objects ?? 0), rows: Number(r?.rows ?? 0) }; }
  function weekNow(): number { return weekOf(nightOf(host.now())); }
  function shows(p: Person): boolean { return p.metres > 0 && p.out < OUTS; }
  /** The best of each night of this week, added up, whichever rules it was walked with. */
  function sum(p: Person): number {
    const from = firstNightOf(week), best: Record<number, number> = {};
    for (const [key, m] of Object.entries(p.nights)) { const n = parseInt(key, 10); if (n >= from && n < from + 7) best[n] = Math.max(best[n] ?? 0, m); }
    return Object.values(best).reduce((a, b) => a + b, 0);
  }
  function ofWeek(p: Person): Standing { return { kid: p.kid, id: p.id, roll: p.roll, metres: sum(p), by: p.by, at: p.seen }; }
  function newWeek(): void { week = weekNow(); weekly = createOrder([...people.values()].filter(shows).map(ofWeek).filter(p => p.metres > 0)); made.clear(); }
  function level(): Level {
    const part = Math.max(...(['requests', 'objects', 'rows'] as const).map(k => (settings[k] ? (spent[k] + (k === 'rows' ? 0 : waiting[k])) / settings[k] : 0)));
    return part < 0.7 ? 'open' : part < 0.9 ? 'slow' : 'closed';
  }
  function place(p: Person): void {
    people.set(p.kid, p); ids.set(p.id, p.kid);
    if (shows(p)) ever.put(p); else ever.drop(p.kid);
    const w = ofWeek(p); if (shows(p) && w.metres > 0) weekly.put(w); else weekly.drop(p.kid);
  }
  function save(p: Person, tape?: News): void {
    const tail = [p.roll, p.metres, p.by, p.at, p.night, p.rules, JSON.stringify(p.nights), p.out, p.seen];
    if (tape) sql.run('INSERT INTO people (kid, id, roll, metres, fell, at, night, rules, nights, out, seen, steps, touches) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (kid) DO UPDATE SET roll = excluded.roll, metres = excluded.metres, fell = excluded.fell, at = excluded.at, night = excluded.night, rules = excluded.rules, nights = excluded.nights, out = excluded.out, seen = excluded.seen, steps = excluded.steps, touches = excluded.touches', p.kid, p.id, ...tail, tape.steps, tape.touches);
    else sql.run('UPDATE people SET roll = ?, metres = ?, fell = ?, at = ?, night = ?, rules = ?, nights = ?, out = ?, seen = ? WHERE kid = ?', ...tail, p.kid);
  }
  function news({ night, rules, news: list, counts }: Told): { out: string[]; tenth: number } {
    count(counts); const out: string[] = [], key = `${night}.${rules}`;
    for (const n of list) {
      const was = people.get(n.kid), p: Person = was ?? { kid: n.kid, id: n.id, roll: n.roll, metres: 0, by: '', at: 0, night, rules, nights: {}, out: 0, seen: 0 }, before = JSON.stringify([p.roll, p.metres, p.nights, p.out]);
      p.roll = n.roll;
      if (n.out) { if (p.nights[key] !== -1) { p.nights[key] = -1; p.out++; } } // that night does not count, and it is remembered
      else if (n.metres > (p.nights[key] ?? 0) && p.nights[key] !== -1) { p.nights[key] = n.metres; p.seen = n.at; }
      for (const k of Object.keys(p.nights)) if (parseInt(k, 10) <= night - KEPT) delete p.nights[k];
      const further = !n.out && n.metres > p.metres; if (further) Object.assign(p, { metres: n.metres, by: n.by, at: n.at, night, rules });
      if (p.out >= OUTS) out.push(p.kid);
      place(p);
      if (before !== JSON.stringify([p.roll, p.metres, p.nights, p.out]) || !was) save(p, further || !was ? n : undefined);
    }
    return { out, tenth: ever.at(10) };
  }
  function count(c: { requests: number; objects: number; rows: number }): void {
    const now = Math.floor(host.now() / DAY); if (now !== day) { day = now; spent = countsOf(day); }
    spent.requests += c.requests + waiting.requests; spent.objects += c.objects + waiting.objects + 1; spent.rows += c.rows + sql.written() + 1; waiting = { requests: 0, objects: 0 };
    sql.run('INSERT OR REPLACE INTO days VALUES (?, ?, ?, ?)', day, spent.requests, spent.objects, spent.rows);
  }
  /** Once a day: whoever has not been here for a long time. */
  function sweep(): void {
    const now = host.now(); sql.run('DELETE FROM days WHERE day < ?', day - 40);
    for (const p of [...people.values()]) { const nights = (now - p.seen) / DAY; if (nights > GONE || (nights > SHORT && (ever.rank(p.kid) ?? Infinity) > FAR && p.out < OUTS)) forget(p.kid); }
  }
  function forget(kid: string): void { const p = people.get(kid); if (!p) return; ever.drop(kid); weekly.drop(kid); people.delete(kid); ids.delete(p.id); made.clear(); sql.run('DELETE FROM people WHERE kid = ?', kid); }
  const orderOf = (which: Which): Order => { if (which === 'week') { if (week !== weekNow()) newWeek(); return weekly; } return ever; };

  const answers: Record<string, (data: never) => unknown> = {
    news,
    list({ which }: { which: 'week' | 'ever' }): List {
      const order = orderOf(which), old = made.get(which); if (old && host.now() - old.at < FRESH) return old.list;
      const night = nightOf(host.now()), list = order.list(which, night, 0, nightBegins(which === 'week' ? firstNightOf(week + 1) : night + 1)); made.set(which, { list, at: host.now() }); return list;
    },
    around: ({ kid, which }: { kid: string; which: 'week' | 'ever' }): Around => { const o = orderOf(which); return { list: which, rank: o.rank(kid), out: o.size, around: o.around(kid) }; },
    watch({ id }: { id: string }): Watched | { error: 'nowhere' } {
      const kid = ids.get(id), p = kid && people.get(kid); if (!p || !ever.rank(p.kid)) return { error: 'nowhere' };
      const [r] = sql.all('SELECT steps, touches FROM people WHERE kid = ?', p.kid);
      return { night: p.night, rules: p.rules, steps: r!.steps as number, touches: r!.touches as string, metres: p.metres, by: p.by, name: nameOf(p.kid, p.roll) };
    },
    name({ kid, roll }: { kid: string; roll: number }) { const p = people.get(kid); if (p && p.roll !== roll) { p.roll = roll; place(p); save(p); } return {}; },
    nights: ({ kid }: { kid: string }) => Object.keys(people.get(kid)?.nights ?? {}),
    forget: ({ kid }: { kid: string }) => { forget(kid); return {}; },
    state: () => ({ people: people.size, week, level: level(), spent }),
  };
  return {
    async ask(what, data, requests): Promise<Answer> {
      waiting.requests += requests; waiting.objects++;
      const now = Math.floor(host.now() / DAY); if (now !== day) { day = now; spent = countsOf(day); }
      if (waiting.requests > 500) count({ requests: 0, objects: 0, rows: 0 });
      if (!rung) { rung = host.now() + DAY; host.alarm(rung); }
      const answer = Object.hasOwn(answers, what) ? answers[what] : undefined; if (!answer) return { data: { error: 'nowhere' }, level: level() };
      return { data: await answer(data as never), level: level() };
    },
    async ring() { sweep(); rung = host.now() + DAY; host.alarm(rung); },
  };
}
