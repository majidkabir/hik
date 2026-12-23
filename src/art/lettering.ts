// Writes text in the artist's hand on a canvas. The same letters are also a font file (tools/art-font.mjs).
import { type Ctx, hash, parse, ribbon, type Shape, stroke } from './pen';
import { FALLBACK, GLYPHS } from './glyphs';

export interface TextOpts {
  color?: string;
  weight?: number;      // pen width, share of the letter size. 0.12 is normal, 0.2 is a shout
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;    // wrap at this width
  lineHeight?: number;  // share of size
  seed?: number;
  reveal?: number;      // 0..1, written stroke by stroke
  drunk?: number;       // how much letters stagger, 0 = none, 1 = normal
  halo?: string;        // bare paper under the letters
  double?: boolean;     // go over it twice, like a correction pencil
}
interface Glyph { strokes: Shape[]; w: number; x0: number }
const cache = new Map<string, Glyph>();
const PENW = 11, CLOSE = '.,:;!…'; // stops stand close to the word they end

export function glyph(ch: string): Glyph | undefined {
  let g = cache.get(ch);
  if (g) return g;
  const src = GLYPHS[ch] ?? GLYPHS[FALLBACK[ch] ?? ''];
  if (!src) return undefined;
  const strokes = src.split('|').map(parse);
  let x0 = 1e9, x1 = -1e9;
  for (const s of strokes) for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i]); x1 = Math.max(x1, s.p[i]); s.p[i + 1] = -s.p[i + 1]; }
  if (ch === 'j') x0 = 4;
  g = { strokes, x0, w: x1 - x0 };
  cache.set(ch, g);
  return g;
}
const advance = (ch: string, weight: number): number => {
  if (ch === ' ') return 25;
  const g = glyph(ch); return g ? g.w + PENW * 0.75 + weight * 64 : 25;
};
function lineWidth(s: string, weight: number): number { let w = 0; for (const c of s) w += advance(c, weight); return w; }

export function layout(text: string, size: number, o: TextOpts = {}): { lines: string[]; width: number; height: number } {
  const wt = o.weight ?? 0.12, k = size / 100, max = o.maxWidth ? o.maxWidth / k : 1e9, lines: string[] = [];
  for (const para of text.split('\n')) {
    let cur = ''; const first = lines.length;
    for (const word of para.split(' ')) {
      const next = cur ? cur + ' ' + word : word;
      if (cur && lineWidth(next, wt) > max) { lines.push(cur); cur = word; } else cur = next;
    }
    const last = lines[lines.length - 1], cut = last?.lastIndexOf(' ') ?? -1;
    if (cut > 0 && lines.length > first && !cur.includes(' ') && cur.replace(/[^\p{L}\d]/gu, '').length <= 3) { lines[lines.length - 1] = last.slice(0, cut); cur = last.slice(cut + 1) + ' ' + cur; } // no lonely last word
    lines.push(cur);
  }
  let width = 0; for (const l of lines) width = Math.max(width, lineWidth(l, wt));
  return { lines, width: width * k, height: lines.length * size * (o.lineHeight ?? 1.1) };
}
export function measureText(text: string, size: number, o: TextOpts = {}): { width: number; height: number } {
  const l = layout(text, size, o); return { width: l.width, height: l.height };
}
/** The evening he turned round: the whole page is mirrored, and only what is written is turned back, each piece where it is. */
export const turned = { on: false };
export function unturn(ctx: Ctx, x0: number, x1: number, f: () => void): void { if (!turned.on) { f(); return; } turned.on = false; ctx.save(); ctx.translate(x0 + x1, 0); ctx.scale(-1, 1); f(); ctx.restore(); turned.on = true; }
// y is the baseline of the first line. size: a capital letter is 0.77 of it.
export function drawText(ctx: Ctx, text: string, x: number, y: number, size: number, o: TextOpts = {}): { width: number; height: number } {
  if (turned.on) { const L = layout(text, size, o), x0 = x - (o.align === 'center' ? L.width / 2 : o.align === 'right' ? L.width : 0); unturn(ctx, x0, x0 + L.width, () => { drawText(ctx, text, x, y, size, o); }); return L; }
  const wt = o.weight ?? 0.12, k = size / 100, L = layout(text, size, o), lh = size * (o.lineHeight ?? 1.1), drunk = o.drunk ?? 1, seed = o.seed ?? 1;
  let count = 0; for (const l of L.lines) count += l.length;
  const upto = (o.reveal ?? 1) * count;
  const passes = o.halo ? 2 : 1;
  for (let pass = 0; pass < passes; pass++) {
    let i = 0;
    const halo = passes === 2 && pass === 0;
    ctx.fillStyle = halo ? o.halo! : o.color ?? '#17131f';
    L.lines.forEach((line, li) => {
      const lw = lineWidth(line, wt) * k;
      let cx = x - (o.align === 'center' ? lw / 2 : o.align === 'right' ? lw : 0);
      for (const ch of line) {
        const g = glyph(ch), adv = advance(ch, wt);
        if (g && i < upto) {
          const h1 = hash(seed, i, 1) - 0.5, h2 = hash(seed, i, 2) - 0.5, h3 = hash(seed, i, 3) - 0.5;
          ctx.save();
          ctx.translate(cx + (PENW * 0.27 + wt * 31) * k, y + li * lh + (h1 * 7 + Math.sin(i * 0.9 + seed) * 1.6) * drunk * k);
          ctx.rotate(h2 * 0.09 * drunk); const sc = k * (1 + h3 * 0.09 * drunk); ctx.scale(sc, sc); ctx.translate(-g.x0 - (CLOSE.includes(ch) ? 5 : 0), 0);
          const part = Math.min(1, upto - i), ns = g.strokes.length;
          g.strokes.forEach((s, si) => {
            const f = Math.min(1, Math.max(0, part * ns - si)); if (f <= 0) return;
            stroke(ctx, s.p, wt * 100 + (halo ? 14 : 0), seed * 7 + i * 13 + si, 0.9, 0.72, 0, f);
            if (o.double && !halo) { ctx.save(); ctx.translate(2.4, -1.8); ctx.globalAlpha *= 0.6; ribbon(ctx, s.p, false, wt * 60, seed * 9 + i * 5 + si, 2.4, 0.4, 0, f); ctx.restore(); }
          });
          ctx.restore();
        }
        cx += adv * k; i++;
      }
    });
  }
  return { width: L.width, height: L.height };
}
