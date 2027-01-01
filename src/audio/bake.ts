// Turns a name into a sound. Runs in a worker when there is one, and here when a sound is needed before it is ready.
import { hz, level, noise } from './dsp';
import { hiccup } from './hic';
import { bell, cluck, HI, INST, KIT, LO, pane, twoNotes, type Inst } from './sounds';
import { LAST, type Last } from './lastnote';
import { MORE } from './passing';
import { LIDS, type Lid } from './tin';
import { room } from './room';

export interface Baked { data: Float32Array; sr: number }
/** Somebody who has it ready: the watch is too slow to make its own sounds, and brings them along (watch/sound/pack.ts). */
export const ready: { at?: (what: string) => Baked | undefined } = {};

/** 'kit:shoe', 'inst:hum:66', 'hic:small', 'hic:cork', 'bell:74', 'pane:93', 'cluck:78:1', 'lid:bin:75', 'back:piano:60', 'end:g0', 'two:11', 'leak', 'room:1:44100' (the street, for a sound card at this rate) */
export function bake(what: string): Baked {
  const has = ready.at?.(what); if (has) return has;
  const [kind, a = '', b = ''] = what.split(':');
  const at = (sr: number, data: Float32Array): Baked => ({ data: level(data, sr), sr });
  switch (kind) {
    case 'kit': return a in KIT ? at(HI, KIT[a as keyof typeof KIT]()) : at(LO, MORE[a as keyof typeof MORE]());
    case 'end': return at(HI, LAST[a as Last]());
    case 'back': return at(LO, INST[a as Inst](hz(Number(b))).reverse()); // from the end to the beginning
    case 'inst': return at(LO, INST[a as Inst](hz(Number(b))));
    case 'hic': return at(HI, hiccup(HI, a));
    case 'room': return { data: room(Number(b) || HI), sr: Number(b) || HI }; // not a sound: what the street does to one
    case 'bell': return at(HI, bell(hz(Number(a)), 1.1));
    case 'pane': return at(HI, pane(hz(Number(a))));
    case 'cluck': return at(HI, cluck(hz(Number(a)), Number(b)));
    case 'lid': return at(HI, LIDS[a as Lid](hz(Number(b))));
    case 'two': return at(LO, twoNotes(Number(a)));
    default: return at(LO, noise(LO, 1.7, 1, [0, 1500, 0.5, 1900, 1, 1500], 2)); // what leaks out through his nose
  }
}
