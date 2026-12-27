// The held hiccup: a shut mouth going up a few stairs to F sharp, and shaking there. It is the instrument the thumb plays, 28 times a minute:
// there the moment the finger is down, and its pitch is how much he has saved up, the same note for the same hold through a whole walk.
// What changes with power is pitch and brightness, hardly loudness: something heard this often may be clear, never loud.
import type { GameView } from '../contract';
import { clamp, hz, rnd } from './dsp';
import type { Desk } from './desk';
import { atDoor, centsFor } from './door';
import { humNote, STAIRS, stairsIn } from './key';
import { amp, MIX } from './mix';
import { LEAD } from './song';

interface Held {
  osc: OscillatorNode[]; wob: OscillatorNode; depth: GainNode; trem: GainNode; bright: BiquadFilterNode;
  air: AudioBufferSourceNode; airGain: GainNode; gain: GainNode; all: AudioNode[];
}

/** Lips shut, teeth shut, or all through the nose. Another one at every hold: the note is the same, the mouth is not. */
const MOUTHS = [[0, 1, 0.62, 0.3, 0.2, 0.09, 0.1, 0.07, 0.05, 0.03, 0.02], [0, 1, 0.35, 0.5, 0.12, 0.2, 0.05, 0.12, 0.03, 0.06], [0, 0.8, 1, 0.35, 0.1, 0.05, 0.03]];

/** `home`: the home note of whoever is playing, or of the street. */
export function createHum(desk: Desk, home: () => number) {
  let held: Held | undefined, which = 0, mouth = -1;
  const waves: PeriodicWave[] = [];
  const stairs = (): number[] => stairsIn(which, home());

  function start(v: GameView): void {
    const door = atDoor(v) !== undefined;
    if (!door) mouth = (mouth + 1 + Math.floor(rnd() * (MOUTHS.length - 1))) % MOUTHS.length; // never the same mouth twice running
    const c = desk.ctx!, t = c.currentTime, f = hz(note(v)), kind = door ? 0 : mouth, m = MOUTHS[kind]!;
    const wave = waves[kind] ??= c.createPeriodicWave(new Float32Array(m.length), new Float32Array(m));
    const gain = c.createGain(), bright = c.createBiquadFilter(), into = c.createGain(), trem = c.createGain(), depth = c.createGain(), wob = c.createOscillator();
    gain.gain.value = 0; gain.connect(desk.voice);
    bright.type = 'lowpass'; bright.frequency.value = 900; bright.Q.value = 2; bright.connect(gain);
    into.connect(bright); trem.gain.value = 0; trem.connect(into.gain);
    wob.frequency.value = 6.2; wob.connect(depth); wob.connect(trem); depth.gain.value = 0;
    const osc = [0, 9].map((det) => {
      const o = c.createOscillator(); o.setPeriodicWave(wave); o.detune.value = det + (door ? 0 : (rnd() - 0.5) * 8); o.frequency.value = f; // a few cents either way: nobody hums the same note twice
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
    return cm !== undefined ? LEAD - centsFor(cm) / 100 : humNote(stairs(), v.hik.hold, v.hik.strain);
  }

  function move(v: GameView): void {
    const h = held!, t = desk.now, s = v.hik.strain, x = clamp(v.hik.hold / 0.9, 0, 1), door = atDoor(v) !== undefined, f = hz(note(v));
    for (const o of h.osc) o.frequency.setTargetAtTime(f, t, 0.014);
    // On the street the shake is the warning. At the door nothing may shake but the distance between him and the house,
    // so there the warning is the breath that gets out through his nose.
    h.osc[1]!.detune.setTargetAtTime(door ? 0 : 9, t, 0.01);
    h.depth.gain.setTargetAtTime(s > 0 && !door ? 45 + 170 * s : 0, t, 0.03);
    h.trem.gain.setTargetAtTime(s > 0 && !door ? 0.2 + 0.35 * s : 0, t, 0.03);
    h.wob.frequency.setTargetAtTime(6.2 + 5 * s + (rnd() - 0.5) * 2 * s, t, 0.05);
    if (door) { // exactly as it was: there he has to hear how close he is, and nothing else
      h.bright.frequency.setTargetAtTime(700 + 700 * x + 500 * s, t, 0.03); h.airGain.gain.setTargetAtTime(0.05 + 0.1 * x + 1.2 * s, t, 0.03);
      h.gain.gain.setTargetAtTime(amp(MIX.humAtDoor + 3 * x) * 0.2, t, 0.025); return;
    }
    // The mouth opens as it fills: 700 Hz at a tap, 2600 at the top. That, and the note, is the power; it gets hardly louder.
    h.bright.frequency.setTargetAtTime(700 + 1900 * x + 900 * s, t, 0.03);
    h.airGain.gain.setTargetAtTime(0.05 + 0.1 * x + 0.4 * s, t, 0.03);
    // There at once: nine tenths of it within 40 ms, and a little more of it for the first fifth of a second, as a plucked string has.
    const pluck = MIX.humPluck * Math.exp(-v.hik.hold / 0.11);
    h.gain.gain.setTargetAtTime(amp(MIX.hum + pluck + MIX.humRise * x + 3 * s) * 0.2, t, v.hik.hold < 0.1 ? 0.014 : 0.03);
  }
  return {
    start, stop, move, get on() { return !!held; },
    /** The sound card is another one: what was made on the old one is gone. */
    forget(): void { held = undefined; waves.length = 0; },
    /** Another walk: other stairs to the same top. */
    walk(): void { which = (which + 1 + Math.floor(rnd() * (STAIRS.length - 1))) % STAIRS.length; },
    /** Where the hum begins. The lip pop is tuned to it. */
    get bottom() { return stairs()[0]!; },
  };
}
