// Is it a thumb? The game is public, and so is a perfect player of it (bot.ts). Nobody can prove that a walk was made by a person; this finds those that were made by something that does not take the trouble to look like one.
// Every reason has a name and a number, and stands here with the measure of what people are allowed. What is suspicious is kept and not shown (server/night.ts); the owner can look at it and let it go.
import { createBot, PERFECT } from './bot';
import { camera } from './camera';
import type { Game } from './game';
import type { Watch } from './shared';
import type { Touch } from './tape';

export type Reason =
  | 'even'     // too many holds are exactly as long as each other, to 1/120 s
  | 'short'    // too many holds are shorter than a finger can touch a screen
  | 'planned'  // he presses and lets go when the way-finder would have, to the step
  | 'copied';  // the walk of somebody else, whose touches could be seen on the board
export interface Look { reasons: Reason[]; numbers: Record<string, number> }

/** What people are allowed. Measured on simulated thumbs only (tests/hands.test.ts): unsteady ones stay far below, the perfect player far above. To be measured again on the first real nights. */
export const HANDS = {
  least: 20,                              // touches: of fewer nothing can be said
  even: { loose: 0.6, strict: 0.45 },     // part of the holds that has the commonest length
  short: { steps: 2, part: 0.4, few: 16 }, // of so many holds at least, and by 1/sqrt(holds) more than this part: on a phone that stutters a touch begins and ends in one picture and is 0 long, and a restless thumb had 7 of 17 of them by chance. A machine that does it does it nearly every time
  planned: { near: 1, part: 0.75 },       // steps; part of his touches
  copied: { near: 4, part: 0.85, least: 16 },
  sooner: { from: 1, to: 9 },             // steps after something came into the picture, before an eye can have told a thumb. `sooner` is how many times as often as by chance he pressed then. Only written down:
                                          // unsteady players come to 5 and the perfect one to 6, because the street has a rhythm, and that is no measure to judge anybody by before there are nights of real people
};

/** `strict`: for whoever would be among the first ten. It walks with a perfect player beside him, which costs as much as the walk again. */
export function watchHands(strict: boolean): { watch: Watch; look(): Look } {
  const touches: Touch[] = [], plan: Touch[] = [], sights: number[] = [], seen = new Set<number>();
  let steps = 0, game: Game | undefined, shadow: { play(): void } | undefined;
  const watch: Watch = (g, step, now) => {
    steps = step + 1; touches.push(...now);
    if (!strict) return;
    if (game !== g) { game = g; const hand = { get run() { return g.run; }, press() { plan.push({ step: steps, down: true }); }, release() { plan.push({ step: steps, down: false }); } }; shadow = createBot(hand as unknown as Game, PERFECT, 1); }
    const { run } = g, { left, width } = camera(run);
    for (const q of run.live) if (!seen.has(q.key) && q.x < left + width) { seen.add(q.key); sights.push(step); }
    shadow!.play();
  };
  return { watch, look() {
    const holds: number[] = [], reasons: Reason[] = [], H = HANDS; let from: number | undefined;
    for (const t of touches) { if (t.down) from ??= t.step; else if (from !== undefined) { if (from > 0) holds.push(t.step - from); from = undefined; } }
    const many = new Map<number, number>(); for (const h of holds) many.set(h, (many.get(h) ?? 0) + 1);
    const n = Math.max(1, holds.length), numbers: Record<string, number> = { touches: touches.length, even: Math.max(0, ...many.values()) / n, short: holds.filter(h => h <= H.short.steps).length / n };
    if (touches.length < H.least) return { reasons, numbers };
    const how = strict ? 'strict' : 'loose';
    if (numbers.even! > H.even[how]) reasons.push('even');
    if (n >= H.short.few && numbers.short! > H.short.part + 1 / Math.sqrt(n)) reasons.push('short');
    if (strict) {
      const presses = touches.filter(t => t.down && t.step > 0).map(t => t.step), soon = presses.filter(p => sights.some(s => p - s >= H.sooner.from && p - s <= H.sooner.to)).length;
      const chance = presses.length * Math.min(1, sights.length * (H.sooner.to - H.sooner.from + 1) / steps);
      numbers.sooner = soon / Math.max(1, chance); numbers.planned = nearTo(touches, plan, H.planned.near);
      if (numbers.planned > H.planned.part) reasons.push('planned');
    }
    return { reasons, numbers };
  } };
}

/** The part of these touches that has one the same way round among the others, at most `near` steps away. */
export function nearTo(touches: readonly Touch[], others: readonly Touch[], near: number): number {
  let hits = 0;
  for (const down of [true, false]) {
    const list = others.filter(t => t.down === down).map(t => t.step);
    for (let i = 0, k = 0, mine = touches.filter(t => t.down === down); i < mine.length; i++) { while (k < list.length && list[k]! < mine[i]!.step - near) k++; if (k < list.length && list[k]! <= mine[i]!.step + near) hits++; }
  }
  return hits / Math.max(1, touches.length);
}
/** Has he walked somebody else's walk, whole, or as far as that one got? */
export function isCopy(touches: readonly Touch[], other: readonly Touch[]): number {
  const end = other.at(-1)?.step ?? 0, common = touches.filter(t => t.step <= end);
  return common.length < HANDS.copied.least ? 0 : nearTo(common, other, HANDS.copied.near);
}
