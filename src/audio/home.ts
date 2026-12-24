// The end (docs/FUN.md 3.3). Three, two, one, a click, and then nothing at all for as long as somebody holds his breath with him.
// The times are read off the pictures in src/art/home.ts. Nothing here is a joke until he has gone to bed.
import type { GameView } from '../contract';
import type { Desk } from './desk';
import { atDoor, recording } from './door';
import { between, clamp } from './dsp';
import type { Inst } from './instruments';
import type { Last } from './lastnote';
import { MIX } from './mix';
import type { Name } from './sounds';

type Cue = readonly [number, () => void];
/** Things that happen so many seconds after something else, for as long as the clock of that something goes on. */
export function createTimeline() {
  let key = '', was = -1;
  return (k: string, t: number, list: readonly Cue[]): void => { if (k !== key) { key = k; was = t < 0.4 ? -1 : t; } for (const [at, go] of list) if (at > was && at <= t) go(); was = t; };
}

/** What hangs in the open door: everything but the last note. */
const WARM: [Inst, number, number][] = [['hum', 50, 0], ['hum', 57, -3], ['house', 60, -5], ['still', 66, -1]];
/** The whole of it, for somebody who has been home before: [beat, midi, beats, dB]. The G comes after it. */
const WHOLE: [number, number, number, number][] = [[0, 74, 1, 0], [0, 50, 3, -6], [0.12, 60, 3, -9], [1, 72, 2, 1], [3, 69, 2, -1], [3, 47, 3, -7], [3.12, 62, 2.5, -10], [5, 71, 1, 0], [6, 64, 1, -2], [6, 45, 2, -7], [6.12, 61, 1, -11], [7, 66, 1.7, 0], [7, 50, 1.5, -8], [7.12, 60, 1.5, -9]];

export function createHome(desk: Desk) {
  const line = createTimeline(); let phase = '', again = false, fading = false, cmWas = 999, ordered = false, airAt = 0;
  let open: ReturnType<Desk['bus']> | undefined, front: ReturnType<Desk['bus']> | undefined, wall: ReturnType<Desk['bus']> | undefined, lists: Partial<Record<string, Cue[]>> = {};
  const play = (what: Last, db: number, more: { t?: number; pan?: number; rate?: number; to?: AudioNode } = {}): void => { desk.play(desk.get(`end:${what}`), { db, to: desk.clear, ...more, t: desk.now + (more.t ?? 0) }); };
  const kit = (n: Name, db: number, rate = 1): void => { desk.hit(n, db, { rate }); };
  const inside = (what: Last, db: number, rate = 1): void => { if (wall) play(what, db, { to: wall.in, rate }); };
  const step = (up = 0): void => inside('floor', MIX.home - 9 - up, between(0.92, 1.08));
  const lastNote = (t = 0, db = 0): void => { for (const s of [0, 1] as const) play(`g${s}`, MIX.lastNote + db, { t, pan: s ? 0.4 : -0.4 }); desk.heard('song:the last note', desk.now + t, 8); };

  function order(): void { ordered = true; for (const w of ['pin', 'click', 'exhale', 'handle', 'opens', 'floor', 'shuts', 'g0', 'g1', 'switch', 'bed', 'night', 'bag'] as const) desk.want(`end:${w}`); for (const [i, m] of WARM) desk.want(recording(i, m)[0]); }
  function begin(music: boolean): void {
    wall = desk.bus(620, 90, 0.35); wall.place(1, 0.1, 620); open = desk.bus(700, 90, 0.4); open.place(0, 0.05, 700); front = desk.bus(2600, 50, 0.42); front.place(1, 0, 2600);
    const beat = (b: number): number => 0.45 + 0.56 * b + 0.014 * b * b, g = again && music ? beat(8.75) : 0.75;
    lists = {
      lock: [[0, () => play('click', MIX.home)], [0.3, () => desk.freeze(true)]],
      in: [
        [0, () => desk.freeze(false)], [0.03, () => play('exhale', MIX.home - 12)], [1.02, () => play('pin', MIX.home - 10, { rate: 0.8 })], [1.28, () => play('handle', MIX.home - 8)], [1.46, () => play('opens', MIX.home - 12)],
        [1.5, () => { if (music) for (const [i, m, d] of WARM) { const [slot, rate] = recording(i, m); desk.play(desk.get(slot), { db: MIX.warm + d, rate: rate, len: 2.45, tail: 0.12, to: open!.in }); } }],
        ...[2.05, 2.29, 2.53, 2.77].map((t, i): Cue => [t, () => step(1 + i * 1.5)]), [3.62, () => play('opens', MIX.home - 17, { rate: 1.15 })], [3.94, () => play('shuts', MIX.home - 6)],
      ],
      dark: [
        ...(again && music ? WHOLE.map(([b, m, len, d]): Cue => [beat(b), () => { const [slot, rate] = recording('piano', m); desk.play(desk.get(slot), { db: MIX.lastNote + 1 + d + between(-0.7, 0.7), rate, len: (beat(b + len) - beat(b)) * 1.1, tail: 0.16, t: desk.now + between(0, 0.02), pan: (m - 60) / 60, to: front!.in }); }]) : []),
        [g - 0.3, () => { lastNote(0, again && music ? 1 : 0); if (again && music) for (const [m, d] of [[43, -5], [59, -9], [62, -8]] as const) { const [slot, rate] = recording('piano', m); desk.play(desk.get(slot), { db: MIX.lastNote + d, rate, t: desk.now + 0.29 + between(0, 0.03), to: front!.in }); } }],
        ...[4.05, 4.25, 4.45, 4.62].map((t): Cue => [again ? t + 0.4 : t, () => step(6)]), [4.32, () => inside('switch', MIX.home - 12)], [5.3, () => { if (wall) desk.play(desk.get('kit:tock#0'), { db: MIX.home - 15, to: wall.in }); }], // the hat goes on its hook
        ...[5.65, 5.9, 6.12].map((t): Cue => [t, () => step(7)]), [6.02, () => inside('switch', MIX.home - 12)], [6.7, () => inside('bed', MIX.home - 17)], [7.5, () => inside('switch', MIX.home - 13)], [9.2, () => play('switch', MIX.home - 14)],
        ...[3.7, 4.9, 5.7, 6.6, 7.2].map((t): Cue => [t + between(-0.2, 0.2), () => play('switch', MIX.home - 24, { pan: between(-0.9, 0.9), rate: between(0.8, 1.2) })]), // the neighbours, one after another
      ],
      // Everybody is asleep. Nearly
      hic: [[0, () => { if (wall) desk.play(desk.take('hic:small#0'), { db: MIX.small - 9, to: wall.in }); }], [0.12, () => inside('switch', MIX.home - 13)]],
      out: [
        [0.33, () => { play('handle', MIX.home - 9); play('opens', MIX.home - 12, { t: 0.1 }); }], ...[1.3, 1.56, 1.82, 2.08, 2.34].map((t, i): Cue => [t, () => kit('shoe', MIX.step + (i % 2 ? 1 : 3), 0.97 + 0.05 * (i % 2))]), // two of them!
        [2.5, () => play('bag', MIX.home - 9)], [2.86, () => { kit('shut', MIX.home - 2); kit('pane', MIX.home - 16); }], [4.12, () => play('handle', MIX.home - 8)], [4.42, () => play('handle', MIX.home - 9, { rate: 1.06 })],
      ],
    };
  }
  function end(): void { open?.close(0.05); wall?.close(0.3); front?.close(0.3); open = wall = front = undefined; phase = ''; ordered = false; }

  return {
    get on() { return !!phase; },
    /** He let go before it was there, or anything else happened. */
    let(): void { if (fading) { fading = false; desk.freeze(false); } cmWas = 999; },
    /** The street is somebody else's again. */
    stop(): void { this.let(); if (phase) { desk.freeze(false); end(); } },
    /** True while nobody else may make a sound. */
    frame(v: GameView, music: boolean): boolean {
      const m = v.home, cm = v.hik.homing ? atDoor(v) : undefined;
      if (!m) {
        if (phase) { desk.freeze(false); end(); }
        if (cm === undefined) { this.let(); return false; }
        if (!ordered) { again = !!v.hik.shoes; order(); if (again) for (const [, n] of WHOLE) desk.want(recording('piano', n)[0]); }
        if (cm < 12) { fading = true; desk.freeze(true, clamp((cm - 3) / 9, 0, 1) ** 1.5); } // his hum and her note close in on each other until they are one, and then they are none
        for (const k of [3, 2, 1]) if (cmWas > k && cm <= k) play('pin', MIX.home - 6 - k * 2, { rate: 1.12 - k * 0.04 });
        cmWas = cm; return false;
      }
      if (!phase) { again = !!v.hik.shoes && m.phase !== 'out'; if (!ordered) order(); fading = false; begin(music); }
      if (m.phase !== phase) { phase = m.phase; if (phase === 'lock' && m.t > 0.35) desk.freeze(true); if (phase === 'in' && m.t >= 0.4) desk.freeze(false); }
      line(phase, m.t, lists[phase] ?? []);
      if (phase === 'in') { const s = (a: number, b: number): number => { const x = clamp((m.t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wide = s(1.45, 2.1) * (1 - s(3.55, 4)); open?.place(wide, 0.05, 350 + 2300 * wide, true); }
      if ((phase === 'dark' && m.t > 5) || phase === 'hic') { if (desk.now > airAt) { airAt = desk.now + 3.9; play('night', MIX.home - 30, { rate: between(0.9, 1.1), pan: between(-0.4, 0.4) }); } }
      return true;
    },
  };
}
export const lastNotes = WHOLE;
