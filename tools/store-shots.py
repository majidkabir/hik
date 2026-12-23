"""Takes the App Store and Google Play pictures from the real game and writes the captions on them.

    python3 tools/store-shots.py [--only 3-preben] [--size android] [--lang da] [--skip 1] [--sheet]

Captions and sizes: store/shots.json. Scenes: tools/store-shots.ts. Pictures land in store/app-store/ and
store/google-play/, one folder for each language. --skip 1 takes the next moment that fits, if the first is a dull one.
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
    a = argparse.ArgumentParser(); a.add_argument('--only'); a.add_argument('--size'); a.add_argument('--lang'); a.add_argument('--skip', type=int, default=0); a.add_argument('--sheet', action='store_true')
    a = a.parse_args(); plan = json.loads((ROOT / 'store/shots.json').read_text())
    jobs = []
    for lang in ('en', 'da'):
        if a.lang and a.lang != lang: continue
        for size, z in plan['sizes'].items():
            if a.size and a.size != size: continue
            for s in plan['shots']:
                if a.only and a.only != s['id']: continue
                jobs.append((ROOT / 'store' / z['to'] / lang / (f"{size}-{s['id']}.png"), dict(scene=s['scene'], w=z['w'], h=z['h'], scale=z['scale'], lang=lang, caption=s[lang], skip=a.skip)))
        f = plan['feature']
        if a.size in (None, 'feature') and a.only in (None, 'feature'):
            jobs.append((ROOT / 'store/google-play' / lang / 'feature.png', dict(scene=f['scene'], w=f['w'], h=f['h'], scale=1, lang=lang, skip=a.skip)))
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
            page.goto(f'http://127.0.0.1:{server.server_port}/tools/store-shots.html'); page.wait_for_function('window.ready', timeout=60000)
            for path, order in jobs:
                data = page.evaluate("o => { shoot(o); return document.querySelector('canvas').toDataURL('image/png').split(',')[1]; }", order)
                im = Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')  # no alpha: both stores refuse it
                want = (order['w'] * order['scale'], order['h'] * order['scale'])
                if im.size != want: sys.exit(f'{path.name}: {im.size}, should be {want}')
                path.parent.mkdir(parents=True, exist_ok=True); im.save(path); made.append(im); print(path.relative_to(ROOT), im.size)
            b.close()
        server.shutdown()
    if a.sheet:
        h = 720; row = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in made]
        out = Image.new('RGB', (sum(i.width + 12 for i in row), h), '#777'); x = 0
        for i in row: out.paste(i, (x, 0)); x += i.width + 12
        out.save('/tmp/hik-shots.png'); print('/tmp/hik-shots.png')


if __name__ == '__main__': main()
