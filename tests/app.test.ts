import { describe, expect, it } from 'vitest';
import { createLoop } from '../src/app/loop';
import { keep, load } from '../src/app/saves';
import { TEXT_KEYS, translate } from '../src/content/strings';
import { createProgress } from '../src/core/run';
import storyFile from '../docs/STORY.md?raw';
import { GAG_ORDER, SIZE, STEP } from '../src/core/tuning';

describe('text', () => {
  const story = storyFile.split('## 11. All text')[1]!.split('## 12. Scope')[0]!;
  it('is complete in both languages, with the same gaps to fill in', () => {
    for (const key of TEXT_KEYS) {
      const [en, da] = [translate('en', key), translate('da', key)];
      expect(en.length * da.length, key).toBeGreaterThan(0);
      expect(en.match(/\{\w+\}/g), key).toEqual(da.match(/\{\w+\}/g));
    }
  });
  it('is the text in the story, word for word', () => {
    const rows = story.split('\n').filter(l => l.startsWith('| `')).map(l => l.split('|').slice(1, 4).map(c => c.trim()));
    expect(rows.length).toBeGreaterThan(85);
    let group = '';
    for (const line of story.split('\n')) {
      if (line.startsWith('**')) group = line.startsWith('**Notes') ? 'miss.' : line.startsWith('**Excuses') ? 'fall.' : '';
      const [, keys, en, da] = line.split('|').map(c => c.trim());
      const names = [...(keys ?? '').matchAll(/`([^`]+)`/g)].map(m => group + m[1]);
      if (names.length === 1) expect([translate('en', names[0]!), translate('da', names[0]!)]).toEqual([en, da]);
    }
  });
  it('has two excuses for every thing, five more, and a note for every gag: 41', () => {
    const excuses = TEXT_KEYS.filter(k => k.startsWith('fall.')), notes = TEXT_KEYS.filter(k => k.startsWith('miss.'));
    for (const id of Object.keys(SIZE)) expect(excuses.filter(k => k.startsWith(`fall.${id}.`))).toHaveLength(2);
    expect(notes).toEqual(GAG_ORDER.map(id => `miss.${id}`)); expect(excuses.length + notes.length).toBe(41);
  });
  it('only the jogger uses an exclamation mark', () => {
    for (const lang of ['en', 'da'] as const) expect(TEXT_KEYS.filter(k => translate(lang, k).includes('!'))).toEqual(['joggerSays']);
  });
  it('fills in numbers', () => { expect(translate('da', 'score', { n: 212 })).toBe('212 m for langt'); });
});

describe('saves', () => {
  const store = (text?: string): Storage => { let v = text ?? null; return { getItem: () => v, setItem: (_: string, t: string) => { v = t; } } as unknown as Storage; };
  it('come back as they were', () => {
    const s = store(), save = { progress: { ...createProgress(), best: 212, closest: 11, missed: 4, excuses: ['bin.1', 'slipped'], notes: ['overRoof' as const], firstDone: true }, settings: { sound: false, vibration: true, calm: true, language: 'da' as const } };
    keep(save, s); expect(load(s)).toEqual(save);
  });
  it('start fresh when there is nothing, nonsense, or another version', () => {
    for (const text of [undefined, '{', 'null', '7', '[]', '{"version":99,"best":5}']) expect(load(store(text)).progress).toEqual(createProgress());
  });
  it('drop what does not belong', () => {
    const { progress, settings } = load(store(JSON.stringify({ version: 1, best: -3, closest: 'x', missed: 2.7, excuses: ['bin.1', 'bin.1', 'nope', 4], notes: ['lace', 'x'], settings: { language: 'fr', calm: 1 } })));
    expect(progress).toEqual({ ...createProgress(), missed: 2, excuses: ['bin.1'], notes: ['lace'] });
    expect(settings).toEqual({ sound: true, vibration: true, calm: undefined, language: undefined });
  });
  it('a phone that refuses to store is no problem', () => {
    const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } } as unknown as Storage;
    expect(() => keep(load(broken), broken)).not.toThrow();
  });
});

describe('the loop', () => {
  const run = (moments: number[]): number => { let n = 0; const loop = createLoop(() => n++); loop.start(0); for (const t of moments) loop.advance(t); return n; };
  it('makes the same steps at any frame rate', () => {
    const at = (hz: number): number => run(Array.from({ length: hz * 2 }, (_, i) => ((i + 1) * 1000) / hz));
    for (const hz of [30, 60, 90, 120, 144]) expect(at(hz)).toBeCloseTo(2 / STEP, -0.5);
  });
  it('does not catch up after a long gap, or go back in time', () => {
    expect(run([5000])).toBe(12); expect(run([50, 20, 50])).toBe(run([50]));
  });
  it('eases back after a pause', () => {
    let n = 0; const loop = createLoop(() => n++); loop.start(0); loop.resume(1000);
    for (let t = 1010; t <= 1600; t += 10) loop.advance(t);
    expect(n).toBeLessThan(0.75 * 0.6 / STEP); expect(n).toBeGreaterThan(20);
  });
});
