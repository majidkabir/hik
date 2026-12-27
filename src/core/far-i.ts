// Band I (4000 to 4950 m, things-100.md 81 to 90): what the things there do to him, for the walk (step.ts) and, where it matters for the x and the o, for the copy of him that looks ahead (marks.ts).
import type { ObstacleView } from '../contract';
import type { Body } from './body';
import type { Live } from './live';
import { clamp, lerp, smooth } from './physics';
import type { Pace } from './pace';
import type { Run, Session } from './run';
import { did, note } from './step';
import { BODY, COLD, GUM, MUSICIAN, OWL, SCARECROW, STEP, ZEBRA } from './tuning';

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
  return [{ key: 8e8, id: 'musician', x: buskerAt(run, x), w: 0.9, lo: 0, hi: 1.85, t: p.t, act: 0, busker: { on: true, ready: 1, beat: run.stride / Math.PI, glad: run.body.sinceHic < MUSICIAN.glad ? Math.sin(Math.PI * run.body.sinceHic / MUSICIAN.glad) : 0, stop: p.stop === undefined ? 0 : clamp(p.stop / MUSICIAN.stops) } }];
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
/** One step of all of them. */
export function stepFarI(run: Run, s: Session): void {
  if (run.busker) run.busker.t += STEP; stringy(run, s);
  if (run.thawed !== undefined && (run.thawed += STEP) > 1) run.thawed = undefined;
  if (run.calmed && !run.body.calm) { if (run.calmed === 'cold') { run.thawed = 0; s.emit({ type: 'thing', id: 'cold', what: 'two' }); } run.calmed = undefined; }
  for (const q of run.live) {
    if (q.id === 'musician') fallsIn(run, s, q);
    if (q.id === 'owl' || q.id === 'cold') calmed(run, s, q);
    if (q.id === 'scarecrow') { greeted(run, s, q); if (q.passed) note(run, q.id); }
  }
}
/** What the picture needs to know about them. */
export function farIView(run: Run, q: Live, x: number): Partial<ObstacleView> {
  if (q.id === 'gum') { const g = run.gum; return g?.key === q.key ? { w: Math.max(q.w, x - q.x), gum: { foot: { x: x - 0.1 - q.x - q.w / 2, y: run.body.y }, tight: g.tight ? clamp(g.tight / GUM.late) : 0, snap: g.snap === undefined ? undefined : clamp(g.snap / GUM.snaps) } } : {}; }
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
