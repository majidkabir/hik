// The page at majidkabir.github.io/hik: the street as far as anybody has walked, and who is out tonight. Built by tools/site-build.mjs into store/site/site.js.
import { nameText } from '../src/content/sleepers';
declare const THINGS: [id: string, at: number, en: string, da: string, fa: string][], RULES_NOW: number;
type Lang = 'en' | 'da' | 'fa'; interface One { name: [number, number]; metres: number; rank: number }
const BOARD = 'https://hik-board.majidkabir.workers.dev/v1/list/', $ = <T extends HTMLElement>(q: string): T => document.querySelector<T>(q)!, LANGS: Lang[] = ['en', 'da', 'fa'];
const SAY = {
  m: ['{n} m', '{n} m', '{n} متر'],
  here: ['{name} got this far. Nobody has been further.', '{name} nåede hertil. Længere har ingen været.', '{name} تا اینجا اومد. از این جلوتر هیچ‌کس نرفته.'],
  next: ['Something stands here. Nobody has seen it yet.', 'Her står noget. Ingen har set det endnu.', 'اینجا یه چیزی هست. هنوز هیچ‌کس ندیدتش.'],
  end: ['And then the street goes on.', 'Og så går vejen videre.', 'بعدش هم کوچه ادامه داره.'],
  none: ['Nobody is out yet. Tonight\'s street is all yours.', 'Der er ingen ude endnu. Hele vejen er din.', 'هنوز کسی بیرون نیست. کوچه‌ی امشب مال خودته.'],
  quiet: ['The street isn\'t answering right now. He is still walking, though.', 'Vejen svarer ikke lige nu. Men han går stadig.', 'کوچه الان جواب نمی‌ده. ولی هیک هنوز داره راه می‌ره.'],
  more: ['and {n} more', 'og {n} til', 'و {n} نفر دیگه'],
  until: ['New street at {n}.', 'Ny vej kl. {n}.', 'کوچه‌ی بعدی ساعت {n} میاد.'],
} satisfies Record<string, [string, string, string]>;
const store = { get: (): string | null => { try { return localStorage.getItem('hik-page'); } catch { return null; } }, set: (l: string): void => { try { localStorage.setItem('hik-page', l); } catch { /* not kept, then */ } } };
let lang: Lang = LANGS.find(l => location.hash === `#${l}`) ?? LANGS.find(l => l === store.get()) ?? LANGS.find(l => l === (navigator.language || 'en').slice(0, 2)) ?? 'en';
const digits = (s: string): string => (lang === 'fa' ? s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]!) : s);
const num = (n: number): string => digits(Math.floor(n).toLocaleString(lang === 'da' ? 'da-DK' : 'en-GB').replace(',', lang === 'fa' ? '٬' : ','));
const say = (k: keyof typeof SAY, q: Record<string, string> = {}): string => SAY[k][LANGS.indexOf(lang)]!.replace(/\{(\w+)\}/g, (_, n: string) => q[n] ?? '');
const make = (tag: string, cls = '', text = ''): HTMLElement => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

let far: One = { name: [38, 10], metres: 623, rank: 1 }, tonight: { top: One[]; out: number; ends: number } | null | undefined;
const strip = $('#strip'), counter = $('#metres');
function street(): void {
  const at = strip.scrollLeft; strip.replaceChildren(); let shown = 0, unseen = 0;
  const flag = (): void => { const f = make('div', 'flag'); f.append(make('b', '', say('m', { n: num(far.metres) })), make('p', '', say('here', { name: nameText(lang, far.name) }))); f.dir = lang === 'fa' ? 'rtl' : 'ltr'; f.dataset.at = String(far.metres); strip.append(f); };
  let flagged = false;
  for (const [id, from, ...names] of THINGS) {
    const seen = from <= far.metres; if (!seen && !flagged) { flag(); flagged = true; }
    const f = make('figure', seen ? '' : 'unseen'), c = make('figcaption'); f.dataset.at = String(from); c.dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (seen) { const i = new Image(600, 431); i.loading = shown++ < 4 ? 'eager' : 'lazy'; i.src = `street/${id}.webp`; i.alt = ''; f.append(i); c.append(make('b', '', say('m', { n: num(from) })), ` ${names[LANGS.indexOf(lang)]}`); }
    else { f.append(make('span', '', lang === 'fa' ? '؟' : '?')); c.append(make('b', '', say('m', { n: num(from) }))); if (!unseen++) c.append(` ${say('next')}`); }
    f.append(c); strip.append(f);
  }
  if (!flagged) flag(); const e = make('div', 'flag on'); e.append(make('p', '', say('end'))); e.dir = lang === 'fa' ? 'rtl' : 'ltr'; strip.append(e); strip.scrollLeft = at;
  for (const n of document.querySelectorAll('[data-count]')) n.textContent = digits(String(THINGS.length)); walked();
}
function walked(): void { // the metres walk along with you
  const x = strip.scrollLeft + strip.clientWidth * 0.4, all = [...strip.children].filter((e): e is HTMLElement => !!(e as HTMLElement).dataset.at); let m = 0;
  for (let i = 0; i < all.length; i++) { const a = all[i]!, b = all[i + 1]; if (a.offsetLeft > x) break; const l = +a.dataset.at!; m = b ? l + (+b.dataset.at! - l) * Math.min(1, (x - a.offsetLeft) / Math.max(1, b.offsetLeft - a.offsetLeft)) : l; }
  counter.textContent = say('m', { n: num(m) });
}
function board(): void {
  const l = $('#tonight'); l.replaceChildren(); const until = $('#until'); until.textContent = '';
  if (tonight === undefined) return; if (tonight === null) { l.append(make('li', 'none', say('quiet'))); return; }
  until.textContent = say('until', { n: digits(new Date(tonight.ends).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) });
  if (!tonight.top.length) l.append(make('li', 'none', say('none')));
  for (const s of tonight.top.slice(0, 5)) { const li = make('li'); li.append(make('i', '', digits(String(s.rank))), make('span', '', nameText(lang, s.name)), make('b', '', say('m', { n: num(s.metres) }))); l.append(li); }
  if (tonight.out > 5) l.append(make('li', 'none', say('more', { n: digits(String(tonight.out - 5)) })));
}
function speak(l: Lang, chosen = false): void {
  lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'fa' ? 'rtl' : 'ltr'; if (chosen) store.set(l);
  for (const b of document.querySelectorAll<HTMLElement>('[data-to]')) b.setAttribute('aria-pressed', String(b.dataset.to === l)); street(); board();
}
const ask = async <T>(what: string): Promise<T | undefined> => { try { const r = await fetch(BOARD + what); return r.ok ? await r.json() as T : undefined; } catch { return undefined; } };
type Answer = { top: One[]; out: number; ends: number };
void ask<Answer>('ever').then(a => { const best = a?.top?.[0]; if (best && best.metres > 0) { far = best; street(); } });
void (async () => { let a: Answer | undefined; for (let r = RULES_NOW; r > 0 && !a?.top?.length; r--) a = (await ask<Answer>(`tonight/${r}`)) ?? a; tonight = a?.top ? a : null; board(); })();

for (const b of document.querySelectorAll<HTMLElement>('[data-to]')) b.addEventListener('click', () => speak(b.dataset.to as Lang, true));
for (const b of document.querySelectorAll<HTMLElement>('[data-go]')) b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.go! * strip.clientWidth * 0.8, behavior: calm.matches ? 'auto' : 'smooth' }));
let due = 0; strip.addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; walked(); }); }, { passive: true });
const calm = matchMedia('(prefers-reduced-motion: reduce)');
// The films only run while somebody can see them; the game that plays itself is only fetched where there is room for a phone.
const watch = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) { if (target instanceof HTMLVideoElement) { if (isIntersecting && !calm.matches) void target.play().catch(() => {}); else target.pause(); } else if (isIntersecting && target instanceof HTMLIFrameElement && !target.src) target.src = target.dataset.src!; } }, { rootMargin: '120px' });
for (const v of document.querySelectorAll('video')) { v.muted = true; watch.observe(v); }
{ const f = document.querySelector('iframe'); if (f && matchMedia('(min-width: 60rem)').matches && !calm.matches) watch.observe(f); }
speak(lang);
if (LANGS.some(l => `#${l}` === location.hash)) $('#help').scrollIntoView(); // the shops link to the help in their own language
