// Sending the record (docs/V12.md B): what is written on it, the number in the link, the flag, the picture, and where the button is.
import { beforeAll, describe, expect, it } from 'vitest';
import type { GameView, Lang } from '../src/contract';
import { createBeat, readBeat } from '../src/app/beat';
import { keep, load } from '../src/app/saves';
import { boastSpot, POST } from '../src/art/boast';
import { settle, settled } from '../src/art/ring';
import { culpritOf, ringOf } from '../src/art/ring';
import type { Cam } from '../src/art/ground';
import { SIZE, SOFT, WEDDING } from '../src/core/tuning';
import { layout, learnPersian } from '../src/art/lettering';
import { drawRecord, RECORD_SIZE, scenesFor, sceneOf, signature, WHERE } from '../src/art/record';
import type { Ctx } from '../src/art/pen';
import { fillIn, LINK, lineOf, linesFor, MOST, RECORD, shareText } from '../src/content/record';
import { persianDigits } from '../src/content/strings';
import { emptyStreet, hold, pass, put, until } from './play';

const LANGS: Lang[] = ['en', 'da', 'fa'], NUMBERS = [1, 7, 10, 48, 50, 99, 100, 149, 150, 270, 299, 300, 330, 397, 599, 600, 888, 999, 1000, 1204, 9999, 10000, 99999];
const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
const all = (lang: Lang): string[] => [RECORD[lang].caption, RECORD[lang].dare, RECORD[lang].share, ...linesFor(lang).map(l => l.text)];
beforeAll(learnPersian);

describe('the lines', () => {
  it('are at least 40 in each language, none twice, and there are always several to choose from', () => {
    for (const lang of LANGS) {
      const list = linesFor(lang); expect(list.length, lang).toBeGreaterThanOrEqual(40); expect(new Set(list.map(l => l.text)).size, lang).toBe(list.length);
      for (const l of list) { expect(l.text, lang).not.toBe(''); expect(l.from, l.text).toBeLessThanOrEqual(l.to); }
      for (let n = 1; n < 3000; n++) expect(list.filter(l => n >= l.from && n <= l.to && l.from > 1 || (n < 50 && l.to < 50)).length, `${lang} ${n}`).toBeGreaterThanOrEqual(n < 20 ? 3 : 5);
    }
  });
  it('are dry: nobody shouts, and nothing in them is about drinking', () => {
    for (const lang of LANGS) for (const t of all(lang)) { expect(t).not.toContain('!'); expect(t).not.toMatch(/drunk|beer|drink|pub|fuld|øl|drikke|værtshus|مست|آبجو|مشروب/i); expect(t.replace(/[\d۰-۹{}.,]/g, '').trim(), t).not.toBe(''); }
  });
  it('compare with real things only where that is true', () => {
    const real: [Lang, RegExp, number][] = [['en', /100 metres/, 100], ['en', /105 m/, 105], ['en', /Titanic/, 269], ['en', /Eiffel/, 330], ['en', /lap is 400/, 400], ['en', /828 m/, 828], ['en', /a mile\./, 1609.344], ['en', /After a kilometre/, 999],
      ['da', /^100 meter/, 100], ['da', /105 m/, 105], ['da', /Rundetårn/, 210], ['da', /Eiffel/, 330], ['da', /400 m/, 400], ['da', /828 m/, 828], ['da', /1,1 km/, 1100], ['da', /Efter en kilometer/, 999],
      ['fa', /آزادی/, 45], ['fa', /دوی صد متر/, 100], ['fa', /۱۰۵/, 105], ['fa', /ایفل/, 330], ['fa', /میلاد/, 435], ['fa', /۸۲۸/, 828]];
    for (const [lang, what, metres] of real) { const l = linesFor(lang).filter(q => what.test(q.text)); expect(l, String(what)).toHaveLength(1); expect(l[0]!.from, l[0]!.text).toBeGreaterThan(metres); }
    const street = linesFor('fa').find(l => /ولیعصر/.test(l.text))!; expect(street.to).toBeLessThan(17000); // it is longer than that
    for (const lang of LANGS) for (const l of linesFor(lang)) {
      if (/\d{2,}|[۰-۹]{2,}/.test(l.text) && l.from !== l.to) expect(real.some(([q, w]) => q === lang && w.test(l.text)), `not checked: ${l.text}`).toBe(true);
      if (/four digits|fire cifre|چهار رقمی/i.test(l.text)) expect([l.from, l.to]).toEqual([1000, 9999]);
    }
  });
  it('do their sums', () => {
    expect(fillIn('en', 'There and back is {both} m.', 397)).toBe('There and back is 794 m.'); expect(fillIn('fa', '{both}', 888)).toBe('۱۷۷۶');
    for (const lang of LANGS) for (const n of NUMBERS) for (let turn = 0; turn < 20; turn++) { const t = lineOf(lang, n, turn); expect(t).not.toMatch(/[{}]|undefined/); expect(lineOf(lang, n, turn)).toBe(t); }
  });
  it('are another one when asked, until all have been said', () => { for (const lang of LANGS) { const n = linesFor(lang).filter(l => 397 >= l.from && 397 <= l.to).length; expect(new Set(Array.from({ length: n }, (_, i) => lineOf(lang, 397, i))).size).toBe(n); } });
  it('are spelt in Persian as everything else is', () => {
    for (const t of all('fa')) { const fa = t.replace(/\{\w+\}/g, '۷'); expect(fa).toMatch(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء۰-۹ \u200c.:،؟]+$/); expect(fa).not.toMatch(/^[\u200c ]|[\u200c ]$| {2}|[^\u0621-\u06cc]\u200c|\u200c[^\u0621-\u06cc]|[ادذرزژوآ]\u200c| [.:،؟]|[.:،؟][^ ]/); expect(fa).not.toMatch(/(^| )(ن?می|بی|ها|های|هام|تر|ترین|خان) /); }
  });
  it('fit under the picture in two rows that can be read', () => { for (const lang of LANGS) for (const l of linesFor(lang)) expect(layout(fillIn(lang, l.text, 1204), 19, { weight: 0.115, maxWidth: 316, lineHeight: 1.02 }).lines.length, l.text).toBeLessThanOrEqual(2); });
});

describe('the number in the link', () => {
  it('goes along with the words', () => {
    expect(shareText('en', 397)).toBe('I went 397 m past my own front door. Miss it by more: https://majidkabir.github.io/hik/play/?beat=397');
    for (const lang of LANGS) { const t = shareText(lang, 1204); expect(t).toContain(lang === 'fa' ? persianDigits('1204') : '1204'); expect(t).not.toContain('\n'); expect(readBeat(new URL(t.slice(t.indexOf('https'))).searchParams.get('beat'))).toBe(1204); }
  });
  it('is a whole number from 1 to 99999, or nothing', () => {
    expect(readBeat('1')).toBe(1); expect(readBeat('397')).toBe(397); expect(readBeat(String(MOST))).toBe(MOST);
    for (const bad of [null, '', '0', '-5', '1.5', '1e3', '100000', '007', ' 7', '7 ', '+7', 'NaN', '۳۹۷', '<b>', '0x10']) expect(readBeat(bad), String(bad)).toBeUndefined();
  });
  it('is kept until it is passed, in saves of every version', () => {
    const s = store(), save = load(s); save.beat = 397; keep(save, s); expect(load(s).beat).toBe(397); save.beat = undefined; keep(save, s); expect(load(s).beat).toBeUndefined();
    for (const beat of [0, -1, 1.5, 100000, '397', null, {}]) expect(load(store(JSON.stringify({ version: 1, best: 212, beat }))).beat, String(beat)).toBeUndefined();
    const old = load(store(JSON.stringify({ version: 1, best: 212, lost: { name: 'Sofie', walks: [] } }))); expect(old.beat).toBeUndefined(); expect(old.progress.best).toBe(212); expect(old.lost?.name).toBe('Sofie');
  });
});

describe('the flag', () => {
  const view = (o: Partial<GameView>): GameView => ({ seed: 1, t: 0, dist: 0, hik: {}, ...o }) as GameView;
  it('is passed once, one whole metre further on, and is gone with the next walk', () => {
    const save: { beat?: number } = { beat: 30 }, told: number[] = [], b = createBeat(save, n => told.push(n));
    expect(b.look(view({ dist: 12 }), true).beat).toEqual({ n: 30 }); expect(b.look(view({ dist: 30.9, t: 9 }), true).beat).toEqual({ n: 30 }); expect(told).toEqual([]); // the same is not more
    expect(b.look(view({ dist: 31, t: 10 }), true).beat).toEqual({ n: 30, since: 0 }); expect(save.beat).toBeUndefined(); expect(b.look(view({ dist: 34, t: 11 }), true).beat).toEqual({ n: 30, since: 1 }); expect(told).toEqual([30]);
    expect(b.look(view({ seed: 2 }), true).beat).toBeUndefined();
  });
  it('does not count when nobody has touched, or when he has fallen', () => {
    const save: { beat?: number } = { beat: 30 }, b = createBeat(save, () => { throw new Error('no'); }); expect(b.look(view({ dist: 40 }), false).beat).toEqual({ n: 30 }); expect(b.look(view({ dist: 40, hik: { fall: { kind: 'trip', t: 0, by: 'bin' } } as GameView['hik'] }), true).beat).toEqual({ n: 30 });
  });
  it('changes nothing in the street', () => {
    const walk = (beat?: number): string => { const g = emptyStreet(80), b = createBeat({ beat }, () => {}); hold(g, 0.5); let out = ''; for (let i = 0; i < 20; i++) { pass(g, 0.2); const v = b.look(g.view(), true); out += JSON.stringify([v.hik, v.obstacles, v.camX, v.dist]); } return out; };
    expect(walk(82)).toBe(walk());
  });
});

describe('the picture', () => {
  it('has at least 8 scenes, several for every number, and shows all of them in turn', () => {
    expect(new Set(NUMBERS.flatMap(scenesFor)).size).toBeGreaterThanOrEqual(8);
    for (const n of NUMBERS) { const list = scenesFor(n); expect(list.length, String(n)).toBeGreaterThanOrEqual(4); expect(new Set(list.map((_, i) => sceneOf(n, i)))).toEqual(new Set(list)); expect(sceneOf(n)).toBe(sceneOf(n)); }
    expect(new Set(Array.from({ length: 200 }, (_, i) => sceneOf(300 + i))).size).toBeGreaterThanOrEqual(8);
  });
  it('says where to play, for chats that keep only the picture: beside the name, whole, from the left in every language', () => {
    expect(LINK).toContain(WHERE); for (const title of ['Hik', 'هیک']) { const [a, b] = signature({ title }), at = a!.text === WHERE ? a! : b!; expect([a!.text, b!.text].sort()).toEqual([title, WHERE].sort()); expect(a!.x).toBeGreaterThan(8); expect(b!.x).toBeGreaterThan(a!.x + a!.w + 6); expect(b!.x + b!.w).toBeLessThan(RECORD_SIZE.w - 8); expect(at.size * 3).toBeGreaterThanOrEqual(40); }
  });
  it('has the whole number on the paper, with hands and feet, for 1 to 5 figures, in every scene and language', () => {
    let fills = 0; const ctx = new Proxy({} as Record<string, unknown>, { get: (o, k) => (k === 'getTransform' ? () => ({ a: 9, b: 0, c: 0, d: 9, e: 0, f: 0 }) : k === 'fill' ? () => { fills++; } : k in o ? o[k as string] : () => ({})), set: (o, k, v) => { o[k as string] = v; return true; } }) as unknown as Ctx;
    for (const lang of LANGS) for (const n of [1, 7, 8, 10, 48, 77, 99, 100, 397, 777, 888, 999, 1000, 1204, 8888, 10000, 34567, 88888, 99999]) for (const scene of scenesFor(n)) { fills = 0; const where = drawRecord(ctx, { n, lang, turn: 0, caption: RECORD[lang].caption, dare: RECORD[lang].dare, line: lineOf(lang, n), title: 'Hik', hik: 'HIK' }, scene); const what = `${lang} ${n} ${scene}`; expect(fills, what).toBeGreaterThan(60); expect(where, what).toHaveLength(String(n).length);
      for (const q of where) { expect(q.left, what).toBeGreaterThanOrEqual(7.5); expect(q.right, what).toBeLessThanOrEqual(RECORD_SIZE.w - 7.5); expect(q.top, what).toBeGreaterThan(4); expect(q.bottom, what).toBeLessThan(322); } }
  });
});

describe('the button after a fall', () => {
  function fallen(t: number): GameView { const g = emptyStreet(80); g.run.touched = true; put(g, 'bin', g.run.body.x + 0.8); until(g, () => !!g.run.fallen); pass(g, t); return g.view(); }
  it('is not in the way of "again": not there at once, and not to be touched until it could be read', () => {
    const size = { w: 390, h: 844 }; expect(boastSpot(fallen(0.55), size, 603, 397, false)).toBeUndefined(); expect(boastSpot(fallen(1), size, 603, 397, false)?.touch).toBe(false); expect(boastSpot(fallen(1.6), size, 603, 397, false)?.touch).toBe(true);
  });
  const SCREENS = [[320, 568], [360, 640], [390, 844], [430, 932], [820, 1180]] as const;
  it('leaves the red ring free, and what is in it, whatever it was, on every screen, with and without her list', () => {
    for (const by of (Object.keys(SIZE) as (keyof typeof SIZE)[]).filter(id => !SOFT.includes(id)) /* what he never bumps into never ends a walk */) for (const off of [-0.2, 0.3, 0.7]) for (const streetW of [5.8, 6.8]) for (const list of [true, false]) {
      const x = 90, v = { t: 9, camX: x - 0.14 * streetW, streetW, tonight: undefined, wishes: list ? [{ id: 'lid' }] : undefined, hik: { x, y: 0, fall: { kind: 'trip', t: 2, by } }, obstacles: [{ id: by, x: x + off - (by === 'wedding' ? WEDDING.cake.at : 0) /* it is the cake at its end that he runs into */, ...SIZE[by], ...(by === 'drone' ? { w: 0.8 } : {}) /* the picture of it: its size is how far it goes with him */ }] } as unknown as GameView;
      for (const [w, h] of SCREENS) for (const fresh of [false, true]) {
        const ground = Math.round(h * 0.715), at = boastSpot(v, { w, h }, ground, 397, fresh)!, q = ringOf(culpritOf(v)!, { w, h, ground, ppm: w / streetW, camX: v.camX } as Cam, 0.14 * w), what = `${by} ${off} ${streetW} ${w} ${fresh} ${list} ${JSON.stringify(at)}`;
        expect(at.x >= q.x + q.rx || at.x + at.w <= q.x - q.rx || at.y + at.h <= q.y - q.ry || at.y >= q.y + q.ry, what).toBe(true);
        expect(at.y + at.h, what).toBeLessThan(ground); expect(at.x, what).toBeGreaterThanOrEqual(0); expect(at.x + at.w, what).toBeLessThanOrEqual(w); expect(at.h, what).toBeGreaterThanOrEqual(44); expect(at.w, what).toBeGreaterThanOrEqual(90);
      }
    }
  });
  it('does not lie across the post of the lamp that he met', () => {
    for (const [w, h] of [[360, 640], [390, 844], [430, 932]] as const) for (const fresh of [false, true]) for (const off of [0.3, 0.7]) {
      const x = 90, streetW = 6.8, v = { t: 9, camX: x - 0.14 * streetW, streetW, tonight: undefined, wishes: [{ id: 'lid' }], hik: { x, y: 0, fall: { kind: 'bonk', t: 2, by: 'lamp' } }, obstacles: [{ id: 'lamp', x: x + off, ...SIZE.lamp }] } as unknown as GameView;
      const ground = Math.round(h * 0.715), at = boastSpot(v, { w, h }, ground, 397, fresh)!, post = (x + off + POST - v.camX) * w / streetW, q = ringOf(culpritOf(v)!, { w, h, ground, ppm: w / streetW, camX: v.camX } as Cam, 0.14 * w);
      expect(at.x, `${w} ${fresh} ${off} ${JSON.stringify(at)} post ${post}`).toBeGreaterThanOrEqual(post); expect(at.x).toBeGreaterThanOrEqual(q.x + q.rx); expect(at.h).toBeGreaterThanOrEqual(44);
    }
  });
  it('after a fall he is not in the corner: the page slides until he sits where he walks, and not before the hit is over', () => {
    const a = fallen(0.1), b = fallen(1.6), at = (v: GameView): number => { const q = settle(v); return (v.hik.x + q.dx - (v.camX - q.pan)) / v.streetW; };
    expect(settle(a).pan).toBe(0); expect(settle(b).pan).toBeGreaterThan(0.2); expect(at(b)).toBeGreaterThan(0.2); expect(at(b)).toBeLessThan(0.23); expect(settled(b).camX).toBeCloseTo(b.camX - settle(b).pan);
  });
  it('is bigger after a new record', () => { const v = fallen(1.6); for (const [w, h] of SCREENS) { const ground = Math.round(h * 0.715), a = boastSpot(v, { w, h }, ground, 397, false)!, b = boastSpot(v, { w, h }, ground, 397, true)!; expect(b.w * b.h).toBeGreaterThan(a.w * a.h * 1.1); } });
});
