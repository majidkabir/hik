"""Shoots scenes of art.html and makes contact sheets in /tmp/hik-art.
   npx vite --port 5199 &   then   python3 tools/art-shots.py sheet "place=1" "place=2&hik=hold" ... [--size 390x844] [--cols 6] [--scale 1]"""
import sys, io, os
from playwright.sync_api import sync_playwright
from PIL import Image
OUT = '/tmp/hik-art'; os.makedirs(OUT, exist_ok=True)
import subprocess; PORT = subprocess.run(['bash', '-c', 'for p in 5299 5199; do curl -s -o /dev/null --max-time 3 http://localhost:$p/art.html && echo $p && break; done'], capture_output=True, text=True).stdout.strip() or '5199'
args = sys.argv[1:]; opt = {'--size': '390x844', '--cols': '6', '--scale': '1', '--port': PORT, '--thumb': '0'}
pos = []
while args:
    a = args.pop(0)
    if a in opt: opt[a] = args.pop(0)
    else: pos.append(a)
name, scenes = pos[0], pos[1:]
w, h = map(int, opt['--size'].split('x'))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=float(opt['--scale']))
    pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print('LOG', m.text) if m.type in ('error', 'log') else None)
    shots = []
    for s in scenes:
        for go in range(4):  # vite now and then swallows a page while somebody else saves a file
            try:
                pg.goto(f"http://localhost:{opt['--port']}/art.html?{s}", timeout=9000); pg.wait_for_function('window.ready', timeout=20000)
                shots.append(Image.open(io.BytesIO(pg.screenshot(timeout=9000))).convert('RGB')); break
            except Exception as e:
                print('again', s, str(e)[:60]); pg.close(); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=float(opt['--scale']))
                pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print('LOG', m.text) if m.type in ('error', 'log') else None)
    b.close()
cols = min(int(opt['--cols']), len(shots)); W, H = shots[0].size; rows = -(-len(shots) // cols)
sheet = Image.new('RGB', (cols * (W + 8) - 8, rows * (H + 8) - 8), '#333')
for i, s in enumerate(shots): sheet.paste(s, ((i % cols) * (W + 8), (i // cols) * (H + 8)))
if int(opt['--thumb']): sheet.thumbnail((int(opt['--thumb']), 9999))
sheet.save(f'{OUT}/{name}.png'); print(f'{OUT}/{name}.png', sheet.size)
