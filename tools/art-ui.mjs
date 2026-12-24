// Draws src/art/ui-pictures.ts into src/art/ui/*.svg, for ui.css.   node tools/art-ui.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { load } from './art-bundle.mjs';
const [{ PICTURES, drawPicture, learn }] = await load('src/art/ui-pictures.ts'); await learn('fa'); await learn('en');
function recorder() { // as much of a canvas as the pen needs
  let m = [1, 0, 0, 1, 0, 0]; const stack = [], out = []; let d = '';
  const at = (x, y) => `${+(m[0] * x + m[2] * y + m[4]).toFixed(1)} ${+(m[1] * x + m[3] * y + m[5]).toFixed(1)}`, mul = (a, b, c, e, f, g) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * e, m[1] * c + m[3] * e, m[0] * f + m[2] * g + m[4], m[1] * f + m[3] * g + m[5]]; };
  const o = { globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineJoin: '', lineCap: '', out };
  const fade = () => (o.globalAlpha < 0.995 ? ` opacity="${o.globalAlpha.toFixed(2)}"` : '');
  return Object.assign(o, {
    save() { stack.push([m, o.globalAlpha, o.fillStyle, o.strokeStyle, o.lineWidth]); }, restore() { [m, o.globalAlpha, o.fillStyle, o.strokeStyle, o.lineWidth] = stack.pop(); },
    translate(x, y) { mul(1, 0, 0, 1, x, y); }, scale(x, y) { mul(x, 0, 0, y, 0, 0); }, rotate(a) { mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0); },
    beginPath() { d = ''; }, moveTo(x, y) { d += 'M' + at(x, y); }, lineTo(x, y) { d += 'L' + at(x, y); }, closePath() { d += 'Z'; }, clip() {}, setLineDash() {},
    fill() { out.push(`<path d="${d}" fill="${o.fillStyle}"${fade()}/>`); }, stroke() { out.push(`<path d="${d}" fill="none" stroke="${o.strokeStyle}" stroke-width="${(o.lineWidth * Math.hypot(m[0], m[1])).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"${fade()}/>`); },
  });
}
mkdirSync('src/art/ui', { recursive: true });
for (const [id, [w, h]] of Object.entries(PICTURES)) { const c = recorder(); drawPicture(c, id); const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -4 ${w + 12} ${h + 6}">${c.out.join('')}</svg>`; writeFileSync(`src/art/ui/${id}.svg`, s); console.log(id, (s.length / 1024).toFixed(1) + ' kB'); }
