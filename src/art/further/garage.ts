// 50 garage. A roller door that has come loose from its garage and stands across the pavement in its frame, rolling slowly up and down. Duck under while it is high enough.
// Size: the frame is 1.3 m wide and 2.5 m tall. The door's underside is `gap` metres above the pavement: 0 shut (nobody passes), 0.7 he ducks, 0.9 and more he walks, 1.6 fully up.
// Idle: it hums up and down; the bottom slat has two heavy eyes and a rubber lip. Tell: an arrow lamp on the frame shows which way it is going (dir), and the slats bunch up on the roll at the top as it rises.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, shut, start, ticks } from './kit';

export interface GarageState extends Base {
  gap?: number;   // metres from the pavement to the door's underside, 0..1.6; it goes up and down by itself (5 s) if not said
  dir?: 1 | -1 | 0; // going up, coming down, standing
}
export function draw(ctx: Ctx, s: GarageState): void {
  const k = start(ctx, s, 281), { p, w, t } = k, auto = s.gap === undefined, g = clamp(auto ? 0.8 + Math.sin(t * 1.26) * 0.8 : s.gap!, 0, 1.6) * 100, dir = s.dir ?? (auto ? (Math.cos(t * 1.26) > 0 ? 1 : -1) : 0), rat = dir && !k.calm ? Math.sin(t * 40) * 0.7 : 0;
  F(p, '112,0! 113,-232! 131,-232! 130,0! z', '#e9e6ef', w); // far post
  // the door: slats from the roll down to the gap
  const top = -226, bot = -g + rat; if (bot - top > 8) { p.shape(poly([20, top, 112, top, 112, bot, 20, bot]), '#fff', w); if (k.ink) for (let y = bot - 22; y > top + 4; y -= 18) seg(p, [22, y, 66, y + 0.6, 110, y], w * 0.6, '#8d93a6');
    if (bot - top > 36) { if (g < 20) { shut(p, 52, bot - 12, 4.5, w); shut(p, 80, bot - 12, 4.5, w); } else { eye(p, 52, bot - 12, 5.4, w * 0.8, -k.look * 0.6, 0.6); eye(p, 80, bot - 12, 5.4, w * 0.8, -k.look * 0.6, 0.6); if (k.ink) { seg(p, [45, bot - 16, 59, bot - 16], w * 1.1); seg(p, [73, bot - 16, 87, bot - 16], w * 1.1); } } }
    p.tube({ closed: false, p: [20, bot, 66, bot + 0.5, 112, bot] }, 5, C.dark, w * 0.6); }
  p.shape(circle(66, top - 6, 50 - g * 0.12, 15), C.grey, w * 1.05); if (k.ink) { p.line(circle(66, top - 6, 34 - g * 0.1, 8), w * 0.6); } // the roll
  F(p, '0,0! 1,-232! 21,-232! 20,0! z', '#e9e6ef', w); F(p, '-6,-232! 137,-233! 138,-246! -7,-245! z', '#e9e6ef', w);
  p.shape(circle(10, -150, 8), dir ? C.sun : '#fff', w * 0.7); if (dir && k.ink) F(p, '-5,3! 0,-5! 5,3! z', p.ink, w * 0.3, 10, -150, dir > 0 ? 0 : Math.PI); if (dir) ticks(k, 10, -150, 11, 5, 3, -2.4, -0.7, undefined, 0.7);
  if (dir) for (const x of [36, 96]) seg(p, [x, bot + 8 * dir + (dir > 0 ? 6 : 0), x, bot + 18 * dir + (dir > 0 ? 6 : 0)], w * 0.7);
  k.end();
}
