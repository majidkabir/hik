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
/** walks: when each walk began and ended, in seconds, and how far it got. */
export interface Evening { heard: Heard[]; events: [number, string][]; runs: number[]; late: [string, number][]; walks: { from: number; to: number; metres: number }[]; /** The walk that was not over when the evening was: time that he walked, and was heard, like any other. */ open?: { from: number; to: number; metres: number }; /** How many sound cards were made (only counted with `lose`). */ cards: number }

/** A sound card without sound. Buffers end when they should; everything else says yes to everything. */
export function silentCard(): { ctx: BaseAudioContext; tick(t: number): void; /** As a phone does when it takes the sound away for good. */ close(): void } {
  let now = 0, state = 'running';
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
    get: (_t, k) => (k === 'currentTime' ? now : k === 'state' ? state : k === 'sampleRate' ? 44100 : k === 'createBufferSource' || k === 'createOscillator' ? source : yes),
  }) as unknown as BaseAudioContext;
  return { ctx, tick(t) { now = t; for (const s of [...sources]) if (s.until <= t) { sources.delete(s); s.onended?.(); } }, close() { state = 'closed'; } };
}

/** best: his record so far, in metres. lose: at this second the phone takes the sound card away for good, and at the next touch the game has to make another. Then the game makes its own cards, as on a phone, out of silent ones. */
export function evening(minutes: number, seed: number, music = true, who: Player = SOFA, lose?: number, best?: number): Evening {
  let time = 0, card = silentCard(), born = 0, cards = 0; const heard: Heard[] = [], events: [number, string][] = [], runs: number[] = [], late: [string, number][] = [], walks: Evening['walks'] = [];
  const g = globalThis as { AudioContext?: unknown }, was = g.AudioContext;
  if (lose !== undefined) g.AudioContext = class { constructor() { card = silentCard(); born = time; cards++; return card.ctx as object; } };
  const audio = createAudio({ ...(lose === undefined ? { ctx: card.ctx } : {}), seed, heard: (slot, at, db, seconds) => heard.push([slot, at + born, db, seconds]), late: (slot) => { if (time > 60) late.push([slot, time]); } });
  audio.setMusic?.(music);
  const save = { ...createProgress(), firstDone: true, walks: 5, lids: 9, ...(best ? { best } : {}) }, game = createGame({ seed, save }), bot = createBot(game, who, seed + 1);
  for (let i = 0; i < 1500; i++) audio.frame(game.view());
  audio.unlock();
  let left = 0, began = 0, wait = 0;
  const dt = 1 / 60;
  for (let t = 0; t < minutes * 60; t += dt) {
    if (lose !== undefined && t >= lose) { lose = Infinity; card.close(); audio.unlock(); } // gone, and he touches the glass again
    card.tick((time = t) - born);
    for (left += dt; left >= STEP; left -= STEP) {
      bot.play(); game.step();
      if (game.over) {
        if (!wait) { runs.push(t - began); walks.push({ from: began, to: t, metres: game.view().dist }); wait = t + 1 + ((runs.length * 7) % 5) * 0.4; } // reads the excuse, and goes again
        if (t > wait) { wait = 0; began = t; game.press(); game.release(); }
      }
    }
    const list: GameEvent[] = game.drainEvents();
    for (const e of list) events.push([t, e.type === 'hic' ? `hic ${e.how} ${e.power.toFixed(2)}${e.big ? ' big' : ''}` : e.type === 'bounce' ? `bounce ${e.n}` : e.type === 'gag' ? `gag ${e.phase}` : e.type]);
    audio.events(list); audio.frame(game.view());
  }
  if (lose !== undefined) g.AudioContext = was;
  return { heard, events, runs, late, walks, cards, open: wait || game.over ? undefined : { from: began, to: minutes * 60, metres: game.view().dist } };
}
