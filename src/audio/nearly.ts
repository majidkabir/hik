// Nearly is funny (docs/STORY.md 18). Every gag is a small scene with a clock of its own, read off src/art/nearly.ts: a thing gives, he does what he does, and somebody has an opinion.
// Made of what is lying about on the street anyway. New are only a spring in a lamp post and four bars of a waltz that is in a hurry.
import type { NearlyId, NearlyView, ObstacleId } from '../contract';
import type { Say } from './sights';
import type { Name } from './sounds';
import type { Inst } from './instruments';

/** What he lands on, when he lands on it on his stomach. */
const UNDER: Partial<Record<ObstacleId, readonly Say[]>> = { barrier: [[0, 'plank', 3], [0.16, 'relay', -4]], crossout: [[0, 'stroke', 3], [0.3, 'neigh', -7, 1.25]], bin: [[0, 'bin', 1], [0.22, 'lidBin', -5]] };
/** The end is always the same: down the other side, his head, a roll, and the hat that was there first. */
const DOWN: readonly Say[] = [[0.66, 'slide', 0, 1.35], [0.97, 'tock', 2, 0.8], [1.06, 'flutter', -1, 1.2], [1.3, 'tock', -4, 1.25]];
const CUES: Record<NearlyId, readonly (readonly Say[])[]> = {
  belly: [
    [[0.03, 'oof', 2], ...[0.2, 0.3, 0.4, 0.5, 0.6].map((t, i): Say => [t, i % 2 ? 'psock' : 'pshoe', 1, 1.2]), ...DOWN, [1.5, 'mmHm', -1]],
    [[0.03, 'oof', 2], [0.16, 'splash', -9, 1.5], [0.4, 'splash', -9, 1.7], ...DOWN, [1.5, 'proud', -1]],
    [[0.03, 'oof', 2], [0.14, 'creak', 0, 1.2], [0.36, 'creakDown', 0, 1.15], [0.55, 'creak', -1, 1.4], ...DOWN, [1.5, 'ohq', -1]],
    [[0.03, 'oof', 1, 0.9], [0.16, 'hiksnore', 0, 1.35], ...DOWN, [1.1, 'gasp', 0], [1.5, 'grunt', -1]],
  ],
  waltz: [ // the music is in WALTZ. She says good morning when she lets go of him
    [[0, 'gasp', 1, 1.2], [0.3, 'flutter', -3], [1.1, 'flutter', -3, 1.1], [1.5, 'morning', 1]],
    [[0, 'gasp', 1, 1.2], [0.42, 'whoosh', -1], [0.6, 'ohq', 0], [1.5, 'morning', 1]],
    [[0, 'gasp', 1, 1.2], [0.2, 'heave', -4], [0.42, 'whoa', 2, 1.1], [1.18, 'whoosh', -2, 0.9], [1.5, 'morning', 1, 1.04]],
    [[0, 'gasp', 1, 1.2], [0.2, 'whoosh', 0, 1.1], [0.42, 'waaah', -3, 1.35], [0.62, 'whoosh', 0, 0.95], [1.5, 'morning', 1, 0.97]],
  ],
  look: [[[0.06, 'ohq', 1, 1.1]], [[0.1, 'proud', 0]], [[0.12, 'gasp', 2]]],
  duckling: [
    [[0, 'flutter', 1], [0.06, 'peep', 1], [0.13, 'peep', 0, 1.15], [0.4, 'quack', 3], [0.62, 'quack', 1, 0.86], [1.15, 'sigh', -3]],
    [[0, 'flutter', 1], [0.06, 'peep', 1, 1.1], [0.14, 'tock', 0, 1.7], [0.4, 'quack', 3, 0.95], [0.58, 'quack', 2, 0.95], [0.78, 'quack', 3, 0.82]],
    [[0, 'flutter', 1], [0.06, 'peep', 1], [0.12, 'blub', -2, 1.3], [0.18, 'blub', -3, 1.6], [0.45, 'quack', 3, 0.9], [1.1, 'mmHm', -2, 0.9]],
  ],
  ear: [[[0.04, 'gasp', 0, 0.7], [0.5, 'tock', 2, 0.7], [0.75, 'tock', -4, 0.8], [0.95, 'filament', 1]], [[0.03, 'boing', 4], [0.75, 'creak', -5, 1.3]], [[0.03, 'pop', 2, 0.8], [0.12, 'bulb', 0], [0.55, 'tock', -1, 1.3]]],
};
export const cuesOf = (n: NearlyView, by: ObstacleId): readonly Say[] => [...(n.id === 'belly' ? UNDER[by] ?? [] : []), ...(CUES[n.id][n.way] ?? [])];
/** Oom pah pah, oom pah pah: [seconds, instrument, note, dB]. The home note is not in it, as ever. */
export const WALTZ: readonly (readonly [number, Inst, number, number])[] = [0, 1].flatMap(bar => [[0, 'bom', bar ? 45 : 50, 0], [1, 'reed', 60, -3], [1, 'reed', 66, -3], [2, 'reed', 60, -4], [2, 'reed', 66, -4]].map(([beat, inst, note, db]) => [0.08 + (bar * 3 + (beat as number)) * 0.2, inst as Inst, note as number, db as number] as const));

/** What may be needed for a thing, made ready before he gets there. */
export const FOR: Partial<Record<ObstacleId, Name[]>> = Object.fromEntries((['barrier', 'crossout', 'bin', 'jogger', 'ducks', 'lamp'] as ObstacleId[]).map(by => {
  const id: NearlyId = by === 'jogger' ? 'waltz' : by === 'ducks' ? 'duckling' : by === 'lamp' ? 'ear' : 'belly';
  return [by, [...new Set([...(id === 'belly' ? UNDER[by]! : []), ...CUES[id].flat()].map(c => c[1]))]];
}));
