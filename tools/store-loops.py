"""Makes the two silent loops of the App Store page: 15 s, 30 pictures a second, the last one joins the first.

    python3 tools/store-loops.py search --sheet out.jpg [--every 0.25] [--from 0] [--to 15] [--wide 360] [--cols 10] [--safe]    # --safe: only the part that is seen everywhere
    python3 tools/store-loops.py search            # store/app-store/all/search.mp4 and search.png
    python3 tools/store-loops.py header --from 3 --to 5    # draws only these seconds again and joins them to the rest

Every frame is kept in /tmp/hik-loops/<name>, so that a change costs only the seconds it is in. --still: only the picture.
Movement: tools/store-loops.ts. Letters: tools/store-letters.ts. Needs ffmpeg, and Python with playwright and pillow.
"""
import argparse, base64, functools, http.server, io, subprocess, tempfile, threading
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FILMS = {'search': dict(size=(2880, 1920), still=(3840, 2560), at=2.6, rate='18M', safe=(.2177, .2988, .7823, .7012)), 'header': dict(size=(3840, 1646), still=(3840, 1646), at=2.95, rate='25M', safe=(.2857, .2995, .7143, .7011))}
BUILD = """import { build } from 'vite';
const [input, outDir] = process.argv.slice(-2);
await build({ configFile: false, logLevel: 'error', base: './', publicDir: false, build: { target: 'es2022', outDir, emptyOutDir: false, rollupOptions: { input } } });"""
a = argparse.ArgumentParser(); a.add_argument('name', choices=FILMS); a.add_argument('--sheet'); a.add_argument('--every', type=float, default=0.25); a.add_argument('--from', dest='a', type=float, default=0); a.add_argument('--to', type=float, default=15)
a.add_argument('--wide', type=int, default=360); a.add_argument('--cols', type=int, default=8); a.add_argument('--safe', action='store_true'); a.add_argument('--still', action='store_true'); a.add_argument('--at', type=float); a = a.parse_args(); F = FILMS[a.name]
with tempfile.TemporaryDirectory() as out, sync_playwright() as p:
    subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/store-loops.html'), out], cwd=ROOT, check=True)
    quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=out)); threading.Thread(target=server.serve_forever, daemon=True).start()
    b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: print('page:', e)); page.on('console', lambda m: print(m.text)); page.set_default_timeout(600000)
    page.goto(f'http://127.0.0.1:{server.server_port}/tools/store-loops.html'); page.wait_for_function('window.ready')
    shot = lambda t, png=False: base64.b64decode(page.evaluate('([t, png]) => frame(t, png)', [t % 15, png]))
    if a.sheet:
        w, h = page.evaluate('([n, w]) => open(n, w)', [a.name, round(a.wide / (F['safe'][2] - F['safe'][0])) if a.safe else a.wide]); x0, y0, x1, y1 = (round(v * (w if i % 2 == 0 else h)) for i, v in enumerate(F['safe'])) if a.safe else (0, 0, w, h); w, h = x1 - x0, y1 - y0; n = round((a.to - a.a) / a.every); rows = -(-n // a.cols); im = Image.new('RGB', (a.cols * (w + 6), rows * (h + 6)), '#fff')
        for i in range(n):
            t = a.a + i * a.every; q = Image.open(io.BytesIO(shot(t))).convert('RGB').crop((x0, y0, x1, y1)); ImageDraw.Draw(q).text((6, 4), f'{t % 15:.2f}', fill='#fff', stroke_width=2, stroke_fill='#000'); im.paste(q, (i % a.cols * (w + 6), i // a.cols * (h + 6)))
        im.save(a.sheet, quality=90); print(im.size)
    else:
        to = ROOT / 'store/app-store/all'; to.mkdir(parents=True, exist_ok=True); page.evaluate('([n, w]) => open(n, w)', [a.name, F['still'][0]])
        Image.open(io.BytesIO(shot(a.at if a.at is not None else F['at'], True))).convert('RGB').save(to / f'{a.name}.png')
        if not a.still:
            keep = Path('/tmp/hik-loops') / a.name; keep.mkdir(parents=True, exist_ok=True); page.evaluate('([n, w]) => open(n, w)', [a.name, F['size'][0]])
            for i in range(450):
                f = keep / f'{i:03}.jpg'
                if not f.exists() or a.a * 30 <= i < a.to * 30: f.write_bytes(shot(i / 30))
            film = to / f'{a.name}.mp4'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', str(keep / '%03d.jpg'), '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-vf', f'scale={F["size"][0]}:{F["size"][1]}:out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                            '-crf', '15', '-maxrate', F['rate'], '-bufsize', F['rate'], '-preset', 'medium', '-g', '60', '-movflags', '+faststart', str(film)], check=True); print(film.relative_to(ROOT), round(film.stat().st_size / 1e6, 1), 'MB')
    server.shutdown()
