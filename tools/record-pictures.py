"""Contact sheets of the record as it is sent, to be looked at hard. The number has to be read first, also at 300 px.

    npx vite --port 5199 &   then   python3 tools/record-pictures.py OUT.png [--lang en] [--n 7,48,100,397,888,1204] [--scenes 397] [--turn 0] [--width 300] [--columns 6]

--scenes N: every scene that this number can have. Needs Python with playwright.
"""
import argparse
from playwright.sync_api import sync_playwright

a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('--lang', default='en'); a.add_argument('--n', default='7,48,100,397,888,1204'); a.add_argument('--scenes', type=int); a.add_argument('--turn', type=int, default=0); a.add_argument('--width', type=int, default=300); a.add_argument('--columns', type=int, default=6); a.add_argument('--port', type=int, default=5199)
a = a.parse_args()
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 8 + a.columns * (a.width + 8), 'height': 500}); page.on('pageerror', lambda e: print('page:', e))
    page.goto(f'http://127.0.0.1:{a.port}/tools/record-pictures.html'); page.wait_for_function('window.ready', timeout=20000)
    jobs = [dict(n=a.scenes, lang=l, scene=s) for l in a.lang.split(',') for s in page.evaluate('n => scenesFor(n)', a.scenes)] if a.scenes else [dict(n=int(n), lang=l, turn=a.turn) for l in a.lang.split(',') for n in a.n.split(',')]
    page.evaluate('([j, c, w]) => sheet(j, c, w)', [jobs, a.columns, a.width]); page.screenshot(path=a.out, full_page=True); b.close()
