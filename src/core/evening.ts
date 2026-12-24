// Section 14: every go is another evening. Which one is drawn from a deck that is kept in the save.
import type { GameView, TonightId } from '../contract';
import { TONIGHT, type Tonight } from '../content/tonight';
import { clamp } from './physics';
import { pickOne, type Random } from './random';
import type { Progress, Run } from './run';
import { EVENING } from './tuning';

/** What the save knows about evenings. */
export interface Deck { left: TonightId[]; recent: TonightId[]; onceAt: number; onces: number } // left: commons still to come; recent: the last ten; onceAt: the go of the last `once`; onces: how many of those so far
export const createDeck = (): Deck => ({ left: [], recent: [], onceAt: 0, onces: 0 });

const of = (kind: Tonight['kind']): TonightId[] => TONIGHT.filter(t => t.kind === kind).map(t => t.id);

/** The evening of go number `walks`, and the deck afterwards. Nothing before somebody knows the way well, and nothing that comes only once where he starts at his own gate. */
export function draw({ walks, deck }: Pick<Progress, 'walks' | 'deck'>, r: Random, atGate = false): { id?: TonightId; deck: Deck } {
  if (walks < EVENING.from) return { deck };
  const next = (id: TonightId, change: Partial<Deck> = {}): { id: TonightId; deck: Deck } => ({ id, deck: { ...deck, ...change, recent: [...deck.recent, id].slice(-EVENING.apart) } });
  const waited = walks - Math.max(deck.onceAt, EVENING.onceFrom), once = of('once');
  if (!atGate && waited >= 0 && (r() < EVENING.once || waited >= EVENING.patience)) return next(once[deck.onces % once.length]!, { onceAt: walks, onces: deck.onces + 1 });
  const fresh = (list: TonightId[]): TonightId[] => list.filter(id => !deck.recent.includes(id));
  if (walks >= EVENING.rareFrom && r() < EVENING.rare) { const rare = fresh(of('rare')); if (rare.length) return next(pickOne(r, rare)); }
  const left = fresh(deck.left).length ? deck.left : of('common'), id = pickOne(r, fresh(left)); // a save can be left with nothing but what has just been
  return next(id, { left: left.filter(q => q !== id) });
}

/** How properly the world is drawn tonight. Somebody has tidied up, and every hic spoils it for a while. */
export function tidiness(run: Run): GameView['boo'] {
  return run.tonight === 'tidy' ? clamp((run.body.sinceHic - EVENING.untidy) / EVENING.tidies) : 0;
}
