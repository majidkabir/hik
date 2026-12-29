// Band I (4000 to 4950 m, things-100.md 81 to 90): what the things there do to him, for the walk (step.ts) and, where it matters for the x and the o, for the copy of him that looks ahead (marks.ts).
import { sin, square } from './exact';
import type { ObstacleView } from '../contract';
import type { Body } from './body';
import type { Live } from './live';
import { clamp, lerp, smooth } from './physics';
import type { Pace } from './pace';
import { say, type Run, type Session } from './run';
import { did, note } from './step';
import { queues } from './far';
import { ARCADE, BODY, COLD, GUM, MARATHON, MUSICIAN, NEON, OWL, QUEUE, SCARECROW, SIZE, STEP, TEXT, ZEBRA } from './tuning';

/** The scarecrow. He comes by, and somebody lifts a hat to the other one. */
function greeted(run: Run, s: Session, q: Live): void {
  if (q.caught !== undefined) { q.caught += STEP; return; }
  if (q.away || q.x - run.body.x - BODY.half > SCARECROW.sees) return;
  q.caught = 0; did(run, s, q, 'greet');
}
/** The street musician. Hik comes past, and he falls in behind him; nobody asked him. */
function fallsIn(run: Run, s: Session, q: Live): void {
  if (q.away || q.gone || run.busker) return;
  const ahead = q.x - run.body.x - BODY.half; q.act = clamp((MUSICIAN.ready - ahead) / 1.5);
  if (q.act > 0 && q.caught === undefined) { q.caught = 0; s.emit({ type: 'thing', id: q.id, what: 'breath' }); }
  if (run.body.x < q.x + q.w + 0.2) return;
  q.gone = true; run.busker = { t: 0, x: q.x }; did(run, s, q, 'joins'); note(run, q.id);
}
/** Where he is, metres to his back edge: from his case to his place behind Hik, and there he stays. */
const buskerAt = (run: Run, x: number): number => { const { t, x: from } = run.busker!; return lerp(Math.min(from, x - MUSICIAN.behind), x - MUSICIAN.behind, smooth(t / MUSICIAN.up)); };
/** He walks behind him. */
export function buskerView(run: Run, x: number): ObstacleView[] {
  const p = run.busker; if (!p) return [];
  return [{ key: 8e8, id: 'musician', x: buskerAt(run, x), w: 0.9, lo: 0, hi: 1.85, t: p.t, act: 0, busker: { on: true, ready: 1, beat: run.stride / Math.PI, glad: run.body.sinceHic < MUSICIAN.glad ? sin(Math.PI * run.body.sinceHic / MUSICIAN.glad) : 0, stop: p.stop === undefined ? 0 : clamp(p.stop / MUSICIAN.stops) } }];
}
/** The owl: it fills up when he is so near, and hoots; and the cold corner: he is at it. Is this the step in which the calm begins? The walk and the copy of him that looks ahead both ask here. */
export function calms(q: Live, b: Body): boolean {
  if (q.id === 'owl') {
    if (q.caught === undefined) { if (q.away || q.x - b.x - BODY.half > OWL.from) return false; q.caught = 0; return false; }
    const was = q.caught; q.caught += STEP; if (was >= OWL.fills || q.caught < OWL.fills) return false;
    b.calm = OWL.lasts; b.cold = undefined;
  } else if (q.id === 'cold') {
    if (q.caught !== undefined) { q.caught += STEP; return false; }
    if (q.away || b.x < q.x) return false;
    q.caught = 0; b.calm = COLD.lasts; b.cold = true;
  } else return false;
  b.clock = 0; b.afters = 0; b.echo = undefined; return true;
}
/** For whoever reckons ahead: where a calm will begin, metres of the middle of his feet. `t`, `lasts`: when he is in one now. */
export const calmsOf = (things: readonly { id: string; x: number; away?: boolean; caught?: number }[], b?: Body): Pace['calms'] => [
  ...(b?.calm ? [{ t: b.calm - (b.cold ? COLD : OWL).lasts, lasts: (b.cold ? COLD : OWL).lasts, two: b.cold }] : []),
  ...things.filter(q => !q.away && ((q.id === 'owl' && (q.caught ?? 0) < OWL.fills) || (q.id === 'cold' && q.caught === undefined))).map(q => (q.id === 'cold' ? { x: q.x, lasts: COLD.lasts, two: true } : q.caught === undefined ? { x: q.x - OWL.from - BODY.half, wait: OWL.fills, lasts: OWL.lasts } : { t: OWL.fills - q.caught, lasts: OWL.lasts })),
];
/** While it lasts, whatever stops him was the owl, or the cold. */
function calmed(run: Run, s: Session, q: Live): void {
  if (q.id === 'owl' && q.caught === undefined) { if (calms(q, run.body) || q.caught === undefined) return; s.emit({ type: 'thing', id: q.id, what: 'fills' }); return; }
  if (calms(q, run.body)) { run.calmed = q.id === 'owl' ? 'owl' : 'cold'; did(run, s, q, q.id === 'owl' ? 'hoot' : 'cold'); note(run, q.id); }
}
/** Chewing gum: does he tread in it now? The middle of his feet, on the pavement. Then the next hiccup is late. */
export function treads(q: Live, b: Body): boolean {
  if (q.id !== 'gum' || q.harmless || q.away || b.flying || b.nearly || b.x < q.x || b.x > q.x + q.w) return false;
  q.harmless = true; b.gum = true; return true;
}
/** The string from the spot to his shoe, until it has let go of him. */
function stringy(run: Run, s: Session): void {
  const g = run.gum, b = run.body; for (const q of run.live) if (treads(q, b)) { run.gum = { x: q.x + q.w / 2, key: q.key }; did(run, s, q, 'tread'); note(run, q.id); }
  if (!g) return;
  if (run.blame?.id === 'gum' && g.snap === undefined) run.blame.t = run.t;
  if (g.tight) g.tight += STEP;
  if (g.snap !== undefined) { if ((g.snap += STEP) > GUM.snaps) run.gum = undefined; } else if (!b.gum && b.late === undefined) { g.snap = 0; s.emit({ type: 'thing', id: 'gum', what: 'snap' }); }
}
/** The queue. On his feet he is in it, and slow; a hiccup in it, or over all of them, and they tut. */
function queued(run: Run, s: Session, q: Live): void {
  const b = run.body, front = b.x + BODY.half, stands = queues(q, b);
  if (q.off !== undefined) q.off += STEP;
  q.act = clamp(q.act + (stands ? STEP : -STEP) / 0.25);
  if (stands && !q.caught) { q.caught = 1; q.harmless = true; did(run, s, q, 'join'); }
  if (stands && run.blame?.id === q.id) run.blame.t = run.t;
  if (b.flying && front > q.x && b.x < q.x + q.w && b.sinceHic < 0.95 && (q.off === undefined || (b.sinceHic < STEP * 2 && q.off > 0.5))) { q.off = 0; did(run, s, q, 'tut'); }
  if (!q.gone && b.x > q.x + q.w && q.at === undefined) { q.at = 0; note(run, q.id); }
}
/** The neon sign, so long after its round began: for each letter how far it flickers and how far it has fallen, 0..1, and how high its foot is. */
export function lettersAt(beat: number, since: number): { flick: number; drop: number; y: number }[] {
  return NEON.at.map((_, i) => { const u = since - beat - i * NEON.every + NEON.falls, drop = clamp(u / NEON.falls); return { flick: u < 0 ? clamp(1 + u / NEON.flick) : 0, drop, y: NEON.up * (1 - square(drop)) }; });
}
/** Is somebody in a letter that is coming down, or is down? x: the middle of him, metres from the front of the sign; y: his feet; tall. Then: how high its foot is. */
export function letterHits(beat: number, since: number, x: number, y: number, tall: number): number | undefined {
  return lettersAt(beat, since).find((l, i) => l.drop > 0 && Math.abs(x - NEON.at[i]!) < BODY.half + NEON.wide[i]! / 2 && y < l.y + SIZE.neon.hi && y + tall > l.y)?.y;
}
/** Where in its round it begins, for somebody who walks this fast: seconds from its beginning until the H is down. */
export const neonBeat = (speed: number, which: number): number => (NEON.wakes + NEON.at[0] - NEON.wide[0] / 2) / speed + NEON.lands[which]!;
/** Its letters let go one after another, by its own clock. */
function spells(run: Run, s: Session, q: Live): void {
  if (q.caught === undefined || q.away) return;
  const now = lettersAt(q.beat ?? 0, q.caught), was = lettersAt(q.beat ?? 0, q.caught - STEP);
  now.forEach((l, i) => { if (l.flick > 0 && !was[i]!.flick) s.emit({ type: 'thing', id: q.id, what: 'flick' }); if (l.drop >= 1 && was[i]!.drop < 1) s.emit({ type: 'thing', id: q.id, what: 'down' }); });
}
/** The marathon: the first of them is a sentence on the pavement, and whoever is gone over looks up after him. */
function streams(run: Run, s: Session, q: Live): void {
  if (q.running && !q.called && !q.away) { q.called = true; s.emit({ type: 'thing', id: q.id, what: 'come' }); if (!q.nth && run.touched && !run.fallen) say(run, 'note', 'seen.marathon', run.body.x + TEXT.ahead); }
  if (q.off !== undefined) q.off += STEP; else if (run.body.flying && run.body.x > q.x && !q.away) q.off = 0;
}
/** The arcade: he goes up, and he comes down again. In between it is his excuse, whatever stops him. */
function upside(run: Run, s: Session, q: Live): void {
  const d = run.body.x - q.x; if (q.away || d < 0) return;
  if (d < ARCADE.long) { if (!q.caught) { q.caught = STEP; did(run, s, q, 'up'); } if (run.blame?.id === q.id) run.blame.t = run.t; return; }
  if (!q.off) { q.off = 1; s.emit({ type: 'thing', id: q.id, what: 'down' }); note(run, q.id); }
}
/** One step of all of them. */
export function stepFarI(run: Run, s: Session): void {
  if (run.busker) run.busker.t += STEP; stringy(run, s);
  if (run.thawed !== undefined && (run.thawed += STEP) > 1) run.thawed = undefined;
  if (run.calmed && !run.body.calm) { if (run.calmed === 'cold') { run.thawed = 0; s.emit({ type: 'thing', id: 'cold', what: 'two' }); } run.calmed = undefined; }
  for (const q of run.live) {
    if (q.id === 'musician') fallsIn(run, s, q);
    if (q.id === 'arcade') upside(run, s, q);
    if (q.id === 'queue') queued(run, s, q);
    if (q.id === 'neon') spells(run, s, q);
    if (q.id === 'marathon') streams(run, s, q);
    if (q.id === 'owl' || q.id === 'cold') calmed(run, s, q);
    if (q.id === 'scarecrow') { greeted(run, s, q); if (q.passed) note(run, q.id); }
  }
}
/** What the picture needs to know about them. */
export function farIView(run: Run, q: Live, x: number): Partial<ObstacleView> {
  if (q.id === 'gum') { const g = run.gum; return g?.key === q.key ? { w: Math.max(q.w, x - q.x), gum: { foot: { x: x - 0.1 - q.x - q.w / 2, y: run.body.y }, tight: g.tight ? clamp(g.tight / GUM.late) : 0, snap: g.snap === undefined ? undefined : clamp(g.snap / GUM.snaps) } } : {}; }
  if (q.id === 'queue') return { queue: { join: q.act, tut: q.off === undefined ? 0 : clamp(Math.min(q.off / 0.15, (QUEUE.tuts - q.off) / 0.2)), step: clamp((run.t % QUEUE.steps) / 0.8) % 1 } };
  if (q.id === 'neon' && q.caught !== undefined) { const l = lettersAt(q.beat ?? 0, q.caught) as { flick: number; drop: number }[]; return { neon: { drop: [l[0]!.drop, l[1]!.drop, l[2]!.drop], flick: [l[0]!.flick, l[1]!.flick, l[2]!.flick] } }; }
  if (q.id === 'marathon') return { nth: q.nth ?? 0, awe: q.off === undefined ? 0 : clamp(Math.min(q.off / 0.12, (MARATHON.awe - q.off) / 0.2)) };
  if (q.id === 'arcade') return { w: ARCADE.long, at: x - q.x };
  if (q.id === 'zebra') return { kick: run.fallen?.by === 'zebra' && q.caught !== undefined ? clamp(run.fallen.t / ZEBRA.kicks) : undefined };
  if (q.id === 'musician') return { busker: { on: false, ready: q.act } };
  if (q.id === 'owl' && q.caught !== undefined) return { owl: { breath: q.caught < OWL.fills ? q.caught / OWL.fills : clamp(1 - (q.caught - OWL.fills) / 0.2), hoot: q.caught < OWL.fills ? undefined : clamp((q.caught - OWL.fills) / OWL.hoots), after: clamp((q.caught - OWL.fills - OWL.hoots) / 0.4) } };
  if (q.id === 'cold') return { act: q.caught === undefined ? 0 : clamp(1 - q.caught / 0.8) };
  if (q.id === 'scarecrow') return { greet: q.caught === undefined ? undefined : clamp(Math.min(q.caught / 0.35, (SCARECROW.greets - q.caught) / 0.3)) };
  return {};
}
/** His breath in the cold: which of the three, 0..1 through it, and 0..1 that the third has opened. */
export function breathOf(run: Run): { n: 1 | 2 | 3; k: number; burst?: number } | undefined {
  const { calm, cold, sinceHic } = run.body;
  if (calm && cold) { const t = COLD.lasts - calm; return { n: (1 + Math.min(2, Math.floor(t / COLD.breath))) as 1 | 2 | 3, k: (t % COLD.breath) / COLD.breath }; }
  return run.thawed !== undefined && run.thawed < 0.4 && sinceHic < 0.5 ? { n: 3, k: 1, burst: run.thawed / 0.4 } : undefined;
}
