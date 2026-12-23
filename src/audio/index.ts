// Hik's ears. The idea: there is one song, everybody has a part of it, and nobody ever gets to the last note.
// docs/SOUND.md explains; song.ts has the notes, hic.ts the hiccup, voices.ts everyone who can speak.
import type { GameAudio, GameEvent, GameView, HikMode, ObstacleId, PlaceId } from '../contract';
import { createBand, type Out } from './band';
import { clamp, hz, level, noise, rnd, seedRnd } from './dsp';
import { GAGS, type Cue } from './gags';
import { hiccup, type How } from './hic';
import { bell, cluck, HI, INST, KIT, LO, twoNotes, type Inst, type Name } from './sounds';
import { BELLS, climb, ENDING, LEAD } from './song';
import { VOICES } from './voices';

/** dB as a phone hears it (loudest 100 ms above 350 Hz), before the limiter. The whole mix is here. */
export const MIX = {
  hic: { own: -16, let: -14, slip: -14, after: -20, house: -13, cone: -18 } as Record<How, number>,
  hum: -29, homeHum: -35, step: -33, count: -20, land: -26, thing: -23, story: -21, fall: -18, bells: -24, measure: -25, pencil: -26,
  talk: -24, homeTalk: -24, asleep: -31, together: -23,
  music: -8, master: -1,
};

const VARIANTS = 3, SAYINGS = 6; // of every noise, and of everything anybody says; made when first needed
const MOST = 44;          // sounds at once
const WALKING: ReadonlySet<HikMode> = new Set(['walk', 'air', 'visit']);

interface Live { src: AudioBufferSourceNode; gain: GainNode; pan?: StereoPannerNode; from: number; band: boolean; says?: 'shut' | 'dip' }
interface PlayOpts { t?: number; db: number; rate?: number; pan?: number; len?: number; band?: boolean; to?: AudioNode; says?: 'shut' | 'dip' }

const amp = (db: number): number => 10 ** ((db + 20) / 20); // sounds are stored at -20

/** How far under the house's note he sounds, in cents, for a key this many centimetres from the lock. One is one, from 100 down. */
export const centsFor = (cm: number): number => clamp(cm <= 100 ? cm : 100 + (cm - 100) * 0.6, 0, 700);

export function createAudio(opts: { ctx?: BaseAudioContext; seed?: number; spy?: (name: string, at: number) => void } = {}): GameAudio {
  let ctx: BaseAudioContext | undefined, on = true, away = false;
  let master!: GainNode, fx!: GainNode, music!: GainNode, wall!: BiquadFilterNode, body!: BiquadFilterNode, echo!: GainNode, voice!: GainNode;
  const store = new Map<string, AudioBuffer>(), live = new Set<Live>();
  let view: GameView | undefined;
  seedRnd(opts.seed ?? (Date.now() & 0x7fffffff));

  // ---------- plumbing
  function build(c: BaseAudioContext): void {
    ctx = c;
    // Always two channels: a filter forgets where it was when its input goes from mono to stereo, and that is a loud click.
    const two = <N extends AudioNode>(n: N): N => { n.channelCount = 2; n.channelCountMode = 'explicit'; return n; };
    const g = (v: number, to: AudioNode): GainNode => { const n = two(c.createGain()); n.gain.value = v; n.connect(to); return n; };
    const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode, gain = 0): BiquadFilterNode => {
      const n = two(c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = gain; n.connect(to); return n;
    };
    const roof = c.createWaveShaper(), curve = new Float32Array(2049); // nothing gets past 0.89, and it bends before it stops
    for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.29 * Math.tanh((a - 0.6) / 0.29)); }
    roof.curve = curve; roof.connect(c.destination);
    const intoRoof = g(0.5, roof); // the curve covers -2..2
    master = g(0, intoRoof);
    const lim = two(c.createDynamicsCompressor());
    lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12;
    lim.connect(master);
    const low = filter('highpass', 95, 0.6, lim), pre = g(10 ** (MIX.master / 20), low);
    fx = g(1, pre); voice = g(1, pre);
    // One wall across the street. Off in the margin (paper has no echo) and while he is cured.
    // Two plain taps and no feedback loop.
    const far = filter('lowpass', 1500, 0.5, pre), tap = (s: number, v: number): DelayNode => { const n = two(c.createDelay(0.5)); n.delayTime.value = s; n.connect(g(v, far)); return n; };
    echo = two(c.createGain()); echo.gain.value = 0; echo.connect(tap(0.127, 1)); echo.connect(tap(0.291, 0.3));
    fx.connect(echo); voice.connect(echo);
    body = filter('peaking', 620, 0.8, pre, 4);
    wall = filter('lowpass', 2100, 0.5, body);
    music = g(10 ** (MIX.music / 20), wall); body.connect(echo);
    room(1);
    master.gain.setTargetAtTime(on ? 1 : 0, c.currentTime, 0.02);
  }

  function room(p: PlaceId | 0): void {
    if (!ctx) return;
    const t = ctx.currentTime;
    const [cut, wet] = ([[4000, 0], [2100, 0.08], [2600, 0.13], [3600, 0.1], [7000, 0], [6500, 0.06]] as const)[p];
    wall.frequency.setTargetAtTime(cut, t, 0.15); echo.gain.setTargetAtTime(wet, t, p ? 0.15 : 0.01);
  }

  const buffer = (data: Float32Array, sr: number): AudioBuffer => {
    const b = new AudioBuffer({ length: data.length, numberOfChannels: 1, sampleRate: sr }); // needs no context, so it can be made before the first touch
    b.getChannelData(0).set(level(data, sr)); return b;
  };
  function kept(key: string, sr: number, make: () => Float32Array): AudioBuffer {
    let b = store.get(key);
    if (!b) { b = buffer(make(), sr); store.set(key, b); }
    return b;
  }

  function play(b: AudioBuffer, o: PlayOpts): Live | undefined {
    if (!ctx || live.size >= MOST) return;
    const t = Math.max(ctx.currentTime, o.t ?? 0), src = ctx.createBufferSource(), gain = ctx.createGain(), peak = amp(o.db);
    src.buffer = b; src.playbackRate.value = o.rate ?? 1; gain.gain.value = peak;
    src.connect(gain);
    const l: Live = { src, gain, from: t, band: !!o.band, ...(o.says ? { says: o.says } : {}) };
    let end: AudioNode = gain;
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); gain.connect(p); end = l.pan = p; }
    end.connect(o.to ?? (o.band ? music : fx));
    src.start(t);
    if (o.len !== undefined) { gain.gain.setValueAtTime(peak, t + o.len); gain.gain.setTargetAtTime(0, t + o.len, 0.03); src.stop(t + o.len + 0.24); }
    src.onended = () => { src.disconnect(); gain.disconnect(); l.pan?.disconnect(); live.delete(l); };
    live.add(l);
    return l;
  }

  /** Fade something that is sounding, or cancel it if it has not begun. */
  function hush(l: Live, t: number, tau: number): void {
    if (l.from > t) { l.src.stop(0); l.gain.gain.cancelScheduledValues(0); l.gain.gain.value = 0; return; }
    l.gain.gain.cancelScheduledValues(t); l.gain.gain.setTargetAtTime(0, t, tau); l.src.stop(t + tau * 9);
  }
  function hushBand(tau: number, sag = 0): void {
    if (!ctx) return;
    for (const l of live) if (l.band) {
      if (sag) l.src.playbackRate.setTargetAtTime(l.src.playbackRate.value * sag, ctx.currentTime, tau * 1.5); // the bellows run out of air
      hush(l, ctx.currentTime, tau);
    }
  }

  /** Hik cannot talk with his mouth shut, and nobody talks over the four steps or the hold. */
  function hushTalk(): void {
    const t = ctx!.currentTime;
    for (const l of live) if (l.says === 'shut') hush(l, t, 0.012); else if (l.says === 'dip') { l.gain.gain.setTargetAtTime(l.gain.gain.value * 0.2, t, 0.02); delete l.says; }
    later = later.filter((l) => typeof l[1] === 'function' || !HIS.has(l[1]));
    talkEnd = Math.min(talkEnd, t);
  }
  const lastOf = new Map<Name, number>(), HIS: ReadonlySet<Name> = new Set(['mumble', 'ohq', 'proud', 'cones']);
  const noiseOf = (n: Name): AudioBuffer => { // never the same one twice running
    const many = n in VOICES ? SAYINGS : VARIANTS, was = lastOf.get(n) ?? 0, i = (was + 1 + Math.floor(rnd() * (many - 1))) % many;
    lastOf.set(n, i); return kept(`${n}${i}`, HI, KIT[n]);
  };
  /** What is to be heard a little later is made a little later, so that a busy moment is spread over many frames. */
  let later: [number, Name | (() => void), number, number, number, boolean][] = [];
  function comeOn(t: number): void {
    let some = 0;
    later = later.filter((l) => { if (l[0] > t + 0.1 || (some >= 2 && l[0] > t + 0.02)) return true; some++; if (typeof l[1] === 'function') l[1](); else hit(l[1], l[2], Math.max(0, l[0] - t), l[3], l[4], l[5]); return false; });
  }
  function hit(n: Name, db: number, t = 0, rate = 1, pan = 0, band = false): void {
    if (!ctx) return;
    if (t > 0.1) { later.push([ctx.currentTime + t, n, db, rate, pan, band]); return; }
    if (n in VOICES) opts.spy?.(n, ctx.currentTime + t);
    play(noiseOf(n), { db, t: ctx.currentTime + t, rate: rate * (n === 'proper' ? 1 : 0.985 + 0.03 * rnd()), pan, band, ...(n in VOICES ? { says: HIS.has(n) ? 'shut' : 'dip' } : {}) });
  }

  const doubled = (): boolean => !!view?.tricks.includes('oneEye') && !view.hik.holding;
  const out: Out = {
    note(inst, midi, t, len, db, pan = 0) {
      if (!ctx) return;
      const base = Math.round(midi / 3) * 3; // one recording per three semitones; more would not be heard
      const b = kept(`${inst}${base}${inst === 'bla' ? Math.floor(rnd() * 3) : ''}`, LO, () => INST[inst as Inst](hz(base)));
      const rate = 2 ** ((midi - base + band.lean * 0.7) / 12);
      play(b, { t, db, rate, pan, len, band: true, ...(inst === 'hik' ? { says: 'shut' } : {}) });
      // One eye shut: everybody has a double, a little late, on the other side. Hold, and it goes.
      if (doubled()) play(b, { t: t + 0.115, db: db - 3.5, rate: rate * 1.006, pan: pan > 0 ? -0.7 : 0.7, len, band: true });
    },
    hit(n, t, db, rate = 1, pan = 0) { if (ctx) hit(n, db, Math.max(0, t - ctx.currentTime), rate, pan, true); },
  };
  const band = createBand(out);

  // ---------- the held hiccup: a shut mouth climbing to the last note but one
  let held: { osc: OscillatorNode[]; wob: OscillatorNode; depth: GainNode; trem: GainNode; bright: BiquadFilterNode; air: AudioBufferSourceNode; airGain: GainNode; gain: GainNode; all: AudioNode[] } | undefined;
  let wave: PeriodicWave | undefined, lampWave: PeriodicWave | undefined;
  const harmonics = (h: number[]): PeriodicWave => ctx!.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]));

  function startHum(): void {
    const c = ctx!, t = c.currentTime;
    wave ??= harmonics([1, 0.62, 0.3, 0.2, 0.09, 0.1, 0.07, 0.05, 0.03, 0.02]);
    const gain = c.createGain(), bright = c.createBiquadFilter(), trem = c.createGain(), depth = c.createGain(), wob = c.createOscillator();
    gain.gain.value = 0; gain.connect(voice);
    bright.type = 'lowpass'; bright.frequency.value = 900; bright.Q.value = 2; bright.connect(gain);
    wob.frequency.value = 6.2; wob.connect(depth); depth.gain.value = 0;
    const tremIn = c.createGain(); tremIn.gain.value = 1; tremIn.connect(bright);
    trem.gain.value = 0; wob.connect(trem); trem.connect(tremIn.gain);
    const osc = [0, 9].map((det) => {
      const o = c.createOscillator(); o.setPeriodicWave(wave!); o.detune.value = det; o.frequency.value = hz(band.chord()[1] ?? 57);
      depth.connect(o.detune); o.connect(tremIn); o.start(t); return o;
    });
    const airGain = c.createGain(), air = c.createBufferSource(); // what leaks out through his nose
    air.buffer = kept('leak', LO, () => noise(LO, 1.7, 1, [0, 1500, 0.5, 1900, 1, 1500], 2)); air.loop = true; airGain.gain.value = 0;
    air.connect(airGain); airGain.connect(gain); air.start(t); wob.start(t);
    gain.gain.setTargetAtTime(amp(MIX.hum) * 0.3, t, 0.02);
    held = { osc, wob, depth, trem, bright, air, airGain, gain, all: [gain, bright, trem, tremIn, depth, wob, airGain, air, ...osc] };
  }
  function stopHum(): void {
    if (!held || !ctx) return;
    const h = held, t = ctx.currentTime; held = undefined;
    h.gain.gain.cancelScheduledValues(t); h.gain.gain.setTargetAtTime(0, t, 0.006);
    for (const n of [...h.osc, h.wob, h.air]) n.stop(t + 0.07);
    h.osc[0]!.onended = () => { for (const n of h.all) n.disconnect(); };
  }

  /** Where the hum is: up the notes of the chord that is playing, to F sharp, one stair from the end. At the door, a semitone under the house, and closing. */
  function humNote(v: GameView): number {
    const h = v.hik, cm = v.house?.keyCm;
    if (cm !== undefined && v.house!.phase === 'approach') return LEAD - centsFor(cm) / 100;
    const stairs = [...new Set(band.chord().slice(1).filter((m) => m < 65)), LEAD];
    const x = clamp((h.hold - 0.03) / 0.87, 0, 1) * (stairs.length - 1), i = Math.min(stairs.length - 2, Math.floor(x));
    const f = x - i, s = f * f * f * (f * (6 * f - 15) + 10); // leans on each step on the way
    return stairs[i]! + (stairs[i + 1]! - stairs[i]!) * s + h.strain * 0.45;
  }
  function moveHum(v: GameView): void {
    const h = held!, t = ctx!.currentTime, s = v.hik.strain, x = clamp(v.hik.hold / 0.9, 0, 1), home = v.house?.phase === 'approach' && v.house.keyCm !== undefined;
    const f = hz(humNote(v));
    for (const o of h.osc) o.frequency.setTargetAtTime(f, t, 0.014);
    // The shake is the warning. At the door it is in the loudness instead, so that the beating against the house stays clean.
    h.depth.gain.setTargetAtTime(s > 0 ? (home ? 6 : 45 + 170 * s) : 0, t, 0.03);
    h.trem.gain.setTargetAtTime(s > 0 ? 0.2 + 0.35 * s : 0, t, 0.03);
    h.wob.frequency.setTargetAtTime(6.2 + 5 * s + (rnd() - 0.5) * 2 * s, t, 0.05);
    h.bright.frequency.setTargetAtTime(700 + 900 * x + 2600 * s, t, 0.03);
    h.airGain.gain.setTargetAtTime(0.05 + 0.1 * x + 0.75 * s, t, 0.03);
    h.gain.gain.setTargetAtTime(amp(MIX.hum + 5 * x + 3.5 * s) * 0.2, t, 0.025);
  }

  // ---------- the porch light. It holds F sharp, and waits.
  let porch: { osc: OscillatorNode; gain: GainNode } | undefined;
  function moveLamp(v: GameView): void {
    const h = v.house, t = ctx!.currentTime;
    let db = -99;
    if (h && WALKING.has(v.hik.mode)) {
      const near = clamp(1 - (h.x - v.hik.x) / 11, 0, 1);
      if (h.phase === 'approach' || h.phase === 'waiting') db = MIX.homeHum - 14 + 17 * near;
    }
    if (db > -90 && !porch) {
      lampWave ??= harmonics([1, 0.7, 0.35, 0.12, 0.16, 0.05, 0.06]);
      const osc = ctx!.createOscillator(), gain = ctx!.createGain();
      osc.setPeriodicWave(lampWave); osc.frequency.value = hz(LEAD); gain.gain.value = 0; osc.connect(gain); gain.connect(voice); osc.start(); porch = { osc, gain };
    }
    if (!porch) return;
    if (db > -90) porch.gain.gain.setTargetAtTime(amp(db) * 0.26, t, 0.05);
    else { const p = porch; porch = undefined; p.gain.gain.setTargetAtTime(0, t, 0.06); p.osc.stop(t + 0.5); p.osc.onended = () => { p.osc.disconnect(); p.gain.disconnect(); }; }
  }

  // ---------- events
  let foot = 0, lastHic = -1, cured = false, story = 0, hopPhase = 0, hops = 0, sleepAt = 0, talkEnd = 0, spokeAt = -9, mumbledAt = -9, began = 0, fromX = 0, wasX = false, metHouse = 0, metCone = 0, coneAt = -9, prebenAt = 0, gruntAt = -9, sungUntil = 0, snores = 0, restarted = true;
  const cues = (list: Cue[], db: number, delay = 0): void => { for (const [t, n, d = 0, r = 1] of list) hit(n, db + d, delay + t, r); };

  function step(pitch: number): void {
    const t = ctx!.currentTime; foot ^= 1; band.step(t);
    const paper = band.place === 4;
    if (cured) { hit('cshoe', MIX.step + 3); return; }
    hit(paper ? (foot ? 'pshoe' : 'psock') : foot ? 'shoe' : 'sock', MIX.step + (foot ? 1.5 : -1) + pitch * 3 + (paper ? 2 : 0), 0, 1, foot ? 0.08 : -0.08);
    if (pitch > 0.05) {
      hushTalk();
      const m = climb(pitch);
      play(kept(`cluck${m}`, HI, () => cluck(hz(m))), { db: MIX.count + (pitch - 1) * 5 });
    }
    // Bicycles that are lying down ring once more as he walks across them.
    const o = view?.obstacles.find((b) => b.id === 'bikes' && b.fallen && view!.hik.x > b.x && view!.hik.x < b.x + b.w);
    if (o && view) ring(Math.floor(((view.hik.x - o.x) / o.w) * 6), MIX.bells - 9);
  }
  const ring = (i: number, db: number): void => {
    const m = BELLS[clamp(i, 0, 5)]!; play(kept(`bell${m}`, HI, () => bell(hz(m), 1.1)), { db, pan: (i - 2.5) * 0.14, rate: 0.998 + 0.004 * rnd() });
  };

  /** The next hiccup of every kind lies ready, and is used once. Making one takes a few milliseconds, and he does not wait. */
  const fresh = new Map<string, AudioBuffer>(), SIZES = [0.1, 0.3, 0.5, 0.7, 0.85, 1];
  function hicFor(how: How, p: number, itself: boolean): [string, () => AudioBuffer] {
    const size = how === 'let' ? SIZES.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)) : how === 'slip' ? 0.35 : 0;
    return [`${how}${size}${itself}`, () => buffer(hiccup(HI, how, size, itself), HI)];
  }
  const NEXT: [How, number, boolean][] = [['own', 0, false], ...SIZES.map((p): [How, number, boolean] => ['let', p, false]), ['slip', 0, false], ['after', 0, false], ['house', 0, false], ['house', 0, true], ['cone', 0, false]];
  function restock(): boolean {
    for (const [how, p, itself] of NEXT) { const [key, make] = hicFor(how, p, itself); if (!fresh.has(key)) { fresh.set(key, make()); return true; } }
    return false;
  }
  function hic(how: How, power: number, itself = false): void {
    const p = clamp(power, 0, 1), own = how !== 'cone';
    if (own) {
      if (ctx!.currentTime - lastHic < 0.05) return; // nobody can hiccup twice at once
      lastHic = ctx!.currentTime; stopHum(); hushTalk(); fromX = view?.hik.x ?? 0; tutti = undefined; band.stop(); hushBand(0.012); }
    const [key, make] = hicFor(how, p, itself);
    play(fresh.get(key) ?? make(), { db: MIX.hic[how] + (how === 'let' ? (p - 1) * 3 : 0), to: voice });
    fresh.delete(key);
    if (!own || cured) return;
    // Somebody in the band draws breath. Then nobody plays until he is down again.
    if (band.place !== 4 && rnd() < 0.7) hit('gasp', -38, 0.16 + 0.1 * rnd(), 0.9 + 0.3 * rnd(), rnd() - 0.5);
    if (p > 0.5) hit('whoosh', -37, 0.12, 1.15 - 0.3 * p);
  }

  const INTO: Record<ObstacleId, Cue[]> = {
    kerb: [[0, 'curb'], [0.02, 'scuff', -3]], bin: [[0, 'bin', 2]], lamp: [[0, 'gong', 2]], washing: [[0, 'cloth', 2], [0.12, 'cloth']],
    bikes: [[0, 'clatter', 1], [0.11, 'clatter', -1], [0.2, 'clatter', -3, 1.2]], hammock: [[0, 'cloth']], undrawn: [[0, 'tear', 1]],
    cone: [[0, 'tock', 1], [0.09, 'tock', -3, 1.2]], barrier: [[0, 'plank', 1], [0.1, 'plank', -3, 0.85], [0.2, 'relay', -6]],
    crossout: [[0, 'stroke', 1], [0.08, 'stroke', 0, 1.3], [0.17, 'strokelet']], ducks: [[0.05, 'quack'], [0.5, 'quack', -4, 1.1], [0.62, 'peep', -5]],
    jogger: [[0, 'tomp'], [0.32, 'morning']],
  };
  function fall(kind: string, thing: ObstacleId): void {
    stopHum(); band.stop(); hushBand(0.16, 0.55);
    const F = MIX.fall;
    if (rnd() < 0.5) hit('hWorry', MIX.homeTalk - 4, 2.1, 1, 0.5); // somewhere, she heard that
    cues(INTO[thing] ?? [], F - 1);
    hit('circle', MIX.pencil, 0.03, 1, 0.15);
    if (kind === 'bonk') cues([[0, 'tock', -1, 0.8], [0.07, 'pop', -2, 0.6], [0.4, 'inhat', -4], [0.85, 'tomp', -4], [1.05, 'sorry', -5, 0.96]], F);
    else if (kind === 'woken') cues([[0.12, 'preben', -1], [1.15, 'sorry', -5], [1.3, 'shake', -4]], F);
    else if (kind === 'out') cues([[0.06, 'waaah', -2], [0.98, 'psock', -7], [1.12, 'psock', -7, 1.1], [1.4, 'tock', -3], [1.6, 'sorry', -11, 0.9]], F);
    else cues([[0.05, 'oof', -1], [0.17, 'curb', -6, 0.7], [0.3, 'tomp', -1], [0.42, 'tock', -9, 1.2], [0.72, 'sorry', -3]], F);
  }

  // ---------- small talk. Sparse: he has nothing to say, and says it seldom.
  /** One voice at a time, and never while a hiccup is being held or counted down. */
  function say(n: Name, db: number, delay = 0, pan = 0, rate = 1): boolean {
    const t = ctx!.currentTime;
    if (t + delay < talkEnd || view?.hik.holding) return false;
    hit(n, db, delay, rate, pan); talkEnd = t + delay + 0.8; spokeAt = t; return true;
  }
  const TALL: ReadonlySet<ObstacleId> = new Set(['bin', 'barrier', 'crossout', 'ducks', 'jogger', 'cone', 'bikes']);
  function landed(p: number): void {
    const t = ctx!.currentTime, x = view?.hik.x ?? 0, quiet = t - spokeAt > 4 && !band.sings;
    if (!quiet || !view || view.house?.phase === 'approach') return;
    if (p > 0.35 && view.obstacles.some((o) => TALL.has(o.id) && !o.ghost && o.x > fromX && o.x + o.w < x + 0.3)) { if (rnd() < 0.4) say('proud', MIX.talk, 0.14); }
    else if (t - mumbledAt > 9 && t - began > 4 && rnd() < 0.35) { if (say('mumble', MIX.talk - 3, 0.2 + 0.2 * rnd(), 0, 0.96 + 0.1 * rnd())) mumbledAt = t; }
  }
  function others(v: GameView, t: number): void {
    const x = v.hik.x, h = v.house, mark = v.marks.some((m) => m.kind === 'x' && m.strength > 0 && !m.sleepy);
    if (mark && !wasX && !v.hik.holding && v.hik.mode === 'walk' && t - spokeAt > 7 && rnd() < 0.2) say('ohq', MIX.talk - 1);
    wasX = mark;
    if (h?.phase === 'waiting' && h.x !== metHouse) { metHouse = h.x; if (rnd() < 0.7) say(rnd() < 0.5 ? 'hHmm' : 'hWorry', MIX.homeTalk - 3, 0.1, 0.4); }
    for (const o of v.obstacles) {
      const far = o.x + o.w / 2 - x;
      if (o.id === 'hammock' && far > -3 && far < 7 && o.act < 0.1 && t > prebenAt) { prebenAt = t + 2.9; hit('presleep', MIX.asleep - Math.abs(far) * 0.8, 0, 1, clamp(far / 8, -0.5, 0.6)); }
      if (o.id === 'cone' && !o.word && o.act === 0 && far > 0 && far < 4.5 && o.key !== metCone && t - coneAt > 5) { metCone = o.key; if (rnd() < 0.5 && say('cones', MIX.talk - 3, 0, 0.35)) coneAt = t; }
    }
  }

  // ---------- together. For as long as he creeps, everything that was only a part is the whole song, holding the note before the last.
  let tutti: GainNode | undefined, joined = 0, keyWas = 0, creep = 0;
  function door(v: GameView, t: number, dt: number): void {
    const cm = v.house?.keyCm;
    if (cm === undefined || v.house!.phase !== 'approach' || !band.playing && v.hik.mode !== 'visit') { band.due = undefined; keyWas = 0; return; }
    if (keyWas > cm && dt > 0) { const speed = (keyWas - cm) / dt; creep = creep ? creep + (speed - creep) * 0.2 : speed; } else if (!keyWas) creep = v.hik.speed * 100;
    keyWas = cm;
    if (cm > 100) { band.due = t + (cm - 100) / Math.max(creep, 60); if (!band.playing) { band.start(t, false); } return; }
    band.due ??= t;
    if (!v.hik.holding) return;
    if (!tutti) { tutti = ctx!.createGain(); tutti.gain.value = 0; tutti.connect(voice); joined = 0; }
    if (joined < 9) { // they come in one after another, a frame apart
      const [i, m, d] = ([['house', LEAD, 0], ['bom', 50, -3], ['reed', 57, -8], ['reed', 60, -8], ['house', LEAD - 12, -3], ['reed', 62, -9], ['hum', 69, -8], ['hum', 74, -9],
        [({ 1: 'reed', 2: 'whistle', 3: 'cone', 4: 'hum', 5: 'whistle' } as const)[v.place], 81, -12]] as [Inst, number, number][])[joined++]!, base = Math.round(m / 3) * 3;
      play(kept(`${i}${base}`, LO, () => INST[i](hz(base))), { db: MIX.together + d, rate: 2 ** ((m - base) / 12), pan: (rnd() - 0.5) * 0.8, band: true, to: tutti });
    }
    tutti.gain.setTargetAtTime(10 ** ((-13 * clamp(cm / 100, 0, 1)) / 20), t, 0.04);
  }

  function one(e: GameEvent, all: GameEvent[]): void {
    const T = MIX.thing;
    switch (e.type) {
      case 'step': step(clamp(e.pitch, 0, 1)); break;
      case 'holdStart': break; // frame() follows hik.holding, so it cannot get stuck
      case 'full': hit('tock', T - 9, 0, 1.6); hit('tock', T - 12, 0.06, 1.75); break; // the hat lifts
      case 'hic': hic(e.how, e.power, e.how === 'house' && all.some((x) => x.type === 'gag' && x.id === 'houseHasIt')); break;
      case 'land': {
        const p = clamp(e.power, 0, 1);
        hit('land', MIX.land + 5 * p, 0, 1.1 - 0.2 * p); foot = 1;
        if (p > 0.5 && rnd() < 0.6) hit('oof', MIX.land - 2 + 3 * p, 0.03, 0.95 + 0.2 * rnd());
        if (!cured) {
          const now = ctx!.currentTime;
          band.sings = now - began > 18 && rnd() < 0.7;
          band.start(now, restarted); restarted = false;
          landed(p);
        }
        break;
      }
      case 'near': hit('whoosh', T - 5); hit('gasp', T - 4, 0.09, 1.5); break;
      case 'hat': hit('tock', T); hit('flutter', T - 3, 0.05); break;
      case 'bikeFall': hit('clatter', T - 5 - e.i * 0.5, 0.05, 0.92 + e.i * 0.04, (e.i - 2.5) * 0.12); ring(e.i, MIX.bells); break;
      case 'coneCaught': hit('squeak', T, 0, 1, 0.3); break;
      case 'lampBend': hit('lamp', T - 1, 0, 1, 0.25); break;
      case 'joggerHi': hit('morning', T + 2, 0, 1, 0.3); break;
      case 'ducks': hit('quack', T - 1, 0, 1, 0.2); for (let i = 0; i < 4; i++) hit('peep', T - 4 - i, 0.2 + i * 0.11, 0.94 + i * 0.07, 0.2 + i * 0.08); hit('tock', T - 9, 0.62, 1.9, 0.5); break;
      case 'pickup':
        if (e.id === 'water') hit('glug', T + 2);
        else if (e.id === 'sandwich') cues([[0, 'sash', -1], [0.3, 'paper'], [0.42, 'splat', -6, 1.3], [0.6, 'mmYes', 1]], T);
        else { hit('cloth', T); hit('boo', T + 1, 0.04); cure(true); }
        break;
      case 'cureEnd': cure(false); break;
      case 'sandwichUsed': cues([[0, 'splat', 4], [0.12, 'mmHm', 1], [0.22, 'pop', 3, 0.8]], T); break;
      case 'gate': cues([[0, 'latch'], [0.55, 'keys', -4]], T); break;
      case 'gag': story = ctx!.currentTime + 1.9; music.gain.setTargetAtTime(10 ** ((MIX.music - 5) / 20), ctx!.currentTime, 0.05); cues(GAGS[e.id][e.phase], MIX.story - 2); break;
      case 'measure': { const at = ctx!.currentTime + 0.3; later.push([at, () => play(buffer(twoNotes(centsFor(e.cm)), LO), { db: MIX.measure, t: at, to: voice }), 0, 0, 0, false]); break; }
      case 'fall': fall(e.kind, e.by); break;
      case 'restart':
        later = []; stopHum(); hushBand(0.02); band.stop(); for (const l of live) if (!l.band) hush(l, ctx!.currentTime, 0.03);
        restarted = true; began = ctx!.currentTime; cured = false; band.due = undefined; room(band.place); hit('whoosh', T - 4, 0, 0.8); hit('gasp', -33, 0.12); break;
      case 'place': break; // the band changes hands at the next beat, see frame()
      case 'trick': if (e.on) hit(({ oneEye: 'pop', dejaVu: 'relay', catching: 'tock', words: 'pen', lean: 'lean' } as const)[e.id], T - 6); break;
      case 'record': hit('chalk', T); hit('hey', T, 0.12); break;
    }
  }
  function cure(yes: boolean): void {
    cured = yes;
    if (yes) { stopHum(); band.stop(); hushBand(0.012); room(0); hit('proper', MIX.talk, 1.05); } else { room(band.place); hit('gasp', -30); }
  }

  // ---------- each frame
  let stride = 0, strideT = 0, hat = 0;
  const wishes: (() => void)[] = []; let wishFor = 0, nap = 0;
  const NEEDS: Record<PlaceId, [Inst, number, number][]> = {
    1: [['hum', 60, 75], ['reed', 57, 66], ['bom', 45, 54]], 2: [['bom', 48, 63], ['hum', 57, 75], ['whistle', 69, 78]],
    3: [['cone', 57, 75], ['granny', 45, 54]], 4: [['hum', 60, 75]], 5: [['whistle', 75, 87], ['milk', 57, 66], ['bom', 45, 54], ['hum', 60, 75]],
  };
  /** Makes one note every third frame, for this place and then the next, so that no frame has to make several. Begins before the first touch. */
  function rehearse(p: PlaceId): void {
    if (nap = (nap + 1) % 3) return;
    if (restock()) return;
    if (wishFor !== p) {
      const first = !wishFor; wishFor = p; wishes.length = 0;
      for (const q of [p, (p % 5) + 1] as PlaceId[]) {
        for (const [i, a, z] of NEEDS[q]) for (let m = a; m <= z; m += 3) wishes.push(() => kept(`${i}${m}`, LO, () => INST[i](hz(m))));
        // the end of the song needs everybody at once
        if (first && q === p) for (const [i, a, z] of [['house', 51, 75], ['reed', 57, 66], ['hik', 63, 75], ['hum', 69, 75], ['bom', 45, 51]] as [Inst, number, number][]) for (let m = a; m <= z; m += 3) wishes.push(() => kept(`${i}${m}`, LO, () => INST[i](hz(m))));
        if (first && q === p) for (const n of ['shoe', 'sock', 'land', 'tk', 'gasp', 'whoosh', 'curb'] as Name[]) for (let k = 0; k < VARIANTS; k++) wishes.push(() => kept(`${n}${k}`, HI, KIT[n]));
      }
    }
    wishes.shift()?.();
  }

  function frame(v: GameView): void {
    if (on && !away) rehearse(v.place);
    if (!ctx || !on || away || (ctx.state !== 'running' && !opts.ctx)) { view = v; return; }
    const t = ctx.currentTime, h = v.hik, was = view; view = v;
    comeOn(t);
    // Feet are the clock.
    const ds = h.stride - stride, dt = t - strideT;
    if ((h.mode === 'walk' || h.mode === 'visit') && was?.hik.mode === h.mode && ds > 0 && ds < 3 && dt > 0.001 && dt < 0.1) band.stepTime += (clamp((Math.PI * dt) / ds, 0.11, 0.7) - band.stepTime) * 0.12;
    stride = h.stride; strideT = t;
    band.night = v.night; band.tricks = v.tricks; band.holding = h.holding && h.hold > 0.08; band.lean = v.tricks.includes('lean') ? h.slope : 0;
    if (band.place !== v.place) { band.place = v.place; if (!cured) room(v.place); }
    if (story && t > story) { story = 0; music.gain.setTargetAtTime(10 ** (MIX.music / 20), t, 0.3); }

    const free = WALKING.has(h.mode);
    // He may pick up the sheet in mid-air, so being cured lasts until we are told, or until he plainly is not.
    if (h.mode === 'cured' && !cured) cure(true); else if (cured && h.mode === 'walk' && was?.hik.mode === 'walk') cure(false);
    // If nobody told us he landed (a first frame, a resumed game), begin anyway once he is walking.
    if (free && h.mode === 'walk' && !cured && !band.playing && h.sinceHic > 0.05 && was?.hik.mode === 'walk') { band.start(t, restarted); restarted = false; }
    if (!free && band.playing) { band.stop(); hushBand(0.1, 0.7); }
    if (free) door(v, t, dt); else band.due = undefined;
    band.run(t);
    if (free && !cured) others(v, t);

    if (h.holding && free) { 
      if (!held) {
        hushTalk(); startHum();
        // A small grunt as he folds himself under something, and then the mouth is shut.
        if (v.obstacles.some((o) => (o.id === 'lamp' || o.id === 'hammock') && o.x + o.w > h.x && o.x < h.x + 2.6) && rnd() < 0.8) { gruntAt = t; hit('grunt', MIX.talk + 1); }
      }
      if (t - gruntAt > 0.07) moveHum(v);
    } else stopHum();
    if (v.house?.phase !== 'behind') hops = 0;
    else if (free) {
      const old = hopPhase; hopPhase = (hopPhase + dt / 0.46) % 1;
      if (hopPhase < old) { // a note to a hop: she hums the end of his song, in tune, behind the roofs
        hit('hop', MIX.thing - 9, 0, 0.95 + 0.1 * rnd(), 0.35);
        const n = ENDING[2 + (hops++ % (ENDING.length - 2))]!; out.note('house', n[1] - 12, t, 0.4, MIX.homeTalk + 1, 0.4);
      }
    }
    moveLamp(v);
    if (hat > 0 && h.hatOff === 0 && free) { hit('tock', MIX.thing - 1, 0, 0.9); }
    hat = h.hatOff;
    if (h.mode === 'asleep') {
      // He snores a few times and then so does the phone. In between, the house finishes the tune.
      if (!sleepAt) { sleepAt = t + 0.4; snores = 0; }
      if (t > sleepAt && snores < 9) { hit('hiksnore', MIX.asleep + 1); sleepAt = t + 3.1; if (!snores++) sungUntil = t + 1.4 + band.lullaby(t + 1.4); }
    } else if (sleepAt) { if (sungUntil) hushBand(0.05); sungUntil = 0; sleepAt = 0; }
  }

  const wake = (): void => { if (ctx && 'resume' in ctx && !opts.ctx && !away && on && ctx.state !== 'running') void (ctx as AudioContext).resume(); };
  return {
    unlock() {
      if (!ctx) {
        const C = opts.ctx ? undefined : globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!opts.ctx && !C) return;
        try { build(opts.ctx ?? new C!({ latencyHint: 'interactive' })); } catch { ctx = undefined; return; }
      }
      wake();
    },
    setOn(v) {
      on = v;
      if (!ctx) return;
      master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.015);
      if (v) wake(); else {
        stopHum(); band.stop(); hushBand(0.02);
        if (!opts.ctx) setTimeout(() => { if (!on && ctx) void (ctx as AudioContext).suspend(); }, 200); // off costs no battery
      }
    },
    suspend() { away = true; stopHum(); band.stop(); hushBand(0.01); if (ctx && !opts.ctx) void (ctx as AudioContext).suspend(); },
    resume() { away = false; wake(); },
    events(list) {
      if (!ctx || !on || away || (ctx.state !== 'running' && !opts.ctx)) return;
      for (const e of list) one(e, list);
    },
    frame,
  };
}
