// The excuse rides along (docs/STORY.md 8, GameView.slip), and the same scrap says hello to somebody who comes back (docs/STORY.md 9). Whoever touches right after a fall is walking again before the excuse could be read,
// so it comes with him: a scrap torn out of the squared book, in his own hand, like his slips on the fridge. It hangs in the corner under the small buttons,
// far above everything that a thumb has to watch: Hik, what comes from the right edge, the metres. Then the wind has it. Calm: it is there, and it fades.
import type { GameView } from '../contract';
import { type Cam, sentences } from './ground';
import { drawText, fromRight, layout, type TextOpts, turned } from './lettering';
import { back, canvas, clamp, type Ctx, moved, type Pen, poly, smooth } from './pen';
import { BIRO, gridPattern, INK, type Look } from './places';

const COMES = 0.22, GOES = 0.45, BUTTONS = 46; // seconds until it hangs there; seconds in which it leaves (SLIP.goes in core/tuning.ts); how tall the buttons above it are (.top in ui.css)
let kept: { key: string; c: HTMLCanvasElement; W: number; H: number } | undefined; // the last one made. There is never more than one

/** With vars it is his record, when the game is opened (core/game.ts, launch): the word on one line and the metres on the next, so that no number stands apart from its m.
 *  top: where the buttons begin (the notch). lookAt: whose pen is on the page at that many pixels from the left. */
export function carried(ctx: Ctx, p: Pen, c: Cam, v: GameView, top: number, tr: (k: string, vars?: Record<string, string | number>) => string, lookAt: (px: number) => Look): void {
  const s = v.slip; if (!s || v.paused !== undefined || v.hik.fall) return;
  const u = c.w / 390, left = fromRight(), side = left ? -1 : 1, { c: img, W, H } = paper(p, c, s.vars ? tr(s.key, s.vars).replace(': ', ':\n') : tr(s.key), lookAt(c.w * (left ? 0.2 : 0.8))); // his own side of the page: where the buttons are
  const out = clamp((s.t - s.stays) / GOES), k = out * out, come = c.calm ? 1 : back(clamp(s.t / COMES)), alpha = c.calm ? clamp(s.t / 0.15) * (1 - out) : clamp(s.t / 0.08) * (1 - smooth((out - 0.55) / 0.45));
  if (alpha <= 0.01) return;
  const x = (left ? 10 * u + W / 2 : c.w - 10 * u - W / 2) - (c.calm ? 0 : 26 * u * out + 150 * u * k), y = top + BUTTONS + 10 * u - (c.calm ? 0 : (1 - come) * (H + 30 * u) + 22 * u * out + 70 * u * k); // the wind comes from where he is going
  const sway = c.calm ? 0 : 0.022 * Math.sin(s.t * 2.7 + 1) + (1 - come) * 0.3 - 1.1 * k;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(side * 0.035 + sway); if (!c.calm && out > 0) ctx.scale(1 - 0.35 * Math.sin(out * Math.PI) ** 2, 1); // it turns over once as it goes
  ctx.drawImage(img, -W / 2 - 8, -6, img.width / c.dpr, img.height / c.dpr); ctx.restore();
}

/** Paper and writing, made once. The torn edge is at the top, as on the fridge (.slip.hik in ui.css). Three lines at most where the page is wide enough for that, and all of them about as long. */
function paper(p: Pen, c: Cam, said: string, look: Look): NonNullable<typeof kept> {
  const key = `${turned.on ? 'T' : ''}${look === 4 ? 4 : look === 3 ? 3 : 1}|${said}|${c.dpr}|${c.w}`; if (kept?.key === key) return kept;
  const u = c.w / 390, size = Math.max(18, 18.5 * u), pad = 11 * u, widest = c.w * 0.56 - 2 * pad, o: TextOpts = { weight: 0.125, maxWidth: Math.min(150 * u, widest), lineHeight: 1.04, seed: said.length * 3 + 1, color: look === 4 ? '#101a50' : INK };
  const lines = (width: number): number => layout(sentences(said, size, { ...o, maxWidth: width }), size, { ...o, maxWidth: width }).lines.length;
  while (lines(o.maxWidth!) > 3 && o.maxWidth! < widest) o.maxWidth = Math.min(widest, o.maxWidth! * 1.08);
  for (let n = lines(o.maxWidth!), narrow = o.maxWidth! * 0.5, i = 0; i < 6; i++) { const mid = (narrow + o.maxWidth!) / 2; if (lines(mid) > n) narrow = mid; else o.maxWidth = mid; } // as narrow as it can be with so many lines: no lonely word
  const text = sentences(said, size, o), L = layout(text, size, o), W = Math.max(86 * u, L.width + 2 * pad), H = L.height + 17 * u, tear = 3.6 * u, n = Math.max(5, Math.round(W / (17 * u)));
  const edge: number[] = [0, tear]; for (let i = 1; i < n; i++) edge.push((W * (i + (i % 3 === 1 ? 0.18 : i % 3 ? -0.14 : 0.05))) / n, i % 2 ? 0 : tear * (i % 4 ? 1 : 0.7)); edge.push(W, n % 2 ? tear * 0.5 : 0); // torn along the top: no two teeth alike
  const scrap = poly([...edge, W - 2 * u, H * 0.6, W, H - 1, W * 0.52, H - 2.5 * u, 1, H, 2.5 * u, H * 0.44]);
  if (kept) kept.c.width = kept.c.height = 0; // a phone wants it back at once
  const img = canvas((W + 20) * c.dpr, (H + 16) * c.dpr), g = img.getContext('2d')!, was = p.ctx; g.scale(c.dpr, c.dpr); g.translate(8, 6); p.ctx = g; p.halo = 0; p.mono = ''; p.amp = 0; p.begin(2);
  p.fill(moved(scrap, 2.5, 3.5), look === 3 ? '#0f0b38' : 'rgba(60,40,70,.28)'); // a flat shadow, as under her slips
  g.save(); g.beginPath(); for (let i = 0; i < scrap.p.length; i += 2) g.lineTo(scrap.p[i]!, scrap.p[i + 1]!); g.closePath(); g.fillStyle = gridPattern(g, 11, c.dpr); g.fill(); g.restore(); // a page of the same book
  p.line(scrap, 1.7 * u, look === 4 ? BIRO : INK);
  drawText(g, text, pad, tear + 5 * u + size * 0.8, size, { ...o, box: W - 2 * pad }); p.ctx = was;
  return kept = { key, c: img, W, H };
}
