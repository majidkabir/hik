// The film for the App Store: six moments of the real game (src/core), with the real drawing (src/art) and the real sound
// (src/audio). Nothing is staged that a player could not do. Used by store-film.py. The plan is in store/pictures.md.
import type { GagId, GameEvent, GameView, Lang, PlaceId, TonightId } from '../src/contract';
import { createArt } from '../src/art';
import { drawText, learn, measureText } from '../src/art/lettering';
import { createAudio } from '../src/audio';
import { seedRnd } from '../src/audio/dsp';
import { translate } from '../src/content/strings';
import { createBot, PERFECT } from '../src/core/bot';
import { createGame, type Game } from '../src/core/game';
import { createProgress } from '../src/core/run';
import { STEP } from '../src/core/tuning';

const W = 443, H = 960, DPR = 2, FPS = 30, TICK = 1 / 60, PAPER = '#fbf6e6', INK = '#1d1a2b';

interface Cut {
  name: string; seconds: number; before: number;                   // `before`: how long before the moment the cut begins
  is(v: GameView, past: GameEvent[]): boolean;                     // the moment
  from?: number; opens?: PlaceId; tonight?: TonightId; showy?: boolean;
  gag?: GagId; cm?: number;                                        // at the door: press on the mat, let go when the key is this near
  start?: boolean;                                                 // from the gate, not from the middle of a street
  says?: Partial<Record<Lang, string>>; ok?(all: Frame[]): boolean;
}
interface Frame { view: GameView; events: GameEvent[] }
/** He stays on his feet, and it is not the paper street: that one is white, and looks like nothing in a small film. */
const good = (all: Frame[]): boolean => all.every(f => !f.view.hik.fall && f.view.place !== 4 && !(f.view.nextPlace === 4 && f.view.placeBlend > 0.05));
const door = (gag: GagId, cm: number, more: Partial<Cut>): Cut => ({ name: gag, seconds: 4, before: 2, gag, cm, is: (_v, e) => e.some(x => x.type === 'gag' && x.phase === 'turn'), ...more });

const CUTS: Cut[] = [
  door('overRoof', 3, { name: 'roof', from: 30, opens: 1, seconds: 4, before: 2.3 }),
  { name: 'bins', from: 60, opens: 2, showy: true, seconds: 4, before: 3.1, is: v => !!v.lids?.some(l => l.n >= 4 && l.t < 0.05), says: { en: 'Hold it in. Let go.', da: 'Hold den inde. Slip.' } },
  { name: 'hats', from: 20, tonight: 'birthday', showy: true, seconds: 4, before: 2.4, is: v => v.hik.hats === 3 },
  { name: 'dark', tonight: 'dark', start: true, seconds: 4.5, before: 0.6, is: v => v.t > 0.7 },
  { name: 'bed', from: 60, seconds: 3.5, before: 1.4, is: v => v.place !== 4 && v.hik.holding && v.obstacles.some(q => q.id === 'hammock' && q.ghost === undefined && q.x < v.hik.x && q.x + q.w * 0.6 > v.hik.x), says: { en: 'Not now.', da: 'Ikke nu.' } },
  door('straightThrough', 11, { name: 'last', from: 28, opens: 2, seconds: 5, before: 2 }),
];

function play(cut: Cut, seed: number, steps: number, look: (f: Frame, i: number) => boolean | void): void {
  const save = { ...createProgress(), firstDone: true, walks: 9, lids: 9 };
  const game = createGame({ seed, dist: cut.start ? undefined : cut.from ?? 0, save, tonight: cut.tonight, opens: cut.opens, later: true });
  const bot = createBot(game, { ...PERFECT, showy: cut.showy ? 1 : undefined }, seed); let down = false;
  for (let i = 0; i < steps; i++) {
    let mine = false;
    for (let t = 0; t < Math.round(TICK / STEP); t++) { if (cut.gag) mine = hands(game, cut, down); if (cut.gag && mine !== down) down = mine; if (!down && !(cut.gag && busy(game))) bot.play(); game.step(); }
    if (look({ view: game.view(1), events: game.drainEvents() }, i)) return;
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
  for (let seed = 1; seed < 800; seed++) {
    let at = -1; play(cut, seed, LONG, (f, i) => { if (f.view.hik.fall) return true; if (!cut.is(f.view, f.events)) return false; at = i; return true; });
    const first = at - Math.round(cut.before / TICK); if (at < 0 || first < 0) continue;
    const all: Frame[] = []; play(cut, seed, first + Math.round(cut.seconds / TICK), (f, i) => { if (i >= first) all.push(f); });
    if (good(all) && (cut.ok?.(all) ?? true) && skip-- <= 0) { console.log(cut.name, 'seed', seed); return all; }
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

const canvas = document.createElement('canvas'); canvas.width = W * DPR; canvas.height = H * DPR; document.body.append(canvas); const ctx = canvas.getContext('2d', { alpha: false })!;
let film: { cut: Cut; frames: Frame[] }[] = [], art = createArt(), of = -1;

function strip(text: string, t: number): void {
  const h = 118, y = Math.min(0, -h + (h * Math.min(1, t / 0.18))), edge = (x: number): number => y + h + Math.sin(x / 37) * 3 + Math.sin(x / 11 + 1) * 1.2;
  ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(W + 5, -5); for (let x = W + 5; x >= -5; x -= 4) ctx.lineTo(x, edge(x)); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill();
  ctx.beginPath(); for (let x = -5; x <= W + 5; x += 4) ctx.lineTo(x, edge(x)); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
  const o = { weight: 0.14, align: 'center' as const, color: INK, drunk: 0.7 }; let size = 44; while (measureText(text, size, o).width > W * 0.86) size *= 0.97;
  drawText(ctx, text, W / 2, y + 80, size, o);
}
/** Draws picture number i of cut number c. */
function draw(c: number, i: number, lang: Lang): string {
  const { cut, frames } = film[c]!, o = { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang, tr: (k: string, v?: Record<string, string | number>) => translate(lang, k, v) };
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (of !== c) { of = c; art = createArt(); art.resize(W, H, DPR); for (let n = 0; n < 3; n++) art.render(ctx, frames[0]!.view, o); }
  const f = frames[i * 2]!; art.render(ctx, { ...f.view, thumb: undefined }, o);
  if (cut.says?.[lang]) strip(cut.says[lang]!, i / FPS);
  return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]!;
}
Object.assign(window, {
  prepare: async (skip: Record<string, number>, only?: string): Promise<[string, number][]> => { for (const l of ['en', 'da'] as const) await learn(l); film = CUTS.filter(c => !only || c.name === only).map(cut => ({ cut, frames: shoot(cut, skip[cut.name] ?? 0) })); return film.map(f => [f.cut.name, f.frames.length / 2]); },
  sound: () => sound(film.flatMap((f, i) => f.frames.map((x, n) => (n === 0 && i > 0 ? { ...x, events: [{ type: 'restart' } as GameEvent, ...x.events] } : x)))), draw, ready: true,
});
