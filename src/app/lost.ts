// The page with the LOST poster: a name is written on it, and it is sent. Fetched only when somebody opens one.
import type { Lang } from '../contract';
import { choose, fill, LOST, numbersOf } from '../content/lost';
import type { TextKey } from '../content/strings';
import { learnPersian, needsPersian } from '../art/lettering';
import { drawSheet, frameOf, hang, nameBox, pictureOf, readable, redSize, type Sheet, SIZE, tiltOf, upsideDown, wallOf, writeName } from '../art/poster';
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
/** Everything but the name. `k`: pixels to a unit. A picture that cannot be drawn is left out. */
function paint(c: HTMLCanvasElement, sheet: Sheet, shot: Shot | undefined, k: number, lang: Lang, tr: Translate): void {
  const ctx = c.getContext('2d')!, [w, h] = frameOf(sheet.tonight); c.width = SIZE.w * k; c.height = SIZE.h * k; ctx.scale(k, k);
  if (shot && !sheet.undrawn) try { sheet = { ...sheet, picture: pictureOf(shot, w * k, h * k, lang, tr) }; } catch { /* a save that somebody has changed */ }
  drawSheet(ctx, sheet);
}
function sign(ctx: CanvasRenderingContext2D, sheet: Sheet, name: string): ReturnType<typeof writeName> {
  ctx.save(); hang(ctx, sheet); const written = writeName(ctx, name, sheet); ctx.restore(); return written;
}

/** The whole poster, as it is sent. Also for tools/lost-posters.ts. */
export function poster(kept: Kept, lang: Lang, tr: Translate, name: string, others: readonly Kept[] = [], k = SCALE): HTMLCanvasElement {
  const { sheet, shot } = sheetOf(kept, lang, tr, others), c = document.createElement('canvas'); paint(c, sheet, shot, k, lang, tr); sign(c.getContext('2d')!, sheet, name || tr('title')); return c;
}

export interface LostPage { lost: Lost; lang: Lang; tr: Translate; keep(): void; tell(text: string): void; send(c: HTMLCanvasElement, text: string): Promise<void> }

/** Fills the page. The words are there at once, the picture a moment later. */
export function openPoster(page: HTMLElement, kept: Kept, { lost, lang, tr, keep, tell, send }: LostPage): void {
  const base = document.createElement('canvas'), shown = document.createElement('canvas'), field = document.createElement('input'), caret = document.createElement('i'), hint = document.createElement('span'), paper = document.createElement('div'), hung = document.createElement('div'), others = lost.walks.filter(w => w !== kept);
  let sheet!: Sheet, sending = false; const ctx = shown.getContext('2d')!; shown.width = SIZE.w * SCALE; shown.height = SIZE.h * SCALE;
  hung.className = 'hung'; paper.className = 'paper'; hint.className = 'hint'; caret.className = 'caret'; hint.textContent = tr('whoseName'); shown.setAttribute('role', 'img');
  Object.assign(field, { type: 'text', value: lost.name, maxLength: NAME, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', dir: 'auto' }); field.setAttribute('aria-label', tr('whoseName')); field.setAttribute('autocorrect', 'off'); field.setAttribute('autocapitalize', 'words');
  const button = (key: TextKey, className: string, onTap: () => void): HTMLButtonElement => { const b = document.createElement('button'); b.type = 'button'; b.className = className; b.textContent = tr(key); b.addEventListener('click', onTap); return b; };
  const typing = (): boolean => document.activeElement === field, name = (): string => field.value.trim();

  function write(): void { // what is typed is written on the poster by the same hand; the field itself is there for the keyboard, and cannot be seen
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    const text = typing() ? field.value : name() || tr('title'), { size, upTo } = sign(ctx, sheet, text), all = upTo(text.length), to = upTo(field.selectionEnd ?? text.length), y = nameBox(sheet.tonight).y;
    hung.classList.toggle('empty', !name() && !typing());
    caret.style.cssText = `left:${(SIZE.w / 2 + (needsPersian(text) ? all / 2 - to - 3 : to - all / 2 + 1)) / SIZE.w * 100}%;top:${(y - size * 0.82) / SIZE.h * 100}%;height:${size / SIZE.h * 100}%`;
  }
  function draw(picture: boolean): void {
    const made = sheetOf(kept, lang, tr, others); sheet = made.sheet; paint(base, sheet, picture ? made.shot : undefined, SCALE, lang, tr);
    const box = nameBox(sheet.tonight), part = (v: number, of: number): string => `${v / of * 100}%`;
    page.style.setProperty('--wall', wallOf(sheet)); hung.style.transform = `rotate(${tiltOf(sheet.seed, sheet.tonight) + (upsideDown(sheet.tonight) ? Math.PI : 0)}rad)`;
    field.style.cssText = `left:${part(box.x, SIZE.w)};width:${part(box.w, SIZE.w)};top:${part(box.y - box.h * 0.74, SIZE.h)};height:${part(box.h, SIZE.h)}`; hint.style.top = part(box.y - box.h * 0.72, SIZE.h);
    shown.setAttribute('aria-label', [sheet.title, name() || tr('title'), ...sheet.lines, sheet.found].join('. ')); write();
  }
  const start = (): void => { draw(false); requestAnimationFrame(() => { setTimeout(() => { if (page.isConnected) draw(true); }); }); };

  field.addEventListener('input', () => { lost.name = name(); if (needsPersian(field.value)) void learnPersian().then(write); write(); });
  field.addEventListener('focus', () => { page.classList.add('typing'); write(); const over = matchMedia('(pointer: coarse)').matches ? field.getBoundingClientRect().bottom - innerHeight * 0.52 : 0; paper.style.translate = over > 0 ? `0 ${-over}px` : ''; }); // the keyboard lies over the lower half
  field.addEventListener('blur', () => { page.classList.remove('typing'); paper.style.translate = ''; keep(); write(); });
  for (const type of ['select', 'keyup', 'pointerup']) field.addEventListener(type, () => { if (typing()) write(); });
  field.addEventListener('keydown', e => { if (e.key === 'Enter') field.blur(); });

  const sendIt = (): void => {
    if (sending) return; field.blur(); sending = true; const who = name() || tr('title');
    void send(shown, `${LOST[lang].share.replace('{name}', who)} ${LINK}`).finally(() => { sending = false; });
  };
  const again = (): void => { kept.turn++; kept.said = undefined; draw(true); keep(); tell([...sheet.lines, sheet.found].join(' ')); };
  hung.append(field, caret, hint); paper.append(shown, hung); const feet = document.createElement('div'); feet.className = 'feet'; feet.append(button('otherWords', '', again), button('send', 'big', sendIt)); page.append(paper, feet);
  if (needsPersian(lost.name)) void learnPersian().then(write); start(); keep();
}

/** The last few hang on the fridge: the same posters, small. One after the other, so that the page is there at once. */
export function hangOnFridge(list: HTMLElement, { lost, lang, tr }: Pick<LostPage, 'lost' | 'lang' | 'tr'>, open: (kept: Kept) => void): void {
  const k = Math.min(2, devicePixelRatio || 1) * 150 / SIZE.w, all = lost.walks.map(kept => {
    const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), made = sheetOf(kept, lang, tr, lost.walks.filter(w => w !== kept)), draw = (picture: boolean): void => { paint(c, made.sheet, picture ? made.shot : undefined, k, lang, tr); sign(c.getContext('2d')!, made.sheet, lost.name || tr('title')); };
    b.type = 'button'; b.setAttribute('aria-label', [LOST[lang].title, ...made.sheet.lines].join('. ')); b.addEventListener('click', () => open(kept)); c.setAttribute('aria-hidden', 'true'); b.append(c); li.append(b); list.append(li); draw(false); return draw;
  });
  const next = (): void => { const draw = all.shift(); if (draw && list.isConnected) { draw(true); setTimeout(next, 30); } }; setTimeout(next, 60);
}
