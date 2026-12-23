// The twelve things in the way and the three that help. Local units are centimetres: x from the front edge, y down, pavement at 0.
// Drawn sizes are the hit sizes in docs/STORY.md section 6.
import type { ObstacleView, PickupView } from '../contract';
import { circle, clamp, hash, lerp, moved, noodle, type Pen, poly, S, smooth, spline } from './pen';
import { PAL, type Palette } from './places';
import { drawHat, drawSandwich, HC, mix } from './hik';
import { drawText, glyph, measureText } from './lettering';

export interface Env { lw: number; t: number; step: number; calm: boolean; night: number; hikDx: number; tr: (k: string) => string; ink: string; biro: boolean; pal?: Palette; paused?: number }
const L = (p: Pen, spec: string, w: number, c?: string, dx = 0, dy = 0, r = 0, k = 1): void => p.line(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), w, c);
const F = (p: Pen, spec: string, col: string, w: number, dx = 0, dy = 0, r = 0, k = 1): void => p.shape(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), col, w);

function kerb(p: Pen, e: Env): void {
  F(p, '0,0! 1,-15! 5,-20! 25,-20! 30,-15! 30,0! z', '#eef0f6', e.lw * 1.5);
  p.fill(poly([2, -11, 5, -19, 25, -19, 28.5, -11]), '#ffcc00'); L(p, '1,-10.5 29,-11', e.lw * 1.1); L(p, '10,-5 16,-4', e.lw * 0.9);
}
function bin(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw;
  if (o.asleep) { // night 2: in bed. When it hears him it sits up, as far as it can be hit and no further
    const k = smooth(o.act), c = p.ctx; c.save(); c.translate(104, -3); c.rotate(k * clamp((o.hi - 0.66) * 1.5, 0.12, 0.62)); c.translate(-104, 3);
    F(p, '26,-6! 104,-2! 110,-8 108,-58 102,-64! 26,-58! z', '#12a5a0', w); F(p, '27,-62! 4,-64 2,-34 5,-4 27,-2! z', '#0b7f86', w); L(p, '44,-14 45,-50', w * 0.8); L(p, '66,-12 67,-54', w * 0.8);
    if (k < 0.3) { L(p, '10,-40 14,-36 19,-40', w * 0.9); L(p, '10,-25 14,-21 19,-25', w * 0.9); } else for (const y of [-41, -24]) { p.shape(circle(14, y, 7), '#fff', w * 0.7, p.ink, 0, 0); p.fill(circle(12, y, 2.8), p.ink); }
    F(p, '0,-54! 6,-71 24,-74 40,-60! z', '#b79aec', w); const up = k * 26; p.shape(spline([[14, -73, 1], [34, -82 - up * 0.4], [58, -72 - up], [66, -48 - up * 1.4], [60, -20 - up * 1.5], [55, -22 - up * 1.5], [54, -46 - up], [44, -60 - up * 0.4], [30, -62, 1]], true), '#b79aec', w); // a striped cap, over the edge of the bed
    if (p.halo <= 0) { L(p, '26,-79 33,-64', w * 1.5, '#fff'); L(p, '9,-68 12,-57', w * 1.5, '#fff'); for (const [x0, y0, x1, y1, m] of [[44, -79, 42, -62, 0.6], [62, -62, 52, -52, 1], [66, -42, 55, -40, 1.3]]) p.line({ closed: false, p: [x0, y0 - up * m, (x0 + x1) / 2, (y0 + y1) / 2 - up * m, x1, y1 - up * m] }, w * 1.5, '#fff'); }
    p.shape(circle(57, -17 - up * 1.5, 5), '#fff', w * 0.8); p.shape(circle(103, -4, 8, 6), '#3a3550', w); c.restore(); return;
  }
  const nod = o.act * 0.5 + (o.act ? 0 : 0), y = Math.sin(nod * 3) * 2;
  F(p, '6,-84! 64,-84! 59,-8! 11,-6! z', '#12a5a0', w);
  p.line(poly([24, -76, 25, -14], false), w * 0.9, '#0b6f76'); p.line(poly([45, -76, 43, -14], false), w * 0.9, '#0b6f76');
  F(p, '17,-54! 52,-54! 50,-34! 19,-33! z', '#fff', w * 0.7); // a sticker, with its two dots, watching
  L(p, '27,-46 28,-42', w * 1.3); L(p, '42,-46 43,-42', w * 1.3); L(p, o.act ? '28,-38 35,-35 43,-38' : '30,-37 41,-37', w * 0.7);
  if (e.paused !== undefined) { const u = smooth(e.paused * 2), tap = Math.sin(e.paused * 5) > 0.8 ? 1.5 : 0; p.tube({ closed: false, p: [8, -44, -8, -40 - 8 * u, -13, -52 - 12 * u] }, 5, '#12a5a0', w * 0.8); p.shape(circle(-13, -56 - 12 * u + tap, 7), '#fff', w * 0.8); p.line({ closed: false, p: [-13, -60 - 12 * u + tap, -13, -56 - 12 * u + tap, -10, -55 - 12 * u + tap] }, w * 0.5); } // it has a watch
  p.shape(circle(16, -7, 8), '#3a3550', w); p.shape(circle(16, -7, 2.6), '#fff', w * 0.4);
  const c = p.ctx; c.save(); c.translate(3, -86 - y); c.rotate(-nod * 0.75); F(p, '-3,2! -2,-6 14,-13 52,-13 66,-5 67,2! z', '#0b7f86', w); F(p, '56,-11! 68,-13! 70,-7! 60,-4! z', '#0b7f86', w * 0.8); c.restore();
}
function lamp(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, k = smooth(o.act), c = p.ctx, un = -o.lo * 100, iron = e.night > 1 && e.pal === PAL[3] ? '#58c9bb' : '#2f8f8a'; // green on green would be lost
  // foot stands behind and to the right; it leans down over the pavement to look at him
  const bx = 108, hy = un - 27, top = Math.min(hy - 34, -262), hx = lerp(62, 30, k);
  const pole = spline([[bx, 0, 1], [bx + 3, -120], [bx + 9 * k, lerp(-235, -215, k)], [lerp(bx - 8, 84, k), top], [lerp(bx - 34, 42, k), top + 18 * k], [hx, hy - 12, 1]], false);
  p.tube(pole, 7, iron, w * 0.95); F(p, '96,0! 98,-18! 119,-18! 121,0! z', iron, w);
  if (p.halo <= 0 && k > 0.6 && !e.biro) { c.globalAlpha = 0.5 * k; p.scrib(poly([4, un + 4, 56, un + 4, 78, -2, -22, -2]), '#ffe14d', 5, 11, 0.15, 6); c.globalAlpha = 1; }
  c.save(); c.translate(hx, hy); c.rotate((1 - k) * 0.25);
  F(p, '-30,24! -25,2 -12,-13 12,-13 25,2 30,24! z', iron, w * 1.1); F(p, '-26,20 0,16 26,20 20,27 -20,27 z', '#ffe14d', w * 0.9);
  p.shape(circle(-12, 2, 6.4), '#fff', w * 0.7, p.ink, 0, 0); p.shape(circle(5, 1, 6.4), '#fff', w * 0.7, p.ink, 0, 0); p.fill(circle(-14, 4, 2.6), p.ink); p.fill(circle(3, 3, 2.6), p.ink);
  L(p, '-21,-8 -12,-10', w * 0.8); L(p, '2,-11 12,-9', w * 0.8, undefined, 0, 1); c.restore();
}
function washing(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, u = -o.lo * 100, W = o.w * 100, top = u - 118, sw = e.calm ? 0 : Math.sin(e.t * 1.9) * 5;
  p.tube(poly([-20, 0, -17, top * 0.5, -22, top - 12], false), 5, '#a8673a', w * 0.9); p.tube(poly([W + 22, 0, W + 18, top * 0.5, W + 24, top - 14], false), 5, '#a8673a', w * 0.9);
  p.line(spline([[-22, top - 6], [W / 2, top + 9], [W + 24, top - 8]], false), w * 0.9);
  p.shape(spline([[4, top + 5, 1], [62, top + 8, 1], [60 + sw, u - 50], [63 + sw * 0.5, u - 2, 1], [44, u - 8], [26, u - 1], [2 + sw * 0.4, u - 4, 1]], true), '#fff', w);
  if (p.halo <= 0) { p.line(poly([20, top + 16, 21 + sw * 0.6, u - 14], false), w * 0.7, '#7d95ff'); p.line(poly([42, top + 16, 42 + sw * 0.6, u - 16], false), w * 0.7, '#7d95ff'); }
  // his. big, pink-spotted, and he will not mention it
  p.shape(spline([[72, top + 9, 1], [126, top + 9, 1], [131 + sw, u - 38], [130 + sw, u, 1], [106 + sw, u - 1, 1], [100 + sw * 0.5, u - 52, 1], [93 + sw, u - 2, 1], [70 + sw, u, 1], [68, u - 40]], true), '#2742e8', w * 1.1);
  if (p.halo <= 0) for (let i = 0; i < 6; i++) p.fill(circle(79 + (i % 3) * 18 + sw * 0.4, top + 28 + Math.floor(i / 3) * 34, 4.6), '#ffd400');
  p.shape(spline([[140, top + 7, 1], [174, top + 5, 1], [176 + sw, u - 40], [172 + sw, u, 1], [156, u - 6], [140 + sw, u - 1, 1]], true), '#00a86b', w);
  for (const x of [14, 52, 80, 118, 146, 168]) L(p, '0,-7 1,5', w * 1.5, '#e0551b', x, top + 6);
}
function bike(p: Pen, x: number, f: number, col: string, w: number, basket: boolean, t: number, still: boolean): void { // three-quarter view: one wheel in front, one behind it
  const c = p.ctx, q = smooth(f), spin = f > 0.05 && f < 1.01 && !still ? t * 9 : 0.4; c.save(); c.translate(x + 44, 0); c.rotate(q * 1.3); if (f > 0.9) c.translate(0, 1);
  const wheel = (cx: number, r: number, k: number): void => { p.line(circle(cx, -r, r * k, r), w * 1.15); if (p.halo <= 0) for (const a of [spin, spin + 1.57]) p.line({ closed: false, p: [cx - Math.cos(a) * r * k * 0.9, -r - Math.sin(a) * r * 0.9, cx, -r, cx + Math.cos(a) * r * k * 0.9, -r + Math.sin(a) * r * 0.9] }, w * 0.45, '#6d7380'); };
  wheel(13, 24, 0.62); wheel(-17, 26, 0.7);
  p.line(poly([-17, -26, -4, -60, 14, -62], false), w * 1.9, col); p.line(poly([14, -62, 1, -28, -4, -60], false), w * 1.7, col); p.line(poly([1, -28, 13, -24, 14, -62], false), w * 1.5, col);
  p.line(circle(1, -27, 6), w * 0.9); p.line({ closed: false, p: [1, -27, 7, -19, 12, -19] }, w * 1.2); p.line({ closed: false, p: [5, -22, 9, -21, 14, -23] }, w * 0.6);
  p.line(poly([-17, -26, -9, -70, -7, -80], false), w * 1.4, col); F(p, '6,-68! 24,-70! 26,-65 14,-62 5,-63 z', '#3a3550', w * 0.8);
  L(p, '-7,-79 -14,-90 -27,-88 -31,-81', w * 1.5); L(p, '-9,-82 -2,-91 8,-90', w * 1.2); p.shape(circle(-14, -93, 4), '#ffcc00', w * 0.7);
  if (basket) { F(p, '-36,-76! -14,-77! -17,-57! -33,-57! z', '#d99a4e', w * 0.9); if (p.halo <= 0) { L(p, '-35,-69 -15,-70', w * 0.6); L(p, '-34,-63 -16,-64', w * 0.6); L(p, '-25,-76 -25,-58', w * 0.6); } }
  c.restore();
}
function bikes(p: Pen, o: ObstacleView, e: Env): void {
  const cols = ['#f5222d', '#2742e8', '#00a86b', '#ff7a00', '#9b3fe0', '#12a5a0'], n = 6, gap = (o.w * 100 - 62) / 5;
  for (let i = n - 1; i >= 0; i--) bike(p, i * gap - 6, o.fallen?.[i] ?? 0, cols[i], e.lw * 0.9, i === 1 || i === 4, e.t, e.calm);
}
function hammock(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, W = o.w * 100, u = -o.lo * 100, k = smooth(o.act), br = e.calm ? 0 : Math.sin(e.t * 1.6) * 1.8;
  for (const [x, d] of [[-34, -1], [W + 34, 1]] as const) {
    F(p, '-10,0! -7,-150 -9,-262 9,-262 8,-150 13,0! z', '#a8673a', w, x, 0); L(p, '-3,-60 -1,-90', w * 0.7, undefined, x); L(p, '3,-120 2,-150', w * 0.7, undefined, x);
    p.shape(spline([[x - 58, -250], [x - 66, -300], [x - 22, -346], [x + 30, -340], [x + 64, -296], [x + 50, -246], [x, -232]], true), '#00904f', w); p.scrib(poly([x + d * 10, -330, x + 48, -300, x + 40, -256, x - 6, -250]), '#006b3c', w, 11, -1, 6);
  }
  p.line(poly([-24, -190, 14, u - 48], false), w); p.line(poly([W + 24, -190, W - 14, u - 48], false), w);
  const c = p.ctx;
  // Preben. He is not angry
  const hx = W * 0.2, hy = lerp(u - 46, u - 92, k);
  if (k > 0.35) p.shape(spline([[hx - 14, u - 20], [hx - 20, hy + 26], [hx + 6, hy + 10], [hx + 30, hy + 30], [hx + 40, u - 14]], true), '#ffd400', w);
  p.shape(spline([[W * 0.3, u - 30], [W * 0.42, u - 62 - br], [W * 0.58, u - 60 - br], [W * 0.72, u - 34], [W * 0.5, u - 16]], true), '#ffd400', w); L(p, '-4,-2 3,3', w * 0.7, undefined, W * 0.5, u - 46); L(p, '3,-2 -4,3', w * 0.7, undefined, W * 0.5, u - 46);
  F(p, '-6,0! -4,-18 6,-22 10,-14 8,0! z', '#c98a5a', w, W * 0.86, u - 34, 0.1); F(p, '-6,0! -4,-18 6,-22 10,-14 8,0! z', '#c98a5a', w, W * 0.8, u - 30, -0.2);
  c.save(); c.translate(hx, hy); c.rotate(lerp(-0.5, 0.05, k));
  F(p, '-19,2 -16,-14 0,-20 16,-13 19,3 12,18 -10,19 z', '#c98a5a', w); F(p, '-20,4 -8,8 6,7 20,4 18,22 2,34 -16,24 z', '#fff', w * 0.9); p.shape(circle(0, 3, 5.4, 4.6), '#e8885a', w * 0.7);
  if (k > 0.5) { p.shape(circle(-7, -5, 4.6), '#fff', w * 0.6); p.shape(circle(8, -5, 4.6), '#fff', w * 0.6); p.fill(circle(-8, -4, 2), p.ink); p.fill(circle(7, -4, 2), p.ink); L(p, '-5,14 1,17 7,13', w * 0.8); } else { L(p, '-12,-5 -7,-2 -3,-5', w * 0.8); L(p, '4,-5 8,-2 13,-5', w * 0.8); L(p, '-3,14 3,14', w * 0.9); }
  F(p, '-19,-9 0,-15 18,-8! 14,-26 34,-34 20,-38 -8,-34 z', '#2742e8', w * 0.9); p.shape(circle(35, -33, 5), '#fff', w * 0.7); c.restore();
  if (k > 0.5) { p.tube(noodle(hx + 4, u - 34, hx - 46, u - 40 - (e.calm ? 0 : Math.sin(e.t * 14) * 4), 8), 7, '#ffd400', w * 0.8); p.shape(circle(hx - 48, u - 42, 6), '#c98a5a', w * 0.8); }
  p.shape(spline([[2, u - 58, 1], [W * 0.22, u - 24], [W * 0.5, u - 15], [W * 0.78, u - 24], [W - 2, u - 58, 1], [W * 0.84, u - 12], [W * 0.5, u - 0.5], [W * 0.16, u - 12]], true), '#f5222d', w);
  if (p.halo <= 0) for (let i = 0; i < 7; i++) p.line(poly([W * (0.16 + i * 0.11), u - 24 + Math.abs(i - 3) * -2, W * (0.17 + i * 0.11), u - 6 - Math.abs(i - 3) * 1.4], false), w * 1.1, '#fff');
}
export function cone(p: Pen, o: { act: number; y?: number; t: number }, e: Env, hatted: boolean): void {
  const w = e.lw, a = o.act, c = p.ctx, up = o.y ?? 0, puff = up > 0 ? 0 : a, sx = 1 + puff * 0.2, sy = 1 - puff * 0.1 + (up > 0 ? 0.08 : 0);
  c.save(); c.translate(25, 0); c.scale(sx, sy);
  const red = puff > 0.05 ? '#ff2f12' : HC.hat;
  F(p, '-18,-6 -14,-34 -5,-66 0,-69 5,-66 15,-34 18,-6! z', red, w * 1.05);
  p.fill(poly([-12.6, -38, 13, -38, 8.8, -53, -8.6, -53]), '#fff'); L(p, '-13,-38 0,-36 13,-38', w * 0.7); L(p, '-9,-53 0,-51 9,-53', w * 0.7);
  p.shape(S('-25,-7 0,-10 25,-7 25,0! -25,0! z'), red, w * 1.05);
  if (a > 0.02 || up > 0) { if (puff > 0.3) { p.shape(circle(-16, -20, 7 * puff, 6 * puff), '#ff6a4a', w * 0.6); p.shape(circle(16, -20, 7 * puff, 6 * puff), '#ff6a4a', w * 0.6); } p.shape(circle(-6, -28, 7), '#fff', w * 0.7, p.ink, 0, 0); p.shape(circle(8, -28, 6), '#fff', w * 0.7, p.ink, 0, 0); p.fill(circle(-6 - e.hikDx, -27, 2.8), p.ink); p.fill(circle(8 - e.hikDx, -27, 2.6), p.ink); if (up > 0) p.shape(circle(0, -15, 4, 5), HC.mouth, w * 0.7); else L(p, '-4,-15 -1,-17 2,-14 5,-16', w * 0.9); }
  else { L(p, '-11,-26 -6,-23 -2,-26', w * 0.8); L(p, '3,-26 7,-23 12,-26', w * 0.8); L(p, '-4,-15 0,-13 5,-15', w * 0.7); }
  if (hatted) { F(p, '-7,0! -8,-10 -5,-20 0,-23 6,-19 8,-10 7,0! z', HC.pink, w * 0.8, 0, -66); p.shape(circle(1, -80, 2.4), HC.nose, w * 0.4); p.fill(circle(-3, -83, 1.6), p.ink); p.fill(circle(5, -83, 1.6), p.ink); L(p, '-7,-3 -12,-12', w * 0.8, HC.pink, 0, -68); L(p, '7,-3 13,-11', w * 0.8, HC.pink, 0, -68); }
  c.restore();
}
function barrier(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, on = Math.floor(o.t) % 2 === 0;
  F(p, '-3,0! -1,-8! 31,-8! 33,0! z', '#3a3550', w); p.tube(poly([15, -6, 15, -40], false), 5, '#c9ccd6', w * 0.8);
  F(p, '0,-36! 30,-36! 30,-141! 0,-141! z', '#fff', w * 1.05);
  if (p.halo <= 0) for (const y of [-42, -124]) p.fill(poly([1, y, 29, y - 9, 29, y + 5 > -36 ? -37 : y + 5, 1, y + 5 > -36 ? -37 : y + 14]), '#f5222d');
  p.shape(poly([15, -118, 34, -84, -4, -84]), '#ffd400', w); // a man, digging
  p.fill(circle(12, -103, 3), p.ink); L(p, '12,-100 15,-92 10,-87', w * 0.9); L(p, '14,-95 21,-92', w * 0.8); L(p, '19,-97 23,-87', w * 0.7); p.line(S('0,-141! 30,-141! 30,-36! 0,-36! z'), w);
  p.shape(circle(15, -151, 9), on ? '#ffb400' : '#fff3cf', w); L(p, '8,-142 23,-142', w * 1.3);
  if (on && p.halo <= 0) for (let i = 0; i < 5; i++) { const a = -2.8 + i * 0.63, X = 15 + Math.cos(a) * 14, Y = -151 + Math.sin(a) * 14; p.line({ p: [X, Y, X + Math.cos(a) * 5, Y + Math.sin(a) * 5, X + Math.cos(a) * 9, Y + Math.sin(a) * 9], closed: false }, w * 0.8, '#ff7a00'); }
}
function crossout(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, s = e.calm ? 1 : Math.floor(e.t * 6);
  p.shape(spline([[3, -4], [1, -70], [6, -128], [34, -148], [66, -146], [88, -120], [90, -60], [86, -6], [44, 0]], true), '#fff', 0.01);
  if (p.halo > 0) return;
  L(p, '92,-92 101,-86 98,-64 104,-50', w * 0.9); L(p, '34,-60 36,-6!', w * 0.7); L(p, '70,-60 70,-6!', w * 0.7);
  const n = 12, q: number[][] = [];
  for (let i = 0; i <= n; i++) { const y = -4 - (142 * i) / n, sq = 1 - Math.pow(Math.abs((i / n) * 2 - 1), 4) * 0.25; q.push([i % 2 ? 45 + (42 + hash(i, s) * 4) * sq : 45 - (42 + hash(i, s, 2) * 4) * sq, y + (hash(i, s, 3) - 0.5) * 9]); }
  p.line(spline(q, false), w * 1.35, p.ink, 0.8);
  p.line(spline([[4, -30], [30, -120], [80, -136], [86, -40], [40, -8], [6, -60], [20, -138], [70, -110], [84, -14]], false), w * 1.3, p.ink, 0.6);
  p.shape(S('30,-120 14,-117 -4,-106 -9,-116 -3,-129 14,-142 12,-155! 24,-147 34,-143 z'), p.mono ? p.paper : '#fff', w); p.shape(circle(13, -134, 4.6), p.mono ? p.paper : '#fff', w * 0.6); p.fill(circle(11.5, -132.5, 2), p.ink); L(p, '6,-143 16,-141', w * 0.7); L(p, '-5,-115 -3,-113', w * 0.8); // it was a horse, and it is worried
}
function duck(p: Pen, x: number, k: number, w: number, look: number, bob: number, small: boolean, coneOn: boolean, body: string): void {
  const c = p.ctx; c.save(); c.translate(x, -bob); c.scale(k, k); const W = w / Math.max(k, 0.62);
  L(p, '-3,-4 -5,0 -9,0', W * 0.8, '#ff7a00'); L(p, '6,-4 5,0 1,0', W * 0.8, '#ff7a00');
  F(p, '-14,-14 -5,-20! 2,-14 16,-17 26,-22! 24,-9 12,-3 -6,-4 z', body, W); L(p, '2,-10 10,-7 18,-11', W * 0.8);
  const hy = -26; p.shape(circle(-11, hy, 8, 7.6), small ? body : '#0b7a4b', W); c.save(); c.translate(-11, hy); if (look > 0.5) c.scale(1, 1);
  F(p, '-6,-1 -17,1 -16,5 -5,5 z', '#ff9a00', W * 0.8); p.fill(circle(-3, -2, 1.9), small ? p.ink : '#fff'); if (look > 0.4) { p.shape(circle(-2, -2, 3.2), '#fff', W * 0.5); p.fill(circle(-3, -2, 1.5), p.ink); }
  c.restore(); if (coneOn) drawHat(p, -10, hy - 8, 0.12, W * 0.55); c.restore();
}
function ducks(p: Pen, o: ObstacleView, e: Env): void {
  const st = o.act > 0.1 || e.calm ? 0 : 1, b = (i: number): number => st * Math.max(0, Math.sin(e.t * 9 + i * 1.3)) * 2;
  for (let i = 4; i >= 1; i--) duck(p, 62 + (i - 1) * 40, 0.72, e.lw * 0.9, o.act, b(i), true, i === 4, '#ffd400');
  duck(p, 28, 1.02, e.lw, o.act, b(0), false, false, '#fff');
}
function jogger(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, back = e.night > 1, c = p.ctx, a = o.t * 11, s = Math.sin(a), up = Math.abs(Math.cos(a)) * 3;
  c.save(); c.translate(25, -up); 
  const leg = (k: number): void => { const f = Math.sin(a + k), l = Math.max(0, Math.cos(a + k)); p.tube(noodle(0, -46, f * 21, -7 + up - l * 13, 8), 6, '#8a5a3a', w * 0.85); F(p, '6,-6! 4,3 -14,4 -14,-1 -4,-7 z', '#fff', w * 0.85, f * 21, -4 + up - l * 13, l * 0.6); };
  leg(0); p.tube(noodle(4, -78, 15 + s * 6, -62 - s * 9, -9), 5, '#8a5a3a', w * 0.8); leg(Math.PI);
  F(p, '-13,-84 0,-90 13,-84 11,-58 13,-42! -12,-42! -10,-60 z', back ? '#ff9a3d' : '#c8f000', w); if (back) { L(p, '-11,-76 0,-75 12,-77', w * 1.3, '#fff'); L(p, '-10,-66 0,-65 11,-67', w * 1.3, '#fff'); } p.fill(poly([-11, -56, 12, -56, 12, -44, -11, -44]), '#7a2fe0'); L(p, '-12,-56 12,-56', w * 0.8); L(p, '0,-56 0,-43', w * 0.6);
  p.shape(circle(-1, -106, 14, 15), '#8a5a3a', w); F(p, '-14,-113 0,-117 14,-113 14,-107 0,-111 -14,-107 z', '#f5222d', w * 0.8); F(p, '-8,-118 0,-126 12,-122 16,-112 8,-117 z', '#2b1b14', w * 0.7);
  L(p, '-9,-103 -7,-107 -4,-103', w * 0.8, '#fff'); F(p, '-11,-98! 0,-97! -2,-91 -8,-92 z', '#fff', w * 0.6);
  p.tube(noodle(-4, -78, -17 - s * 5, -64 + s * 10, 9), 5, '#8a5a3a', w * 0.8); c.restore();
}

// ---------- couldn't be bothered: the word is the thing ----------
const WORD: Partial<Record<string, string>> = { bin: 'wordBin', lamp: 'wordLamp', kerb: 'wordKerb', washing: 'wordWashing', hammock: 'wordHammock' };
// One row, or two when the letters would get too narrow: a joke about reading has to be readable.
export function stretched(p: Pen, text: string, x: number, y: number, w: number, h: number, ink: string, step: number): void {
  const n = text.length, two = n > 3 && w / n < h / 5, cut = Math.ceil(n / 2), rows = two ? [text.slice(0, cut), text.slice(cut)] : [text], most = Math.max(...rows.map((r) => r.length)), pen = clamp((w / most) * 0.135, 2.8, 10), edge = pen * 1.5, H = (h - edge * 2 - (rows.length - 1) * pen * 2) / rows.length;
  rows.forEach((row, r) => {
    const wide = [...row].map((k) => clamp(glyph(k)?.w ?? 20, 22, 60)), gap = pen * 2.1, room = w - edge * 2 - gap * (row.length - 1), sum = wide.reduce((a, b) => a + b, 0), y0 = y + edge + r * (H + pen * 2); let at = x + edge;
    [...row].forEach((k, i) => {
      const g = glyph(k), size = (room * wide[i]) / sum; if (!g) return; let lo = 1e9, hi = -1e9; for (const q of g.strokes) for (let j = 1; j < q.p.length; j += 2) { lo = Math.min(lo, q.p[j]); hi = Math.max(hi, q.p[j]); }
      const thin = g.w < 14, sx = thin ? 1 : size / g.w, sy = H / (hi - lo), x0 = at + (thin ? size / 2 - g.w / 2 : 0);
      for (const q of g.strokes) { p.begin((i + r * 7) * 5 + step); p.line({ closed: false, p: q.p.map((v, j) => (j % 2 ? y0 + (v - lo) * sy : x0 + (v - g.x0) * sx)) }, pen, ink, 0.95); }
      at += size + gap;
    });
  });
}
export const wordHeight = (o: ObstacleView): number => (o.id === 'kerb' ? 0.2 : o.id === 'bin' ? o.hi : o.id === 'lamp' ? 1.15 : 1); // the box ends where the strings begin
function word(p: Pen, o: ObstacleView, e: Env): void { // always drawn standing on the ground; whoever hangs it up moves it
  const W = o.w * 100, H = wordHeight(o) * 100, y = -H, t = e.tr(WORD[o.id] ?? 'wordBin'), low = o.id === 'kerb';
  p.shape(poly([0, y, W, y, W, y + H, 0, y + H]), '#fff', 0.01); if (p.halo > 0) return;
  const c = p.ctx; c.strokeStyle = e.ink; c.lineWidth = e.lw * 0.75; c.setLineDash([8, 6]); c.strokeRect(0, y, W, H); c.setLineDash([]);
  if (low) { // too low to write in, so it is written above, with an arrow
    const m = measureText(t, 34, { weight: 0.14 }), x = W / 2 - m.width / 2; p.fill(poly([x - 4, y - 48, x + m.width + 4, y - 48, x + m.width + 4, y - 17, x - 4, y - 17]), '#fff'); drawText(c, t, x, y - 21, 34, { weight: 0.14, color: e.ink, seed: 3 }); L(p, '0,-14 0,-3', e.lw * 0.8, e.ink, W / 2, y); L(p, '-5,-8 0,-2! 5,-8', e.lw * 0.8, e.ink, W / 2, y); return;
  }
  stretched(p, t, 0, y, W, H, e.ink, 3);
}

export function drawObstacle(p: Pen, o: ObstacleView, e: Env): void {
  if (o.word) { word(p, o, e); return; }
  switch (o.id) {
    case 'kerb': kerb(p, e); break; case 'bin': bin(p, o, e); break; case 'lamp': lamp(p, o, e); break; case 'washing': washing(p, o, e); break;
    case 'bikes': bikes(p, o, e); break; case 'hammock': hammock(p, o, e); break; case 'cone': cone(p, o, e, e.night > 1); break; case 'barrier': barrier(p, o, e); break;
    case 'crossout': crossout(p, o, e); break; case 'ducks': ducks(p, o, e); break; case 'jogger': jogger(p, o, e); break; case 'undrawn': break;
  }
}
// still wet: ink runs from under it
export function drips(p: Pen, o: ObstacleView, e: Env): void {
  const W = o.w * 100, hang = o.lo > 0.05, y = hang ? -o.lo * 100 : 0;
  for (let i = 0, n = Math.max(3, Math.round(W / 22)); i < n; i++) {
    const x = (W * (i + 0.5)) / n + (hash(o.key, i) - 0.5) * 10, l = 14 + hash(o.key, i, 2) * 34;
    p.line({ p: [x, y - 4, x + 0.6, y + l * 0.4, x, y + l * 0.7, x, y + l], closed: false }, e.lw * 1.2, e.ink, 0.8); p.fill(circle(x, y + l, e.lw * 1.05, e.lw * 1.4), e.ink);
  }
}
export function drawPickup(p: Pen, o: PickupView, e: Env): void { // origin at its middle
  const w = e.lw, k = o.taken;
  if (o.id === 'water') {
    // a narrow house of its own, in the colours of the place. When he has had his water it goes down behind the wall
    const P = e.pal ?? PAL[1], c = p.ctx, wall = o.y * 100 - 97; c.beginPath(); c.rect(-140, -400, 280, 400 + wall); c.clip(); c.translate(0, k * k * 260);
    if (p.halo <= 0) { const thin = w * 0.6, dark = mix(P.win, P.line, 0.42), B = (q: number[], col: string): void => p.shape(poly(q), p.mono ? p.paper : col, thin, p.mono || P.line);
      B([-54, wall + 270, -56, -74, 55, -76, 54, wall + 270], P.wall[1]); B([-68, -72, -4, -146, 67, -74], P.roof[0]); B([-34, 16, -34, -58, 34, -60, 34, 15], dark);
      p.fill(poly([-31, -55, -15, -56, -21, 12, -31, 12]), p.mono ? p.paper : P.fence); L(p, '-19,-56 -15,-20 -22,12', thin, p.mono || P.line); }
    { const a = smooth(o.t / 1.2) * 12; p.tube({ closed: false, p: [34, -26 - a, 26 + a * 0.5, -30 - a, 14 + a * 0.6, -24 - a * 0.8] }, 7, '#9b3fe0', w * 0.7); F(p, '-6,-4 0,-6.5 6,-4 6.5,3 0,6 -6,3 z', '#c98a5a', w * 0.7, 12 + a * 0.6, -22 - a * 0.8); } // somebody just let go of it
    F(p, '-42,15! 42,13! 40,23! -40,24! z', '#fff', w * 1.1); // on the sill
    F(p, '-13,-19! 13,-19! 10,14! -10,14! z', '#f0fbff', w); p.fill(poly([-11, -8, 11.5, -8, 9, 12, -9, 12]), '#35b6ff'); L(p, '-11.5,-8 0,-6 11.5,-8', w * 0.7); L(p, '-6,-2 -5,7', w * 0.9, '#fff');
    if (p.halo <= 0) L(p, '-6,-14 -6,-12', w * 0.6, '#fff');
  } else if (o.id === 'boo') {
    const sw = e.calm ? 0 : Math.sin(e.t * 2) * 4;
    if (p.halo <= 0) p.ctx.globalAlpha = 1 - k;
    p.line(spline([[-92, -70], [0, -62], [92, -72]], false), w * 0.9); { const g = o.y * 100; p.tube(poly([-92, g, -90, g * 0.4, -94, -84], false), 5, '#a8673a', w * 0.8); p.tube(poly([92, g, 90, g * 0.4, 94, -84], false), 5, '#a8673a', w * 0.8); }
    p.shape(spline([[-42, -62, 1], [42, -62, 1], [46 + sw, -10], [50 + sw, 40, 1], [30, 28], [14 + sw, 42], [-6, 28], [-24 + sw, 42], [-38, 30], [-50 + sw, 40, 1], [-46, -10]], true), '#fff', w * 1.1);
    p.fill(circle(-15 + sw * 0.3, -38, 6, 9), p.ink); p.fill(circle(15 + sw * 0.3, -38, 6, 9), p.ink);
    if (p.halo <= 0) { const t = e.tr('booSheet'), m = measureText(t, 40, { weight: 0.18 }); drawText(p.ctx, t, -m.width / 2 + sw * 0.4, 14, 40, { weight: 0.18, color: p.mono || '#17131f', seed: 4 }); }
  } else drawSandwich(p, 0, -4, 1.35, w);
  if (p.halo <= 0 && k > 0 && k < 1) for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 22 + k * 40; p.line({ p: [Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 6), Math.sin(a) * (r + 6), Math.cos(a) * (r + 13), Math.sin(a) * (r + 13)], closed: false }, w, '#17131f'); }
  p.ctx.globalAlpha = 1;
}
