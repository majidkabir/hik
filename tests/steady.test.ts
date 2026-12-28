import { describe, expect, it } from 'vitest';
import { drawWithoutCard, withoutCard } from '../src/app/steady';

const EDGE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0', CHROME = EDGE.replace(/ Edg.*/, '');
describe('drawing without the graphics card', () => {
  it('in Edge on a desk, and nowhere else unless it is asked for', () => {
    expect([EDGE, CHROME, `${CHROME} EdgA/143.0`, 'iPhone Safari/604.1'].map(a => withoutCard(a, null))).toEqual([true, false, false, false]);
    expect([withoutCard(CHROME, '0'), withoutCard(EDGE, '1')]).toEqual([true, false]);
  });
  it('asks for it at every flat canvas and keeps what else was asked', () => {
    const seen: unknown[] = [], proto = { getContext: (...a: unknown[]) => seen.push(a) }; drawWithoutCard(proto);
    proto.getContext('2d', { alpha: false }); proto.getContext('2d'); proto.getContext('webgl', { alpha: false });
    expect(seen).toEqual([['2d', { alpha: false, willReadFrequently: true }], ['2d', { willReadFrequently: true }], ['webgl', { alpha: false }]]);
  });
});
