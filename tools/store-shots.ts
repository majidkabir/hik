// Plays the real game (src/core) with the test bot until something worth a picture happens, draws it with the
// real drawing code (src/art), and writes the caption above it in the artist's own hand. Used by store-shots.py.
import type { GameView, Lang, ObstacleView } from '../src/contract';
import { createArt } from '../src/art';
import { drawText, measureText } from '../src/art/lettering';
import { translate } from '../src/content/strings';
import { CLUMSY, PERFECT, createBot, type Player } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { STEP } from '../src/core/tuning';

const PAPER = '#fbf6e6', INK = '#1d1a2b';

// `paper`: the art thinks the phone is this much wider, so its writing is smaller and an excuse fits on one line.
// `high`: needs the full height of a tall iPhone; on a shorter picture we step back until it fits.
// `closer` is how much street the picture shows and where it starts. The game shows about 6 m; a shop window is smaller than a phone.
interface Scene { from: number; to: number; who?: Player; idle?: boolean; holdAt?(v: GameView): boolean; is(v: GameView): boolean; closer?(v: GameView): [width: number, left: number]; bare?: boolean; paper?: number; high?: boolean }
const at = (v: GameView, id: string): ObstacleView | undefined => v.obstacles.find(q => q.id === id && q.ghost === undefined && q.x + q.w > v.hik.x - 1);
const near = (v: GameView, id: string, lo: number, hi: number): boolean => { const q = at(v, id); return !!q && q.x - v.hik.x > lo && q.x - v.hik.x < hi; };
const clean = (v: GameView): boolean => !v.hik.fall && v.hik.spin === 0;
const mark = (v: GameView, kind: string): number => v.marks.find(m => m.kind === kind && !m.edge)?.x ?? NaN;

const SCENES: Record<string, Scene> = {
  // over his own roof, the house looking up. `bare`: no writing on the street
  home: { from: 30, to: 75, bare: true, high: true, is: v => v.house?.gag === 'overRoof' && v.hik.y > 3.4 && v.hik.y < 3.8 && v.hik.vy > 0, closer: v => [4.3, v.house!.x - 0.75] },
  // his face and nothing else. The edge cuts through the mug: it is there, it is not the point
  hold: { from: 0, to: 58, bare: true, is: v => clean(v) && v.hik.holding && v.hik.hold > 0.85 && v.hik.hold < 1.05 && v.hik.mode === 'walk' && !near(v, 'bin', -1, 0.6), closer: v => [1.55, v.hik.x - 1.0] },
  hat: { from: 172, to: 278, bare: true, is: v => clean(v) && v.hik.mode === 'air' && v.hik.y > 0.7 && near(v, 'cone', -0.5, 1.1), closer: v => [4.6, v.hik.x - 1] },
  preben: { from: 62, to: 168, bare: true, holdAt: v => v.hik.mode === 'walk' && near(v, 'hammock', -0.2, 0.5) && !v.tricks.includes('oneEye'), is: v => clean(v) && v.hik.holding && v.hik.mode === 'walk' && near(v, 'hammock', -1.4, -1), closer: v => [3.6, at(v, 'hammock')!.x - 0.6] },
  excuse: { from: 0, to: 58, idle: true, is: v => v.hik.fall?.by === 'bin' && v.hitStop > 2.4 && v.texts.some(t => t.key === 'fall.bin.1'), paper: 1.3, closer: v => [4.2, v.hik.x - 1.2] },
  // the same as `preben`, but the artist has only written the word
  word: { from: 284, to: 388, bare: true, holdAt: v => v.hik.mode === 'walk' && !!at(v, 'hammock')?.word && near(v, 'hammock', -0.2, 0.5), is: v => clean(v) && v.hik.holding && v.hik.mode === 'walk' && !!at(v, 'hammock')?.word && near(v, 'hammock', -1.4, -1), closer: v => [3.2, at(v, 'hammock')!.x - 0.4] },
  feature: { from: 30, to: 75, bare: true, is: v => v.house?.gag === 'overRoof' && v.hik.vy > 0 && v.hik.y > 3.3 && v.hik.y < 3.9, closer: v => [17, v.house!.x - 3.4] },
};

/** Walks street after street until the scene turns up. The same seed always gives the same picture. */
function find(name: string, skip: number): GameView {
  const scene = SCENES[name]!; let left = skip;
  for (let seed = 1; seed < 600; seed++) {
    const game = createGame({ seed, dist: scene.from, save: { ...createProgress(), firstDone: true } });
    const bot = createBot(game, scene.who ?? (scene.idle ? CLUMSY : PERFECT), seed);
    let held = false;
    for (let i = 0; i < 60 / STEP; i++) {
      if (!scene.idle && !held) bot.play();
      game.step();
      if (i % 4) continue;
      const v = game.view();
      if (!held && scene.holdAt?.(v)) { held = true; game.press(); }
      if (v.hik.x > scene.to || (v.hik.fall && !scene.idle)) break;
      if (v.hik.fall && v.hik.fall.by !== 'bin') break;
      if (scene.is(v)) { if (left-- > 0) break; return v; }
    }
  }
  throw new Error(`No picture found for "${name}". Has a rule in src/core changed?`);
}

/** The picture is taken from closer by than the game does it. Nothing else in the moment is changed. */
function frame(v: GameView, scene: Scene, ratio: number): GameView {
  let [streetW, camX] = scene.closer?.(v) ?? [v.streetW, v.camX];
  const back = scene.high ? streetW * Math.max(0, 1.74 / ratio - 1) : 0; streetW += back; camX -= back / 2;
  return { ...v, streetW, camX, texts: scene.bare ? [] : v.texts, marks: scene.bare ? [] : v.marks };
}

function picture(view: GameView, w: number, h: number, scale: number, lang: Lang): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const ctx = c.getContext('2d')!, art = createArt();
  art.resize(w, h, scale); ctx.setTransform(scale, 0, 0, scale, 0, 0);
  // twice: some layers are prepared in the first drawing
  for (let i = 0; i < 2; i++) { ctx.setTransform(scale, 0, 0, scale, 0, 0); art.render(ctx, view, { w, h, safeTop: 0, safeBottom: 0, calm: false, lang, tr: (k, v) => translate(lang, k, v) }); }
  return c;
}

const found = new Map<string, GameView>(); // the same moment for every size and language

export interface Order { scene: string; w: number; h: number; scale: number; lang: Lang; caption?: string; skip?: number }
function shoot(o: Order): void {
  document.body.innerHTML = '';
  const key = `${o.scene} ${o.skip ?? 0}`, moment = found.get(key) ?? find(o.scene, o.skip ?? 0), scene = SCENES[o.scene]!, caption = o.caption, out = document.createElement('canvas'); out.width = o.w * o.scale; out.height = o.h * o.scale;
  const ctx = out.getContext('2d', { alpha: false })!, s = o.scale; found.set(key, moment); document.body.append(out); out.style.width = `${o.w}px`;
  if (o.scene === 'feature') { // Google's wide banner: the same moment, seen from across the road, with his name beside it
    ctx.drawImage(picture(frame(moment, scene, o.h / o.w), o.w, o.h, s, o.lang), 0, 0);
    ctx.scale(s, s); drawText(ctx, 'Hik', o.w * 0.58, o.h * 0.56, 250, { weight: 0.15, color: INK, halo: PAPER, seed: 3 }); return;
  }
  if (!caption) return;
  // Google wants a caption to take at most a fifth of the picture.
  const strip = Math.round(o.h * 0.2), wide = o.w * 0.86;
  const k = scene.paper ?? 1; ctx.drawImage(picture(frame(moment, scene, (o.h - strip + 8) / o.w), o.w * k, (o.h - strip + 8) * k, s / k, o.lang), 0, (strip - 8) * s);
  ctx.scale(s, s);
  const edge = (x: number): number => strip + Math.sin(x / 37) * 2.2 + Math.sin(x / 11 + 1) * 0.8;
  ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(o.w + 5, -5); for (let x = o.w + 5; x >= -5; x -= 4) ctx.lineTo(x, edge(x)); ctx.closePath();
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.beginPath(); for (let x = -5; x <= o.w + 5; x += 4) ctx.lineTo(x, edge(x)); ctx.strokeStyle = INK; ctx.lineWidth = o.w / 130; ctx.lineJoin = 'round'; ctx.stroke();
  let size = Math.min(o.w * 0.108, strip * 0.3); const t = { weight: 0.14, maxWidth: wide, lineHeight: 1.12, align: 'center' as const, color: INK, drunk: 0.7 };
  const lines = caption.split('\n').length;
  while (measureText(caption, size, t).height > (lines + 0.5) * size * t.lineHeight) size *= 0.97; // no line breaks but ours
  const m = measureText(caption, size, t), base = (strip - m.height) / 2 + size * 0.86;
  drawText(ctx, caption, o.w / 2, base, size, t);
}
declare global { interface Window { shoot: typeof shoot; ready: boolean } }
window.shoot = shoot; window.ready = true;
