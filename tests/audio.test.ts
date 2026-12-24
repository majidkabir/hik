// What can be promised about the sound without listening to it.
import { describe, expect, it, vi } from 'vitest';
import code from '../src/audio/index.ts?raw';
import contract from '../src/contract.ts?raw';
import { bake } from '../src/audio/bake';
import { createDesk } from '../src/audio/desk';
import { GAGS } from '../src/audio/gags';
import { KIT } from '../src/audio/sounds';
import { createFinale } from '../src/audio/finale';
import { COMMON, hiccup, RARE } from '../src/audio/hic';
import { lastNotes } from '../src/audio/home';
import { MORE } from '../src/audio/passing';
import { turnedRound } from '../src/audio/world';
import { createKinds } from '../src/audio/kinds';
import { BELLS, CHORDS, ENDINGS, PHRASES } from '../src/audio/song';
import { perform } from '../src/audio/scores';
import { EVES } from '../src/audio/tonight';
import { stairs } from '../src/audio/lids';
import { fromTheMiddle, read, TUNES, type Player } from '../src/audio/tunes';
import { centsFor } from '../src/audio/door';
import { HOUSE } from '../src/core/tuning';

const isG = (m: number): boolean => Math.round(m) % 12 === 7;

describe('the song', () => {
  it('has no last note anywhere it is written down', () => {
    const written = [...Object.values(PHRASES).flatMap((p) => p.bars.flat().map((n) => n[1])), ...ENDINGS.flat().map((n) => n[1]), ...Object.values(CHORDS).flat(), ...BELLS];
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
    for (const [who, both] of Object.entries(TUNES)) for (const t of both) for (const x of [read(t), fromTheMiddle(read(t))]) expect((x.notes.at(-1)!.m + 24) % 12, who).not.toBe(0);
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

describe('an hour', () => {
  it('has every tune twice: from the beginning, and from the middle with the same notes in the same bars', () => {
    for (const [who, both] of Object.entries(TUNES)) for (const text of both) {
      const t = read(text), m = fromTheMiddle(t); expect(m.notes.map((n) => `${n.m} ${n.len}`).sort(), who).toEqual(t.notes.map((n) => `${n.m} ${n.len}`).sort());
      expect(m.notes.slice(0, 5).map((n) => n.m + n.len), who).not.toEqual(t.notes.slice(0, 5).map((n) => n.m + n.len)); expect(m.bars[0]).toBe(0); expect(new Set(m.bars.map((b, i) => (m.bars[i + 1] ?? m.length) - b)), who).toEqual(new Set([t.beats]));
      expect(m.notes.every((n, i) => !i || n.at > m.notes[i - 1]!.at) && m.notes.at(-1)!.at < m.length, who).toBe(true);
    }
  });
  it('gives nearly every evening music of its own: another instrument, somebody who keeps time, or another way of playing', () => {
    const plain = Object.entries(EVES).filter(([, e]) => { const m = e.mood ?? {}; return !(m.lead || m.taps || m.spins || m.back || m.exact || m.twice || m.slows || m.cut || e.air || !e.quiet?.length); }).map(([id]) => id);
    expect(plain).toEqual(['other', 'swapped']); // one has company over there, in the other he is the house
    const leads = Object.values(EVES).flatMap((e) => e.mood?.lead ?? []); expect(new Set(leads).size).toBe(leads.length);
    for (const e of Object.values(EVES)) if (e.mood?.lead) for (const who of e.mood.who ?? []) { const { notes } = perform(who, read(TUNES[who][0]), 60, 0.4, 0, e.mood); expect(notes.filter((n) => n.what === e.mood!.lead).length, who).toBeGreaterThan(12); expect(notes.every((n, i) => !i || n.at >= notes[i - 1]!.at)).toBe(true); }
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

describe('the end', () => {
  it('is the only place where the G is written, and even there everything before it is written without', () => { expect(lastNotes.length).toBeGreaterThan(8); expect(lastNotes.map((n) => n[1]).filter(isG)).toEqual([]); });
  it('is a G, begins softly and dies away by itself', () => {
    const { data, sr } = bake('end:g0'), at = Math.floor(0.45 * sr), n = 1 << 15, power = (hz: number): number => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos((6.2832 * i) / n), p = (6.283185 * hz * i) / sr; a += data[at + i]! * w * Math.cos(p); b += data[at + i]! * w * Math.sin(p); } return Math.hypot(a, b); };
    const near = [380, 384, 388, 391.4, 396, 400, 405].map(power); expect(near.indexOf(Math.max(...near))).toBe(3); expect(Math.abs(data.at(-1)!)).toBeLessThan(1e-3);
  });
});

describe('evenings', () => {
  it('turned round twice is the tune again', () => { for (const both of Object.values(TUNES)) { const t = read(both[0]), u = turnedRound(turnedRound(t)); expect(u.notes.map((n) => [n.m, n.len, +n.at.toFixed(6)])).toEqual(t.notes.map((n) => [n.m, n.len, +n.at.toFixed(6)])); expect(u.bars.length).toBe(t.bars.length); } });
  it('on the other side of the street a hic goes the other way', () => {
    const pitch = (x: Float32Array, part: number): number => { const o = Math.floor(part * x.length), n = 1200; let best = 0, at = 0; for (let lag = 20; lag < 200; lag++) { let r = 0; for (let i = 0; i < n; i++) r += x[o + i]! * x[o + i + lag]!; if (r > best * 1.05) { best = r; at = lag; } } return 24000 / at; };
    const falls = (kind: string): number => { let s = 0; for (let i = 0; i < 12; i++) { const x = hiccup(24000, kind); s += Math.log2(pitch(x, 0.2) / pitch(x, 0.62)); } return s / 12; };
    expect(falls('slide')).toBeGreaterThan(0.5); expect(falls('~slide')).toBeLessThan(-0.2);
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
    for (const n of [...Object.keys(KIT), ...Object.keys(MORE)]) {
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
