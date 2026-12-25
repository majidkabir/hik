"""Film strips from the real game.  python3 tools/art-film.py name "dist=60&play=w1,p,w0.9,r&n=12" ["..." more strips, stacked]"""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
import subprocess; PORT = subprocess.run(['bash', '-c', 'for p in ${PORT:-5299 5199}; do curl -s -o /dev/null --max-time 3 http://localhost:$p/art.html && echo $p && break; done'], capture_output=True, text=True).stdout.strip() or '5199'
name, strips = sys.argv[1], sys.argv[2:]; out = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in strips:
        for go in range(3):
            pg = b.new_page(viewport={'width': 800, 'height': 600}); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print(m.text) if m.type in ('error', 'log') else None)
            try:
                pg.goto(f'http://localhost:{PORT}/tools/art-film.html?{s}', timeout=12000, wait_until='commit'); pg.wait_for_function('window.ready', timeout=100000)
                import base64; d = pg.evaluate("document.querySelector('canvas').toDataURL('image/jpeg', .93)"); out.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))); pg.close(); break
            except Exception as e: print('again', s, str(e)[:80]); pg.close()
    b.close()
W = max(i.width for i in out); im = Image.new('RGB', (W, sum(i.height + 6 for i in out)), '#333'); y = 0
for i in out: im.paste(i, (0, y)); y += i.height + 6
im.save(f'/tmp/hik-art/{name}.png'); print(im.size)
