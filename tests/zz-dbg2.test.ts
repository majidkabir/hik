import { it } from 'vitest';
import { Pace } from '../src/core/pace';
import { meet, past, startFoothold } from '../src/core/way';
import { SIZE } from '../src/core/tuning';
import { walkSpeed } from '../src/core/physics';
it('x', () => {
  for (const id of ['castle', 'feather', 'revolving', 'carpet', 'fountain'] as const) for (const x of [10, 11, 12, 13]) {
    const pace = new Pace(2700, walkSpeed), t = { ...SIZE[id], id, key: 1, x: 2700 + x };
    const w = past(pace, [meet(pace, t)], startFoothold(0, 0.9), 0.05); console.log(id, x, w.length, w[0]?.land);
  }
});
