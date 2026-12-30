// Tonight's street in the app (docs/BOARD.md): the sign that leads there, which of the two streets is being walked, the others along the way, and where he lies afterwards. The board itself is board.ts; how it is painted, src/art/street.ts, signs.ts and passing.ts; its pages, street.ts.
// Nobody who has not opened the gate is ever asked for anything, and nothing leaves the phone before that.
import type { GameAudio, GameEvent, GameView, Lang, PavementText } from '../contract';
import type { Game } from '../core/game';
import { type SharedGame, weekOf, firstNightOf } from '../core/shared';
import { cornerSlip, gateSign, rain, restSticker } from '../art/signs';
import { directionOf } from './language';
import { halves, nameText, streetText, type StreetKey } from '../content/sleepers';
import { rankOn, type Board, type Ended, type Outcome } from './board';
import { createOthers, type Others } from './others';
import type { Save } from './saves';
import type { Screens } from './screens';
import type { Look, Page, Stage } from './stage';
import { openPlate, openStreet, type StreetPage } from './street';

export interface TonightParts {
  own: Game; board: Board; save: Save; frame: HTMLElement; stage: Stage; screens(): Screens; audio: GameAudio; lang(): Lang; calm(): boolean;
  keep(): void; firm(): void;
  /** On with the walk: no page is open any more, and the clock begins now. */
  begin(): void;
  /** Only these letters are on the sign the moment it appears. */
  now?(): number;
}
export interface Tonight {
  /** Whichever street is being walked, for the session. */
  readonly game: Game; readonly on: boolean; readonly page: StreetPage | undefined;
  walk(): void;
  again(): void;
  dress(view: GameView): GameView; look(look: Look): Look; over(ctx: CanvasRenderingContext2D, page: Page): void;
  /** Every picture: the sign and the card, for a finger. Nothing while a page is open. */
  tend(view: GameView | undefined): void;
  street(page: HTMLElement): void; plate(page: HTMLElement, head: HTMLElement): void;
  paint(now: number): void;
}
const cutOff = typeof document !== 'undefined' && !!document.querySelector('meta[name="hik-street"][content="off"]'); // a page that may not talk to the street (the copy inside Claude) does not show the way there
const SIGN = { comes: 0.9, meant: 0.6 }, CARD = 1.15; // seconds after a fall: the sign, and when a finger can mean it; the card
interface After { t: number; metres: number; by: string; said?: { first: string; second: string; big?: string; under?: string; bed?: 0 | 1 | 2 | 3 }; at?: number }

export function createTonight(o: TonightParts): Tonight {
  const { own, board, save, frame, stage, audio } = o, street = save.street ??= { nights: [] }, say = (key: StreetKey, vars?: Record<string, string | number>): string => streetText(o.lang(), key, vars), clock = o.now ?? Date.now;
  let shared: SharedGame | undefined, on = false, showing: { view(): GameView; events(): GameEvent[] } | undefined, others: Others | undefined, walk: unknown, late = 0, after: After | undefined, news: { text: string; from: number } | undefined, view: GameView | undefined, page: StreetPage | undefined, saidAt = 0, saidKey = '', best: number | undefined, crossed: { line?: number; first?: number } = {}, asked = 0;
  const el = (tag: 'button' | 'div' | 'p' | 'b' | 'span', className = ''): HTMLElement => { const e = document.createElement(tag); e.className = className; return e; };
  const sign = el('button', 'gate-sign') as HTMLButtonElement, card = el('div', 'fell'); sign.type = 'button'; sign.hidden = card.hidden = true; frame.append(sign, card);
  sign.addEventListener('click', () => { if (on) { home(); return; } o.screens().show(street.opened ? 'street' : 'plate'); });

  const now = (): Game => (on && shared ? shared : own);
  const game: Game = {
    press: () => now().press(), release: () => now().release(), step: () => now().step(), leave: () => now().leave(), restart: () => now().restart(), newSitting: () => own.newSitting(), bank: () => now().bank(), drainLines: () => now().drainLines(),
    view: part => showing?.view() ?? now().view(part), drainEvents: () => showing?.events() ?? now().drainEvents(),
    get homeward() { return now().homeward; }, get over() { return now().over; }, get progress() { return now().progress; }, get run() { return now().run; },
  };
  function start(): void {
    street.opened = street.here = true; o.keep(); on = true; after = undefined; news = undefined; walk = undefined; shared = board.play(ended); audio.events([{ type: 'restart' }]); o.begin();
  }
  /** The app has been opened again: he is on the street where he was last. But his own street is for one night: "Tonight's street: on" means that his walks count, and a tap on the sign long ago must not keep him off the list. Without a sound, for nobody has touched anything yet. */
  function again(): void { if ((street.here || street.left !== board.night) && street.opened && !street.off && !cutOff && board.there) { on = true; shared = board.play(ended); } }
  function home(): void { on = false; street.here = false; street.left = board.night; o.keep(); if (own.run.fallen) own.restart(); after = undefined; o.begin(); }

  function ended(e: Outcome): void {
    if (e.state !== 'alone') { const { night } = e, had = street.nights.find(n => n[0] === night); if (had) had[1] = Math.max(had[1], e.metres); else street.nights = [...street.nights, [night, e.metres] as [number, number]].slice(-7); }
    const said = tell(e); if (e.state === 'shown') street.lain = true; o.keep();
    const end = shared?.walk.ending; if (end && Math.abs(end.metres - e.metres) < 0.02) { after ??= { t: 0, metres: end.metres, by: end.by }; after.said = said; } else news = { text: said.under ?? said.first, from: -1 }; // he is walking again already
  }
  /** Where he lies now, and who is the next one. */
  function tell(e: Outcome): NonNullable<After['said']> {
    const list = board.last('tonight'), mine = board.best;
    if (e.state === 'alone') {
      if (e.why === 'offline') return { first: say('onlyYours'), second: '' }; if (e.why === 'refused') return { first: say('unseen'), second: '' };
      const at = mine?.metres ?? e.metres, k = mine?.rank ?? (list ? rankOn(list, at) : undefined), out = list?.out ?? 0; return { first: k && out ? place(k, Math.max(out, k)) : say('still', { n: Math.floor(at) }), second: k && out ? next(at) || say('still', { n: Math.floor(at) }) : '' };
    }
    if (e.state === 'held' || !e.rank) return { first: say('held'), second: '' };
    const { rank, out } = e as Ended & { rank: number }, first = place(rank, out), second = next(e.metres, e); if (e.state !== 'shown') return { first, second };
    const was = before, bed = rank <= 3 ? rank as 1 | 2 | 3 : 0; before = rank;
    if (out > 1 && rank === 1 && was !== 1) return { big: say('big.first'), under: say('bed.1'), first, second: '', bed }; if (out > 3 && bed && (was === undefined || was > 3 || bed < was)) return { big: say('big.bed'), under: say(`bed.${bed}`), first, second, bed };
    return street.lain ? { first, second } : { big: say('big.lies'), first, second };
  }
  let before: number | undefined = board.best?.rank;
  const place = (k: number, n: number): string => (n <= 1 ? say('fellAlone') : say('fell', { k, n }));
  function next(metres: number, e?: Ended): string {
    const ahead = [...(e?.around ?? []), ...board.sleepers()].filter(s => s.metres > metres + 0.004 && !(e && s.rank === e.rank)).sort((a, b) => a.metres - b.metres)[0]; if (!ahead) return ''; const d = ahead.metres - metres, name = nameText(o.lang(), ahead.name);
    return d < 1 ? say('furtherCm', { name, n: Math.max(1, Math.round(d * 100)) }) : say('further', { name, n: Math.round(d) });
  }

  function dress(v: GameView): GameView {
    if (!on || !shared) return v; if (walk !== shared.walk) { walk = shared.walk; others = undefined; after = undefined; best = board.best?.metres; crossed = {}; before = board.best?.rank; late = 0; if (street.opened) void board.list('tonight'); }
    const x = v.hik.x, all = board.sleepers(); if ((!others || !others.list.length) && all.length && !v.hik.fall) others = createOthers(all.filter(s => s.metres > (late ? v.camX + v.streetW : 0)), best); late++;
    if (!others || v.hik.fall) return v; const { t } = v; if (!v.hik.fall) { if (others.walk(x, t) === 'past') { audio.events([{ type: 'line', id: 'last', n: x }]); o.firm(); } }
    // the furthest of tonight is a finishing line, and his own best one thin stroke: the same chalk as on his own street
    const texts: PavementText[] = [...v.texts], first = Math.max(all[all.length - 1]?.metres ?? 0, best ?? 0), over = (key: 'line' | 'first', at: number): number | undefined => { if (x <= at) return undefined; if (crossed[key] === undefined && !v.hik.fall) { crossed[key] = t; if (x - at < 1) audio.events([key === 'first' ? { type: 'record' } : { type: 'line', id: 'sitting', n: at }]); if (key === 'first') o.firm(); } return crossed[key] === undefined ? undefined : t - crossed[key]!; };
    if (first > 15) texts.push({ key: 'recordLine', x: first, t: 9, style: 'record', passed: over('first', first) }); if (best && best > 8 && first - best > 6) texts.push({ key: 'sittingLine', x: best, t: 9, style: 'sitting', passed: over('line', best) });
    const { camX, streetW } = v; return { ...v, texts, ...(first > 15 && { best: first }), proud: others.proud(t), others: others.list.filter(s => s.metres > camX - 1.5 && s.metres < camX + streetW + 1.5).map(s => ({ x: s.metres, by: s.by, key: s.id.charCodeAt(s.id.length - 1), since: others!.since(s.id, t), ...(s === others!.rival && { tag: halves(o.lang(), s.name) }) })) };
  }
  const look = (l: Look): Look => (!on ? l : { ...l, tr: (key, vars) => (key === 'newBest' ? say('furthest') : key === 'recordLine' ? say('firstLay') : key === 'sittingLine' ? say('yourBest') : l.tr(key, vars)) });
  function over(ctx: CanvasRenderingContext2D, p: Page): void {
    const v = view; if (!on || !v || v.paused !== undefined) return;
    if (v.hik.fall) { if (after?.said?.big && after.at !== undefined) rain(ctx, { ...p }, after.t - after.at, o.calm()); return; }
    if (v.slip) return; const s = others?.said, lang = o.lang(); if (news) { if (news.from < 0) news.from = v.t; if (v.t - news.from < 2.4) { cornerSlip(ctx, p, split(news.text), v.t - news.from, o.calm(), false); return; } news = undefined; }
    if (!s) { saidKey = ''; return; } const key = s.kind + s.who.id; if (key !== saidKey) { saidKey = key; saidAt = v.t; } const [a, b] = halves(lang, s.who.name);
    const text = s.kind === 'ahead' ? say('ahead', { n: s.metres, name: '\n' }) : s.n > 2 ? say('pastMany', { n: s.n }) : say(`past.${s.way}`, { name: '\n' }), lines = text.includes('\n') ? text.split('\n').flatMap((q, i) => (i ? [a, b + q.replace(/^\u200c/, '')] : [q.trim()])).filter(Boolean) : split(text); cornerSlip(ctx, p, lines, v.t - saidAt, o.calm(), s.kind === 'past');
  }
  /** At most two lines, broken after a stop. */
  const split = (text: string): string[] => text.split(/(?<=\.) /);

  let signed = '', carded = '';
  function tend(v: GameView | undefined): void {
    view = v; const known = save.progress.excuses.length > 0 && !street.off && !cutOff, fell = v?.hik.fall?.t, shown = !!v && v.paused === undefined && !v.home && known && (on ? fell !== undefined && fell > SIGN.comes + 1 : fell !== undefined ? fell > SIGN.comes : !own.run.touched);
    sign.hidden = !shown; if (shown) {
      if (!on && street.opened && board.there && clock() - asked > 60_000) { asked = clock(); void board.list('tonight'); } // the small sign of life. Not before he has been through the gate
      const { w, h } = stage.page, lang = o.lang(), list = street.opened ? board.last('tonight') : undefined, small = on ? '' : !street.opened ? say('sameForAll') : !board.there ? say('gone') : fell !== undefined && !board.best ? say('onlyHere') : list ? (list.out > 1 ? say('out', { n: list.out }) : list.out ? say('outOne') : say('outNone')) : say('sameForAll'), low = h < 700 && fell !== undefined, key = [w, h, lang, small, on, low].join();
      if (key !== signed) { signed = key; const W = Math.round(Math.min(on ? 176 : 212, w * 0.55)), H = on || low ? 46 : 78, right = directionOf(lang) === 'rtl', a = el('b'), b = el('span'); a.textContent = say(on ? 'ownStreet' : 'street'); b.textContent = small; sign.className = `gate-sign${on ? ' own' : ''}${low ? ' low' : ''}`; sign.style.width = `${W}px`; sign.style.height = `${H}px`; sign.replaceChildren(...(on ? [] : [gateSign(W, H, stage.page.dpr, right)]), a, ...(low || !small ? [] : [b])); sign.setAttribute('aria-label', `${a.textContent}. ${small}`); }
      sign.classList.toggle('early', fell !== undefined && fell < SIGN.comes + (on ? 1 : 0) + SIGN.meant);
    } else signed = '';
    // and after a fall on tonight's street, where he lies
    if (!on || !v || fell === undefined) { card.hidden = true; carded = ''; if (v && fell === undefined) after = undefined; return; } // no view: a page lies over the street, and what was said about his fall is still true when it is gone
    after ??= { t: 0, metres: shared!.walk.ending?.metres ?? 0, by: v.hik.fall!.by }; after.t = fell; if (fell < CARD) { card.hidden = true; return; }
    if (after.said && after.at === undefined) { after.at = fell; const { big, under, first, second } = after.said; if (big) { audio.events([{ type: 'record' }]); o.firm(); } o.screens().tell([big, under, first, second].filter(Boolean).join(' ')); }
    const s = after.said ?? { first: say('measuring'), second: '' }, key = [s.big, s.first, s.second, o.lang(), stage.page.w].join('|'); card.hidden = false; card.classList.toggle('early', fell < CARD + SIGN.meant); if (key === carded) return; carded = key;
    const line = (tag: 'p' | 'b', text: string | undefined, className: string): HTMLElement[] => { if (!text) return []; const e = el(tag, className); e.textContent = text; return [e]; }, more = el('button', 'look') as HTMLButtonElement; more.type = 'button'; more.textContent = say('look'); more.addEventListener('click', () => o.screens().show('street'));
    card.className = `fell${s.big ? ' big' : ''}${!s.big && s.first.length > 34 ? ' long' : ''}`; const text = el('div', 'text'); text.append(...line('b', s.big, 'slam'), ...line('p', s.under, 'under'), ...line('p', s.first, 'first'), ...line('p', s.second, 'second')); card.replaceChildren(...(s.big ? [restSticker(after.by, s.bed ?? 0, stage.page.w < 380 || stage.page.h < 700 ? 88 : 122, stage.page.h < 700 ? 74 : 92, stage.page.dpr)] : []), text, ...(after.said && board.there ? [more] : []));
  }

  const nights = (): (number | undefined)[] => { const from = firstNightOf(weekOf(board.night)); return Array.from({ length: 7 }, (_, i) => street.nights.find(n => n[0] === from + i)?.[1]); };
  return {
    game, get on() { return on; }, get page() { return page; }, dress, look, over, tend, walk: start, again, paint: at => page?.paint(at),
    street(element) {
      street.opened = true; const back = (): void => o.screens().back();
      page = openStreet(element, { board, stage, lang: o.lang, calm: o.calm, dpr: () => Math.min(3, window.devicePixelRatio || 1), sticker: stage.sticker, tell: o.screens().tell, back, walk: start, nights, today: () => board.night - firstNightOf(weekOf(board.night)), playing: s => { showing = s; } });
    },
    plate(element, head) {
      const first = !street.opened; openPlate(element, { board, lang: o.lang, calm: o.calm, dpr: () => Math.min(3, window.devicePixelRatio || 1), first, on: !street.off, tell: o.screens().tell, head, hic: () => { audio.events([{ type: 'hic', how: 'own', power: 0.35 }]); o.firm(); },
        done: () => { street.opened = true; o.keep(); o.screens().show('street'); }, turn: yes => { if (yes) delete street.off; else street.off = true; o.keep(); o.screens().again(); }, forgotten: () => { street.nights = []; delete street.lain; before = undefined; o.keep(); } });
    },
  };
}
