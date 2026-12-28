// Tonight's street while he walks it: the others lie where they fell (docs/BOARD.md). On the pavement, below the line that he walks on, where his own chalk lies too: nothing there has ever been in his way.
// Small, and in one grey-blue, so that at no glance they are a thing to jump over. Never more than three in the picture: src/app/tonight.ts chooses.
import type { GameView } from '../contract';
import { picture, sceneOf } from './asleep';
import { type Cam, pens, sx } from './ground';
import { drawText, fromRight, layout, script, unturn } from './lettering';
import { canvas, type Ctx, type Pen, poly, Shelf } from './pen';
import { INK } from './places';

const SMALL = 0.72, LOW = 0.86; // of the size he has; metres below the line
const tags = new Shelf<{ c: HTMLCanvasElement; w: number; h: number }>(1.5e6);
export const clearTags = (): void => tags.clear();
export function passing(ctx: Ctx, p: Pen, c: Cam, v: GameView, gy: (x: number) => number): void {
  const k = c.ref / 100 * SMALL, z0 = c.ppm / c.ref; // drawn once, for the closest view
  for (const o of v.others!) { // nobody's hat comes above the line: whoever stands too tall is drawn smaller, and whoever is up on something has been taken down and laid beside it
    const tall = sceneOf(o.by).t, by = tall > 175 ? 'kerb' : o.by, z = z0 * Math.min(1, 116 / sceneOf(by).t);
    const X = sx(c, o.x), low = Math.min(LOW * c.ppm, (c.h - c.ground) * 0.34), stir = o.since !== undefined && o.since > 0.25 && o.since < 1.6, q = picture(by, 0, stir, o.key, k * c.dpr, 'pale'), y = gy(o.x) + low; if (X + (q.x + q.w) * k * z < -10 || X + q.x * k * z > c.w + 10) continue;
    const br = c.calm ? 0 : Math.sin(v.t * 1.5 + o.key) * 0.012, hop = stir && !c.calm ? Math.sin(Math.min(1, (o.since! - 0.25) / 0.2) * Math.PI) * 5 : 0;
    ctx.save(); ctx.globalAlpha = pens.ink === INK ? 0.8 : 0.5; ctx.translate(X, y - hop); ctx.scale(k * z, k * z * (1 + br)); ctx.drawImage(q.c, q.x, q.y, q.w, q.h);
    if (!stir) for (const i of [0, 1]) { const f = c.calm ? 0.35 + 0.3 * i : (v.t * 0.35 + i * 0.5 + o.key * 0.13) % 1; ctx.globalAlpha = 0.7 * Math.min(1, 4 * f, 3 * (1 - f)); drawText(ctx, 'z', q.z[0] + f * 22, q.z[1] - f * 40, (24 + 14 * f) * (script.lang === 'fa' ? 0.72 : 1), { weight: 0.17, color: '#6f7fa6', seed: i }); }
    ctx.restore();
    if (o.tag) { const t = tag(o.tag, c), tx = X - t.w / 2, ty = y + 9; ctx.save(); ctx.globalAlpha = 0.86; unturn(ctx, tx, tx + t.w, () => ctx.drawImage(t.c, tx, ty, t.w, t.h)); ctx.restore(); }
  }
  p.halo = 0; p.mono = '';
}
function tag(name: readonly [string, string], c: Cam): { c: HTMLCanvasElement; w: number; h: number } {
  const key = name.join() + c.dpr + c.w, had = tags.get(key); if (had) return had; const size = Math.max(15, 15.5 * c.w / 390), o = { weight: 0.13, color: '#53628c', drunk: 0.6 }, a = layout(name[0], size, o), b = layout(name[1], size, o), W = Math.max(a.width, b.width) + 18, H = a.lh + b.lh + 12, img = canvas(W * c.dpr, H * c.dpr), g = img.getContext('2d')!; g.scale(c.dpr, c.dpr);
  g.fillStyle = 'rgba(253,253,248,.72)'; g.beginPath(); poly([1, 3, W - 2, 0, W, H - 3, 3, H]).p.forEach((q, i, all) => { if (i % 2 === 0) g.lineTo(q, all[i + 1]!); }); g.fill(); const right = fromRight();
  drawText(g, name[0], right ? W - 9 : 9, size * 0.98 + 2, size, { ...o, align: right ? 'right' : 'left' }); drawText(g, name[1], right ? W - 9 : 9, size * 0.98 + 2 + a.lh, size, { ...o, align: right ? 'right' : 'left' });
  return tags.put(key, { c: img, w: W, h: H });
}
