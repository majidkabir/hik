// 53 fog. He sees 3 m. Each thing is announced by its sound only: play by ear.
// A layer, laid over the finished street (and under the words and buttons): bands of fog scribbled across the whole picture, with a ragged clear room round him. No gradient: it is drawn, as everything is.
// The origin is the pavement at the LEFT edge of the picture. `view` is the picture in metres, `hik` where his belly is, `see` how far he sees (3).
// Idle: the bands drift slowly, each at its own speed. Tell for what is in it: ping, a ring where a sound came from (x metres, k 0..1 through it), in the colour of the fog's edge, with two ticks: the only thing he gets to see of it.
import { type Base, type Ctx, clamp, hash, start } from './kit';

export interface FogState extends Base {
  view?: { w: number; h: number; below?: number }; // metres wide and high above the pavement (7.5 by 4.2), and metres of pavement below it (0.6)
  hik?: { x: number; y: number };                  // metres from the origin, y up (1.5, 0.6)
  see?: number;                                    // metres he sees, 3
  thick?: number;                                  // 0..1 it comes and goes at the ends of the stretch
  pings?: { x: number; y?: number; k: number }[];  // sounds in the fog
}
export function draw(ctx: Ctx, s: FogState): void {
  const k = start(ctx, s, 307), { p, w, t, c } = k, V = s.view ?? { w: 7.5, h: 4.2 }, W = V.w * 100, top = -V.h * 100, bot = (V.below ?? 0.6) * 100, hx = (s.hik?.x ?? 1.5) * 100, hy = -(s.hik?.y ?? 0.6) * 100, R = (s.see ?? 3) * 100, th = clamp(s.thick ?? 1);
  if (k.ink && th > 0) {
    c.globalAlpha = 0.94 * th; c.fillStyle = '#eef0f6'; const T = k.calm ? 0 : t;
    for (let y = top, i = 0; y < bot; y += 30, i++) { // one band: a strip with a wavy edge, cut where his room is
      const dy = y + 15 - hy, half = Math.abs(dy) < R ? Math.sqrt(R * R - dy * dy) * (0.86 + 0.14 * hash(i, 5)) : 0, dr = Math.sin(T * (0.25 + hash(i, 2) * 0.3) + i) * 26;
      for (const [a, b] of half ? [[-60, hx - half + dr * 0.3], [hx + half + dr * 0.3, W + 60]] : [[-60, W + 60]]) { if (b - a < 20) continue; c.beginPath(); c.moveTo(a, y - 3); for (let x = a; x <= b; x += 60) c.lineTo(x, y - 3 + Math.sin((x + dr * 4) * 0.02 + i) * 5); c.lineTo(b + (half && a < 0 ? 18 * hash(i, 7) : 0), y + 15); for (let x = b; x >= a; x -= 60) c.lineTo(x, y + 33 + Math.sin((x - dr * 4) * 0.017 + i * 2) * 5); c.lineTo(a - (half && a > 0 ? 18 * hash(i, 8) : 0), y + 15); c.closePath(); c.fill(); }
    }
    c.globalAlpha = 1;
    for (const q of s.pings ?? []) { const f = clamp(q.k), x = q.x * 100, y = -(q.y ?? 0.6) * 100, r = 18 + f * 46; c.globalAlpha = 1 - f * f; p.line({ closed: true, p: Array.from({ length: 14 }, (_, j) => [x + Math.cos(j * 0.449) * r, y + Math.sin(j * 0.449) * r * 0.8]).flat() }, w * 1.9, '#4a5478'); p.line({ closed: false, p: [x - r - 8, y - 12, x - r - 14, y - 18, x - r - 20, y - 24] }, w * 1.4, '#4a5478'); p.line({ closed: false, p: [x + r + 8, y - 12, x + r + 14, y - 18, x + r + 20, y - 24] }, w * 1.4, '#4a5478'); c.globalAlpha = 1; }
  }
  k.end();
}
