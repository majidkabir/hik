// Everybody in a few big rows. An object that wakes up needs to know all its people, and the free plan counts every row that is read: one row for each person would use up a day's allowance in a few hundred wakings.
import type { Sql } from './host';

export interface Pages<T> { load(): T[]; /** These have changed, or are gone: their pages are written again. */ save(kids: Iterable<string>): void }
/** `get`: somebody as he is now, or nothing if he is gone. */
export function createPages<T extends { kid: string }>(sql: Sql, get: (kid: string) => T | undefined, each = 1000): Pages<T> {
  sql.run('CREATE TABLE IF NOT EXISTS pages (n INTEGER PRIMARY KEY, text TEXT)');
  const pages: Set<string>[] = [], where = new Map<string, number>(); let open = 0; // open: before this one all are full
  const page = (n: number): Set<string> => { while (pages.length <= n) pages.push(new Set()); return pages[n]!; };
  return {
    load: () => sql.all('SELECT n, text FROM pages ORDER BY n').flatMap(r => { const list = JSON.parse(r.text as string) as T[], n = r.n as number; for (const p of list) { page(n).add(p.kid); where.set(p.kid, n); } return list; }),
    save(kids) {
      const touched = new Set<number>();
      for (const kid of kids) {
        let n = where.get(kid);
        if (!get(kid)) { if (n === undefined) continue; page(n).delete(kid); where.delete(kid); open = Math.min(open, n); touched.add(n); continue; }
        if (n === undefined) { while (page(open).size >= each) open++; n = open; page(n).add(kid); where.set(kid, n); }
        touched.add(n);
      }
      for (const n of touched) sql.run('INSERT OR REPLACE INTO pages VALUES (?, ?)', n, JSON.stringify([...page(n)].flatMap(k => get(k) ?? [])));
    },
  };
}
