// Turns the Persian letters in src/art/persian.ts into font files: every letter in its four forms, three versions of each, and what is needed to join them.
//   node tools/art-font-fa.mjs     (needs python3 with fonttools and brotli)
import { spawnSync } from 'node:child_process';
import { load } from './art-bundle.mjs';
const [fa, { stroke }, { glyph, learn }] = await load('src/art/persian.ts', 'src/art/pen.ts', 'src/art/lettering.ts');
const thin = (p, tol) => { // Ramer-Douglas-Peucker
  if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let d = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) { const e = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (e > d) { d = e; k = i; } }
  return d > tol ? [...thin(p.slice(0, k + 1), tol).slice(0, -1), ...thin(p.slice(k), tol)] : [a, b];
};
const outline = (strokes, weight, seed, dx) => { const contours = [], ctx = { cur: [], beginPath() { this.cur = []; }, moveTo(x, y) { this.cur.push([x, y]); }, lineTo(x, y) { this.cur.push([x, y]); }, closePath() {}, fill() { contours.push(this.cur); } };
  strokes.forEach((s, i) => stroke(ctx, s, weight * 100, seed + i, 0.8, 0.8));
  return contours.map((c) => { const at = ([x, y]) => [Math.round((x + dx) * 10), Math.round(-y * 10)]; if (c.length < 12) return c.map(at).reverse(); const half = Math.floor(c.length / 2); return [...thin(c.slice(0, half), 0.35), ...thin(c.slice(half), 0.35)].map(at); }); };
const reach = (q) => { let hi = -1e9, lo = 1e9; for (let i = 0; i < q.right.length; i++) { hi = Math.max(hi, q.right[i]); if (q.left[i] < 1e3) lo = Math.min(lo, q.left[i]); } return [lo, hi]; };
await learn('fa');
const BELOW = 'بپجچی', ABOVE = 'تثخنفقشغ';
const make = (weight) => {
  const side = 3 + weight * 8, glyphs = {}, kern = [], ends = [], starts = [];
  for (const c of fa.ALPHABET) { const { joins } = fa.forms(c);
    for (const form of joins ? ['o', 'i', 'm', 'f'] : ['o', 'f']) { if (c === 'ء' && form !== 'o') continue; const name = `u${c.codePointAt(0).toString(16).toUpperCase()}.${form}`, spot = fa.markSpot(c, form, weight);
      glyphs[name] = [0, 1, 2].map((version) => { const q = fa.piece(c, weight, { form, version }), [lo, hi] = reach(q), R = 'io'.includes(form) ? hi + side : 0, L = 'fo'.includes(form) ? lo - side : q.end;
        if (!version) { const flat = fa.piece(c, weight, { form, version: 9 }); if (!joins) ends.push([name, flat, lo, side]); if ('io'.includes(form)) starts.push([name, flat, hi, side]); }
        return { adv: Math.round((R - L) * 10), c: outline(q.body.map((s) => s.p), weight, c.codePointAt(0) * 3 + version * 101, -L), top: [Math.round((spot.x - L) * 10), spot.up * 10], low: [Math.round((spot.x - L) * 10), spot.down * 10] }; });
    }
    // پیدا, پایین, نتونستم: where two neighbours have dots on the same side, those of the first go a little to the right, those of the second to the left and further out (apart() in persian.ts)
    for (const [form, to, dx, dy] of [['i', 'j', 6, 0], ['m', 'n', -8, BELOW.includes(c) ? -7 : 7]]) { if (!(BELOW + ABOVE).includes(c) || (to === 'n' && !'یپتق'.includes(c))) continue; const name = `u${c.codePointAt(0).toString(16).toUpperCase()}.${to}`, spot = fa.markSpot(c, form, weight), first = form === 'i';
      glyphs[name] = [0, 1, 2].map((version) => { const q = fa.piece(c, weight, { form, version, near: [dx, dy] }), [, hi] = reach(q), R = first ? hi + side : 0, L = q.end; if (!version && first) starts.push([name, fa.piece(c, weight, { form, version: 9, near: [dx, dy] }), hi, side]); return { adv: Math.round((R - L) * 10), c: outline(q.body.map((s) => s.p), weight, c.codePointAt(0) * 3 + version * 101, -L), top: [Math.round((spot.x - L) * 10), spot.up * 10], low: [Math.round((spot.x - L) * 10), spot.down * 10] }; }); }
  }
  for (const [a, p, lo] of ends) for (const [b, q, hi] of starts) { // the tail of a ر goes under what follows, as on the canvas
    let d = -1e9; for (let j = 0; j < p.left.length; j++) for (let k = Math.max(0, j - 1); k <= Math.min(p.left.length - 1, j + 1); k++) if (p.left[j] < 1e3 && q.right[k] > -1e3) d = Math.max(d, q.right[k] - p.left[j]);
    const want = Math.max(d + 6 + weight * 16, hi - lo - 26), now = hi - lo + 2 * side, v = Math.round((now - want) * 10); if (v > 15) kern.push([a, b, -v]); }
  const signs = {}; for (const c of Object.keys(fa.SIGNS)) signs[c] = [0, 1, 2].map((v) => { const g = glyph(c), n = c.codePointAt(0); return { adv: Math.round((g.w + 8 + weight * 64) * 10), c: outline(g.strokes.map((s) => s.p), weight, n * 3 + v * 101, 3 + weight * 31 - g.x0) }; });
  // stops stand close to the word they end, which here is on their right
  for (const c of '.:!…()-/%+×=') signs[c] = [0, 1, 2].map((v) => { const g = glyph(c), n = c.codePointAt(0), near = '.:!…'.includes(c) ? 1 + weight * 50 : 4 + weight * 60, far = 5 + weight * 60; return { adv: Math.round((g.w + near + far) * 10), c: outline(g.strokes.map((s) => s.p), weight, n * 3 + v * 101, far - g.x0) }; });
  const marks = {}; for (const c of fa.MARKED) marks[c] = { low: c === 'ِ', c: outline(fa.markStrokes(c).map((s) => s.p), weight, 5, 0) };
  return { glyphs, signs, marks, kern, bar: outline([[4, 0, -4, 0, -12, 0, -20, 0, -27, 0, -34, 0]], weight, 3, 30) };
};
for (const [file, name, weight, css] of [['hik-hand-fa', 'Regular', 0.118, 400], ['hik-hand-fa-bold', 'Bold', 0.165, 700]]) {
  const r = spawnSync('python3', ['tools/art-font-fa.py', `src/art/fonts/${file}.woff2`, name, String(css)], { input: JSON.stringify(make(weight)), encoding: 'utf8', maxBuffer: 1e8 });
  process.stdout.write(r.stdout + r.stderr);
}
