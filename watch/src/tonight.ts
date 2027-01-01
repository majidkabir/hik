// Tonight's street on a wrist. Everything about it is the phone's own src/app/tonight.ts and board.ts; here is only how its sign and its card are drawn, where a finger hits the sign, and what its two pages say. The pages themselves are native (watch/app/Pages.swift).
import type { GameAudio, Lang } from '../../src/contract';
import { createBoard, type Board, type List, type Which } from '../../src/app/board';
import { createTonight, type Tonight } from '../../src/app/tonight';
import type { Save } from '../../src/app/saves';
import { halves, nameText, streetText, type StreetKey } from '../../src/content/sleepers';
import { drawText, fromRight, layout, type TextOpts } from '../../src/art/lettering';
import { drawSticker } from '../../src/art/stickers';
import { LANGUAGES } from '../../src/app/language';
import { translate, type TextKey } from '../../src/content/strings';
import { canvas, moved, Pen, poly } from '../../src/art/pen';
import type { Game } from '../../src/core/game';
import { El } from './browser';
import { fetchIt, keys, online, pocket, wait } from './net';

export type Street = NonNullable<Save['street']>;
/** Nothing in it: as it comes. */
export interface Wishes { sound?: false; aloud?: true; music?: false; vibration?: false; calm?: true; language?: Lang }
export interface Kept { street?: Street; board?: Record<string, string>; settings?: Wishes }
type Ctx = CanvasRenderingContext2D;
interface Parts { own: Game; kept: Kept; audio: GameAudio; lang: Lang; w: number; h: number; dpr: number; top: number; ground: number; letters(key: string): number; firm(): void; /** There is something to keep. */ keep(): void; /** On with the walk. */ begin(): void; /** A switch has been flipped. */ changed(what: keyof Wishes): void; address?: string }
export interface Wrist { tonight: Tonight; board: Board; readonly page: boolean; draw(ctx: Ctx, view: Parameters<Tonight['dress']>[0]): void; /** Did the finger hit the sign? */ tap(x: number, y: number): boolean; ask(what: string): string }

export function createWrist(o: Parts): Wrist {
  const { kept, lang, w, h, dpr } = o, say = (key: StreetKey, vars?: Record<string, string | number>): string => streetText(lang, key, vars), street: Street = kept.street ??= { nights: [] };
  const board = createBoard({ address: online() ? o.address : '', letters: o.letters, fetch: fetchIt, wait, keys, store: pocket(kept.board ??= {}, o.keep) });
  const wishes: Wishes = kept.settings ??= {}; let open: 'plate' | 'street' | 'settings' | undefined, gear: HTMLCanvasElement | undefined, knob = { x: 0, y: 0, on: false }, which: Which = 'tonight', name: readonly [number, number] | undefined, hint = '', sure = false, silent = false; const frame = new El();
  const show = (page: string | undefined): void => { open = page as typeof open; hint = ''; sure = false; if (open) void board.name().then(n => { name = n; }); if (open === 'street') look(); };
  const look = (): void => { const w = which; silent = false; void board.list(w).then(l => { if (w === which) silent = !l; }); if (board.best || which !== 'tonight') void board.around(which); };
  const stage = { page: { w, h, safeTop: o.top, safeBottom: 0, ground: o.ground, dpr }, between() {} };
  const tonight = createTonight({
    own: o.own, board, save: { progress: o.own.progress, settings: {}, street } as unknown as Save, frame: frame as unknown as HTMLElement, stage: stage as never, audio: o.audio, lang: () => lang, calm: () => !!wishes.calm, keep: o.keep, firm: o.firm, begin: () => { show(undefined); o.begin(); },
    screens: () => ({ show, back: () => show(undefined), tell() {}, again() {} }) as never,
  });
  const [sign, card] = frame.children as [El, El];

  // ---------- paper, made once for each text
  let shown = '', paper: HTMLCanvasElement | undefined, size = { w: 0, h: 0 }, at = { x: 0, y: 0, w: 0, h: 0 }; // size: of the paper. at: where it hangs, or w = 0: nowhere
  /** lines: text, size, weight, color. The first one is a headline, and is never broken. */
  function slip(key: string, W: number, lines: [string, number, number, string][], back: string): void {
    if (key === shown) return; shown = key; const fa = fromRight(), pad = 7, rows = lines.filter(l => l[0]).map(([text, size, weight, color], i) => { let s = size; const most = W - 2 * pad, opts: TextOpts = { weight, color, drunk: 0.5, maxWidth: most, lineHeight: 1.02 }; let l = layout(text, s, opts); while (s > 9 && (l.width > most || l.height > s * (i ? 2.5 : 1.5))) { s -= 0.5; l = layout(text, s, opts); } return { text, s, opts, l }; });
    const H = rows.reduce((a, r) => a + r.l.height + 1, 0) + 2 * pad - 3, wide = Math.min(W, Math.max(...rows.map(r => r.l.width)) + 2 * pad); paper = canvas((wide + 6) * dpr, (H + 6) * dpr); const g = paper.getContext('2d')!; g.scale(dpr, dpr); g.translate(2, 2); const p = new Pen(g); p.amp = 0.4; p.begin(5);
    const s = poly([0, 2, wide, 0, wide - 1, H, 2, H - 2]); p.fill(moved(s, 1.5, 2), 'rgba(23,19,31,.3)'); p.shape(s, back, 1.5); let y = pad - 2; for (const r of rows) { drawText(g, r.text, fa ? wide - pad : pad, y + r.s * 0.9, r.s, { ...r.opts, align: fa ? 'right' : 'left' }); y += r.l.height + 1; } size = { w: wide + 6, h: H + 6 };
  }
  const textOf = (e: El): string => e.textContent;
  function draw(ctx: Ctx, view: Parameters<Tonight['dress']>[0]): void {
    tonight.tend(view); tonight.over(ctx, { ...stage.page, safeTop: o.top - 42 }); // the slip in the corner of a phone hangs under a button that is not here
    if (!card.hidden) {
      const text = (card.children.find(c => c instanceof El && c.className === 'text') as El | undefined)?.children as El[] | undefined, of = (c: string): string => text?.filter(e => e.className === c).map(textOf)[0] ?? '', big = of('slam');
      slip(`card|${text?.map(textOf).join('|')}`, w - 16, [[big, 21, 0.17, '#a80a1c'], [of('under'), 13, 0.13, '#17131f'], [of('first'), 16, 0.15, '#17131f'], [of('second'), 13, 0.13, '#17131f']], '#fffdf4'); at = { x: fromRight() ? w - size.w - 6 : 8, y: o.top + 2, ...size }; ctx.drawImage(paper!, at.x, at.y, at.w, at.h);
    }
    else if (!sign.hidden) { // his own street is a button on the page behind the card
      const words = sign.children.flatMap(c => (c instanceof El ? [c, ...c.children.filter(d => d instanceof El)] : [])).map(textOf).filter(Boolean);
      slip(`sign|${words.join('|')}`, Math.min(112, w * 0.6), [[words[0] ?? '', 13.5, 0.16, '#fff3c4'], [words[1] ?? '', 11, 0.13, '#c9d0ff']], '#24308a'); at = { x: 6, y: Math.round(h * 0.2), ...size }; /* beside the clock no finger arrives: the watch keeps that strip, a fifth of the screen, for itself (watch/taps) */ ctx.drawImage(paper!, at.x, at.y, at.w, at.h);
    } else at = { ...at, w: 0 };
    // The small button with the settings, as on the phone: at the door, and after a fall. Above the pavement, because below it there is writing; at the door it is the other way round.
    const fell = view.hik.fall?.t; knob.on = !view.home && view.paused === undefined && (fell !== undefined ? fell > 1.2 : !tonight.on && !o.own.run.touched);
    if (knob.on) {
      const s = 30; if (!gear) { gear = canvas(s * dpr, s * dpr); const g = gear.getContext('2d')!; g.scale(dpr, dpr); drawSticker(g, 'gear', s); }
      knob.x = fromRight() && fell === undefined ? 8 : w - s - 8; knob.y = fell !== undefined ? o.ground - s - 12 : h - s - 14; ctx.drawImage(gear, knob.x, knob.y, s, s);
    }
  }

  // ---------- the pages
  const button = (id: string, text: string, big = false): { id: string; text: string; big: boolean } => ({ id, text, big });
  function page(): object {
    if (!open) return {}; const rtl = fromRight(), mine = name && halves(lang, name), plate = { over: say(street.opened ? 'plateAgain' : 'plate'), name: mine ?? ['…', ''], roll: button('roll', say('notMe')), small: say('sent') };
    if (open === 'settings') {
      const tr = (key: TextKey): string => translate(lang, key), flip = (id: TextKey & keyof Wishes, on: boolean): object => ({ ...button(id, tr(id)), on });
      return { rtl, title: tr('settings'), switches: [flip('sound', wishes.sound !== false), ...(wishes.sound !== false ? [{ ...button('aloud', ({ en: 'Also in silent mode', da: 'Også på lydløs', fa: 'حتی روی بی‌صدا' })[lang]), on: !!wishes.aloud }, flip('music', wishes.music !== false)] : []), flip('vibration', wishes.vibration !== false), flip('calm', !!wishes.calm)],
        tabs: LANGUAGES.map(([id, text]) => ({ ...button(`speak ${id}`, text), on: id === lang })), end: [button('street', say('street'))], small: tr('privacyText').replace('this phone', 'this watch').replace('på telefonen', 'på uret').replace('همین گوشی', 'همین ساعت') };
    }
    if (open === 'plate') return { rtl, plate, end: [button('me', say('me'), true)] };
    const list = board.last(which), near = board.id, best = which === 'tonight' ? board.best : undefined, left = board.ends - Date.now();
    const rows = list ? people(list) : [], me = rows.find(s => s.id === near), rank = me?.rank ?? best?.rank;
    const first = !list ? say(board.there && !silent ? 'counting' : 'away') : !list.out ? say('empty') : rank ? (list.out === 1 ? say('placeAlone') : say('place', { k: rank, n: Math.max(list.out, rank) })) : list.out === 1 ? say('outOne') : say('out', { n: list.out });
    const second = which === 'tonight' ? (left > 3_600_000 ? say('hours', { n: Math.round(left / 3_600_000) }) : say('minutes', { n: Math.max(1, Math.round(left / 60_000)) })) : which === 'week' ? say('weekHow') : say('everHow');
    return { rtl, title: say('street'), walk: button('walk', say('walk'), true), tabs: (['tonight', 'week', 'ever'] as Which[]).map(id => ({ ...button(id, say(id)), on: id === which })), first, second, rows: rows.slice(0, 60).map(s => ({ id: s.id, rank: s.rank, name: s.id === near ? '★ ' + nameText(lang, s.name) : nameText(lang, s.name), metres: say('metres', { n: Math.floor(s.metres) }), me: s.id === near })), plate, end: [...(tonight.on ? [button('own', say('ownStreet'))] : []), button('forget', hint || say(sure ? 'forgetSure' : 'forget'))] };
  }
  /** Everybody the watch has heard of, the furthest first, and he himself among them. */
  function people(l: List): List['top'] { const all = new Map(l.top.map(s => [s.id, s])); for (const s of l.along) if (s.id === board.id) all.set(s.id, s); return [...all.values()].sort((a, b) => a.rank - b.rank); }
  return {
    tonight, board, get page() { return !!open; }, draw,
    tap(x, y) { if (knob.on && x > knob.x - 12 && x < knob.x + 42 && y > knob.y - 12 && y < knob.y + 42) { show('settings'); return true; }
      const top = card.hidden ? sign : card; if (top.hidden || !at.w || top.className.includes('early') || x < at.x - 8 || x > at.x + at.w + 8 || y > at.y + at.h + 8) return false; if (top === card) show('street'); else sign.click(); return true; },
    ask(what) {
      if (what.startsWith('speak ')) { wishes.language = what.slice(6) as Lang; o.keep(); o.changed('language'); return ''; }
      switch (what) {
        case 'sound': case 'music': case 'vibration': if (wishes[what] === false) delete wishes[what]; else wishes[what] = false; o.keep(); o.changed(what); break;
        case 'calm': case 'aloud': if (wishes[what]) delete wishes[what]; else wishes[what] = true; o.keep(); o.changed(what); break;
        case 'page': break; case 'back': show(undefined); break; case 'walk': tonight.walk(); break; case 'own': sign.click(); break; case 'gate': show('plate'); break; case 'street': show(street.opened ? 'street' : 'plate'); break; case 'settings': show(what); break; case 'signs': return JSON.stringify({ sign: at.w > 0, gear: knob.on }); // what a finger could hit just now
        // gate: for the tests
       
        case 'me': street.opened = true; o.keep(); show('street'); break;
        case 'roll': void board.rename().then(n => { name = n; }); break;
        case 'forget': if (!sure) { sure = true; break; } sure = false; hint = '…'; void board.forget().then(ok => { hint = say(ok ? 'forgotten' : 'notForgotten'); if (ok) { street.nights = []; delete street.lain; o.keep(); void board.name().then(n => { name = n; }); } }); break;
        default: which = what as Which; look();
      }
      return JSON.stringify(page());
    },
  };
}
