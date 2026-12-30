// Hik on the watch: the same rules and the same drawings. Native code calls hik.* and shows the picture: watch/native/engine.c.
import './browser';
import { createArt } from '../../src/art';
import type { GameEvent, Lang } from '../../src/contract';
import { translate } from '../../src/content/strings';
import { createGame, type Game } from '../../src/core/game';
import { createProgress, type Progress } from '../../src/core/run';
import { createFeel } from '../../src/app/feel';
import { createLoop } from '../../src/app/loop';
import { createBot, PERFECT } from '../../src/core/bot';

/** What the wrist feels, and that there is something to keep. The same bits are in watch/app/Game.swift. */
const BIT = { tick: 1, firm: 2, thump: 4, touch: 8, keep: 16 };
const KEEPS: GameEvent['type'][] = ['fall', 'wish', 'homeIn'];

let game: Game, W = 0, H = 0, ctx: CanvasRenderingContext2D, lang: Lang = 'en', clock = 0, bot: { play(): void } | undefined, down = false, lies = 0, felt = 0, robot = 0; // robot: ms the test player has thought, which no watch has to pay for
const art = createArt(), loop = createLoop(() => { if (bot) { const from = performance.now(); bot.play(); robot += performance.now() - from; } game.step(); });
const feel = createFeel({ tick: () => { felt |= BIT.tick; }, firm: () => { felt |= BIT.firm; }, thump: () => { felt |= BIT.thump; }, touch: () => { felt |= BIT.touch; } });
const read = (text: string): Progress => { try { return { ...createProgress(), ...(JSON.parse(text) as Partial<Progress>) }; } catch { return createProgress(); } };

(globalThis as unknown as { hik: unknown }).hik = {
  /** w, h: points. scale: pixels to a point. dist and plays are for tests: where he begins, and that he plays alone. */
  open(w: number, h: number, scale: number, seed: number, saved: string, tongue: string, dist: number, plays: boolean): CanvasRenderingContext2D {
    W = w; H = h; lang = tongue === 'da' || tongue === 'fa' ? tongue : 'en'; const save = read(saved);
    const sheet = document.createElement('canvas'); sheet.width = Math.round(w * scale); sheet.height = Math.round(h * scale); ctx = sheet.getContext('2d')!; ctx.setTransform(scale, 0, 0, scale, 0, 0); art.resize(w, h, scale);
    game = createGame({ seed, firstRun: !save.firstDone && !dist, save, dist: dist || undefined, letters: key => [...translate(lang, key)].length }); bot = plays ? createBot(game, PERFECT, seed) : undefined; loop.start(0); return ctx;
  },
  /** One picture. seconds: since the one before. held: the finger is down. Answers with BIT. */
  frame(seconds: number, held: boolean): number {
    clock += seconds * 1000; loop.advance(clock); if (held !== down && !bot) { down = held; if (held) game.press(); else game.release(); }
    if (bot && game.over && (lies += seconds) > 2) { lies = 0; game.press(); game.release(); }
    const view = game.view(loop.part), events = game.drainEvents(); felt = events.some(e => KEEPS.includes(e.type)) ? BIT.keep : 0; feel(events, view);
    art.render(ctx, view, { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang, tr: (key, vars) => translate(lang, key, vars) }); return felt;
  },
  away(): void { game.bank(); }, back(): void { loop.resume(clock); },
  robot: (): number => robot,
  save: (): string => JSON.stringify(game.progress), metres: (): number => Math.floor(game.run.body.x),
};
