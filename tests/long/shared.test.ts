// 200 walks of bots and 200 of thumbs that do anything, through fingers, session and loop, with everything that can happen to a phone: walked again, every one ends at the same last digit.
import { expect, it } from 'vitest';
import { CLUMSY, PRACTISED } from '../../src/core/bot';
import { nightOf, rerun, RULES } from '../../src/core/shared';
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
