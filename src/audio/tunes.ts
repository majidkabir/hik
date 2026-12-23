// What the neighbours play. Original tunes, as scale degrees, two for each of them.
// degree[# or b][' or ,]:beats, 0 is a rest. Nobody on this street gets to the last note, so none of them has one.
// tools/audio-tunes.py holds every one of them against the tunes that people know.
export const TUNES = {
  trumpet: ["5,:.5 2:.5 1:1 4#:1.5 5:.5 3:1 7,:2 4:.5 6:1 5#:.5", "3:1.5 4:.5 6:.5 5:1.5 1:1 2:.5 4:.5 3:2"],
  radio: ["5:.5 2':.5 7:1 0:.5 4:.5 6:.5 3:1 1:.5 0:.5 5:.5 4#:.5 2':1", "1':.75 5:.25 6b:1 3b:.5 5:1 2:.5 0:.5 4:.5 7:.5 1':.5 5:1.5"],
  choir: ["3:2 5:1 2:1 4:2 7,:2 3:1 6:1 5:2 4#:2", "5:3 6b:1 4:2 1':2 7:1 3b:1 4:2 2:2"],
  accordion: ["3b:1.5 1:.5 6b:1 5:.5 2:.5 4:1 7,:1 3b:2 5#:1 6b:1.5 1:.5 4:1", "5:.5 1':.5 3b:1 7:1.5 2':.5 4:1 6b:.5 3b:.5 2:1 5:2"],
  recorder: ["1:1 4:1 2:.5 6:.5 5:1 1:1 3:1 7,:1 4:1", "5:.5 5:.5 2:1 6:1 3:.5 3:.5 1:1 4:1 7,:1"],
  brass: ["1:.5 1:.5 5:1 3:.5 6:.5 2:1 4:.5 4:.5 1':1 7:.5 5:.5 6:1", "5:1 6:.5 4:.5 5:1 1:1 6:.5 7:.5 5:.5 2:.5 4:1 3:1"],
  piano: ["1':.5 7:.5 5:.5 6:.5 3:1 4:.5 2:.5 5:.5 1:.5 2:1", "5:.5 6:.5 3:.5 4:.5 1:1 7:.5 5:.5 6:.5 2:.5 3:1"],
  shower: ["5,:1 4:2.5 2:.5 6:3 3:1 1:1 5:2.5 4:.5 7,:2", "3:1 1':3 6:.5 4:.5 5:2 2:1 7:2.5 5:.5 4:2"],
} as const;
export type Player = keyof typeof TUNES;

const STEPS = [0, 0, 2, 4, 5, 7, 9, 11];
/** [semitones above the key or undefined for a rest, beats] */
export const read = (tune: string): [number | undefined, number][] => tune.split(' ').map((w) => {
  const [d = '1', l = '1'] = w.split(':'), n = Number(d[0]), up = (c: string): number => d.split(c).length - 1;
  return [n ? STEPS[n]! + up('#') - up('b') + 12 * up("'") - 12 * up(',') : undefined, Number(l)];
});
