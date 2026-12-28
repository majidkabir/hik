// Tonight's street: what the people on it are called, and what is said about them.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Lang } from '../src/contract';
import { NAME_PARTS } from '../src/app/board-wire';
import { keep, load } from '../src/app/saves';
import { halves, NAMES, nameText, STREET_KEYS, streetText } from '../src/content/sleepers';
import { glyph, layout, learn, learnPersian, script } from '../src/art/lettering';
import { isPersian } from '../src/art/persian';

const LANGS: readonly Lang[] = ['en', 'da', 'fa'], every = (f: (a: number, b: number) => void): void => { for (let a = 0; a < NAME_PARTS[0]; a++) for (let b = 0; b < NAME_PARTS[1]; b++) f(a, b); };
/** The slip under a sleeper: one half on each line, 18 high (src/art/asleep.ts). */
const SLIP = 148, LINE = 330;
beforeAll(learnPersian);

describe('names', () => {
  it('are as many as phone and server have agreed on, and no two are the same', () => {
    expect([NAMES.who.length, NAMES.how.length]).toEqual([...NAME_PARTS]);
    for (const lang of LANGS) { const all = new Set<string>(); every((a, b) => all.add(nameText(lang, [a, b]))); expect(all.size, lang).toBe(4096); }
  });
  it('fit on their slip and on one line of a sign, all 4096 of them, in every language', async () => {
    for (const lang of LANGS) {
      await learn(lang); const wide = (t: string, size = 18): number => layout(t, size, { weight: 0.13 }).width;
      for (const part of [0, 1] as const) for (let i = 0; i < 64; i++) { const t = halves(lang, [i, i])[part]; expect(wide(t), `${lang}: ${t} ${wide(t)}`).toBeLessThanOrEqual(SLIP); }
      every((a, b) => { const t = nameText(lang, [a, b]); if (wide(t) > LINE) throw new Error(`${lang}: ${t} ${wide(t)}`); });
    }
    script.lang = 'en';
  });
  it('are a thing and how it is: the second half begins small in Danish, and no half has a stop, a space too many or a loose half space', () => {
    for (const [lang, col] of [['en', 0], ['da', 1], ['fa', 2]] as const) for (const row of [...NAMES.who, ...NAMES.how]) expect(row[col], lang).not.toMatch(/^[ \u200c]|[ \u200c]$| {2}|[,:!?]|[ادذرزژوآ]\u200c/);
    for (const [, da] of NAMES.how) expect(da[0]).toBe(da[0]!.toLowerCase());
  });
  it('can be written in his hand', () => { every((a, b) => { if (a !== b) return; for (const lang of LANGS) for (const c of nameText(lang, [a, b])) if (!/[ \u200c]/.test(c)) expect(isPersian(c) || !!glyph(c, true), `${nameText(lang, [a, b])}: ${c}`).toBe(true); }); });
  it('are never about drinking', () => { for (const row of [...NAMES.who, ...NAMES.how]) expect(row.join(' ')).not.toMatch(/beer|wine|drunk|pub|øl|\bvin\b|fuld|snaps|مست|شراب|عرق|آبجو/i); });
});
describe('what is said on tonight\'s street', () => {
  it('is there in every language, with the same gaps', () => {
    for (const key of STREET_KEYS) for (const [name, value] of [['n', 77], ['k', 77], ['name', 'سطل']] as const) {
      const gaps = LANGS.map(l => streetText(l, key, { n: '', k: '', nth: '', name: '', [name]: value }).match(/77|۷۷|سطل/g)?.length ?? 0);
      expect(streetText('da', key).length, key).toBeGreaterThan(0); expect(streetText('fa', key).length, key).toBeGreaterThan(0); if (name !== 'k') expect(new Set(gaps).size, `${key} ${name} ${gaps}`).toBe(1); else expect(gaps[1], key).toBe(gaps[2]);
    }
  });
  it('is Persian in Persian', () => {
    for (const key of STREET_KEYS) {
      const fa = streetText('fa', key, { n: 7, k: 7, name: 'سطل' });
      expect(fa, key).toMatch(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء۰-۹ \u200c.:،؟]+$/);
      expect(fa, key).not.toMatch(/^[\u200c ]|[\u200c ]$| {2}|[^\u0621-\u06cc]\u200c|\u200c[^\u0621-\u06cc]|[ادذرزژوآ]\u200c| [.:،؟]|[.:،؟][^ ]/);
      expect(fa.match(/\.(?= )/g)?.length ?? 0, key).toBeLessThanOrEqual(1);
    }
  });
  it('counts places as people do', () => { expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(k => streetText('en', 'fell', { k, n: 200 }).split(' ')[2])).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']); expect(streetText('da', 'fell', { k: 14, n: 47 })).toBe('Du er nummer 14 af 47.'); expect(streetText('fa', 'fell', { k: 14, n: 47 })).toBe('از ۴۷ نفر، نفر ۱۴ شدی.'); });
});
describe('what the save keeps of tonight\'s street', () => {
  const store = (): Storage => { let v: string | null = null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
  it('comes back as it was, and nothing is there before he has been through the gate', () => {
    const at = store(), save = load(at); expect(save.street).toBeUndefined(); for (const here of [true, false]) { save.street = { opened: true, lain: true, here, nights: [[20815, 88.5], [20816, 120]] }; keep(save, at); expect(load(at).street).toEqual(save.street); }
    save.street = { opened: true, lain: true, nights: [] }; keep(save, at); expect(load(at).street?.here).toBe(true); // from 1.11.3 or before: whoever has lain there wants to go on there save.street = { off: true, nights: [] }; keep(save, at); expect(load(at).street).toEqual({ off: true, nights: [] });
  });
  it('is not believed when somebody has written in it', () => {
    const at = store(), save = load(at); keep(save, at); const raw = JSON.parse(at.getItem('hik')!) as Record<string, unknown>; for (const nonsense of [7, 'x', { nights: 9 }, { nights: [[1], ['a', 2], [3, -4], null, [5, 1e400]], opened: 'yes' }]) { at.setItem('hik', JSON.stringify({ ...raw, tonight: nonsense })); expect(load(at).street?.nights ?? []).toEqual([]); expect(load(at).street?.opened).toBeUndefined(); }
  });
});
