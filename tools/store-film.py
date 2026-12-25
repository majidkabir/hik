"""Makes the App Store film from the real game: 886 x 1920, 30 pictures a second, its own sound.

    python3 tools/store-film.py [--lang en] [--only dark] [--skip dark=1,hats=2] [--sheet]

Moments: tools/store-film.ts. Films land in store/app-store/<language>/preview.mp4. --sheet makes only a contact sheet of
every half second, /tmp/hik-film.jpg. --skip takes the next moment that fits. Needs ffmpeg, and Python with playwright, numpy, pillow.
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

a = argparse.ArgumentParser(); a.add_argument('--lang'); a.add_argument('--only'); a.add_argument('--skip', default=''); a.add_argument('--sheet', action='store_true'); a.add_argument('--to', default='/tmp/hik-film.jpg'); a = a.parse_args()
skip = {k: int(v) for k, v in (s.split('=') for s in a.skip.split(',') if s)}
with tempfile.TemporaryDirectory() as out, sync_playwright() as p:
    subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/store-film.html'), out], cwd=ROOT, check=True)
    quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=out)); threading.Thread(target=server.serve_forever, daemon=True).start()
    b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: print('page:', e)); page.on('console', lambda m: print(m.text)); page.set_default_timeout(900000)
    page.goto(f'http://127.0.0.1:{server.server_port}/tools/store-film.html'); page.wait_for_function('window.ready')
    cuts = page.evaluate('([s, o]) => prepare(s, o)', [skip, a.only]); total = sum(int(n) for _, n in cuts); print(cuts, total / 30, 's')
    if a.sheet:
        rows = []
        for c, (name, n) in enumerate(cuts):
            rows.append([Image.open(io.BytesIO(base64.b64decode(page.evaluate('([c, i, l]) => draw(c, i, l)', [c, i, a.lang or 'en'])))).resize((177, 384)) for i in range(0, int(n), 12)])
        im = Image.new('RGB', (max(map(len, rows)) * 180, len(rows) * 388), '#333')
        for y, r in enumerate(rows):
            for x, i in enumerate(r): im.paste(i, (x * 180, y * 388))
        im.save(a.to, quality=88); print(im.size); sys.exit()
    ch = [np.frombuffer(base64.b64decode(c), '<f4') for c in page.evaluate('sound()')]; x = np.stack(ch, 1); x = x * min(4.0, 0.89 / max(np.abs(x).max(), 1e-6))
    with wave.open(f'{out}/s.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    for lang in ([a.lang] if a.lang else ['en', 'da']):
        to = ROOT / 'store/app-store' / lang / 'preview.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', f'{out}/s.wav', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
                               '-vf', 'scale=886:1920:out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-crf', '20', '-maxrate', '12M', '-bufsize', '12M', '-preset', 'slow', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', str(to)], stdin=subprocess.PIPE)
        for c, (_, n) in enumerate(cuts):
            for i in range(int(n)): ff.stdin.write(base64.b64decode(page.evaluate('([c, i, l]) => draw(c, i, l)', [c, i, lang])))
        ff.stdin.close(); ff.wait(); print(to.relative_to(ROOT), round(to.stat().st_size / 1e6, 1), 'MB')
    server.shutdown()
