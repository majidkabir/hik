// Whole posters from real walks, side by side, to be judged by somebody. Used by lost-posters.py.
import type { Lang } from '../src/contract';
import { translate } from '../src/content/strings';
import { walk, type Asked, type Walk } from './lost-walk';
import { drawSheet, frameOf, hang, pictureOf, SIZE, writeName, type Sheet } from '../src/art/poster';
import { choose, fill, LOST, numbersOf } from '../src/content/lost';
import { pickShot } from '../src/app/moments';
import { learn, learnPersian, needsPersian } from '../src/art/lettering';
/** The whole poster of a walk, as it is shared. */
export function poster(w: Walk, lang: Lang, name: string, turn = 0, old = new Set<string>(), shot = pickShot(w.shots, w.told.seed, turn)!): HTMLCanvasElement {
  const L = LOST[lang], said = choose(lang, w.told, shot.id, old, turn), n = numbersOf(w.told, shot.view.house?.keyCm && Math.round(shot.view.house.keyCm)), text = said.map(t => fill(lang, t, n)), k = 3; for (const t of said) old.add(t);
  const tr = (key: string, v?: Record<string, string | number>): string => translate(lang, key, v), [fw, fh] = frameOf(w.told.tonight), c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = SIZE.w * k; c.height = SIZE.h * k; x.scale(k, k);
  const s: Sheet = { title: L.title, lines: text.slice(0, 3), found: L.if + text[3], strip: L.strip, note: text[4], seed: w.told.seed, place: w.told.place, night: w.told.night, tonight: w.told.tonight, ...(w.told.tonight === 'bed' ? { undrawn: tr({ bin: 'wordBin', lamp: 'wordLamp', hammock: 'wordHammock', washing: 'wordWashing' }[w.told.by as string] ?? 'wordBin') } : { picture: pictureOf(shot, fw * k, fh * k, lang, tr) }) };
  drawSheet(x, s); x.save(); hang(x, s); writeName(x, name, s); x.restore(); return c;
}
interface Job { seed: number; lang: Lang; name: string; ask?: Asked; turn?: number }
async function sheet(jobs: Job[], width = 360): Promise<string> {
  document.body.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:${(width + 8) * 5}px"></div>`; const old = new Set<string>(); let n = 0;
  for (const j of jobs) { let w: Walk | undefined; for (let k = 0; !w && k < 60; k++) w = walk(j.seed + k * 1000, j.ask); if (!w) continue; if (needsPersian(j.name) || j.lang === 'fa') await learnPersian(); await learn(j.lang); const c = poster(w, j.lang, j.name, j.turn, old); c.style.width = `${width}px`; c.style.height = `${width * 1.25}px`; document.body.firstElementChild!.append(c); n++; }
  return `${n} posters`;
}
Object.assign(window, { sheet, ready: true });
