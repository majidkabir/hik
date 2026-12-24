// What is special about tonight. The street builder reads these rows; everything else about an evening is drawing (src/art/eves.ts) or lives in src/core/evening.ts.
import type { ObstacleId, PlaceId, TonightId, TrickId } from '../contract';

export interface Tonight {
  id: TonightId;
  kind: 'common' | 'rare' | 'once';
  more?: Partial<Record<ObstacleId, number>>; // so many times as likely, everywhere, also where it does not live
  trick?: TrickId;                            // in every place where tricks go
  phrase?: string;                            // the street says this more often than anything else
  opens?: readonly (PlaceId | 0)[];           // the first places of the evening; 0: any
  ends?: readonly number[];                   // where the doors are
  water?: readonly [number, number];          // metres from one glass to the next
  boo?: readonly [number, number];            // metres from one bedsheet to the next
  hats?: number;                              // that he comes with
}

export const TONIGHT: readonly Tonight[] = [
  { id: 'bins', kind: 'common', more: { bin: 4 }, phrase: 'row' },
  { id: 'dark', kind: 'common' },
  { id: 'family', kind: 'common', more: { hammock: 3 }, phrase: 'prebens' },
  { id: 'ducks', kind: 'common', more: { ducks: 3 } },
  { id: 'birthday', kind: 'common', more: { cone: 2, barrier: 4, undrawn: 2 }, trick: 'catching', hats: 1 },
  { id: 'hush', kind: 'common' },
  { id: 'bed', kind: 'common', more: { bin: 3, washing: 2, hammock: 2 }, trick: 'words' },
  { id: 'glasses', kind: 'common', trick: 'oneEye' },
  { id: 'tidy', kind: 'common' },
  { id: 'hurry', kind: 'common', more: { jogger: 3, bin: 2 }, ends: [45, 100, 155, 210, 265, 320, 375, 430, 500] },
  { id: 'morning', kind: 'common', more: { jogger: 2 }, opens: [5, 0, 5] },
  { id: 'laundry', kind: 'common', more: { washing: 3 }, boo: [120, 160] },
  { id: 'glasswater', kind: 'common', water: [50, 70] },
  { id: 'digging', kind: 'common', more: { barrier: 3, undrawn: 3 } },
  { id: 'other', kind: 'rare' },
  { id: 'snow', kind: 'rare' },
  { id: 'turned', kind: 'rare' },
  { id: 'moon', kind: 'rare' },
  { id: 'swapped', kind: 'once' },
  { id: 'none', kind: 'once', ends: [25, 70, 165, 260, 365, 500] },
];
export const tonightOf = (id: TonightId | undefined): Tonight | undefined => TONIGHT.find(t => t.id === id);
export const isTonight = (id: unknown): id is TonightId => TONIGHT.some(t => t.id === id);
