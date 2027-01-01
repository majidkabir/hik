// The sound card that src/audio expects of a browser. Every box and every dial is an order to the one in watch/native/sound.c; the numbers are the ones in there.
import index from '../sound/index.json';
declare const __au: ((op: number, id: number, a?: number, v?: number, w?: number, t?: number) => void) | undefined, __auTime: () => number;
const OP = { make: 0, wire: 1, wireDial: 2, free: 3, value: 4, setAt: 5, target: 6, cancel: 7, sample: 8, start: 9, stop: 10, loop: 11, kind: 12, ears: 13, big: 14, hall: 15, harmonic: 16, wave: 17 };
const BOX = { gain: 0, filter: 1, source: 2, tone: 3, pan: 4, delay: 5, room: 6, squeeze: 7, roof: 8, out: 9 };
const KINDS: Record<string, number> = { lowpass: 0, highpass: 1, peaking: 2, highshelf: 3 };

/** name: where its first version is, how many there are, how many samples the first one has. */
const shelf = index as unknown as Record<string, [at: number, many: number, samples: number]>, turn = new Map<string, number>();
/** A sound that stays where it is, in the native part. */
export interface Ready { length: number; at: number; pitch: number; subarray?: unknown }
/** The name, or the nearest note to it: then it is played a little faster or slower. */
function find(what: string): [name: string, pitch: number] | undefined {
  if (shelf[what]) return [what, 1];
  const cut = what.lastIndexOf(':'), head = what.slice(0, cut + 1), n = Number(what.slice(cut + 1)); if (!Number.isFinite(n)) return;
  for (let d = 1; d < 30; d++) for (const m of [n - d, n + d]) if (shelf[head + m]) return [head + m, /^(inst|bell|pane|lid):/.test(what) ? 2 ** ((n - m) / 12) : 1];
  return;
}
export function ready(what: string): Ready {
  const back = what.startsWith('back:'), it = find(back ? what.replace('back', 'inst') : what.replace(/^room:1:.*/, 'room')); if (!it) return { length: 240, at: -1, pitch: 1 };
  const [name, pitch] = it, [at, many, samples] = shelf[name]!, n = ((turn.get(name) ?? Math.floor(Math.random() * many)) + 1) % many; turn.set(name, n); // the next version, so that nobody says the same twice
  return { length: Math.round(samples / pitch), at: at + n, pitch: back ? -pitch : pitch };
}

const free: number[] = [], ended = new Set<Source>(); let next = 1;
class Dial {
  private v: number;
  constructor(private readonly box: Box, private readonly n: number, first: number) { this.v = first; }
  get value(): number { return this.v; } set value(v: number) { this.v = v; if (!this.box.gone) __au!(OP.value, this.box.id, this.n, v); }
  setValueAtTime(v: number, t: number): void { this.v = v; if (!this.box.gone) __au!(OP.setAt, this.box.id, this.n, v, 0, t); }
  setTargetAtTime(v: number, t: number, tau: number): void { if (!this.box.gone) __au!(OP.target, this.box.id, this.n, v, tau, t); }
  cancelScheduledValues(t: number): void { if (!this.box.gone) __au!(OP.cancel, this.box.id, this.n, 0, 0, t); }
  get wire(): [number, number] { return [this.box.id, this.n]; }
}
class Box {
  readonly id = free.pop() ?? next++; gone = false;
  constructor(kind: number) { __au!(OP.make, this.id, kind); }
  connect(to: Box | Dial): void { if (this.gone) return; if (to instanceof Dial) { const [id, n] = to.wire; __au!(OP.wireDial, this.id, id, n); } else if (!to.gone) __au!(OP.wire, this.id, to.id); }
  /** Here that is for good: whoever lets go of a box never picks it up again. */
  disconnect(): void { if (this.gone) return; this.gone = true; __au!(OP.free, this.id); free.push(this.id); }
  channelCountMode = 'max'; set channelCount(n: number) { if (n === 1) __au!(OP.ears, this.id, 1); }
  dial(n: number, first: number): Dial { return new Dial(this, n, first); }
}
class Gain extends Box { gain = this.dial(0, 1); constructor() { super(BOX.gain); } }
class Filter extends Box { frequency = this.dial(0, 350); Q = this.dial(1, 1); gain = this.dial(2, 0); constructor() { super(BOX.filter); } set type(k: string) { __au!(OP.kind, this.id, KINDS[k] ?? 0); } }
class Source extends Box {
  playbackRate = this.dial(0, 1); until = Infinity; onended?: (() => void) | null; private of?: Buffer; private loops = false;
  constructor(kind = BOX.source) { super(kind); }
  set buffer(b: Buffer) { this.of = b; const r = b.ready; if (r && r.at >= 0) __au!(OP.sample, this.id, r.at, r.pitch); }
  set loop(on: boolean) { this.loops = on; if (on) __au!(OP.loop, this.id); }
  start(t = card.currentTime, from = 0): void { __au!(OP.start, this.id, 0, from * Math.abs(this.of?.ready?.pitch ?? 1), 0, t); this.until = this.of && !this.loops ? Math.max(t, card.currentTime) + (this.of.duration - from) / Math.max(0.05, this.playbackRate.value) + 0.05 : Infinity; ended.add(this); }
  stop(t = card.currentTime): void { __au!(OP.stop, this.id, 0, 0, 0, t); this.until = Math.min(this.until, Math.max(t, card.currentTime)); ended.add(this); }
}
class Tone extends Source { frequency = this.dial(0, 440); detune = this.dial(1, 0); constructor() { super(BOX.tone); } setPeriodicWave(n: number): void { __au!(OP.wave, this.id, n); } }
class Pan extends Box { pan = this.dial(0, 0); constructor() { super(BOX.pan); } }
class Delay extends Box { delayTime = this.dial(0, 0); constructor(most: number) { super(BOX.delay); if (most > 0.1) __au!(OP.big, this.id); } }
class Room extends Box { normalize = false; constructor() { super(BOX.room); } set buffer(b: Buffer) { if (b.ready) __au!(OP.hall, this.id, b.ready.at, b.ready.at + 1); } }
class Squeeze extends Box { threshold = this.dial(0, -24); knee = this.dial(1, 30); ratio = this.dial(2, 12); attack = this.dial(3, 0.003); release = this.dial(4, 0.25); constructor() { super(BOX.squeeze); } }
class Roof extends Box { curve?: Float32Array; constructor() { super(BOX.roof); } } // there is only one curve, and it is in there

/** What a finished sound is kept in. Nothing is copied: `set` only remembers which one it was. */
class Buffer {
  ready?: Ready; length: number; sampleRate: number;
  constructor(o: { length: number; sampleRate: number }) { this.length = o.length; this.sampleRate = o.sampleRate; }
  get duration(): number { return this.length / this.sampleRate; }
  getChannelData(ear: number): { set(d: Ready): void } { return { set: d => { if (!ear) this.ready = d; } }; }
}
let waves = 0;
export const card = {
  currentTime: 0, sampleRate: 24000, state: 'running', destination: undefined as unknown as Box,
  createGain: () => new Gain(), createBiquadFilter: () => new Filter(), createBufferSource: () => new Source(), createOscillator: () => new Tone(), createStereoPanner: () => new Pan(), createDelay: (most = 1) => new Delay(most),
  createConvolver: () => new Room(), createDynamicsCompressor: () => new Squeeze(), createWaveShaper: () => new Roof(),
  createPeriodicWave(_: Float32Array, sines: Float32Array): number { const n = waves++ % 8; sines.forEach((v, k) => { if (k) __au!(OP.harmonic, n, k, v); }); return n; },
};
/** At every picture: what time it is, and who has finished. False: nobody is listening. */
export function listen(): boolean {
  const t = typeof __au === 'function' ? __auTime() : -1; if (t < 0) return false;
  if (!card.destination) card.destination = new Box(BOX.out);
  card.currentTime = t; for (const s of ended) if (s.until <= t) { ended.delete(s); s.onended?.(); } return true;
}
(globalThis as unknown as { AudioBuffer: unknown }).AudioBuffer = Buffer;
