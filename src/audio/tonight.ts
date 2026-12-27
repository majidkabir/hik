// No two evenings sound alike. One line each: the sound that opens it, what can be heard when nobody does anything, what answers him, and what the neighbours are like tonight.
import type { TonightId } from '../contract';
import type { Name } from './sounds';
import { EVENING } from './quiet';
import type { Player } from './tunes';
import type { Twist } from './scores';

/** How the neighbours are tonight. cut: how much more of the top gets out. back: from the end to the beginning. twice: seen by somebody without glasses. key: so many semitones away.
 *  spins: goes round, so many times a second. guests: so many have opened their windows already. soon: the first one is early. The rest is for scores.ts. */
export interface Mood extends Twist { who?: readonly Player[]; db?: number; cut?: number; beat?: number; key?: number; back?: boolean; twice?: boolean; spins?: number; guests?: number; soon?: boolean }
export interface Eve {
  open?: readonly [Name, number?, number?];                       // [noise, dB, speed]
  quiet?: readonly Name[];                                        // instead of what belongs to the place
  says?: readonly [readonly Name[], rest: number, dB: number];    // after a hic that was worth something, and not again for so many seconds
  mood?: Mood;
  air?: number;                                                   // Hz. Everything is heard through this
  room?: readonly [cut: number, echo: number, long?: number];          // long: how much of it comes round again
  feet?: readonly [Name, Name]; step?: number;                    // dB
  twice?: boolean;
}
export const EVES: Record<TonightId, Eve> = {
  bins: { open: ['wheelie', 2], quiet: ['wheelie', 'lidBin', 'bin', 'meow', 'fardog', 'tock', 'chain'], says: [['lidBin', 'meow'], 20, -6], mood: { who: ['brass', 'accordion', 'radio', 'shower'], taps: ['bintap', 1, 0, -5], soon: true } }, // whatever is played tonight, the bins are the drums
  dark: { open: ['powercut', 3], quiet: ['nothing', 'whisper', 'cough', 'tock', 'drip', 'knock', 'fardog'], says: [['filament'], 9, -5], mood: { who: ['choir', 'shower', 'accordion', 'trumpet', 'recorder'], db: 3, cut: 1.7 }, room: [4500, 0.02] }, // no fridge, no radio, no street lamp: everybody is much closer than one thought
  family: { open: ['snores', 2], quiet: ['snores', 'presleep', 'snores', 'artist', 'slippers'], says: [['snores'], 30, -8], mood: { who: ['choir', 'piano', 'accordion'], taps: ['snooze', 4, 0, -3], beat: 1.3, db: -2, cut: 0.7, soon: true } }, // a lullaby, and the bass is asleep already
  ducks: { open: ['chat', 2], quiet: ['chat', 'quack', 'peep', 'latch', 'slippers', 'drip'], says: [['quack', 'peep'], 18, -6], mood: { who: ['brass', 'accordion', 'radio'], lead: 'duck', key: -5, soon: true } }, // somebody has given them the melody
  birthday: { open: ['toot', 1], quiet: ['toot', 'pop', 'clap', 'giggle', 'cutlery', 'cones'], says: [['toot', 'claps', 'giggle'], 22, -5], mood: { who: ['accordion', 'brass', 'radio', 'recorder'], guests: 3, taps: ['clap', 2, 1, -9], beat: 0.94, soon: true } }, // everybody has come
  hush: { open: ['shh', 1], quiet: ['whisper', 'moth', 'whisper', 'leaves', 'bed'], says: [['shh', 'whisper'], 14, -4], mood: { who: ['piano', 'choir', 'recorder'], db: -6, cut: 0.6, beat: 1.12 }, step: -5 },
  bed: { open: ['artist', 2], quiet: ['artist', 'pencilroll', 'crumple', 'strokelet'], mood: { who: ['piano', 'accordion', 'recorder'], lead: 'box', slows: 0.035, beat: 1.05, soon: true } }, // he wound up his musical box, and it is running down
  glasses: { open: ['bottle'], twice: true, mood: { twice: true } },
  tidy: { open: ['pane', 0, 1.2], quiet: ['ticktock', 'pane', 'cutlery', 'latch'], mood: { exact: true }, room: [4000, 0], feet: ['cshoe', 'cshoe'], step: 1 }, // until he hics
  hurry: { open: ['ticktock', 2, 1.3], quiet: ['ticktock', 'keys', 'puffs', 'hop', 'freewheel'], mood: { taps: ['tick', 0.5, 0, -7], beat: 0.68, key: 1, soon: true } }, // everybody against the clock
  morning: { open: ['blackbird', 1], quiet: EVENING[5], room: [6500, 0.05], mood: { who: ['radio', 'accordion', 'trumpet', 'brass'], lead: 'whistler', key: 7, cut: 1.6, soon: true } }, // somebody is walking to work
  laundry: { open: ['cloth', 3], quiet: ['machine', 'cloth', 'drip', 'machine', 'halyard', 'whoosh'], says: [['cloth'], 20, -7], mood: { spins: 0.55, soon: true } }, // the whole house goes round
  glasswater: { open: ['glassy', -1], quiet: ['glassy', 'drip', 'bottle', 'glassy', 'blub'], says: [['glassy', 'bottle'], 15, -8], mood: { who: ['piano', 'trumpet', 'recorder'], lead: 'glass', key: 5, beat: 1.15, soon: true } }, // a wet finger, and patience
  digging: { open: ['dig', 3], quiet: [...EVENING[3], 'dig', 'dig'], says: [['dig', 'relay'], 25, -8], mood: { who: ['brass', 'shower', 'choir'], taps: ['dig', 8, 2, -5], key: -5, cut: 0.42, db: 4, soon: true }, room: [1500, 0.16] }, // they are down there, and they sing
  other: { quiet: ['fardog', 'halyard', 'drip', 'leaves', 'moth'], room: [2100, 0.02] }, // he has company over there, and that is the only echo
  snow: { open: ['floomp', 3], quiet: ['floomp', 'dig', 'halyard', 'nothing', 'slippers'], mood: { beat: 1.12, cut: 0.6 }, air: 1500, room: [1100, 0], feet: ['snowshoe', 'snowsock'], step: 7 },
  turned: { open: ['whoosh', 2], mood: { back: true } },
  moon: { open: ['moonhop', 2], quiet: ['nothing', 'moth', 'halyard', 'leaves', 'fardog'], says: [['moonhop'], 5, -7], mood: { who: ['trumpet', 'piano', 'shower'], lead: 'saw', key: 4, beat: 1.25, soon: true }, room: [3200, 0.2, 0.45] },
  swapped: { open: ['hop', 6], quiet: ['knock', 'creak', 'sash', 'hiksnore', 'drip'], feet: ['hop', 'tip'], step: 6 },
  none: { quiet: [], room: [4000, 0], feet: ['cshoe', 'cshoe'], step: 1 },
};
