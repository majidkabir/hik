// Walks a walk again, and has a look at the thumb. It keeps nothing. In an object of its own, so that a long walk never holds up the lists.
import type { Ending, Rerun, Rerunning } from '../src/core/referee';
import type { Look } from '../src/core/referee';
import type { Answer, Host, Thing } from './host';
import { BOOKS, type Referee } from './rules';

/** `others`: tapes that could be seen on the board, for whoever would be among the first ten. `go`: so many steps now; it may be asked for again. */
export interface Job { id: string; night: number; rules: number; touches: string; steps: number; strict: boolean; others: string[]; go: number }
export interface Done { done: boolean; step: number; end?: Rerun; look?: Look }
interface Work { job: Job; walk: Rerunning; look(): Look; since: number }

const MOST = 32, OLD = 120_000; // walks under way; ms after which nobody will come back for one
export function createReplay(host: Host): Thing {
  const works = new Map<string, Work>(), streets = new Map<number, ReturnType<Referee['keepStreets']>>();
  function begin(job: Job): Work {
    const book = BOOKS[job.rules]!, hands = book.watchHands(job.strict); // the rules are looked up at the door
    if (!streets.has(job.rules)) streets.set(job.rules, book.keepStreets());
    return { job, walk: book.startRerun(job.night, job.rules, job.touches, job.steps, streets.get(job.rules), hands.watch), since: host.now(), look: () => {
      const look = hands.look(), mine = book.read(book.toBytes(job.touches)!)!;
      for (const o of job.others) { const other = book.toBytes(o), list = other && book.read(other); if (!list) continue; const same = book.isCopy(mine, list); if (same > (look.numbers.copied ?? 0)) look.numbers.copied = same; }
      if ((look.numbers.copied ?? 0) > book.HANDS.copied.part) look.reasons.push('copied');
      return look;
    } };
  }
  function go(job: Job): Done {
    const work = works.get(job.id) ?? begin(job); works.delete(job.id);
    for (const [id, w] of works) if (works.size >= MOST || host.now() - w.since > OLD) works.delete(id);
    const end = work.walk.go(job.go);
    if (!end) { works.set(job.id, work); return { done: false, step: work.walk.step }; }
    return { done: true, step: work.walk.step, end, look: end.ok ? work.look() : undefined };
  }
  return { ask: async (_, data): Promise<Answer> => ({ data: go(data as Job), level: 'open' }), async ring() {} };
}

export type Judged = { ok: true; ending: Ending; look: Look } | { ok: false; why: string };
/** Has a walk walked again. If the place cannot do so many steps in one go it fails, and is asked for fewer. */
export function createJudge(host: Host, replays: number, slice: number): { judge(job: Omit<Job, 'go' | 'id'>): Promise<Judged | 'busy'>; readonly busy: number; readonly asked: number; readonly slice: number } {
  const under = Array.from({ length: Math.max(1, replays) }, () => 0); let n = 0, asked = 0, most = slice;
  return {
    get busy() { return under.reduce((a, b) => a + b); }, get asked() { const a = asked; asked = 0; return a; }, get slice() { return most; },
    async judge(job) {
      const at = under.indexOf(Math.min(...under)), id = `${job.night}.${host.now()}.${++n}`; under[at]!++;
      try {
        for (let tries = 0, step = 0; tries < 6;) {
          let done: Done;
          try { asked++; done = (await host.ask('replay', String(at), 'go', { ...job, id, go: most })).data as Done; }
          catch { tries++; if (most > 100) most = Math.ceil(most / 8); step = 0; continue; }
          if (done.done) return done.end!.ok ? { ok: true, ending: { metres: done.end!.metres, by: done.end!.by, kind: done.end!.kind }, look: done.look! } : { ok: false, why: done.end!.why };
          if (done.step <= step) tries++; // it was forgotten in between, and began again
          step = done.step;
        }
        return 'busy';
      } finally { under[at]!--; }
    },
  };
}
