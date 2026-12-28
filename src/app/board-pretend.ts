// A board without a server, for drawing the screens and for looking at pictures: the real src/app/board.ts, answered by made-up people. Nothing leaves the phone. Not for players: only behind an address-line switch.
import { CLUMSY, createBot, PRACTISED } from '../core/bot';
import { createRandom } from '../core/random';
import { createShared, nightBegins, RULES } from '../core/shared';
import { createBoard, type Board, type BoardOptions } from './board';
import { NAME_PARTS, type Ended, type List, type Sleeper, type Watched, type Which } from './board-wire';

const BY = ['bin', 'cone', 'kerb', 'lamp', 'barrier', 'ducks', 'jogger', 'hammock', 'washing', 'bikes'];
/** `people`: how many are out tonight. `slow`: seconds until an answer. `mood`: what the server is like. His own walks count at once, and are believed. */
export interface Pretend { people?: number; slow?: number; mood?: 'well' | 'away' | 'tired'; seed?: number }
export function createPretendBoard(o: BoardOptions = {}, { people = 47, slow = 0.3, mood = 'well', seed = 5 }: Pretend = {}): Board {
  const now = o.now ?? Date.now, mine = { night: 0, metres: 0, by: 'bin' };
  function crowd(which: Which, night: number): Sleeper[] {
    const r = createRandom(seed ^ night ^ which.length), far = which === 'tonight' ? 260 : which === 'week' ? 900 : 700, n = which === 'tonight' ? people : people * 4;
    return Array.from({ length: n }, (_, i): Sleeper => ({ id: `${which[0]}${String(i).padStart(11, '0')}`, name: [Math.floor(r() * NAME_PARTS[0]), Math.floor(r() * NAME_PARTS[1])], metres: Math.floor(100 * (6 - far * Math.log(1 - r() * 0.98) * 0.5)) / 100, by: BY[Math.floor(r() * BY.length)]!, rank: 0 }));
  }
  const him = (metres: number, by: string): Sleeper => ({ id: 'me-me-me-me-', name: [3, 7], metres: Math.floor(metres * 100) / 100, by, rank: 0 });
  function order(which: Which, night: number): Sleeper[] { return [...crowd(which, night), ...(mine.metres && mine.night === night ? [him(mine.metres, mine.by)] : [])].sort((a, b) => b.metres - a.metres).map((s, i) => ({ ...s, rank: i + 1 })); }
  function list(which: Which, night: number): List { const all = order(which, night); return { list: which, night, rules: RULES, ends: nightBegins(night + 1), out: all.length, top: all.slice(0, 50), along: all.slice(50), least: Array.from({ length: Math.floor((all[0]?.metres ?? 0) / 10) + 1 }, (_, k) => all.filter(s => s.metres >= k * 10).length) }; }
  const near = (which: Which, night: number): { rank?: number; around: Sleeper[]; out: number } => { const all = order(which, night), i = all.findIndex(s => s.id === 'me-me-me-me-'); return { rank: i < 0 ? undefined : i + 1, out: all.length, around: i < 0 ? [] : all.slice(Math.max(0, i - 5), i + 6) }; };
  /** Somebody who really falls on tonight's street, though not where the list says: only the real server knows real walks. */
  function fallen(night: number, id: string): Watched {
    const n = parseInt(id.slice(1), 10) || 1, g = createShared(night), bot = createBot(g, n % 2 ? CLUMSY : PRACTISED, n); while (!g.walk.ending) { if (g.walk.steps < 5000) bot.play(); else if (g.run.finger) g.release(); g.step(); g.drainEvents(); }
    return { night, rules: RULES, steps: g.walk.steps, touches: g.walk.touches, metres: g.walk.ending.metres, by: g.walk.ending.by, name: [n % NAME_PARTS[0], n % NAME_PARTS[1]] };
  }
  function answer(path: string, body: string): [number, unknown] {
    if (mood === 'tired') return [503, { error: 'closed', again: 3600 }];
    const night = Math.floor((now() - 43_200_000) / 86_400_000), [, , what, a, b] = path.split('/'), form = (body ? JSON.parse(body.slice(body.indexOf('.') + 1)) : {}) as { hint?: number; list?: Which };
    if (what === 'list') return [200, list(a as Which, night)];
    if (what === 'walk') return [200, fallen(night, b ?? '')];
    if (what === 'ticket') return [200, { ticket: 'pretend', night, rules: RULES, level: 'open' }];
    if (what === 'around') return [200, { list: form.list, ...near(form.list!, night) }];
    if (what === 'end') { mine.metres = Math.max(mine.night === night ? mine.metres : 0, form.hint ?? 0); mine.night = night; return [200, { state: 'shown', metres: mine.metres, by: mine.by, ...near('tonight', night) } satisfies Ended]; }
    if (what === 'forget') mine.metres = 0;
    return [200, { mark: 'pretend' }];
  }
  return createBoard({ ...o, address: 'https://pretend.invalid', fetch: async (url, init) => { await new Promise(r => setTimeout(r, slow * 1000)); if (mood === 'away') throw new TypeError('away'); const [status, a] = answer(new URL(String(url)).pathname, typeof init?.body === 'string' ? init.body : ''); return Response.json(a, { status }); } });
}
