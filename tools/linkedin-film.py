"""Makes the film for LinkedIn from the real game: 1080 x 1350, 30 pictures a second, its own sound.

    python3 tools/linkedin-film.py --to /tmp/hik-linkedin.mp4 [--sheet --to /tmp/sheet.jpg] [--only roof] [--skip roof=1]

Moments: tools/linkedin-film.ts. --loop: where in the HIK film (store/app-store/all/search.mp4) the last picture begins.
"""
import argparse, base64, functools, http.server, io, subprocess, sys, tempfile, threading, wave
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BUILD = """import { build } from 'vite';
const [input, outDir] = process.argv.slice(-2);
// The shop shows no mug, and the game stays as it is: only in this build is drawing one nothing.
const noMug = { name: 'no-mug', enforce: 'pre', transform(code, id) { if (!id.endsWith('/src/art/hik.ts')) return; const to = code.replace(/(export function drawMug\\([^)]*\\): void \\{)/, '$1 return;'); if (to === code) throw new Error('drawMug is not where it was'); return to; } };
await build({ plugins: [noMug], configFile: false, logLevel: 'error', base: './', publicDir: false, build: { target: 'es2022', outDir, emptyOutDir: false, rollupOptions: { input } } });"""

a = argparse.ArgumentParser(); a.add_argument('--lang'); a.add_argument('--only'); a.add_argument('--skip', default=''); a.add_argument('--sheet', action='store_true'); a.add_argument('--to', default='/tmp/hik-film.jpg'); a.add_argument('--loop', type=float, default=1.0); a = a.parse_args()
def picture(page, c, i, name, out):
    b = base64.b64decode(page.evaluate('([c, i, l]) => draw(c, i, l)', [c, i, 'en']))
    if name != 'end': return b
    im = Image.open(io.BytesIO(b)).convert('RGB'); im.paste(Image.open(f'{out}/l{i + 1:03d}.jpg'), (0, 146)); o = io.BytesIO(); im.save(o, 'JPEG', quality=95, subsampling=0); return o.getvalue()
skip = {k: int(v) for k, v in (s.split('=') for s in a.skip.split(',') if s)}
with tempfile.TemporaryDirectory() as out, sync_playwright() as p:
    subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/linkedin-film.html'), out], cwd=ROOT, check=True)
    quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=out)); threading.Thread(target=server.serve_forever, daemon=True).start()
    b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: print('page:', e)); page.on('console', lambda m: print(m.text)); page.set_default_timeout(900000)
    page.goto(f'http://127.0.0.1:{server.server_port}/tools/linkedin-film.html'); page.wait_for_function('window.ready')
    cuts = page.evaluate('([s, o]) => prepare(s, o)', [skip, a.only]); total = sum(int(n) for _, n in cuts); print(cuts, total / 30, 's')
    if a.sheet:
        rows = []
        for c, (name, n) in enumerate(cuts):
            rows.append([Image.open(io.BytesIO(base64.b64decode(page.evaluate('([c, i, l]) => draw(c, i, l)', [c, i, a.lang or 'en'])))).resize((216, 270)) for i in range(0, int(n), 12)])
        im = Image.new('RGB', (max(map(len, rows)) * 219, len(rows) * 273), '#333')
        for y, r in enumerate(rows):
            for x, i in enumerate(r): im.paste(i, (x * 219, y * 273))
        im.save(a.to, quality=88); print(im.size); sys.exit()
    ch = [np.frombuffer(base64.b64decode(c), '<f4') for c in page.evaluate('sound()')]; x = np.stack(ch, 1); x = x * min(4.0, 0.89 / max(np.abs(x).max(), 1e-6))
    with wave.open(f'{out}/s.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    names = [n for n, _ in cuts]; loop = ROOT / 'store/app-store/all/search.mp4'
    if 'end' in names: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a.loop), '-i', str(loop), '-vf', 'scale=1080:720', '-t', '6', '-q:v', '2', f'{out}/l%03d.jpg'], check=True)
    to = Path(a.to)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', f'{out}/s.wav', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-vf', 'scale=1080:1350:out_color_matrix=bt709:out_range=tv',
                           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-crf', '18', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(to)], stdin=subprocess.PIPE)
    for c, (name, n) in enumerate(cuts):
        for i in range(int(n)): ff.stdin.write(picture(page, c, i, name, out))
    ff.stdin.close(); ff.wait(); print(to, round(to.stat().st_size / 1e6, 1), 'MB'); server.shutdown()
