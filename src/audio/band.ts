// The band. It has no clock of its own: a footstep is a beat, a landing is always the first beat of a bar,
// and a hiccup stops it dead. It comes in again, slightly wrong.
import type { PlaceId, TrickId } from '../contract';
import { between, clamp, pick, rnd } from './dsp';
import type { Inst, Name } from './sounds';
import { CHORDS, ENDING, ENDING_CHORDS, FIFTH, HELD, PHRASES, SONG, wrongInk, type Bar, type Phrase } from './song';

export interface Out {
  note(inst: Inst, midi: number, t: number, len: number, db: number, pan?: number): void;
  hit(name: Name, t: number, db: number, rate?: number, pan?: number): void;
}

export interface Band {
  stepTime: number;                     // seconds per footstep, measured
  place: PlaceId; night: number; tricks: readonly TrickId[]; lean: number;
  held: number;                         // seconds he has been holding it in; 0 when he is not
  /** When he will be at the lock. Until then everybody plays the end of the song, together and in tune, so that the held note falls there. */
  due?: number;
  sings: boolean;                       // Hik has been going for a while, and joins in
  start(now: number, fresh: boolean): void;   // landed
  stop(): void;
  step(now: number): void;              // a foot came down: lean towards it
  run(now: number): void;
  chord(): number[];
  lullaby(t: number): number;           // returns its length
  readonly playing: boolean;
  readonly bar: number;
}

const HOOKS: ReadonlySet<Phrase> = new Set([PHRASES.A, PHRASES.B]);
type Slip = 'none' | 'lateBass' | 'sharp' | 'oldChord' | 'alone' | 'eager';
const SLIPS: Slip[] = ['lateBass', 'sharp', 'oldChord', 'alone', 'eager', 'none', 'none'];

export function createBand(out: Out): Band {
  let next = 0, beat = 0, bar = 0, taken = 0, perBeat = 1, slip: Slip = 'none', lastSlip: Slip = 'none', playing = false, last = 0;
  let loopFrom = -1, loopN = 0, breath = true, again = false;

  const b: Band = {
    stepTime: 0.25, place: 1, night: 1, tricks: [], held: 0, lean: 0, sings: false,
    get playing() { return playing; },
    get bar() { return bar; },
    start(now, fresh) {
      if (fresh) { bar = 0; loopFrom = -1; } else if (taken > 0) {
        // Three bars and a hiccup make a phrase: the flight is the fourth bar, where home would have been.
        // Knocked off it sooner than that, they go back to where it began, once, as people do who have lost their place.
        // But not in A and B: those everybody has heard, and the rest of the tune wants to be heard too.
        const inPhrase = bar % 4;
        if (inPhrase >= 2) { bar += 4 - inPhrase; again = false; } else if (!again && !HOOKS.has(phraseOf(bar))) { bar -= inPhrase; again = true; } else { bar++; again = false; }
      }
      perBeat = b.stepTime * perBeat < 0.2 ? perBeat + 1 : perBeat > 1 && b.stepTime * (perBeat - 1) > 0.22 ? perBeat - 1 : perBeat;
      next = now + 0.004; beat = 0; taken = 0; playing = true;
      do slip = pick(SLIPS); while (slip === lastSlip && slip !== 'none');
      if (fresh) slip = 'none';
      lastSlip = slip;
    },
    stop() { playing = false; },
    step(now) {
      if (!playing) return;
      const s = b.stepTime; // the nearest place in the bar where a foot may fall
      let e = (now - last) % s; if (e > s / 2) e -= s;
      next += clamp(e * 0.35, -0.03, 0.03);
    },
    run(now) {
      if (!playing) return;
      if (next < now - 0.3) next = now; // was away
      while (next < now + 0.09) {
        const d = clamp(b.stepTime * perBeat, 0.2, 0.7);
        const t = next;
        if (b.due !== undefined) ending(t, d, b.due); else play(t, d);
        last = t; next += d; beat++;
        if (beat === 3) { beat = 0; taken++; bar++; loopN++; breath = rnd() < 0.6; }
      }
    },
    chord: () => (b.due !== undefined ? CHORDS.D7 : chordAt(place())),
    lullaby(t) {
      // He is asleep, so the house can sing it through. It holds the note before the last, and then it lets him sleep.
      const d = 0.62;
      for (const [x, m, l] of [...ENDING.slice(2), [HELD, 66, 3.2]] as Bar) out.note('house', m, t + x * d, l * d * 0.96, -28);
      for (const [x, c] of ENDING_CHORDS.slice(1)) for (const m of CHORDS[c].slice(1)) out.note('reed', m, t + x * d, (x === HELD ? 3 : x === 6 ? 0.9 : 2.8) * d, -41);
      return (HELD + 4) * d;
    },
  };

  /** The one moment when the whole song is there: Hik has a bit of it, the band has the chords, the house has the tune. */
  function ending(t: number, d: number, due: number): void {
    const k = HELD - Math.round((due - t) / d);
    next += clamp((due - t - (HELD - k) * d) * 0.4, -0.12 * d, 0.12 * d);
    if (k >= HELD) return; // held; door.ts does the rest, by the centimetre
    let id = ENDING_CHORDS[0]![1];
    for (const [x, c] of ENDING_CHORDS) if (x <= k) id = c;
    const c = CHORDS[id], third = ((k % 3) + 3) % 3, now = ENDING.filter(([x]) => x === k);
    for (const [, m, len] of now) {
      out.note('house', m - 12, t, len * d * 0.95, -22, 0.25);
      if (!b.held) out.note('hik', m, t + 0.03, len * d * 0.8, -26 + (b.sings ? 2 : 0));
      out.note(({ 1: 'hum', 2: 'whistle', 3: 'cone', 4: 'hum', 5: 'whistle' } as const)[b.place], m + (b.place === 2 || b.place === 5 ? 12 : 0), t, len * d * 0.9, -30, -0.3);
    }
    if (k === -1) return; // the stair is missing here too
    if (third === 0) out.note(b.place === 3 ? 'granny' : 'bom', c[0]!, t, d * 1.3, -26);
    else for (const m of c.slice(1)) out.note(b.place === 5 ? 'milk' : 'reed', m, t, d * 0.45, -34);
  }

  const place = (): number => {
    // "Been here": two bars come round again and again.
    if (b.tricks.includes('dejaVu')) { if (loopFrom < 0) { loopFrom = bar - (bar % 4); loopN = 0; } return loopFrom + (loopN % 2); }
    loopFrom = -1; return bar;
  };
  const phraseOf = (n: number) => SONG[(n >> 2) % SONG.length]!;
  const ink = (m: number): number => (b.place === 2 ? wrongInk(m) : m);
  const chordAt = (n: number): number[] => CHORDS[phraseOf(n).chords[n & 3]!].map(ink);
  const sounding = (m: Bar, x: number): boolean => m.some(([at, , len]) => at < x + 0.9 && at + len > x + 0.1);

  function play(t: number, d: number): void {
    const n = place(), mel = phraseOf(n).bars[n & 3]!, wet = loopFrom >= 0 && loopN % 6 >= 4;
    // While he holds it in, they hold their breath: the chords stop, and the tune only gets as far as it takes to notice.
    const first = taken === 0, quiet = b.held > 0, mute = b.held > 0.3, softer = quiet ? 12 : 0;
    // The missing stair: where the tune has no note, nobody plays.
    if (!sounding(mel, beat)) return;
    const c = slip === 'oldChord' && first && beat < 2 ? chordAt(Math.max(0, n - 1)) : chordAt(n);
    const alone = slip === 'alone' && first, said = b.tricks.includes('words');
    const tune = mel.filter(([at]) => at >= beat && at < beat + 1);
    const bassM = ink(taken % 2 ? FIFTH[phraseOf(n).chords[n & 3]!] : c[0]!);
    const tired = Math.min(2, b.night - 1) * 1.5;

    if (said) {
      // He says the notes instead. All on one pitch; that was not going to be drawn either.
      if (!quiet) for (const [at, , len] of tune) out.note('bla', 62, t + (at - beat) * d * 1.1, len * d * 0.8, -26);
      if (beat && !alone) out.note('bla', 57, t, d * 0.45, -33);
      return;
    }
    const lead = (inst: Inst, up: number, loud: number, pan = 0, late = 0): void => {
      const db = loud - softer;
      if (mute) return;
      for (const [at, m, len] of tune) {
        let p = ink(m) + (wet ? 1 : 0);
        if (p % 12 === 7) p += 1;
        const sharp = slip === 'sharp' && first && beat === 0 && at === 0;
        const x = t + (at - beat) * d * (at % 1 ? 1.12 : 1) + late; // short notes limp
        if (sharp) { out.note(inst, p + up + (p % 12 === 6 ? -1 : 1), /* never by way of G */ x, d * 0.3, db, pan); out.note(inst, p + up, x + d * 0.34, Math.max(0.1, (len - 0.34) * d * 0.95), db, pan); }
        else out.note(inst, p + up, x, len * d * 0.93, db - (at === 0 ? 0 : 1.2), pan);
      }
    };
    const inner = (inst: Inst, len: number, db: number, spread = 0.3): void => {
      if (alone || quiet || !beat) return;
      for (let i = 1; i < 4; i++) if (i !== (beat === 1 ? 3 : 1)) out.note(inst, c[i]!, t + i * 0.004, d * len, db, (i - 2) * spread);
    };
    const low = (inst: Inst, up: number, db: number): void => {
      const on = slip === 'lateBass' && first ? beat === 1 : beat === 0 || (slip === 'eager' && first && beat === 1);
      if (on && !alone) out.note(inst, bassM + up, t, d * 1.3, db);
    };
    const asleep = b.night > 1 && n % 4 === 1; // from the second night one of them nods off every fourth bar

    // The beginning is the bit he remembers. The end of each note, less so. Quiet again before the four steps.
    if (b.sings && phraseOf(n) === PHRASES.A && taken < 2 && !quiet && b.place !== 4)
      for (const [at, m, len] of tune) if (rnd() < 0.9) out.note('hik', ink(m) + between(-0.4, 0.3), t + (at - beat) * d + between(0.02, 0.09), len * d * between(0.5, 0.8), -25, -0.1);

    switch (b.place) {
      case 1: { // the neighbours, behind their curtains
        lead('hum', 0, -24);
        if ((n >> 2) % 2) lead('hum', 0.06, -30, 0.5, 0.02); // one of them hums along
        if (!asleep) inner('reed', 0.42, -33 - tired);
        else if (beat === 1) out.hit('snore', t, -34, 1.25, 0.4);
        low('bom', 0, -26);
        if (beat && !alone) out.hit('tk', t, -40);
        break;
      }
      case 2: { // the parts were handed out wrong, and the colour lands beside the line
        lead('bom', -12, -23);
        lead('hum', 0, -35, 0.45, d * 0.3);
        low('whistle', 24, -35);
        if (!asleep) inner('hum', 0.3, -36);
        else if (beat === 1) out.hit('snore', t, -35, 1.6, -0.4);
        break;
      }
      case 3: { // roadworks, and a family party
        lead('cone', 0, -26);
        if (!quiet && !alone) for (const [at, m, len] of tune) { // the cousins, a third or so below
          let h = -99; for (const k of c.slice(1)) for (const o of [0, 12]) if (k + o <= m - 3 && k + o > h) h = k + o;
          if (h > 0) out.note('cone', h, t + (at - beat) * d + 0.015, len * d * 0.8, -33, -0.4);
        }
        inner('cone', 0.2, -36 - tired, 0.45);
        low('granny', 0, -25);
        if (beat === 0) out.hit('relay', t, -38, 1, 0.5);
        if (beat === 2) out.hit('plank', t, -37, 1, -0.4);
        if (asleep && beat === 1) out.hit('snore', t, -36, 1.9, -0.3);
        break;
      }
      case 4: { // the margin: a pencil keeps the time, and he hums when he remembers to
        const knows = phraseOf(n) === PHRASES.A; // this bit he always remembers
        if ((knows || breath) && !quiet) for (const [at, m, len] of tune) if (knows || at === 0 || rnd() < 0.5) out.note('hik', m + between(-0.25, 0.2), t, len * d * 0.75, -31);
        if (beat === 0) out.hit('stroke', t, -39, 1, -0.2);
        else if (beat === 2 && n % 2) out.hit('strokelet', t, -42, 1, 0.2);
        if (n % 4 === 3 && beat === 1) out.hit('pen', t, -40, 1, 0.3);
        break;
      }
      default: { // the postman, the milk, the birds. Everyone else has slept.
        lead('whistle', 12, -30, 0.35);
        if (n % 4 < 2 && taken < 2) lead('hik', -0.2, -31, -0.2, d * 0.45); // he is half a beat behind, and it is morning
        inner('milk', 0.5, -33 - tired, 0.4);
        low('bom', 0, -31);
        if (beat === 2) out.hit('bottle', t, -41, 1, 0.4);
        if (beat === 0 && rnd() < 0.3) out.hit('chirp', t + d * rnd(), -39, 1, rnd() - 0.5);
      }
    }
  }
  return b;
}
