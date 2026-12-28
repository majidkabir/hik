// The board as a page (docs/BOARD.md): the street of everybody who is out, for a thumb to go along, and somebody's last ten seconds. The picture is painted on the game's own canvas, under this page; here are its buttons, its sums, and the plain list for whoever does not see it.
import type { GameEvent, GameView, Lang } from '../contract';
import type { Show } from '../core/shared';
import { STEP } from '../core/tuning';
import { isTextKey, translate } from '../content/strings';
import { nameText, halves, streetText, type StreetKey } from '../content/sleepers';
import { doorPlate, meSticker, tornFrame } from '../art/signs';
import { drawStreet, halfOf, isTall, rowsOf, setTop, type StreetView, whoIsAt } from '../art/street';
import type { Board, Sleeper, Which } from './board';
import { along, type Along, nearestTo } from './along';
import type { Look, Page, Stage } from './stage';
import { within } from './input';

export interface StreetParts {
  board: Board; stage: Stage; lang(): Lang; calm(): boolean; dpr(): number;
  sticker(id: string, size: number): HTMLElement;
  tell(text: string): void;
  back(): void; walk(): void;
  nights(): (number | undefined)[]; today(): number;      // his best of each night of this week; which of the seven it is now
  /** Whatever sounds while somebody shows how he fell goes through the session, as everywhere. Undefined: nobody does. */
  playing(show: { view(): GameView; events(): GameEvent[] } | undefined): void;
}
export interface StreetPage { paint(now: number): void; readonly which: Which; readonly showing: boolean; back(): boolean; go(which: Which): void; watch(id: string): void; readonly scene: StreetView | undefined; to(where: 'me' | 'gate' | 'beds' | { id: string }, at?: 'once'): void }

const WHICH: readonly Which[] = ['tonight', 'week', 'ever'], NIGHT = 86_400_000;
const LOOKS: Record<Which, Partial<GameView>> = { tonight: { place: 1, tonight: 'moon' }, week: { place: 1, tonight: 'laundry' }, ever: { place: 5 } };
/** A street with nobody on it, for the game's own pen. */
const bare = (which: Which, t: number, camX: number, streetW: number, eyes: number): GameView => ({
  t, dist: 0, night: 1, place: 1, placeBlend: 0, placeFrom: 0, placeTo: 1e9, tricks: [], camX, streetW, obstacles: [], pickups: [], marks: [], texts: [], boo: 0, hitStop: -1, slopeAt: () => 0, seed: 4, missed: 0, nobody: true,
  hik: { x: camX + eyes * streetW, y: 0, vy: 0, speed: 0, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 0, airT: 0, spin: 0, sinceHic: 99, sinceLand: 99, slope: 0, hatOff: 0, sandwich: false, safe: 0 }, ...LOOKS[which],
});
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: (Node | string)[]): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = className; e.append(...children); return e; };

export function openStreet(page: HTMLElement, o: StreetParts, start: Which = 'tonight'): StreetPage {
  const { board, stage } = o, lang = o.lang(), say = (key: StreetKey, vars?: Record<string, string | number>): string => streetText(lang, key, vars), one = translate.bind(undefined, lang);
  let which = start, list: Sleeper[] = [], out = 0, me: Sleeper | undefined, state: 'counting' | 'here' | 'away' = 'counting', plan: Along = { people: [], between: [], wide: 0, gate: 0, end: 0 }, scene: StreetView | undefined, mine: readonly [number, number] = [0, 0], asked = 0;
  let scroll = 0, speed = 0, aim: number | undefined, held: { id: number; x: number; from: number; y: number; at: number; far: number } | undefined, last = 0, clock = 0, eyes = 0.5, eyed = -9, made = '', settled = false; const stirred = new Map<string, number>();
  let shown: { who: Sleeper; show?: Show; t: number; owed: number; fell?: number; by?: string } | undefined;

  const button = (label: string, className: string, onTap: () => void, picture?: HTMLElement): HTMLButtonElement => { const b = el('button', className, ...(picture ? [picture] : [label])); b.type = 'button'; if (picture) b.setAttribute('aria-label', label); b.addEventListener('click', onTap); return b; };
  const away = button(one('back'), 'icon', () => { if (!back()) o.back(); }, o.sticker('back', 40)), tabs = WHICH.map(w => { const b = button(say(w), `tab ${w}`, () => go(w)); b.setAttribute('role', 'tab'); return b; }), bar = el('div', 'tabs', ...tabs); bar.setAttribute('role', 'tablist');
  const words = el('p', 'said-here'), small = el('span'), touch = el('div', 'along'), plain = el('ol', 'unseen'), slide = el('input'), find = button(say('whereAmI'), 'icon me', () => { if (me) to('me'); else o.tell(say('notYou')); }, meSticker(46, o.dpr())), walk = button(say('walk'), 'big', o.walk), foot = el('footer', '', find, slide, walk), head = el('header', '', away, bar);
  touch.setAttribute('aria-hidden', 'true'); slide.type = 'range'; slide.min = '0'; slide.max = '1000'; slide.dir = 'ltr'; slide.setAttribute('aria-label', say('slide'));
  const title = el('p', 'who'), line = el('p', 'how'), again = button(say('once'), '', () => { if (shown) begin(shown.who); }), next = button(say('next'), 'big', () => { const i = plan.people.findIndex(q => q.s.id === shown?.who.id), all = plan.people.filter((q, j) => j > i && q.s.id !== me?.id), to = all[0] ?? plan.people.find(q => q.s.id !== me?.id); if (to) begin(to.s); }), feet = el('div', 'feet', again, next), film = el('div', 'film', title, line, feet); film.hidden = true;
  const heading = el('h1', 'unseen', say('street')); page.replaceChildren(heading, touch, head, words, plain, foot, film);

  /** Where the finger lets go it runs on, and an aim is reached in half a second. */
  const most = (): number => Math.max(0, plan.wide - stage.page.w), hold = (x: number): number => Math.min(most(), Math.max(0, x));
  function to(where: 'me' | 'gate' | 'beds' | { id: string }, once?: 'once'): void {
    const id = typeof where === 'object' ? where.id : where === 'me' ? me?.id : undefined, q = plan.people.find(z => z.s.id === id); if (id && !q) return;
    const x = hold(where === 'gate' ? 0 : where === 'beds' ? most() : (q?.x ?? 0) - stage.page.w / 2); speed = 0; if (once || o.calm()) { scroll = x; aim = undefined; } else aim = x;
  }
  touch.addEventListener('pointerdown', e => { const at = within(page, e.clientX, e.clientY); held = { id: e.pointerId, x: at.x, from: scroll, y: at.y, at: e.timeStamp, far: 0 }; speed = 0; aim = undefined; settled = true; try { touch.setPointerCapture(e.pointerId); } catch { /* one that is made up, in a test */ } });
  touch.addEventListener('pointermove', e => { if (held?.id !== e.pointerId) return; const now = within(page, e.clientX, e.clientY), d = held.x - now.x, x = held.from + d, dt = Math.max(1, e.timeStamp - held.at); held.far = Math.max(held.far, Math.abs(d), Math.abs(now.y - held.y)); const free = hold(x), was = scroll; scroll = free + (x - free) * 0.3; speed = speed * 0.4 + 0.6 * (scroll - was) / dt * 1000; held.at = e.timeStamp; eyes = now.x / stage.page.w; eyed = clock; });
  const let_go = (e: PointerEvent): void => { if (held?.id !== e.pointerId) return; const { far, at } = held; held = undefined; if (e.timeStamp - at > 80) speed = 0; if (e.type === 'pointerup' && far < 9 && scene) { speed = 0; const spot = within(page, e.clientX, e.clientY), q = whoIsAt(scene, spot.x, spot.y); if (q) tap(q.s); } };
  touch.addEventListener('pointerup', let_go); touch.addEventListener('pointercancel', let_go);
  touch.addEventListener('wheel', e => { scroll = hold(scroll + e.deltaX + e.deltaY); aim = undefined; }, { passive: true });
  slide.addEventListener('input', () => { aim = undefined; speed = 0; settled = true; scroll = hold(+slide.value / 1000 * plan.wide - stage.page.w / 2); });
  slide.addEventListener('change', () => { const q = nearestTo(plan.people, scroll + stage.page.w / 2); if (q) o.tell(lineOf(q.s)); });

  function tap(s: Sleeper): void { stirred.set(s.id, clock); if (which === 'week') { o.tell(say('adding')); hint = { text: say('adding'), at: clock }; return; } begin(s); }
  let hint: { text: string; at: number } | undefined;
  const lineOf = (s: Sleeper): string => (s.id === me?.id ? say('oneYou', { k: s.rank, n: Math.floor(s.metres) }) : say('one', { k: s.rank, n: Math.floor(s.metres), name: nameText(lang, s.name) }));

  async function fetch(w: Which, turn: number): Promise<void> {
    const old = board.last(w); if (old) take(w, turn, old, undefined); const [a, near, name] = await Promise.all([board.list(w), w === 'tonight' && !board.best ? undefined : board.around(w), board.name()]); mine = name; take(w, turn, a, near); // around: only for somebody who may be on it
  }
  function take(w: Which, turn: number, a: Awaited<ReturnType<Board['list']>>, near: Awaited<ReturnType<Board['around']>>): void {
    if (turn !== asked || w !== which || !page.isConnected) return; if (!a) { state = 'away'; made = ''; return; }
    let all = new Map<string, Sleeper>(); for (const s of [...a.along, ...a.top, ...(near?.around ?? [])]) all.set(s.id, s); const { id } = board; let him = (near?.rank ? near.around.find(s => s.rank === near.rank) : undefined) ?? (id ? all.get(id) : undefined); out = Math.max(a.out, near?.out ?? 0, all.size);
    const nights = o.nights().map(m => m ?? 0), own = w === 'tonight' ? board.best?.metres ?? 0 : w === 'week' ? nights.reduce((p, m) => p + m, 0) : Math.max(...nights); // the phone knows of a walk some seconds before the week and for ever do
    if (id && own > (him?.metres ?? 0) + 0.011 && all.size >= out) { him = { by: board.best?.by ?? 'kerb', rank: 0, ...him, id, name: mine, metres: Math.floor(own * 100) / 100 }; all.set(id, him); all = new Map([...all.values()].sort((p, q) => q.metres - p.metres).map((s, i) => [s.id, { ...s, rank: i + 1 }])); him = all.get(id); out = all.size; }
    me = him && { ...him, name: mine }; if (me) all.set(me.id, me); list = [...all.values()]; state = 'here'; made = ''; 
  }
  function go(w: Which): void {
    leave(); which = w; page.dataset.which = w; list = []; me = undefined; out = 0; state = 'counting'; scroll = 0; aim = undefined; speed = 0; made = ''; settled = false; tabs.forEach((b, i) => { const on = WHICH[i] === w; b.setAttribute('aria-selected', String(on)); b.classList.toggle('chosen', on); }); void fetch(w, ++asked); say2();
  }
  /** What the page itself says, on a slip of its own under the doors. */
  function say2(): void {
    const left = board.ends - Date.now(), hours = left > 3_600_000 ? say('hours', { n: Math.round(left / 3_600_000) }) : say('minutes', { n: Math.max(1, Math.round(left / 60_000)) }), week = o.nights().reduce<number>((a, m) => a + (m ?? 0), 0);
    const first = state === 'counting' ? say('counting') : state === 'away' ? say('away') : !out ? say('empty') : me ? (out === 1 ? say('placeAlone') : say('place', { k: me.rank, n: out })) : which === 'tonight' ? (out === 1 ? say('outOne') : say('out', { n: out })) : say(which === 'week' ? 'weekHow' : 'everHow');
    const second = state === 'away' ? '' : which === 'tonight' ? hours : which === 'week' ? (week ? say('weekYours', { n: Math.floor(week) }) : '') : me ? say('everHow') : ''; small.textContent = second; if (words.dataset.said !== first + second) { words.dataset.said = first + second; words.replaceChildren(first, ...(second ? [small] : [])); }
  }
  function build(): void { // everybody gets his place
    const { w, h, ground, safeBottom } = stage.page, u = Math.min(1.12, Math.max(0.86, w / 390)), key = `${which}${state}${w}x${h}${safeBottom}${list.length}${me?.rank}${me?.metres}`; if (key === made) return; made = key;
    const at = scene && plan.people.length ? nearestTo(plan.people, scroll + w / 2) : undefined, off = at ? scroll - at.x : 0; plan = along(which, list, out, { half: halfOf(w, which), slip: 78 * u, single: rowsOf(h, ground, safeBottom).single, tall: isTall(which), unit: u }, me?.rank);
    const same = at && plan.people.find(q => q.s.id === at.s.id); if (same) scroll = hold(same.x + off); if (!settled && state === 'here' && list.length) { settled = true; to(me ? 'me' : 'gate', 'once'); }
    if (state === 'here') { plain.replaceChildren(...[...plan.people].reverse().map(q => el('li', '', which === 'week' ? lineOf(q.s) : button(`${lineOf(q.s)} ${say('watch')}`, '', () => begin(q.s))))); } else plain.replaceChildren();
    say2(); const s = slide.getBoundingClientRect(), from = within(page, s.left, s.top + s.height / 2); slot = { x: from.x + 12, y: from.y + 5, w: s.width / from.k - 24 }; top = within(page, 0, words.getBoundingClientRect().bottom).y;
  }
  let slot = { x: 0, y: 0, w: 0 }, top = 0;

  // ---------- how somebody fell ----------
  function begin(who: Sleeper): void {
    const run = shown = { who, t: 0, owed: 0 } as NonNullable<typeof shown>; film.hidden = false; page.classList.add('showing'); title.replaceChildren(...halves(lang, who.name).flatMap((t, i) => (i ? [' ', t] : [t])), el('b', '', say('metres', { n: Math.floor(who.metres) }))); line.textContent = say('getsUp'); feet.classList.add('waits'); o.tell(`${nameText(lang, who.name)}. ${say('getsUp')}`); o.playing(undefined); for (const e of [head, touch, plain, foot]) e.inert = true; away.inert = false; head.inert = false; bar.inert = true; away.focus({ preventScroll: true });
    void board.watch(which, who).then(a => { if (shown !== run) return; if (!a) { line.textContent = say('forgot'); o.tell(say('forgot')); feet.classList.remove('waits'); return; } run.show = a.show; run.by = a.seen.by; });
  }
  function leave(): void { if (!shown) return; stirred.set(shown.who.id, clock); shown = undefined; film.hidden = true; page.classList.remove('showing'); o.playing(undefined); for (const e of [head, touch, plain, foot, bar]) e.inert = false; }
  function back(): boolean { if (!shown) return false; const { who } = shown; leave(); const q = plan.people.find(z => z.s.id === who.id); if (q && Math.abs(q.x - scroll - stage.page.w / 2) > stage.page.w * 0.4) to(who, 'once'); return true; }
  const holeOf = ({ w, h, ground, safeTop, safeBottom }: Page): { x: number; y: number; w: number; h: number } => ({ x: 12, y: safeTop + 74, w: w - 24, h: Math.max(ground + 70, h - safeBottom - 104) - safeTop - 74 });
  function playOn(dt: number, look: Look): boolean {
    const s = shown!, show = s.show; if (!show) return false;
    if (!show.ready) { const until = performance.now() + 9; while (!show.ready && performance.now() < until) show.work(40); if (!show.ready) return false; }
    if (!s.t) { line.textContent = ''; o.playing({ view: () => show.view(1), events: () => show.drainEvents() }); }
    s.t += dt; s.owed = Math.min(s.owed + dt, 0.1); while (s.owed >= STEP) { show.step(); s.owed -= STEP; }
    if (show.over && s.fell === undefined) { s.fell = s.t; feet.classList.remove('waits'); const why = `fall.${s.by ?? s.who.by}.1`; if (isTextKey(why)) o.tell(one(why)); }
    const since = s.fell === undefined ? undefined : s.t - s.fell; stage.draw(show.view(s.owed / STEP), look, (ctx, p) => tornFrame(ctx, p, holeOf(p), Math.min(1, (s.t + 0.3) / 10), since, o.calm())); return true;
  }

  go(start);
  return {
    get which() { return which; }, get showing() { return !!shown; }, get scene() { return scene; }, back, go, to,
    watch(id) { const q = plan.people.find(z => z.s.id === id); if (q) begin(q.s); },
    paint(now) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; clock += dt; const calm = o.calm(), look: Look = { calm, lang, tr: one }, { w, h, ground, safeTop, safeBottom, dpr } = stage.page; build();
      if (shown && playOn(dt, look)) return;
      if (aim !== undefined) { scroll += (aim - scroll) * (1 - Math.exp(-dt * 8)); if (Math.abs(aim - scroll) < 0.6) { scroll = aim; aim = undefined; } } else if (!held) { scroll += speed * dt; speed *= Math.exp(-dt * 2.1); if (Math.abs(speed) < 4) speed = 0; const free = hold(scroll); if (free !== scroll) { speed = 0; scroll = free + (scroll - free) * Math.exp(-dt * 12); if (Math.abs(scroll - free) < 0.5) scroll = free; } }
      if (document.activeElement !== slide || !slide.matches(':active')) { const at = String(Math.round(1000 * (scroll + w / 2) / Math.max(1, plan.wide))); if (slide.value !== at) { slide.value = at; const q = nearestTo(plan.people, scroll + w / 2); if (q) slide.setAttribute('aria-valuetext', lineOf(q.s)); } }
      if (clock - eyed > 3) eyes += ((me ? ((plan.people.find(q => q.s.id === me!.id)?.x ?? 0) - scroll) / w : 0.4) - eyes) * Math.min(1, dt * 2);
      setTop(safeTop); const streetW = 6.2, camX = 40 + scroll / (w / streetW);
      scene = { which, t: clock, calm, lang, w, h, ground, safeBottom, dpr, scroll, along: plan, me: me?.id, name: s => halves(lang, s.name), say: (key, n) => say(key, { n: n ?? 0 }), left: Math.min(1, Math.max(0, (board.ends - Date.now()) / NIGHT)), nights: o.nights(), today: o.today(), days: say('nights'), top, quiet: state !== 'counting', stirs: id => clock - (stirred.get(id) ?? -9) < 1.6, slide: shown ? undefined : slot };
      const s = scene; stage.draw(bare(which, clock, camX, streetW, Math.min(1.4, Math.max(-0.4, eyes))), look, (ctx, p) => { drawStreet(ctx, s); if (shown) tornFrame(ctx, p, holeOf(p), 0, undefined, calm); });
      if (hint && clock - hint.at < 2.4) { if (words.dataset.said !== hint.text) { words.dataset.said = hint.text; words.replaceChildren(hint.text); } } else if (hint) { hint = undefined; say2(); }
    },
  };
}

/** The door plate: what the street calls him, and what leaves the phone. first: he has not been through the gate yet. */
export interface PlateParts { board: Board; lang(): Lang; calm(): boolean; dpr(): number; first: boolean; on: boolean; tell(text: string): void; head: HTMLElement; done(): void; turn(on: boolean): void; forgotten(): void; hic(): void }
export function openPlate(page: HTMLElement, o: PlateParts): void {
  const lang = o.lang(), say = (key: StreetKey): string => streetText(lang, key), W = Math.min(330, page.clientWidth - 36), H = 158, a = el('span'), b = el('span'), name = el('p', 'name', a, b), plate = el('div', 'plate', doorPlate(W, H, o.dpr()), name); plate.style.width = `${W}px`; plate.style.height = `${H}px`; name.setAttribute('aria-live', 'polite');
  const button = (label: string, className: string, onTap: () => void): HTMLButtonElement => { const q = el('button', className, label); q.type = 'button'; q.addEventListener('click', onTap); return q; };
  let turn = 0; const write = (n: readonly [number, number]): void => { [a.textContent, b.textContent] = halves(lang, n); };
  void o.board.name().then(n => { if (!turn) write(n); });
  async function roll(): Promise<void> { // both wheels go round, and each stops with a hiccup
    const mine = ++turn, n = await o.board.rename(); o.hic(); if (o.calm()) { write(n); return; }
    name.setAttribute('aria-live', 'off'); const from = performance.now(), ends = [520, 900], wheels = [a, b]; wheels.forEach(q => { q.classList.add('rolls'); q.classList.remove('stops'); }); let ticked = 0;
    const tick = (): void => { if (mine !== turn || !page.isConnected) return; const t = performance.now() - from; if (t - ticked > 62) { ticked = t; const r = [Math.floor(Math.random() * 64), Math.floor(Math.random() * 64)] as const, w = halves(lang, r); if (t < ends[0]!) a.textContent = w[0]; if (t < ends[1]!) b.textContent = w[1]; } wheels.forEach((q, i) => { if (t >= ends[i]! && q.classList.contains('rolls')) { q.classList.remove('rolls'); q.classList.add('stops'); q.textContent = halves(lang, n)[i]!; if (i) { o.hic(); name.setAttribute('aria-live', 'polite'); o.tell(nameText(lang, n)); } } }); if (t < ends[1]!) requestAnimationFrame(tick); }; tick();
  }
  const again = button(say('notMe'), 'roll', () => void roll()), sent = el('p', 'sent', say('sent')), parts: Node[] = [o.head, el('div', 'door-front', el('p', 'over', say(o.first ? 'plate' : 'plateAgain')), plate, again, sent)];
  if (o.first) parts.push(el('footer', '', button(say('me'), 'big', o.done)));
  else {
    const on = el('b', o.on ? 'on' : 'off', translate(lang, o.on ? 'on' : 'off')), row = el('button', 'row', el('span', '', say('shown')), on); row.type = 'button'; row.setAttribute('role', 'switch'); row.setAttribute('aria-checked', String(o.on)); row.addEventListener('click', () => o.turn(!o.on));
    let sure = false; const forget = button(say('forget'), 'row forget', () => { if (!sure) { sure = true; forget.textContent = say('forgetSure'); forget.classList.add('sure'); return; } forget.disabled = true; void o.board.forget().then(ok => { sure = false; forget.disabled = false; forget.classList.remove('sure'); forget.textContent = say(ok ? 'forgotten' : 'notForgotten'); o.tell(forget.textContent); if (ok) { o.forgotten(); void o.board.name().then(write); } }); });
    parts.push(el('div', 'rows plain', row, forget));
  }
  page.replaceChildren(...parts);
}
