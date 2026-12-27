// The Persian hand: letters that hold on to each other, digits, and nothing that cannot be drawn.
import { beforeAll, describe, expect, it } from 'vitest';
import { drawText, glyph, layout, learn, local, script, strokesOf } from '../src/art/lettering';
import { ALPHABET, isPersian, piece, pieces } from '../src/art/persian';
import { keep, load } from '../src/app/saves';
import { directionOf, wantedBy } from '../src/app/language';
import { createProgress } from '../src/core/run';
import { inkOf } from '../src/art/crew';
// @ts-ignore node's own file reader: the test runner hands a style sheet over empty, and the project has no types for node
import { readFileSync } from 'node:fs';
import { TEXT_KEYS, translate } from '../src/content/strings';

beforeAll(() => learn('fa'));
const texts = TEXT_KEYS.map(k => [k, translate('fa', k, { n: 1234567890 })] as const);
const right = (s: { p: number[] }): number => Math.max(...s.p.filter((_, i) => i % 2 === 0)), left = (s: { p: number[] }): number => Math.min(...s.p.filter((_, i) => i % 2 === 0));

describe('Persian letters', () => {
  it('are all there', () => { for (const c of 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءئؤأۀ') expect(ALPHABET, c).toContain(c); });
  it('can write every text in the game', () => {
    for (const [key, text] of texts) for (const c of text) if (!/[ \n\u200c]/.test(c)) expect(isPersian(c) || !!glyph(c), `${key}: ${c} (${c.codePointAt(0)!.toString(16)})`).toBe(true);
  });
  it('are one stroke for as long as they hold on to each other', () => {
    expect(pieces('هیک')).toEqual(['هیک']); expect(pieces('دوباره')).toEqual(['د', 'و', 'با', 'ر', 'ه']); expect(pieces('می‌کردم')).toEqual(['می', 'کر', 'د', 'م']); expect(pieces('سلام')).toEqual(['سﻻ', 'م']);
    const word = piece('هیک', 0.12).body; expect(word.filter(s => s.dot)).toHaveLength(2); expect(word.filter(s => !s.dot && s.len > 200)).toHaveLength(1);
    const { p } = word[0]!; for (let i = 2; i < p.length; i += 2) expect(Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!)).toBeLessThan(9); // never torn
  });
  it('have their own number of dots, and a last ye has none', () => {
    const dots = (w: string): number => piece(w, 0.12).body.filter(s => s.dot).length;
    expect(['ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'خ', 'ژ', 'ش', 'ق', 'ن', 'ی', 'م'].map(dots)).toEqual([1, 3, 2, 3, 1, 3, 1, 3, 3, 2, 1, 0, 0]); expect(dots('یک')).toBe(2);
  });
  it('take what the Arabic keyboard writes', () => { expect(pieces('كي')).toEqual(['کی']); });
});

describe('a Persian line', () => {
  it('begins at the right, and a number in it is read from the left', () => {
    const line = strokesOf('ا ۴۷ ب', 0.12); expect(right(line[0]!)).toBeGreaterThan(right(line[line.length - 1]!));
    const alone = strokesOf('۱۹', 0.12), inside = strokesOf('م ۱۹', 0.12); const x = (all: typeof alone, n: number): number => left(all[n]!);
    expect(x(alone, 0)).toBeLessThan(x(alone, 1)); expect(x(inside, 1)).toBeGreaterThan(x(inside, 2)); // the 9 is laid down first, at the right of the 1
  });
  it('turns the digits and noises of the drawings', () => {
    expect(local('7')).toBe('۷'); expect(local('12 cm')).toBe('۱۲ سانت'); expect(local('0.8')).toBe('۰٫۸'); expect(local('hik')).toBe('هیک'); expect(local('KIH').replace(/ـ/g, '')).toBe([...'هیک'].reverse().join(''));
    script.lang = 'en'; expect(local('7')).toBe('7'); expect(local('hik')).toBe('hik'); script.lang = 'fa';
  });
  it('is wrapped between words, loses none, and keeps to its width', () => {
    for (const [key, text] of texts) for (const maxWidth of [150, 236, 330]) {
      const L = layout(text, 20, { maxWidth }); expect(L.lines.join(' '), key).toBe(text);
      for (const l of L.lines) if (l.includes(' ')) expect(layout(l, 20).width, `${key}: ${l}`).toBeLessThanOrEqual(maxWidth + 0.01);
    }
  });
  it('is written from the right', () => {
    const seen = (reveal: number): number => { let x = 0, lo = 1e9; const m = [0]; const at = (v: number): void => { lo = Math.min(lo, v * scale + x); }; let scale = 1; const back: [number, number][] = [];
      const ctx = { save: () => back.push([x, scale]), restore: () => { [x, scale] = back.pop()!; }, translate: (a: number) => { x += a * scale; }, scale: (a: number) => { scale *= a; }, rotate() {}, beginPath() {}, moveTo: at, lineTo: at, closePath() {}, fill() {} }; void m;
      drawText(ctx as unknown as CanvasRenderingContext2D, 'تیر چراغ تعظیم کرد', 0, 0, 100, { reveal, drunk: 0 }); return lo; };
    expect(seen(0.2)).toBeGreaterThan(seen(0.6)); expect(seen(0.6)).toBeGreaterThan(seen(1));
  });
});

describe('the language', () => {
  it('is the one the phone speaks', () => {
    expect(wantedBy(['fa-IR', 'en'])).toBe('fa'); expect(wantedBy(['fa'])).toBe('fa'); expect(wantedBy(['da-DK', 'fa'])).toBe('da'); expect(wantedBy(['en-GB', 'da'])).toBe('da'); expect(wantedBy(['de', 'sv'])).toBe('en'); expect(wantedBy([])).toBe('en');
    expect(directionOf('fa')).toBe('rtl'); expect(directionOf('da')).toBe('ltr');
  });
  it('is remembered', () => {
    let v: string | null = null; const store = { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage;
    keep({ progress: createProgress(), settings: { sound: true, music: true, vibration: true, language: 'fa' } }, store); expect(load(store).settings.language).toBe('fa');
  });
});

describe('the walking figures', () => {
  // Laid on each other wherever they fit best: how much of the bigger one's ink is shared. The first ۲ was a Y with two equal arms, and ۲۲۷ read ۷۷۷ (0.55 with ۷, 0.64 with ۳).
  type Ink = ReturnType<typeof inkOf>;
  const cells = ({ lines, fat }: Ink): Set<number> => { const on = new Set<number>(); for (let y = -10; y < 95; y++) for (let x = -10; x < 90; x++) for (const l of lines) for (let i = 2; i < l.length; i += 2) { const ax = l[i - 2]!, ay = l[i - 1]!, bx = l[i]!, by = l[i + 1]!, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1))); if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= fat / 2) on.add(y * 1000 + x + 200); } return on; };
  const shared = (f: string, g: string): number => { const a = cells(inkOf(f)), b = cells(inkOf(g)); let best = 0; for (let dx = -40; dx <= 40; dx++) { let n = 0; for (const c of a) if (b.has(c + dx)) n++; best = Math.max(best, n / Math.max(a.size, b.size)); } return best; };
  it('۲ is a tall stem with a short hook, and not a ۷, a ۳ or a ۴', () => {
    expect(shared('۲', '۷')).toBeLessThan(0.48); expect(shared('۲', '۳')).toBeLessThan(0.56); expect(shared('۲', '۴')).toBeLessThan(0.52);
    const [stem, hook] = inkOf('۲').lines as [number[], number[]], ys = (l: number[]): number[] => l.filter((_, i) => i % 2 === 1), xs = (l: number[]): number[] => l.filter((_, i) => i % 2 === 0);
    expect(Math.max(...ys(hook))).toBeLessThan(Math.max(...ys(stem)) - 4); expect(Math.min(...ys(hook))).toBeGreaterThan(0.6 * Math.max(...ys(stem))); // the cup is shallow and ends below the top of the stem
    expect(Math.max(...xs(stem)) - Math.min(...xs(stem))).toBeLessThan(9); // and the stem stands upright: a leaning one is the left arm of a Y
  });
});

describe('Persian on the pages', () => {
  const css = (readFileSync as (at: URL, how: string) => string)(new URL('../src/art/ui.css', import.meta.url), 'utf8');
  const rules = (media: RegExp): string => [...css.matchAll(/@media ([^{]+)\{((?:[^{}]|\{[^{}]*\})*)\}/g)].filter(m => media.test(m[1]!)).map(m => m[2]).join(' ');
  it('the pause heading is one line with room under its dots, and at most 50 px on a short or a narrow phone', () => {
    const plain = css.replace(/@media [^{]+\{(?:[^{}]|\{[^{}]*\})*\}/g, ''), heading = /\[dir='rtl'\] \.carry-on h1 \{([^}]*)\}/.exec(plain)![1]!;
    expect(heading).toMatch(/font-size: 60px/); expect(heading).toMatch(/white-space: nowrap/); expect(heading).toMatch(/padding-bottom: \.2em/);
    for (const media of [/max-height: 700px/, /max-width: 345px/, /max-width: 370px/]) expect(rules(media), String(media)).toMatch(/\[dir='rtl'\] \.carry-on h1 \{ font-size: 50px; \}/);
    expect(css.lastIndexOf("[dir='rtl'] .carry-on h1 { font-size: 50px")).toBeGreaterThan(css.indexOf("[dir='rtl'] .carry-on h1 { font-size: 60px")); // the small one is said last, or the big one wins
  });
  it('a line under Persian goes under its tails, and is not broken by them', () => {
    const under = /\n\.page button\.row:not\(\[data-key\]\), \.page \.row > button\.chosen \{([^}]*)\}/.exec(css)![1]!;
    expect(under).toMatch(/text-underline-offset: \.5\dem/); expect(under).toMatch(/text-decoration-skip-ink: none/);
  });
});
