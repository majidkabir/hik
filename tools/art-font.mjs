// Turns the handwriting in src/art/glyphs.ts into real font files, three versions of every letter.
//   node tools/art-font.mjs     (needs python3 with fonttools and brotli)
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { load } from './art-bundle.mjs';
const [{ glyph }, { stroke }, { GLYPHS, FALLBACK }] = await load('src/art/lettering.ts', 'src/art/pen.ts', 'src/art/glyphs.ts');
const thin = (p, tol) => { // Ramer-Douglas-Peucker
  if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let d = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const e = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (e > d) { d = e; k = i; } }
  return d > tol ? [...thin(p.slice(0, k + 1), tol).slice(0, -1), ...thin(p.slice(k), tol)] : [a, b];
};
// What the pages write: English and Danish. A name with any other accent is written on the canvas by glyphs.ts, never by the font, and the font is fetched at the start: 31 kB, not 76.
const PAGES = /[\x20-\x7e·ÅÆÉ×Øàáâäåæèéöøüı–—’“”…→]/;
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
const make = (weight) => {
  const out = {};
  for (const ch of [...Object.keys(GLYPHS), ...Object.keys(FALLBACK)].filter((c) => PAGES.test(c))) out[ch] = [0, 1, 2].map((v) => {
    const g = glyph(ch), contours = [], n = ch.codePointAt(0), rot = hash(n, v) * 0.075, up = hash(n, v + 5) * 6, cs = Math.cos(rot), sn = Math.sin(rot);
    const ctx = { cur: [], beginPath() { this.cur = []; }, moveTo(x, y) { this.cur.push([x, y]); }, lineTo(x, y) { this.cur.push([x, y]); }, closePath() {}, fill() { contours.push(this.cur); } };
    g.strokes.forEach((s, i) => stroke(ctx, s.p, weight * 100, n * 3 + v * 101 + i, 0.8, 0.72));
    const left = 11 * 0.27 + weight * 31 - g.x0 - ('.,:;!…'.includes(ch) ? 5 : 0);
    return { adv: Math.round((g.w + 11 * 0.75 + weight * 64) * 10), c: contours.map((c) => { if (c.length < 12) return c.map(([x, y]) => [Math.round((x * cs - y * sn + left) * 10), Math.round((-(x * sn + y * cs) + up) * 10)]).reverse(); const half = Math.floor(c.length / 2); return [...thin(c.slice(0, half), 0.35), ...thin(c.slice(half), 0.35)].map(([x, y]) => [Math.round((x * cs - y * sn + left) * 10), Math.round((-(x * sn + y * cs) + up) * 10)]); }) };
  });
  return out;
};
mkdirSync('src/art/fonts', { recursive: true });
for (const [file, name, weight, css] of [['hik-hand', 'Regular', 0.118, 400], ['hik-hand-bold', 'Bold', 0.182, 700]]) {
  const r = spawnSync('python3', ['tools/art-font.py', `src/art/fonts/${file}.woff2`, name, String(css)], { input: JSON.stringify(make(weight)), encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
}
