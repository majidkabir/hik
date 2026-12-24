// Whole posters from real walks, side by side, to be judged by somebody. Used by lost-posters.py.
import type { Lang } from '../src/contract';
import { learn, learnPersian, needsPersian } from '../src/art/lettering';
import { hangUp, type Kept, type Lost } from '../src/app/kept';
import { poster } from '../src/app/lost';
import { translate } from '../src/content/strings';
import { walk, type Asked, type Walk } from './lost-walk';

interface Job { seed: number; lang: Lang; name: string; ask?: Asked; turn?: number }
async function sheet(jobs: Job[], columns: number, width: number): Promise<void> {
  document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${columns},${width}px);gap:8px;padding:8px;width:max-content"></div>`; const hung: Record<string, Lost> = {};
  for (const { seed, lang, name, ask, turn = 0 } of jobs) {
    let w: Walk | undefined; for (let k = 0; !w && k < 200; k++) w = walk(seed + k * 1000, ask); if (!w) continue;
    if (needsPersian(name)) await learnPersian(); await learn(lang);
    const lost = hung[lang] ??= { name, walks: [] }, kept: Kept = hangUp(lost, w.told, w.shots); kept.turn = turn;
    const c = poster(kept, lang, (key, v) => translate(lang, key, v), name, lost.walks.filter(o => o !== kept)); c.style.cssText = `display:block;width:${width}px`; document.body.firstElementChild!.append(c);
  }
}
Object.assign(window, { sheet, ready: true });
