// createArt(): everything on the screen, drawn from a GameView and nothing else. See docs/ART.md for the idea.
import type { Art, GameView, ObstacleView } from '../contract';
import { canvas, clamp, type Ctx, hash, Pen, Shelf, smooth } from './pen';
import { PAVEMENT } from './sheet';
import { again, type Box, type Cam, clearTexts, comingUp, drawMark, drawPavement, drawTexts, holeDepth, houseNotes, nearMisses, plank, redPencil, shadow, sx, thumb, undrawnNote } from './ground';
import { drawHat, drawHik, HC, hang, poseOf, powerOf, stumble } from './hik';
import { Backdrop } from './backdrop';
import { BIRO, INK, isBiro, type Look, PAL, RED, setNight } from './places';
import { drawObstacle, drawPickup, drips, type Env, wordHeight } from './things';
import { drawText, measureText } from './lettering';
import { drawHouse, dimension, follow, houseBehind, visitPose } from './house';
import { drawSticker } from './stickers';
import { Words } from './words';

type Opts = Parameters<Art['render']>[2];

export function createArt(): Art {
  let dpr = 1, W = 0, H = 0; const back = new Backdrop(), sprites = new Sprites(), said = new Words();
  function render(ctx: Ctx, v: GameView, o: Opts): void {
    if (o.w !== W || o.h !== H) resize(o.w, o.h, dpr);
    const ppm = o.w / v.streetW, still = o.calm || v.boo > 0.5, step = still ? 0 : Math.floor(v.t * 9);
    const cam: Cam = { ref: o.w / 6.2, w: o.w, h: o.h, ppm, ground: Math.round(o.h * PAVEMENT), camX: v.camX, dpr, bottom: o.safeBottom, calm: still, step };
    const next: Look = v.nextPlace ?? ((v.place % 5) + 1) as Look, bx = v.placeBlend > 0.001 ? o.w * (1 - v.placeBlend) : o.w + 40;
    const lookAt = (px: number): Look => (v.boo > 0.5 ? 6 : px < bx || bx > o.w + 20 ? v.place : next);
    const words = (k: string): string => o.tr(k);
    const p = new Pen(ctx), lw = clamp(2.35 * Math.min(v.streetW, 6.8) * 100 / 390, 3, 5.4), px = 100 / ppm; // lw: one ink line, in cm
    setNight(v.night > 1, v.place === 5);
    ctx.save();

    // 1. the sheet of paper, both ends of it
    const behind = v.house && v.house.phase === 'behind' ? v.house : undefined;
    const scene = (look: Look, x0: number, x1: number): void => { back.draw(ctx, look, v, cam, o.safeTop, x0, x1, words, behind ? () => houseBehind(ctx, p, cam, behind, v, look, o.tr, lw) : undefined); drawPavement(ctx, p, cam, look, x0, x1, v); };
    if (bx < o.w + 20) { back.split(ctx, cam, bx, () => scene(v.place, 0, bx + 12), () => scene(next, bx - 12, o.w)); } else scene(v.place, 0, o.w);
    if (v.boo > 0.01) { ctx.globalAlpha = smooth(v.boo); back.draw(ctx, 6, v, cam, o.safeTop, 0, o.w, words); if (v.boo > 0.5) { ctx.globalAlpha = 1; drawPavement(ctx, p, cam, 6, 0, o.w, v); } ctx.globalAlpha = 1; }

    const gy = (x: number): number => cam.ground - v.slopeAt(x) * ppm;
    const env = (look: Look, ob?: { x: number; w: number }): Env => ({ lw, t: v.t, step, calm: still, night: v.night + (v.place === 5 && look === 1 ? 1 : 0), hikDx: ob ? clamp((ob.x + ob.w / 2 - v.hik.x) / 2, -1, 1) : 0, tr: words, ink: isBiro(look) ? BIRO : INK, biro: isBiro(look), pal: PAL[look], paused: v.paused });
    const setPen = (look: Look, halo: boolean, own = false): void => { // in the dark, a thin scratched rim; by day a sliver of missed paper on one side
      p.amp = still ? 0 : 0.55 * px; p.paper = isBiro(look) ? '#fff' : PAL[look].knock; p.ink = isBiro(look) && !own ? BIRO : INK; p.mono = isBiro(look) && !own ? BIRO : '';
      const night = look === 3; p.halo = halo ? (night ? 1.1 : 0.4) * px : 0; p.hx = -(night ? 0.3 : 1.1) * px; p.hy = (night ? 0.2 : 0.5) * px; if (night) p.paper = '#ffd9a8';
    };
    const twice = (look: Look, own: boolean, seed: number, f: () => void): void => { if (v.boo < 0.5 && !isBiro(look)) { setPen(look, true, own); p.begin(seed); f(); } setPen(look, false, own); p.begin(seed); f(); };

    said.listen(v); if (v.boo < 0.5) said.draw(ctx, v, cam, lookAt, gy);

    // 2. on the pavement: shadows, writing, x and o. A shadow stops at the edge of a hole
    const holes = v.obstacles.filter((q) => q.id === 'undrawn' && !q.word).map((q): [number, number] => [sx(cam, q.x) - 7, sx(cam, q.x + q.w) + 7]);
    const shade = (look: Look, x: number, w: number, y: number, k: number): void => {
      const q = holes.find(([a, b]) => a < x + w && b > x - 26); if (!q) { shadow(ctx, cam, look, x, w, y, k); return; }
      for (const [a, b] of [[-60, q[0]], [q[1], o.w + 60]]) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, Math.max(0, b - a), o.h); ctx.clip(); shadow(ctx, cam, look, x, w, y, k); ctx.restore(); }
    };
    for (const ob of v.obstacles) { if (ob.id === 'undrawn' && !ob.word && !ob.plank && v.hitStop < 0.3) undrawnNote(ctx, cam, ob, o.tr('noteUndrawn'), lookAt(sx(cam, ob.x + ob.w / 2))); if (ob.ghost !== undefined || ob.id === 'undrawn' || ob.word) continue; const x = sx(cam, ob.x), w = ob.w * ppm; if (x > o.w + 60 || x + w < -60) continue; const air = ob.y ?? 0; shade(lookAt(x), x, w, gy(ob.x), air ? 0.7 : ob.lo > 0.4 && ob.id !== 'lamp' ? 0.9 : 1); }
    const h = v.hik, hg = gy(h.x), hl = lookAt(sx(cam, h.x));
    // what he fell over, and he falls to the left of it, so that it can be seen
    let culprit: ObstacleView | undefined, fallDx = 0; if (h.fall) { let d = 1e9; for (const q of v.obstacles) if (q.id === h.fall.by && q.ghost === undefined) { const e = Math.abs(clamp(h.x, q.x, q.x + q.w) - h.x); if (e < d) { d = e; culprit = q; } } if (culprit && (h.fall.kind === 'trip' || h.fall.kind === 'bonk')) { const want = culprit.x - 0.62 - h.x; if (want < 0 && want > -1.1) fallDx = want * smooth(h.fall.t / 0.3); } }
    const hx = sx(cam, h.x + fallDx);
    if (h.fall?.kind !== 'out') shade(hl, hx - 0.3 * ppm, 0.6 * ppm, hg, clamp(1 - h.y * 0.16, 0.4, 1));
    let notes: (() => void) | undefined, boxes: Box[] = []; if (v.paused === undefined) boxes = drawTexts(ctx, p, cam, v.texts, lookAt(o.w * 0.4), h.fall?.kind === 'out', holes, !!v.thumb && !h.fall, o.tr);
    if (v.boo < 0.5 && !h.fall && v.paused === undefined) notes = () => houseNotes(ctx, p, cam, v.texts, lookAt(o.w * 0.5), h.sandwich && h.mode !== 'visit' && !v.obstacles.some((q) => q.lo > 0.05 && q.x + q.w > h.x - 0.6 && q.x < h.x + 4) ? [hx - 0.42 * ppm, hg - (h.y + 0.84) * ppm] : undefined, o.tr);
    p.mono = ''; if (v.thumb) { if (h.fall) again(ctx, p, cam, v.t + h.fall.t, o.tr('again'), boxes); else thumb(ctx, p, cam, v.thumb, v.t); } for (const m of v.marks) drawMark(ctx, p, cam, m, gy(m.x));

    // 3. what is in the way. When he sleeps she stands behind all of it, and leans over
    const asleep = v.house && v.house.phase === 'waiting' && h.mode === 'asleep';
    if (asleep) { const hs = v.house!, look = lookAt(sx(cam, hs.x + 1.6)); if (h.fall?.kind !== 'out') shadow(ctx, cam, look, sx(cam, hs.x), 3.2 * ppm, cam.ground, 1); ctx.save(); ctx.translate(sx(cam, hs.x), cam.ground); ctx.scale(ppm / 100, ppm / 100); twice(look, false, 7 + step * 3, () => drawHouse(p, hs, v, env(look), 'back')); ctx.restore(); }
    const atM = (x: number, y: number, f: () => void): void => { ctx.save(); ctx.translate(sx(cam, x), gy(x) - y * ppm); ctx.scale(ppm / 100, ppm / 100); f(); ctx.restore(); };
    const sprite = (to: Ctx | undefined, ob: ObstacleView, look: Look, e: Env, key: string): boolean => { // three drawings of it, shown in turn; six bicycles stand still
      const n = still || ob.id === 'bikes' ? 0 : step % 3, f = (c2: Ctx): void => { const was = p.ctx; p.ctx = c2; twice(look, false, ob.id.length * 97 + n * 13, () => drawObstacle(p, ob, e)); p.ctx = was; };
      return sprites.draw(to, `${key}|${look === 3 ? 3 : isBiro(look) ? 4 : look === 6 ? 6 : 1}|${still && ob.id !== 'bikes' ? 's' : n}`, ob, (o.w / 580) * dpr, f);
    };
    let early = true; // what is still outside the picture is drawn in advance, one thing a frame
    const obstacle = (ob: ObstacleView): void => {
      const x = sx(cam, ob.x), w = ob.w * ppm;
      if (x > o.w + 90) { if (early && x < o.w * 2.2 && v.boo < 0.5) { const look = bx < o.w + 20 || (v.nextPlace && ob.x > v.camX + v.streetW && v.placeBlend > 0) ? next : v.place, e = env(look, ob), key = stillLife(ob, e); if (key && !sprite(undefined, ob, look, e, key)) early = false; } return; }
      if (x + w < -90) return;
      const look = lookAt(x + w / 2), e = env(look, ob), side = ob.aside ?? 0; if (ob.wet) e.lw *= 1.5; e.t = ob.t;
      const drift = ob.ghost !== undefined ? 0.1 : 0; // the one that is not there does not quite touch the ground
      atM(ob.x, (ob.y ?? 0) + drift + side * 0.42, () => {
        if (side) ctx.scale(1 - side * 0.18, 1 - side * 0.18);
        if (ob.ghost !== undefined) ctx.globalAlpha = clamp(ob.ghost);
        const hung = ob.word && ob.lo > 0 ? ob.lo * 100 : 0, tall = -hung - wordHeight(ob) * 100;
        if (hung) { p.halo = 0; p.mono = ''; for (const k of [0.16, 0.84]) p.line({ closed: false, p: [ob.w * 100 * k, tall, ob.w * 100 * k + 2, -700, ob.w * 100 * k - 3, -1100, ob.w * 100 * k, -1700] }, lw * 0.62, e.ink, 1); } // two strings, up out of the picture
        const key = stillLife(ob, e); if (hung) { ctx.save(); ctx.translate(0, -hung); } // the picture of a word is made once, and hung at the height where it hits
        if (key) sprite(ctx, ob, look, e, key);
        else if (ob.id === 'bikes') { setPen(look, false); p.begin(97 + step * 13); drawObstacle(p, ob, e); } // six at once: no second pass while they fall
        else twice(look, false, ob.key * 97 + step * 13, () => drawObstacle(p, ob, e));
        if (hung) ctx.restore();
        if (ob.plank) twice(look, false, 4, () => plank(p, ob.w * 100, lw));
        if (ob.shoved && ob.shoved < 1) { p.halo = 0; for (const k of [0, 1, 2]) p.line({ closed: false, p: [-16 - k * 13, -14 - k * 22, -28 - k * 13, -14 - k * 22, -40 - k * 14, -13 - k * 22] }, lw); for (const k of [0.25, 0.75]) p.shape({ closed: true, p: [ob.w * 100 * k - 10, 0, ob.w * 100 * k - 8, -7, ob.w * 100 * k + 4, -8, ob.w * 100 * k + 12, -3, ob.w * 100 * k + 12, 0] }, '#fff', lw * 0.8); }
        if (ob.wet) drips(p, ob, e);
        ctx.globalAlpha = 1;
      });
      if (ob.id === 'jogger' && Math.abs(ob.x - h.x) < 3.4 && v.boo < 0.5) say(ctx, o.tr('joggerSays'), x + w / 2, gy(ob.x) - 1.62 * ppm, 21 * (o.w / 390), o.w);
    };
    const order = [...v.obstacles].sort((a, b) => (a.id === 'washing' || a.id === 'hammock' ? 0 : 1) - (b.id === 'washing' || b.id === 'hammock' ? 0 : 1));
    for (const ob of order) obstacle(ob);
    const pickups = (flying: boolean): void => { for (const k of v.pickups) { if (k.taken >= 1 || (k.id === 'sandwich') !== flying) continue; const look = lookAt(sx(cam, k.x)), e = env(look); e.t = k.t; const from = flying && v.house ? 1 - smooth(k.t / 0.35) : 0; atM(k.x + (v.house && from ? (v.house.x + 2.22 - k.x) * from : 0), k.y + (2.05 - k.y) * from, () => { if (flying && !still) ctx.rotate(k.t * 7); twice(look, false, k.key * 31 + step * 7, () => drawPickup(p, k, e)); }); } };
    pickups(false);

    // 4. the house, and him
    const family = hl === 3 ? nearest(v) : 0, pose = poseOf(h, still, step, { oneEye: v.tricks.includes('oneEye') && h.holding, family, face: clamp(1 + (64 - ppm * 390 / o.w) / 60, 1, 1.2), paused: v.paused });
    const trip = h.stumble; if (trip !== undefined && trip > 0 && trip < 1) stumble(pose, trip);
    let hikY = h.y, front: (() => void) | undefined, hide = false, hikDx = fallDx, cut: number | undefined;
    if (v.house && v.house.phase !== 'behind' && !asleep) {
      const q = visitPose(pose, v, v.house, still); hikY = q.y; hikDx = q.dx; hide = q.hide; cut = q.cut;
      const hs = v.house, look = lookAt(sx(cam, hs.x + 1));
      shadow(ctx, cam, look, sx(cam, hs.x + (hs.gag === 'lace' || hs.gag === 'birdBox' || hs.gag === 'otherSide' ? 0 : follow(hs, v).dx)), 3.2 * ppm, cam.ground, 1);
      atM(hs.x, 0, () => twice(look, false, 7 + step * 3, () => drawHouse(p, hs, v, env(look), 'back')));
      front = () => atM(hs.x, 0, () => { setPen(look, false); p.begin(9 + step * 3); drawHouse(p, hs, v, env(look), 'front'); });
    }
    if (v.paused !== undefined && !h.fall) { // the pause strip is torn across the sky (.carry-on in ui.css). If he is up there he hangs from its edge, so that he can always be seen
      hide = false; cut = undefined; const edge = cam.ground - 0.64 * o.w - (sx(cam, h.x + hikDx) - o.w / 2) * 0.056 - 12, most = (cam.ground - edge) / ppm - 1.2; if (hikY > most) { hikY = most; hang(pose); }
    }
    const drawHim = (): void => {
      if (hl === 5 && h.mode !== 'fall' && v.boo < 0.5) smell(ctx, p, cam, hx + 0.2 * ppm, hg - (hikY + 0.62) * ppm, v.t);
      if (h.fall?.kind === 'out') { fallOut(h.fall.t); return; }
      if (h.safe > 0 && !still && Math.floor(v.t * 9) % 2) ctx.globalAlpha = 0.55;
      ctx.save(); if (cut !== undefined) { ctx.beginPath(); ctx.rect(0, 0, sx(cam, cut), o.h); ctx.clip(); }
      atM(h.x + hikDx, hikY, () => twice(hl, true, 501 + step * 29, () => drawHik(p, pose, lw))); ctx.globalAlpha = 1; ctx.restore();
      if (h.sinceHic < 0.4 && h.mode === 'air' && !still) burst(p, sx(cam, h.x - h.speed * h.sinceHic), hg, h.sinceHic, powerOf(h), ppm, lw * ppm / 100, h.spin !== 0 ? RED : hl === 3 ? '#fff8ea' : INK);
      if (h.strain > 0.05 && h.holding) steam(p, cam, hx, hg - 1.0 * ppm, h.strain, step);
    };
    const fallOut = (t: number): void => { // off the bottom of the paper; a hand comes up and puts the hat on the pavement
      const pit = v.obstacles.find((q) => q.id === 'undrawn' && h.x > q.x - 0.6 && h.x < q.x + q.w + 0.6), cx = pit ? clamp(h.x, pit.x + 0.32, pit.x + pit.w - 0.32) : h.x, drop = -h.y;
      if (drop < 3.4) { ctx.save(); if (drop > 0.15) { ctx.beginPath(); ctx.rect(pit ? sx(cam, pit.x) : 0, 0, pit ? pit.w * ppm : o.w, cam.ground + holeDepth(cam)); ctx.clip(); } atM(cx, -drop, () => twice(hl, true, 501, () => drawHik(p, pose, lw))); ctx.restore(); }
      const k = smooth((t - 1.0) / 0.35), side = pit ? pit.x - 0.34 : cx - 0.7;
      if (k > 0) { const put = smooth((t - 1.4) / 0.35), gx = pit ? pit.x + 0.22 : cx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, o.w, cam.ground + holeDepth(cam) * 0.94); ctx.clip(); ctx.translate(sx(cam, gx), cam.ground); ctx.scale(ppm / 100, ppm / 100); const gone = h.mode === 'asleep'; twice(hl, true, 77, () => { const ax = (side - gx) * 100 * put, ay = -34 * k + 34 * put * 0.45; if (gone) { p.ctx.save(); p.ctx.translate(ax, ay); hatOn(p, lw); p.ctx.restore(); return; } p.tube({ closed: false, p: [6, 170, 10, 100, 8 + ax * 0.2, 40 + (1 - k) * 90, ax * 0.6, ay * 0.6 + (1 - k) * 120, ax, ay + (1 - k) * 150] }, 7, HC.pink, lw * 0.8); p.ctx.save(); p.ctx.translate(ax, ay + (1 - k) * 150); hatOn(p, lw); p.ctx.restore(); }); if (gone) for (const i of [0, 1, 2]) { const f = still ? 0.3 + i * 0.3 : (v.t * 0.35 + i * 0.33) % 1; ctx.globalAlpha = Math.min(1, 3 * (1 - f)); drawText(ctx, 'z', 22 + i * 7 + f * 16, 30 - f * 95, 20 + f * 26, { weight: 0.17, color: hl === 3 && f > 0.3 ? '#fff8ea' : f < 0.3 ? '#fff' : INK, seed: i }); } ctx.globalAlpha = 1; ctx.restore(); }
    };
    if (v.house && front && v.house.phase !== 'approach' && v.house.phase !== 'waiting') { if (h.mode === 'visit') { if (!hide) drawHim(); front(); notes?.(); } else { front(); notes?.(); drawHim(); } } else { front?.(); notes?.(); if (!hide) drawHim(); } // paper goes in front of the house and its tree, and behind him

    pickups(true); // thrown after him, in front of everything
    if (v.house?.phase === 'approach' && v.house.keyCm !== undefined && v.house.keyCm <= 170) dimension(ctx, p, cam, v.house!.keyCm!, sx(cam, v.house!.x) - (v.house!.keyCm! / 100) * ppm, sx(cam, v.house!.x), cam.ground - 1.3 * ppm);
    if (v.nears?.length && !h.fall && !v.thumb && !boxes.length) nearMisses(ctx, p, cam, v.nears, gy); // one thing at a time on the pavement
    if (!h.fall && v.boo < 0.5) { // a sign stays until the thing itself is in the picture
      const seen = v.coming?.[0], edge = v.camX + v.streetW, inside = seen ? undefined : v.obstacles.find((q) => (q.id === 'crossout' || q.id === 'barrier' || q.id === 'jogger') && !q.word && q.ghost === undefined && q.x <= edge && q.x > edge - 0.8);
      if (seen) comingUp(ctx, p, cam, seen.id, clamp((0.27 - seen.in) / 0.06)); else if (inside) comingUp(ctx, p, cam, inside.id, still ? 1 : clamp((0.8 - (edge - inside.x)) / 0.25));
    }
    // 5. the red pencil
    if (v.hitStop >= 0 && h.fall && (h.mode === 'fall' || h.mode === 'sit' || h.mode === 'asleep')) {
      const best = culprit;
      if (best) { // round all of it, with air
        const u = o.w / 390, out = best.id === 'crossout' ? [11, 10] : best.id === 'barrier' ? [0, 6] : best.id === 'bin' ? [0, 4] : [0, 0], x0 = sx(cam, best.x) - (out[0] / 100) * ppm, w = Math.min(best.w * ppm + (out[0] / 100) * ppm, o.w * 0.5), lift = (best.y ?? 0) * ppm, hangs = best.lo > 0.05;
        const lo = best.id === 'undrawn' ? -holeDepth(cam) * 0.6 + 18 * u : lift + (hangs ? best.lo * ppm - 4 : 0), hi = best.id === 'undrawn' ? 4 : hangs ? lo + (best.word ? wordHeight(best) * ppm : 58 * u) : lift + (best.hi + out[1] / 100) * ppm, wide = best.w * ppm > o.w * 0.5, cx = wide ? clamp(hx, x0 + w / 2, sx(cam, best.x + best.w) - w / 2) : x0 + w / 2;
        redPencil(p, cam, v.hitStop, cx, gy(best.x) - (lo + hi) / 2, w / 2 + 18 * u, (hi - lo) / 2 + 18 * u);
      }
    }
    ctx.restore();
  }
  const nearest = (v: GameView): number => { for (const q of v.obstacles) if (q.id === 'cone' && Math.abs(q.x - v.hik.x) < 3) return q.x > v.hik.x ? 1 : -1; return Math.sin(v.camX * 0.8) > 0 ? 0.9 : -0.9; };
  function resize(w: number, h: number, d: number): void { W = w; H = h; dpr = d; back.reset(d, w, h); clearTexts(); sprites.clear(); said.clear(); }
  return { render, resize, sticker: (ctx, id, size) => drawSticker(ctx, id, size) };
}

// things that are standing still are drawn three times and then shown in turn
function stillLife(o: ObstacleView, e: Env): string {
  if (o.wet || (e.paused !== undefined && o.id === 'bin' && !o.word)) return ''; const a = o.act, f = [o.word ? 'w' : '', o.asleep ? 's' : '', e.night > 1 ? 'n' : ''].join('');
  if (o.word) return `${o.id}${f}${o.w}`;
  switch (o.id) {
    case 'kerb': case 'crossout': return o.id + f; case 'bin': return a === 0 ? 'bin' + f : ''; case 'barrier': return 'barrier' + (Math.floor(o.t) % 2);
    case 'lamp': return a === 0 || a === 1 ? 'lamp' + a + f : ''; case 'cone': return o.y ? '' : a === 0 ? 'cone' + f : a === 1 ? `cone${f}c${Math.round(e.hikDx * 2)}` : '';
    case 'bikes': return !o.fallen || o.fallen.every((q) => q === 0) ? 'bikes0' : ''; default: return '';
  }
}
class Sprites {
  private all = new Shelf<{ c: HTMLCanvasElement; k: number; x: number; y: number }>(9e6);
  clear(): void { this.all.clear(); }
  draw(ctx: Ctx | undefined, key: string, o: ObstacleView, big: number, f: (c: Ctx) => void): boolean { // ctx is in cm with the origin at the front edge
    let s = this.all.get(key); const had = !!s;
    if (!s) { // always made for the closest view; the browser makes them smaller
      const l = o.id === 'bikes' ? 60 : 45, r = o.id === 'lamp' || o.id === 'bikes' ? 90 : 45, t = o.id === 'lamp' ? 370 : o.id === 'crossout' || o.id === 'barrier' ? 195 : 150, c = canvas((o.w * 100 + l + r) * big, (t + 22) * big), g = c.getContext('2d')!;
      g.scale(big, big); g.translate(l, t); f(g); s = this.all.put(key, { c, k: big, x: -l, y: -t });
    }
    ctx?.drawImage(s.c, s.x, s.y, s.c.width / s.k, s.c.height / s.k); return had;
  }
}
function hatOn(p: Pen, lw: number): void { drawHat(p, 0, -8, 0.05, lw); }
function say(ctx: Ctx, text: string, x: number, y: number, size: number, w: number): void { const m = measureText(text, size, { weight: 0.16 }); drawText(ctx, text, clamp(x - m.width / 2, 8, w - m.width - 8), y, size, { weight: 0.16, color: INK, halo: '#fff' }); }
function burst(p: Pen, x: number, y: number, t: number, pw: number, ppm: number, lw: number, col: string): void { // the pavement jumps too, as hard as he does
  const k = 1 - (1 - t / 0.4) ** 3, n = 5 + Math.round(pw * 6), r = ppm * (0.24 + k * (0.3 + 0.75 * pw)), l = ppm * (0.1 + 0.42 * pw) * (1 - k); p.halo = 0; p.mono = '';
  for (let i = 0; i < n; i++) { const a = Math.PI + ((i + 0.5) / n) * Math.PI, c = Math.cos(a), s = Math.sin(a) * (0.34 + 0.2 * (i % 2)), q = l * (0.6 + 0.7 * hash(i, 3)); if (q < 1.5) continue; p.line({ closed: false, p: [x + c * r, y + s * r - 2, x + c * (r + q * 0.5), y + s * (r + q * 0.5) - 2, x + c * (r + q), y + s * (r + q) - 2] }, lw * (1.1 + pw * 0.9), col, 0.4); }
}
function steam(p: Pen, c: Cam, x: number, y: number, s: number, step: number): void { p.halo = 0; p.mono = ''; for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const X = x + k * (c.ppm * 0.42 + i * 7), Y = y - 8 + i * 11 + hash(step, i, k) * 4; p.line({ closed: false, p: [X, Y, X + k * 5, Y - 4, X + k * 8, Y + 1, X + k * (12 + 5 * s), Y - 4] }, 2.6, INK); } }
function smell(ctx: Ctx, p: Pen, c: Cam, x: number, y: number, t: number): void { // fresh bread, one line, straight up his nose
  const q: number[] = [], n = 26; for (let i = 0; i <= n; i++) { const f = i / n, X = x + 6 + f * (c.w - x + 20); q.push(X, y - f * 46 + Math.sin(f * 15 + (c.calm ? 0 : t * 3)) * (3 + f * 13)); } p.halo = 0; p.mono = ''; ctx.globalAlpha = 0.55; p.line({ closed: false, p: q }, 3, '#b9773c', 0.4); ctx.globalAlpha = 1;
}
