// Everything that is a page and not the street: the small buttons at the top, pause, settings and the fridge.
import type { Lang } from '../contract';
import { isTextKey, TEXT_KEYS, translate, type TextKey, type Vars } from '../content/strings';
import { GAG_ORDER, KINDER, PHOTOS } from '../core/tuning';
import { NEARLY_IDS } from '../core/nearly';
import type { Progress } from '../core/run';
import { wanted } from '../core/wishes';
import { LANGUAGES } from './language';
import type { Save, Settings } from './saves';
import type { Spot } from '../art/boast';

export type Screen = 'pause' | 'settings' | 'privacy' | 'fridge' | 'lost' | 'record' | 'street' | 'plate';
export interface Actions {
  pause(): void;
  carryOn(): void;
  changed(): void;                                    // a setting
  learn(lang: Lang): Promise<void>;                   // the letters of a language, before anything is written in it
  sticker(id: string, size: number): HTMLElement;
  calm(): boolean; lang(): Lang;
  silent(): boolean;                                  // the phone gives the game no sound, whatever the switch says
  plane(size: number): HTMLElement;                   // a paper plane: this goes to somebody
  crew(at: Boast): HTMLElement;                       // the record, on its feet, for that button
  poster(page: HTMLElement): void;                    // fills the page with the poster that was asked for last (src/app/lost.ts)
  record(page: HTMLElement): void;                    // fills the page with the best ever, ready to be sent (src/app/record.ts)
  street(page: HTMLElement): void;                    // tonight's street, and everybody on it (src/app/tonight.ts)
  plate(page: HTMLElement, head: HTMLElement): void;  // the door plate
  plateName: string;                                  // what the settings call it: '' as long as he has not heard of it
  posters(open: () => void): HTMLElement[];           // the ones on the fridge
}
export interface Screens {
  show(screen: Screen | undefined): void;
  back(): void;                                       // one page back, or on with the walk
  /** Which small buttons are at the top: pause while he walks, fridge and settings after a fall, none at all when he gets home. */
  top(over: boolean | undefined): void;
  tell(text: string): void;                           // for screen readers
  again(): void;                                      // what the settings show has changed under them
  /** The small poster in the street, for a finger: where it is on the screen, or nothing. */
  spot(at: { x: number; y: number; w: number; h: number } | undefined, onTap: () => void): void;
  /** "Show off": the button after a fall. Where it is, the record that it sends, and whether it is a new one; or nothing. */
  boast(at: Boast | undefined): void;
  readonly open: boolean;
  readonly pausing: boolean;                          // the street can be seen behind it
  readonly lively: boolean;                           // a page on which something moves
  readonly at: Screen | undefined;
  readonly deep: boolean;                             // a page behind which there is another
}

/** touch: it has been there long enough to be meant. Until then a finger goes through it, to "again". */
export type Boast = Spot;

type Child = Node | string;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = className; e.append(...children);
  return e;
}

export function createScreens(root: HTMLElement, save: Save, act: Actions): Screens {
  const bar = el('nav', 'top'), small = el('button', 'small-poster'), boast = el('button', 'boast'), page = el('section', 'page'), live = el('p', 'unseen');
  live.setAttribute('aria-live', 'polite'); page.hidden = true;
  small.type = boast.type = 'button'; small.hidden = boast.hidden = true; boast.addEventListener('click', () => go('record'));
  root.append(bar, small, boast, page, live);
  let current: Screen | undefined, trail: Screen[] = [], barFor = '', boastFor = '';
  const tr = (key: TextKey, vars?: Vars): string => translate(act.lang(), key, vars);

  function button(label: string, onTap: () => void, className = '', icon?: string): HTMLButtonElement {
    const b = el('button', className, ...(icon ? [act.sticker(icon, 40)] : [label]));
    b.type = 'button'; b.addEventListener('click', onTap);
    if (icon) b.setAttribute('aria-label', label);
    return b;
  }
  const go = (screen: Screen): void => { if (current) trail.push(current); draw(screen); };
  const back = (): void => { const last = trail.pop(); if (last) draw(last); else act.carryOn(); };

  /** While a page is open, the street and the buttons behind it are closed to a screen reader and to the keyboard. Pause is a strip across the street and stays in its frame; every other page may be as wide as a phone where the frame is not (style.css). */
  function shut(open: boolean): void {
    for (const e of root.children) if (e !== page && e !== live) (e as HTMLElement).inert = open;
    root.classList.toggle('paged', open && current !== 'pause' && current !== 'street'); root.classList.toggle('on-street', open && current === 'street');
  }
  function draw(screen: Screen): void {
    current = screen; page.hidden = false; page.dataset.screen = screen; page.scrollTop = 0; shut(true);
    page.replaceChildren(...{ pause, settings, privacy, fridge, lost, record, street: () => [], plate: () => [] }[screen]());
    if (screen === 'street') act.street(page);
    if (screen === 'plate') act.plate(page, head(act.plateName));
    if (screen === 'lost') act.poster(page);
    if (screen === 'record') act.record(page);
    page.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }
  function show(screen: Screen | undefined): void {
    trail = [];
    if (screen) { draw(screen); return; }
    current = undefined; page.hidden = true; page.replaceChildren(); shut(false);
  }
  const head = (title: string): HTMLElement => el('header', '', button(tr('back'), back, 'icon', 'back'), el('h1', '', title));

  /** A touch anywhere on it carries on, and is already a hold; that is why it is not a click. */
  function pause(): Child[] {
    const on = el('div', 'carry-on', el('h1', '', tr('pause')), act.sticker('play', 96));
    const start = button(tr('resume'), act.carryOn, 'big');
    on.append(start);
    return [on, el('footer', '', button(tr('fridge'), () => go('fridge')), button(tr('settings'), () => go('settings')))];
  }

  function settings(): Child[] {
    const s = save.settings, heard = s.sound && !act.silent(), change = (part: Partial<Settings>): void => { Object.assign(s, part); act.changed(); barFor = ''; draw('settings'); };
    const row = (key: TextKey, on: boolean, flip: () => void, dead = false): HTMLElement => { // dead: there is nothing to switch, and it says so
      const b = el('button', 'row', el('span', '', tr(key)), el('b', on ? 'on' : 'off', tr(on ? 'on' : 'off')));
      b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); if (dead) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => { if (!dead) flip(); page.querySelector<HTMLElement>(`[data-key=${key}]`)?.focus(); });
      b.dataset.key = key;
      return b;
    };
    const languages = el('div', 'row', el('span', '', tr('language')));
    for (const [lang, name] of LANGUAGES) {
      const b = button(name, () => { void act.learn(lang).then(() => { if (current === 'settings') change({ language: lang }); }); }, lang === act.lang() ? 'chosen' : '');
      b.lang = lang; b.dir = 'auto'; b.setAttribute('aria-pressed', String(lang === act.lang()));
      languages.append(b);
    }
    return [head(tr('settings')), el('div', act.plateName ? 'rows more' : 'rows',
      row('sound', heard, () => change({ sound: !heard })), // refused by the phone: it says Off, and a tap asks once more
      row('music', heard && s.music, () => change({ music: !s.music }), !heard), // no music without sound, so it does not say On
      row('vibration', s.vibration, () => change({ vibration: !s.vibration })),
      row('calm', act.calm(), () => change({ calm: !act.calm() })),
      languages,
      ...(act.plateName ? [button(act.plateName, () => go('plate'), 'row')] : []),
      button(tr('privacy'), () => go('privacy'), 'row'))];
  }
  const lost = (): Child[] => [el('header', '', button(tr('back'), back, 'icon', 'back'), el('h1', 'unseen', tr('makePoster')))];
  const record = (): Child[] => [el('header', '', button(tr('back'), back, 'icon', 'back'), el('h1', 'unseen', tr('recordPicture')))];
  /** The public privacy page, as plain text: nothing in the game opens the network. */
  const address = el('p', 'address', 'majidkabir.github.io/hik/privacy.html');
  address.dir = 'ltr';
  const privacy = (): Child[] => [head(tr('privacy')), el('div', 'facts', el('p', '', tr('privacyText')), address)];

  function fridge(): Child[] {
    const p = save.progress, slips: HTMLElement[] = [];
    const slip = (from: string, id: string, key: TextKey, seen: boolean): void => {
      const s = el('li', seen ? `slip ${from}` : 'slip empty', act.sticker('magnet', 22));
      if (seen) s.append(act.sticker(id, 84), el('p', '', tr(key)));
      else s.setAttribute('aria-hidden', 'true');
      slips.push(s);
    };
    for (const id of GAG_ORDER) slip('house', id, `miss.${id}`, p.notes.includes(id));
    for (const id of NEARLY_IDS) slip('house', id, `nearly.${id}`, p.nearly.includes(id));
    for (const key of TEXT_KEYS) {
      const id = key.startsWith('fall.') ? key.slice(5) : '';
      if (id) slip('hik', id.split('.')[0]!, key, p.excuses.includes(id));
    }
    slips.sort((a, b) => Number(a.classList.contains('empty')) - Number(b.classList.contains('empty')));
    const found = p.notes.length + p.excuses.length + p.nearly.length, { falls } = p.memory, twice = falls && falls.n >= KINDER.twice && `twice.${falls.by}`;
    if (twice && isTextKey(twice)) { slip('house', falls.by, twice, true); slips.unshift(slips.pop()!); } // she has had a word with it. It does not count, and is gone when he has got past
    return [head(tr('fridge')), el('div', 'facts', ...facts(p, found).map(t => (p.best && t === tr('best', { n: p.best }) ? el('p', 'record', t, showOff()) : el('p', '', t)))), ...wants(p), ...act.posters(() => go('lost')), ...photos(p), el('ul', 'door', ...slips)];
  }
  /** Band C: what the street photographer has caught, from the first one on: twelve places, and what is still to come is a magnet. */
  function photos(p: Progress): HTMLElement[] {
    const had = p.photos ?? [], list = had.length ? el('ul', 'photos', ...PHOTOS.map(id => el('li', had.includes(id) ? '' : 'none', had.includes(id) ? act.sticker(`photo.${id}`, 68) : act.sticker('magnet', 20)))) : undefined;
    list?.setAttribute('aria-hidden', 'true');
    return list ? [list] : [];
  }
  /** What she would like. Not before he knows where she lives. */
  function wants(p: Progress): HTMLElement[] {
    const list = p.firstDone ? wanted(p) : [];
    if (!list.length) return [];
    return [el('ul', list[0] === 'justYou' ? 'wants just' : 'wants', act.sticker('magnet', 22), act.sticker('magnet', 22), ...list.map(id => el('li', p.wishes.includes(id) ? 'done' : '', tr(`wish.${id}`))))];
  }
  const showOff = (): HTMLElement => { const b = button(tr('showOff'), () => go('record'), 'show'); b.append(act.plane(28)); return b; };
  function facts(p: Progress, found: number): string[] {
    return [
      found ? tr('fridgeCount', { n: found }) : tr('fridgeEmpty'),
      ...(p.best ? [tr('best', { n: p.best })] : []),
      ...(p.closest ? [tr('closest', { n: p.closest })] : []),
      ...(p.chain > 1 ? [tr('bestChain', { n: p.chain })] : []),
      ...(p.home ? [tr('home', { n: p.home })] : []),
      ...(p.missed ? [p.missed === 1 ? tr('missedCountOne') : tr('missedCount', { n: p.missed })] : []),
    ];
  }

  return {
    show, back,
    top(over) {
      const wanted = `${over}${act.lang()}`;
      if (wanted === barFor) return;
      barFor = wanted;
      bar.replaceChildren(...(over === undefined ? [] : over
        ? [button(tr('fridge'), () => go('fridge'), 'icon', 'fridge'), button(tr('settings'), () => go('settings'), 'icon', 'gear')]
        : [button(tr('pause'), act.pause, 'icon', 'pause')]));
    },
    spot(at, onTap) {
      small.hidden = !at || !!current; if (!at) return;
      small.setAttribute('aria-label', tr('makePoster')); small.onclick = onTap;
      small.style.cssText = `left:${at.x}px;top:${at.y}px;width:${at.w}px;height:${at.h}px`;
    },
    boast(at) {
      const shown = !!at && !current; boast.hidden = !shown; if (!shown) { boastFor = ''; return; }
      boast.classList.toggle('early', !at.touch);
      const wanted = `${at.n}${at.fresh}${act.lang()}${Math.round(at.x)},${Math.round(at.y)},${Math.round(at.w)}`; if (wanted === boastFor) return; boastFor = wanted;
      boast.className = `boast${at.fresh ? ' fresh' : ''}${at.row ? ' row' : ''}${at.touch ? '' : ' early'}`; boast.style.cssText = `left:${at.x}px;top:${at.y}px;width:${at.w}px;height:${at.h}px;--h:${at.h}px`;
      boast.replaceChildren(act.crew(at), ...(at.fresh || at.row ? [] : [el('i', '', tr('bestWord'))]), el('span', '', tr('showOff'), act.plane(at.h * (at.row ? 0.38 : 0.26)))); boast.setAttribute('aria-label', `${tr('showOff')}. ${tr('best', { n: at.n })}`);
    },
    tell(text) { live.textContent = text; },
    again() { if (current === 'plate') { draw('plate'); return; } if (current !== 'settings') return; const key = (document.activeElement as HTMLElement | null)?.dataset?.key, at = page.scrollTop; draw('settings'); page.scrollTop = at; if (key) page.querySelector<HTMLElement>(`[data-key=${key}]`)?.focus(); },
    get open() { return !!current; },
    get lively() { return current === 'street'; },
    get at() { return current; },
    get pausing() { return current === 'pause'; },
    get deep() { return trail.length > 0; },
  };
}
