// The crew on one sheet: every figure in every mood.  tools/crew-sheet.html?lang=fa&h=75&moods=walk,heap&t=0.4&look=3&eve=dark&ns=397,1240&film=8&gap=0.06   Never part of the build.
import '../src/art/index'; // first, or the drawings that import each other do not start
import { crewAt, drawCrew, type Mood } from '../src/art/crew';
import { learn } from '../src/art/lettering';
import { Pen } from '../src/art/pen';
import { BIRO, INK, type Look, PAL, setNight } from '../src/art/places';
const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d), lang = (q.get('lang') ?? 'en') as 'en' | 'fa'; await learn(lang);
const moods = (q.get('moods') ?? 'walk,stand,jump,look,scared,heap,proud,asleep,lift,point,dance').split(',') as Mood[], ns = (q.get('ns') ?? '1234567890').split(',').map(Number), h = num('h', 75), look = num('look', 1) as Look, k = num('scale', 2), film = num('film', 1), gap = num('gap', 0.07);
setNight(false, false, (q.get('eve') ?? '') as '');
const W = num('w', 700), row = h * 1.62, cv = document.createElement('canvas'), rows = moods.length * ns.length * film; cv.width = W * k; cv.height = rows * row * k; document.body.append(cv); const c = cv.getContext('2d')!, dark = q.get('eve') === 'dark'; c.scale(k, k);
let y = 0; for (const mood of moods) for (const n of ns) for (let i = 0; i < film; i++) {
  c.fillStyle = dark ? '#14102a' : PAL[look].pave; c.fillRect(0, y, W, row); c.fillStyle = dark ? '#ffe9c4' : INK; c.fillRect(0, y + row - 8, W, 1); c.font = '10px monospace'; c.fillText(`${mood}`, 3, y + 11);
  const p = new Pen(c); p.amp = 0.5; p.paper = dark ? '#14102a' : PAL[look].knock; if (dark) p.ink = p.mono = '#ffe9c4'; else if (look === 4) p.ink = p.mono = BIRO;
  const o = { n, lang, x: W / 2 - (q.has('unit') ? 24 : 0), y: y + row - 8, h, mood, t: num('t', 0.4) + i * gap, seed: num('seed', 7), hold: q.has('hold') ? num('hold', 1) : film > 1 && (mood === 'heap' || mood === 'dance' || mood === 'jump') ? i / (film - 1) : undefined, unit: q.has('unit') };
  drawCrew(p, o); if (q.has('spots')) for (const m of crewAt(o)) { c.fillStyle = '#f0f'; for (const [a, b] of [m.head, m.handL, m.handR, m.foot]) c.fillRect(a - 1.5, b - 1.5, 3, 3); } y += row;
}
if (q.has('bench')) { const p = new Pen(c); p.amp = 0.5; const o = (i: number) => ({ n: 397, lang, x: 200, y: 200, h, mood: moods[0]!, t: i / 60, seed: 7, unit: true, slot: 70 }), ms: number[] = []; for (let r = 0; r < 12; r++) { const a = performance.now(); for (let i = 0; i < 300; i++) drawCrew(p, o(i)); ms.push((performance.now() - a) / 300); c.getImageData(0, 0, 1, 1); } console.log(`${moods[0]}: ${ms.sort((a, b) => a - b)[6]!.toFixed(3)} ms for one drawing of 397 m`); }
(window as unknown as { ready: boolean }).ready = true;
