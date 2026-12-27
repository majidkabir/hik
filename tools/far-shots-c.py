"""A strip of frames of one of the further things in the running game, in English and in Persian.
   npx vite --port 5393 &   then   python3 tools/far-shots-c.py mattress [--from 0.6] [--every 0.2] [--n 8] [--port 5393] [--out /tmp/lane-c] [--crop 0.36,0.86]
   The scene is src/app/farhand-c.ts (?dist=1400&farc=...). The clock is stepped, so the frames are the same every time."""
import sys, io, os
from playwright.sync_api import sync_playwright
from PIL import Image
args = sys.argv[1:]; opt = {'--from': '0.5', '--every': '0.2', '--n': '8', '--port': '5393', '--out': '/tmp/lane-c', '--crop': '0.47,0.83', '--langs': 'en,fa', '--cols': '4', '--q': '', '--dist': '1400', '--left': '0', '--right': '1', '--w': '390', '--param': 'farc'}
pos = []
while args:
    a = args.pop(0)
    if a in opt: opt[a] = args.pop(0)
    else: pos.append(a)
what = pos[0]; os.makedirs(opt['--out'], exist_ok=True); top, bottom = map(float, opt['--crop'].split(','))
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in opt['--langs'].split(','):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, locale={'en': 'en-GB', 'fa': 'fa-IR', 'da': 'da-DK'}[lang])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', e))
        pg.clock.install(time=0)
        pg.goto(f"http://127.0.0.1:{opt['--port']}/?dist={opt['--dist']}&{opt['--param']}={what}&seed=7{opt['--q']}", timeout=30000)
        pg.clock.pause_at(1000); pg.wait_for_timeout(2500)
        was = pg.evaluate('document.documentElement.dataset.far')
        for _ in range(400):
            pg.clock.run_for(25)
            if pg.evaluate('document.documentElement.dataset.far') != was: break
        for _ in range(int(float(opt['--from']) * 1000 / 25)): pg.clock.run_for(25)
        shots = []
        for i in range(int(opt['--n'])):
            pg.wait_for_timeout(60)
            im = Image.open(io.BytesIO(pg.screenshot(timeout=20000))).convert('RGB'); W, H = im.size
            l, r, fw = float(opt['--left']), float(opt['--right']), int(opt['--w'])
            shots.append(im.crop((int(W * l), int(H * top), int(W * r), int(H * bottom))).resize((fw, int(fw * H * (bottom - top) / (W * (r - l))))))
            for _ in range(int(float(opt['--every']) * 1000 / 25)): pg.clock.run_for(25)
        cols = min(int(opt['--cols']), len(shots)); w, h = shots[0].size; rows = -(-len(shots) // cols)
        sheet = Image.new('RGB', (cols * (w + 6) - 6, rows * (h + 6) - 6), '#333')
        for i, s in enumerate(shots): sheet.paste(s, ((i % cols) * (w + 6), (i // cols) * (h + 6)))
        name = f"{opt['--out']}/{what.replace('.', '-')}-{lang}.png"; sheet.save(name); print(name, sheet.size)
        ctx.close()
    b.close()
