// 200 walks of bots and 200 of thumbs that do anything, through fingers, session and loop, with everything that can happen to a phone: walked again, every one ends at the same last digit.
import { expect, it } from 'vitest';
import { CLUMSY, createBot, PERFECT, PRACTISED } from '../../src/core/bot';
import { createShared, keepStreets, nightOf, rerun, RULES } from '../../src/core/shared';
import { walkIt } from '../shared-play';

const NIGHT = nightOf(Date.UTC(2027, 0, 1, 20));
for (const [name, bots] of [['bots', true], ['thumbs', false]] as const) it(`200 ${name}`, () => {
  let whole = 0, pauses = 0;
  for (let seed = 1000; whole < 200; seed++) {
    const { walk, pauses: n } = walkIt(NIGHT + seed % 60, { bot: bots ? (seed % 3 ? CLUMSY : PRACTISED) : undefined, seed });
    if (!walk.ending) continue;
    whole++; pauses += n;
    expect(rerun(walk.night, RULES, walk.touches, walk.steps), `${seed}`).toEqual({ ok: true, ...walk.ending });
  }
  expect(pauses).toBeGreaterThan(100);
}, 1_800_000);
it('and far out, where everything stands: on one frozen street, and on a phone with another sine', () => {
  const freeze = (o: unknown): void => { if (typeof o === 'object' && o !== null && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } }, real = Object.fromEntries((['sin', 'cos', 'tan', 'exp', 'log', 'pow', 'hypot'] as const).map(f => [f, Math[f]]));
  for (let night = NIGHT; night < NIGHT + 14; night++) {
    const g = createShared(night), bot = createBot(g, PERFECT, night); while (!g.walk.ending) { if (g.walk.steps < 96_000) bot.play(); else if (g.run.finger) g.release(); g.step(); g.drainEvents(); }
    const { walk } = g, open = keepStreets(), { street } = open(night).run; for (let x = 0; x < walk.ending!.metres + 100; x += 20) freeze(street.at(x));
    expect(rerun(night, RULES, walk.touches, walk.steps, open), `${night}`).toEqual({ ok: true, ...walk.ending });
    try { for (const f of Object.keys(real)) (Math as unknown as Record<string, unknown>)[f] = (...a: number[]) => (real[f] as (...a: number[]) => number)(...a) * (1 + 1e-9); expect(rerun(night, RULES, walk.touches, walk.steps), `${night}`).toEqual({ ok: true, ...walk.ending }); } finally { Object.assign(Math, real); }
  }
}, 1_800_000);
