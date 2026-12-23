// The held hiccup: a shut mouth climbing a few stairs, never the same ones twice running, and shaking on the top one.
import type { GameView } from '../contract';
import { clamp, hz, pick, rnd } from './dsp';
import type { Desk } from './desk';
import { atDoor, centsFor } from './door';
import { amp, MIX } from './mix';
import { LEAD } from './song';

interface Held {
  osc: OscillatorNode[]; wob: OscillatorNode; depth: GainNode; trem: GainNode; bright: BiquadFilterNode;
  air: AudioBufferSourceNode; airGain: GainNode; gain: GainNode; all: AudioNode[];
}

/** Three or four stairs, the last of them the top. Which ones, he decides every time. */
const STAIRS = [[57, 60, 62, 66], [57, 62, 64, 66], [59, 62, 66], [54, 57, 60, 66], [57, 61, 64, 66], [59, 64, 66]];
/** Lips shut, teeth shut, or all through the nose. */
const MOUTHS = [[0, 1, 0.62, 0.3, 0.2, 0.09, 0.1, 0.07, 0.05, 0.03, 0.02], [0, 1, 0.35, 0.5, 0.12, 0.2, 0.05, 0.12, 0.03, 0.06], [0, 0.8, 1, 0.35, 0.1, 0.05, 0.03]];

export function createHum(desk: Desk) {
  let held: Held | undefined, key = 0, stairs = STAIRS[0]!;
  const waves: PeriodicWave[] = [];

  function start(v: GameView): void {
    stairs = pick(STAIRS); key = pick([-4, -2, 0, 1, 3]);
    const c = desk.ctx!, t = c.currentTime, f = hz(note(v)), which = atDoor(v) === undefined ? Math.floor(rnd() * MOUTHS.length) : 0, m = MOUTHS[which]!;
    const wave = waves[which] ??= c.createPeriodicWave(new Float32Array(m.length), new Float32Array(m));
    const gain = c.createGain(), bright = c.createBiquadFilter(), into = c.createGain(), trem = c.createGain(), depth = c.createGain(), wob = c.createOscillator();
    gain.gain.value = 0; gain.connect(desk.voice);
    bright.type = 'lowpass'; bright.frequency.value = 900; bright.Q.value = 2; bright.connect(gain);
    into.connect(bright); trem.gain.value = 0; trem.connect(into.gain);
    wob.frequency.value = 6.2; wob.connect(depth); wob.connect(trem); depth.gain.value = 0;
    const osc = [0, 9].map((det) => {
      const o = c.createOscillator(); o.setPeriodicWave(wave); o.detune.value = det; o.frequency.value = f;
      depth.connect(o.detune); o.connect(into); o.start(t); return o;
    });
    const airGain = c.createGain(), air = c.createBufferSource(); // what leaks out through his nose
    air.buffer = desk.get('leak'); air.loop = true; airGain.gain.value = 0;
    air.connect(airGain); airGain.connect(gain); air.start(t); wob.start(t);
    held = { osc, wob, depth, trem, bright, air, airGain, gain, all: [gain, bright, into, trem, depth, wob, airGain, air, ...osc] };
  }

  function stop(): void {
    if (!held || !desk.ctx) return;
    const h = held, t = desk.now; held = undefined;
    h.gain.gain.cancelScheduledValues(t); h.gain.gain.setTargetAtTime(0, t, 0.006);
    for (const n of [...h.osc, h.wob, h.air]) n.stop(t + 0.07);
    h.osc[0]!.onended = () => { for (const n of h.all) n.disconnect(); };
  }

  /** Up the stairs, to the top one at full power. At the door: under the house, and closing. */
  function note(v: GameView): number {
    const cm = atDoor(v);
    if (cm !== undefined) return LEAD - centsFor(cm) / 100;
    const x = clamp((v.hik.hold - 0.03) / 0.87, 0, 1) * (stairs.length - 1), i = Math.min(stairs.length - 2, Math.floor(x));
    const f = x - i, s = f * f * f * (f * (6 * f - 15) + 10); // leans on each step on the way
    return key + stairs[i]! + (stairs[i + 1]! - stairs[i]!) * s + v.hik.strain * 0.45;
  }

  function move(v: GameView): void {
    const h = held!, t = desk.now, s = v.hik.strain, x = clamp(v.hik.hold / 0.9, 0, 1), home = atDoor(v) !== undefined, f = hz(note(v));
    for (const o of h.osc) o.frequency.setTargetAtTime(f, t, 0.014);
    // On the street the shake is the warning. At the door nothing may shake but the distance between him and the house,
    // so there the warning is the breath that gets out through his nose.
    h.osc[1]!.detune.setTargetAtTime(home ? 0 : 9, t, 0.01);
    h.depth.gain.setTargetAtTime(s > 0 && !home ? 45 + 170 * s : 0, t, 0.03);
    h.trem.gain.setTargetAtTime(s > 0 && !home ? 0.2 + 0.35 * s : 0, t, 0.03);
    h.wob.frequency.setTargetAtTime(6.2 + 5 * s + (rnd() - 0.5) * 2 * s, t, 0.05);
    h.bright.frequency.setTargetAtTime(700 + 700 * x + (home ? 500 : 1100) * s, t, 0.03);
    h.airGain.gain.setTargetAtTime(0.05 + 0.1 * x + (home ? 1.2 : 0.4) * s, t, 0.03);
    // A tap is no hum at all. It is there from about a third of a second.
    const there = home ? 0 : -26 * (1 - clamp((v.hik.hold - 0.12) / 0.24, 0, 1));
    h.gain.gain.setTargetAtTime(amp((home ? MIX.humAtDoor + 3 * x : MIX.hum + 3 * x + 3 * s) + there) * 0.2, t, 0.025);
  }
  return { start, stop, move, get on() { return !!held; } };
}
