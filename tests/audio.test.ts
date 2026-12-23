// What can be promised about the sound without listening to it.
import { describe, expect, it, vi } from 'vitest';
import code from '../src/audio/index.ts?raw';
import contract from '../src/contract.ts?raw';
import type { PlaceId, TrickId } from '../src/contract';
import { bake } from '../src/audio/bake';
import { createBand } from '../src/audio/band';
import { createDesk } from '../src/audio/desk';
import { GAGS } from '../src/audio/gags';
import { KIT } from '../src/audio/sounds';
import { BELLS, CHORDS, CLIMB, ENDING, FIFTH, PHRASES } from '../src/audio/song';
import { centsFor } from '../src/audio/door';
import { HOUSE } from '../src/core/tuning';

const isG = (m: number): boolean => Math.round(m) % 12 === 7;

describe('the song', () => {
  it('has no last note anywhere it is written down', () => {
    const written = [...Object.values(PHRASES).flatMap((p) => p.bars.flat().map((n) => n[1])), ...ENDING.map((n) => n[1]), ...Object.values(CHORDS).flat(), ...Object.values(FIFTH), ...BELLS, ...CLIMB];
    expect(written.filter(isG)).toEqual([]);
  });
  it('is never played to the end, in any place, with any trick, at any door, or to a sleeping man', () => {
    const tricks: TrickId[][] = [[], ['oneEye'], ['dejaVu'], ['words'], ['lean']];
    for (const place of [1, 2, 3, 4, 5] as PlaceId[]) for (const t of tricks) {
      const played: number[] = [], b = createBand({ note: (_i, m) => { played.push(m); }, hit: () => {} });
      b.place = place; b.tricks = t; b.sings = true;
      for (let s = 0, land = 0; s < 200; s += 0.05) { if (s > land) { b.start(s, land === 0); land += 2.1 + (s % 3); } b.run(s); }
      for (let r = 0; r < 20; r++) { const from = 300 + r * 9; b.start(from, false); for (let s = from; s < from + 4; s += 0.05) { b.due = from + 2.3; b.run(s); } b.stop(); b.due = undefined; b.lullaby(from + 5); }
      expect(played.length).toBeGreaterThan(100);
      expect(played.filter(isG)).toEqual([]);
    }
  });
  it('limps: every phrase has bars that are short-long or long-short', () => {
    for (const p of Object.values(PHRASES)) for (const bar of p.bars.slice(0, 2)) expect(bar.map((n) => n[2]).sort()).toEqual([1, 2]);
  });
});

describe('the door', () => {
  it('is one cent for a centimetre', () => { for (const cm of [3, 11, 30, 64, 100]) expect(centsFor(cm)).toBe(cm); });
  it('leaves the hiccup alone, and is over when the gag is over', () => {
    for (const [id, g] of Object.entries(GAGS)) {
      expect(g.cues[g.joke], id).toBeDefined();
      for (const [t] of g.cues) { expect(t, id).toBeGreaterThanOrEqual(id === 'highDoor' ? 0.18 : 0.3); expect(t, id).toBeLessThan(HOUSE.gag); }
    }
  });
});

describe('every noise', () => {
  it('can be made, and neither begins nor ends with a click', () => {
    for (const n of Object.keys(KIT)) {
      const { data } = bake(`kit:${n}`), end = data.length - 1;
      expect(data.every(Number.isFinite), n).toBe(true);
      expect(Math.max(...data.map(Math.abs)), n).toBeGreaterThan(0.05);
      expect(Math.abs(data[0]!) + Math.abs(data[end]!), n).toBeLessThan(0.02);
    }
  });
  it('may be thrown away when the shelf is full, but never a hiccup that lies ready', () => {
    vi.stubGlobal('AudioBuffer', class { getChannelData() { return new Float32Array(200_000); } });
    const late: string[] = [], desk = createDesk({ ctx: {} as BaseAudioContext, late: (slot) => late.push(slot) });
    desk.want('hic:own:0'); for (let i = 0; i < 6; i++) desk.bakeOne();
    for (let i = 0; i < 400; i++) desk.get(`kit:tk#${i}`);
    late.length = 0; desk.get('hic:own:0'); expect(late).toEqual([]);
    desk.get('kit:tk#0'); expect(late).toEqual(['kit:tk#0']);
    vi.unstubAllGlobals();
  });
  it('is given to every event there is', () => {
    const types = [...contract.split('export type GameEvent')[1]!.split(';\n\n')[0]!.matchAll(/type: '(\w+)'/g)].map((m) => m[1]!);
    expect(types.length).toBeGreaterThan(20);
    for (const t of types) expect(code, t).toContain(`case '${t}':`);
  });
});
