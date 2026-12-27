// 62 revolving. A revolving door, standing on the pavement by mistake. He goes in; the wrong exit puts him 5 m back. Tap to leave on the far side.
// Size: 1.7 m wide and 2.4 m tall. It turns once in about 1.6 s.
// Idle: four glass wings go round (`turn`, radians), a brass plate on top says which way is out with an arrow that is lit while the far side is open (far 0..1 from the game; if not said it is worked out from turn). Tell: the arrow, and the door hums a note that rises towards the right moment.
// inside(): draw him in it, between the wings that are behind him and those in front. spat 1..0: it has just put him out; the wings shiver and the top smiles (right side) or looks away (wrong side).
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, start, ticks } from './kit';

export interface RevolvingState extends Base {
  turn?: number;      // radians; by t if not said
  far?: number;       // 0..1 the far side is open now
  spat?: number;      // 1..0
  wrong?: boolean;    // it put him out at the near side
  inside?: () => void;
}
/** Is the far side open at this turn? 1 in the middle of the opening. */
export const farOpen = (turn: number): number => Math.max(0, Math.cos(turn * 2)) ** 2;
export function draw(ctx: Ctx, s: RevolvingState): void {
  const k = start(ctx, s, 359), { p, w, t } = k, turn = s.turn ?? (k.calm ? 0.5 : t * 3.9), far = clamp(s.far ?? farOpen(turn)), sp = clamp(s.spat ?? 0), cx = 85, R = 68;
  const wing = (i: number, front: boolean): void => { const a = turn + (i * Math.PI) / 2, cs = Math.cos(a), sn = Math.sin(a); if (sn > 0 !== front) return; const x = cx + cs * R; p.shape(poly([cx, -8, x, -8 - sn * 5, x, -206 - sn * 5, cx, -206]), front ? '#dff4ff' : '#b9d6e6', w * (front ? 0.9 : 0.6)); if (k.ink && Math.abs(cs) > 0.3) seg(p, [cx + cs * R * 0.75, -150, cx + cs * R * 0.6, -110], w * 1.1, '#fff'); };
  p.shape(circle(cx, 0, 82, 8), C.grey, w); // the floor of it
  for (let i = 0; i < 4; i++) wing(i, false);
  s.inside?.();
  for (let i = 0; i < 4; i++) wing(i, true);
  seg(p, [cx, -6, cx, -110, cx, -208], w * 1.6, C.sun);
  for (const x of [4, 166]) F(p, '-5,0! -5,-210! 5,-210! 5,0! z', C.sun, w * 0.9, x, 0);
  F(p, '-4,-208! 174,-209! 170,-240! 0,-239! z', C.dark, w * 1.05);
  p.shape(poly([58, -233, 112, -233, 112, -215, 58, -215]), far > 0.5 ? C.sun : '#8d93a6', w * 0.7); if (k.ink) { seg(p, [66, -224, 100, -224], w); seg(p, [94, -229, 102, -224, 94, -219], w); }
  if (sp > 0.1) { if (s.wrong) { eye(p, 26, -224, 4.4, w * 0.7, -0.8, -0.6); eye(p, 40, -224, 4.4, w * 0.7, -0.8, -0.6); } else { eye(p, 130, -224, 4.4, w * 0.7, 0.8, 0.3); eye(p, 144, -224, 4.4, w * 0.7, 0.8, 0.3); } ticks(k, s.wrong ? -8 : 178, -100, 4, 12, 3, s.wrong ? 2.6 : -0.5, s.wrong ? 3.7 : 0.5); }
  if (far > 0.5) ticks(k, 85, -242, 30, 6, 3, -2.3, -0.85, undefined, 0.7);
  k.end();
}
