#!/usr/bin/env python3
"""Pictures of night 3, the other way (src/core/otherway.ts), made with the real game and the bot.
  python3 tools/otherway-shots.py turn <out.png> [--lang fa] [--gag spoon] [--door 1500] [--seed 5] [--calm]
  python3 tools/otherway-shots.py walk <out.png> --at 1010,1040,... [--until fall]
Needs `npx vite --port 5411` (or --port)."""
import argparse, base64, io
from PIL import Image
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument('what'); a.add_argument('out'); a.add_argument('--lang', default='en'); a.add_argument('--gag', default='overRoof'); a.add_argument('--door', type=int, default=1000); a.add_argument('--seed', type=int, default=5); a.add_argument('--calm', action='store_true'); a.add_argument('--port', type=int, default=5411)
a.add_argument('--at', default=''); a.add_argument('--tonight', default=''); a.add_argument('--k', type=float, default=1.5); a.add_argument('--cols', type=int, default=8); a.add_argument('--every', type=float, default=0.1); a.add_argument('--n', type=int, default=24); a.add_argument('--first', type=float, default=-0.1); a.add_argument('--fall', default=''); a.add_argument('--best', type=int, default=2000); a.add_argument('--trick', default=''); o = a.parse_args()
JS = '''async (o) => {
  const [{ createGame }, { createProgress }, { createBot, PERFECT }, { STEP, GAG_ORDER, NIGHT }, { createArt }, { learn }, { translate }] = await Promise.all(['/src/core/game.ts', '/src/core/run.ts', '/src/core/bot.ts', '/src/core/tuning.ts', '/src/art/index.ts', '/src/art/lettering.ts', '/src/content/strings.ts'].map(f => import(f)));
  await learn(o.lang); const W = 390, H = 844, c = document.createElement('canvas'); c.width = W * o.k; c.height = H * o.k; const g = c.getContext('2d', { alpha: false }), art = createArt(); art.resize(W, H, o.k);
  const save = { ...createProgress(), firstDone: true, walks: 9, best: o.best, last: 1150, notes: GAG_ORDER.filter(q => q !== o.gag) }, out = [];
  const turn = o.what === 'turn', at = o.at.split(',').filter(Boolean).map(Number), game = createGame({ seed: o.seed, dist: turn ? o.door - 22 : (at[0] ?? 1010) - 12, save, later: true, tonight: o.tonight || undefined, trick: o.trick || undefined }), bot = createBot(game, { ...PERFECT, brave: true }, o.seed);
  const draw = () => { g.setTransform(o.k, 0, 0, o.k, 0, 0); art.render(g, game.view(1), { w: W, h: H, safeTop: 47, safeBottom: 34, calm: o.calm, lang: o.lang, tr: (k, v) => translate(o.lang, k, v) }); };
  const shot = () => { draw(); out.push([c.toDataURL('image/jpeg', 0.9), game.run.body.x.toFixed(1)]); }, step = () => { bot.play(); game.step(); }, once = (s) => { for (let i = 0; i < s / STEP; i++) { step(); if (i % 2 === 0) draw(); } };
  if (turn) {
    let guard = 0; while (!(game.run.visit && game.run.visit.door === o.door && game.run.visit.since !== undefined)) { step(); if (guard++ % 4 === 0) draw(); if (game.run.fallen || guard > 6000) return { out, why: 'fell ' + game.run.body.x }; }
    const cm = game.run.visit.gag; once(Math.max(0, o.first)); shot(); for (let i = 1; i < o.n; i++) { once(o.every); shot(); } return { out, why: cm };
  }
  for (const x of at) { let guard = 0; while (game.run.body.x < x && !game.run.fallen) { step(); if (guard++ % 4 === 0) draw(); } shot(); if (game.run.fallen) break; }
  if (o.fall) { let i = 0; const was = game.run.finger; if (was) game.release(); while (!game.run.fallen && i++ < 6000) { game.step(); if (i % 4 === 0) draw(); } for (const t of o.fall.split(',').map(Number)) { while (game.run.fallen.t < t) { game.step(); } shot(); } return { out, why: game.run.fallen.by }; }
  return { out, why: '' };
}'''
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 390, 'height': 844}); page.on('pageerror', lambda e: print('error', e)); page.goto(f'http://127.0.0.1:{o.port}/art.html'); page.wait_for_timeout(500)
    r = page.evaluate(JS, vars(o)); ims = [Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))) for q, _ in r['out']]; print(r['why'], [x for _, x in r['out']]); b.close()
if ims:
    w, h = ims[0].size; cols = min(o.cols, len(ims)); rows = (len(ims) + cols - 1) // cols; s = Image.new('RGB', (cols * (w + 6), rows * (h + 6)), 'white')
    for i, m in enumerate(ims): s.paste(m, ((i % cols) * (w + 6), (i // cols) * (h + 6)))
    s.save(o.out)
