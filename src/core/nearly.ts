// Section 18: nearly is funny. A clear mistake ends the walk; a near one costs him his dignity, and he walks on.
import type { NearlyId, ObstacleId } from '../contract';
import { carryOver, type Body } from './body';
import { patience, type Live } from './live';
import { sweeps } from './far-g';
import { isPit } from './things';
import { say, type Run, type Session } from './run';
import { clamp } from './physics';
import { BODY, CAMERA, COMING, NEARLY, STEP, TEXT } from './tuning';

export const NEARLY_IDS: readonly NearlyId[] = ['belly', 'waltz', 'look', 'duckling', 'ear'];
/** How many ways there are to draw each. Never the same twice running. */
export const WAYS: Record<NearlyId, number> = { belly: 4, waltz: 4, look: 3, duckling: 3, ear: 3 };

/** What this is, if it is only nearly a mistake. */
function kindOf(q: Live, b: Body): NearlyId | undefined {
  if (!b.flying || q.word || q.row) return undefined;
  const k = patience(b.x), help = NEARLY.belly.help[q.id];
  if (help && b.y >= q.hi - help * k) return 'belly';
  if (q.id === 'jogger' && b.y >= NEARLY.waltz.least / k) return 'waltz';
  if (q.id === 'ducks' && b.vy <= 0 && b.x - BODY.half >= q.x + q.w - NEARLY.duckling.last * k) return 'duckling';
  return undefined;
}

/** True when a gag has taken him over from here. */
export function nearly(run: Run, s: Session, q: Live): boolean {
  const b = run.body, id = kindOf(q, b);
  if (!id) return false;
  const far = q.x + q.w;
  if (id === 'belly') carryOver(b, { id, time: NEARLY.belly.time, x: b.x, y: b.y, to: far + NEARLY.belly.beyond, over: q.x + q.w / 2, top: q.hi - NEARLY.belly.high });
  if (id === 'waltz') carryOver(b, { id, time: NEARLY.waltz.time, x: b.x, y: b.y, to: far + NEARLY.waltz.beyond, over: q.x + q.w / 2, top: 0 });
  if (id === 'duckling') carryOver(b, { id, time: NEARLY.duckling.time, x: b.x, y: b.y, to: far + NEARLY.duckling.beyond, over: far - NEARLY.duckling.stays, top: NEARLY.duckling.up });
  q.harmless = true; q.startles = false; // they have said good morning
  if (id === 'belly') run.nears.push({ x: q.x + q.w / 2, y: q.hi, cm: Math.min(-1, Math.round((b.y - q.hi) * 100)), t: 0 }); // the red pencil is exact about that, too
  q.nearest = 9; run.dropping = false;
  survived(run, s, id, q);
  return true;
}

/** The old law: he does not fall until he looks down. True for as long as he has not. */
export function overNothing(run: Run, q: Live): boolean {
  const b = run.body;
  if (!isPit(q)) return false;
  if (!b.over) b.over = { t: q.nothing ?? 0, to: q.x + q.w };
  q.nothing = b.over.t;
  return b.over.t < NEARLY.look.grace * patience(b.x);
}
/** Has he got away with it? A hic took him, or he walked across. */
export function noticedNothing(run: Run, s: Session): void {
  const q = run.live.find(o => o.nothing !== undefined && !o.harmless);
  if (!q || run.body.over || run.body.x < q.x + q.w) return;
  q.harmless = true;
  if (q.nothing! >= NEARLY.look.seen) survived(run, s, 'look', q);
}

/** He was nearly out from under it. It has never been so frightened. */
export function inItsEar(run: Run, s: Session, q: Live): void { survived(run, s, 'ear', q); }

function survived(run: Run, s: Session, id: NearlyId, q: Live): void {
  const ways = Array.from({ length: WAYS[id] }, (_, i) => i).filter(i => i !== s.ways[id]), way = ways[Math.floor(s.random() * ways.length)]!, first = !s.progress.nearly.includes(id);
  s.ways[id] = way;
  run.nearly = { id, way, t: 0, q };
  if (run.touched) { run.gags.push(id); if (first) s.progress.nearly.push(id); }
  s.emit({ type: 'nearly', id, by: q.id, way });
  if (!first && s.random() >= NEARLY.again) return;
  const line = 1 + (s.lines[id] = ((s.lines[id] ?? -1) + 1) % NEARLY.lines);
  run.nearly.says = `phew.${id}.${line}`;
}

/** What he has to say about it, once he is on his feet, and then he goes on as if that had been the plan. */
export function stepNearly(run: Run): void {
  const n = run.nearly, look = n && n.id !== 'look' && (n.after ?? 0) < CAMERA.stays;
  run.waits = clamp(run.waits + (look || run.live.some(q => sweeps(q)) ? /* band G: and while a street sweeper is behind him */ STEP / CAMERA.there : -STEP / CAMERA.back));
  for (const q of run.live) if (q.id === 'hammock') q.act = clamp(q.act + (n?.id === 'waltz' && (n.after ?? 0) < CAMERA.stays ? STEP : -STEP) / NEARLY.preben); // he would not miss it, and says nothing
  if (!n) return;
  n.t += STEP;
  if (!run.body.nearly) n.after = (n.after ?? 0) + STEP;
  if (n.says && n.after) { say(run, 'note', n.says, run.body.x + TEXT.ahead); n.says = undefined; }
  if ((n.after ?? 0) > NEARLY.shows) run.nearly = undefined;
}

/** Seconds that a thing is announced before it can be seen. */
export const noticeOf = (q: { id: ObstacleId; kinder?: boolean }): number => { const n = COMING.notice[q.id]; return n === undefined ? 0 : n + (q.kinder ? COMING.sooner : 0); };
