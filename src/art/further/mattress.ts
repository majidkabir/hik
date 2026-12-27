// 6 mattress. Somebody put it out on the pavement. It is asleep, and it is the softest thing in the street.
// Size: 1.9 m long, 0.34 m high (he hops it or comes down on it).
// Idle: it snores, and one spring that has come out of the far end nods. Tell: the z's (this one is harmless, it is a bed).
import { type Base, type Ctx, C, circle, eye, lerp, poly, pressed, ringing, seg, shut, smooth, spline, start, zzz } from './kit';

export interface MattressState extends Base {
  w?: number;      // metres long, 1.9 if not said
  dent?: number;   // 0..1: how deep he lies in it, for as long as he lies
  dentX?: number;  // metres from the front edge to where he lies; the middle if not said
  squash?: number; // 1..0 after he came down on it, as for every lid: flat, the spring answers, it looks who that was, and smiles
}
export function draw(ctx: Ctx, s: MattressState): void {
  const k = start(ctx, s, 61), { p, w, t } = k, W = (s.w ?? 1.9) * 100, sq = s.squash ?? 0, u = 1 - sq, hit = sq > 0 ? (k.calm ? 0.5 : 1) : 0;
  const dent = Math.max(s.dent ?? 0, hit * pressed(u)), dx = (s.dentX ?? (s.w ?? 1.9) / 2) * 100, ring = hit * ringing(u), br = k.calm || dent > 0 ? 0 : Math.sin(t * 1.7) * 1.3;
  const top = (x: number): number => -34 - br * Math.sin((x / W) * Math.PI) + (dent * 17 - ring * 6) * Math.exp(-(((x - dx) / 34) ** 2));
  // the spring at the far end: it nods, and when he lands it stands up
  const sp = k.calm ? 0 : Math.sin(t * 2.3) * 0.25 - ring * 1.6 - hit * pressed(u) * 0.8, q: number[] = [];
  for (let i = 0; i <= 20; i++) { const f = i / 20, r = 9 * (1 - f * 0.25), a = f * Math.PI * 6; q.push(W - 78 + Math.sin(a) * r + f * f * 30 * sp, top(W - 78) + 2 - f * 36 * (1 + ring * 0.5) + Math.cos(a) * 2.4); }
  p.line({ closed: false, p: q }, w * 0.85, k.ink ? '#6d7380' : undefined);
  { const x = W - 52, y = top(W - 30) + 3; p.shape(spline([[x, y - 2], [x + 6, y - 13], [x + 26, y - 15], [x + 44, y - 11], [x + 48, y - 1], [x + 24, y + 2]], true), '#fff', w * 0.9); } // a pillow, so that nobody takes it for a kerb
  const body: number[][] = [[3, -1, 1], [W - 3, -1, 1], [W + 4, -15], [W - 3, top(W - 3), 1]];
  for (let i = 9; i >= 1; i--) body.push([(W * i) / 10, top((W * i) / 10)]);
  body.push([3, top(3), 1], [-4, -15]);
  p.shape(spline(body, true), '#f4f7ff', w * 1.05);
  if (k.ink) {
    for (let x = 46; x < W - 8; x += 18) seg(p, [x, top(x) + 5, x + 1, -5], w * 1.5, '#7d95ff'); // ticking
    seg(p, [4, -7, W / 2, -6, W - 4, -7], w * 0.55);
    for (const x of [W * 0.42, W * 0.62, W * 0.82]) p.fill(circle(x, lerp(top(x), -1, 0.5), 2.2), p.ink); // buttons
    p.shape(poly([W - 40, -22, W - 24, -23, W - 23, -10, W - 39, -9]), C.pink, w * 0.6); // a patch
  }
  // its face, at the end he comes from
  if (hit && u < 0.35) { eye(p, 13, top(13) + 10, 5.6, w, 0, -0.6); eye(p, 28, top(28) + 10, 5.6, w, 0, -0.6); p.shape(circle(21, -8, 3.4, 4), '#5c0a2c', w * 0.6); }
  else if (hit) { shut(p, 13, top(13) + 10, 4.5, w, true); shut(p, 28, top(28) + 10, 4.5, w, true); if (k.ink) seg(p, [14, -10, 21, -6, 28, -10], w * 0.8); }
  else if (dent > 0.3) { shut(p, 13, top(13) + 11, 4.5, w, true); shut(p, 28, top(28) + 11, 4.5, w, true); if (k.ink) seg(p, [15, -9, 21, -6.5, 27, -9], w * 0.8); }
  else { shut(p, 13, -22, 4.8, w); shut(p, 28, -22, 4.8, w); p.shape(circle(21, -9, 2.2 + smooth(Math.sin(t * 1.7) * 0.5 + 0.5) * 1.6), '#5c0a2c', w * 0.5); zzz(k, 12, -48, 0.9, -1); }
  k.end();
}
