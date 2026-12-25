import { expect, it } from 'vitest';
import { keep, load } from '../src/app/saves';
import { mayAsk, ROUND } from '../src/app/stars';

const store = (): Storage => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } } as unknown as Storage; };
it('asks for stars once, between two walks, and only somebody who has stayed', () => {
  const s = store(), save = load(s);
  expect(mayAsk(save, true)).toBe(false);
  save.progress.walks = 12; save.progress.best = 99; expect(mayAsk(save, true)).toBe(false);
  save.progress.best = 100; expect(mayAsk(save, true)).toBe(true);
  expect(mayAsk(save, false)).toBe(false); // he is walking
  save.asked = ROUND; keep(save, s);
  expect(mayAsk(load(s), true)).toBe(false);
});
