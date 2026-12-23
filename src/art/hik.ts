// Hik, rigged. Local units are centimetres, y down, origin on the pavement between his feet.
import type { HikView } from '../contract';
import { circle, clamp, hash, lerp, moved, noodle, type Pen, poly, S, seg, smooth, spline, trace } from './pen';

export type Eyes = 'droop' | 'pop' | 'squeeze' | 'oneShut' | 'shut' | 'cross' | 'level' | 'down';
export type Mouth = 'grin' | 'puff' | 'hic' | 'wavy' | 'sleep' | 'flat' | 'think' | 'smile' | 'dots';
export interface Pose {
  legs: number;            // hip height
  body: number;            // body height, 70 standing
  wide: number;            // body width factor
  lean: number; bend: number; rot: number; pivot: number; dx: number; dy: number;
  footL: [number, number, number]; footR: [number, number, number]; // x, y (up), turn; L is the sock
  handL: [number, number]; handR: [number, number]; mug: number;    // hands from the shoulder, y up; mug tilt in radians
  elbowL: number; elbowR: number;
  hat: [number, number, number]; hatOver: boolean; noHat: boolean; hatLook: number;
  eyes: Eyes; mouth: Mouth; lookX: number; lookY: number;
  red: number; cheeks: number;
  sandwich: boolean; noMug: boolean; item: '' | 'key' | 'spoon'; tie: boolean;
  mugL: boolean; keyNose: boolean; hatHand: boolean; letters: boolean; flatX: number; flatY: number; // for the visits
}
export const stand = (): Pose => ({
  legs: 28, body: 71, wide: 1, lean: 0, bend: 0, rot: 0, pivot: 0, dx: 0, dy: 0,
  footL: [-12, 0, 0], footR: [12, 0, 0], handL: [-19, 24], handR: [20, 14], mug: 0, elbowL: -11, elbowR: 13,
  hat: [0, 0, 0.2], hatOver: false, noHat: false, hatLook: 0, eyes: 'droop', mouth: 'grin', lookX: 0.3, lookY: 0.3,
  red: 0, cheeks: 0, sandwich: false, noMug: false, item: '', tie: false, mugL: false, keyNose: false, hatHand: false, letters: false, flatX: 1, flatY: 1,
});

export const HC = { pink: '#ff8ab3', pinkD: '#e8427c', pinkL: '#ffc2d8', red: '#f5222d', nose: '#e8112d', hat: '#ff5b04', hatD: '#c43600', sock: '#ffffff', green: '#00884f', shoe: '#2742e8', beer: '#ffb400', beerD: '#e07b00', mouth: '#5c0a2c', tongue: '#ff4b6e' };
const mixCache = new Map<number, string>();
function mix(a: string, b: string, t: number): string {
  const k = Math.round(clamp(t) * 24), key = k + 100 * parseInt(a.slice(1), 16) + parseInt(b.slice(1), 16) * 7;
  let r = mixCache.get(key);
  if (!r) {
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = k / 24;
    r = '#' + [16, 8, 0].map((sh) => Math.round(lerp((A >> sh) & 255, (B >> sh) & 255, f)).toString(16).padStart(2, '0')).join('');
    mixCache.set(key, r);
  }
  return r;
}

const BODY = [[-1, -3], [-23, 2], [-28, 14], [-24, 34], [-21, 54], [-14, 67], [2, 71.5], [17, 67], [23, 54], [24, 36], [28.5, 16], [22, 1]];
export const SOCK = '4,-7 4,-1 2,5 -5,7.5 -15,7 -18,3 -14,-1 -7,-2 -6,-7 z';
export const SHOE = '-7,-7! 4,-8! 9,-2 19,0 21,7! -8,7! z';
const HAT = '-14,-3 -5,-33 0,-37 5,-34 14,-3! z', HATBAND = '-9.5,-14 0,-11.5 10,-14! 6.8,-24.5! 0,-22.5 -6.8,-24.5! z';
const BRIM = '-21,-4 0,-6 21,-4 22,2 0,6 -22,2 z';

export function drawHat(p: Pen, x: number, y: number, rot: number, lw: number, look = 0): void {
  p.shape(moved(S(HAT), x, y, rot), HC.hat, lw);
  p.fill(moved(S(HATBAND), x, y, rot), '#fff');
  if (p.halo <= 0) {
    p.line(moved(S('9,-7 4.5,-31'), x, y, rot), lw * 1.5, HC.hatD);
    p.line(moved(S('-10,-14 0,-11.5 10,-14'), x, y, rot), lw * 0.6); p.line(moved(S('-7,-25 0,-23 7,-25'), x, y, rot), lw * 0.6);
  }
  p.shape(moved(S(BRIM), x, y, rot), HC.hat, lw);
  if (look) { // among family, the hat has eyes too
    const c = Math.cos(rot), s = Math.sin(rot);
    for (const e of [-4, 4]) { const ex = e, ey = -18; const X = x + ex * c - ey * s, Y = y + ex * s + ey * c; p.shape(circle(X, Y, 3.6), '#fff', lw * 0.5); p.fill(circle(X + look * 1.4, Y, 1.7), p.ink); }
  }
}

// The beer in it is always level, whatever the mug does.
export function drawMug(p: Pen, x: number, y: number, tilt: number, lw: number): void {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const g = [-10, -12, 10, -12, 9, 13, -9, 13], w: number[] = [];
  for (let i = 0; i < 8; i += 2) w.push(x + g[i] * c - g[i + 1] * s, y + g[i] * s + g[i + 1] * c);
  p.line(moved(S('9,-6 19,-7 19,7 9,8'), x, y, tilt), lw * 2.6);
  p.line(moved(S('9,-6 19,-7 19,7 9,8'), x, y, tilt), lw * 0.9, '#fff');
  const glass = poly(w);
  if (p.halo > 0) { p.shape(glass, '#fff', lw); return; }
  p.fill(glass, '#f4fbff');
  const level = y - 5, q: number[] = [];
  for (let i = 0; i < 8; i += 2) { // cut the glass at the level
    const j = (i + 2) % 8, ax = w[i], ay = w[i + 1], bx = w[j], by = w[j + 1];
    if (ay >= level) q.push(ax, ay);
    if ((ay >= level) !== (by >= level)) { const t = (level - ay) / (by - ay); q.push(ax + (bx - ax) * t, level); }
  }
  if (q.length >= 6) {
    p.fill(poly(q), HC.beer);
    let x0 = 1e9, x1 = -1e9;
    for (let i = 0; i < q.length; i += 2) if (Math.abs(q[i + 1] - level) < 0.01) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); }
    if (x1 > x0) {
      p.line({ p: [x0 + 3, level + 8, x0 + 4, level + 13], closed: false }, lw * 0.8, HC.beerD); p.line({ p: [x1 - 6, level + 6, x1 - 6, level + 14], closed: false }, lw * 0.8, HC.beerD);
      p.line(glass, lw);
      const r = (x1 - x0) / 5;
      p.shape(spline([[x0 - 1.5, level + 1.5, 1], [x0 - 1, level - r * 1.2], [x0 + r * 1.4, level - r * 1.7], [(x0 + x1) / 2, level - r * 1.1], [x1 - r * 1.2, level - r * 1.9], [x1 + 2, level - r], [x1 + 1.5, level + 1.5, 1]], true), '#fff', lw * 0.85);
      return;
    }
  }
  p.line(glass, lw);
}
const HAND = '-5,3 -7,-2 -8,-7 -4,-6 -3,-11 1,-7 4,-10 5,-5 7,-1 4,4 z';
const FIST = '-6,-4 0,-6.5 6,-4 6.5,3 0,6 -6,3 z';
function hand(p: Pen, x: number, y: number, rot: number, open: boolean, col: string, lw: number): void { p.shape(moved(S(open ? HAND : FIST), x, y, rot), col, lw * 0.85); }

function drawKey(p: Pen, x: number, y: number, lw: number): void {
  p.line(circle(x + 5, y, 4), lw * 0.95); p.line({ p: [x + 9, y, x + 14, y, x + 19, y], closed: false }, lw); p.line({ p: [x + 17, y, x + 17, y + 5], closed: false }, lw);
}
function drawSpoon(p: Pen, x: number, y: number, lw: number): void {
  p.line({ p: [x, y, x + 7, y - 3, x + 12, y - 5], closed: false }, lw * 1.2); p.shape(moved(S('-6,0 0,-4 7,0 0,4 z'), x + 17, y - 7, -0.4), '#dfe7ee', lw * 0.9);
}
export function drawSandwich(p: Pen, x: number, y: number, s: number, lw: number): void {
  p.shape(moved(S('-13,3! 13,3! 12,9! -12,9! z'), x, y, 0, s), '#7a4526', lw * 0.8);
  p.shape(moved(S('-13,3 -6,-4 5,-3 14,3! z'), x, y, 0, s), '#d99a72', lw * 0.8);
  p.line(moved(S('-6,-1 -2,-3'), x, y, 0, s), lw, '#2f8f4e'); p.line(moved(S('3,-2 7,0'), x, y, 0, s), lw, '#2f8f4e');
}

export function drawHik(p: Pen, o: Pose, lw: number): void {
  const c = p.ctx;
  c.save();
  c.translate(o.dx, -o.dy);
  if (o.rot) { c.translate(0, -o.pivot); c.rotate(o.rot); c.translate(0, o.pivot); }
  if (o.letters) { p.shape(poly([30, -84, 62, -94, 67, -72, 35, -62]), '#fff', lw * 0.9); p.line({ closed: false, p: [30, -84, 51, -76, 62, -94] }, lw * 0.7); p.shape(poly([-62, -40, -32, -34, -36, -13, -66, -20]), '#fff', lw * 0.9); p.line({ closed: false, p: [-62, -40, -50, -25, -32, -34] }, lw * 0.7); }
  if (o.flatX !== 1 || o.flatY !== 1) { c.translate(0, -50); c.scale(o.flatX, o.flatY); c.translate(0, 50); }
  const hip = o.legs, H = o.body / 71, W = o.wide;
  const pink = mix(HC.pink, HC.red, o.red * 0.86), pinkD = mix(HC.pinkD, '#a30016', o.red);
  // body space: x right, y up from the hip
  const bx = (x: number, y: number): number => { const f = y / 71; return x * W + (o.lean * 71 * f + o.bend * 30 * f * f) * H; };
  const by = (y: number): number => -(hip + y * H);
  const bulge = (y: number): number => o.cheeks * Math.exp(-(((y - 33) / 13) ** 2)) * 10;
  // legs behind the body
  const leg = (side: number, f: [number, number, number], sock: boolean): void => {
    const hx = bx(side * 11, 4), hy = by(4), fx = f[0], fy = -f[1] - 8, d = Math.hypot(fx - hx, fy - hy), slack = clamp((hip + 6 - d) * 0.8, 1, 16);
    p.tube(noodle(hx, hy, fx, fy, -slack - 1), 6.6, pink, lw * 0.78);
    if (sock) {
      p.shape(moved(S(SOCK), fx, fy, f[2], -1, 1), HC.sock, lw * 0.9);
      if (p.halo <= 0) { p.line(moved(S('-4,-5 5,-5.5'), fx, fy, f[2], -1, 1), lw * 1.1, HC.green); p.line(moved(S('-5,0 4,-0.5'), fx, fy, f[2], -1, 1), lw * 1.1, HC.green); }
    } else {
      p.shape(moved(S(SHOE), fx, fy, f[2]), HC.shoe, lw * 0.9);
      if (p.halo <= 0) { p.line(moved(S('-7,5 7,5.5 20,5'), fx, fy, f[2]), lw * 0.8, '#fff'); p.line(moved(S('2,-3 9,-8 10,-1 15,-5'), fx, fy, f[2]), lw * 0.62, '#fff'); }
    }
  };
  // far arm
  const sLx = bx(-21, 42), sLy = by(42), hLx = sLx + o.handL[0], hLy = sLy - o.handL[1];
  { p.tube(noodle(sLx + 3, sLy, hLx, hLy, o.elbowL), 6.2, pink, lw * 0.78); hand(p, hLx, hLy, o.handL[0] * -0.02, !o.sandwich, pink, lw); }
  if (o.sandwich) drawSandwich(p, hLx - 1, hLy - 5, 1, lw);
  if (o.mugL && !o.sandwich) drawMug(p, hLx - 3, hLy - 8, o.mug - o.rot, lw);
  leg(-1, o.footL, true); leg(1, o.footR, false);
  // body
  const pts = BODY.map(([x, y]) => { const b = bulge(y); return [bx(x + Math.sign(x) * b * (Math.abs(x) > 15 ? 1 : 0), y), by(y)]; });
  const body = spline(pts, true);
  p.shape(body, pink, lw * 1.15);
  if (p.halo <= 0) {
    // shaded with the same marker, a second time over
    p.line(spline([[bx(19, 60), by(60)], [bx(17, 40), by(40)], [bx(22 + bulge(20) * 0.4, 20), by(20)], [bx(18, 6), by(6)]], false), lw * 1.7, pinkD, 0.7);
    p.line(spline([[bx(13, 5), by(5)], [bx(15, 14), by(14)], [bx(13, 21), by(21)]], false), lw * 1.3, pinkD, 0.6);
    p.fill(moved(S('-16,0 -4,-8 9,-3 8,7 -5,9 z'), bx(-6, 12), by(12), 0.1, 1, H), mix(HC.pinkL, '#ff8f8f', o.red));
    // the belly button is an x. so is the place where it will happen
    const nx = bx(-2, 12), ny = by(12);
    p.line({ p: [nx - 3.4, ny - 3.2, nx, ny, nx + 3.6, ny + 3.4], closed: false }, lw * 0.75); p.line({ p: [nx + 3.4, ny - 3.4, nx, ny, nx - 3.2, ny + 3.4], closed: false }, lw * 0.75);
    if (o.tie) { p.shape(moved(S('0,0 -8,-5! -8,5! 0,0! 8,-5! 8,5! z'), bx(0, 22), by(22)), p.ink, lw * 0.4); }
    face(p, o, bx, by, lw, pink, pinkD);
  }
  // hat
  if (!o.noHat) {
    const drop = o.hatOver ? 25 : 0, hx = bx(1, 69) + o.hat[0], hy = by(69 - drop) - o.hat[1] + 1;
    drawHat(p, hx, hy, o.hat[2] + o.lean * 0.5 + o.bend * 0.5, lw, o.hatLook);
  }
  if (o.keyNose) drawKey(p, bx(4, 36), by(36), lw * 0.9);
  // near arm and the mug
  const sRx = bx(22, 38), sRy = by(38), hRx = sRx + o.handR[0], hRy = sRy - o.handR[1];
  {
    if (!o.noMug) drawMug(p, hRx + 3, hRy - 7, o.mug - o.rot, lw);
    if (o.item === 'key') drawKey(p, hRx + 2, hRy - 1, lw); if (o.hatHand) drawHat(p, hRx + 6, hRy - 6, 0.9, lw); if (o.item === 'spoon') drawSpoon(p, hRx + 2, hRy - 2, lw);
    p.tube(noodle(sRx - 3, sRy, hRx, hRy, o.elbowR), 6.2, pink, lw * 0.78); hand(p, hRx, hRy, 0, false, pink, lw);
  }
  c.restore();
}

function face(p: Pen, o: Pose, bx: (x: number, y: number) => number, by: (y: number) => number, lw: number, pink: string, pinkD: string): void {
  const E: [number, number, number][] = [[-7.5, 50, 10.8], [10.5, 52, 8.2]];
  const c = p.ctx;
  E.forEach(([x, y, r0], i) => {
    if (o.hatOver) return;
    let m = o.eyes; if (m === 'oneShut') m = i === 0 ? 'squeeze' : 'pop';
    const r = r0 * (m === 'pop' ? 1.12 : 1), X = bx(x, y), Y = by(y), L = lw * 0.72;
    if (m === 'squeeze') {
      const d = i ? -1 : 1;
      p.line(spline([[X - 7 * d, Y - 6], [X + 5 * d, Y, 1], [X - 7 * d, Y + 5]], false), lw * 1.05); return;
    }
    if (m === 'shut') { p.shape(circle(X, Y, r, r * 0.92), pink, L); p.line(spline([[X - r * 0.9, Y + 1], [X, Y + r * 0.5], [X + r * 0.9, Y + 0.5]], false), lw * 0.9); return; }
    p.shape(circle(X, Y, r, r * 0.97), '#fff', L, p.ink, 0, 0);
    if (m === 'cross') { const q = r * 0.42; p.line({ p: [X - q, Y - q, X, Y, X + q, Y + q], closed: false }, L); p.line({ p: [X + q, Y - q, X, Y, X - q, Y + q], closed: false }, L); return; }
    const pr = m === 'pop' ? r * 0.25 : r * 0.34;
    // crossed: each eye looks at the nose first and at the world second
    const inX = m === 'level' ? 0.1 : i ? -0.3 : 0.3, sag = m === 'level' ? 0 : m === 'pop' ? -0.05 : 0.2;
    p.fill(circle(X + (inX + o.lookX * 0.4) * r, Y + clamp(sag + o.lookY * 0.35, -0.6, 0.5) * r, pr, pr * 1.1), p.ink);
    if (m === 'droop' || m === 'down') {
      const cut = m === 'down' ? 0.25 : i ? -0.12 : 0.02, tl = i ? 0.22 : -0.2; // lids hang at different heights
      c.save(); trace(c, circle(X, Y, r + 0.3, r * 0.97 + 0.3), 0, 0); c.clip();
      p.fill(poly([X - r * 1.3, Y - r * 1.4, X + r * 1.3, Y - r * 1.4, X + r * 1.3, Y + (cut + tl) * r, X - r * 1.3, Y + (cut - tl) * r]), pinkD);
      c.restore();
      p.line({ p: [X - r * 1.02, Y + (cut - tl) * r, X, Y + cut * r, X + r * 1.02, Y + (cut + tl) * r], closed: false }, L * 1.15);
      p.line(circle(X, Y, r, r * 0.97), L);
    }
  });
  // cheeks: three quick strokes each
  if (!o.cheeks) for (const k of [0, 1, 2]) { p.line({ p: [bx(-19 + k * 3.4, 33), by(33), bx(-17 + k * 3.4, 37), by(37)], closed: false }, lw * 0.6, HC.nose); if (k < 2) p.line({ p: [bx(17.5 + k * 3.2, 35), by(35), bx(19 + k * 3.2, 39), by(39)], closed: false }, lw * 0.6, HC.nose); }
  const my = by(o.mouth === 'puff' ? 21 : 29), mx = bx(2, 29);
  switch (o.hatOver && o.mouth === 'grin' ? 'wavy' : o.mouth) {
    case 'grin':
      p.shape(moved(S('-14,-6 0,-2 16,-9 15,2 5,10 -6,9 -13,2 z'), mx, my), HC.mouth, lw * 0.8);
      p.shape(moved(S('3,2 11,0 14,8 11,16 6,14 z'), mx, my), HC.tongue, lw * 0.66); p.shape(moved(S('-8,-4! -3,-3! -4,2! -8,1! z'), mx, my), '#fff', lw * 0.4); break;
    case 'puff': p.line(moved(S('-5,1 -2,-1.5 1,1 4,-1.5 7,0.5'), mx, my), lw); { const k = o.cheeks; p.line(spline([[bx(-15 - 5 * k, 38), by(38)], [bx(-10 - 3 * k, 31), by(31)], [bx(-14 - 5 * k, 24), by(24)]], false), lw * 0.72); p.line(spline([[bx(18 + 5 * k, 38), by(38)], [bx(14 + 3 * k, 31), by(31)], [bx(18 + 5 * k, 24), by(24)]], false), lw * 0.72); } break;
    case 'hic': p.shape(circle(mx + 1, my + 2, 7, 9.5), HC.mouth, lw * 0.85); p.fill(circle(mx + 2, my + 7, 4, 3), HC.tongue); break;
    case 'wavy': p.line(moved(S('-10,2 -5,-2 0,3 5,-2 11,2'), mx, my), lw); break;
    case 'sleep': p.shape(circle(mx + 3, my, 5, 4), HC.mouth, lw * 0.7); p.shape(moved(S('0,0 3,5 0,9 -3,5 z'), mx + 9, my + 5), '#bfe8ff', lw * 0.45); break;
    case 'flat': p.line(moved(S('-8,0! 8,0!'), mx, my), lw * 0.8); break;
    case 'smile': p.line(moved(S('-10,-3 0,4 12,-5'), mx, my), lw * 0.95); break;
    case 'dots': p.line(moved(S('-4,0 4,1'), mx, my), lw); break;
    case 'think': p.line(moved(S('-9,-1 0,1 9,-4'), mx, my), lw * 0.9); p.shape(moved(S('3,0 10,-2 13,5 8,9 4,6 z'), mx, my), HC.tongue, lw * 0.6); break;
  }
  // the nose stands out over everything, also over the edge of the eyes
  const nx = bx(3, 41), ny = by(41);
  p.shape(circle(nx, ny, 7.2 + o.red * 1.2, 6.2 + o.red), HC.nose, lw * 0.75); p.line(moved(S('-3,-2 -1,-3.6 2,-3.4'), nx, ny), lw * 0.7, '#fff', 0.9);
}

// ---------- from the simulation to a pose ----------
export function poseOf(v: HikView, calm: boolean, step: number, extra: { oneEye: boolean; family: number }): Pose {
  const o = stand(), s = v.stride;
  const n = Math.floor(s / Math.PI), odd = hash(n, 5) - 0.5, slope = v.slope;
  const swing = (ph: number, amp: number): [number, number, number] => { // one foot: half the time on the pavement, half in the air
    const a = ((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (a < Math.PI) return [lerp(amp, -amp, a / Math.PI), 0, 0];
    const t = (a - Math.PI) / Math.PI; return [lerp(-amp, amp, smooth(t)) + Math.sin(t * Math.PI) * 5, Math.sin(t * Math.PI) * 13 + (t < 0.4 ? 3 : 0), lerp(0.7, -0.45, t) * Math.sin(t * Math.PI)];
  };
  o.sandwich = v.sandwich; o.hatLook = extra.family;
  const walk = (k = 1): void => {
    o.footL = swing(s, 21); o.footR = swing(s + Math.PI, 23);
    // he is always half a step late: the feet go, the body follows, the hat follows the body
    o.lean = (Math.sin(s * 0.5 + 0.4) * 0.17 + Math.sin(s * 0.25) * 0.07 + 0.05) * k + slope * 0.12;
    o.bend = Math.sin(s * 0.5 - 0.5) * 0.22 * k;
    const heavy = Math.pow(Math.abs(Math.cos(s)), 1.4); // lands with weight twice a stride
    o.legs = 28 - heavy * 5 * k + (odd > 0.3 ? -2.5 : 0); o.body = 71 - heavy * 3 * k; o.wide = 1 + heavy * 0.04 * k;
    o.hat = [Math.sin(s * 0.5 - 1) * 2 * k, Math.max(0, Math.sin(s * 2 + 0.6)) * 2.2 * k, 0.2 + Math.sin(s * 0.5 - 1.2) * 0.14 * k];
    o.handL = [-21 + Math.sin(s + 0.6) * 9, 14 + Math.sin(s * 0.5 + 1) * 17 * k]; o.elbowL = -10;
    o.handR = [19 + Math.cos(s * 0.5) * 3, 13 + Math.sin(s + 1.1) * 3]; o.mug = slope * 0.62 + (Math.abs(slope) > 0.02 ? 0 : Math.sin(s * 0.5 + 0.8) * 0.13);
    o.lookX = 0.35 + Math.sin(s * 0.2) * 0.3; o.lookY = 0.15;
  };
  const holdFace = (): void => {
    const k = clamp(v.hold / 0.08), full = clamp(v.hold / 0.9), st = v.strain, shake = calm ? 0 : st;
    o.body = lerp(o.body, 46, k); o.legs = lerp(o.legs, 14.5, k); o.wide = lerp(o.wide, 1.1 + full * 0.1, k); o.lean *= 0.5; o.bend *= 0.5;
    o.cheeks = clamp(k * 0.35 + full * 0.65 + st * 0.25); o.red = clamp(full * 0.62 + st * 0.5); o.mouth = 'puff';
    o.eyes = extra.oneEye ? 'oneShut' : v.hold < 0.12 ? 'droop' : st > 0.02 ? 'pop' : 'squeeze'; if (st > 0.55 && !extra.oneEye) o.eyes = 'squeeze';
    o.lookX = 0; o.lookY = -0.2;
    const j = (a: number): number => (hash(Math.floor(v.hold * 30), a) - 0.5) * shake;
    o.hat = [j(1) * 5, st * 11 + full * 1.5, 0.12 + j(2) * 0.5]; o.dx = j(3) * 3; o.handL = [-13 - full * 3, 3 + full * 5 + j(4) * 6]; o.elbowL = -8 - full * 4;
    o.handR = [16, 11 + full * 6]; o.elbowR = 12; if (Math.abs(slope) < 0.02) o.mug = j(5) * 0.4;
  };
  switch (v.mode) {
    case 'visit': case 'walk':
      if (v.speed > 0.05 || v.mode === 'walk') walk(v.mode === 'visit' ? 0.6 : 1); else { o.lean = Math.sin(step * 0.3) * 0.05; }
      if (v.sinceLand < 0.16 && v.mode === 'walk') { const q = 1 - v.sinceLand / 0.16; o.body -= 13 * q; o.legs -= 7 * q; o.wide += 0.16 * q; o.hat[1] += 5 * q; }
      if (v.holding) holdFace();
      break;
    case 'air': {
      const t = v.airT, up = smooth(1 - t * 2.4), dn = smooth((t - 0.5) * 2.2);
      o.body = 71 + up * 9 - dn * 2; o.wide = 1 - up * 0.1 + dn * 0.03; o.legs = 26 + up * 6 - dn * 3;
      o.footL = [-13 - up * 3 + dn * 3, -2 * up + dn * 7 + 3, 0.7 * up - 0.3]; o.footR = [11 + dn * 8, 3 + dn * 3 - up * 4, 0.7 * up - 0.45 * dn];
      o.handL = [-20, lerp(-12, 27, smooth(t * 3)) - dn * 4]; o.handR = [19, 17 + dn * 5]; o.elbowL = -9;
      o.lean = -0.05 + dn * 0.1; o.hat = [-1 - up * 2, 3 + Math.sin(clamp(t) * Math.PI) * 11, 0.2 - Math.sin(t * Math.PI) * 0.28];
      const fresh = v.sinceHic < 0.22; o.eyes = fresh || v.vy > 2 ? 'pop' : 'droop'; o.mouth = fresh || t < 0.3 ? 'hic' : t < 0.75 ? 'dots' : 'grin'; o.red = fresh ? 0.35 * (1 - v.sinceHic / 0.22) : 0; o.lookY = v.vy > 0 ? -0.5 : 0.5;
      o.mug = clamp(v.vy * 0.03, -0.3, 0.3) + slope * 0.6;
      if (v.holding) { const f = clamp(v.hold / 0.9); o.cheeks = 0.35 + f * 0.65; o.red = f * 0.6; o.mouth = 'puff'; o.eyes = extra.oneEye ? 'oneShut' : 'squeeze'; o.body -= 8 * f; o.wide += 0.1 * f; }
      if (v.spin) { o.rot = v.spin; o.pivot = 60; o.eyes = 'cross'; o.mouth = 'wavy'; o.handL = [-24, 20]; o.handR = [22, 22]; o.footL = [-22, 8, 0.5]; o.footR = [20, 6, -0.5]; }
      break;
    }
    case 'cured': // upright, for once
      o.body = 72; o.legs = 29; { const a = swing(s, 15), b = swing(s + Math.PI, 15); a[1] *= 0.4; b[1] *= 0.4; o.footL = a; o.footR = b; }
      o.eyes = 'level'; o.mouth = 'flat'; o.lookX = 0.3; o.lookY = 0; o.hat = [0, 0, 0]; o.handL = [-6 + Math.sin(s) * 5, -21]; o.elbowL = -3; o.handR = [13, 6]; o.elbowR = 8; o.tie = true; o.mug = slope * 0.6; break;
    case 'sit': sit(o, step, calm); break;
    case 'asleep': sit(o, step, calm); o.eyes = 'shut'; o.mouth = 'sleep'; o.lean = -0.22; o.bend = -0.25; o.hat = [-2, 0, -0.05]; o.handL = [-13, -29]; o.handR = [13, -18]; break;
    case 'fall': fallPose(o, v, step, calm); break;
  }
  if (v.hatOff > 0 && v.hatOff < 1) { const t = v.hatOff, a = Math.sin(t * Math.PI); o.hat = [o.hat[0] - a * 9, o.hat[1] + a * 46, o.hat[2] - t * Math.PI * 2]; o.lookY = -0.9; o.eyes = v.holding ? o.eyes : 'pop'; }
  return o;
}
export function sit(o: Pose, step: number, calm: boolean): void {
  o.legs = 5; o.body = 66; o.wide = 1.06; o.footL = [33, 0, -0.25]; o.footR = [40, 1, -0.75]; o.lean = -0.08; o.bend = -0.1;
  o.handL = [-10, -30]; o.elbowL = -7; o.handR = [17, 8]; o.lookX = 0.9; o.lookY = 0.3; o.mouth = 'wavy'; o.eyes = 'droop'; if (!calm) o.hat = [0, 0, 0.2 + Math.sin(step * 0.4) * 0.04];
}
// the friendly kerb: a trip that he walks away from
export function stumble(o: Pose, t: number): void {
  const k = Math.sin(t * Math.PI); o.rot = 0.5 * k; o.pivot = 14; o.dy += 5 * k; o.handL = [-16, 30]; o.handR = [27, 17]; o.eyes = 'pop'; o.mouth = 'hic'; o.hat = [3 + 4 * k, 3 + 11 * k, 0.4]; o.lookY = 0.7; o.footL = [-24 * k - 6, 14 * k, 0.8 * k];
}
function fallPose(o: Pose, v: HikView, step: number, calm: boolean): void {
  const f = v.fall; if (!f) { sit(o, step, calm); return; }
  const t = f.t;
  if (f.kind === 'trip') {
    if (t < 0.55) { // the moment of understanding
      const k = smooth(t / 0.4); o.rot = lerp(0.5, 0.95, k); o.pivot = 14; o.footL = [-30, 18, 1]; o.footR = [-6, 3, 0.7]; o.handL = [-13, 34]; o.handR = [28, 16]; o.eyes = 'pop'; o.mouth = 'hic'; o.hat = [4 + k * 7, 5 + k * 12, 0.5]; o.lookY = 0.6; o.mug = 0.2; o.dy = 6;
    } else { sit(o, step, calm); const k = seg(t, 0.55, 0.75); o.body -= Math.sin(k * Math.PI) * 12; o.wide += Math.sin(k * Math.PI) * 0.14; o.hat[1] = (1 - k) * 34; o.eyes = t < 1.1 ? 'cross' : 'droop'; }
  } else if (f.kind === 'bonk') {
    o.hatOver = true; o.body = 60 - Math.sin(clamp(t * 4) * Math.PI) * 10; o.legs = 24; o.wide = 1.08; o.mouth = 'wavy'; o.hat = [0, -2, 0.06]; o.handL = [-24, 22]; o.handR = [23, 14];
    if (t > 0.7) { sit(o, step, calm); o.hatOver = true; o.hat = [0, 0, 0.04]; }
  } else if (f.kind === 'woken') {
    o.handL = [-13, -8]; o.handR = [8, 14]; o.mug = 0.1; o.lookY = -0.9; o.lookX = 0.6; o.eyes = 'droop'; o.mouth = 'smile'; o.lean = -0.06; o.handL = [2, 36 + (calm ? 0 : Math.sin(t * 14) * 3)]; o.elbowL = 9; // shakes hands
  } else { o.eyes = 'pop'; o.mouth = 'hic'; o.lookY = 0.8; o.handL = [-15, 38]; o.handR = [15, 38]; o.hat = [0, 14, 0.1]; o.footL = [-16, 4, 0.5]; o.footR = [15, 7, -0.4]; }
}
