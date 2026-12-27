// 31 underpass. Night 4 is a stretch under the railway: every hiccup echoes, and 0.8 s later a second, small one comes by itself.
// This is the stretch itself, drawn BEHIND him and everything on the pavement: its mouth (an arch of brick at x 0), its inside wall (tiles to 2.6 m, a strip light every 3 m, something written on the wall), and its end (an arch at `len`).
// Size: `len` metres long (12 if not said), 2.6 m to the ceiling, the arches 0.5 m thick. Nothing of it is in the way.
// Idle: one strip light flickers, a moth goes round the next, a drop falls from the ceiling. Tell that this is the echo place: echo 0..1 sends rings from echoX along the wall both ways, and they come back.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, start } from './kit';

export interface UnderpassState extends Base {
  len?: number;   // metres from the outside of the mouth to the outside of the end, 12 if not said
  echo?: number;  // 0..1 through the 0.8 s between his hiccup and the one that comes back
  echoX?: number; // metres from the origin to where he hiccuped
  from?: number; to?: number; // draw only what lies between these metres (what is on the screen); all of it if not said
}
export function draw(ctx: Ctx, s: UnderpassState): void {
  const k = start(ctx, s, 199), { p, w, t } = k, L = (s.len ?? 12) * 100, H = 260, a = (s.from ?? -9) * 100, b = (s.to ?? 99) * 100, wall = '#5f5a82', tile = '#77729c';
  const x0 = Math.max(40, a), x1 = Math.min(L - 40, b);
  if (x1 > x0) { // the wall inside: darker than any night, so that he and his things stand out
    p.shape(poly([x0, 0, x1, 0, x1, -H, x0, -H]), wall, w * 0.01); if (k.ink) { seg(p, [x0, -96, (x0 + x1) / 2, -97, x1, -96], w * 0.7, tile); seg(p, [x0, -H + 3, (x0 + x1) / 2, -H + 2, x1, -H + 3], w * 1.3); }
    for (let x = 180; x < L - 100; x += 300) { if (x < a - 60 || x > b + 60) continue; const i = Math.round(x / 300), flick = i % 3 === 1 && !k.calm && Math.sin(t * 31) * Math.sin(t * 7) > 0.55;
      p.shape(poly([x - 34, -H + 14, x + 34, -H + 14, x + 34, -H + 23, x - 34, -H + 23]), flick ? '#b9b6cf' : '#fff8d0', w * 0.7); if (k.ink && !flick) { ctx.globalAlpha = 0.16; p.fill({ closed: true, p: [x - 34, -H + 23, x + 34, -H + 23, x + 110, 0, x - 110, 0] }, '#fff8d0'); ctx.globalAlpha = 1; }
      if (i % 3 === 0 && k.ink) { const m = (k.calm ? 1 : t) * 5; p.shape(circle(x + Math.cos(m) * 20, -H + 34 + Math.sin(m * 1.7) * 9, 3.2, 2.2), '#fff', w * 0.4); } // a moth
      if (i % 3 === 2 && k.ink) { const f = k.calm ? 0.4 : (t * 0.8) % 1; p.shape(circle(x + 90, -H + 8 + f * f * (H - 12), 2, 3), C.sky, w * 0.4); } // a drop
    }
    if (k.ink && 430 > a && 300 < b) { seg(p, [300, -150, 316, -176, 332, -150], w, tile); p.line(circle(360, -162, 12), w, tile); seg(p, [352, -165, 353, -163], w, tile); seg(p, [366, -165, 367, -163], w, tile); seg(p, [353, -156, 360, -153, 367, -157], w * 0.8, tile); seg(p, [384, -176, 386, -150], w, tile); seg(p, [398, -176, 384, -163, 400, -150], w, tile); } // somebody was here
    const e = clamp(s.echo ?? 0); if (e > 0 && e < 1) { const X = (s.echoX ?? 3) * 100; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const f = e - i * 0.12; if (f <= 0) continue; const r = f < 0.5 ? f * 2 : 2 - f * 2, x = X + d * (30 + r * 170), h = 30 + r * 34; p.line({ closed: false, p: [x - d * 9, -120 - h, x, -120 - h * 0.5, x + d * 3, -120, x, -120 + h * 0.5, x - d * 9, -120 + h] }, w * (1.3 - i * 0.3), f < 0.5 ? '#fff' : '#ffe14d'); } }
  }
  for (const X of [0, L - 50]) { if (X + 50 < a || X > b) continue; // the mouth and the end: brick, a keystone that keeps watch
    F(p, `0,0! 1,${-H - 34}! 50,${-H - 34}! 49,0! z`, '#c9603f', w * 1.05, X, 0); F(p, `-8,${-H - 34}! 58,${-H - 34}! 60,${-H - 48}! -10,${-H - 48}! z`, '#e9e6ef', w, X, 0);
    if (k.ink) for (let y = -26; y > -H - 30; y -= 30) { seg(p, [X + 2, y, X + 48, y - 1], w * 0.5, '#8a3a22'); seg(p, [X + (Math.round(y / 30) % 2 ? 16 : 32), y, X + (Math.round(y / 30) % 2 ? 16 : 32), y + 28], w * 0.5, '#8a3a22'); }
    F(p, '-6,0! 56,-1! 54,14! -4,15! z', C.sun, w * 0.8, X, -H - 20); if (k.ink) for (const q of [6, 22, 38]) seg(p, [X + q, -H - 20, X + q + 8, -H - 6], w * 1.4);
  }
  k.end();
}
