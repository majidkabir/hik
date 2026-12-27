// A film strip of the real game: the real rules, stepped by hand, drawn by the real art. Never part of the build.
// tools/art-film.html?dist=60&play=w1.5,p,w0.9,r&from=1.4&gap=0.07&n=12&cols=6&crop=0,300,390,844   gag=lace  bot=1  hold=0.6 (hold like this at every door)
import { createGame } from '../src/core/game';
import { createBot, PERFECT } from '../src/core/bot';
import { wake } from '../src/core/live';
import { createStagehand } from '../src/app/stagehand';
import { sizeOf } from '../src/core/sizes';
import { STEP } from '../src/core/tuning';
import { createProgress } from '../src/core/run';
import { createArt } from '../src/art/index';
import { learn } from '../src/art/lettering';
import { translate } from '../src/content/strings';
import type { GagId, TrickId } from '../src/contract';
const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d);
const w = num('w', 390), h = num('h', 844), k = num('scale', 1), near = q.get('near')?.split(',').map(Number), [cx, cy, cw, ch] = near ? [0, 0, near[0]!, near[1]!] : (q.get('crop') ?? `0,0,${w},${h}`).split(',').map(Number) as [number, number, number, number]; // near=170,230: a window that size that follows him
const n = num('n', 12), cols = num('cols', 6), lang = (q.get('lang') ?? 'en') as 'en' | 'da' | 'fa'; await learn(lang);
const pictures: HTMLCanvasElement[] = [], born = document.createElement.bind(document); let most = 0; // every canvas the art makes, to add up what they weigh
if (q.has('bench')) (document as unknown as { createElement: (t: string) => HTMLElement }).createElement = (t: string) => { const e = born(t); if (t === 'canvas') pictures.push(e as HTMLCanvasElement); return e; };
const weigh = (): number => { const b = pictures.reduce((a, x) => a + (x.width > 0 ? x.width * x.height * 4 : 0), 0) / 1e6; most = Math.max(most, b); return b; };
const save = createProgress(); if (q.has('best')) save.best = num('best', 0); const game = createGame({ seed: num('seed', 7), dist: q.has('dist') ? num('dist', 0) : undefined, firstRun: q.has('first'), trick: (q.get('trick') ?? undefined) as TrickId | undefined, save, rows: q.has('rows') || undefined });
if (q.has('put')) { // put=bin@4,cone@6: only these, metres from where he starts
  for (const x of [game.run.body.x, game.run.body.x + 120]) { const s = game.run.street.at(x); s.things.length = 0; s.treats.length = 0; }
  game.run.live = q.get('put')!.split(',').map((s, i) => { const [id, d, f = ''] = s.split(/[@:]/) as ['bin', string, string | undefined]; return wake({ key: 900 + i, id, x: game.run.body.x + Number(d), ...sizeOf(id, game.run.street.spot(game.run.body.x)), ...(f.includes('c') ? { cats: true } : {}), ...(f.includes('s') ? { asleep: true } : {}), ...(/b\d/.test(f) ? { beat: Number(/b(\d)/.exec(f)![1]) / 4 } : {}) }); }); // bin@11:c is the cat's, bin@11:s lies in bed, sprinkler@9:b3 begins three quarters of a second into its round
}
if (q.has('tonight') || q.has('sight')) { // evenings and sights, before the rules know about them: ?tonight=snow  ?sight=1 (all of them, one after the other)
  const real = game.view.bind(game), SIGHTS = ['cat', 'twins', 'pianist', 'photo', 'bath', 'aerial', 'goldfish', 'portrait', 'chess', 'balcony', 'plant', 'clock', 'snail', 'baby', 'duck', 'tuba', 'ladder', 'curtain', 'lovers', 'post', 'moonlight', 'knitting', 'statue', 'housePhoto'] as const; let hic = -1; const first = game.view(1).nextPlace && game.view(1).placeBlend > 0.5 ? game.view(1).nextPlace! : game.view(1).place;
  game.view = (p: number) => { const v = real(p); if (q.has('tonight')) v.tonight = q.get('tonight') as 'snow'; if (v.hik.fall) v.after = { place: first, night: 1, tonight: v.tonight }; if (q.has('sight')) { const i = Math.floor(v.camX / 15), d = v.camX - i * 15; if (d < 3) hic = -1; else if (hic < 0 && v.hik.sinceHic < 0.05) hic = v.t; v.sights = [{ id: SIGHTS[((i % 24) + 24) % 24]!, x: i * 15, t: d / 3.6, hic: hic < 0 ? undefined : v.t - hic }]; } return v; };
}
if (q.has('hats')) game.run.hats = num('hats', 0);
if (q.has('gag')) { game.run.gag = q.get('gag') as GagId; if (game.run.visit) game.run.visit.gag = game.run.gag; }
const bot = q.has('bot') ? createBot(game, { ...PERFECT, brave: true, showy: q.has('showy') ? 1 : undefined }, 3) : undefined;
const hand = q.has('nearly') ? createStagehand(game, q.get('nearly')!) : undefined; // nearly=waltz.2: the gag, again and again. when=nearly: from the moment it begins; thing=2: the second thing it can happen with
const plan = (q.get('play') ?? '').split(',').filter(Boolean); let wait = 0, t = 0; const art = createArt();
let held = 0; const door = num('door', -1); // door=0.6: press on the mat, let go after 0.6 s
function step(): void {
  while (plan.length && wait <= 0) { const c = plan.shift()!; if (c === 'p') game.press(); else if (c === 'r') game.release(); else wait += Number(c.slice(1)); }
  wait -= STEP; const v = game.run.visit;
  if (door >= 0 && v && v.since === undefined) { if (!held && game.view(1).house!.keyCm! < 104) { game.press(); held = 1e-9; } else if (held) { held += STEP; if (held >= door) game.release(); } } else if (held) held = 0;
  if (q.has('gag') && !v) game.run.gag = q.get('gag') as GagId;
  bot?.play(); hand?.play(); game.step(); game.drainEvents(); t += STEP;
}
// when=lid&chain=3: the moment he leaves his third lid in a row
const until = (at: number, f?: () => boolean): void => { while (t < at && !f?.()) step(); };
if (q.get('when') === 'lid') until(400, () => (game.view(1).lids ?? []).some((l) => l.n >= num('chain', 1) && l.t < 0.02)); else if (q.get('when') === 'door') until(120, () => !!game.run.visit && game.run.visit.since === undefined && game.view(1).house!.keyCm! < num('cm', 250) && game.run.t > num('after', 0));
else if (q.get('when') === 'hic') until(120, () => game.run.visit?.since !== undefined && t > 1); else if (q.get('when') === 'fall') until(200, () => !!game.run.fallen); else if (q.get('when') === 'by') { let last = game.run.fallen; for (let i = 0; i < 40; i++) { until(t + 60, () => !!game.run.fallen && game.run.fallen !== last); last = game.run.fallen; if (last?.by === q.get('by')) break; until(t + 0.5); game.press(); game.release(); } } // fall until it is over this
  else if (q.get('when') === 'near') until(300, () => !!game.view(1).nears?.some((m) => m.t < 0.1)); else if (q.get('when') === 'sign') until(200, () => game.run.body.x > num('at', 0) && !!game.view(1).coming?.some((s) => s.id === q.get('by'))); else if (q.get('when') === 'dist') until(400, () => game.run.body.x > num('at', 0));
if (q.get('when') === 'nearly') for (let i = num('thing', 1); i > 0; i--) { until(t + 60, () => !game.run.nearly && !game.run.body.over); until(t + 60, () => !!game.run.nearly || !!game.run.body.over || !!game.run.fallen); }
until(t + num('from', 0));
const out = document.createElement('canvas'), rows = Math.ceil(n / cols), G = 4; out.width = (cols * (cw - cx + G)) * k; out.height = rows * (ch - cy + G) * k; document.body.append(out); const o = out.getContext('2d')!;
const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d')!; art.resize(w, h, k);
if (q.has('bench')) { // every frame of a walk at 60 a second: how long the drawing code takes, how many shapes it fills
  let shapes = 0; for (const m of ['fill', 'stroke'] as const) { const was = CanvasRenderingContext2D.prototype[m] as (...a: unknown[]) => void; (CanvasRenderingContext2D.prototype as unknown as Record<string, unknown>)[m] = function (this: unknown, ...a: unknown[]): void { if (this === c) shapes++; was.apply(this, a); }; }
  const ms: number[] = [], count: number[] = [], slow: string[] = []; const frames = num('bench', 60) * 60;
  for (let i = 0; i < frames; i++) { until(t + 1 / 60); shapes = 0; const v = game.view(1), a = performance.now(); c.setTransform(k, 0, 0, k, 0, 0); art.render(c, v, { w, h, safeTop: 40, safeBottom: 20, calm: false, lang, tr: (key, vars) => translate(lang, key, vars) }); const d = performance.now() - a; if (i > 3) { ms.push(d); if (d > 12) slow.push(`${v.dist.toFixed(0)}m ${d.toFixed(0)}ms`); } weigh(); count.push(shapes); if (i % 6 === 5) c.getImageData(0, 0, 1, 1); if (game.over) { game.press(); game.release(); } }
  const at = (l: number[], f: number): number => [...l].sort((x, y) => x - y)[Math.floor((l.length - 1) * f)]!; console.log(`${frames} frames to ${game.view(1).dist.toFixed(0)} m. code ms: median ${at(ms, 0.5).toFixed(1)}, 95% ${at(ms, 0.95).toFixed(1)}, worst ${at(ms, 1).toFixed(1)}. shapes: median ${at(count, 0.5)}, most ${at(count, 1)}. pictures: ${weigh().toFixed(0)} MB now, ${most.toFixed(0)} at most (without the screen and this strip: ${(most - (cv.width * cv.height + out.width * out.height) * 4 / 1e6).toFixed(0)}). over 12 ms: ${slow.slice(0, 12).join(', ')}`);
}
for (let i = 0; i < n; i++) {
  c.setTransform(k, 0, 0, k, 0, 0); art.render(c, game.view(1), { w, h, safeTop: num('safe', 40), safeBottom: 20, calm: q.has('calm'), lang, tr: (key, vars) => translate(lang, key, vars) });
  const v = game.view(1), X = near ? (v.hik.x - v.camX) * w / v.streetW - cw * 0.45 : cx, Y = near ? h * 0.715 - ch + 26 : cy;
  o.fillStyle = '#777'; o.fillRect((i % cols) * (cw - cx + G) * k, Math.floor(i / cols) * (ch - cy + G) * k, (cw - cx) * k, (ch - cy) * k); o.drawImage(cv, X * k, Y * k, (cw - cx) * k, (ch - cy) * k, (i % cols) * (cw - cx + G) * k, Math.floor(i / cols) * (ch - cy + G) * k, (cw - cx) * k, (ch - cy) * k); until(t + num('gap', 0.07));
}
if (q.has('log')) console.log(JSON.stringify(game.view(1).nears), game.view(1).hik.x.toFixed(1), JSON.stringify(game.view(1).texts.map((t) => [t.key, +(t.x - game.view(1).camX).toFixed(1)])));
(window as unknown as { ready: boolean }).ready = true;
