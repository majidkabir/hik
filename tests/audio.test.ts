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
import { onPhone, seedRnd } from '../src/audio/dsp';
import { climb, cluckFor, CLUCKS, fit, fromG, HOMES, humNote, inKey, nearest, STAIR, STAIRS, stairsIn, STREET } from '../src/audio/key';
import { ROOM, room } from '../src/audio/room';
import { GLUG, HEY } from '../src/audio/sounds';
import { keyFor, keyLike, RELAY, REST, tumbling } from '../src/audio/world';
import { evening, silentCard, type Evening } from '../src/audio/evening';
import { createAudio } from '../src/audio/index';
import { chime, fanfare, rising } from '../src/audio/key';
import { MIX } from '../src/audio/mix';
import { CLUMSY } from '../src/core/bot';
import { createGame } from '../src/core/game';
import { createProgress } from '../src/core/run';
import type { GameEvent } from '../src/contract';
import { HOUSE } from '../src/core/tuning';

const isG = (m: number): boolean => Math.round(m) % 12 === 7;
/** Every key the street can be in: its own, and the five a neighbour may bring (as the home note between C4 and B4, which is how world.ts says it). */
const KEYS = [...new Set([STREET, ...HOMES.map((h) => 60 + h)])];
/** Everything with a pitch that the game itself plays in a key, by note: the stairs of the hum, the four steps, the bells, the lights, the glass and "hey". The lids are in `lids`. */
const pitched = (home: number): number[] => [
  ...STAIRS.flatMap((_, w) => stairsIn(w, home)), ...[0, 1, 2].flatMap((from) => [0.25, 0.5, 0.75, 1].map((p) => climb(p, home, from))),
  ...BELLS.map((m) => m + fromG(home)), ...[90, 93, 95].map((m) => nearest(m, home)), GLUG + fit([GLUG], home), ...HEY.map((m) => m + fit(HEY, home))];
/** Milliseconds until a sound is within 3 dB of its loudest, 2 ms at a time: how tools/audio-phone.py and the reviewer measure "at once". */
const within3dB = (x: Float32Array, sr: number): number => { const w = Math.floor(sr * 0.002), e: number[] = []; let s = 0; for (let i = 0; i < x.length; i++) { s += x[i]! * x[i]!; if (i >= w) s -= x[i - w]! * x[i - w]!; e.push(s); } const top = Math.max(...e); return ((e.findIndex((v) => v > top / 2) - w / 2) / sr) * 1000; };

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

describe('the G', () => {
  it('is not hummed, counted, rung or picked up either, in any key the street can be in', () => {
    for (const home of KEYS) { const all = pitched(home); expect(all.length).toBeGreaterThan(40); expect(all.filter(isG), `${home}`).toEqual([]); }
    // He used to hum it in one hold of five. Now the top stair is F sharp in every key, and even shaking he stays more than half a semitone under the G.
    for (const home of KEYS) for (let w = 0; w < STAIRS.length; w++) { expect(stairsIn(w, home).at(-1)).toBe(66); expect(humNote(stairsIn(w, home), 3, 1)).toBeLessThan(66.5); }
  });
  it('is in no key a neighbour may bring, but as the note he never gets to', () => {
    for (const h of HOMES) { const scale = [0, 2, 4, 5, 7, 9, 11].map((s) => (h + s) % 12); expect(scale.includes(6), `${h}`).toBe(true); expect(scale.filter((n) => n === 7), `${h}`).toEqual(h === 7 ? [7] : []); } // F sharp in all of them
    for (const who of Object.keys(TUNES) as Player[]) for (const minor of [false, true]) for (const shift of [0, -5, 1, 4, 5, 7]) for (let i = 0; i < 12; i++) {
      const k = keyFor(who, minor, shift); expect(HOMES, `${who} ${k}`).toContain((k + (minor ? 3 : 0)) % 12);
    }
  });
});

describe('one key', () => {
  it('is the lids\' own stair, and with it they never play a G in any of the five', () => {
    for (const home of KEYS) for (const from of [0, 1, 3, 4]) for (let n = 1; n < 14; n++) for (const [m] of stairs(home, from, n)) { expect(STAIR, `${home} ${m}`).toContain((m - home + 120) % 12); expect(isG(m), `${home} ${m}`).toBe(false); }
  });
  it('puts the four steps on four steps of it, going up, from another one every walk', () => {
    for (const home of KEYS) for (const from of [0, 1, 2]) {
      const four = [0.25, 0.5, 0.75, 1].map((p) => climb(p, home, from)); expect(four.every((m, i) => !i || m > four[i - 1]!), `${home}`).toBe(true);
      for (const m of four) { expect(STAIR, `${home} ${m}`).toContain((m - home + 120) % 12); expect(m).toBeGreaterThanOrEqual(69); expect(m).toBeLessThanOrEqual(81); const [slot, rate] = cluckFor(m, 1); expect(CLUCKS.map((c) => `cluck:${c}:1`)).toContain(slot); expect(Math.abs(Math.log2(rate) * 12)).toBeLessThan(1.001); }
    }
    expect(new Set([0, 1, 2].map((from) => climb(0.25, STREET, from))).size).toBe(3);
  });
  it('moves the bells, the lights, the glass of water and "hey" onto it, by as little as will do', () => {
    for (const home of KEYS) {
      for (const m of pitched(home)) expect(inKey(m, home), `${home} ${m}`).toBe(true);
      expect(Math.abs(fromG(home))).toBeLessThanOrEqual(6); expect(Math.abs(fit([GLUG], home))).toBeLessThanOrEqual(1); expect(Math.abs(fit(HEY, home))).toBeLessThanOrEqual(2);
      const lights = [90, 93, 95].map((m) => nearest(m, home)); expect(lights[0]! < lights[1]! && lights[1]! < lights[2]!, `${home}`).toBe(true);
    }
    expect([fromG(STREET), fit([GLUG], STREET), fit(HEY, STREET)]).toEqual([0, 0, 0]); // in the street's own key everything is where it was written
  });
});

describe('the thumb', () => {
  it('gets its answer at once: a tap, a middling hiccup, the honest big one and the one at the door crack before they do anything else', () => {
    seedRnd(11);
    for (const what of ['small', 'mid', 'plain', 'double']) for (let i = 0; i < 12; i++) {
      const { data, sr } = bake(`hic:${what}`); // 4 ms here; the limiter's look-ahead adds 6 on the way out, and 10 is the promise (it was 40, 65 and 110)
      expect(within3dB(data, sr), what).toBeLessThanOrEqual(4); expect(within3dB(onPhone(data.slice(), sr), sr), `${what} on a phone`).toBeLessThanOrEqual(4.5);
    }
  });
  it('plays the same note for the same hold through a whole walk, a higher one for more of it, and F sharp when he is full', () => {
    for (let w = 0; w < STAIRS.length; w++) {
      const own = stairsIn(w, STREET);
      for (const home of KEYS) {
        const st = stairsIn(w, home); expect(st.every((m, i) => !i || m > st[i - 1]!), `${w} ${home}`).toBe(true);
        for (let h = 0; h <= 0.9; h += 0.01) {
          if (h > 0.04 && h < 0.8) expect(humNote(st, h + 0.01), `${w} ${home} ${h}`).toBeGreaterThan(humNote(st, h)); // never stands still: pitch is power
          expect(Math.abs(humNote(st, h) - humNote(own, h)), `${w} ${home} ${h}`).toBeLessThanOrEqual(1);                  // whoever is playing moves it a semitone at most
        }
        expect(Math.abs(humNote(st, 0.85) - 66) * 100, `${w} ${home}`).toBeLessThanOrEqual(20); expect(humNote(st, 0.9)).toBe(66); // 0.85 s into a hold: within 20 cents, in every walk and every key (it was 7 semitones)
      }
    }
  });
  it('pops when the finger goes down: soft at both ends, over in 60 ms, and never quite the same', () => {
    seedRnd(4); const takes = Array.from({ length: 8 }, () => bake('kit:mp'));
    for (const { data, sr } of takes) {
      expect(data.length / sr).toBeLessThan(0.06); expect(Math.abs(data[0]!)).toBeLessThan(1e-3); expect(within3dB(data, sr)).toBeLessThan(3);
      let rise = 0; for (let i = 1; i < sr * 0.0005; i++) rise = Math.max(rise, Math.abs(data[i]! - data[i - 1]!)); expect(rise / Math.max(...data.map(Math.abs)), 'no step in the first half millisecond').toBeLessThan(0.2);
    }
    expect(new Set(takes.map((t) => t.data.length)).size).toBeGreaterThan(4);
  });
});

describe('four minutes of the real game, with a sound card that only takes notes', () => {
  it('pops at every finger, keeps the street in a key it may be in, and deals the really big ones like cards', () => {
    vi.stubGlobal('AudioBuffer', class { length: number; sampleRate: number; duration: number; numberOfChannels: number; private data: Float32Array[];
      constructor(o: { length: number; sampleRate: number; numberOfChannels: number }) { this.length = o.length; this.sampleRate = o.sampleRate; this.numberOfChannels = o.numberOfChannels; this.duration = o.length / o.sampleRate; this.data = Array.from({ length: o.numberOfChannels }, () => new Float32Array(o.length)); }
      getChannelData(c: number) { return this.data[c]!; } });
    const { heard, events } = evening(4, 21), slots = heard.map((h) => h[0].split('#')[0]!), count = (what: string): number => slots.filter((x) => x === what).length;
    const holds = events.filter((e) => e[1] === 'holdStart').length; expect(holds).toBeGreaterThan(60);
    expect(count('kit:mp')).toBeGreaterThan(holds * 0.9); expect(count('kit:mp')).toBeLessThanOrEqual(holds);       // not while he is cured
    const keys = slots.filter((x) => x.startsWith('key:')).map((x) => Number(x.slice(4))); expect(keys.length).toBeGreaterThan(2); for (const k of keys) expect(KEYS, `${k}`).toContain(k);
    const clucks = slots.filter((x) => x.startsWith('cluck:')); expect(clucks.length).toBeGreaterThan(20); for (const c of clucks) expect(CLUCKS, c).toContain(Number(c.split(':')[1]));
    const giants = slots.filter((x) => x.startsWith('hic:huge')); expect(giants.length).toBeGreaterThan(3); expect(giants.every((g, i) => !i || g !== giants[i - 1]), giants.join()).toBe(true); // one of seven, never the same twice running
    vi.unstubAllGlobals();
  });
});

describe('the street', () => {
  it('is made, not recorded: two ears that are only partly alike, a second and a half long, with nothing in it that a phone cannot play', () => {
    seedRnd(2); const sr = 44100, x = room(sr), n = x.length / 2, L = x.subarray(0, n), R = x.subarray(n), sum = (a: Float32Array, b: Float32Array, from = 0, to = n): number => { let s = 0; for (let i = from; i < to; i++) s += a[i]! * b[i]!; return s; };
    expect(n).toBe(Math.floor(ROOM.seconds * sr)); expect(x.every(Number.isFinite)).toBe(true);
    for (const ear of [L, R]) {
      expect(sum(ear, ear)).toBeCloseTo(1, 2);                                                                   // what goes in comes out as loud as it went
      expect(sum(ear, ear, 0, Math.floor(0.02 * sr))).toBeLessThan(1e-6);                                       // nothing before the first house front
      expect(10 * Math.log10(sum(ear, ear, n - sr * 0.3, n) / sum(ear, ear, sr * 0.05, sr * 0.35))).toBeLessThan(-35); // it falls
      expect(Math.abs(ear[n - 1]!)).toBeLessThan(1e-6);
      const low = ear.slice(); let l = 0; const k = 1 - Math.exp((-2 * Math.PI * 200) / sr); for (let i = 0; i < n; i++) { l += (low[i]! - l) * k; low[i] = l; } expect(sum(low, low)).toBeLessThan(0.05); // under 200 Hz
    }
    expect(sum(L, R)).toBeGreaterThan(0.15); expect(sum(L, R)).toBeLessThan(0.5); // partly the same in both ears: wide for two, and one small loudspeaker does not lose it all
    const other = bake('room:1:48000'); expect(other.sr).toBe(48000); expect(other.data.length).toBe(2 * Math.floor(ROOM.seconds * 48000));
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

// ---------- 1.3, phase B: a band that follows a good walk, and a score that can be heard
/** A sound card that only takes notes needs buffers that only have a length. */
const noBuffers = (): void => { vi.stubGlobal('AudioBuffer', class { length: number; sampleRate: number; duration: number; numberOfChannels: number; private data: Float32Array[];
  constructor(o: { length: number; sampleRate: number; numberOfChannels: number }) { this.length = o.length; this.sampleRate = o.sampleRate; this.numberOfChannels = o.numberOfChannels; this.duration = o.length / o.sampleRate; this.data = Array.from({ length: o.numberOfChannels }, () => new Float32Array(o.length)); }
  getChannelData(c: number) { return this.data[c]!; } }); };
const kept = new Map<string, Evening>();
/** Eight minutes of the real game, played by somebody on a sofa or by somebody clumsy; made once. */
const played = (who: 'sofa' | 'clumsy', seed: number, music = true): Evening => { const k = `${who} ${seed} ${music}`; if (!kept.has(k)) { noBuffers(); kept.set(k, evening(music ? 8 : 3, seed, music, who === 'clumsy' ? CLUMSY : undefined)); vi.unstubAllGlobals(); } return kept.get(k)!; };
type Span = { a: number; z: number; k: number; name: string };
const spans = (e: Evening, what: RegExp): Span[] => e.heard.filter((h) => what.test(h[0])).map((h) => ({ a: h[1], z: h[1] + h[3], k: Number(h[0].split(':')[1]), name: h[0].split(':')[1]!.replace(/b$/, '') })).sort((p, q) => p.a - q.a);
/** How much of his walking time somebody is playing, by the doors he has reached in that walk: none, one, two, three or more. `own`: only the time in which the door has not the word. */
function share(e: Evening, own = false): { by: number[]; full: number } {
  const band = spans(e, /^band:/), shut = spans(e, /^shut:/), turns = e.events.filter((x) => x[1] === 'gag turn').map((x) => x[0]), time = [0, 0, 0, 0], music = [0, 0, 0, 0]; let all = 0, full = 0;
  for (const w of [...e.walks, ...(e.open ? [e.open] : [])]) for (let t = w.from; t < w.to; t += 0.25) { // also the walk that was still going when the evening ended: since 1.5 somebody good can walk for most of one
    const d = Math.min(3, turns.filter((x) => x >= w.from && x <= t).length), on = band.filter((b) => b.a <= t && b.z > t); all++; if (on.some((b) => b.k >= 5)) full++;
    if (own && !on.length && shut.some((b) => b.a <= t && b.z > t)) continue;
    time[d]!++; if (on.length) music[d]!++;
  }
  return { by: music.map((m, i) => m / Math.max(1, time[i]!)), full: full / all };
}
/** What is heard when the game says so, on a street where nothing else happens. */
function answer(events: GameEvent[], music = true): string[] {
  noBuffers();
  const card = silentCard(), heard: string[] = [], audio = createAudio({ ctx: card.ctx, seed: 5, heard: (slot) => heard.push(slot.split('#')[0]!) }), view = createGame({ seed: 5, save: { ...createProgress(), firstDone: true } }).view();
  audio.setMusic?.(music); for (let i = 0; i < 600; i++) audio.frame(view); audio.unlock();
  let t = 0; const run = (seconds: number): void => { for (const end = t + seconds; t < end; t += 1 / 60) { card.tick(t); audio.frame(view); } };
  run(0.5); heard.length = 0; audio.events(events); run(3);
  vi.unstubAllGlobals(); return heard;
}
const count = (heard: string[], what: string): number => heard.filter((h) => h.startsWith(what)).length;

describe('the band', () => {
  it('is not there on the quiet street a walk begins on, and nearly always there from the third door on', () => {
    for (const seed of [21, 22]) {
      const e = played('sofa', seed), all = share(e), own = share(e, true);
      expect(all.by[0], `${seed}`).toBeLessThanOrEqual(0.35);                       // the review: with no door at most 35 %
      expect(own.by[3], `${seed}`).toBeGreaterThanOrEqual(0.75);                    // with three: the review asks 80 % (measured 80 to 87 of the time that is not the door's own; tools/audio-band.py)
      expect(all.by[3], `${seed}`).toBeGreaterThanOrEqual(0.5);                     // and more than half of all of it, the doors included
      expect(own.by[1]).toBeGreaterThan(own.by[0]!); expect(own.by[2]).toBeGreaterThan(own.by[1]!); // more with every door
    }
  });
  it('is one more of them for every door, and never more than he has earned', () => {
    const e = played('sofa', 21), turns = e.events.filter((x) => x[1] === 'gag turn').map((x) => x[0]);
    for (const b of spans(e, /^band:/).filter((q) => q.z <= e.walks[0]!.to)) expect(b.k, `${b.a}`).toBeLessThanOrEqual(Math.min(5, turns.filter((x) => x <= b.z).length)); // the first walk of an ordinary evening: later ones may have guests
    expect(Math.max(...spans(e, /^band:/).map((b) => b.k))).toBe(5);
  });
  it('is something to earn: somebody clumsy has all five for less than a quarter of his walking', () => {
    for (const seed of [21, 23]) { const e = played('clumsy', seed); expect(e.walks.length).toBeGreaterThan(2); expect(share(e).full, `${seed}`).toBeLessThan(0.25); }
  });
  it('hands a tune on: the next window takes it up at the bar where it was, on the same home note, at the same pace', () => {
    // at the bar: whoever takes over is written out from that bar on, and from nowhere else
    for (const who of Object.keys(TUNES) as Player[]) for (const from of [1, 3, 5]) for (const company of [3, 5]) {
      const tune = read(TUNES[who][0]), whole = perform(who, tune, 60, 0.4, company), rest = perform(who, tune, 60, 0.4, company, {}, from);
      expect(whole.marks[0]![0], who).toBe(0); expect(rest.marks[0]![0], `${who} ${from}`).toBe(from);
      rest.marks.slice(0, tune.bars.length - from).forEach(([bar], i) => expect(bar, `${who} ${from}`).toBe(from + i));       // and on through the rest of it, bar by bar
      for (let i = 1; i < whole.marks.length; i++) if (whole.marks[i]![0] > whole.marks[i - 1]![0]) expect(whole.marks[i]![1]).toBeGreaterThan(whole.marks[i - 1]![1]);
    }
    // the same home note, where the next instrument lies
    for (const who of Object.keys(TUNES) as Player[]) for (let key = 52; key < 80; key++) { const k = keyLike(who, false, key); expect((((k - key) % 12) + 12) % 12, `${who} ${key}`).toBe(0); expect(Math.abs(k - keyFor(who, false, 0))).toBeLessThanOrEqual(12); }
    // and in the game it really is the same tune that goes on, and only for somebody with three doors behind him
    let handed = 0;
    for (const seed of [21, 22]) { const e = played('sofa', seed), legs = spans(e, /^(world|more):/), more = new Set(spans(e, /^more:/).map((x) => x.a));
      legs.forEach((leg, i) => { if (!more.has(leg.a)) return; handed++; expect(leg.name, `${seed} ${leg.a}`).toBe(legs[i - 1]!.name); expect(leg.a - legs[i - 1]!.z).toBeLessThan(25); }); }
    expect(handed).toBeGreaterThan(4); expect(RELAY).toBe(3);
  });
  it('falls down the stair when he does: one after another, the tuba last, within half a second, and then it is quiet', () => {
    for (const home of KEYS) for (let many = 1; many <= 6; many++) {
      const { fall, tuba } = tumbling(home, many), all = [...fall, ...fall.map((m) => m - 12), tuba];
      expect(all.filter(isG), `${home}`).toEqual([]); expect(all.filter((m) => (m - home) % 12 === 0), `${home}`).toEqual([]); // no G, and it does not arrive either
      for (let i = 1; i < fall.length; i++) expect(fall[i]!).toBeLessThan(fall[i - 1]!);
      expect(tuba).toBeLessThan(Math.min(...fall) - 12); expect(tuba).toBeGreaterThanOrEqual(36);
    }
    let seen = 0;
    for (const [who, seed] of [['clumsy', 21], ['clumsy', 23], ['sofa', 22]] as const) {
      const e = played(who, seed), band = spans(e, /^band:/), inst = e.heard.filter((h) => h[0].startsWith('inst:'));
      for (const [f] of e.events.filter((x) => x[1] === 'fall')) {
        const with_ = band.find((b) => b.k >= 1 && b.a < f && Math.abs(b.z - f) < 0.1); if (!with_) continue; seen++;
        const down = inst.filter((h) => h[1] > f - 0.005 && h[1] < f + 1);
        expect(down.length, `${seed} ${f}`).toBeGreaterThanOrEqual(2); expect(down.at(-1)![0]).toMatch(/^inst:bom:/); expect(down.at(-1)![1] - f).toBeLessThan(0.5);
        expect(inst.filter((h) => h[1] >= f + 1 && h[1] < f + 6)).toEqual([]);                     // quiet again
        expect(band.filter((b) => b.a > f && b.a < f + 6)).toEqual([]);
      }
    }
    expect(seen).toBeGreaterThan(5);
  });
  it('keeps to the budget: the same tune not again within six minutes, also when all sixteen have been round', () => {
    expect(REST).toBe(360);
    for (const [who, seed] of [['sofa', 21], ['sofa', 22], ['clumsy', 21], ['clumsy', 23]] as const) {
      const ended = new Map<string, number>();
      for (const leg of spans(played(who, seed), /^(world|more):/)) { const fresh = !played(who, seed).heard.some((h) => h[0].startsWith('more:') && h[1] === leg.a); if (fresh && leg.name !== 'ours' && ended.has(leg.name)) expect(leg.a - ended.get(leg.name)!, `${who} ${seed} ${leg.name}`).toBeGreaterThanOrEqual(REST); ended.set(leg.name, leg.z); }
    }
  });
  it('is not there at all with the music switched off, and neither is a neighbour; the thumb, the tally and the bells are', () => {
    const e = played('sofa', 21, false), slots = e.heard.map((h) => h[0]);
    expect(slots.filter((x) => /^(band|world|more|song):/.test(x))).toEqual([]);
    expect(slots.filter((x) => /^inst:(trumpet|piano|pizz|bom|recorder|clarinet|cello|choir|reed):/.test(x))).toEqual([]);
    expect(count(slots, 'kit:mp')).toBeGreaterThan(40); expect(count(slots, 'tally:')).toBeGreaterThan(20); expect(count(slots, 'bell:')).toBeGreaterThan(3);
  });
});

describe('the score', () => {
  it('ticks one step higher for everything he gets past, on the stair that never arrives', () => {
    for (const home of KEYS) for (let n = 1; n < 60; n++) {
      const now = stairs(home, 0, n), next = stairs(home, 0, n + 1);
      const up = (((next[0]![0] - now[0]![0]) % 12) + 12) % 12; expect(up, `${home} ${n}`).toBeGreaterThanOrEqual(1); expect(up).toBeLessThanOrEqual(3); // the next step of the stair; when it gets too high the octave below carries it on
      if (n < 9) expect(next[0]![0]).toBeGreaterThan(now[0]![0]);
      for (const [m] of now) { expect(isG(m), `${home} ${n}`).toBe(false); expect((m - home) % 12).not.toBe(0); }
    }
    const e = played('sofa', 21), ticks = e.heard.filter((h) => h[0].startsWith('tally:')).map((h) => [h[1], Number(h[0].slice(6))] as const);
    expect(ticks.length).toBeGreaterThan(60);
    for (const w of e.walks) { const mine = ticks.filter(([t]) => t > w.from && t <= w.to).map(([, n]) => n); for (let i = 1; i < mine.length; i++) expect(mine[i]!).toBeGreaterThan(mine[i - 1]!); if (mine.length) expect(mine[0]!).toBeLessThanOrEqual(3); } // from the bottom again on every walk
    expect(ticks.length / 8).toBeLessThan(45);                                        // a thing every second and a half, no more
    expect(MIX.tally).toBeLessThan(MIX.step);                              // what is heard that often is under his feet
  });
  it('rings a bell every 100 m, the next of the six each time; 500 m and 1000 m are a little more', () => {
    for (let h = 1; h <= 30; h++) { const [bells, heys] = chime(h); expect(bells.length).toBe(h % 10 === 0 ? 6 : h % 5 === 0 ? 3 : 1); expect(heys).toBe(h % 10 === 0 ? 2 : h % 5 === 0 ? 1 : 0); expect(bells[0]).toBe(h % 10 === 0 ? 0 : (h - 1) % 6); }
    for (let i = 1; i < BELLS.length; i++) expect(BELLS[i]! - BELLS[i - 1]!).toBeGreaterThanOrEqual(3);                                // each a third higher, or more
    const e = played('sofa', 21), far = Math.max(...e.walks.map((w) => w.metres)); expect(far).toBeGreaterThan(300); expect(count(e.heard.map((h) => h[0]), 'bell:')).toBeGreaterThanOrEqual(Math.floor(far / 100));
  });
  it('makes passing his record the biggest thing a walk has: six bells, three who shout, and five notes that stop one short of home', () => {
    expect(fanfare(STREET)).toEqual([62, 66, 69, 74, 78]);                            // D, F sharp, A, D, F sharp
    for (const home of KEYS) { const f = fanfare(home); expect(f.filter(isG), `${home}`).toEqual([]); expect((((f.at(-1)! - home) % 12) + 12) % 12).toBe(11); for (const m of f) expect(inKey(m, home)).toBe(true);
      const up = rising(HEY, home, 3); expect(up.length).toBe(3); expect(up[1]!).toBeGreaterThan(up[0]!); expect(up[2]!).toBeGreaterThan(up[1]!); for (const d of up) for (const m of HEY) expect(inKey(m + d, home), `${home} ${d}`).toBe(true); }
    const heard = answer([{ type: 'record' }]);
    expect(count(heard, 'bell:')).toBe(6); expect(new Set(heard.filter((h) => h.startsWith('bell:'))).size).toBe(6); expect(count(heard, 'kit:hey')).toBe(3); expect(count(heard, 'inst:trumpet')).toBe(5); expect(count(heard, 'inst:reed')).toBe(5);
    const off = answer([{ type: 'record' }], false);                                  // without music: the bells and the three, and nobody at a window
    expect(count(off, 'bell:')).toBe(6); expect(count(off, 'kit:hey')).toBe(3); expect(count(off, 'inst:')).toBe(0);
    expect(MIX.record).toBeGreaterThanOrEqual(MIX.big - 1); expect(MIX.record).toBeLessThan(MIX.huge);                                  // louder than any hiccup but the really big one, by how much of it there is
    // and in the real game it comes once in a walk, and only to somebody who has a record
    noBuffers(); const e = evening(3, 22, true, undefined, undefined, 140); vi.unstubAllGlobals();
    const records = e.events.filter((x) => x[1] === 'record').map((x) => x[0]); expect(records.length).toBeGreaterThanOrEqual(1); expect(records.length).toBeLessThanOrEqual(e.walks.length + 1);
    for (const t of records) expect(e.heard.filter((h) => h[0].startsWith('bell:') && h[1] >= t - 0.01 && h[1] < t + 0.6).length).toBeGreaterThanOrEqual(6);
    const fresh = played('sofa', 21), all = [...fresh.walks, ...(fresh.open ? [fresh.open] : [])], when = fresh.events.filter((x) => x[1] === 'record').map((x) => x[0]); // he begins this evening without one: never in his first walk, and after that exactly in the walks that go further than all before them
    all.forEach((w, i) => { const best = Math.floor(Math.max(0, ...all.slice(0, i).map((q) => q.metres))); expect(when.filter((t) => t >= w.from && t <= w.to).length, `walk ${i + 1}, ${w.metres.toFixed(0)} m after ${best} m`).toBe(i > 0 && w.metres > best + 1 ? 1 : 0); });
  });
  it('has a small proud sound for the chalk of last time, and one more for the furthest of this sitting', () => {
    const last = answer([{ type: 'line', id: 'last', n: 30 }]), sitting = answer([{ type: 'line', id: 'sitting', n: 48 }]), both = answer([{ type: 'line', id: 'last', n: 30, both: true }]);
    expect(count(last, 'kit:strokelet')).toBe(1); expect(count(last, 'lid:tick')).toBeGreaterThanOrEqual(2); expect(count(last, 'kit:hey')).toBe(0); expect(count(last, 'bell:')).toBe(0);
    expect(count(sitting, 'lid:tick')).toBeGreaterThan(count(last, 'lid:tick')); expect(count(sitting, 'kit:hey')).toBe(1); expect(count(both, 'kit:hey')).toBe(1);
    expect(count(sitting, 'bell:') + count(sitting, 'inst:')).toBe(0);                // small: the bells and the windows are for the record
    expect(count(answer([{ type: 'line', id: 'sitting', n: 48 }], false), 'kit:hey')).toBe(1);                                         // the score is not music: it stays when the music is off
  });
});

describe('a sound card that the phone takes away for good', () => {
  it('is replaced at the next touch, and everything sounds again', () => {
    noBuffers(); const e = evening(1.5, 21, true, undefined, 40); vi.unstubAllGlobals();
    expect(e.cards).toBe(2);
    const after = e.heard.filter((h) => h[1] >= 41).map((h) => h[0]); expect(count(after, 'kit:mp')).toBeGreaterThan(10); expect(count(after, 'hic:')).toBeGreaterThan(1);
    expect(e.heard.filter((h) => h[1] >= 38 && h[1] < 40).length).toBeGreaterThan(0);
  });
});
