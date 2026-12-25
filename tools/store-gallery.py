"""The ten pictures of the App Store page, in all ten languages, with one command (docs/STOREFRONT.md):

    python3 tools/store-gallery.py                      everything, into store/app-store/<lang>/iphone-6.9-NN.png
    python3 tools/store-gallery.py --lang en --only 1,2,3 --draft /tmp/x     smaller, somewhere else, to look at

--look makes sheets instead: the first three as in the search results, 115 px wide, and the ten in a row. Captions: store/captions/gallery.json. The drawings: tools/store-gallery.ts.
Needs `npm ci`, and Python with playwright and pillow.
"""
import argparse, base64, functools, http.server, io, json, subprocess, sys, tempfile, threading
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SIZE = (1320, 2868)
BUILD = r"""import { build } from 'vite';
const [input, outDir] = process.argv.slice(-2);
const noMug = { name: 'no-mug', transform(code, id) { if (!id.endsWith('src/art/hik.ts')) return; const at = /export function drawMug\([^)]*\): void \{/; if (!at.test(code)) throw new Error('Where is the mug? drawMug() has another name.'); return code.replace(at, '$& return;'); } }; // a store picture has to suit age 4
await build({ configFile: false, logLevel: 'error', base: './', publicDir: false, plugins: [{ ...noMug, enforce: 'pre' }], build: { outDir, emptyOutDir: false, rollupOptions: { input } } });"""


def rounded(im, w, r):
    h = round(w * im.height / im.width); z = im.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 4 - 1, h * 4 - 1), r * 4, 255); return z, m.resize((w, h), Image.LANCZOS)


def trio(ims, to):
    """The search result: icon, name, and three pictures of 115 px; on white and on black, as large as on the phone and three times as large."""
    def result(dark, k):
        ink, bg, grey = ('#fff', '#000', '#8e8e93') if dark else ('#000', '#fff', '#8a8a8e'); w, gap = 115 * k, 9 * k; font = lambda s: ImageFont.truetype('DejaVuSans.ttf', s * k)
        out = Image.new('RGB', (393 * k, 345 * k), bg); d = ImageDraw.Draw(out); x0 = (393 * k - 3 * w - 2 * gap) // 2
        i, m = rounded(Image.open(ROOT / 'store/google-play/icon-512.png').convert('RGB'), 58 * k, 13 * k); out.paste(i, (x0, 14 * k), m)
        d.text((x0 + 70 * k, 22 * k), 'Hik', ink, font(16)); d.text((x0 + 70 * k, 44 * k), 'Games', grey, font(12)); d.rounded_rectangle((x0 + 3 * w + 2 * gap - 68 * k, 29 * k, x0 + 3 * w + 2 * gap, 57 * k), 14 * k, '#2c2c2e' if dark else '#efeff0')
        for n, im in enumerate(ims[:3]): i, m = rounded(im, w, 10 * k); out.paste(i, (x0 + n * (w + gap), 84 * k), m)
        return out
    a, b, c, e = result(False, 1), result(True, 1), result(False, 3), result(True, 3); out = Image.new('RGB', (c.width * 2, c.height + a.height), '#777'); out.paste(c, (0, 0)); out.paste(e, (c.width, 0)); out.paste(a, (0, c.height)); out.paste(b, (c.width, c.height)); out.save(to)


def row(ims, to, w=330, gap=12):
    z = [i.resize((w, round(w * i.height / i.width)), Image.LANCZOS) for i in ims]; out = Image.new('RGB', (len(z) * (w + gap) - gap, z[0].height), '#fff')
    for n, i in enumerate(z): out.paste(i, (n * (w + gap), 0))
    out.save(to)


def main():
    a = argparse.ArgumentParser(); a.add_argument('--lang'); a.add_argument('--only'); a.add_argument('--draft'); a.add_argument('--look')
    a = a.parse_args(); captions = json.loads((ROOT / 'store/captions/gallery.json').read_text()); top = Path(a.draft or a.look or ROOT / 'store/app-store'); scale = 1.5 if a.draft else 3
    langs = a.lang.split(',') if a.lang else ['en'] if a.look else list(captions); made = {}
    with tempfile.TemporaryDirectory() as out:
        subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/store-gallery.html'), out], cwd=ROOT, check=True)
        quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=out)); threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: sys.exit(f'page: {e}')); page.set_default_timeout(600000)
            page.goto(f'http://127.0.0.1:{server.server_port}/tools/store-gallery.html'); page.wait_for_function('window.ready')
            some = [int(n) for n in a.only.split(',')] if a.only else range(1, page.evaluate('count') + 1)
            for lang in langs:
                for n in some:
                    im = Image.open(io.BytesIO(base64.b64decode(page.evaluate('o => shoot(o)', dict(n=n, scale=scale, lang=lang, captions=captions[lang]))))).convert('RGB')  # no alpha: Apple refuses it
                    made[lang, n] = im
                    if a.look: continue
                    if not a.draft and im.size != SIZE: sys.exit(f'{lang} {n}: {im.size}, should be {SIZE}')
                    to = top / lang / f'iphone-6.9-{n:02}.png'; to.parent.mkdir(parents=True, exist_ok=True); im.save(to); print(to)
                    if to.stat().st_size > 4e6: sys.exit(f'{to}: more than 4 MB')
            b.close()
        server.shutdown()
    if a.look:
        top.mkdir(parents=True, exist_ok=True)
        for lang in langs:
            ims = [made[lang, n] for n in some]; end = '' if lang == 'en' else f'-{lang}'
            if len(ims) >= 3 and list(some)[:3] == [1, 2, 3]: trio(ims, top / f'trio{end}.png')
            row(ims, top / f'row{end}.png')


if __name__ == '__main__': main()
