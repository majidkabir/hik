// Whole evenings on a phone, with the networks that there are: the best walk of the evening has to be on the board at its end, whatever got lost, came late or hung.
import { appendFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { createBoard, type Outcome } from '../../src/app/board';
import { createBot, PRACTISED } from '../../src/core/bot';
import { createRandom } from '../../src/core/random';
import { town } from './phone';
vi.spyOn(console, 'error').mockImplementation(() => {});
// What takes real time, the sums of the signatures, may not let the simulated time run on
let sums = 0;
for (const what of ['sign', 'verify', 'digest', 'importKey', 'exportKey', 'generateKey'] as const) { const real = crypto.subtle[what].bind(crypto.subtle) as (...a: unknown[]) => Promise<unknown>; vi.spyOn(crypto.subtle, what as 'sign').mockImplementation((async (...a: unknown[]) => { sums++; try { return await real(...a); } finally { sums--; } }) as never); }
// everything in one simulated time: requests take time, timers run in order, frames may stutter
type Job = { at: number; run: () => void };
async function evening(seed: number, o: { delay: number; lost: number; stutter: number; hang?: number; pause?: number; quick?: boolean }) {
  const t = town(), r = createRandom(seed), jobs: Job[] = [], m = new Map<string, string>(), store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } } as unknown as Storage;
  const later = (ms: number, run: () => void) => { jobs.push({ at: t.clock.now + ms, run }); };
  const flush = async () => { for (let calm = 0; calm < 4;) { await new Promise(q => setImmediate(q)); calm = sums ? 0 : calm + 1; } };
  const due = async () => { for (;;) { jobs.sort((a, b) => a.at - b.at); if (!jobs.length || jobs[0]!.at > t.clock.now) return; jobs.shift()!.run(); await flush(); } };
  const fetcher = (url: string, init?: RequestInit) => new Promise<Response>((good, bad) => {
    init?.signal?.addEventListener('abort', () => bad(new Error('abort')));
    const d = o.delay * (0.5 + r()), gone = r() < o.lost, slow = o.hang && r() < 0.15 ? o.hang : 0;
    later(d, () => { if (gone) { bad(new Error('net')); return; } const { signal: _, ...rest } = init ?? {}; void t.server.fetch(new Request(url, rest as RequestInit), '192.0.2.1').then(a => later(d + slow, () => good(a))); });
  });
  const done: (Outcome & { metresWalked?: number })[] = [], board = createBoard({ address: 'http://board', now: () => t.clock.now, store, wait: (ms, then) => later(ms, then), fetch: fetcher as never }), g = board.play(x => done.push(x));
  let best = 0, ends: number[] = [];
  for (let go = 0; go < 6; go++) {
    const walk = g.walk, bot = createBot(g, PRACTISED, seed * 100 + go), stop = 2000 + 4000 * go; let tick = 0;
    while (!walk.ending) { if (walk.steps < stop) bot.play(); else if (g.run.finger) g.release(); g.step(); g.drainEvents(); t.clock.now += 1000 / 120; if (r() < o.stutter / 120) t.clock.now += 200 + 400 * r(); if (o.pause && go % 2 && walk.steps === 1500) { board.paused(); const until = t.clock.now + o.pause; await flush(); while (t.clock.now < until) { t.clock.now += 100; if (jobs.length) await due(); } (board as { resumed?(): void }).resumed?.(); } if (tick++ % 12 === 0) { await flush(); await due(); } }
    ends.push(walk.ending!.metres); best = Math.max(best, walk.ending!.metres);
    const rest = t.clock.now + (o.quick ? 700 : 4000); while (t.clock.now < rest) { t.clock.now += 50; await due(); await flush(); } g.restart();
  }
  for (let i = 0; i < 900 && done.length < 6; i++) { t.clock.now += 200; await due(); await flush(); }
  const kept = board.best?.metres ?? 0; return { ok: Math.abs(kept - best) < 0.02, best: +best.toFixed(1), kept: +kept.toFixed(1), said: done.map(d => d.state === 'alone' ? `${d.why}${d.error ? ':' + d.error : ''}` : d.state).join(' '), ends: ends.map(e => Math.round(e)).join(' ') };
}
const N = Number(process.env.EVENINGS ?? 2);
const KINDS: Record<string, Parameters<typeof evening>[1]> = {
  'a good network': { delay: 80, lost: 0, stutter: 0 }, 'again at once': { delay: 150, lost: 0, stutter: 0, quick: true }, 'a slow one': { delay: 2500, lost: 0, stutter: 0, quick: true }, 'a very slow one': { delay: 4000, lost: 0, stutter: 0 },
  'one request in seven gets lost': { delay: 200, lost: 0.15, stutter: 0 }, 'some answers hang': { delay: 200, lost: 0, stutter: 0, hang: 12_000 }, 'pictures that stutter': { delay: 150, lost: 0, stutter: 0.1 }, 'a pause of 45 seconds': { delay: 150, lost: 0, stutter: 0, pause: 45_000 }, 'the telephone rings': { delay: 150, lost: 0, stutter: 0, pause: 600_000 },
};
for (const [name, how] of Object.entries(KINDS)) it(name, async () => {
  const bad: unknown[] = []; for (let seed = 1; seed <= N; seed++) { const e = await evening(seed, how); if (!e.ok) bad.push({ seed, ...e }); }
  if (process.env.EVENINGS) appendFileSync('/tmp/ev.txt', `${name.padEnd(32)} kept in ${N - bad.length} of ${N}  ${JSON.stringify(bad[0] ?? '')}\n`);
  expect(bad).toEqual([]);
}, 600_000);
