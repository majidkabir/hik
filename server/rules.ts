// The rules of every version that phones out there still have. The newest is src/core itself. Before a release that changes a rule, `node tools/board-bundle.mjs freeze` puts the ones that were into server/rules/, and a line is added here (server/README.md).
import * as now from '../src/core/referee';
import * as v1 from './rules/v1.mjs';
import * as v2 from './rules/v2.mjs';
import * as v3 from './rules/v3.mjs';
import * as v4 from './rules/v4.mjs';

export type Referee = typeof now;
export const BOOKS: Readonly<Record<number, Referee>> = { [v1.RULES]: v1 as unknown as Referee, [v2.RULES]: v2 as unknown as Referee, [v3.RULES]: v3 as unknown as Referee, [v4.RULES]: v4 as unknown as Referee, [now.RULES]: now };
export { now };
