// art.html?place=1&hik=hold&obs=bin@3,lamp@6:1&... Everything on the page comes from the address, so every scene can be shot.
import type { GagId, GameView, HikView, ObstacleId, ObstacleView, PickupId, PlaceId, TrickId } from '../contract';
import { createArt } from './index';
import { drawText } from './lettering';
import { uiSample } from './ui-sample';

const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d), str = (k: string, d = ''): string => q.get(k) ?? d;
const da = str('lang') === 'da';
const WORDS: Record<string, [string, string]> = {
  title: ['Hik', 'Hik'], score: ['{n} m too far', '{n} m for langt'], homeWas: ['Home was {n} m away', 'Der var {n} m hjem'], recordLine: ['You got to here', 'Hertil nåede du'], place1: ['Our street', 'Vores vej'], place2: ['Nearly our street', 'Næsten vores vej'], place3: ["The hat's family", 'Hattens familie'], place4: ['The margin', 'Margenen'], place5: ['Tomorrow', 'I morgen'],
  wordBin: ['BIN', 'SKRALD'], wordLamp: ['LAMP', 'LYGTE'], wordKerb: ['KERB', 'KANT'], wordWashing: ['WASHING', 'VASKETØJ'], wordHammock: ['PREBEN', 'PREBEN'], noteUndrawn: ['remember pavement', 'husk fortov'], noteWho: ['who is this?', 'hvem er det her?'], joggerSays: ['Morning!', 'Godmorgen!'], doormat: ['WELCOME', 'VELKOMMEN'], booSheet: ['BOO', 'BØH'], cured: ["They've gone.", 'Det gik over.'],
  fromDoor: ['{n} cm from the door', '{n} cm fra døren'], sorry: ["Sorry I'm late.", 'Undskyld, det blev lidt sent.'], 'fall.lamp.2': ['The lamp post bowed. I should have bowed too.', 'Lygtepælen bukkede. Det skulle jeg også have gjort.'], 'fall.bin.1': ['I got talking to a bin.', 'Jeg faldt i snak med en skraldespand.'], 'fall.undrawn.2': ["I have fallen out of the drawing. It's quiet here.", 'Jeg er faldet ud af tegningen. Her er meget stille.'],
  'miss.overRoof': ['You went over me. I was the one with the light on.', 'Du røg lige hen over mig. Det var mig med lys i.'], 'miss.spoon': ['That was a spoon.', 'Det var en ske.'], again: ['Again', 'Igen'], noteList: ['milk, liver pâté, a new red pencil', 'mælk, leverpostej, en ny rød blyant'], shoved: ["Sorry. I'll stand over there.", 'Undskyld. Jeg stiller mig derover.'],
};
const tr = (k: string, v?: Record<string, string | number>): string => (WORDS[k]?.[da ? 1 : 0] ?? k).replace(/\{(\w+)\}/g, (_, n: string) => String(v?.[n] ?? '?'));

const HIK: Record<string, Partial<HikView>> = {
  walk: {}, hold: { holding: true, hold: 0.45, hitH: 0.6 }, holdfull: { holding: true, hold: 0.9, hitH: 0.6 }, strain: { holding: true, hold: 1.25, strain: 0.85, hitH: 0.6 }, up: { mode: 'air', airT: 0.12, y: 0.6, vy: 6, sinceHic: 0.08 }, top: { mode: 'air', airT: 0.5, y: 1.7, vy: 0 }, down: { mode: 'air', airT: 0.8, y: 0.8, vy: -6 },
  slip: { mode: 'air', airT: 0.4, y: 1.3, vy: 1, spin: 2.2 }, near: { hatOff: 0.4 }, cured: { mode: 'cured' }, stumble: { stumble: 0.5 }, sit: { mode: 'sit' }, asleep: { mode: 'asleep' }, sandwich: { sandwich: true },
};
const SIZE: Record<ObstacleId, [number, number, number]> = { kerb: [0.3, 0, 0.2], bin: [0.7, 0, 1], lamp: [0.6, 0.7, 9], washing: [1.8, 2, 3.1], bikes: [3, 0, 1], hammock: [2.4, 1.05, 1.7], undrawn: [1.2, 0, 0], cone: [0.5, 0, 0.7], barrier: [0.3, 0, 1.6], crossout: [0.9, 0, 1.5], ducks: [2, 0, 0.35], jogger: [0.5, 0, 1.25] };

function make(t: number): GameView {
  const camX = num('x', 20) + (q.has('run') ? t * 3.6 : 0), streetW = num('w', 7.5), hx = camX + streetW / 5, name = str('hik', 'walk');
  const fk = str('fall') as 'trip', night = num('night', 1);
  const hik: HikView = { x: hx + num('dx', 0), y: 0, vy: 0, speed: 3.4, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: num('stride', 1) + (q.has('run') ? t * 9 : 0), airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: num('slope', 0), hatOff: 0, sandwich: false, safe: 0, ...HIK[name] };
  if (fk) { hik.mode = num('ft', 0.2) > 3 ? 'sit' : 'fall'; hik.fall = { kind: fk, t: num('ft', 0.2), by: (str('by', 'bin') as ObstacleId) }; }
  const obstacles: ObstacleView[] = str('obs').split(',').filter(Boolean).map((s, i) => { // id@distance:act+flags. g ghost, q wet, w word, s asleep, a aside, y in the air, W wide, p plank, h shoved
    const m = /^(\w+)@([-\d.]+)(?::([\d.]+))?(?:[ +](\w+))?$/.exec(s)!, id = m[1] as ObstacleId, f = m[4] ?? '', [w, lo, hi] = SIZE[id], wide = f.includes('W') ? 2 : 1;
    const o: ObstacleView = { key: i + 3, id, x: hx + Number(m[2]), w: w * wide, lo: id === 'lamp' ? lerp(2.6, 0.7, Number(m[3] ?? 0)) : lo, hi, t: num('t', 0.4) + t, act: Number(m[3] ?? 0) };
    if (id === 'bikes') o.fallen = Array.from({ length: 6 }, (_, j) => Math.min(1, Math.max(0, Number(m[3] ?? 0) * 7 - j)));
    if (f.includes('g')) o.ghost = 0.9; if (f.includes('q')) o.wet = true; if (f.includes('w')) o.word = true; if (f.includes('s')) { o.asleep = true; o.w = 1.1; o.hi = 0.7 + 0.3 * o.act; } if (f.includes('a')) o.aside = 1; if (f.includes('p')) o.plank = true; if (f.includes('h')) o.shoved = 0.5; if (f.includes('y')) { o.y = 1.3; o.act = 1; }
    return o;
  });
  const v: GameView = {
    t: num('t', 1) + t, dist: camX, night, place: num('place', 1) as PlaceId, placeBlend: num('blend', 0), tricks: str('tricks').split(',').filter(Boolean) as TrickId[], camX, streetW, hik, obstacles,
    pickups: str('pick').split(',').filter(Boolean).map((s, i) => { const [id, d, y, k] = s.split('@'); return { key: i + 50, id: id as PickupId, x: hx + Number(d), y: Number(y ?? 1), t: 1, taken: Number(k ?? 0) }; }),
    marks: str('marks').split(',').filter(Boolean).map((s) => { const [k, d, z] = s.split('@'); return { kind: k as 'x', x: hx + Number(d), strength: Number(z ?? 1), sleepy: q.has('sleepy'), bump: q.has('bump') }; }),
    texts: [], boo: num('boo', 0), hitStop: num('hit', fk ? num('ft', 0.2) : -1), slopeAt: (x) => (q.has('lean') ? 0.35 * Math.cos(x / 3) : 0), seed: 5, missed: 3,
  };
  if (q.has('near')) v.nears = [{ x: hx + num('near', 1), y: num('ny', 1), cm: 4, t: num('nt', 0.4) }];
  if (q.has('deja')) v.dejaVu = { x: camX - 0.5, period: num('deja', 4) }; if (q.has('thumb')) v.thumb = { x: hx + 1.2, xEnd: hx + 3.8, down: str('thumb') === 'down' };
  if (q.has('text')) v.texts = str('text').split('|').map((s) => { const [style, key, d, n] = s.split('@'); return { key, style: style as 'title', x: hx + Number(d), t: num('tt', 9), vars: { n: n ?? 212 } }; });
  const gag = str('gag') as GagId;
  if (gag) {
    const ph = str('phase', 'approach') as 'approach' | 'waiting' | 'turn' | 'tag' | 'done' | 'behind', p = num('p', 0.5), s = ph === 'turn' ? p * 0.35 : ph === 'tag' ? 0.35 + p * 2.25 : 0, f = Math.min(1, s / 1.2), over = s > 0 || ph === 'turn', cm = 700 * (1 - p) * (1 - p) + 100 * (1 - p) + 3; // same clock as src/core/tuning.ts
    const path = ['doormat', 'houseHasIt', 'otherSide'].includes(gag) ? 0 : gag === 'straightThrough' ? 0.9 : 5, rel = ph === 'behind' ? -14 : ph === 'waiting' ? -7 : over ? lerp(-0.6, 4.5, f) + Math.max(0, s - 1.2) * 3.6 : -0.45 - cm / 100;
    v.house = { x: hx - rel, gag, phase: ph, p, keyCm: ph === 'approach' ? cm : undefined, resultCm: over ? 11 : undefined };
    v.hik = { ...hik, mode: over ? (f < 1 ? 'visit' : 'walk') : 'visit', x: hx, y: f > 0 && f < 1 ? 4 * path * f * (1 - f) : 0, vy: over ? (0.5 - f) * 30 : 0, airT: f, sinceHic: over ? s : 9 };
    if (ph !== 'behind') v.camX = Math.max(hx - streetW * 0.62, Math.min(hx - streetW * 0.12, v.house.x - 2));
  }
  return v;
}
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }

const stage = document.getElementById('stage')!, w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, cv = document.createElement('canvas'), win = window as unknown as { ready: boolean; ms: number };
cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; stage.append(cv);
const ctx = cv.getContext('2d')!, art = createArt();
if (q.has('ui')) { cv.remove(); uiSample(str('ui'), art, stage); void document.fonts.ready.then(() => { win.ready = true; }); }
else if (q.has('stickers')) {
  const ids = str('stickers').split(','), s = num('size', 96), per = Math.floor(w / (s + 10)); ctx.scale(dpr, dpr); ctx.fillStyle = '#dfe9f2'; ctx.fillRect(0, 0, w, h);
  ids.forEach((id, i) => { ctx.save(); ctx.translate(6 + (i % per) * (s + 10), 6 + Math.floor(i / per) * (s + 26)); art.sticker(ctx, id, s); ctx.restore(); drawText(ctx, id, 8 + (i % per) * (s + 10), 20 + s + Math.floor(i / per) * (s + 26), 13); });
  win.ready = true;
} else {
  const safeTop = num('safe', h > 800 ? 47 : 20), o = { w, h, safeTop, safeBottom: h > 800 ? 34 : 0, calm: q.has('calm'), lang: da ? 'da' as const : 'en' as const, tr };
  art.resize(w, h, dpr);
  const draw = (t: number): void => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); art.render(ctx, make(t), o); };
  if (q.has('run')) { const loop = (ms: number): void => { draw(ms / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); win.ready = true; }
  else if (q.has('bench')) { // two numbers: the drawing code alone, and with the pixels filled by the processor (no graphics chip here)
    draw(0); q.set('run', '1'); const n = 200, one = (flush: boolean): [number, number] => { let worst = 0, sum = 0; for (let i = 0; i < n; i++) { const b = performance.now(); draw(i / 60); const e = performance.now() - b; if (flush) ctx.getImageData(0, 0, 1, 1); const m = flush ? performance.now() - b : e; if (i > 5) { worst = Math.max(worst, m); sum += m; } if (!flush && i % 10 === 9) ctx.getImageData(0, 0, 1, 1); } return [sum / (n - 6), worst]; };
    const [c, cw] = one(false), [f, fw] = one(true); win.ms = c; console.log(`bench ${location.search}: code ${c.toFixed(2)} ms (worst ${cw.toFixed(1)}), with software fill ${f.toFixed(1)} ms (worst ${fw.toFixed(1)})`); win.ready = true;
  }
  else { draw(0); win.ready = true; }
}
