// What can be promised about the sound without listening to it.
import { describe, expect, it, vi } from 'vitest';
import code from '../src/audio/index.ts?raw';
import contract from '../src/contract.ts?raw';
import { bake } from '../src/audio/bake';
import { createDesk } from '../src/audio/desk';
import { GAGS } from '../src/audio/gags';
import { KIT } from '../src/audio/sounds';
import { createFinale } from '../src/audio/finale';
import { COMMON, RARE } from '../src/audio/hic';
import { createKinds } from '../src/audio/kinds';
import { BELLS, CHORDS, ENDING, PHRASES } from '../src/audio/song';
import { perform } from '../src/audio/scores';
import { stairs } from '../src/audio/lids';
import { read, TUNES, type Player } from '../src/audio/tunes';
import { centsFor } from '../src/audio/door';
import { HOUSE } from '../src/core/tuning';

const isG = (m: number): boolean => Math.round(m) % 12 === 7;

describe('the song', () => {
  it('has no last note anywhere it is written down', () => {
    const written = [...Object.values(PHRASES).flatMap((p) => p.bars.flat().map((n) => n[1])), ...ENDING.map((n) => n[1]), ...Object.values(CHORDS).flat(), ...BELLS];
    expect(written.filter(isG)).toEqual([]);
  });
  it('is never played to the end, at any door, for a sleeping man, or when he hums it', () => {
    const played: number[] = [], f = createFinale({ note: (_i, m) => { played.push(m); } });
    for (let r = 0; r < 60; r++) {
      const from = r * 20;
      for (let t = from; t < from + 5; t += 0.05) { f.due = from + 1.4 + (r % 9) * 0.2; f.run(t); }
      f.due = undefined; f.run(from + 6); f.lullaby(from + 7); f.hums(from + 15);
    }
    expect(played.length).toBeGreaterThan(1000);
    expect(played.filter(isG)).toEqual([]);
  });
  it('is not finished by the neighbours either: none of their tunes ends on its own home note', () => {
    for (const [who, both] of Object.entries(TUNES)) for (const t of both) expect((read(t).notes.at(-1)!.m + 24) % 12, who).not.toBe(0);
    
  });
  it('limps: every phrase has bars that are short-long or long-short', () => {
    for (const p of Object.values(PHRASES)) for (const bar of p.bars.slice(0, 2)) expect(bar.map((n) => n[2]).sort()).toEqual([1, 2]);
  });
});

describe('the neighbours', () => {
  it('can count: every bar of a tune is as long as the others, but for a note or two before it begins', () => {
    for (const [who, both] of Object.entries(TUNES)) for (const text of both) {
      const t = read(text), bars = t.bars.map((b, i) => (t.bars[i + 1] ?? t.length) - b);
      expect(new Set(bars.slice(1)), who).toEqual(new Set([t.beats])); expect(bars[0], who).toBeLessThanOrEqual(t.beats); expect(t.chords.length, who).toBeGreaterThanOrEqual(8);
    }
  });
  it('are one more for every door he has reached, and none of them starts before the one who lives there', () => {
    for (const who of Object.keys(TUNES) as Player[]) for (let company = 0; company <= 5; company++) {
      const { notes } = perform(who, read(TUNES[who][0]), 60, 0.4, company);
      expect(new Set(notes.map((n) => n.who)).size, `${who} ${company}`).toBe(company + 1);
      for (const n of notes) { expect(Number.isFinite(n.at + n.len + n.db + n.m), who).toBe(true); expect(n.at).toBeGreaterThanOrEqual(0); if (n.m) expect(n.m, `${who} ${n.what}`).toBeGreaterThan(30); expect(n.m).toBeLessThan(108); }
    }
  });
});

describe('lids', () => {
  it('go up a stair with every lid, and never reach the home note, from any stair and in any key', () => {
    for (const home of [60, 64, 67, 71]) for (const from of [0, 1, 3, 4]) for (let n = 1; n < 30; n++) {
      const now = stairs(home, from, n), next = stairs(home, from, n + 1);
      expect(now.length).toBeGreaterThan(0); expect(Math.max(...now.map(([, db]) => db))).toBeGreaterThan(-7);
      for (const [m, db] of now) { expect((m - home + 120) % 12).not.toBe(0); expect(db).toBeLessThanOrEqual(0); expect(m).toBeLessThan(96); }
      // whatever can be heard now has something a step above it next time: that is all that climbing is
      const [loud] = [...now].sort((a, b) => b[1] - a[1])[0]!; if (loud < 90) expect(next.some(([m]) => m > loud && m - loud <= 3), `${home} ${from} ${n}`).toBe(true);
    }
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

describe('the big hiccups', () => {
  it('are at least twelve kinds, never the same within five, the rare ones really rare', () => {
    expect(COMMON.length).toBeGreaterThanOrEqual(12);
    const k = createKinds(), heard: string[] = []; k.run();
    for (let i = 0, t = 0; i < 3000; i++, t += 8) { if (i % 6 === 0) k.run(); const x = k.choose(t); k.heard(x, t); expect(heard.slice(-5), `${i}`).not.toContain(x); heard.push(x); }
    for (const r of RARE) { const n = heard.filter((x) => x === r).length; expect(n, r).toBeGreaterThan(3000 / 75); expect(n, r).toBeLessThan(3000 / 30); }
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
    vi.stubGlobal('AudioBuffer', class { length = 200_000; getChannelData() { return new Float32Array(200_000); } });
    const late: string[] = [], desk = createDesk({ ctx: {} as BaseAudioContext, late: (slot) => late.push(slot) });
    desk.want('hic:cork'); for (let i = 0; i < 6; i++) desk.bakeOne();
    for (let i = 0; i < 2500; i++) desk.get(`kit:tock#${i}`);
    late.length = 0; desk.get('hic:cork'); expect(late).toEqual([]);
    desk.get('kit:tock#0'); expect(late).toEqual(['kit:tock#0']);
    vi.unstubAllGlobals();
  });
  it('is given to every event there is', () => {
    const types = [...contract.split('export type GameEvent')[1]!.split(';\n\n')[0]!.matchAll(/type: '(\w+)'/g)].map((m) => m[1]!);
    expect(types.length).toBeGreaterThan(20);
    for (const t of types) expect(code, t).toContain(`case '${t}':`);
  });
});
