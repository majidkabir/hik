// The film for LinkedIn, 4:5: the real rules, the real drawing and the real sound, as in store-film.ts, with scenes of the further things. Used by tools/linkedin-film.py.
import type { GagId, GameEvent, GameView, Lang, PlaceId, TonightId } from '../src/contract';
import { createArt } from '../src/art';
import { Pen, S, spline } from '../src/art/pen';
import { drawText, learn, measureText } from '../src/art/lettering';
import { createAudio } from '../src/audio';
import { seedRnd } from '../src/audio/dsp';
import { translate } from '../src/content/strings';
import { CLUMSY, createBot, PERFECT, type Player } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { STEP } from '../src/core/tuning';
import { wake } from '../src/core/live';
import { sizeOf } from '../src/core/sizes';
import { createFarhand as a } from '../src/app/farhand';
import { createFarhand as c } from '../src/app/farhand-c';
import { createFarhand as f } from '../src/app/farhand-f';
import { createFarhand as i } from '../src/app/farhand-i';
const HANDS = { a, c, f, i };

const W = 400, H = 760, SEEN = 500, TOP = 112, DPR = 2.7, FPS = 30, TICK = 1 / 60, PAPER = '#fbf6e6', INK = '#1d1a2b';

interface Cut {
  name: string; seconds: number; before: number; where: PlaceId[];                   // `before`: how long before the moment the cut begins
  is(v: GameView, past: GameEvent[]): boolean;                     // the moment
  from?: number; opens?: PlaceId; tonight?: TonightId; showy?: boolean;
  gag?: GagId; cm?: number;                                        // at the door: press on the mat, let go when the key is this near
  who?: Player; best?: number; gives?: number; falls?: [number, number]; // who plays; his record so far; how long after the moment nobody touches the glass any more, and when he may fall then, in seconds of the cut
  far?: [hand: keyof typeof HANDS | 'put', scene: string, dist: number];   // one of the further things, staged by its own scene; `before` is then how long after it is put down the cut begins
  near?: 'l' | 'r';                                                 // the camera goes in, on the side he walks on
  then?: string;                                                    // what is said once he lies there
  start?: boolean;                                                 // from the gate, not from the middle of a street
  says?: Partial<Record<Lang, string>>; ok?(all: Frame[]): boolean;
}
interface Frame { view: GameView; events: GameEvent[] }
/** He stays on his feet, and it is not the paper street: that one is white, and looks like nothing in a small film. */
const good = (all: Frame[], falls?: [number, number]): boolean => (!falls || all.some((f, i) => f.view.hik.fall?.kind === 'trip' && f.view.hik.fall.t < 0.1 && i * TICK > falls[0] && i * TICK < falls[1])) && all.every(f => (falls || !f.view.hik.fall) && f.view.place !== 4 && !(f.view.nextPlace === 4 && f.view.placeBlend > 0.05));
const door = (gag: GagId, cm: number, more: Partial<Cut>): Cut => ({ name: gag, seconds: 4, before: 2, where: [1, 2], gag, cm, is: (_v, e) => e.some(x => x.type === 'gag' && x.phase === 'turn'), ...more });

const never = (): boolean => false, thing = (name: string, hand: keyof typeof HANDS | 'put', dist: number, before: number, seconds: number, says?: string, near: 'l' | 'r' = 'l', scene: string = name): Cut => ({ name, near, far: [hand, scene, dist], before, seconds, where: [], is: never, ...(says && { says: { en: says } }) });
const CUTS: Cut[] = [
  door('overRoof', 3, { name: 'roof', from: 30, opens: 1, seconds: 3.6, before: 1.3, where: [1, 2], says: { en: 'He is nearly home.' } }),
  { name: 'bins', where: [1], from: 60, opens: 2, showy: true, seconds: 3.4, before: 2.6, is: v => !!v.lids?.some(l => l.n >= 4 && l.t < 0.05), says: { en: 'Hold. Let go. Hik!' } },
  thing('sofa', 'put', 420, 0.5, 2.2, 'There are things in the way.'),
  thing('castle', 'f', 1555, 0.7, 2.0, 'There are things in the way.'),
  thing('roofs', 'c', 2600, 1.0, 2.2, 'There are things in the way.'),
  thing('leaves', 'c', 424, 0.5, 1.5, 'A lot of things.'),
  thing('bubble', 'f', 1410, 0.9, 1.9, 'A lot of things.', 'r'),
  { name: 'nearly', near: 'l', where: [2], from: 60, who: CLUMSY, seconds: 3, before: 1, is: v => ['waltz', 'belly', 'duckling'].includes(v.hik.nearly?.id ?? ''), says: { en: 'Nearly.' } },
  { name: 'record', then: 'Never mind.', where: [1, 2], from: 112, best: 120, seconds: 4.6, before: 0.4, gives: 0.8, is: (_v, e) => e.some(x => x.type === 'record'), falls: [1.4, 3.2], says: { en: 'New record!' } },
  { name: 'end', where: [1, 2, 3], from: 40, opens: 1, seconds: 5.4, before: 1.4, is: (v, e) => v.dist > 52 && e.some(x => x.type === 'hic') },
];

function play(cut: Cut, seed: number, steps: number, look: (f: Frame, i: number) => boolean | void): void {
  const save = { ...createProgress(), firstDone: true, walks: 9, lids: 9, best: cut.best ?? 0 }; let over = 0;
  const game = createGame({ seed, dist: cut.start ? undefined : cut.from ?? 0, save, tonight: cut.tonight, opens: cut.opens, later: true });
  const bot = createBot(game, { ...(cut.who ?? PERFECT), showy: cut.showy ? 1 : undefined }, seed); let down = false;
  for (let i = 0; i < steps; i++) {
    let mine = false;
    for (let t = 0; t < Math.round(TICK / STEP); t++) { if (cut.gag) mine = hands(game, cut, down); if (cut.gag && mine !== down) down = mine; if (!down && !(cut.gag && busy(game)) && !(over && i > over + cut.gives! / TICK)) bot.play(); game.step(); }
    const f = { view: game.view(1), events: game.drainEvents() }; if (cut.gives && !over && cut.is(f.view, f.events)) over = i; if (look(f, i)) return;
  }
}
const busy = (g: Game): boolean => { const v = g.run.visit; return !!v && v.since === undefined && (g.view(1).house?.keyCm ?? 999) < 130; };
/** A steady thumb at the door. */
function hands(g: Game, cut: Cut, down: boolean): boolean {
  const v = g.run.visit; if (!v) g.run.gag = cut.gag!; else if (v.since === undefined) v.gag = cut.gag!;
  const cm = v && v.since === undefined ? g.view(1).house?.keyCm : undefined;
  if (!down) { if (cm !== undefined && cm < 100 + g.view(1).hik.speed * 5) { g.press(); return true; } return false; }
  if (cm === undefined) return false;
  if (cm <= cut.cm!) { g.release(); return false; }
  return true;
}

const LONG = 60 / TICK;
function shoot(cut: Cut, skip: number): Frame[] {
  if (cut.far) for (let seed = 7; seed < 60; seed++) {
    const [hand, scene, dist] = cut.far, game = createGame({ seed, dist, save: { ...createProgress(), firstDone: true, walks: 9, lids: 9 }, later: true }), all: Frame[] = []; let at = -1;
    const far = hand === 'put' ? undefined : HANDS[hand](game, scene), bot = createBot(game, PERFECT, seed); delete document.documentElement.dataset.far;
    if (!far) { for (const x of [game.run.body.x, game.run.body.x + 120]) { const s = game.run.street.at(x); s.things.length = 0; s.treats.length = 0; } const x = game.run.body.x + 5.5, id = scene as 'sofa'; game.run.live = [wake({ key: 900, id, x, ...sizeOf(id, game.run.street.spot(x)) })]; at = 0; }
    for (let n = 0; n < LONG && all.length < Math.round(cut.seconds / TICK); n++) {
      for (let t = 0; t < Math.round(TICK / STEP); t++) { if (far) far.play(); else bot.play(); game.step(); }
      if (at < 0 && document.documentElement.dataset.far) at = n; const f = { view: game.view(1), events: game.drainEvents() }; if (at >= 0 && n >= at + Math.round(cut.before / TICK)) all.push(f);
    }
    if (all.length === Math.round(cut.seconds / TICK) && all.every(f => !f.view.hik.fall && !f.view.house) && skip-- <= 0) { console.log(cut.name, 'seed', seed, all[0]!.view.dist.toFixed(0), 'm'); return all; }
    if (seed < 9) console.log(cut.name, seed, 'no:', all.length, all.some(f => f.view.hik.fall) ? 'falls' : '', all.some(f => f.view.house) ? 'house' : '');
    if (seed === 59) throw new Error(`Nothing found for "${cut.name}"`);
  }
  for (let seed = 1; seed < 800; seed++) {
    let at = -1; play(cut, seed, LONG, (f, i) => { if (f.view.hik.fall) return true; if (!cut.is(f.view, f.events)) return false; at = i; return true; });
    const first = at - Math.round(cut.before / TICK); if (at < 0 || first < 0) continue;
    const all: Frame[] = []; play(cut, seed, first + Math.round(cut.seconds / TICK), (f, i) => { if (i >= first) all.push(f); });
    if (all.every(f => cut.where.includes(f.view.place) && (f.view.placeBlend < 0.001 || (cut.gag && cut.where.includes(f.view.nextPlace ?? 1)))) && good(all, cut.falls) && (cut.ok?.(all) ?? true) && skip-- <= 0) { console.log(cut.name, 'seed', seed); return all; }
  }
  throw new Error(`Nothing found for "${cut.name}"`);
}

const b64 = (f: Float32Array): string => { const u = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let o = ''; for (let i = 0; i < u.length; i += 0x8000) o += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(o); };
async function sound(all: Frame[]): Promise<string[]> {
  const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(all.length * TICK * sr), sr), audio = createAudio({ ctx, seed: 7 }); seedRnd(7);
  for (let i = 0; i < 90; i++) audio.frame(all[0]!.view);
  audio.unlock();
  let q = 0;
  for (let k = 1; k < all.length; k++) {
    const at = Math.ceil((k * TICK * sr) / 128) * 128; if (at <= q) continue; q = at;
    void ctx.suspend(at / sr).then(() => { const f = all[k]!; audio.events(f.events); audio.frame(f.view); void ctx.resume(); });
  }
  const b = await ctx.startRendering(); return [b64(b.getChannelData(0)), b64(b.getChannelData(1))];
}

const canvas = document.createElement('canvas'); canvas.width = W * DPR; canvas.height = SEEN * DPR; document.body.append(canvas); const ctx = canvas.getContext('2d', { alpha: false })!;
let film: { cut: Cut; frames: Frame[] }[] = [], art = createArt(), of = -1;

const tall = document.createElement('canvas'); tall.width = W * DPR; tall.height = H * DPR; const tc = tall.getContext('2d', { alpha: false })!;
/** The last picture: tools/linkedin-film.py lays the HIK film over the top of it, W * 2 / 3 high. */
function card(i: number): string {
  ctx.fillStyle = '#d4b9ec'; ctx.fillRect(0, 0, W, SEEN); const o = { weight: 0.14, align: 'center' as const, color: INK, drunk: 0.7 };
  if (i > 46) drawText(ctx, 'Walk him home.', W / 2, 346, 52, o); if (i > 60) drawText(ctx, 'majidkabir.github.io/hik', W / 2, 402, 32, { ...o, color: '#d11226' }); if (i > 74) drawText(ctx, 'Free. Plays in your browser.', W / 2, 450, 26, o);
  return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]!;
}
const pen = new Pen(ctx); let since = 0, was = false;
/** Yours: what the thumb on the glass does (after store-gallery.ts). */
function thumb(x: number, down: boolean, i: number): void {
  if (down !== was || i === 0) { was = down; since = i; } const age = (i - since) / FPS, k = down ? Math.min(1, age / 0.07) : 1 - Math.min(1, age / 0.1), p = pen; p.ctx = ctx;
  ctx.save(); ctx.translate(x, 428 + 18 * (1 - k)); ctx.scale(0.6, 0.6); p.begin(59);
  if (k > 0.3) for (const [q, a] of [[1, 0.95], [1.3 + age * 0.35, 0.6]] as const) { ctx.globalAlpha = a; p.line(spline([[-112 * q, 34], [-84 * q, -14 * q], [0, -34 * q], [84 * q, -14 * q], [112 * q, 34]], false), 8, '#d11226', 0.8); } ctx.globalAlpha = 1;
  ctx.rotate(-0.1); ctx.scale(0.9 - 0.05 * k, 0.9 - 0.05 * k); const t = S('-86,320! -84,190 -94,120 -92,56 -66,12 -24,-4 26,-3 68,14 94,58 96,122 86,190 90,320! z'); for (const halo of [3, 0]) { p.halo = halo; p.begin(60); p.shape(t, '#ffd23c', 7, INK); } p.halo = 0;
  p.shape(S('-50,46 -34,18 0,10 36,18 52,48 50,100 30,124 -30,124 -50,98 z'), '#fff3c4', 5, INK); p.line(S('-28,32 -8,24 12,24'), 6, '#fff'); ctx.restore();
}
function strip(text: string, t: number): void {
  const h = 92, y = Math.min(0, -h + (h * Math.min(1, t / 0.18))), edge = (x: number): number => y + h + Math.sin(x / 37) * 3 + Math.sin(x / 11 + 1) * 1.2;
  ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(W + 5, -5); for (let x = W + 5; x >= -5; x -= 4) ctx.lineTo(x, edge(x)); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill();
  ctx.beginPath(); for (let x = -5; x <= W + 5; x += 4) ctx.lineTo(x, edge(x)); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
  const o = { weight: 0.14, align: 'center' as const, color: INK, drunk: 0.7 }; let size = 42; while (measureText(text, size, o).width > W * 0.86) size *= 0.97;
  drawText(ctx, text, W / 2, y + 63, size, o);
}
/** Draws picture number i of cut number c. */
function draw(c: number, i: number, lang: Lang): string {
  const { cut, frames } = film[c]!, o = { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang, tr: (k: string, v?: Record<string, string | number>) => translate(lang, k, v) };
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); if (cut.name === 'end') return card(i);
  if (of !== c) { of = c; art = createArt(); art.resize(W, H, DPR); for (let n = 0; n < 3; n++) art.render(tc, frames[0]!.view, o); }
  const f = frames[i * 2]!; tc.setTransform(DPR, 0, 0, DPR, 0, 0); art.render(tc, { ...f.view, texts: cut.then ? f.view.texts : cut.gag ? f.view.texts.filter(t => t.style === 'note') : [], thumb: f.view.hik.fall ? f.view.thumb : undefined }, o);
  { const out = Math.max(0, Math.min(1, (i / FPS - 0.85) / 0.45)), z = cut.near ? 1.3 : cut.gag ? 1.55 - 0.55 * out * out * (3 - 2 * out) : 1, w = W / z, h = SEEN / z; ctx.drawImage(tall, (cut.near === 'r' ? W - w : 0) * DPR, (cut.near ? 645 - h : cut.then ? 238 : cut.gag ? 640 - h - 36 * (z - 1) : 98) * DPR, w * DPR, h * DPR, 0, 0, W, SEEN); }
  if (!f.view.hik.fall) thumb(cut.near === 'r' ? 74 : 326, f.view.hik.holding, i);
  const down = cut.then ? frames.findIndex(x => (x.view.hik.fall?.t ?? 0) > 0.35) / 2 : -1, late = down > 0 && i >= down, text = late ? cut.then! : cut.says?.[lang];
  if (text) strip(text, late ? (i - down) / FPS : c === 0 || film[c - 1]?.cut.says?.[lang] === text ? 9 : i / FPS);
  return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]!;
}
Object.assign(window, {
  prepare: async (skip: Record<string, number>, only?: string): Promise<[string, number][]> => { await learn('en'); film = CUTS.filter(c => !only || c.name === only).map(cut => ({ cut, frames: shoot(cut, skip[cut.name] ?? 0) })); return film.map(f => [f.cut.name, f.frames.length / 2]); },
  sound: () => sound(film.flatMap((f, i) => f.frames.map((x, n) => (n === 0 && i > 0 ? { ...x, events: [{ type: 'restart' } as GameEvent, ...x.events] } : x)))), draw, ready: true,
});
