// Hik on the watch: the same rules and the same drawings. Native code calls hik.* and shows the picture: watch/native/engine.c.
import { give, take } from './browser';
import { createArt } from '../../src/art';
import { Backdrop, helper, type Job } from '../../src/art/backdrop';
import { learn } from '../../src/art/lettering';
import type { GameEvent, Lang } from '../../src/contract';
import { translate } from '../../src/content/strings';
import { createGame, type Game } from '../../src/core/game';
import { carry, type Plan, planner, type Planned } from '../../src/core/street';
import { believe } from '../../src/core/marks';
import { createProgress, type Progress } from '../../src/core/run';
import { createFeel } from '../../src/app/feel';
import { createLoop } from '../../src/app/loop';
import { createBot, PERFECT } from '../../src/core/bot';
import { createAudio } from '../../src/audio';
import { card, listen } from './card';
import { post } from './net';
import { createWrist, type Kept, type Wrist } from './tonight';
import { PAVEMENT } from '../../src/art/sheet';

/** What the wrist feels, and that there is something to keep. The same bits are in watch/app/Game.swift. */
const BIT = { tick: 1, firm: 2, thump: 4, touch: 8, keep: 16, fell: 32, still: 64, page: 128, anew: 256, slow: 512 }; // slow: nothing on the street has moved for a moment, so fewer pictures will do. still: not for a long while, so still fewer. Both: even longer. A touch ends it at once. page: a page is open, and the street waits. anew: he speaks another language now, and everything that is written has to be written again
const KEEPS: GameEvent['type'][] = ['fall', 'wish', 'homeIn'];

believe.for = 0.25; // where he will hic is not asked for every picture: that was a quarter of the work, and of the battery

const CLOCK = 20; // points: the watch writes the time up there, on everything

let own: Game, game: Game, wrist: Wrist, kept: Kept = {}, dirty = false, anew = false, asleep = false, taken = false, W = 0, H = 0, ctx: CanvasRenderingContext2D, lang: Lang = 'en', clock = 0, bot: { play(): void } | undefined, down = false, lies = 0, rests = 0, stood = NaN, felt = 0, robot = 0; // robot: ms the test player has thought, which no watch has to pay for
const audio = createAudio({ ctx: card as unknown as BaseAudioContext });
const art = createArt(), loop = createLoop(() => { if (bot) { const from = performance.now(); bot.play(); robot += performance.now() - from; } game.step(); });
const letters = (key: string): number => [...translate(lang, key)].length;
const feel = createFeel({ tick: () => { felt |= BIT.tick; }, firm: () => { felt |= BIT.firm; }, thump: () => { felt |= BIT.thump; }, touch: () => { felt |= BIT.touch; } });
/** What is kept: his progress, and beside it what belongs to tonight's street. */
const read = (text: string): Progress => { try { const { tonight, ...rest } = JSON.parse(text) as Partial<Progress> & { tonight?: Kept }; kept = tonight ?? {}; return { ...createProgress(), ...rest }; } catch { return createProgress(); } };

/** The watch has two cores. On the other one runs an engine of its own with this same bundle in it (watch/native/engine.c): it makes the next street, which is far too much work for the time between two pictures, and paints its scenery. */
declare const __post: ((job: string, paint: boolean) => void) | undefined, __back: (key: string) => boolean, __more: () => string | undefined, __answer: (text: string) => void, __fetch: (wait: boolean) => string | undefined;
type Parcel = [key: string, picture: [number, number, number], rest: object][];
const tongueOf = (t: string): Lang => (t === 'da' || t === 'fa' ? t : 'en'), painter = new Backdrop();
// JSON has no word for endless
const pack = (what: unknown): string => JSON.stringify(what, (_, v: unknown) => (typeof v === 'number' && !Number.isFinite(v) ? { endless: String(v) } : v));
const unpack = (text: string): unknown => JSON.parse(text, text.includes('{"endless"') ? (_, v: { endless?: string } | null) => (typeof v === 'object' && v?.endless !== undefined ? Number(v.endless) : v) : undefined);
if (typeof __post === 'function') {
  const paints: Parcel[] = [], plans: Planned[] = [];
  /** Until there is one in the list, if anybody waits. False: nothing has come, and if somebody waits nothing will. */
  const come = (list: unknown[], wait: boolean): boolean => { for (;;) { const text = __fetch(wait && !list.length); if (text === undefined) return list.length > 0; const { paint, plan } = unpack(text) as { paint?: Parcel; plan?: Planned }; if (paint) paints.push(paint); if (plan) plans.push(plan); } };
  helper.at = { ask: job => __post!(pack({ paint: job }), true), back: __back, take: wait => (come(paints, wait) ? paints.shift()!.map(([key, picture, rest]) => [key, { ...rest, c: take(picture) }]) : undefined) };
  planner.at = { ask: plan => __post!(pack({ plan }), false), take: (id, wait) => { for (;;) { const at = plans.findIndex(p => p.id === id); if (at >= 0) return plans.splice(0, at + 1).at(-1); if (plans.length) plans.length = 0; if (!come(plans, wait)) return undefined; } } };
}

function work(text: string): string {
    const { paint, plan } = unpack(text) as { paint?: Job; plan?: Plan }; 
    // A plan takes seconds on a watch, and the scenery is wanted now: it goes in between.
    if (plan) { const steps = carry(plan); for (;;) { const { done, value } = steps.next(); if (done) return pack({ plan: value }); for (let more = __more(); more !== undefined; more = __more()) __answer(work(more)); } }
    return pack({ paint: painter.paint(paint!, key => translate(lang, key)).map(([key, { c, ...rest }]) => [key, give(c), rest]) });
  }

(globalThis as unknown as { hik: unknown }).hik = {
  /** w, h: points. scale: pixels to a point. dist and plays are for tests: where he begins, and that he plays alone. */
  open(w: number, h: number, scale: number, seed: number, saved: string, tongue: string, dist: number, plays: boolean): CanvasRenderingContext2D {
    W = w; H = h; lang = tongueOf(tongue); void learn(lang); const save = read(saved);
    const sheet = document.createElement('canvas'); sheet.width = Math.round(w * scale); sheet.height = Math.round(h * scale); ctx = sheet.getContext('2d')!; ctx.setTransform(scale, 0, 0, scale, 0, 0); art.resize(w, h, scale);
    own = createGame({ seed, firstRun: !save.firstDone && !dist, save, dist: dist || undefined, letters });
    wrist = createWrist({ own, kept, audio, lang, w, h, dpr: scale, top: CLOCK, ground: Math.round(h * PAVEMENT), letters, address: (globalThis as { __board?: string }).__board, firm: () => { felt |= BIT.firm; }, keep: () => { dirty = true; }, begin: () => { loop.resume(clock); },
      changed: what => { const { sound, music } = kept.settings!; if (what === 'sound') audio.setOn(sound !== false); if (what === 'music') audio.setMusic?.(music !== false); if (what === 'language') anew = true; } });
    if (kept.settings?.sound === false) audio.setOn(false); if (kept.settings?.music === false) audio.setMusic?.(false);
    game = wrist.tonight.game; if (!plays) wrist.tonight.again(); bot = plays ? createBot(game, PERFECT, seed) : undefined; loop.start(0); return ctx;
  },
  /** One picture. seconds: since the one before. held: the finger is down. Answers with BIT. */
  frame(seconds: number, held: boolean, x = 0, y = 0): number {
    post(); clock += seconds * 1000; felt = 0; if (dirty) { dirty = false; felt |= BIT.keep; } if (anew) return felt | BIT.keep | BIT.anew;
    if (wrist.page) { if (!asleep) { asleep = true; audio.suspend(); if (wrist.tonight.on) wrist.board.paused(); } return felt | BIT.page; }
    if (asleep) { asleep = false; audio.resume(); if (wrist.tonight.on) wrist.board.resumed(); loop.resume(clock); }
    loop.advance(clock); if (held !== down && !bot) { down = held; if (held && wrist.tap(x, y)) taken = true; else if (held) game.press(); else if (taken) taken = false; else game.release(); }
    if (bot && game.over && (lies += seconds) > 2) { lies = 0; game.press(); game.release(); }
    const view = wrist.tonight.dress(game.view(loop.part)), events = game.drainEvents(); if (events.some(e => KEEPS.includes(e.type))) felt |= BIT.keep; if (events.some(e => e.type === 'fall')) felt |= BIT.fell; if (held || view.camX !== stood || events.length) rests = 0; else rests += seconds; stood = view.camX; felt |= rests > 20 ? BIT.slow | BIT.still : rests > 7 ? BIT.still : rests > 2.5 ? BIT.slow : 0; feel(events, view);
    if (listen()) { audio.unlock(); audio.events(events); audio.frame(view); }
    art.render(ctx, view, { w: W, h: H, safeTop: CLOCK, safeBottom: 0, ...wrist.tonight.look({ calm: !!kept.settings?.calm, lang, tr: (key, vars) => translate(lang, key, vars) }) }); wrist.draw(ctx, view); if (kept.settings?.vibration === false) felt &= ~(BIT.tick | BIT.firm | BIT.thump | BIT.touch); return felt;
  },
  /** The page that is open, or a button on it. */
  ask: (what: string): string => { if (what === 'tired') { bot = undefined; return ''; } if (what === 'language') return kept.settings?.language ?? ''; return wrist.ask(what); }, // tired: the test player has had enough, and falls over the next thing
  /** In the other engine: which language, and then one piece of work after the other. */
  helps(tongue: string): void { lang = tongueOf(tongue); void learn(lang); },
  work,
  away(): void { if (wrist.tonight.on) wrist.board.paused(); audio.suspend(); game.bank(); }, back(): void { if (!asleep) audio.resume(); if (wrist.tonight.on && !asleep) wrist.board.resumed(); loop.resume(clock); },
  robot: (): number => robot,
  save: (): string => JSON.stringify({ ...own.progress, tonight: kept }), metres: (): number => Math.floor(game.run.body.x),
};
