// The same sums on every phone (src/core/exact.ts).
/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cos, exp, hypot, sin, tan } from '../src/core/exact';

const CORE = new URL('../src/core/', import.meta.url);
/** Drawing, and players who are not people. Nothing in the rules listens to them: `waysPast` in bot.ts only moves the pencil thumb. */
const FREE = ['view.ts', 'otherway.ts', 'bot.ts', 'wisher.ts'];
/** What the language promises to the last digit. Anything else that Math can do is up to the phone. */
const ALLOWED = ['abs', 'ceil', 'floor', 'imul', 'max', 'min', 'round', 'sign', 'sqrt', 'trunc', 'PI'];

const bare = (code: string): string => code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');
function wrong(code: string): string[] {
  const text = bare(code);
  return [
    ...[...text.matchAll(/\bMath\b(?:\s*\??\.\s*(\w+))?/g)].filter(m => !ALLOWED.includes(m[1] ?? '')).map(m => m[0]),
    ...[...text.matchAll(/(\S+)\s*\*\*=?\s*(\S+)/g)].filter(m => !(/(^|[^\w.)\]])\d+$/.test(m[1]!) && /^\d+/.test(m[2]!))).map(m => m[0]), // 2 ** 31 is a number like any other
    ...[...text.matchAll(/\b(Date|performance|Intl|toLocale\w*|localeCompare|crypto)\b/g)].map(m => m[0]),
  ];
}

describe('the rules use nothing that phones may round as they like', () => {
  const content = ['tonight.ts', 'wishes.ts', 'gags.ts'].map(f => new URL(`../src/content/${f}`, import.meta.url)); // the rules read these, too
  for (const file of [...readdirSync(CORE).filter(f => f.endsWith('.ts') && !FREE.includes(f)).map(f => new URL(f, CORE)), ...content]) {
    it(file.pathname.split('/').at(-1)!, () => expect(wrong(readFileSync(file, 'utf8')), 'use src/core/exact.ts instead').toEqual([]));
  }
  it('and this test would see it', () => {
    for (const bad of ['Math.sin(x)', 'Math . pow(2, 3)', 'const { cos } = Math', 'x ** 2', 'a[1] ** b', 'x **= 2', 'Math.random()', 'Date.now()', 'Math["exp"](1)', '(x) ** 2']) expect(wrong(bad), bad).not.toEqual([]);
    for (const good of ['Math.sqrt(x) * 2 ** 31', '/** Math.sin */ 1', 'Math.max(1, 2) // x ** 2']) expect(wrong(good), good).toEqual([]);
  });
});

describe('and they are right', () => {
  const off = (f: (x: number) => number, g: (x: number) => number, from: number, to: number): number => { let most = 0; for (let i = 0; i <= 100_000; i++) { const x = from + (to - from) * i / 100_000; most = Math.max(most, Math.abs(f(x) - g(x))); } return most; };
  it('exp', () => { expect(off(exp, Math.exp, -60, 1)).toBeLessThan(1e-15); expect(exp(0)).toBe(1); expect(exp(-1000)).toBe(0); expect(exp(1000)).toBe(Infinity); expect(exp(NaN)).toBeNaN(); });
  it('sin and cos, as far as anybody walks', () => { for (const far of [7, 1000, 1e5]) { expect(off(sin, Math.sin, -far, far)).toBeLessThan(1e-15); expect(off(cos, Math.cos, -far, far)).toBeLessThan(1e-15); } });
  it('tan and hypot', () => { expect(off(tan, Math.tan, -1.4, 1.4)).toBeLessThan(1e-13); expect(hypot(3, 4)).toBe(5); });
});
