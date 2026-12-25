// The pictures of a record, side by side, to be judged by somebody. Used by record-pictures.py.
import type { Lang } from '../src/contract';
import { learn } from '../src/art/lettering';
import { scenesFor } from '../src/art/record';
import { recordPicture } from '../src/app/record';

interface Job { n: number; lang: Lang; turn?: number; scene?: ReturnType<typeof scenesFor>[number] }
async function sheet(jobs: Job[], columns: number, width: number): Promise<void> {
  document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${columns},${width}px);gap:8px;padding:8px;width:max-content"></div>`;
  for (const { n, lang, turn = 0, scene } of jobs) { await learn(lang); const c = recordPicture(n, lang, turn, 3, scene); c.style.cssText = `width:${width}px`; document.body.firstElementChild!.append(c); }
}
Object.assign(window, { sheet, scenesFor, ready: true });
