#!/usr/bin/env python3
"""Renders the sound board offline in headless Chromium, writes WAVs and spectrograms, and measures them.
   python3 tools/audio-render.py [events|walks|games|voices|visits|nearly|neighbours|bands|lids|later|all|<name>...] [--out DIR] [--seed N] [--no-png]"""
import argparse, base64, json, os, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def db(x): return 20 * np.log10(max(float(x), 1e-7))

def loudness(x, sr):
    """BS.1770 integrated loudness, mono or stereo (n, ch)."""
    b1, a1 = [1.53090959966428, -2.6509799, 1.16916686], [1, -1.66363794, 0.7125955]          # 44.1 kHz shelf
    b2, a2 = [1, -2, 1], [1, -1.98916967, 0.98919159]                                          # 44.1 kHz high-pass
    y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)
    n, h = int(.4 * sr), int(.1 * sr)
    if len(y) < n: y = np.pad(y, ((0, n - len(y)), (0, 0)))
    p = np.array([np.sum(np.mean(y[i:i + n] ** 2, 0)) for i in range(0, len(y) - n + 1, h)]) + 1e-12
    l = -0.691 + 10 * np.log10(p); g = p[l > -70]
    if not len(g): return -99.0
    g2 = p[l > max(-70, -0.691 + 10 * np.log10(g.mean()) - 10)]
    return float(-0.691 + 10 * np.log10(g2.mean()))

def clicks(m, sr):
    """Isolated high bursts of about 1 ms with nothing high on either side: a step in the waveform, not a strike."""
    h = signal.sosfilt(signal.butter(4, 9000, 'high', fs=sr, output='sos'), m)
    w = int(.001 * sr); e = np.sqrt(np.convolve(h ** 2, np.ones(w) / w, 'same'))[::w // 2]
    k = 24; out = []
    for i in range(k, len(e) - k):
        if e[i] > 10 ** (-52 / 20) and e[i] == e[i - 3:i + 4].max():
            side = max(np.median(e[i - k:i - 3]), 1e-6), max(np.median(e[i + 3:i + 12]), 1e-6)
            if e[i] > 25 * side[0] and e[i] > 25 * side[1]: out.append(i * (w // 2) / sr)
    return out

def measure(x, sr):
    m = x.mean(1); f, p = signal.welch(m, sr, nperseg=2048); p = p + 1e-20
    env = np.sqrt(np.convolve(m ** 2, np.ones(441) / 441, 'same'))
    ph = signal.sosfilt(signal.butter(2, 350, 'high', fs=sr, output='sos'), m)
    n = int(.04 * sr); pk = np.sqrt(np.convolve(ph ** 2, np.ones(n) / n, 'same')).max()
    return dict(peak=round(db(np.abs(x).max()), 1), clip=int((np.abs(x) > .985).sum()), lufs=round(loudness(x, sr), 1), phone=round(db(pk), 1),
                centroid=int((f * p).sum() / p.sum()), over300=round(float(p[f > 300].sum() / p.sum()), 2), silent=round(float((env < 10 ** (-60 / 20)).mean()), 2), clicks=[round(c, 3) for c in clicks(m, sr)][:6],
                dc=round(float(abs(m.mean())), 5))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('names', nargs='*', default=['all']); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--no-png', action='store_true')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    # Bundled to a file and opened from disk: no dev server, so it cannot get in the way of anyone else's.
    subprocess.run(['npx', 'rolldown', 'src/audio/board.ts', '--format', 'iife', '--name', 'board', '--transform.define', 'import.meta:{}', '-o', os.path.join(a.out, 'board.js')], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    html = open(os.path.join(ROOT, 'audio.html')).read().replace('<script type="module" src="/src/audio/board.ts">', '<script src="board.js">')
    open(os.path.join(a.out, 'board.html'), 'w').write(html)
    report = {}
    with sync_playwright() as p:
        b = p.chromium.launch(); page = b.new_page(); page.on('pageerror', lambda e: print('PAGE ERROR', e)); page.on('console', lambda m: m.type == 'error' and print('CONSOLE', m.text))
        page.goto(f'file://{os.path.abspath(a.out)}/board.html?render'); page.wait_for_function('window.hikScenes')
        sc = page.evaluate('window.hikScenes'); names = []
        for n in a.names: names += sc['events'] + sc['walks'] + sc['games'] + sc['voices'] + sc['visits'] + sc['neighbours'] + sc['bands'] + sc['lids'] + sc['later'] if n == 'all' else sc.get(n, [n])
        print(f"{'':26}{'peak':>6}{'clip':>5}{'LUFS':>7}{'phone':>7}{'centr':>6}{'>300':>6}{'quiet':>6}{'ms':>6}{'worst':>6}  clicks")
        for n in names:
            r = page.evaluate('([n, s]) => window.hikRender(n, s)', [n, a.seed]); sr = r['sr']
            x = np.stack([np.frombuffer(base64.b64decode(c), '<f4') for c in r['ch']], 1).astype(float)
            fn = os.path.join(a.out, n.replace(' ', '-')); wavfile.write(fn + '.wav', sr, (np.clip(x, -1, 1) * 32767).astype('<i2'))
            json.dump(r['log'], open(fn + '.json', 'w'))
            q = measure(x, sr); q['ms'] = round(r['ms']); q['worst'] = round(r['worst'], 1); report[n] = q
            print(f"{n:26}{q['peak']:6}{q['clip']:5}{q['lufs']:7}{q['phone']:7}{q['centroid']:6}{q['over300']:6}{q['silent']:6}{q['ms']:6}{q['worst']:6}  {q['clicks'] or ''}", flush=True)
            if not a.no_png: picture(fn, n, x.mean(1), sr, r['log'])
        b.close()
    json.dump(report, open(os.path.join(a.out, 'report.json'), 'w'), indent=1)

def picture(fn, name, m, sr, log):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    long = len(m) > 3 * sr; w = 4096 if long else 1024
    f, t, s = signal.spectrogram(m, sr, nperseg=w, noverlap=w - (w // 4 if long else 64), window='hann'); s = 10 * np.log10(s + 1e-12); keep = (f > 80) & (f < 9000)
    fig, (a, b) = plt.subplots(2, 1, figsize=(14 if long else 6, 6), height_ratios=[1, 4], sharex=True, dpi=70)
    a.plot(np.arange(len(m)) / sr, m, lw=.4, color='#26324d'); a.set_ylim(-1, 1); a.set_title(name, fontsize=10)
    b.pcolormesh(t, f[keep], s[keep], vmin=s.max() - 70, vmax=s.max(), cmap='magma', shading='auto', rasterized=True); b.set_yscale('log'); b.set_yticks([100, 200, 392, 800, 1600, 3200, 6400], ['100', '200', 'G 392', '800', '1.6k', '3.2k', '6.4k'])
    for x, e in log:
        if '"hic"' in e or '"land"' in e: a.axvline(x, color='#d33' if 'hic' in e else '#3a3', lw=.7)
    fig.tight_layout(); fig.savefig(fn + '.png'); plt.close(fig)

main()
