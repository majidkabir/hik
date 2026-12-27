// 66 wedding. A wedding in the street: rice in the air, one long table to run along, and the cake at the end. Run the table top. Not into the cake.
// Size: `len` metres in all (6.5 if not said). A stool at 0.05 to 0.55 m (0.42 m high) is the step up; the table top is 0.8 m high from 0.7 m to the end; the cake stands on its last 0.9 m and is 1.9 m tall with the two on top. topAt() gives what he can stand on. The guests sit behind the table, the couple stand behind it beside the cake: nobody is in the way.
// Idle: the guests throw rice in turn and one has nodded off, the flags move, the two sugar people on the cake turn round each other. Tell: the cake is the tallest, whitest thing in the street, and the bride points at it for him.
// hikX: he runs along the top: the plates near him hop, the guests there lean back and stare. rice 0..1: how much is in the air over the way in (it comes down over the 2.5 m before the stool). cake 0..1: he ran into it: it goes over, slowly, off the end where nobody is, and the two on top jump clear, hand in hand.
// Cheap: about 120 shapes with four guests. Guests, table, cloth and flags never change: keep them as ONE PICTURE (part 'still') and draw the rice, the plates and the cake over it every frame (part 'live', about 45 shapes).
import { type Base, type Ctx, C, circle, clamp, F, hash, moved, poly, seg, smooth, spline, start, ticks, zzz } from './kit';
import { person } from './folk';

export interface WeddingState extends Base {
  len?: number;            // metres in all, 6.5
  hikX?: number;           // metres from the origin to him, when he is on the table
  rice?: number;           // 0..1 in the air over the way in
  cake?: number;           // 0..1 he ran into it
  part?: 'still' | 'live'; // for a kept picture: only what never moves, or only what does. Not said: all of it, and the guests move too
}
/** The top of what he can walk on, x metres from the origin: the stool, then the table. Metres; 0 beside them. */
export function topAt(s: WeddingState, x: number): number { const L = s.len ?? 6.5; return x >= 0.05 && x <= 0.55 ? 0.42 : x >= 0.7 && x <= L ? 0.8 : 0; }
const GUEST = [{ body: C.violet, top: 'bun', skin: C.tan }, { body: C.teal, top: 'bald', skin: C.pale }, { body: C.orange, top: 'beret', skin: C.pale, topCol: C.red }, { body: C.blue, top: 'hair', skin: C.brown }, { body: C.green, top: 'cap', skin: C.pale }] as const;
export function draw(ctx: Ctx, s: WeddingState): void {
  const k = start(ctx, s, 401), { p, w, t, c } = k, L = (s.len ?? 6.5) * 100, hx = s.hikX === undefined ? -9999 : s.hikX * 100, rice = clamp(s.rice ?? 0), ck = smooth(s.cake ?? 0), still = s.part !== 'live', live = s.part !== 'still', moves = s.part === undefined && !k.calm;
  const n = Math.max(1, Math.round((L - 330) / 100)), gx = (i: number): number => 140 + (i * (L - 400)) / Math.max(1, n - 1 || 1);
  if (still) {
    // the flags, on two poles
    for (const x of [62, L + 6]) seg(p, [x, 0, x + 1, -130, x, -262], w * 1.2, C.wood);
    p.line(spline([[62, -258], [L * 0.3, -238], [L * 0.7, -238], [L + 6, -258]], false), w * 0.7);
    for (let i = 0, m = Math.round(L / 62); i < m; i++) { const f = (i + 0.5) / m, x = 62 + (L - 56) * f, y = -258 + Math.sin(f * Math.PI) * 21, fl = moves ? Math.sin(t * 5 + i) * 3 : 0; F(p, `-9,0! 9,0! ${fl},20! z`, [C.pink, '#fff', C.sun][i % 3], w * 0.6, x, y); }
    // the guests, behind the table: only their top halves are ever seen
    c.save(); c.translate(0, 26);
    for (let i = 0; i < n; i++) { const g = GUEST[i % 5], x = gx(i), near = Math.abs(x - hx) < 85, asleep = i === 1 && !near, throws = moves && !near && !asleep && Math.sin(t * 4 + i * 2.1) > 0;
      person(k, x, { ...g, bust: true, face: i % 2 ? -1 : 1, eyes: near ? 'wide' : asleep ? 'shut' : 'glad', mouth: near ? 'o' : asleep ? 'flat' : 'smile', look: [0, -0.8], lean: near ? -0.16 : 0, nod: asleep ? 3 : 0, armF: throws ? [16, 168 + Math.sin(t * 16) * 5] : near ? [20, 150] : [10, 112], armB: near ? [-16, 150] : [-6, 112] });
      if (asleep) zzz(k, x + 12, -172, 0.7, 1); }
    c.restore();
    c.save(); c.beginPath(); c.rect(L - 300, -420, 320, 342); c.clip(); // the couple stand: the table hides them from the waist down
    { const b = person(k, L - 172, { body: '#fff', long: true, bust: true, skin: C.tan, top: 'veil', hair: '#3a3550', eyes: ck > 0.2 ? 'wide' : 'glad', mouth: ck > 0.2 ? 'o' : 'smile', armF: [30, 128], armB: [-4, 100] }); if (k.ink && ck < 0.1) ticks(k, b.fx + 8, b.fy, 3, 7, 3, -0.5, 0.5, undefined, 0.7); }
    person(k, L - 212, { body: C.dark, bust: true, skin: C.pale, top: 'tall', topCol: C.dark, eyes: ck > 0.2 ? 'wide' : 'open', look: [0.8, ck > 0.2 ? 0 : -0.2], mouth: ck > 0.2 ? 'o' : 'smile', armF: [10, 100], armB: [16, 102] });
    c.restore();
    // stool, table and cloth
    F(p, '5,-42! 55,-42! 55,-35! 5,-35! z', C.wood, w); seg(p, [12, -35, 9, 0], w * 1.3, C.wood); seg(p, [48, -35, 51, 0], w * 1.3, C.wood);
    for (const x of [84, L - 14]) seg(p, [x, -34, x, 0], w * 1.7, C.wood);
    { const q: number[][] = [[66, -80, 1], [L + 4, -80, 1], [L + 4, -40, 1]]; for (let x = L - 24, i = 0; x > 70; x -= 30, i++) q.push([x, i % 2 ? -41 : -32]); q.push([66, -40, 1]); p.shape(spline(q, true), '#fff', w * 1.05); if (k.ink) seg(p, [68, -62, L / 2, -60, L + 2, -62], w * 1.3, C.pink); }
    { const x = (gx(0) + gx(1)) / 2; F(p, '-8,0! -11,-16 -5,-26! 5,-26! 11,-16 8,0! z', C.sky, w * 0.8, x, -80); for (const [dx, dy, col] of [[-10, -40, C.red], [2, -47, C.sun], [12, -38, C.pink]] as const) { if (k.ink) seg(p, [x, -106, x + dx, -80 + dy], w * 0.6, C.leaf); p.shape(circle(x + dx, -80 + dy, 6.5), col, w * 0.6); } } // flowers
    { const x = n > 2 ? (gx(1) + gx(2)) / 2 : gx(0) - 50; p.shape(circle(x, -93, 13, 12), C.sun, w * 0.8); if (k.ink) { seg(p, [x - 12, -96, x - 22, -101, x - 23, -107], w * 1.2); p.line(circle(x + 15, -93, 6, 7), w * 0.9); } p.shape(circle(x, -106, 4), C.sun, w * 0.6); } // a teapot
  }
  if (live) {
    for (let i = 0, m = Math.round((L - 250) / 62); i < m; i++) { const x = 104 + i * ((L - 250) / m) , near = Math.abs(x - hx) < 60, hop = near ? (k.calm ? 7 : Math.abs(Math.sin(t * 19 + i)) * 12) : 0; p.shape(circle(x, -83 - hop, 13, 3.6), '#fff', w * 0.7); p.shape(circle(x - 1, -87 - hop * 1.5, 5.5, 3.6), [C.pink, C.leaf, C.orange][i % 3], w * 0.5); if (near && k.ink) ticks(k, x, -80, 13, 5, 2, -2.9, -0.2, undefined, 0.6); }
    // the cake
    const cx = L - 45; c.save(); c.translate(cx + 40, -80); c.rotate(ck * 1.25); c.translate(-40, 0);
    ([[40, 0, 36, C.pink], [29, 36, 32, C.sun], [18, 68, 26, C.pink]] as [number, number, number, string][]).forEach(([r, y, h, col], i) => { const sl = ck * i * 9; p.shape(poly([-r + sl, -y, r + sl, -y, r - 2 + sl, -y - h, -r + 2 + sl, -y - h]), '#fff', w * 1.05); if (k.ink) { const q: number[] = []; for (let j = 0; j <= 8; j++) q.push(-r + 3 + sl + ((r * 2 - 6) * j) / 8, -y - h + 7 + (j % 2 ? 7 : 0)); p.line({ closed: false, p: q }, w * 1.1, col); for (let j = 0; j < 3; j++) p.fill(circle((j - 1) * r * 0.6 + sl, -y - 7, 2.6), C.red); } });
    c.restore();
    { const sp = k.calm ? 0.6 : t * 1.6, jx = cx - ck * 74, jy = -174 - Math.sin(ck * Math.PI) * 46 + ck * 92, d = Math.cos(sp) * 6 * (1 - ck) + ck * 6; // the two on top
      for (const [dx, col] of [[-d, '#fff'], [d, C.dark]] as const) { F(p, '-4,0! 4,0! 2,-11! -2,-11! z', col, w * 0.5, jx + dx, jy); p.shape(circle(jx + dx, jy - 14, 3.4), C.pale, w * 0.45); } if (ck > 0.1 && ck < 0.95) ticks(k, jx, jy - 22, 5, 6, 3, -2.4, -0.7, undefined, 0.6); }
    if (rice > 0) for (let i = 0, m = Math.round(rice * 30); i < m; i++) { const f = k.calm ? hash(i, 3) : (t * 0.55 + hash(i, 3)) % 1, x = -250 + hash(i, 1) * 360 + f * 26, y = -262 + f * 250; p.shape(moved(circle(0, 0, 5, 2.4), x, y, hash(i, 2) * 3 + (k.calm ? 0 : t * 5)), '#fff', w * 0.45); }
  }
  k.end();
}
