import '../art/ui.css';
import './style.css';
import type { GameEvent, Lang } from '../contract';
import { createAudio } from '../audio/index';
import { translate } from '../content/strings';
import { createGame, type GameOptions } from '../core/game';
import { createFeel } from './feel';
import { haptics } from './haptics';
import { listen } from './input';
import { createLoop } from './loop';
import { keep, load } from './saves';
import { createScreens } from './screens';
import { createStage } from './stage';
import { testOptions } from './testing';

const test = testOptions(new URLSearchParams(location.search));
const save = load(), still = matchMedia('(prefers-reduced-motion: reduce)');
const lang = (): Lang => save.settings.language ?? (navigator.languages.some(l => l.startsWith('da')) ? 'da' : 'en');
const calm = (): boolean => save.settings.calm ?? still.matches;
const tr = (key: string, vars?: Record<string, string | number>): string => translate(lang(), key, vars);

const frame = document.getElementById('frame')!, stage = createStage(frame, test.boxes), audio = createAudio();
const options: GameOptions = { seed: test.seed ?? Math.floor(Math.random() * 2 ** 31), firstRun: !save.progress.firstDone && !test.skipFirst, save: save.progress, dist: test.dist, trick: test.trick };
const game = createGame(options);
const feel = createFeel({ tick: () => save.settings.vibration && haptics.tick(), thump: () => save.settings.vibration && haptics.thump() });

let play = (): void => {};
const loop = createLoop(() => { play(); game.step(); });
if (test.bot) void import('../core/bot').then(({ createBot, PERFECT }) => { play = createBot(game, { ...PERFECT, brave: true }, options.seed).play; });

const screens = createScreens(frame, save, {
  pause: stop, carryOn: () => carryOn(performance.now()),
  changed: applySettings, sticker: stage.sticker, calm, lang,
});

/** Sound, vibration and saving happen at the touch itself, not at the next frame. */
function react(): void {
  const events = game.drainEvents(), view = game.view(loop.part);
  audio.events(events); audio.frame(view); feel(events, view);
  if (events.some(worthKeeping)) keep(save);
  if (events.some(e => e.type === 'fall')) screens.tell(view.texts.filter(t => t.style === 'excuse' || t.style === 'score').map(t => tr(t.key, t.vars)).join(' '));
}
const worthKeeping = (e: GameEvent): boolean => e.type === 'fall' || (e.type === 'gag' && e.phase === 'turn');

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
function applySettings(): void {
  audio.setOn(save.settings.sound); document.documentElement.lang = lang();
  stage.surface.setAttribute('aria-label', tr('a11yPlay'));
  keep(save);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (game.over) audio.suspend(); else stop(); } else if (!screens.open) { audio.resume(); loop.start(performance.now()); } });

function draw(now: number): void {
  if (screens.open) loop.start(now); else loop.advance(now);
  react();
  screens.top(game.over);
  if (!screens.open) stage.draw(game.view(loop.part), { calm: calm(), lang: lang(), tr });
  requestAnimationFrame(draw);
}
stage.surface.setAttribute('role', 'button'); stage.surface.tabIndex = 0;
applySettings();
loop.start(performance.now());
requestAnimationFrame(draw);
