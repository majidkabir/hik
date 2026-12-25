// The one question that this game asks: does he deserve a star? The phone decides whether it is shown at all, and how it looks.
import type { Save } from './saves';

/** Asked at most once for each of these. Raise it when there is something new worth asking about. */
export const ROUND = 1;
const WALKS = 12, METRES = 100;

/** Only somebody who has stayed a while and done well, only between two walks, and only after a page has been closed: never while a thumb is playing. */
export const mayAsk = (save: Save, lying: boolean): boolean => lying && (save.asked ?? 0) < ROUND && save.progress.walks >= WALKS && save.progress.best >= METRES;
