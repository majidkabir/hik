// Keeps the stretches of backdrop in offscreen canvases and slides them past. What comes next is drawn a little at a time.
import type { GameView } from '../contract';
import { type Cam } from './ground';
import { isBig } from './juice';
import { lightsOn } from './feats';
import type { Eve } from './eve-colours';
import { eveWindow } from './eves';
import { sideAt } from '../core/otherway';
import { turned } from './lettering';
import { drawHik, powerOf, stand } from './hik';
import { drawText } from './lettering';
import { canvas, circle, clamp, type Ctx, hash, lerp, Pen, S, moved, Shelf, smooth, spline } from './pen';
import { type Chunk, buildAgain, buildFar, buildGranny, buildNear, buildSky, ring, CHUNK, coneFace, type Look, PAL, gridPattern, setNight } from './places';

export const NEAR = 0.5, FAR = 0.26; // how fast each end of the paper goes by
type Kind = 'n' | 'f' | 's' | 'g'; type Piece = Partial<Chunk> & { c: HTMLCanvasElement };
/** One picture that will be needed, in words that can go to another thread. */
export interface Job { key: string; kind: Kind; look: Look; i: number; late: boolean; eve: Eve; q: number; top: number; cam: Pick<Cam, 'ref' | 'w' | 'h' | 'ppm' | 'ground'>; air: [late: boolean, morning: boolean, eve: Eve] }
/** Somebody who paints on another thread: only the watch has one (watch/src/main.ts), a browser paints a little in every frame. take: what is ready; wait: stops until something is. back: never mind, if he has not begun with it yet. */
export interface Helper { ask(job: Job): void; back(key: string): boolean; take(wait: boolean): [key: string, piece: Piece][] | undefined }
export const helper: { at?: Helper } = {};
export class Backdrop {
  private asked = new Set<string>();
  panes: [number, number, number, number, number, boolean, string][] = [];
  candles: [number, number, number, number][] = []; private woken = new Map<string, number>(); private wake = false; private lastHic = 9; // tonight's windows: where the candles stand, and whom he has woken
  private turning = false; private eve: Eve = ''; private q = 1; private frame = -1; private said = ''; private allowed = ''; private wanted = new Set<string>();
  private store = new Shelf<Partial<Chunk> & { c: HTMLCanvasElement }>(43e6, (k) => k[0] === 'a' || this.wanted.has(k.replace(/\+$/, ''))); // keys: kind, then place, then which stretch
  private jobs = new Map<string, Generator<undefined, Partial<Chunk> & { c: HTMLCanvasElement }>>();
  reset(dpr: number, w: number, h: number): void { this.q = Math.min(dpr, 2, Math.sqrt(1.6e6 / (w * h))); this.store.clear(); this.jobs.clear(); this.allowed = ''; }
  get bytes(): number { return this.store.bytes; }

  private make(key: string, now: boolean, start: () => Generator<undefined, Partial<Chunk> & { c: HTMLCanvasElement }>, until = 0): (Partial<Chunk> & { c: HTMLCanvasElement }) | undefined {
    const have = this.store.get(key); if (have) return have;
    if (now && helper.at && this.asked.has(key)) { if (helper.at.back(key)) this.asked.delete(key); // quicker here than behind whatever he is doing
      while (this.asked.has(key)) if (!this.receive(helper.at, true, key)) this.asked.clear(); const come = this.store.get(key); if (come) return come; }
    let g = this.jobs.get(key); if (!g) { g = start(); this.jobs.set(key, g); }
    const was = turned.on; turned.on = key.includes(BACK); // what is written in that picture is turned back in it
    try { while (now || performance.now() < until) { const r = g.next(); if (r.done) { this.jobs.delete(key); return this.store.put(key, r.value); } } } finally { turned.on = was; }
    return undefined;
  }
  private receive(from: Helper, wait: boolean, must = ''): boolean {
    let some = false; for (let come = from.take(wait); come; come = wait ? undefined : from.take(false)) { some = true; this.asked.delete(come[0]![0]); for (const [key, piece] of come) if (this.wanted.has(key.replace(/\+$/, '')) || key.replace(/\+$/, '') === must) this.store.put(key, piece); else piece.c.width = piece.c.height = 0; }
    return some;
  }
  /** On the other thread: the whole picture at once. */
  paint(j: Job, words: (k: string) => string): [string, Piece][] {
    this.q = j.q; this.store.clear(); setNight(...j.air); const was = turned.on; turned.on = j.key.includes(BACK);
    try { const g = this.starter(j.kind, j.look, j.i, j.late, j.cam as Cam, j.top, words, j.eve)(); for (;;) { const r = g.next(); if (r.done) { const half = this.store.get(j.key + '+'); return half ? [[j.key, r.value], [j.key + '+', half]] : [[j.key, r.value]]; } } } finally { turned.on = was; }
  }
  private starter(kind: 'n' | 'f' | 's' | 'g', look: Look, i: number, late: boolean, c: Cam, top: number, words: (k: string) => string, eve: Eve): () => Generator<undefined, Partial<Chunk> & { c: HTMLCanvasElement }> {
    const wrap = function* (g: Generator<undefined, HTMLCanvasElement>): Generator<undefined, { c: HTMLCanvasElement }> { return { c: yield* g }; };
    if (kind === 'n') return () => buildNear(look, i, late, this.near(c), words, eve); if (kind === 'f') return () => buildFar(look, i, late, this.far(c) * this.q, eve);
    // A sky is kept as two halves, and only the half that is seen is shown: where two places meet, too many pictures in one frame made the browser stop and wait
    const shelf = this.store, halves = function* (g: Generator<undefined, HTMLCanvasElement>, key: string): Generator<undefined, { c: HTMLCanvasElement }> { const c = yield* g, m = Math.ceil(c.width / 2), cut = (x: number): HTMLCanvasElement => { const d = canvas(m, c.height); d.getContext('2d')!.drawImage(c, -x, 0); return d; }; yield; shelf.put(key + '+', { c: cut(m) }); yield; const left = { c: cut(0) }; c.width = c.height = 0; return left; };
    if (kind === 's') return () => halves(buildSky(look, c.w, c.ground + 8, top, c.ground, this.q, late, eve), 's' + look + (late && look !== 6 ? 'l' : '') + tag(eve)); return () => wrap(this.granny(c));
  }
  private near(c: Cam): number { return (c.w / 6.4 / 100) * this.q; }
  private far(c: Cam): number { return (c.h * 0.31) / 470; }
  private tile(kind: 'n' | 'f', look: Look, idx: number, late: boolean, c: Cam, words: (k: string) => string): Chunk {
    const i = ((idx % 4) + 4) % 4, eve = look === 6 ? '' : this.eve, name = kind + look + i + (late ? 'l' : ''), key = name + lettered(kind, look, turned.on) + tag(eve);
    if (this.turning && !this.store.has(key)) { const was = this.store.get(name + lettered(kind, look, !turned.on) + tag(eve)); if (was) return was as Chunk; } // the page has just been turned over: rather a mirrored sum on it for a moment than a stop
    return this.make(key, true, this.starter(kind, look, i, late, c, 0, words, eve)) as Chunk;
  }

  // What will be seen soon, and nothing else, two milliseconds at a time. Places that are not on the screen are thrown out.
  private ahead(v: GameView, c: Cam, top: number, words: (k: string) => string): void {
    const night = (v.night - 1) * 500, end = v.placeTo ?? night + ENDS[v.place - 1], late = v.night > 1, next = v.nextPlace ?? ((v.place % 5) + 1) as Look, street = c.w / c.ppm, wants: [string, () => ReturnType<ReturnType<Backdrop['starter']>>, Omit<Job, 'key' | 'q' | 'cam' | 'air'>][] = [];
    const want = (kind: 'n' | 'f' | 's' | 'g', look: Look, i: number, l: boolean, eve: Eve, back: boolean): void => { const e = look === 6 ? '' : eve; wants.push([kind === 'g' ? 'g3' : kind === 's' ? kind + look + (l && look !== 6 ? 'l' : '') + tag(e) : kind + look + i + (l ? 'l' : '') + lettered(kind, look, back) + tag(e), this.starter(kind, look, i, l, c, top, words, e), { kind, look, i, late: l, eve: e, top }]); };
    const range = (look: Look, from: number, to: number, l: boolean, eve = this.eve, back = turned.on): void => {
      if (look !== 4) want('s', look, 0, l, eve, back); if (look === 3) want('g', 3, 0, false, eve, back);
      const all = (kind: 'n' | 'f', part: number, W: number): void => { const pad = (W / CHUNK) * 0.9, z = part * (kind === 'n' ? c.ppm : c.ref); for (let i = Math.floor((from * z - pad) / W); i * W - to * z < c.w + pad; i++) want(kind, look, ((i % 4) + 4) % 4, l, eve, back); };
      all('n', NEAR, CHUNK * c.ppm); if (look !== 5 && look !== 6) all('f', FAR, CHUNK * 100 * this.far(c));
    };
    const tidy = v.boo > 0 || v.tonight === 'tidy' || v.nextDoor !== undefined || v.pickups.some((k) => k.id === 'boo' && k.x - c.camX < street * 2), soon = end - c.camX < (helper.at ? 48 : 26) || v.placeBlend > 0, down = !!v.hik.fall, then = v.after ?? { place: 1 as Look };
    range(v.place, c.camX, Math.min(c.camX + (down ? 0 : street * 1.4), end), late);
    if (soon) range(next, end, end + 1, (v.nextNight ?? v.night) > 1); if (down) range(then.place, -1, 1, ('night' in then ? then.night ?? 1 : 1) > 1, ('tonight' in then && then.tonight) || '', sideAt(0, 'tonight' in then ? then.tonight : undefined) < 0); // the next walk
    if (soon && sideAt(end - 0.01, v.tonight) !== sideAt(end, v.tonight) && turned.on === (sideAt(end - 0.01, v.tonight) < 0)) { range(next, end, end + 1, (v.nextNight ?? v.night) > 1, this.eve, !turned.on); if (lettered('n', v.place, true)) range(v.place, end - street * 0.6, end, late, this.eve, !turned.on); } // at the next door the page will be turned over (core/otherway.ts): what is written there, for the other side of it
    if (tidy) range(6, c.camX, c.camX + street * 1.2, late, ''); // only what is in the picture: all four of them and a place border are more than fits, and then everything is drawn again in every frame
    const allowed = [v.place + tag(this.eve), soon ? next + tag(this.eve) : '', down ? then.place + tag(('tonight' in then && then.tonight) || '') : '', tidy ? '6' : ''].filter(Boolean), out = (k: string): boolean => !allowed.some((a) => k[1] === a[0] && (k[0] === 'g' || (k.replace(/\+$/, '').split('@')[1] ?? '') === (a.split('@')[1] ?? '')));
    if (allowed.join() !== this.allowed) { this.allowed = allowed.join(); this.store.drop(out); for (const k of this.jobs.keys()) if (out(k)) this.jobs.delete(k); }
    this.wanted = new Set(wants.map((w) => w[0])); // what is on the screen is always among them
    if (helper.at) { // two at a time: what is needed most may be another thing in a moment
      this.receive(helper.at, false); for (const [key, , job] of wants) { if (this.asked.size > 1) break; if (this.store.has(key) || this.asked.has(key)) continue; this.asked.add(key); helper.at.ask({ key, ...job, q: this.q, cam: { ref: c.ref, w: c.w, h: c.h, ppm: c.ppm, ground: c.ground }, air: [v.night > 1, v.place === 5, this.eve] }); }
      return;
    }
    const until = performance.now() + (down ? 3 : 2); for (const [key, start] of wants) { if (this.store.has(key)) continue; if (!this.jobs.has(key) && this.store.room() < (key[0] === 'f' ? 3.3e6 : 4.3e6)) break; if (!this.make(key, false, start, until)) break; }
  }
  private granny(c: Cam): Generator<undefined, HTMLCanvasElement> { return buildGranny(c.w * 0.66, Math.min(c.ground * 0.68, c.ref * 7.4), this.q); }
  /** For a picture in which only the tidy world is seen: gets ready what is under it. */
  under(v: GameView, c: Cam, safeTop: number, words: (k: string) => string): void { if (this.frame === v.t) return; this.frame = v.t; this.eve = v.tonight ?? ''; this.ahead(v, c, this.geometry(c, safeTop).top, words); }
  farScale(c: Cam): number { return this.far(c); }
  geometry(c: Cam, safeTop: number): { top: number; far: number } { const top = safeTop + 46; return { top, far: this.far(c) }; } // far pavement, and scale of the far side (px per cm)

  draw(ctx: Ctx, look: Look, v: GameView, c: Cam, safeTop: number, x0: number, x1: number, words: (k: string) => string, behind?: () => void, turning = false): void {
    this.eve = v.tonight ?? ''; this.turning = turning;
    if (v.home) this.panes.length = 0;
    if (this.frame !== v.t) { this.candles.length = 0; const h = v.hik; if (v.t < this.frame - 0.05) this.woken.clear(); if (h.sinceHic < this.lastHic - 0.02 && powerOf(h) > 0.45) this.wake = true; this.lastHic = h.sinceHic; }
    const G = this.geometry(c, safeTop), late = (look === v.nextPlace && look !== v.place ? v.nextNight ?? v.night : v.night) > 1, P = PAL[look], still = c.calm || look === 6;
    const said = words('noteWho'); if (said !== this.said) { this.said = said; this.store.drop((k) => k[0] === 'n'); this.jobs.clear(); } // another language
    if (look === 4) { ctx.fillStyle = P.sky; ctx.fillRect(x0, 0, x1 - x0, c.ground + 8); if (!late) { const q = new Pen(ctx); ring(q, c.w * 0.63, lerp(G.top, c.ground, 0.5), c.w * 0.17); } } // nearly nothing: no picture needed
    else {
      const eve = look === 6 ? '' : this.eve, key = 's' + look + (late && look !== 6 ? 'l' : '') + tag(eve), start = this.starter('s', look, 0, late, c, G.top, words, eve); if (!this.store.has(key + '+')) this.store.drop((k) => k === key); const left = this.make(key, true, start)!.c, right = this.store.get(key + '+')?.c, half = left.width / this.q;
      if (x0 < half) ctx.drawImage(left, 0, 0, half, c.ground + 8); if (right && x1 > half) ctx.drawImage(right, half - 0.5, 0, half, c.ground + 8);
    }
    if (look === 4) { const cell = 13, off = -((c.camX * c.ref * NEAR) % (cell * 4)); ctx.save(); ctx.translate(off, 0); ctx.fillStyle = gridPattern(ctx, cell, c.dpr, true); ctx.fillRect(x0 - off, 0, x1 - x0, c.ground); ctx.restore(); }
    if (look === 5 && this.eve !== 'moon' && this.eve !== 'hush') sun(ctx, c, G, v, still);
    if (look === 3) { const w = c.w * 0.66, sway = (v.camX * c.ref * 0.05) % (c.w * 0.6), x = c.w * 0.76 - Math.min(sway, c.w * 0.6 - sway), b = c.ground - c.ppm * 0.9, ht = Math.min(c.ground * 0.68, c.ref * 7.4), g = this.make('g3', true, this.starter('g', 3, 0, false, c, G.top, words, ''))!.c; ctx.drawImage(g, x - w / 2, b - ht - 4, w, ht + 8); const q = new Pen(ctx), side = (m: number): number => lerp(w * 0.46, w * 0.085, ((m - 0.9) * c.ppm) / ht), Y = (m: number): number => c.ground - m * c.ppm; q.fill({ closed: true, p: [x - side(2.52), Y(2.52), x + side(2.52), Y(2.52), x + side(3.1), Y(3.1), x - side(3.1), Y(3.1)] }, '#fff'); q.amp = 0; q.begin(2); coneFace(q, x, b - 2.35 * c.ppm - 34, w / 165, 1, clamp(((v.hik.x - c.camX) * c.ppm - x) / 120, -1, 1), 2.8, '#170f38'); } // the hat's grandmother: far away and still the biggest
    const p = new Pen(ctx); p.amp = still ? 0 : 0.5;
    // the far side: the paper turned round
    if (look !== 6) {
      const s = G.far, W = CHUNK * 100 * s, cam = c.camX * FAR * c.ref; if (look === 5) walkers(ctx, p, c, G, v, still);
      ctx.fillStyle = P.far; ctx.fillRect(x0, 0, x1 - x0, G.top - 3); ctx.strokeStyle = look === 4 ? '#c3d2f3' : P.skyMark; ctx.globalAlpha = look === 5 ? 0.3 : 0.42; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); for (let X = -8 - (cam % 34), j = Math.floor(cam / 34); X < c.w + 40; X += 34, j++) { ctx.moveTo(X + 20 + 8 * hash(j, 1), -6); ctx.lineTo(X + 6 * hash(j, 2), G.top - 14 - 16 * hash(j, 3)); } ctx.stroke(); ctx.globalAlpha = 1;
      if (look !== 5) { ctx.globalAlpha = 0.4; ctx.strokeStyle = P.shadow; ctx.lineWidth = 3; ctx.beginPath(); const g = cam % 46; for (let X = x0 - 46; X < x1 + 46; X += 46) { ctx.moveTo(X - g + 12, G.top - 6); ctx.lineTo(X - g, G.top - 30); } ctx.stroke(); ctx.globalAlpha = 1; }
      for (let i = Math.floor((cam - 90 * s) / W); i * W - cam < c.w + 90 * s; i++) {
        const X = i * W - cam; if (look === 5 || X > x1 + 90 * s || X + W < x0 - 90 * s) continue;
        const t = this.tile('f', look, i, late, c, words); ctx.save(); if (look < 3) ctx.globalAlpha *= 0.78; ctx.translate(X, G.top); ctx.scale(1, -1); ctx.drawImage(t.c, -t.pad * s, -t.top * s, t.c.width / this.q, t.c.height / this.q); ctx.restore();
        if (look === 1 || look === 3 || lightsOn(v) !== undefined || v.home || (v.house?.climb ?? 0) >= 4 || (v.tonight && WINDOWS.has(v.tonight))) for (const sl of t.slots) if (X + sl.x * s > x0 - 40 && X + sl.x * s < x1 + 40) this.slot(ctx, p, look, late, X + sl.x * s, G.top - sl.y * s, sl.w * s, sl.h * s, sl.kind, sl.k + i * 7 + Math.round(sl.x) * 4, c, v, still, true);
      }
      p.begin(3 + (still ? 0 : c.step)); p.line({ closed: false, p: Array.from({ length: 40 }, (_, i) => i % 2 ? G.top - 3 + hash(i, 4) * 1.6 : lerp(x0 - 5, x1 + 5, i / 38)) }, look === 5 ? 1.8 : 2.8, P.line, 1);
    }
    if (look !== 6) other(ctx, p, c, G, v, still);
    behind?.();
    // the near side
    const s = c.ppm / 100, W = CHUNK * c.ppm, cam = c.camX * NEAR * c.ppm, big = this.near(c), quiet: [number, number][] = [];
    for (let i = Math.floor((cam - 90 * s) / W); i * W - cam < c.w + 90 * s; i++) {
      const X = i * W - cam; if (X > x1 + 90 * s || X + W < x0 - 90 * s) continue;
      const t = this.tile('n', look, i, late, c, words), k = s / big; ctx.drawImage(t.c, X - t.pad * s, c.ground - t.top * s, t.c.width * k, t.c.height * k);
      for (const sl of t.slots) if (sl.kind === 'who') { // "who is this?", but not behind something that hangs there
        const a = X + sl.x * s, b = a + sl.w * s, near = [...v.obstacles.filter((q) => q.lo > 0.05 || q.word), ...v.pickups].map((q) => { const z = (q.x - c.camX) * c.ppm, w = 'w' in q ? q.w * c.ppm : 0; return Math.max(a - z - w, z - b) / c.ppm; }), show = clamp((Math.min(9, ...near) - 1.5) / 0.6);
        if (show > 0 && b > 0 && a < c.w) { ctx.globalAlpha = show; drawText(ctx, words('noteWho'), a, c.ground + sl.y * s, sl.h * s, { color: P.line, weight: 0.06, seed: sl.k }); ctx.globalAlpha = 1; }
      }
      for (const sl of t.slots) if (sl.kind === 'quiet') quiet.push([X + (sl.x - 30) * s, X + (sl.x + sl.w + 30) * s]);
      if (look !== 6) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, c.ground - 0.99 * c.ppm); ctx.clip(); } // whatever happens in a window happens behind the garden wall
      if (look !== 6) for (const sl of t.slots) if (X + sl.x * s > x0 - 40 && X + sl.x * s < x1 + 40) this.slot(ctx, p, look, late, X + sl.x * s, c.ground + sl.y * s, sl.w * s, sl.h * s, sl.kind, sl.k + i * 7 + Math.round(sl.x) * 4, c, v, still, false);
      if (look !== 6) ctx.restore();
    }
    if (look !== 6 && this.frame !== v.t) { this.frame = v.t; this.ahead(v, c, G.top, words); }
    if (v.dejaVu && look !== 6) for (let r = 0; r < 3; r++) for (const [kind, at] of [[r === 2 ? 1 : 0, 0.12], [2, 0.62]] as [0 | 1 | 2, number][]) { // here, and here, and here
      const X = (v.dejaVu.x + v.dejaVu.period * (r + at) - c.camX) * c.ppm; if (X > x1 + 20 || X < x0 - c.ppm * 3) continue; const key = 'a' + look + kind + (late ? 'l' : '') + (turned.on ? BACK : '') + tag(this.eve); const t = (this.store.get(key) ?? this.store.put(key, buildAgain(look, kind, big, late, this.eve))) as Chunk;
      const k = s / big; ctx.drawImage(t.c, X - t.pad * s, c.ground - t.top * s, t.c.width * k, t.c.height * k);
    }
    if (look === 4) margin(p, c, v, still, x0, quiet);
  }
  // the windows know he is coming
  // The biggest hiccup there is: every light goes on, and there they all are
  private lit(p: Pen, look: Look, late: boolean, x: number, y: number, w: number, h: number, kind: string, k: number, z: number, still: boolean, far: boolean): boolean {
    const r = hash(k, 31), on = z > 0.05 + r * 0.09 && z < 0.86 + r * 0.14; if (!on || (kind !== 'curtain' && kind !== 'eye') || h < 8) return false;
    const P = PAL[look], dark = look === 5 ? '#6b4a58' : P.line, W = w * 0.45, H = h * 0.44, jump = still ? 0 : (1 - clamp((z - 0.05 - r * 0.09) / 0.12)) * h * 0.4, u = w / 50; p.amp = 0; p.halo = 0; p.begin(k); p.ctx.save(); if (far) { p.ctx.translate(0, y * 2); p.ctx.scale(1, -1); } // over there they hang from the floor
    p.ctx.fillStyle = look === 1 && !late ? '#fff36b' : look === 2 && !late ? '#fff36b' : '#ffe14d'; p.ctx.fillRect(x - W, y - H, W * 2, H * 2);
    const who = Math.floor(hash(k * 13 + 7, 5) * 4), hy = y + h * 0.1 + jump; p.ctx.save(); p.ctx.beginPath(); p.ctx.rect(x - W, y - H, W * 2, H * 2); p.ctx.clip(); // black against the light, bolt upright
    p.fill(circle(x, hy, 9.5 * u, 10.5 * u), dark); p.fill(spline([[x - 17 * u, y + h * 0.6 + jump], [x - 12 * u, hy + 13 * u], [x, hy + 9 * u], [x + 12 * u, hy + 13 * u], [x + 17 * u, y + h * 0.6 + jump]], true), dark);
    if (who === 0) p.fill(moved(S('-10,-3! -7,-15 4,-20 14,-14 18,-4! 15,-3! 10,-9 z'), x, hy, 0, u), dark); else if (who === 1) for (const d of [-9, -3, 3, 9]) p.fill(circle(x + d * u, hy - 9 * u, 4.4 * u), dark); else if (who === 2) p.fill(moved(S('-9,-4! -8,-15! -2,-9 2,-9 8,-15! 9,-4! z'), x, hy, 0, u), dark);
    for (const d of [-4, 4]) p.fill(circle(x + d * u, hy - u, 2.5 * u), '#fff'); p.ctx.restore();
    const ray = 9 * u; for (const [a, b] of [[-0.75, -1], [0, -1.12], [0.75, -1]]) p.line({ closed: false, p: [x + a * W * 1.5, y + b * H * 1.22, x + a * W * 1.75, y + b * H * 1.22 - ray * 0.5, x + a * W * 2, y + b * H * 1.22 - ray] }, 3.4 * u + 0.8, look === 3 ? '#ffe14d' : dark, 0.6);
    p.ctx.restore();
    return true;
  }
  private slot(ctx: Ctx, p: Pen, look: Look, late: boolean, x: number, y: number, w: number, h: number, kind: string, k: number, c: Cam, v: GameView, still: boolean, far: boolean): void {
    if (x < -40 || x > c.w + 40) return; const hik = (v.hik.x - c.camX) * c.ppm, d = x - hik, P = PAL[look], id = far ? '' : `${look}:${Math.round((x / c.ppm + v.camX * NEAR) * 8)}:${Math.round((c.ground - y) / c.ppm)}`, on = lightsOn(v), big = on !== undefined; // the biggest hiccup there is, a new record, another 500 m (feats.ts)
    if (v.home && v.home.phase !== 'out' && kind !== 'quiet' && kind !== 'who') { this.panes.push([x, y, w, h, k, far, kind]); if (v.home.phase === 'dark' || v.home.phase === 'hic') return; } // they are drawn when it is dark, see home.ts
    if ((v.house?.climb ?? 0) >= 4 && v.house!.phase !== 'behind' && v.house!.phase !== 'waiting' && look !== 3 && this.lit(p, look, late, x, y, w, h, kind, k, 0.5, true, far)) return; // everybody has come to see it
    if (big && look !== 3 && this.lit(p, look, late, x, y, w, h, kind, k, on!, still, far)) return;
    if (kind === 'lamp') { const on = big || still || (Math.floor(v.t * 1.6 + hash(k, 1) * 4) % 2 === 0); p.begin(k); p.amp = 0; p.shape(circle(x, y, 4.6), on ? '#fff3b0' : '#ff6a10', 1.6, '#0f0b38'); if (on && !far) { ctx.globalAlpha = 0.28; p.fill(circle(x, y, 11), '#ffd24a'); ctx.globalAlpha = 1; } return; }
    p.amp = 0; if (kind === 'face') { if (!far && (big || Math.abs(d) < c.ppm * 1.1)) { const k0 = w; p.begin(k); p.fill(circle(x, y + k0 * 2, k0 * 19, k0 * 9), big ? '#ffe14d' : '#ff7a1a'); coneFace(p, x, y, k0, h / (c.ppm / 100), clamp(-d / 40, -1, 1), 2.4, '#1a1440'); } return; }
    if (v.tonight === 'dark' && (kind === 'curtain' || kind === 'eye')) this.candles.push([x, y, w * (far ? -1 : 1), k]);
    if (v.tonight === 'hush' && !far && !this.woken.has(id) && this.wake && d > -c.ppm * 0.4 && d < c.ppm * 3.6 && (kind === 'curtain' || kind === 'eye')) { this.wake = false; this.woken.set(id, v.t); }
    const baby = v.hik.fall?.by === 'pram' ? v.hik.fall.t : undefined; // band B: he has woken the baby. One window after the other, the nearest first
    if (baby !== undefined && !far && !this.woken.has(id) && (kind === 'curtain' || kind === 'eye') && baby > 0.2 + hash(k, 3) * 0.5 + Math.abs(d) / (c.ppm * 7)) this.woken.set(id, v.t);
    if ((kind === 'curtain' || kind === 'eye') && eveWindow(ctx, p, v, look, x, y, w, h, k, d, far, still, this.woken.has(id) ? v.t - this.woken.get(id)! : undefined)) return;
    if (kind === 'eye') { p.begin(k); const away = clamp(d / 60, -1, 1) * 0.6; p.fill(circle(x + away * w * 0.42, y + h * 0.1, w * 0.17, w * 0.2), P.line); ctx.fillStyle = P.line; ctx.fillRect(x - w / 2, y - h * 0.42, w, h * 0.2); return; }
    if (look !== 1 || far) return;
    // somebody waves, and somebody closes the curtain
    const open = v.remembers?.wave ? 1 : late || d < 34 ? 0 : d < 62 ? 0.5 : 1, who = Math.floor(hash(k, 3) * 5); if (h < 8) return;
    if (open > 0.05 && who < 3) { p.begin(k); p.fill(circle(x + w * 0.02, y + h * 0.1, w * 0.2), ['#c98a5a', '#ffb48a', '#8a5a3a'][who]); p.fill(spline([[x - w * 0.32, y + h * 0.46], [x - w * 0.16, y + h * 0.26], [x + w * 0.2, y + h * 0.26], [x + w * 0.34, y + h * 0.46]], true), ['#2742e8', '#00904f', '#9b3fe0'][who]); if (v.remembers?.wave && Math.abs(d) < c.ppm * 1.6) { const a = -1.1 + (still ? 0 : Math.sin(v.t * 11 + k) * 0.5); p.line({ closed: false, p: [x + w * 0.2, y + h * 0.3, x + w * 0.28 + Math.cos(a) * w * 0.1, y + h * 0.1, x + w * 0.24 + Math.cos(a) * w * 0.24, y + h * 0.16 + Math.sin(a) * h * 0.36] }, w * 0.1, ['#c98a5a', '#ffb48a', '#8a5a3a'][who], 1); } }
    if (open > 0.05 && who === 4) { p.begin(k); p.fill(moved(S('-6,8! -7,0 -5,-4! -6,-9! -2,-6 2,-6 6,-9! 5,-3 8,8! z'), x, y + h * 0.2, 0, w / 22), P.line); }
    const cw = w * 0.5 * (1 - open * 0.72); ctx.fillStyle = ['#f4693a', '#a37fdb', '#2c9a55'][k % 3 < 0 ? 0 : k % 3]; ctx.fillRect(x - w * 0.46, y - h * 0.44, cw * 0.96, h * 0.88); ctx.fillRect(x + w * 0.46 - cw * 0.96, y - h * 0.44, cw * 0.96, h * 0.88);
  }
  // where one way of drawing stops and the next one starts, there is a strip nobody did
  split(ctx: Ctx, c: Cam, bx: number, a: () => void, b: () => void): void {
    // straight clips: a phone cuts those for nothing. The torn strip then goes on top and hides the join
    ctx.save(); ctx.beginPath(); ctx.rect(-20, 0, bx + 24, c.h); ctx.clip(); a(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(bx + 4, 0, c.w + 20 - bx, c.h); ctx.clip(); b(); ctx.restore();
    const n = 46, side = (d: number, s: number, i: number): void => ctx.lineTo(bx + d + (hash(i, s) - 0.5) * 19 + (hash(i, s, 2) < 0.16 ? (d < 0 ? 7 : -7) : 0), (c.h * i) / n);
    ctx.beginPath(); for (let i = 0; i <= n; i++) side(-10, 3, i); for (let i = n; i >= 0; i--) side(17, 5, i); ctx.closePath(); ctx.fillStyle = gridPattern(ctx, 13, c.dpr); ctx.fill();
  }
}
const BACK = '~', lettered = (kind: string, look: Look, back: boolean): string => (back && kind === 'n' && (look === 2 || look === 4) ? BACK : ''); // only in Nearly our street and The margin is anything written on the backdrop: the others are the same picture on both sides of the page. The far side hangs from the top, and on a page that lies the other way its numbers are at last only upside down
const tag = (eve: Eve): string => (eve ? '@' + eve : '');
function sun(ctx: Ctx, c: Cam, G: { top: number }, v: GameView, still: boolean): void { // the only one who looks straight at him
  const x = c.w * 0.66, y = lerp(G.top, c.ground, 0.455), r = c.w * 0.2, p = new Pen(ctx); p.amp = still ? 0 : 1.2; p.begin(3);
  ctx.globalAlpha = 0.35; p.fill(circle(x, y, r * 1.22), '#ffe9a8'); ctx.globalAlpha = 0.9; p.fill(circle(x, y, r), '#ffd45e'); ctx.globalAlpha = 0.5; p.line(circle(x, y, r * 0.97), 7, '#ff9d3c'); p.line(circle(x + 2, y - 1, r * 0.9), 3, '#ffb54a'); ctx.globalAlpha = 1;
  const hx = (v.hik.x - c.camX) * c.ppm, hy = c.ground - (v.hik.y + 0.7) * c.ppm, a = Math.atan2(hy - y, hx - x);
  const awake = lightsOn(v) !== undefined, E = awake ? 1.3 : 1; // that one even the sun heard
  const m = v.home; if (m && (m.phase === 'hic' || (m.phase === 'dark' && m.t > 6.6))) { for (const k of [-1, 1]) { const ex = x + k * r * 0.33, ey = y - r * 0.02; p.line({ closed: false, p: [ex - r * 0.22, ey, ex, ey + r * 0.1, ex + r * 0.22, ey] }, 3.6, '#8c4a25'); } p.line({ closed: false, p: [x - r * 0.12, y + r * 0.42, x, y + r * 0.45, x + r * 0.14, y + r * 0.42] }, 3.4, '#8c4a25'); return; } // at last
  for (const k of [-1, 1]) { const ex = x + k * r * 0.33, ey = y - r * 0.08; p.fill(circle(ex, ey, r * 0.25 * E, r * 0.22 * E), '#fffdf2'); p.line(circle(ex, ey, r * 0.25 * E, r * 0.22 * E), 2, '#8c4a25'); p.fill(circle(ex + Math.cos(a) * r * 0.12, ey + Math.sin(a) * r * 0.1, r * (awake ? 0.055 : 0.09)), '#5a2c18'); p.line({ closed: false, p: [ex - r * 0.27, ey - r * 0.3 * E * E, ex, ey - r * 0.33 * E * E, ex + r * 0.27, ey - r * 0.3 * E * E] }, 3, '#8c4a25'); }
  if (v.night > 1 && !awake) for (const k of [-1, 1]) { const ex = x + k * r * 0.33, ey = y - r * 0.08; p.fill({ closed: true, p: [ex - r * 0.27, ey - r * 0.24, ex + r * 0.27, ey - r * 0.24, ex + r * 0.26, ey - r * 0.02, ex - r * 0.26, ey - r * 0.02] }, '#ffc04a'); p.line({ closed: false, p: [ex - r * 0.26, ey - r * 0.02, ex, ey, ex + r * 0.26, ey - r * 0.02] }, 2.6, '#8c4a25'); p.line({ closed: false, p: [ex - r * 0.17, ey + r * 0.29, ex, ey + r * 0.34, ex + r * 0.17, ey + r * 0.29] }, 2, '#8c4a25'); } // the sun has not slept either
  if (awake) p.fill(circle(x, y + r * 0.45, r * 0.1, r * 0.12), '#8c4a25'); else p.line({ closed: false, p: [x - r * 0.2, y + r * 0.42, x, y + r * 0.43, x + r * 0.22, y + r * 0.42] }, 3.4, '#8c4a25');
}
const WINDOWS = new Set<string>(['hush', 'dark', 'ducks', 'family']); // evenings when every window has something in it, also on the far side
const STARTS = [0, 60, 170, 280, 390], ENDS = [60, 170, 280, 390, 500];
function other(ctx: Ctx, p: Pen, c: Cam, G: { top: number; far: number }, v: GameView, still: boolean): void { // once in each place somebody up there walks past the other way, with a cone on his head. Never explained
  if (v.tonight === 'other') return; const from = v.placeFrom ?? (v.night - 1) * 500 + STARTS[v.place - 1], long = (v.placeTo ?? from + 110) - from, k = (v.dist - from - long * 0.42) / 17; if (k < 0 || k > 1) return;
  const x = lerp(c.w + 50, -50, k), hik = (v.hik.x - c.camX) * c.ppm, near = 1 - clamp(Math.abs(x - hik - 60) / 90), s = v.dist * 5, o = stand(); o.tint = v.place === 3 ? '#8f86d8' : v.place === 4 ? '#ffffff' : '#9fb4c9'; o.noMug = true; o.eyes = 'droop'; o.mouth = 'flat'; o.lookX = -0.6;
  const up = still ? (near > 0.4 ? 1 : 0) : smooth(near * 2.4); o.footL = [Math.sin(s) * 18, Math.max(0, Math.cos(s)) * 9, 0]; o.footR = [-Math.sin(s) * 18, Math.max(0, -Math.cos(s)) * 9, 0]; o.lean = 0.05; o.hat = [2 + 12 * up, 34 * up, 0.1 + 0.4 * up]; o.handR = [lerp(12, 2, up), lerp(-20, 64, up)]; o.elbowR = 12;
  const z = G.far * 1.05; ctx.save(); ctx.translate(x, G.top - 3); ctx.scale(-z, -z); p.ink = v.place === 4 ? '#1b36b0' : v.place === 3 ? '#17104a' : '#33405e'; p.begin(8); p.amp = still ? 0 : 0.8; drawHik(p, o, 4.6); ctx.restore(); p.ink = '#17131f';
}
function walkers(ctx: Ctx, p: Pen, c: Cam, G: { top: number }, v: GameView, still: boolean): void { // everybody else has slept and is on the way to work, along the other end of the paper
  const col = ['#7fa6b8', '#c98878', '#94a878', '#a98bb0', '#d6a04e'], k = c.h / 844, span = 88 * k, go = v.camX * FAR * c.ref + (still ? 0 : v.t * 11), i0 = Math.floor(go / span) - 1, r = (i: number, s: number): number => hash(i, s, 21);
  for (let i = i0; i * span - go < c.w + 40; i++) {
    const x = i * span - go + 26 * r(i, 2), a = still ? 0.7 : v.t * 5 + i * 2, H = (112 + r(i, 5) * 46) * k, s = Math.sin(a) * H * 0.13, y = G.top - 3, C = col[((i % 5) + 5) % 5], D = col[(((i * 3 + 1) % 5) + 5) % 5], w = (15 + r(i, 6) * 7) * k; p.begin(i); p.amp = still ? 0 : 0.7;
    ctx.globalAlpha = 0.8; for (const q of [s, -s]) { p.line({ closed: false, p: [x, y + H * 0.4, x + q * 0.4, y + H * 0.2, x + q, y] }, 7.5 * k, D, 1); p.line({ closed: false, p: [x + q - 2, y + 2, x + q + 5 * k, y + 2, x + q + 10 * k, y + 3] }, 6 * k, D, 1); }
    p.fill(spline([[x - w, y + H * 0.34], [x + w, y + H * 0.34], [x + w * 0.8, y + H * 0.74], [x, y + H * 0.8], [x - w * 0.8, y + H * 0.74]], true), C); ctx.globalAlpha = 0.45; p.line(spline([[x - w, y + H * 0.34], [x + w, y + H * 0.34], [x + w * 0.8, y + H * 0.74], [x, y + H * 0.8], [x - w * 0.8, y + H * 0.74]], true), 3.4 * k, C);
    ctx.globalAlpha = 0.85; p.fill(circle(x + 2, y + H * 0.91, 10.5 * k, 11.5 * k), '#e2a98c'); p.fill(spline([[x - 10 * k, y + H * 0.93], [x + 9 * k, y + H * 0.94], [x + 8 * k, y + H * 1.02], [x - 6 * k, y + H * 1.03]], true), D);
    if (r(i, 8) < 0.45) p.fill({ closed: true, p: [x + w, y + H * 0.24, x + w + 24 * k, y + H * 0.24, x + w + 24 * k, y + H * 0.4, x + w, y + H * 0.4] }, '#a8644e'); else if (r(i, 8) < 0.7) { p.line({ closed: false, p: [x + w * 1.1, y + H * 0.45, x + w * 1.9, y + H * 0.5, x + w * 2.4, y + H * 0.62] }, 5 * k, C, 1); p.fill(circle(x + w * 2.5, y + H * 0.68, 6 * k, 7 * k), '#fff8ea'); } // an umbrella nobody needs would be too much. coffee
    ctx.globalAlpha = 1;
  }
}
function margin(p: Pen, c: Cam, v: GameView, still: boolean, x0: number, quiet: [number, number][]): void { // the red line down the side of the page, and people asking who that is
  const x = c.w * 0.085; if (x0 < x) { p.begin(4); p.amp = still ? 0 : 0.5; for (const d of [0, 5]) p.line({ closed: false, p: [x + d, 0, x + d + 0.6, c.ground * 0.3, x + d - 0.4, c.ground * 0.7, x + d, c.ground - 3] }, 2, '#e4626f', 1); }
  const on = lightsOn(v); if (on !== undefined) for (let i = Math.floor(v.camX * 0.5 / 1.05); i * 1.05 - v.camX * 0.5 < 7; i++) { // no windows here. Somebody presses hard with a ballpoint
    const X = (i * 1.05 - v.camX * 0.5) * c.ppm, d = 0.04 + 0.12 * hash(i, 12), k = still ? 1 : clamp((on - d) / 0.07); if (k <= 0 || X < x) continue; const g = (34 + 34 * hash(i, 13)) * (c.w / 390) * (2 - k); drawText(p.ctx, '!', X, c.ground - (3.55 + 0.9 * hash(i, 14)) * c.ppm, g, { color: '#1b36b0', weight: 0.2, seed: i, drunk: 3 });
  }
  const hx = (v.hik.x - c.camX) * c.ppm, hy = c.ground - (v.hik.y + 1.45) * c.ppm, b = '#3a55c8', cyc = Math.floor(v.camX / 14) % 3; if (v.camX % 14 > 9 || isBig(v.hik) || quiet.some(([a, z]) => a < hx + 100 && z > hx - 42)) return; // never across something that is there to be read
  const q = cyc === 0 ? spline([[hx + 74, hy - 70], [hx + 40, hy - 62], [hx + 16, hy - 22]], false) : cyc === 1 ? spline([[hx - 30, hy - 92], [hx - 24, hy - 54], [hx - 5, hy - 24]], false) : spline([[hx + 60, hy - 100], [hx + 6, hy - 96], [hx + 4, hy - 28]], false);
  p.begin(8); p.line(q, 2.4, b); const n = q.p.length, ex = q.p[n - 2], ey = q.p[n - 1], a = Math.atan2(ey - q.p[n - 7], ex - q.p[n - 8]); for (const d of [2.6, -2.6]) p.line({ closed: false, p: [ex, ey, ex + Math.cos(a + d) * 6, ey + Math.sin(a + d) * 6, ex + Math.cos(a + d) * 11, ey + Math.sin(a + d) * 11] }, 2.4, b);
  const Q = moved(S('-8,-14 0,-24 10,-15 1,-4 0,2'), q.p[0] + 6, q.p[1] - 8); p.line(Q, 3, b); p.fill(circle(q.p[0] + 6, q.p[1] + 1, 2), b);
}
