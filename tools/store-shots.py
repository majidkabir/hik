"""Takes the App Store and Google Play pictures from the real game and writes the captions on them.

    python3 tools/store-shots.py [--only 3-hats] [--size android] [--lang da] [--skip 1] [--draft]

Captions and sizes: store/shots.json. The wide pictures (Google's banner, Apple's header and search picture) are there too:
--size header. One whose size is not confirmed is only made as a draft. Scenes: tools/store-shots.ts. Pictures land in store/app-store/ and
store/google-play/, one folder for each language.
--draft puts them in /tmp/hik-shots instead, with a sheet that also shows them 115 px wide, as in a search result: if you
cannot see who the game is about there, the picture is not done. --skip 1 takes the next moment that fits, if the first is a dull one.
Needs `npm ci`, and Python with playwright and pillow.
"""
import argparse, base64, functools, http.server, io, json, subprocess, sys, tempfile, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BUILD = """import { build } from 'vite';
const [input, outDir] = process.argv.slice(-2);
await build({ configFile: false, logLevel: 'error', base: './', publicDir: false, build: { outDir, emptyOutDir: false, rollupOptions: { input } } });"""


def main():
    a = argparse.ArgumentParser(); a.add_argument('--only'); a.add_argument('--size'); a.add_argument('--lang'); a.add_argument('--skip', type=int, default=0); a.add_argument('--draft', action='store_true')
    a = a.parse_args(); plan = json.loads((ROOT / 'store/shots.json').read_text())
    jobs = []; top = Path('/tmp/hik-shots') if a.draft else ROOT / 'store'
    for lang in ('en', 'da'):
        if a.lang and a.lang != lang: continue
        for size, z in plan['sizes'].items():
            if a.size and a.size != size: continue
            for s in plan['shots']:
                if a.only and a.only != s['id']: continue
                jobs.append((top / z['to'] / lang / (f"{size}-{s['id']}.png"), dict(scene=s['scene'], w=z['w'], h=z['h'], scale=z['scale'], lang=lang, caption=s[lang], skip=a.skip)))
        for name, f in plan['wide'].items():
            if (a.size or a.only) and name not in (a.size, a.only): continue
            if 'SIZE NOT CONFIRMED' in f['note'] and not a.draft: print(f'{name}: skipped, its size in store/shots.json is not confirmed'); continue
            if lang != 'en' and not f.get('title') and not a.lang: continue  # no words on it: one for both languages
            jobs.append((top / f['to'] / lang / f'{name}.png', dict(scene=f['scene'], w=f['w'] / 2, h=f['h'] / 2, scale=2, title=f.get('title', False), lang=lang, skip=a.skip)))
    if not jobs: sys.exit('Nothing to do: check --only, --size and --lang against store/shots.json.')

    made = []
    with tempfile.TemporaryDirectory() as out:
        # A build of its own, so a running `npm run dev` and people saving files do not get in the way.
        subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/store-shots.html'), out], cwd=ROOT, check=True)
        quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=out))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: print('page:', e))
            page.goto(f'http://127.0.0.1:{server.server_port}/tools/store-shots.html'); page.wait_for_function('window.ready', timeout=60000); page.set_default_timeout(600000)
            for path, order in jobs:
                data = page.evaluate("o => { shoot(o); return document.querySelector('canvas').toDataURL('image/png').split(',')[1]; }", order)
                im = Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')  # no alpha: both stores refuse it
                want = (int(order['w'] * order['scale']), int(order['h'] * order['scale']))
                if im.size != want: sys.exit(f'{path.name}: {im.size}, should be {want}')
                path.parent.mkdir(parents=True, exist_ok=True); im.save(path); made.append(im); print(path.relative_to(top), im.size)
            b.close()
        server.shutdown()
    if a.draft:
        big, small = ([i.resize(z, Image.LANCZOS) for i in made for z in [(round(i.width * h / i.height), h) if h else (115, round(115 * i.height / i.width))]] for h in (720, 0))
        out = Image.new('RGB', (sum(i.width + 12 for i in big), 740 + max(i.height for i in small)), '#fff')
        for row, y in ((big, 0), (small, 735)):
            x = 0
            for i in row: out.paste(i, (x, y)); x += i.width + 12
        out.save(top / 'sheet.png'); print(top / 'sheet.png')


if __name__ == '__main__': main()
