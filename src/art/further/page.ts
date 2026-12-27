// further.html: every further thing in every state it has, standing on a strip of street. Never part of the game.
//   further.html                      all of them, big (100 px a metre), each on the next place in turn
//   ?ids=hose,gate  ?place=3  ?ppm=70  ?t=1.3  ?run (they move)  ?calm
//   ?phone                            as on a 390 px phone (52 px a metre), beside Hik, on the four papers side by side
//   ?bench                            what a drawing costs, in the title and on the page
import '../index'; // first, or the drawings that import each other do not start
import { drawHik, stand } from '../hik';
import { learn } from '../lettering';
import { Pen } from '../pen';
import { BIRO, INK, type Look, PAL, setNight } from '../places';
import { type Base } from './kit';
import { type Demo, THINGS } from './index';

const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d);
await learn('en'); setNight(q.has('late'), false);
const ids = (q.get('ids') ?? Object.keys(THINGS).join(',')).split(',').filter((k) => k in THINGS), phone = q.has('phone'), ppm = num('ppm', phone ? 52 : 100), T0 = num('t', 0.7), LOOKS: Look[] = [1, 3, 4, 5];
const stage = document.getElementById('stage')!, dpr = window.devicePixelRatio || 1;

interface Cell { id: string; d: Demo<Base>; look: Look; wide: number }
function strip(c: CanvasRenderingContext2D, look: Look, x: number, w: number, ground: number, top: number, bottom: number, tag: string): void {
  const P = PAL[look]; c.save(); c.beginPath(); c.rect(x, top, w, bottom - top); c.clip();
  c.fillStyle = P.sky; c.fillRect(x, top, w, bottom - top);
  c.fillStyle = P.wall[1]; c.fillRect(x + w * 0.5, ground - 3.1 * ppm, w * 0.34, 3.1 * ppm); c.fillStyle = P.roof[0]; c.fillRect(x + w * 0.5, ground - 3.4 * ppm, w * 0.34, 0.3 * ppm); // a house, so that high things are seen against something loud too
  c.fillStyle = P.fence; c.fillRect(x, ground - 0.95 * ppm, w, 0.95 * ppm); c.fillStyle = P.line; c.fillRect(x, ground - 0.95 * ppm, w, 1.2);
  c.fillStyle = P.pave; c.fillRect(x, ground, w, bottom - ground); c.fillStyle = look === 4 ? BIRO : INK; c.fillRect(x, ground - 1, w, 2);
  c.fillStyle = look === 3 ? '#fff' : '#17131f'; c.globalAlpha = 0.75; c.font = '10px monospace'; c.fillText(tag, x + 4, top + 11); c.restore();
}
// as the game draws a thing: once in bare paper, a little beside, then in ink
function twice(p: Pen, look: Look, seed: number, f: () => void): void {
  const px = 100 / ppm, night = look === 3, biro = look === 4, set = (halo: boolean): void => { p.amp = q.has('calm') ? 0 : 0.55 * px; p.paper = biro ? '#fff' : night ? '#ffd9a8' : PAL[look].knock; p.ink = biro ? BIRO : INK; p.mono = biro ? BIRO : ''; p.halo = halo ? (night ? 1.1 : 0.4) * px : 0; p.hx = -(night ? 0.3 : 1.1) * px; p.hy = (night ? 0.2 : 0.5) * px; };
  if (!biro) { set(true); p.begin(seed); f(); } set(false); p.begin(seed); f();
}
function show(c: CanvasRenderingContext2D, cell: Cell, x: number, ground: number, t: number, hik: boolean): void {
  const p = new Pen(c), step = Math.floor(t * 9), d = cell.d, ox = x + (d.x ?? 0.5) * ppm;
  const s = { ...d.s, t: d.s.t + t - T0, lw: 4.1, calm: q.has('calm') || d.s.calm, step, pen: p } as Base;
  if (hik) { c.save(); c.translate(x + 1.5 * ppm, ground); c.scale(ppm / 100, ppm / 100); const was = cell.look; p.amp = 1; p.halo = 0; p.mono = ''; p.ink = INK; p.paper = PAL[was].knock; p.begin(77); drawHik(p, stand(), 4.1); c.restore(); }
  c.save(); c.translate(ox, ground); c.scale(ppm / 100, ppm / 100); twice(p, cell.look, cell.id.length * 97 + (step % 3) * 13, () => THINGS[cell.id].draw(c, s)); c.restore();
}
const cells: Cell[] = []; ids.forEach((id, i) => { const look = q.has('place') ? (num('place', 1) as Look) : LOOKS[i % 4]; for (const d of THINGS[id].demos) if (!phone || d.key || q.get('phone') === 'all') cells.push({ id, d, look, wide: (d.w ?? 2.4) + (d.x ?? 0.5) + 0.3 }); });

const DOWN = 0.5;
function board(): { cv: HTMLCanvasElement; paint: (t: number) => void }[] {
  const out: { cv: HTMLCanvasElement; paint: (t: number) => void }[] = [];
  const sheet = (w: number, h: number, paint: (c: CanvasRenderingContext2D, t: number) => void): void => { const cv = document.createElement('canvas'); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; stage.append(cv); const c = cv.getContext('2d')!; out.push({ cv, paint: (t) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); paint(c, t); } }); };
  if (phone) { // one row for each state: 390 px of street four times, in the four places
    const H = Math.round((2.9 + 0.5) * 52);
    for (const cell of cells) sheet(390 * 4 + 6, H, (c, t) => LOOKS.forEach((look, i) => { const x = i * 392, g = H - 0.5 * 52; strip(c, look, x, 390, g, 0, H, `${cell.id} ${cell.d.name}`); c.save(); c.beginPath(); c.rect(x, 0, 390, H); c.clip(); show(c, { ...cell, look, d: { ...cell.d, x: Math.max(cell.d.x ?? 0, Math.min(3.1, 7.4 - (cell.d.w ?? 2.4))) } }, x, g, t, true); c.restore(); }));
    return out;
  }
  const W = num('w', 800); let row: { cell: Cell; x: number; w: number }[] = [], x = 0;
  const flush = (): void => { if (!row.length) return; const r = row, rowH = (Math.max(...r.map((k) => k.cell.d.up ?? 2.2)) + DOWN) * ppm; sheet(W, rowH, (c, t) => { const g = rowH - DOWN * ppm; for (const k of r) { strip(c, k.cell.look, k.x, k.w - 3, g, 0, rowH, `${k.cell.id}: ${k.cell.d.name}`); c.save(); c.beginPath(); c.rect(k.x, 0, k.w - 3, rowH); c.clip(); show(c, k.cell, k.x, g, t, false); c.restore(); } }); row = []; x = 0; };
  for (const cell of cells) { const w = cell.wide * ppm; if (x + w > W) flush(); row.push({ cell, x, w }); x += w; } flush();
  return out;
}
const all = board(); for (const b of all) b.paint(T0);
if (q.has('run')) { const t0 = performance.now(); const tick = (): void => { const t = T0 + (performance.now() - t0) / 1000; for (const b of all) b.paint(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
if (q.has('bench')) { // a loop of 1000 drawings of each state, pen and all, as the game would draw it once (without the bare paper)
  const cv = document.createElement('canvas'); cv.width = 800; cv.height = 800; const c = cv.getContext('2d')!, lines: string[] = []; let fills = 0; if (q.has('nofill')) { c.fill = () => { fills++; }; c.stroke = () => { fills++; }; }
  for (const id of ids) { let worst = 0, name = ''; for (const d of THINGS[id].demos) { const p = new Pen(c); p.amp = 1; c.setTransform(1, 0, 0, 1, 200, 500); const a = performance.now(); for (let i = 0; i < 1000; i++) { p.begin(i % 3); THINGS[id].draw(c, { ...d.s, t: d.s.t + i / 60, pen: p }); } const ms = (performance.now() - a) / 1000; if (ms > worst) { worst = ms; name = d.name; } } lines.push(`${id} ${worst.toFixed(3)} ms (${name})${fills ? ' fills a draw: ' + Math.round(fills / 1000 / THINGS[id].demos.length) : ''}`); fills = 0; }
  if (q.get('bench') === 'ref') { // the old things, for comparison, on the same machine at the same moment
    const { drawObstacle } = await import('../things'); const SZ: Record<string, [number, number, number]> = { bin: [0.7, 0, 1], lamp: [0.6, 0.7, 9], washing: [1.8, 2, 3.1], bikes: [3, 0, 1], hammock: [2.4, 1.05, 1.7], cone: [0.5, 0, 0.7], barrier: [0.3, 0, 1.6], ducks: [2, 0, 0.35], jogger: [0.5, 0, 1.25] };
    for (const id of Object.keys(SZ)) { const p = new Pen(c); p.amp = 1; c.setTransform(1, 0, 0, 1, 200, 500); const [w, lo, hi] = SZ[id], a = performance.now(); for (let i = 0; i < 1000; i++) { p.begin(i % 3); drawObstacle(p, { key: 3, id: id as 'bin', x: 0, w, lo, hi, t: i / 60, act: 0.5, fallen: [0, 0, 0, 0, 0, 0] }, { lw: 4.1, t: i / 60, step: 0, calm: false, night: 1, hikDx: 1, tr: (x) => x, ink: INK, biro: false }); } lines.push(`old ${id} ${((performance.now() - a) / 1000).toFixed(3)} ms`); }
  }
  const pre = document.createElement('pre'); pre.id = 'bench'; pre.style.cssText = 'background:#fff;margin:0;padding:8px;font:12px monospace'; pre.textContent = lines.join('\n'); document.body.prepend(pre); document.title = 'bench done';
}
document.body.dataset.ready = '1';
