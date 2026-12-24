// Fifteen minutes on a sofa, for tools/audio-check.py: the real game, played in many short runs, with a sound card that only takes notes.
// Not part of the game: only the sound board imports it.
import { createBot, type Player } from '../core/bot';
import { createGame } from '../core/game';
import { createProgress } from '../core/run';
import { STEP } from '../core/tuning';
import { createAudio } from './index';
import type { GameEvent } from '../contract';

/** Somebody on a sofa: slow to see, and lets go too early or too late one time in twenty. Has found out about lids. */
export const SOFA: Player = { reaction: 0.2, shaky: 0.05, lapse: 0.07, lapseBy: 0.28, brave: true, showy: 0.4 };

type Heard = [slot: string, at: number, db: number, seconds: number];
export interface Evening { heard: Heard[]; events: [number, string][]; runs: number[]; late: [string, number][] }

/** A sound card without sound. Buffers end when they should; everything else says yes to everything. */
function silentCard(): { ctx: BaseAudioContext; tick(t: number): void } {
  let now = 0;
  const yes: unknown = new Proxy(() => yes, { get: (_t, k) => (k === 'value' ? 1 : k === Symbol.toPrimitive ? () => 1 : yes), set: () => true });
  interface Source { until: number; onended?: (() => void) | null; buffer?: AudioBuffer; loop?: boolean }
  const sources = new Set<Source>();
  const source = (): unknown => {
    const rate = { value: 1, setTargetAtTime() {}, setValueAtTime() {} }, own: Record<string, unknown> & Source = {
      until: Infinity, playbackRate: rate, connect: () => yes, disconnect() {},
      start(t = now) { own.until = own.buffer && !own.loop ? Math.max(t, now) + own.buffer.duration / rate.value : Infinity; sources.add(own); },
      stop(t = now) { own.until = Math.min(own.until, Math.max(t, now)); sources.add(own); }, frequency: yes, detune: yes, setPeriodicWave() {},
    };
    return own;
  };
  const ctx = new Proxy({} as Record<string | symbol, unknown>, {
    get: (_t, k) => (k === 'currentTime' ? now : k === 'state' ? 'running' : k === 'sampleRate' ? 44100 : k === 'createBufferSource' || k === 'createOscillator' ? source : yes),
  }) as unknown as BaseAudioContext;
  return { ctx, tick(t) { now = t; for (const s of [...sources]) if (s.until <= t) { sources.delete(s); s.onended?.(); } } };
}

export function evening(minutes: number, seed: number, music = true): Evening {
  let time = 0; const card = silentCard(), heard: Heard[] = [], events: [number, string][] = [], runs: number[] = [], late: [string, number][] = [];
  const audio = createAudio({ ctx: card.ctx, seed, heard: (...h) => heard.push(h), late: (slot) => { if (time > 60) late.push([slot, time]); } });
  audio.setMusic?.(music);
  const save = { ...createProgress(), firstDone: true, walks: 5, lids: 9 }, game = createGame({ seed, save }), bot = createBot(game, SOFA, seed + 1);
  for (let i = 0; i < 1500; i++) audio.frame(game.view());
  audio.unlock();
  let left = 0, began = 0, wait = 0;
  const dt = 1 / 60;
  for (let t = 0; t < minutes * 60; t += dt) {
    card.tick(time = t);
    for (left += dt; left >= STEP; left -= STEP) {
      bot.play(); game.step();
      if (game.over) {
        if (!wait) { runs.push(t - began); wait = t + 1 + ((runs.length * 7) % 5) * 0.4; } // reads the excuse, and goes again
        if (t > wait) { wait = 0; began = t; game.press(); game.release(); }
      }
    }
    const list: GameEvent[] = game.drainEvents();
    for (const e of list) events.push([t, e.type === 'hic' ? `hic ${e.how} ${e.power.toFixed(2)}${e.big ? ' big' : ''}` : e.type === 'bounce' ? `bounce ${e.n}` : e.type]);
    audio.events(list); audio.frame(game.view());
  }
  return { heard, events, runs, late };
}
