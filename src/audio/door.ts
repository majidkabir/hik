// At the door everything that was only a part is the whole song, holding the note before the last.
// The house holds F sharp. Hik is under her by one cent for every centimetre, so the beating slows down as he gets closer.
import type { GameView } from '../contract';
import type { Finale } from './finale';
import { clamp, hz, rnd } from './dsp';
import type { Desk } from './desk';
import { amp, gain, MIX } from './mix';
import type { Inst } from './sounds';
import { LEAD } from './song';

/** The key is out: how many centimetres. Undefined anywhere else. */
export const atDoor = (v: GameView): number | undefined => (v.house?.phase === 'approach' ? v.house.keyCm : undefined);
/** How far under the house he sounds, in cents. One is one, from 100 down. */
export const centsFor = (cm: number): number => clamp(cm <= 100 ? cm : 100 + (cm - 100) * 0.6, 0, 700);
/** The nearest recording, and how much faster to play it. */
export const recording = (inst: Inst, midi: number): [string, number] => { const base = Math.round(midi / 3) * 3; return [`inst:${inst}:${base}`, 2 ** ((midi - base) / 12)]; };

/** Who comes in, in this order. Nobody but the house may be near F sharp 370, or the beating is lost. */
const PARTS: [Inst, number, number][] = [
  ['still', LEAD, 4], ['bom', 50, -5], ['reed', 57, -9], ['reed', 60, -9], ['still', LEAD - 12, -5], ['hum', 69, -9], ['hum', 74, -10], ['horn', 81, -14], ['cello', 57, -8], ['choir', 62, -11]];
/** How many of them, door by door. At the fifth the whole street holds its breath, and he is alone with it. */
const JOIN = [1, 3, 6, 10, 0];
const LAMP = [0, 1, 0.7, 0.35, 0.12, 0.16, 0.05, 0.06];

export function createDoor(desk: Desk, finale: Finale) {
  let tutti: GainNode | undefined, joined = 0, keyWas = 0, creep = 0;
  let porch: { osc: OscillatorNode; gain: GainNode } | undefined, wave: PeriodicWave | undefined;

  /** With the song, or, when it was heard a moment ago, with only the one note that he can measure himself against. */
  function together(v: GameView, dt: number, song: boolean, nth = 1): void {
    const cm = atDoor(v), t = desk.now;
    if (cm === undefined) { finale.due = undefined; keyWas = 0; return; }
    if (keyWas > cm && dt > 0) { const speed = (keyWas - cm) / dt; creep = creep ? creep + (speed - creep) * 0.2 : speed; } else if (!keyWas) creep = v.hik.speed * 100;
    keyWas = cm;
    if (cm > 100) { finale.due = song ? t + (cm - 100) / Math.max(creep, 60) : undefined; return; }
    if (song) finale.due ??= t;
    if (!v.hik.holding) return;
    if (!tutti) { tutti = desk.ctx!.createGain(); tutti.gain.value = 0; tutti.connect(desk.voice); joined = 0; }
    if (joined < (nth >= 5 ? 0 : song ? JOIN[nth - 1]! : 1)) { // one after another, a frame apart
      const [who, m, d] = PARTS[joined++]!, [slot, rate] = recording(who, m);
      desk.play(desk.get(slot), { db: MIX.together + d, rate, pan: who === 'still' ? 0 : (rnd() - 0.5) * 0.8, band: true, to: tutti });
    }
    tutti.gain.setTargetAtTime(gain(-6 * clamp(cm / 100, 0, 1)), t, 0.04);
  }

  /** The porch light. It holds F sharp, and waits. */
  function lamp(v: GameView, awake: boolean): void {
    const h = v.house, t = desk.now;
    let db = -99;
    if (h?.phase === 'waiting' || h?.phase === 'approach') {
      if (v.hik.mode === 'asleep') db = h.p < 1 ? MIX.lamp - 2 : -99; // she has it with her when she comes to find him
      else if (awake) {
        const near = clamp(1 - (h.x - v.hik.x) / 11, 0, 1), cm = atDoor(v);
        db = MIX.lamp - 12 + 15 * near;
        if (cm !== undefined && cm < 160) db += (MIX.lampAtDoor - MIX.lamp - 3) * clamp((160 - cm) / 60, 0, 1);
      }
    }
    if (db > -90 && !porch) {
      wave ??= desk.ctx!.createPeriodicWave(new Float32Array(LAMP.length), new Float32Array(LAMP));
      const osc = desk.ctx!.createOscillator(), g = desk.ctx!.createGain();
      osc.setPeriodicWave(wave); osc.frequency.value = hz(LEAD); g.gain.value = 0; osc.connect(g); g.connect(desk.voice); osc.start(); porch = { osc, gain: g };
    }
    if (!porch) return;
    if (db > -90) { porch.gain.gain.setTargetAtTime(amp(db) * 0.26, t, 0.05); return; }
    const p = porch; porch = undefined;
    p.gain.gain.setTargetAtTime(0, t, 0.06); p.osc.stop(t + 0.5); p.osc.onended = () => { p.osc.disconnect(); p.gain.disconnect(); };
  }
  return { together, lamp, letGo: () => { tutti = undefined; }, /** The sound card is another one. */ forget: () => { tutti = porch = wave = undefined; } };
}
