// The page with the LOST poster: a name is written on it, and it is sent. Fetched only when somebody opens one.
import type { Lang } from '../contract';
import { choose, fill, LOST, numbersOf } from '../content/lost';
import type { TextKey } from '../content/strings';
import { learnPersian, needsPersian } from '../art/lettering';
import { drawSheet, frameOf, hang, hangPicture, nameBox, pictureOf, readable, redSize, type Sheet, SIZE, tiltOf, upsideDown, wallOf, writeName } from '../art/poster';
import { NAME, type Kept, type Lost } from './kept';
import { pickShot, type Shot } from './moments';
import type { Translate } from './stage';

const SCALE = 3, LINK = 'https://majidkabir.github.io/hik/'; // 1080 x 1350
const WORDS: Partial<Record<string, TextKey>> = { bin: 'wordBin', lamp: 'wordLamp', hammock: 'wordHammock', washing: 'wordWashing' };

/** Chooses the words once; after that this walk always says the same, until somebody asks for others or reads another language. `others`: what hangs there already is not said again. */
function wordsOf(kept: Kept, lang: Lang, others: readonly Kept[]): { shot: Shot; text: string[] } {
  const shot = pickShot(kept.shots, kept.told.seed, kept.turn)!, now = shot.view.house?.keyCm;
  const said = kept.said?.lang === lang ? kept.said : kept.said = { lang, text: choose(lang, kept.told, shot.id, new Set(others.flatMap(k => (k.said?.lang === lang ? k.said.text : []))), kept.turn) };
  const numbers = numbersOf(kept.told, now === undefined ? undefined : Math.round(now));
  return { shot, text: said.text.map(t => fill(lang, t, numbers)) };
}
/** With as much before it as there is room for. */
export function redLine(lang: Lang, text: string): string { const all = LOST[lang].if.split('|').map(before => before + text); return all.find(t => redSize(t) >= readable(t)) ?? all[all.length - 1]!; }
function sheetOf(kept: Kept, lang: Lang, tr: Translate, others: readonly Kept[]): { sheet: Sheet; shot: Shot } {
  const { shot, text } = wordsOf(kept, lang, others), { seed, place, night, tonight, by } = kept.told, L = LOST[lang];
  return { shot, sheet: { title: L.title, lines: text.slice(0, 3), found: redLine(lang, text[3]!), strip: L.strip, note: text[4], seed, place, night, tonight, undrawn: tonight === 'bed' ? tr(WORDS[by] ?? 'wordBin') : undefined } };
}
/** Everything but the name. `k`: pixels to a unit. The picture takes the longest, and comes afterwards if somebody is waiting: hangPicture(). */
function drawPaper(c: HTMLCanvasElement, sheet: Sheet, k: number): void { const ctx = c.getContext('2d')!; c.width = SIZE.w * k; c.height = SIZE.h * k; ctx.scale(k, k); drawSheet(ctx, sheet); }
/** A picture that cannot be drawn is left out. */
function drawPicture(c: HTMLCanvasElement, sheet: Sheet, shot: Shot, k: number, lang: Lang, tr: Translate): void {
  if (sheet.undrawn) return; const [w, h] = frameOf(sheet.tonight);
  try { hangPicture(c.getContext('2d')!, sheet, pictureOf(shot, w * k, h * k, lang, tr)); } catch { /* a save that somebody has changed */ }
}
function sign(ctx: CanvasRenderingContext2D, sheet: Sheet, name: string): ReturnType<typeof writeName> {
  ctx.save(); hang(ctx, sheet); const written = writeName(ctx, name, sheet); ctx.restore(); return written;
}

/** The whole poster, as it is sent: for tools/lost-posters.ts. */
export function poster(kept: Kept, lang: Lang, tr: Translate, name: string, others: readonly Kept[] = [], k = SCALE): HTMLCanvasElement {
  const { sheet, shot } = sheetOf(kept, lang, tr, others), c = document.createElement('canvas'); drawPaper(c, sheet, k); drawPicture(c, sheet, shot, k, lang, tr); sign(c.getContext('2d')!, sheet, name || tr('title')); return c;
}

export interface LostPage { lost: Lost; lang: Lang; tr: Translate; keep(): void; tell(text: string): void; send(c: HTMLCanvasElement, text: string): Promise<unknown> }

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = className; return e; };
/** An old phone has little room for pictures this big, so there are only ever these two: the paper, and the name on top of it. */
let sheets: [under: HTMLCanvasElement, name: HTMLCanvasElement] | undefined;

/** Fills the page. The buttons and an empty paper are there at once, then the words, then the picture. */
export function openPoster(page: HTMLElement, kept: Kept, { lost, lang, tr, keep, tell, send }: LostPage): void {
  const [under, hand] = sheets ??= [make('canvas'), make('canvas')], ctx = hand.getContext('2d')!, others = lost.walks.filter(w => w !== kept);
  const paper = make('div', 'paper'), hung = make('div', 'hung'), field = make('input'), caret = make('i', 'caret'), hint = make('span', 'hint'), feet = make('div', 'feet');
  under.setAttribute('role', 'img'); hand.setAttribute('aria-hidden', 'true'); hint.setAttribute('aria-hidden', 'true'); hint.textContent = tr('whoseName');
  Object.assign(field, { type: 'text', value: lost.name, maxLength: NAME, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', dir: 'auto' });
  for (const [key, value] of [['aria-label', tr('whoseName')], ['autocorrect', 'off'], ['autocapitalize', 'words']] as const) field.setAttribute(key, value);
  let { sheet, shot } = sheetOf(kept, lang, tr, others), sending = false, todo: (() => void)[] = [];
  const typing = (): boolean => document.activeElement === field, name = (): string => field.value.trim(), who = (): string => name() || tr('title');

  function write(): void { // what is typed is written on the poster by the same hand; the field itself is there for the keyboard, and cannot be seen
    hand.width = SIZE.w * SCALE; hand.height = SIZE.h * SCALE; ctx.scale(SCALE, SCALE);
    const text = typing() ? field.value : who(), { size, upTo } = sign(ctx, sheet, text), all = upTo(text.length), to = upTo(field.selectionEnd ?? text.length), { y } = nameBox(sheet.tonight);
    hung.classList.toggle('empty', !name() && !typing());
    caret.style.cssText = `left:${(SIZE.w / 2 + (needsPersian(text) ? all / 2 - to - 3 : to - all / 2 + 1)) / SIZE.w * 100}%;top:${(y - size * 0.82) / SIZE.h * 100}%;height:${size / SIZE.h * 100}%`;
  }
  const say = (): void => { under.setAttribute('aria-label', [`${sheet.title}: ${who()}.`, ...sheet.lines, sheet.found].join(' ')); };
  function draw(): void {
    const box = nameBox(sheet.tonight), part = (v: number, of: number): string => `${v / of * 100}%`;
    page.style.setProperty('--wall', wallOf(sheet)); hung.style.transform = `rotate(${tiltOf(sheet.seed, sheet.tonight) + (upsideDown(sheet.tonight) ? Math.PI : 0)}rad)`;
    field.style.cssText = `left:${part(box.x, SIZE.w)};width:${part(box.w, SIZE.w)};top:${part(box.y - box.h * 0.77, SIZE.h)};height:${part(box.h, SIZE.h)}`; hint.style.top = part(box.y - 22, SIZE.h); // the question stands beside the name, under the frame of the picture and not across it
    say();
    for (const c of [under, hand]) { c.width = SIZE.w * SCALE; c.height = SIZE.h * SCALE; } // nothing of the last one
    todo = [() => { drawPaper(under, sheet, SCALE); write(); }, () => { drawPicture(under, sheet, shot, SCALE, lang, tr); }];
    const next = (): void => { if (paper.isConnected && todo.length) { todo.shift()!(); after(next); } }; after(next); // somebody may have gone back already
  }

  field.addEventListener('input', () => { lost.name = name(); if (needsPersian(field.value)) void learnPersian().then(write); write(); });
  field.addEventListener('focus', () => { // the last name is offered, and the first letter of another one takes its place. The keyboard lies over the lower half; nobody has to write upside down
    page.classList.add('typing'); setTimeout(() => { if (typing()) { field.setSelectionRange(0, field.value.length); write(); } }); if (upsideDown(sheet.tonight)) paper.style.rotate = '180deg';
    const over = matchMedia('(pointer: coarse)').matches ? field.getBoundingClientRect().bottom - innerHeight * 0.5 : 0; paper.style.translate = over > 0 ? `0 ${-over}px` : '';
  });
  field.addEventListener('blur', () => { say(); page.classList.remove('typing'); paper.style.translate = paper.style.rotate = ''; keep(); write(); });
  for (const type of ['select', 'keyup', 'pointerup']) field.addEventListener(type, () => { if (typing()) write(); });
  field.addEventListener('keydown', e => { if (e.key === 'Enter') field.blur(); });

  const sendIt = (): void => {
    if (sending) return; field.blur(); sending = true; for (const step of todo.splice(0)) step();
    const whole = make('canvas'), c = whole.getContext('2d')!; whole.width = under.width; whole.height = under.height; c.drawImage(under, 0, 0); c.drawImage(hand, 0, 0);
    void send(whole, `${LOST[lang].share.replace('{name}', who())} ${LINK}`).catch(() => {}).finally(() => { sending = false; });
  };
  const again = (): void => { kept.turn++; kept.said = undefined; ({ sheet, shot } = sheetOf(kept, lang, tr, others)); draw(); keep(); tell([...sheet.lines, sheet.found].join(' ')); };
  for (const [key, className, onTap] of [['otherWords', '', again], ['send', 'big', sendIt]] as const) { const b = make('button', className); b.type = 'button'; b.textContent = tr(key); b.addEventListener('click', onTap); feet.append(b); }
  hung.append(field, caret, hint); paper.append(under, hand, hung); page.append(paper, feet);
  if (needsPersian(lost.name)) void learnPersian().then(write); draw(); keep();
}
/** Once what is there now can be seen. */
const after = (then: () => void): void => { requestAnimationFrame(() => { setTimeout(then); }); };

/** The last few hang on the fridge: the same posters, small. One after the other, so that the page is there at once. */
export function hangOnFridge(list: HTMLElement, { lost, lang, tr }: Pick<LostPage, 'lost' | 'lang' | 'tr'>, open: (kept: Kept) => void): void {
  const k = Math.min(2, devicePixelRatio || 1) * 150 / SIZE.w, all = lost.walks.map(kept => {
    const li = make('li'), b = make('button'), c = make('canvas'), { sheet, shot } = sheetOf(kept, lang, tr, lost.walks.filter(w => w !== kept)); c.width = SIZE.w * k; c.height = SIZE.h * k;
    b.type = 'button'; b.setAttribute('aria-label', [`${sheet.title}:`, ...sheet.lines].join(' ')); b.addEventListener('click', () => open(kept)); c.setAttribute('aria-hidden', 'true'); b.append(c); li.append(b); list.append(li);
    return (): void => { drawPaper(c, sheet, k); drawPicture(c, sheet, shot, k, lang, tr); sign(c.getContext('2d')!, sheet, lost.name || tr('title')); };
  });
  const next = (): void => { const draw = list.isConnected ? all.shift() : undefined; if (draw) { draw(); after(next); } }; after(next);
}
