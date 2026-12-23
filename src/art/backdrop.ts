// Keeps the stretches of backdrop in offscreen canvases and slides them past. At most one new stretch is drawn per frame.
import type { GameView } from '../contract';
import { type Cam } from './ground';
import { drawHik, stand } from './hik';
import { circle, clamp, type Ctx, hash, lerp, Pen, S, moved, smooth, spline } from './pen';
import { type Build, type Chunk, buildAgain, buildFar, buildGranny, buildNear, buildSky, CHUNK, coneFace, type Look, PAL, gridPattern } from './places';

const NEAR = 0.5, FAR = 0.26; // how fast each end of the paper goes by
export class Backdrop {
  private q = 1;
  private tiles = new Map<string, Chunk>(); private skies = new Map<string, HTMLCanvasElement>(); private jobs = new Map<string, Build>(); private frame = -1; private said = ''; private grans = new Map<string, HTMLCanvasElement>(); private pics = new Map<string, Generator<undefined, HTMLCanvasElement>>();
  reset(dpr: number): void { this.q = Math.min(dpr, 2); this.tiles.clear(); this.skies.clear(); this.jobs.clear(); this.pics.clear(); this.grans.clear(); }
  private pic(store: Map<string, HTMLCanvasElement>, key: string, make: () => Generator<undefined, HTMLCanvasElement>, now: boolean): HTMLCanvasElement | undefined {
    const have = store.get(key); if (have) return have; let g = this.pics.get(key); if (!g) { g = make(); this.pics.set(key, g); } if (!now) return undefined;
    for (;;) { const r = g.next(); if (r.done) { this.pics.delete(key); if (store.size > 4) store.delete(store.keys().next().value!); store.set(key, r.value); return r.value; } }
  }

  private keep(key: string, t: Chunk): Chunk { if (this.tiles.size >= 20) this.tiles.delete(this.tiles.keys().next().value!); this.tiles.set(key, t); return t; }
  private job(kind: 'n' | 'f', look: Look, idx: number, late: boolean, scale: number, words: (k: string) => string): [string, Build | undefined] {
    const i = ((idx % 4) + 4) % 4, key = kind + look + i + (late ? 'l' : ''); if (this.tiles.has(key)) return [key, undefined];
    let g = this.jobs.get(key); if (!g) { g = kind === 'n' ? buildNear(look, i, late, scale, words) : buildFar(look, i, late, scale); this.jobs.set(key, g); } return [key, g];
  }
  private tile(kind: 'n' | 'f', look: Look, idx: number, late: boolean, scale: number, words: (k: string) => string): Chunk {
    const [key, g] = this.job(kind, look, idx, late, scale, words); let t = this.tiles.get(key);
    if (t) { this.tiles.delete(key); this.tiles.set(key, t); return t; }
    for (;;) { const r = g!.next(); if (r.done) { t = r.value; break; } } this.jobs.delete(key); return this.keep(key, t); // needed now
  }
  // the rest of this place, and the next one, two milliseconds at a time
  private ahead(v: GameView, c: Cam, top: number, near: number, far: number, words: (k: string) => string): void {
    const until = performance.now() + 2, late = v.night > 1, next = (v.place % 5) + 1 as Look, looks: [Look, boolean][] = [[v.place, late], [next, late || v.place === 5]];
    this.pic(this.skies, 's' + next, () => buildSky(next, c.w, c.ground + 8, top, c.ground, this.q), false); if (next === 3 || v.place === 3) this.pic(this.grans, this.granKey(c), () => this.granny(c), false);
    const tidy = v.pickups.some((k) => k.id === 'boo'); if (tidy) this.pic(this.skies, 's6', () => buildSky(6, c.w, c.ground + 8, top, c.ground, this.q), false);
    for (const [key, g] of this.pics) { while (performance.now() < until) { const r = g.next(); if (r.done) { const store = key[0] === 's' ? this.skies : this.grans; this.pics.delete(key); if (store.size > 4) store.delete(store.keys().next().value!); store.set(key, r.value); break; } } if (performance.now() >= until) return; }
    if (tidy) for (let i = 0; i < 4; i++) this.job('n', 6, i, late, near, words);
    if (!this.jobs.size) for (const [look, l] of looks) for (let i = 0; i < 4; i++) { this.job('n', look, i, l, near, words); if (look !== 5) this.job('f', look, i, l, far, words); }
    for (const [key, g] of this.jobs) { while (performance.now() < until) { const r = g.next(); if (r.done) { this.jobs.delete(key); this.keep(key, r.value); break; } } if (performance.now() >= until) break; }
  }
  private granKey(c: Cam): string { return 'g' + Math.round(c.ppm / 5); }
  private granny(c: Cam): Generator<undefined, HTMLCanvasElement> { return buildGranny(c.w * 0.66, Math.min(c.ground * 0.68, c.ppm * 7.4), c.ppm, this.q); }
  geometry(c: Cam, safeTop: number): { top: number; far: number } { const top = safeTop + 46; return { top, far: (c.h * 0.31) / 470 }; } // far pavement, and scale of the far side (px per cm)

  draw(ctx: Ctx, look: Look, v: GameView, c: Cam, safeTop: number, x0: number, x1: number, words: (k: string) => string, behind?: () => void): void {
    const G = this.geometry(c, safeTop), late = v.night > 1, P = PAL[look], still = c.calm || look === 6;
    const said = words('noteWho'); if (said !== this.said) { this.said = said; this.tiles.clear(); this.jobs.clear(); } // another language
    const sky = this.pic(this.skies, 's' + look, () => buildSky(look, c.w, c.ground + 8, G.top, c.ground, this.q), true)!;
    ctx.drawImage(sky, 0, 0, c.w, c.ground + 8);
    if (look === 4) { const cell = 13, off = -((c.camX * c.ppm * NEAR) % (cell * 4)); ctx.save(); ctx.translate(off, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = gridPattern(ctx, cell, c.dpr); ctx.fillRect(x0 - off, 0, x1 - x0, c.ground); ctx.restore(); }
    if (look === 5) sun(ctx, c, G, v, still);
    if (look === 3) { const w = c.w * 0.66, x = c.w * 0.76 - ((v.camX * c.ppm * 0.05) % (c.w * 0.3)), b = c.ground - c.ppm * 0.9, ht = Math.min(c.ground * 0.68, c.ppm * 7.4), g = this.pic(this.grans, this.granKey(c), () => this.granny(c), true)!; ctx.drawImage(g, x - w / 2, b - ht - 4, w, ht + 8); const q = new Pen(ctx); q.amp = 0; q.begin(2); coneFace(q, x, b - 2.35 * c.ppm - 34, w / 165, 1, clamp(((v.hik.x - c.camX) * c.ppm - x) / 120, -1, 1), 2.8, '#170f38'); } // the hat's grandmother: far away and still the biggest
    const p = new Pen(ctx); p.amp = still ? 0 : 0.5;
    // the far side: the paper turned round
    if (look !== 6) {
      const s = G.far, W = CHUNK * 100 * s, cam = c.camX * FAR * c.ppm; if (look === 5) walkers(ctx, p, c, G, v, still);
      ctx.fillStyle = P.far; ctx.fillRect(x0, 0, x1 - x0, G.top - 3); ctx.strokeStyle = look === 4 ? '#c3d2f3' : P.skyMark; ctx.globalAlpha = look === 5 ? 0.3 : 0.42; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); for (let X = -8 - (cam % 34), j = Math.floor(cam / 34); X < c.w + 40; X += 34, j++) { ctx.moveTo(X + 20 + 8 * hash(j, 1), -6); ctx.lineTo(X + 6 * hash(j, 2), G.top - 14 - 16 * hash(j, 3)); } ctx.stroke(); ctx.globalAlpha = 1;
      if (look !== 5) { ctx.globalAlpha = 0.4; ctx.strokeStyle = P.shadow; ctx.lineWidth = 3; ctx.beginPath(); const g = cam % 46; for (let X = x0 - 46; X < x1 + 46; X += 46) { ctx.moveTo(X - g + 12, G.top - 6); ctx.lineTo(X - g, G.top - 30); } ctx.stroke(); ctx.globalAlpha = 1; }
      for (let i = Math.floor((cam - 90 * s) / W); i * W - cam < c.w + 90 * s; i++) {
        const X = i * W - cam; if (look === 5 || X > x1 + 90 * s || X + W < x0 - 90 * s) continue;
        const t = this.tile('f', look, i, late, s * this.q, words); ctx.save(); if (look < 3) ctx.globalAlpha *= 0.78; ctx.translate(X, G.top); ctx.scale(1, -1); ctx.drawImage(t.c, -t.pad * s, -t.top * s, t.c.width / this.q, t.c.height / this.q); ctx.restore();
        if (look === 1 || look === 3) for (const sl of t.slots) this.slot(ctx, p, look, late, X + sl.x * s, G.top - sl.y * s, sl.w * s, sl.h * s, sl.kind, sl.k + i, c, v, still, true);
      }
      p.begin(3 + (still ? 0 : c.step)); p.line({ closed: false, p: Array.from({ length: 40 }, (_, i) => i % 2 ? G.top - 3 + hash(i, 4) * 1.6 : lerp(x0 - 5, x1 + 5, i / 38)) }, look === 5 ? 1.8 : 2.8, P.line, 1);
    }
    if (look !== 6) other(ctx, p, c, G, v, still);
    behind?.();
    // the near side
    const s = c.ppm / 100, W = CHUNK * c.ppm, cam = c.camX * NEAR * c.ppm, big = (c.w / 6.4 / 100) * this.q;
    for (let i = Math.floor((cam - 90 * s) / W); i * W - cam < c.w + 90 * s; i++) {
      const X = i * W - cam; if (X > x1 + 90 * s || X + W < x0 - 90 * s) continue;
      const t = this.tile('n', look, i, late, big, words), k = s / big; ctx.drawImage(t.c, X - t.pad * s, c.ground - t.top * s, t.c.width * k, t.c.height * k);
      if (look !== 6) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, c.ground - 0.99 * c.ppm); ctx.clip(); } // whatever happens in a window happens behind the garden wall
      if (look !== 6) for (const sl of t.slots) this.slot(ctx, p, look, late, X + sl.x * s, c.ground + sl.y * s, sl.w * s, sl.h * s, sl.kind, sl.k + i * 7, c, v, still, false);
      if (look !== 6) ctx.restore();
    }
    if (look !== 6 && this.frame !== v.t) { this.frame = v.t; this.ahead(v, c, G.top, big, G.far * this.q, words); }
    if (v.dejaVu && look !== 6) for (let r = 0; r < 3; r++) for (const [kind, at] of [[r === 2 ? 1 : 0, 0.12], [2, 0.62]] as [0 | 1 | 2, number][]) { // here, and here, and here
      const X = (v.dejaVu.x + v.dejaVu.period * (r + at) - c.camX) * c.ppm; if (X > x1 + 20 || X < x0 - c.ppm * 3) continue; const key = 'a' + look + kind; let t = this.tiles.get(key); if (!t) { t = buildAgain(look, kind, big); this.tiles.set(key, t); }
      const k = s / big; ctx.drawImage(t.c, X - t.pad * s, c.ground - t.top * s, t.c.width * k, t.c.height * k);
    }
    if (look === 4) margin(p, c, v, still, x0);
  }
  // the windows know he is coming
  private slot(ctx: Ctx, p: Pen, look: Look, late: boolean, x: number, y: number, w: number, h: number, kind: string, k: number, c: Cam, v: GameView, still: boolean, far: boolean): void {
    if (x < -40 || x > c.w + 40) return; const hik = (v.hik.x - c.camX) * c.ppm, d = x - hik, P = PAL[look];
    if (kind === 'lamp') { const on = still || (Math.floor(v.t * 1.6 + hash(k, 1) * 4) % 2 === 0); p.begin(k); p.amp = 0; p.shape(circle(x, y, 4.6), on ? '#fff3b0' : '#ff6a10', 1.6, '#0f0b38'); if (on && !far) { ctx.globalAlpha = 0.28; p.fill(circle(x, y, 11), '#ffd24a'); ctx.globalAlpha = 1; } return; }
    p.amp = 0; if (kind === 'face') { if (!far && Math.abs(d) < c.ppm * 1.1) { const k0 = w; p.begin(k); p.fill(circle(x, y + k0 * 2, k0 * 19, k0 * 9), '#ff7a1a'); coneFace(p, x, y, k0, h / (c.ppm / 100), clamp(-d / 40, -1, 1), 2.4, '#1a1440'); } return; }
    if (kind === 'eye') { p.begin(k); const away = clamp(d / 60, -1, 1) * 0.6; p.fill(circle(x + away * w * 0.42, y + h * 0.1, w * 0.17, w * 0.2), P.line); ctx.fillStyle = P.line; ctx.fillRect(x - w / 2, y - h * 0.42, w, h * 0.2); return; }
    if (look !== 1 || far) return;
    // somebody waves, and somebody closes the curtain
    const open = late || d < 34 ? 0 : d < 62 ? 0.5 : 1, who = Math.floor(hash(k, 3) * 5); if (h < 8) return;
    if (open > 0.05 && who < 3) { p.begin(k); p.fill(circle(x + w * 0.02, y + h * 0.1, w * 0.2), ['#c98a5a', '#ffb48a', '#8a5a3a'][who]); p.fill(spline([[x - w * 0.32, y + h * 0.46], [x - w * 0.16, y + h * 0.26], [x + w * 0.2, y + h * 0.26], [x + w * 0.34, y + h * 0.46]], true), ['#2742e8', '#00904f', '#9b3fe0'][who]); }
    if (open > 0.05 && who === 4) { p.begin(k); p.fill(moved(S('-6,8! -7,0 -5,-4! -6,-9! -2,-6 2,-6 6,-9! 5,-3 8,8! z'), x, y + h * 0.2, 0, w / 22), P.line); }
    const cw = w * 0.5 * (1 - open * 0.72); ctx.fillStyle = ['#f4693a', '#a37fdb', '#2c9a55'][k % 3 < 0 ? 0 : k % 3]; ctx.fillRect(x - w * 0.46, y - h * 0.44, cw * 0.96, h * 0.88); ctx.fillRect(x + w * 0.46 - cw * 0.96, y - h * 0.44, cw * 0.96, h * 0.88);
  }
  // where one way of drawing stops and the next one starts, there is a strip nobody did
  split(ctx: Ctx, c: Cam, bx: number, a: () => void, b: () => void): void {
    ctx.fillStyle = gridPattern(ctx, 13, c.dpr); ctx.fillRect(bx - 30, 0, 60, c.h);
    const n = 34, edge = (d: number, s: number): number[] => { const o: number[] = []; for (let i = 0; i <= n; i++) o.push(bx + d + (i % 2 ? 8 : -5) * (0.4 + hash(i, s)), (c.h * i) / n); return o; };
    const L = edge(-7, 3), R = edge(8, 5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-20, 0); for (let i = 0; i < L.length; i += 2) ctx.lineTo(L[i], L[i + 1]); ctx.lineTo(-20, c.h); ctx.clip(); a(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(c.w + 20, 0); for (let i = 0; i < R.length; i += 2) ctx.lineTo(R[i], R[i + 1]); ctx.lineTo(c.w + 20, c.h); ctx.clip(); b(); ctx.restore();
  }
}
function sun(ctx: Ctx, c: Cam, G: { top: number }, v: GameView, still: boolean): void { // the only one who looks straight at him
  const x = c.w * 0.66, y = lerp(G.top, c.ground, 0.455), r = c.w * 0.2, p = new Pen(ctx); p.amp = still ? 0 : 1.2; p.begin(3);
  ctx.globalAlpha = 0.35; p.fill(circle(x, y, r * 1.22), '#ffe9a8'); ctx.globalAlpha = 0.9; p.fill(circle(x, y, r), '#ffd45e'); ctx.globalAlpha = 0.5; p.line(circle(x, y, r * 0.97), 7, '#ff9d3c'); p.line(circle(x + 2, y - 1, r * 0.9), 3, '#ffb54a'); ctx.globalAlpha = 1;
  const hx = (v.hik.x - c.camX) * c.ppm, hy = c.ground - (v.hik.y + 0.7) * c.ppm, a = Math.atan2(hy - y, hx - x);
  for (const k of [-1, 1]) { const ex = x + k * r * 0.33, ey = y - r * 0.08; p.fill(circle(ex, ey, r * 0.25, r * 0.22), '#fffdf2'); p.line(circle(ex, ey, r * 0.25, r * 0.22), 2, '#8c4a25'); p.fill(circle(ex + Math.cos(a) * r * 0.12, ey + Math.sin(a) * r * 0.1, r * 0.09), '#5a2c18'); p.line({ closed: false, p: [ex - r * 0.27, ey - r * 0.3, ex, ey - r * 0.33 , ex + r * 0.27, ey - r * 0.3] }, 3, '#8c4a25'); }
  p.line({ closed: false, p: [x - r * 0.2, y + r * 0.42, x, y + r * 0.43, x + r * 0.22, y + r * 0.42] }, 3.4, '#8c4a25');
}
const STARTS = [0, 60, 170, 280, 390];
function other(ctx: Ctx, p: Pen, c: Cam, G: { top: number; far: number }, v: GameView, still: boolean): void { // once in each place somebody up there walks past the other way, with a cone on his head. Never explained
  const a = STARTS[v.place - 1] + (v.place === 1 ? 26 : 52), k = ((v.dist % 500) - a) / 17; if (k < 0 || k > 1) return;
  const x = lerp(c.w + 50, -50, k), hik = (v.hik.x - c.camX) * c.ppm, near = 1 - clamp(Math.abs(x - hik - 60) / 90), s = v.dist * 5, o = stand(); o.tint = v.place === 3 ? '#8f86d8' : v.place === 4 ? '#ffffff' : '#9fb4c9'; o.noMug = true; o.eyes = 'droop'; o.mouth = 'flat'; o.lookX = -0.6;
  const up = still ? (near > 0.4 ? 1 : 0) : smooth(near * 2.4); o.footL = [Math.sin(s) * 18, Math.max(0, Math.cos(s)) * 9, 0]; o.footR = [-Math.sin(s) * 18, Math.max(0, -Math.cos(s)) * 9, 0]; o.lean = 0.05; o.hat = [2 + 12 * up, 34 * up, 0.1 + 0.4 * up]; o.handR = [lerp(12, 2, up), lerp(-20, 64, up)]; o.elbowR = 12;
  const z = G.far * 1.05; ctx.save(); ctx.translate(x, G.top - 3); ctx.scale(-z, -z); p.ink = v.place === 4 ? '#1b36b0' : v.place === 3 ? '#17104a' : '#33405e'; p.begin(8); p.amp = still ? 0 : 0.8; drawHik(p, o, 4.6); ctx.restore(); p.ink = '#17131f';
}
function walkers(ctx: Ctx, p: Pen, c: Cam, G: { top: number }, v: GameView, still: boolean): void { // everybody else has slept and is on the way to work, along the other end of the paper
  const col = ['#7fa6b8', '#c98878', '#94a878', '#a98bb0', '#d6a04e'], k = c.h / 844, span = 88 * k, go = v.camX * FAR * c.ppm + (still ? 0 : v.t * 11), i0 = Math.floor(go / span) - 1, r = (i: number, s: number): number => hash(i, s, 21);
  for (let i = i0; i * span - go < c.w + 40; i++) {
    const x = i * span - go + 26 * r(i, 2), a = still ? 0.7 : v.t * 5 + i * 2, H = (112 + r(i, 5) * 46) * k, s = Math.sin(a) * H * 0.13, y = G.top - 3, C = col[((i % 5) + 5) % 5], D = col[(((i * 3 + 1) % 5) + 5) % 5], w = (15 + r(i, 6) * 7) * k; p.begin(i); p.amp = still ? 0 : 0.7;
    ctx.globalAlpha = 0.8; for (const q of [s, -s]) { p.line({ closed: false, p: [x, y + H * 0.4, x + q * 0.4, y + H * 0.2, x + q, y] }, 7.5 * k, D, 1); p.line({ closed: false, p: [x + q - 2, y + 2, x + q + 5 * k, y + 2, x + q + 10 * k, y + 3] }, 6 * k, D, 1); }
    p.fill(spline([[x - w, y + H * 0.34], [x + w, y + H * 0.34], [x + w * 0.8, y + H * 0.74], [x, y + H * 0.8], [x - w * 0.8, y + H * 0.74]], true), C); ctx.globalAlpha = 0.45; p.line(spline([[x - w, y + H * 0.34], [x + w, y + H * 0.34], [x + w * 0.8, y + H * 0.74], [x, y + H * 0.8], [x - w * 0.8, y + H * 0.74]], true), 3.4 * k, C);
    ctx.globalAlpha = 0.85; p.fill(circle(x + 2, y + H * 0.91, 10.5 * k, 11.5 * k), '#e2a98c'); p.fill(spline([[x - 10 * k, y + H * 0.93], [x + 9 * k, y + H * 0.94], [x + 8 * k, y + H * 1.02], [x - 6 * k, y + H * 1.03]], true), D);
    if (r(i, 8) < 0.45) p.fill({ closed: true, p: [x + w, y + H * 0.24, x + w + 24 * k, y + H * 0.24, x + w + 24 * k, y + H * 0.4, x + w, y + H * 0.4] }, '#a8644e'); else if (r(i, 8) < 0.7) { p.line({ closed: false, p: [x + w * 1.1, y + H * 0.45, x + w * 1.9, y + H * 0.5, x + w * 2.4, y + H * 0.62] }, 5 * k, C, 1); p.fill(circle(x + w * 2.5, y + H * 0.68, 6 * k, 7 * k), '#fff8ea'); } // an umbrella nobody needs would be too much. coffee
    ctx.globalAlpha = 1;
  }
}
function margin(p: Pen, c: Cam, v: GameView, still: boolean, x0: number): void { // the red line down the side of the page, and people asking who that is
  const x = c.w * 0.085; if (x0 < x) { p.begin(4); p.amp = still ? 0 : 0.5; for (const d of [0, 5]) p.line({ closed: false, p: [x + d, 0, x + d + 0.6, c.ground * 0.3, x + d - 0.4, c.ground * 0.7, x + d, c.ground - 3] }, 2, '#e4626f', 1); }
  const hx = (v.hik.x - c.camX) * c.ppm, hy = c.ground - (v.hik.y + 1.45) * c.ppm, b = '#3a55c8', cyc = Math.floor(v.camX / 14) % 3; if (v.camX % 14 > 9) return;
  const q = cyc === 0 ? spline([[hx + 74, hy - 70], [hx + 40, hy - 62], [hx + 16, hy - 22]], false) : cyc === 1 ? spline([[hx - 30, hy - 92], [hx - 24, hy - 54], [hx - 5, hy - 24]], false) : spline([[hx + 60, hy - 100], [hx + 6, hy - 96], [hx + 4, hy - 28]], false);
  p.begin(8); p.line(q, 2.4, b); const n = q.p.length, ex = q.p[n - 2], ey = q.p[n - 1], a = Math.atan2(ey - q.p[n - 7], ex - q.p[n - 8]); for (const d of [2.6, -2.6]) p.line({ closed: false, p: [ex, ey, ex + Math.cos(a + d) * 6, ey + Math.sin(a + d) * 6, ex + Math.cos(a + d) * 11, ey + Math.sin(a + d) * 11] }, 2.4, b);
  const Q = moved(S('-8,-14 0,-24 10,-15 1,-4 0,2'), q.p[0] + 6, q.p[1] - 8); p.line(Q, 3, b); p.fill(circle(q.p[0] + 6, q.p[1] + 1, 2), b);
}
