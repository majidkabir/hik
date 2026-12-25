// The page with the record: the picture is there at once, one button sends it. Fetched only when there is something to show off.
import type { Lang } from '../contract';
import { drawRecord, RECORD_SIZE } from '../art/record';
import { local } from '../art/lettering';
import { lineOf, RECORD, shareText, spoken } from '../content/record';
import type { Sent } from './share';
import type { Translate } from './stage';

const SCALE = 3; // 1080 x 1350
type SceneId = Parameters<typeof drawRecord>[2];

/** The picture as it is sent. `scene`: for tools/record-pictures.ts. */
export function recordPicture(n: number, lang: Lang, turn = 0, k = SCALE, scene?: SceneId, c = document.createElement('canvas')): HTMLCanvasElement {
  const ctx = c.getContext('2d')!; c.width = RECORD_SIZE.w * k; c.height = RECORD_SIZE.h * k; ctx.scale(k, k);
  const { caption, dare } = RECORD[lang]; drawRecord(ctx, { n, lang, turn, caption, dare, line: lineOf(lang, n, turn), title: lang === 'fa' ? 'هیک' : 'Hik', hik: local('HIK') }, scene); return c;
}

export interface RecordPage { n: number; lang: Lang; tr: Translate; send(c: HTMLCanvasElement, text: string): Promise<Sent>; tell(text: string): void; plane(size: number): HTMLElement }
export function openRecord(page: HTMLElement, { n, lang, tr, send, tell, plane }: RecordPage): void {
  const paper = document.createElement('button'), feet = document.createElement('div'), go = document.createElement('button'), said = document.createElement('p'), c = document.createElement('canvas'); let turn = 0, sending = false;
  paper.className = 'paper'; feet.className = 'feet'; go.className = 'big'; said.className = 'said'; paper.type = go.type = 'button'; go.append(tr('send'), plane(44)); c.setAttribute('aria-hidden', 'true');
  const show = (): void => { recordPicture(n, lang, turn, SCALE, undefined, c); paper.setAttribute('aria-label', spoken(lang, n, turn)); said.textContent = ''; };
  paper.addEventListener('click', () => { turn++; show(); tell(spoken(lang, n, turn)); }); // a tap on the picture: another one. Nobody has to know that
  go.addEventListener('click', () => {
    if (sending) return; sending = true;
    void send(c, shareText(lang, n)).catch((): Sent => 'closed').then(how => { sending = false; said.textContent = how === 'copied' ? tr('savedBoth') : how === 'saved' ? tr('savedOnly') : ''; if (said.textContent) tell(said.textContent); });
  });
  show(); paper.append(c); feet.append(go, said); page.append(paper, feet); go.focus({ preventScroll: true });
}

