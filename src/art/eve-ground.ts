// Tonight, down on the pavement and on the things: what stays in the snow, what lies in the ground, what sits on top of the bins.
import type { GameView, HikView, ObstacleView } from '../contract';
import { type Cam, sx } from './ground';
import { drawHat, drawHik, poseOf, stand } from './hik';
import { houseBody, type HousePose, restPose } from './house';
import { HATC } from './eves';
import { circle, clamp, type Ctx, hash, lerp, moved, type Pen, poly, S, smooth, spline } from './pen';
import { BIRO, INK, isBiro, type Look, PAL } from './places';
import type { Env } from './things';

/** Snow remembers everything: every step, every x, and every landing, hat and all. */
export class Tracks {
  private steps: [number, number, number][] = []; private step = 0; private hic = 9; private land = 9; private x = 0; private t = 0;
  listen(v: GameView): void {
    const h = v.hik, n = Math.floor(h.stride / Math.PI); if (v.t < this.t - 0.05 || h.x < this.x - 2) this.steps = []; const add = (x: number, kind: number, k: number): void => { this.steps.push([x, kind, k]); };
    if (n !== this.step && h.mode === 'walk' && h.sinceLand > 0.2) add(h.x + 0.2, n % 2 ? 1 : 0, 0); if (h.sinceHic < this.hic - 0.02 && h.mode !== 'visit' && h.y < 0.6) add(h.x - h.speed * h.sinceHic, 2, 0); if (h.sinceLand < this.land - 0.02 && h.mode === 'walk') add(h.x - h.speed * h.sinceLand, 3, clamp((h.sinceHic - h.sinceLand) / 0.95));
    this.step = n; this.hic = h.sinceHic; this.land = h.sinceLand; this.x = h.x; this.t = v.t; this.steps = this.steps.filter((q) => q[0] > v.camX - 1.5).slice(-60);
  }
  draw(ctx: Ctx, p: Pen, c: Cam, gy: (x: number) => number, look: Look, pits: [number, number][]): void {
    const k = c.ppm / 100, shade = isBiro(look) ? '#a9bdf0' : '#8fa8dc', deep = isBiro(look) ? BIRO : '#6d86c4'; p.halo = 0; p.mono = ''; p.amp = 0;
    for (let i = Math.floor((c.camX - 1) / 2.6); i * 2.6 < c.camX + c.w / c.ppm + 1; i++) { // somebody has hopped along here before him. On one shoe
      const X = sx(c, i * 2.6 + 0.4 * hash(i, 81)); if (pits.some(([a, b]) => X + 80 * k > a && X - 80 * k < b)) continue; ctx.save(); ctx.translate(X, gy(i * 2.6) + 58 * k); ctx.rotate((hash(i, 82) - 0.5) * 0.24); ctx.scale(k, k); p.begin(i); p.fill(S('-68,-12 -30,-17 20,-13 58,-10 70,2 56,14 16,13 -30,17 -66,13 z'), shade); for (const q of [-46, -30, 14, 30, 46]) p.line({ closed: false, p: [q, -9, q + 3, 1, q, 11] }, 4.4, '#fff', 0.8); p.line({ closed: false, p: [74, 16, 92, 12, 110, 20] }, 3, shade); ctx.restore(); // and the lace
    }
    this.steps.forEach(([x, kind, z], i) => { const X = sx(c, x); ctx.save(); ctx.translate(X, gy(x)); ctx.scale(k, k); p.begin(i);
      if (kind < 2) { const y = kind ? 13 : 22; p.fill(moved(S(kind ? '-14,-5 6,-5 17,-3 17,3 6,5 -14,5 z' : '-13,-5 2,-6 12,-3 12,4 2,6 -13,4 z'), 0, y), shade); if (kind) p.line({ closed: false, p: [-10, y, 2, y, 12, y] }, 2.4, deep); }
      else if (kind === 2) for (const d of [1, -1]) p.line({ closed: false, p: [-17, 32 - 11 * d, 0, 32, 17, 32 + 11 * d] }, 6, '#e58f9d', 0.8);
      else { const w = 0.72 + 0.5 * z; ctx.translate(0, 34); ctx.scale(w, w * 0.8); p.fill(S('-30,-12 -10,-20 16,-19 32,-8 34,8 14,18 -14,19 -32,8 z'), shade); p.fill(S('-28,-8! -62,-26 -66,-18 -30,8! z'), shade); p.fill(S('28,-8! 64,-24 68,-14 30,8! z'), shade); p.fill(S('-24,-14! -10,-52! 0,-54 24,-14! z'), shade); p.fill(S('-34,-18 0,-22 36,-16 34,-10 -34,-12 z'), deep); for (const e of [-9, 10]) p.line({ closed: false, p: [e - 5, -2, e, 1, e + 5, -2] }, 3.4, deep); p.fill(circle(1, 7, 6, 4.4), deep); }
      ctx.restore(); });
  }
}
const FLAKES = 46;
export function flakes(ctx: Ctx, c: Cam, t: number, camX: number): void { // out of the hole punch
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8fa8dc'; ctx.lineWidth = 0.8; ctx.beginPath(); const H = c.ground + 10, W = c.w + 40;
  for (let i = 0; i < FLAKES; i++) { const z = 0.5 + 0.8 * hash(i, 1), s = c.calm ? i * 40 : t * (26 + 34 * z), y = (hash(i, 2) * H + s) % H, x = (((hash(i, 3) * W + Math.sin(s * 0.03 + i) * 14 - camX * c.ref * 0.4 * z) % W) + W) % W - 20, r = 1.5 + 2.2 * z; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.fill(); ctx.stroke();
}

/** What is in the ground, and what somebody left on it. Only where nothing is written. */
export function groundOf(ctx: Ctx, p: Pen, c: Cam, v: GameView, look: Look): void {
  const eve = v.tonight, D = c.h - c.ground, u = c.w / 390, biro = isBiro(look); if (v.texts.some((t) => t.style !== 'record' && t.style !== 'last' && t.style !== 'sitting') || v.thumb || v.paused !== undefined) return;
  const each = (L: number, f: (i: number) => void, y: number): void => { for (let i = Math.floor(v.camX / L) - 1; i * L < v.camX + c.w / c.ppm + 1; i++) { const X = sx(c, i * L + L * 0.6 * hash(i, 91)); if (v.obstacles.some((q) => q.id === 'undrawn' && Math.abs(sx(c, q.x + q.w / 2) - X) < 80 * u)) continue; ctx.save(); ctx.translate(X, c.ground + D * (y + 0.16 * hash(i, 92))); ctx.scale(u, u); p.begin(i); f(i); ctx.restore(); } };
  p.halo = 0; p.amp = c.calm ? 0 : 0.5; p.mono = biro ? BIRO : ''; p.paper = '#fff'; p.ink = biro ? BIRO : PAL[look].line;
  if (eve === 'digging') each(2.3, (i) => { switch (((i % 6) + 6) % 6) { // a cut through the street
    case 0: p.shape(S('-24,-4 -30,-12 -20,-14 -16,-6 16,-4 20,-14 30,-10 26,-2 32,6 22,10 16,3 -16,2 -22,10 -31,6 z'), '#fffaf0', 2.4); break; // a bone
    case 1: p.shape(S('-14,-18! 8,-18! 8,2 26,8 26,16! -14,16! z'), '#8a5a3a', 2.4); p.line(S('-14,10 6,11 26,11'), 2, '#4a2a14'); break; // the other boot
    case 2: p.line(S('-26,6 -14,-6 0,6 14,-6 26,5'), 7, '#ff8ab3', 1); p.fill(circle(28, 2, 1.8), INK); p.line(S('24,8 28,10 32,7'), 1.6); break; // a worm. it is fine
    case 3: p.shape(S('-24,-14! 24,-14! 24,14! -24,14! z'), '#a06a44', 2.4); p.shape(S('-26,-14 -20,-26 20,-26 26,-14! z'), '#c98a5a', 2.4); p.shape(circle(0, -4, 5), '#ffd400', 2); break; // treasure. nobody has noticed
    case 4: p.shape(S('-22,0 -8,-11 14,-8 22,0! 34,-10! 32,10! 22,1! 12,9 -8,10 z'), '#cfe2e8', 2.4); p.line({ closed: false, p: [-14, -4, -10, 0] }, 2); p.line({ closed: false, p: [-14, 0, -10, -4] }, 2); break;
    default: p.shape(circle(0, 0, 15, 13), '#fffaf0', 2.4); p.fill(circle(-5, -1, 3.6, 4.4), p.ink); p.fill(circle(6, -1, 3.6, 4.4), p.ink); drawHat(p, 1, -14, 0.1, 2.4); break; // one of his
  } }, 0.52);
  else if (eve === 'ducks') each(1.15, (i) => { for (const [x, y] of [[0, 0], [17, 7], [34, -1], [51, 7]]) { p.line({ closed: false, p: [x, y, x + 8, y + 1, x + 15, y - 5] }, 2.6, '#e9a21c'); p.line({ closed: false, p: [x, y, x + 9, y + 2, x + 17, y + 1] }, 2.6, '#e9a21c'); p.line({ closed: false, p: [x, y, x + 8, y + 3, x + 14, y + 8] }, 2.6, '#e9a21c'); } if (i % 3 === 0) { p.shape(poly([14, 18, 52, 16, 54, 42, 15, 44]), '#e0a25e', 2.4); p.line({ closed: false, p: [14, 27, 34, 26, 53, 25] }, 3, '#fff2c0'); } }, 0.3);
  else if (eve === 'bed') each(7.5, (i) => { if (i % 2) { p.line(spline([[-40, 0], [0, -8], [60, 6], [130, -4], [230, 12]], false), 2.4, '#8a90a0'); return; } // it rolled
    ctx.rotate(-0.12); p.shape(poly([-60, -7, 70, -7, 70, 7, -60, 7]), '#ffcc00', 2.4, INK); p.line({ closed: false, p: [-60, 0, 0, 1, 70, 0] }, 1.6, '#c98a00'); p.shape(poly([70, -7, 94, 0, 70, 7]), '#f3d9b0', 2.4, INK); p.fill(poly([86, -2.4, 94, 0, 86, 2.4]), INK); p.shape(poly([-76, -7, -60, -7, -60, 7, -76, 7]), '#ff8ab3', 2.4, INK); }, 0.5);
  else if (eve === 'birthday') each(0.5, (i) => { for (let k = 0; k < 3; k++) { const a = hash(i, k), x = 30 * a, y = 90 * hash(i, k, 2) - 50; p.fill(moved(poly([-3.4, -2, 3.4, -2.4, 3, 2.4, -3, 2]), x, y, a * 9), HATC[(i * 3 + k + 60) % 6]); } }, 0.4);
  p.mono = ''; p.ink = INK;
}

// ---------- on the things ----------
const TOPS: Partial<Record<ObstacleView['id'], [number, number, number][]>> = { bin: [[0, 71, -98]], kerb: [[-1, 31, -20]], barrier: [[4, 27, -158]], hammock: [[-6, 246, -169]], bikes: [[-20, 20, -91], [70, 110, -91], [170, 210, -91]], ducks: [], washing: [[-24, 204, -314]], cone: [[16, 34, -68]], jogger: [[8, 42, -124]] };
export function onThing(p: Pen, o: ObstacleView, e: Env, eve: GameView['tonight'], look: Look): void { // origin: its front edge, cm, y down
  if (o.word || o.ghost !== undefined || !eve || p.halo > 0) return; const w = e.lw, top = -(o.hi > 3 ? 1.7 : o.hi) * 100, W = o.w * 100;
  switch (eve) {
    case 'snow': if (o.squash) return; for (const [a, b, y0] of o.asleep ? [[2, 108, -o.hi * 100] as [number, number, number]] : TOPS[o.id] ?? []) { const y = y0, n = Math.max(2, Math.round((b - a) / 24)), pts: number[][] = [[a - 5, y + 3], [a, y - 9]]; for (let i = 1; i < n; i++) pts.push([lerp(a, b, i / n), y - 13 - 4 * hash(i, o.key)]); pts.push([b, y - 9], [b + 5, y + 4]); for (let i = n; i > 0; i--) pts.push([lerp(a, b, (i - 0.5) / n), y + (i % 2 ? 9 : 2)]); p.shape(spline(pts, true), '#fff', w * 0.8); } break;
    case 'birthday': { // a candle for the cones, and a balloon for everybody else
      if (o.id === 'cone' && !o.gone) { const y = -69 * (o.squash ? 0.6 : 1), out = e.calm ? 0 : o.y ? 1 : 0; p.shape(poly([21, y + 2, 21, y - 17, 29, y - 17, 29, y + 2]), '#ff8ab3', w * 0.7); if (!out) flame(p, 25, y - 20, e.calm ? 0 : e.t, w); return; }
      if (o.id === 'lamp' || o.id === 'undrawn' || o.id === 'washing' || o.id === 'hammock' || o.id === 'crossout') return; const sw = e.calm ? 4 : Math.sin(e.t * 2 + o.key) * 8, x = W * 0.8, y = top - 74; p.line(spline([[x, top + 6], [x + 5, top - 22], [x + sw, y + 20]], false), w * 0.6); p.shape(spline([[x + sw, y + 21, 1], [x + sw - 17, y - 4], [x + sw, y - 24], [x + sw + 17, y - 4]], true), HATC[Math.abs(o.key) % 6], w * 0.9); p.line({ closed: false, p: [x + sw - 8, y - 8, x + sw - 4, y - 14] }, w, '#fff'); break; }
    case 'ducks': if (o.id === 'ducks') { for (let i = 0; i < Math.round((W - 40) / 40) + 1; i++) { const x = i ? 62 + (i - 1) * 40 : 28, b = o.act > 0.1 || e.calm ? 0 : Math.max(0, Math.sin(e.t * 9 + i * 1.3)) * 2, k = i ? 0.72 : 1; p.shape(poly([x + 6 * k, -13 * k - b, x + 25 * k, -14 * k - b, x + 26 * k, 1 - b, x + 7 * k, 1 - b]), ['#b5473c', '#8a5a3a', '#2f5fb0', '#7a4be0', '#12a5a0'][i], w * 0.75); p.line({ closed: false, p: [x + 11 * k, -14 * k - b, x + 15 * k, -19 * k - b, x + 20 * k, -14 * k - b] }, w * 0.75); } } break;
    case 'glasswater': if (o.id === 'bin' && !o.squash && !o.asleep && !o.act) { p.shape(poly([26, -99, 24, -120, 42, -120, 40, -99]), '#f0fbff', w * 0.8); p.fill(poly([26.5, -101, 25.4, -113, 40.6, -113, 39.5, -101]), '#35b6ff'); } break;
    default: break;
  }
  void look;
}
export function flame(p: Pen, x: number, y: number, t: number, w: number): void { const s = Math.sin(t * 13) * 2; p.shape(spline([[x, y + 3, 1], [x - 6, y - 5], [x + s, y - 19, 1], [x + 6, y - 5]], true), '#ffd400', w * 0.6); p.fill(circle(x, y - 2, 2.6, 3.8), '#ff7a00'); }
/** Digging: somebody leans on his spade behind every hole and looks into it. So does he. */
export function lookers(p: Pen, o: ObstacleView, e: Env, hic: number): void { // origin: left edge of the hole
  const w = e.lw, W = o.w * 100, start = hic < 0.6 ? 16 * Math.sin(smooth(hic / 0.6) * Math.PI) : 0; for (const [x, d, col] of [[W + 52, -1, '#2f5fb0'], ...(o.w > 1.6 ? [[W + 96, -1, '#b5473c'] as const] : [])] as [number, number, string][]) {
    const c = p.ctx; c.save(); c.translate(x, -start); c.scale(d, 1); p.tube({ closed: false, p: [-8, -40, -9, -20, -10, 0] }, 7, '#3a3550', w * 0.8); p.tube({ closed: false, p: [6, -40, 8, -20, 9, 0] }, 7, '#3a3550', w * 0.8); p.shape(S('-17,-38! 14,-38! 26,-74 20,-88 2,-92 -14,-78 z'), '#ffd400', w); p.line(S('-15,-56 20,-58'), w * 1.4, '#fff'); void col;
    p.line({ closed: false, p: [38, -76, 36, -36, 34, -2] }, w * 1.8, '#a8673a'); p.shape(poly([26, -12, 42, -11, 40, 6, 29, 6]), '#c9ccd6', w * 0.8); p.tube({ closed: false, p: [10, -76, 24, -66, 37, -72] }, 6, '#ffd400', w * 0.8);
    c.translate(24, -98); c.rotate(0.5); p.shape(circle(0, 0, 14, 15), '#c98a5a', w); p.shape(circle(9, 0, 4.6), '#fff', w * 0.6); p.fill(circle(11, 2, 2), p.ink); p.shape(circle(15, 6, 5, 4), '#e8885a', w * 0.7); p.shape(spline([[-17, -4, 1], [-14, -17], [0, -23], [14, -17], [17, -4, 1]], true), '#ff9a1f', w); p.line(S('-19,-4 0,-6 23,-3'), w * 1.6); c.restore();
  }
}

// ---------- the other one ----------
/** On the far side, upside down, he does everything 0.4 s later. At the first door he simply goes in. */
export class Other {
  private past: { t: number; h: HikView; camX: number }[] = []; home = -1; private seen = false; private x = 0; private lastT = 0; private hx = 0; private camAt = 0;
  draw(ctx: Ctx, p: Pen, c: Cam, v: GameView, top: number, far: number, lw: number): void {
    const h = v.hik; if (v.t < this.lastT - 0.05 || h.x < this.x - 2) { this.past = []; this.home = -1; this.seen = false; } this.x = h.x; this.lastT = v.t; this.past.push({ t: v.t, h: { ...h }, camX: v.camX }); while (this.past.length > 2 && this.past[1].t < v.t - 0.4) this.past.shift(); if (this.past.length > 90) this.past.splice(0, 30);
    const H = v.house, on = H && (H.phase === 'approach' || H.phase === 'turn' || H.phase === 'tag'); if (on) this.seen = true; const went = this.seen && H && H.phase !== 'approach' && H.phase !== 'waiting', z = far * 1.3, X = (h.x - v.camX) * c.ppm * 0.8 + c.w * 0.3; // he walks a little ahead, so that both can be seen
    if (went && this.home < 0) { this.home = v.t; this.hx = X + 4; this.camAt = v.camX; }
    const since = this.home < 0 ? -1 : v.t - this.home, out = (x: number): void => { ctx.save(); ctx.translate(x, top - 3); ctx.scale(z, -z); }; if (since > 9) return;
    p.mono = ''; p.paper = '#fff'; p.ink = INK; p.amp = c.calm ? 0 : 0.7; const env: Env = { lw: lw * 1.2, t: v.t, step: c.step, calm: c.calm, night: 1, hikDx: 0, tr: (k) => k, ink: INK, biro: false };
    if (this.seen) { const rem = H && H.phase === 'approach' ? Math.max(0, H.x - h.x) : 0, X0 = since < 0 ? X + 30 * z + rem * c.ppm * 0.55 : this.hx + 30 * z - (v.camX - this.camAt) * 0.26 * c.ref; if (X0 < c.w + 40 && X0 > -330 * z) { const o: HousePose = restPose(); o.door = since < 0 ? (rem < 1.2 ? 0.5 : 0) : since < 0.9 ? 1 : 1 - smooth((since - 0.9) / 0.25); const off = since > 1.7; o.lights = off ? [0, 0, 0, 0] : [1, 1, 1, 1]; o.lid = off ? 1.15 : 0.3; o.lookX = -0.6; out(X0); p.halo = 1.4; p.hx = p.hy = 0; p.begin(5); houseBody(p, o, env); p.halo = 0; p.begin(5); houseBody(p, o, env); ctx.restore(); } }
    if (since > 0.75) return; const d = this.past[0].h, live = h.fall ? { ...d, mode: 'walk' as const, speed: 0, holding: false, fall: undefined, y: 0 } : { ...d, hats: 0 }; if (live.mode === 'visit') { live.mode = 'walk'; live.y = 0; live.sinceLand = 9; } if (since >= 0) { live.y = 0; live.mode = 'walk'; live.holding = false; live.sinceLand = 9; }
    const o = poseOf(live, c.calm, c.step, { oneEye: false, family: 0, face: 1.05 }); o.tint = '#8fd0ff'; o.hats = []; if (since >= 0) { o.handR = [30, 20]; o.lookX = 1; } if (h.fall) Object.assign(o, { ...stand(), tint: '#8fd0ff', lookY: -0.6, lookX: -0.8, eyes: 'pop', mouth: 'hic', handL: [2, 34], elbowL: 9 }); // it was him who fell. He takes his mug a little further away
    out(X + (since > 0 ? 34 * z * smooth(since / 0.5) : 0)); ctx.translate(0, -live.y * 100); if (since > 0.3) ctx.scale(1 - smooth((since - 0.3) / 0.4) * 0.4, 1 - smooth((since - 0.3) / 0.4) * 0.35); p.halo = 1.6; p.hx = p.hy = 0; p.begin(8 + c.step); drawHik(p, o, lw * 1.15); p.halo = 0; p.begin(8 + c.step); drawHik(p, o, lw * 1.15); ctx.restore();
  }
  get justIn(): boolean { return this.home >= 0 && this.lastT - this.home > 1.2 && this.lastT - this.home < 3.6; }
}
