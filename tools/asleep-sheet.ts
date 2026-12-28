// Whoever sleeps on tonight's street, on one sheet.  tools/asleep-sheet.html?by=bin,lamp&ink=pale&stir=1&cover=1&ppm=63&cols=6   Never part of the build. Pictures of it: tools/asleep-sheet.py
import '../src/art/index'; // first, or the drawings that import each other do not start
import { BEDS, clearSleepers, drawPreben, type Ink, picture, sceneOf } from '../src/art/asleep';
import { Pen } from '../src/art/pen';
import { PAL, setNight } from '../src/art/places';
import { SIZE } from '../src/core/tuning';
const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d), k = num('k', 2), ppm = num('ppm', 63), cols = num('cols', 6);
const by = q.get('by') === 'all' ? Object.keys(SIZE) : (q.get('by') ?? 'bin,kerb,lamp,washing,bikes,hammock,undrawn,cone,barrier,crossout,ducks,jogger,cat,sprinkler,steam,cement,hose,trolley,paperboy,gnomes,1,2,3,preben').split(',');
setNight(false, false, 'moon'); const cell = num('cell', 176), high = num('high', 236), cv = document.createElement('canvas'), rows = Math.ceil(by.length / cols), c = cv.getContext('2d')!; cv.width = cols * cell * k; cv.height = rows * high * k; document.body.append(cv); c.scale(k, k);
by.forEach((id, i) => {
  const x = (i % cols) * cell, y = Math.floor(i / cols) * high, g = y + high - 26; c.fillStyle = PAL[1].sky; c.fillRect(x, y, cell, high); c.fillStyle = PAL[1].fence; c.fillRect(x, g - ppm * 0.95, cell, ppm); c.fillStyle = PAL[1].pave; c.fillRect(x, g, cell, 30); c.fillStyle = '#17131f'; c.fillRect(x, g - 1, cell, 2); c.font = '11px monospace'; c.fillText(id, x + 4, g + 20);
  c.save(); c.beginPath(); c.rect(x, y, cell, high); c.clip(); c.translate(x + cell / 2, g); c.scale(ppm / 100, ppm / 100);
  if (id === 'preben') drawPreben(new Pen(c), 4.3, 0.3, false); else { const bed = (+id || 0) as 0 | 1 | 2 | 3, s = bed ? BEDS[bed] : sceneOf(id), p = picture(id, bed, q.has('stir'), i, ppm / 100 * k, (q.get('ink') ?? 'full') as Ink, q.has('cover')); if (q.has('box')) { c.strokeStyle = '#f0f'; c.strokeRect(-s.l, -s.t, s.l + s.r, s.t); } c.translate((s.l - s.r) / 2, 0); c.drawImage(p.c, p.x, p.y, p.w, p.h); c.fillStyle = '#17131f'; c.font = '20px monospace'; c.fillText('z', s.z[0], s.z[1]); }
  c.restore();
});
clearSleepers(); (window as unknown as { ready: boolean }).ready = true;
