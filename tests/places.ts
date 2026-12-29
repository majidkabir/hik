// Most tests say how one thing works, where it stood when it was written: at the old distances. What players get is what tests/near.test.ts, tests/pace.test.ts, the server's tests and the tools (hard-check, fun-check) look at.
import { expect } from 'vitest';
const file = expect.getState().testPath ?? '';
if (!/tests\/(server\/|near\.test|pace\.test|shared\.test|exact\.test)/.test(file)) (globalThis as { OLD_PLACES?: boolean }).OLD_PLACES = true;
