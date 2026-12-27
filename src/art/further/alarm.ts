// 33 alarm. A small parked car, asleep at the kerb. A loud hiccup sets its alarm off, and the noise doubles his own hiccups for 4 s. Pass quietly, or hold on.
// Size: 2.3 m long, 1.2 m high. It is parked beside the way, not in it.
// Idle: it sleeps, one lamp-eye shut and the other not quite, z's; a small light on its dashboard blinks, which is the tell that it is armed.
// alarm 0..1: wide awake. Both lamps and all four indicators flash in turn, it jumps on its springs, the horn draws rings. After that it is embarrassed (shame 0..1) and goes back to sleep.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, shut, smooth, start, ticks, wheel, zzz } from './kit';

export interface AlarmState extends Base {
  alarm?: number; // 0..1 how loud (give 1 for the 4 s, fade it out)
  shame?: number; // 0..1 afterwards
}
export function draw(ctx: Ctx, s: AlarmState): void {
  const k = start(ctx, s, 191), { p, w, t, c } = k, al = clamp(s.alarm ?? 0), sh = smooth(s.shame ?? 0), fl = al > 0 && (k.calm || Math.sin(t * 19) > 0), hop = al * (k.calm ? 4 : Math.abs(Math.sin(t * 19)) * 7), br = al || k.calm ? 0 : Math.sin(t * 1.5) * 1.2;
  wheel(k, 50, -17, 17, 0.3, C.dark, C.grey, 2); wheel(k, 178, -17, 17, 1, C.dark, C.grey, 2);
  c.save(); c.translate(115, -hop - br); c.rotate(al * (k.calm ? 0.01 : Math.sin(t * 19) * 0.02)); c.translate(-115, 0);
  F(p, '6,-26! 4,-58 16,-70 56,-74 78,-112 150,-114 182,-74 220,-66 228,-42 226,-24! z', C.sky, w * 1.05);
  p.shape({ closed: true, p: [84, -76, 96, -104, 118, -105, 118, -76] }, '#eaf7ff', w * 0.8); p.shape({ closed: true, p: [126, -76, 126, -105, 146, -104, 166, -76] }, '#eaf7ff', w * 0.8);
  if (k.ink) { seg(p, [122, -74, 122, -30], w * 0.6); seg(p, [70, -72, 70, -30], w * 0.6); seg(p, [128, -62, 138, -62], w * 0.8); const led = al ? fl : !k.calm && Math.sin(t * 4) > 0.6; p.fill(circle(100, -80, 2.6), led ? C.red : '#8d93a6'); }
  F(p, '0,-34! 12,-36! 12,-24! 0,-23! z', C.grey, w * 0.8); F(p, '218,-36! 232,-35! 232,-23! 218,-24! z', C.grey, w * 0.8);
  // it looks to the left, where he comes from: one big lamp is its eye
  if (al > 0.1) { eye(p, 22, -54, 9.5, w * 0.9, -0.5, 0); if (fl) ticks(k, 20, -54, 13, 10, 5, 2.0, 4.2, '#ffb400', 1.2); p.shape(circle(14, -36, 4.5, 5.5), '#5c0a2c', w * 0.6); }
  else if (sh > 0.3) { eye(p, 22, -54, 8, w * 0.9, 0.3, 0.8); p.shape(circle(34, -44, 5, 3.4), '#ff8a9c', w * 0.3); if (k.ink) seg(p, [10, -38, 15, -36, 20, -38], w * 0.7); }
  else { shut(p, 22, -53, 7, w * 1.1); if (k.ink) seg(p, [11, -38, 18, -37], w * 0.7); }
  for (const x of [40, 212]) p.shape(circle(x, -62, 4), al && fl === (x < 100) ? C.orange : '#ffe9b0', w * 0.5);
  p.shape(circle(222, -50, 5), al && !fl ? C.red : '#ffb0a8', w * 0.6);
  c.restore();
  if (al > 0.2) { for (let i = 0; i < 3; i++) { const f = ((k.calm ? 0.3 : t * 2.2) + i / 3) % 1, r = 20 + f * 46; if (f > 0.8) continue; p.line({ closed: false, p: [115 - r * 0.7, -122 - hop - r * 0.45, 115, -124 - hop - r * 0.62, 115 + r * 0.7, -122 - hop - r * 0.45] }, w * (1.3 - f * 0.6)); } ticks(k, 115, -64, 132, 12, 2, -3.02, -0.12); }
  else if (!sh) zzz(k, 30, -86, 0.9, -1);
  k.end();
}
