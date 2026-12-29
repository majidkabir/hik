import './steady';
import '../art/ui.css';
import '../art/street.css';
import './style.css';
import type { GameView, Lang } from '../contract';
import { createAudio } from '../audio/index';
import { learn } from '../art/lettering';
import { translate } from '../content/strings';
import { createGame } from '../core/game';
import { createAloud } from './aloud';
import { createFeel } from './feel';
import { browserHaptics } from './haptics';
import { watchSound } from './hears';
import { createFingers, listen } from './input';
import { directionOf, wantedBy } from './language';
import { hangUp, LEAST, type Kept } from './kept';
import { createLoop } from './loop';
import { createAlbum } from './moments';
import { createBeat, readBeat } from './beat';
import { keep, load } from './saves';
import { createScreens } from './screens';
import { createSession } from './session';
import { pngOf, sendFromBrowser } from './share';
import { createStage } from './stage';
import { createBoard, type Board } from './board';
import { streetText } from '../content/sleepers';
import { createTonight } from './tonight';
import { mayAsk, ROUND } from './stars';
import { testOptions } from './testing';

/** Only inside the app, so that the web page never loads the plugins. */
const inApp = (globalThis as { Capacitor?: { isNativePlatform?(): boolean } }).Capacitor?.isNativePlatform?.() === true;
const phone = inApp ? await import('./phone') : undefined;
await phone?.restoreSave(() => { // the copy came when he was already walking: from now on it is this one
  const old = load();
  Object.assign(save.progress, old.progress); Object.assign(settings, old.settings); if (old.lost) save.lost = old.lost; save.beat ??= old.beat; applySettings();
});

const test = testOptions(new URLSearchParams(location.search));
const save = load();
test.prepare?.(save.progress);
const { settings } = save, still = matchMedia('(prefers-reduced-motion: reduce)');
const lang = (): Lang => settings.language ?? wantedBy(navigator.languages);
await learn(lang()); // Persian letters are a file of their own
const calm = (): boolean => settings.calm ?? still.matches;
const tr = (key: string, vars?: Record<string, string | number>): string => translate(lang(), key, vars);
const now = (): number => performance.now();

const hearing = watchSound(globalThis, () => screens.again()); // before the sound asks for anything
const frame = document.getElementById('frame')!, stage = createStage(frame, test), audio = createAudio();
const seed = test.seed ?? Math.floor(Math.random() * 2 ** 31);
const own = createGame({ seed, firstRun: !save.progress.firstDone && !test.skipFirst, save: save.progress, dist: test.dist, trick: test.trick, tonight: test.tonight, rare: test.rare, letters: key => [...tr(key)].length });
const motor = phone?.haptics ?? browserHaptics;

// Tonight's street (docs/BOARD.md): the same phone, the same thumb, another street. `game` is whichever of the two is being walked. ?board=47&mood=away: a pretended one, for the pictures
const letters = (key: string): number => [...tr(key)].length, pretended = new URLSearchParams(location.search).get('board');
const board: Board = pretended === null ? createBoard({ letters }) : await import('./board-pretend').then(m => m.createPretendBoard({ letters }, { people: +pretended || 0, seed: Number(new URLSearchParams(location.search).get('crowd') ?? 5), mood: (new URLSearchParams(location.search).get('mood') ?? 'well') as 'well', slow: 0.2 }));
const tonight = createTonight({ own, board, save, frame, stage, audio, lang, calm, screens: () => screens, keep: remember, firm: () => { if (settings.vibration) motor.firm(); }, begin: () => { audio.unlock(); screens.show(undefined); stage.between(); audio.resume(); loop.start(now()); } });
const game = tonight.game;

let play = (): void => {};
const loop = createLoop(() => { play(); game.step(); });
if (test.bot) void import('../core/bot').then(({ createBot, PERFECT }) => { play = createBot(game, { ...PERFECT, brave: true }, seed).play; });
if (test.far) void import('./farhand').then(({ createFarhand }) => { play = createFarhand(game, test.far!).play; });
if (test.nearly) void import('./stagehand').then(({ createStagehand }) => { play = createStagehand(game, test.nearly!).play; });
{ const far = new URLSearchParams(location.search).get('fari'); if (far) void import('./farhand-i').then(({ createFarhand }) => { play = createFarhand(game, far).play; }); } // and of band I
{ const far = new URLSearchParams(location.search).get('farf'); if (far) void import('./farhand-f').then(({ createFarhand }) => { play = createFarhand(game, far).play; }); } // and of band F, from 2500 m: ?dist=2600&farf=walkway
{ const far = new URLSearchParams(location.search).get('farc'); if (far) void import('./farhand-c').then(({ createFarhand }) => { play = createFarhand(game, far).play; }); } // for the pictures of band B from 1310 m: ?dist=1400&farc=squeak (tools/far-shots-c.py)

const screens = createScreens(frame, save, { pause: () => { session.stop(now()); if (tonight.on) board.paused(); }, street: tonight.street, plate: tonight.plate, get plateName() { return save.progress.excuses.length ? streetText(lang(), 'street') : ''; }, carryOn: () => { session.carryOn(now()); askForStars(); }, changed: applySettings, learn, sticker: stage.sticker, calm, lang, silent: hearing.silent, poster: fillPoster, posters, record: fillRecord, crew: at => stage.crew(at, lang()), plane: stage.plane });
const session = createSession({
  goesOn: () => { if (tonight.on) board.resumed(); }, game, audio, loop, screens, keep: remember, between: stage.between, door: stage.door,
  feel: createFeel({ tick: () => { if (settings.vibration) motor.tick(); }, firm: () => { if (settings.vibration) motor.firm(); }, thump: () => { if (settings.vibration) motor.thump(); }, touch: () => { if (settings.vibration) motor.touch(); } }),
  words: createAloud(tr),
});

// The LOST poster (docs/V11.md B). The album looks at every picture of a walk; when he falls, the walk is kept, and a small poster hangs in the street.
const album = createAlbum();
save.lost ??= { name: '', walks: [] };
let hung: Kept | undefined, chosen: Kept | undefined; // of this walk; on the page
const posterPage = () => ({ lost: save.lost!, lang: lang(), tr, keep: remember, tell: screens.tell, send: (c: HTMLCanvasElement, text: string) => (phone?.send ?? sendFromBrowser)(pngOf(c), text) });
function fillPoster(page: HTMLElement): void { const kept = chosen; if (kept) void import('./lost').then(m => { if (page.dataset.screen === 'lost') m.openPoster(page, kept, posterPage()); }); }
function posters(open: () => void): HTMLElement[] {
  if (!save.lost?.walks.length) return [];
  const list = document.createElement('ul'); list.className = 'posters';
  void import('./lost').then(m => m.hangOnFridge(list, posterPage(), kept => { chosen = kept; open(); }));
  return [list];
}
function withPoster(view: GameView): GameView {
  if (tonight.on) return view; // posters are for his own street
  album.look(view);
  if (!view.hik.fall) hung = undefined;
  else if (!hung && view.told && view.told.far >= LEAST && game.run.touched) { const shots = album.shots(); if (shots.length) { hung = hangUp(save.lost!, view.told, shots); remember(); void import('./lost'); } }
  return hung && save.progress.best <= game.run.bestWas ? { ...view, poster: { title: tr('lost'), name: save.lost!.name } } : view;
}

// The record (docs/V12.md B). The button sends the best ever, after every walk that somebody has walked, and from the fridge.
function fillRecord(page: HTMLElement): void {
  const n = save.progress.best, name = `hik-${n}`;
  void import('./record').then(m => { if (page.dataset.screen === 'record') m.openRecord(page, { n, lang: lang(), tr, tell: screens.tell, plane: stage.plane, send: (c, text) => (phone?.send(pngOf(c), text, 'hik') ?? sendFromBrowser(pngOf(c), text, name)) }); });
}
function boast(view: GameView): void {
  const { fallen, touched, bestWas } = game.run, n = save.progress.best, fresh = n > bestWas;
  if (!fallen || !touched || !n || tonight.on) { screens.boast(undefined); return; }
  if (fallen.t > 0.6) void import('./record'); // so that it is there when somebody taps
  screens.boast(stage.boast(view, n, fresh));
}
// What somebody else got: the number in the link. It is kept until it has been passed, and then it is gone.
const params = new URLSearchParams(location.search), sent = readBeat(params.get('beat'));
if (sent) { save.beat = sent; if (!test.leavesNoTrace) { params.delete('beat'); history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`); } }
const beat = createBeat(save, () => { audio.events([{ type: 'record' }]); if (settings.vibration) motor.firm(); remember(); });

function askForStars(): void {
  if (!phone || !mayAsk(save, !!game.run.fallen)) return;
  save.asked = ROUND; remember(); phone.askForStars();
}
/** A test walk leaves no trace in the real save. */
function remember(): void {
  if (test.leavesNoTrace) return;
  const text = keep(save); // on its own line: `phone?.copySave(keep(save))` would not even save where there is no phone
  void phone?.copySave(text);
}
function applySettings(): void {
  audio.setOn(settings.sound); audio.setMusic?.(settings.music); void learn(lang());
  document.documentElement.lang = lang(); document.documentElement.dir = directionOf(lang());
  stage.surface.setAttribute('aria-label', tr('a11yPlay'));
  remember();
}

const fingers = createFingers(session);
listen(stage.surface, fingers);
let carriedOn = NaN; // the touch that did it. It is not also a click on what lies under the page, or the pause button would stop him again at once
frame.addEventListener('pointerdown', e => { // in a pause a touch anywhere but on the two buttons carries on, and is already a hold
  carriedOn = NaN;
  if (!screens.pausing || !(e.target instanceof Element) || e.target.closest('footer')) return;
  carriedOn = e.pointerId;
  e.preventDefault(); session.carryOn(e.timeStamp, true); fingers.forget(); fingers.down(e.pointerId, e.timeStamp);
});
frame.addEventListener('click', e => { if ((e as PointerEvent).pointerId === carriedOn) e.stopPropagation(); }, true);
window.addEventListener('keydown', e => { if (e.key === 'Escape') { if (screens.at === 'street' && tonight.page?.back()) return; if (screens.open) screens.back(); else session.stop(now()); } });
const away = (): void => { fingers.forget(); if (tonight.on) board.paused(); session.away(now(), Date.now()); };
window.addEventListener('blur', away);
document.addEventListener('visibilitychange', () => { if (document.hidden) away(); else session.here(now(), Date.now()); });
window.addEventListener('focus', () => session.here(now(), Date.now()));
phone?.listen({ away, here: () => session.here(now(), Date.now()), back: () => (screens.at === 'street' && tonight.page?.back()) || session.back(now()) });

function draw(at: number): void {
  requestAnimationFrame(draw);
  if (!stage.due(at, session.resting)) return;
  session.tick(at);
  if (screens.at === 'street') { tonight.paint(at); tonight.tend(undefined); screens.boast(undefined); screens.spot(undefined, () => {}); return; }
  const seen = session.view(at), view = seen && tonight.dress(tonight.on ? seen : beat.look(withPoster(seen), game.run.touched));
  tonight.tend(view);
  if (view) stage.draw(view, tonight.look({ calm: calm(), lang: lang(), tr }), tonight.over);
  if (view) boast(view); else screens.boast(undefined);
  screens.spot(view && stage.poster(view), () => { chosen = hung; screens.show('lost'); });
}
stage.surface.setAttribute('role', 'button'); stage.surface.tabIndex = 0;
applySettings();
if (!test.leavesNoTrace && pretended === null) tonight.again();
loop.start(now());
requestAnimationFrame(draw);
if (params.has('street') && !test.leavesNoTrace && board.there && !save.street?.off) screens.show(save.street?.opened ? 'street' : 'plate'); // the web page's "Get past them" leads to tonight's street, by way of the question whether he wants to be on the list
