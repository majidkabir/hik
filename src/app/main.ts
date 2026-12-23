import '../art/ui.css';
import './style.css';
import type { GameEvent, Lang } from '../contract';
import { createAudio } from '../audio/index';
import { translate } from '../content/strings';
import { createGame } from '../core/game';
import { createFeel } from './feel';
import { browserHaptics } from './haptics';
import { listen } from './input';
import { createLoop } from './loop';
import { keep, load } from './saves';
import { createScreens } from './screens';
import { createStage } from './stage';
import { testOptions } from './testing';

/** Only inside the app, so that the web page never loads the plugins. */
const inApp = (globalThis as { Capacitor?: { isNativePlatform?(): boolean } }).Capacitor?.isNativePlatform?.() === true;
const phone = inApp ? await import('./phone') : undefined;
await phone?.restoreSave();

const test = testOptions(new URLSearchParams(location.search));
const save = load(), { settings } = save, still = matchMedia('(prefers-reduced-motion: reduce)');
const lang = (): Lang => settings.language ?? (navigator.languages.some(l => l.startsWith('da')) ? 'da' : 'en');
const calm = (): boolean => settings.calm ?? still.matches;
const tr = (key: string, vars?: Record<string, string | number>): string => translate(lang(), key, vars);

const frame = document.getElementById('frame')!, stage = createStage(frame, test), audio = createAudio();
const seed = test.seed ?? Math.floor(Math.random() * 2 ** 31);
const game = createGame({ seed, firstRun: !save.progress.firstDone && !test.skipFirst, save: save.progress, dist: test.dist, trick: test.trick });
const motor = phone?.haptics ?? browserHaptics;
const feel = createFeel({ tick: () => { if (settings.vibration) motor.tick(); }, thump: () => { if (settings.vibration) motor.thump(); } });

let play = (): void => {};
const loop = createLoop(() => { play(); game.step(); });
if (test.bot) void import('../core/bot').then(({ createBot, PERFECT }) => { play = createBot(game, { ...PERFECT, brave: true }, seed).play; });

const screens = createScreens(frame, save, { pause: stop, carryOn: () => carryOn(performance.now()), changed: applySettings, sticker: stage.sticker, calm, lang });

/** Sound, vibration and saving happen at the touch itself, not at the next frame. */
function react(): void {
  const events = game.drainEvents(), view = game.view(loop.part);
  audio.events(events); audio.frame(view); feel(events, view);
  if (events.some(worthKeeping)) remember();
  if (events.some(e => e.type === 'restart')) stage.between();
  if (events.some(e => e.type === 'fall')) screens.tell(view.texts.filter(t => t.style === 'excuse' || t.style === 'score').map(t => tr(t.key, t.vars)).join(' '));
}
const worthKeeping = (e: GameEvent): boolean => e.type === 'fall' || (e.type === 'gag' && e.phase === 'turn');
function remember(): void { keep(save); void phone?.copySave(); }

const thumb = listen(stage.surface, {
  down(at) { audio.unlock(); loop.advance(at); game.press(); react(); },
  up(at) { audio.unlock(); if (!screens.open) loop.advance(at); game.release(); react(); },
});
frame.addEventListener('pointerdown', e => { // carrying on after a pause is already a hold
  if (!(e.target instanceof Element) || !e.target.closest('.carry-on')) return;
  e.preventDefault(); carryOn(e.timeStamp); thumb.take(e.pointerId, e.timeStamp);
});

function stop(): void {
  if (screens.open) return;
  screens.show('pause'); audio.suspend();
}
function carryOn(now: number): void {
  screens.show(undefined); audio.resume(); loop.resume(now);
}
/** Somebody rang, or looked at another app. If he has already fallen there is nothing to pause. */
function away(): void { if (game.over) audio.suspend(); else stop(); }
function here(): void { if (!screens.open) { audio.resume(); loop.start(performance.now()); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) away(); else here(); });
phone?.listen({
  away,
  back() {
    if (!screens.open) stop(); else if (screens.deep) screens.back(); else return false;
    return true;
  },
});

function applySettings(): void {
  audio.setOn(settings.sound); document.documentElement.lang = lang();
  stage.surface.setAttribute('aria-label', tr('a11yPlay'));
  remember();
}

function draw(now: number): void {
  requestAnimationFrame(draw);
  if (!stage.due(now)) return;
  if (screens.open) loop.start(now); else loop.advance(now);
  react();
  screens.top(game.over);
  if (!screens.open) stage.draw(game.view(loop.part), { calm: calm(), lang: lang(), tr });
}
stage.surface.setAttribute('role', 'button'); stage.surface.tabIndex = 0;
applySettings();
loop.start(performance.now());
requestAnimationFrame(draw);
