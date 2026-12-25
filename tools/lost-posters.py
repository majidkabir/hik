"""Contact sheets of LOST posters from real walks, one a language, to be looked at hard.

    python3 tools/lost-posters.py [--out /tmp/hik-lost] [--many 20] [--from 1] [--rare] [--small]

--rare: one of every special evening and rare thing, instead of what just happens. --each: one of everything that stops him, and one of every picture. --small: 300 px wide, as in a message.
If you do not see who it is about and that it is a joke at 300 px, the poster is not done. Needs `npm ci`, and Python with playwright.
"""
import argparse, functools, http.server, subprocess, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BUILD = """import { build } from 'vite';
const [input, outDir] = process.argv.slice(-2);
await build({ configFile: false, logLevel: 'error', base: './', publicDir: false, build: { target: 'es2022', outDir, emptyOutDir: false, rollupOptions: { input } } });"""
NAMES = {'en': ['Majid', 'Sophie', 'Zoë', 'Tom', 'Priya', 'Christopher'], 'da': ['Mads', 'Sofie', 'Jørgen', 'Åse', 'Anna-Karin', 'Bo'], 'fa': ['مجید', 'سارا', 'نیلوفر', 'علی', 'فاطمه', 'رضا']}
RARE = [dict(tonight=t) for t in ('moon', 'other', 'dark', 'snow', 'turned', 'swapped', 'none', 'bed', 'glasses', 'tidy', 'hush', 'birthday', 'laundry', 'digging', 'bins', 'hurry', 'ducks')] + [dict(rare=r, good=True) for r in ('horse', 'friend', 'hand')]
EACH = [dict(by=b, pic='fall') for b in ('bin', 'lamp', 'washing', 'bikes', 'hammock', 'undrawn', 'cone', 'barrier', 'crossout', 'ducks', 'jogger')] + [dict(pic=p, good=True) for p in ('bed', 'hats', 'door', 'lids', 'big', 'ducks', 'friend', 'horse', 'hand', 'belly', 'waltz')]


def main():
    a = argparse.ArgumentParser(); a.add_argument('--out', default='/tmp/hik-lost'); a.add_argument('--many', type=int, default=20); a.add_argument('--from', dest='first', type=int, default=1); a.add_argument('--rare', action='store_true'); a.add_argument('--each', action='store_true'); a.add_argument('--small', action='store_true'); a.add_argument('--lang')
    a = a.parse_args(); out = Path(a.out); out.mkdir(parents=True, exist_ok=True); width = 300 if a.small else 400
    with tempfile.TemporaryDirectory() as built:
        subprocess.run(['node', '--input-type=module', '-e', BUILD, str(ROOT / 'tools/lost-posters.html'), built], cwd=ROOT, check=True)
        quiet = type('Quiet', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *_: None})
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=built)); threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            b = p.chromium.launch(); page = b.new_page(viewport={'width': 8 + 5 * (width + 8), 'height': 900}); page.on('pageerror', lambda e: print('page:', e)); page.set_default_timeout(600000)
            for i, (lang, names) in enumerate(NAMES.items()):
                if a.lang and a.lang != lang: continue
                page.goto(f'http://127.0.0.1:{server.server_port}/tools/lost-posters.html'); page.wait_for_function('window.ready')
                jobs = [dict(seed=a.first + n + 100 * i, lang=lang, name=names[n % len(names)], ask=(RARE if a.rare else EACH if a.each else [{}])[n % len(RARE if a.rare else EACH if a.each else [{}])]) for n in range(a.many)]
                page.evaluate('j => sheet(j, 5, %d)' % width, jobs)
                path = out / f"{'rare' if a.rare else 'each' if a.each else 'walks'}-{lang}{'-small' if a.small else ''}.png"; page.screenshot(path=path, full_page=True); print(path)
            b.close()
        server.shutdown()


if __name__ == '__main__': main()
