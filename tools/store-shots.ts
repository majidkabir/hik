// Plays the real game (src/core) with the test bot until something worth a picture happens, draws it with the
// real drawing code (src/art), and writes the caption above it in the artist's own hand. Used by store-shots.py.
import type { GameView, Lang, ObstacleView, PavementText, PlaceId, TonightId, WishId } from '../src/contract';
import { createArt } from '../src/art';
import { drawText, measureText } from '../src/art/lettering';
import { translate } from '../src/content/strings';
import { CLUMSY, PERFECT, createBot, type Player } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { WISHES } from '../src/content/wishes';
import { createProgress } from '../src/core/run';
import { createRandom } from '../src/core/random';
import { STEP } from '../src/core/tuning';
import { wisher } from '../src/core/wisher';
import { PAVEMENT } from '../src/art/sheet';

const PAPER = '#fbf6e6', INK = '#1d1a2b';

/** Metres of street that must be in the picture: left, bottom, right, top. What is left over goes to the sky and to both sides alike. */
type Box = [x0: number, y0: number, x1: number, y1: number];
// `save`, `tonight`, `opens`: who plays, on what kind of evening, and in which place he begins.
// `clumsy`: falls sooner or later, and that is what we want. `list`: what the house has asked for; whoever plays then tries to get it.
// `bare`: no writing, x or o on the street. `paper`: the art thinks the phone is this much wider, so its writing is smaller.
interface Scene {
  from: number; to: number; is(v: GameView): boolean; box(v: GameView): Box;
  tonight?: TonightId; opens?: PlaceId; clumsy?: boolean; showy?: boolean; list?: WishId[]; holdAt?(v: GameView): boolean;
  bare?: boolean; paper?: number; only?: PavementText['style'][];
}
const at = (v: GameView, id: string): ObstacleView | undefined => v.obstacles.find(q => q.id === id && q.ghost === undefined && q.x + q.w > v.hik.x - 1);
const near = (v: GameView, id: string, lo: number, hi: number): boolean => { const q = at(v, id); return !!q && q.x - v.hik.x > lo && q.x - v.hik.x < hi; };
const clean = (v: GameView): boolean => !v.hik.fall && v.hik.spin === 0;

/** He has just been thrown up by a bin. */
const onBin = (v: GameView): boolean => v.obstacles.some(q => q.id === 'bin' && !!q.squash && q.x < v.hik.x + 0.2 && q.x + q.w > v.hik.x - 0.5);
const overRoof: Scene = { from: 30, to: 75, bare: true, is: v => v.house?.gag === 'overRoof' && v.place === 1 && v.hik.y > 3 && v.hik.x - v.house.x > 0.1 && v.hik.x - v.house.x < 1.3, box: v => [v.house!.x - 0.62, 1.15, v.house!.x + 2.25, v.hik.y + 1.6] };

const SCENES: Record<string, Scene> = {
  // over his own roof, key in hand, the house looking up
  home: overRoof,
  // his face and nothing else. The edge cuts through the mug: it is there, it is not the point
  hold: { from: 0, to: 40, bare: true, opens: 1, is: v => clean(v) && v.place === 1 && v.hik.holding && v.hik.hold > 0.85 && v.hik.hold < 1.05 && v.hik.mode === 'walk' && !v.obstacles.some(q => q.x - v.hik.x > -1.8 && q.x - v.hik.x < 0.8), box: v => [v.hik.x - 0.6, -0.2, v.hik.x + 0.5, 1.5] },
  // three cones on top of his own, off the lid of a bin that did not expect it
  hats: { from: 0, to: 800, bare: true, tonight: 'birthday', opens: 3, showy: true, is: v => clean(v) && v.hik.hats === 3 && v.hik.mode === 'air' && v.place === 2 && onBin(v) && !v.hik.holding && v.hik.y > 1.1 && v.hik.y < 1.35, box: v => [v.hik.x - 0.95, -0.1, v.hik.x + 0.95, v.hik.y + 2.5] },
  // the moon has caught them too, and hops when he does
  moon: { from: 0, to: 300, bare: true, tonight: 'moon', is: v => clean(v) && v.hik.x > 10 && v.hik.mode === 'air' && v.hik.y > 1.25 && v.hik.y < 1.7 && v.hik.vy > 0 && v.hik.sinceHic < 0.3 && v.place === 1 && !v.obstacles.some(q => q.x > v.hik.x - 0.8 && q.x < v.hik.x + 2.4), box: v => [v.hik.x - 0.62, 0.55, v.hik.x + 1.95, 4.75] },
  // there is room for two. Without the big K and the number on his stomach
  bed: { from: 0, to: 400, bare: true, opens: 2, list: ['hammock'], is: v => v.hik.inBed !== undefined && v.hik.inBed > 0.4 && v.place === 2, box: v => [at(v, 'hammock')!.x + 0.12, -0.15, at(v, 'hammock')!.x + 2.25, 2.6] },
  // he has got it. He fell asleep on the way in, and the house has come to look for him
  milk: { from: 0, to: 400, clumsy: true, list: ['milk'], is: v => v.hik.fall?.by === 'bin' && v.hik.carry === 'milk' && v.hik.mode === 'asleep' && v.house?.phase === 'waiting' && v.house.p > 0.9 && (v.place === 1 || v.place === 2), only: [], paper: 3.3, box: v => [v.hik.x - 1.2, -0.5, v.hik.x + 2.1, 4] },
  feature: { ...overRoof, box: v => [v.house!.x - 1.6, 0.9, v.house!.x + 6, v.hik.y + 1.6] },
  // no words in these two: the store writes its own on or under them, and may cut the edges
  // Of the header a phone shows the middle half, and of its height only what lies between 13% (above that it is blurred) and 61% (Apple's own preview): he and her eyes must fit in there
  header: { ...overRoof, box: v => [v.house!.x - 5.78, v.hik.y - 5.55, v.house!.x + 8.98, v.hik.y + 2.75] },
  search: { from: 0, to: 800, bare: true, tonight: 'birthday', opens: 3, showy: true, is: v => clean(v) && v.hik.hats === 3 && v.hik.mode === 'air' && v.place === 2 && onBin(v) && !v.hik.holding && v.hik.y > 1.1, box: v => [v.hik.x - 2.2, 0.2, v.hik.x + 2.2, v.hik.y + 2.6] },
};

/** Walks street after street until the scene turns up. The same seed always gives the same picture. `before`: the last seconds before it, because snow remembers who has walked on it. */
interface Moment { view: GameView; before: GameView[] }
function find(name: string, skip: number): Moment {
  const scene = SCENES[name]!; let left = skip;
  for (let seed = 1; seed < 1500; seed++) {
    const save = { ...createProgress(), firstDone: true, walks: 9, lids: 9 };
    if (scene.list) { save.list = scene.list.map((id): [WishId, number] => [id, 0]); save.wishes = WISHES.map(w => w.id).filter(id => !scene.list!.includes(id)).slice(0, 14); save.thought = 0; } // he has done a good deal for her already, and only this hangs there
    const game = createGame({ seed, dist: scene.from, save, tonight: scene.tonight, opens: scene.opens, later: true });
    const who: Player = scene.clumsy ? CLUMSY : scene.showy ? { ...PERFECT, showy: 1 } : PERFECT, dice = createRandom(seed + 77);
    const bot = createBot(game, who, seed, scene.list && wisher(0.01, dice)), before: GameView[] = [];
    let held = false;
    for (let i = 0; i < 60 / STEP; i++) {
      if (!held) bot.play();
      game.step();
      if (i % 4) continue;
      const v = game.view();
      if (!held && scene.holdAt?.(v)) { held = true; game.press(); }
      if (v.hik.x > scene.to || (v.hik.fall && !scene.clumsy) || (v.hik.fall && (v.hik.fall.t > 12 || v.hik.fall.by !== 'bin'))) break;
      if (scene.is(v)) { if (left-- > 0) break; return { view: v, before }; }
      if (scene.tonight) { before.push(v); if (before.length > 90) before.shift(); }
    }
  }
  throw new Error(`No picture found for "${name}". Has a rule in src/core changed?`);
}

/** Draws the moment with the game's own art, from closer by: the phone stays a phone, and we look at a part of it through a magnifying glass. */
function picture({ view, before }: Moment, scene: Scene, w: number, h: number, scale: number, lang: Lang): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  let [x0, y0, x1, y1] = scene.box(view); const ratio = h / w;
  if ((y1 - y0) / (x1 - x0) > ratio) { const more = (y1 - y0) / ratio - (x1 - x0); x0 -= more / 2; x1 += more / 2; } else y1 = y0 + (x1 - x0) * ratio;
  const wide = x1 - x0, street = Math.max(scene.paper ?? 5.6, wide), W = 440, H = Math.max(900, ((y1 - y0) * W) / street / 0.7), ppm = W / street; // the phone it is drawn for
  const zoom = w / (wide * ppm), camX = x0 - (street - wide) / 2, ground = Math.round(H * PAVEMENT), dpr = scale * zoom;
  const ctx = c.getContext('2d')!, art = createArt(), o = { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang, tr: (k: string, v?: Record<string, string | number>) => translate(lang, k, v) };
  const draw = (v: GameView): void => { ctx.setTransform(dpr, 0, 0, dpr, -(x0 - camX) * ppm * dpr, -(ground - y1 * ppm) * dpr); art.render(ctx, v, o); };
  const look = (v: GameView): GameView => ({ ...v, streetW: street, camX, texts: scene.bare ? [] : v.texts.filter(t => !scene.only || scene.only.includes(t.style)), marks: [], coming: undefined, nears: undefined, thumb: undefined, ...(scene.bare && { lids: undefined }), ...((v.hik.inBed !== undefined || v.hik.fall) && { hik: { ...v.hik, sinceHic: 9 } }) });
  if (scene.tonight === 'snow') { art.resize(W, H, 0.5); for (const v of before) { ctx.setTransform(0.5, 0, 0, 0.5, 0, 0); art.render(ctx, { ...look(v), camX: v.camX }, o); } }
  art.resize(W, H, dpr); draw(look(view)); draw(look(view)); // twice: some layers are prepared in the first drawing
  return c;
}

const found = new Map<string, Moment>(); // the same moment for every size and language

export interface Order { scene: string; w: number; h: number; scale: number; lang: Lang; caption?: string; title?: boolean; skip?: number }
function shoot(o: Order): void {
  document.body.innerHTML = '';
  const key = `${o.scene} ${o.skip ?? 0}`, moment = found.get(key) ?? find(o.scene, o.skip ?? 0), scene = SCENES[o.scene]!, caption = o.caption, out = document.createElement('canvas'); out.width = o.w * o.scale; out.height = o.h * o.scale;
  const ctx = out.getContext('2d', { alpha: false })!, s = o.scale; found.set(key, moment); document.body.append(out); out.style.width = `${o.w}px`;
  if (!caption) { // the wide ones: the same moment, seen from across the road
    ctx.drawImage(picture(moment, scene, o.w, o.h, s, o.lang), 0, 0);
    if (o.title) { ctx.scale(s, s); drawText(ctx, 'Hik', o.w * 0.6, o.h * 0.5, o.h * 0.42, { weight: 0.15, color: INK, halo: PAPER, seed: 3 }); }
    return;
  }
  // Google wants a caption to take at most a fifth of the picture.
  const strip = Math.round(o.h * 0.2), wide = o.w * 0.86;
  ctx.drawImage(picture(moment, scene, o.w, o.h - strip + 8, s, o.lang), 0, (strip - 8) * s);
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
