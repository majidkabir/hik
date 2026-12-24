#!/usr/bin/env python3
"""An hour on the sofa: does it wear out? Run tools/audio-render.py hour --no-png first (it bundles the page and renders six pieces of five minutes).
   python3 tools/audio-hour.py [--out DIR] [--minutes 60] [--seed 31] [--no-sound]
1 which sounds come back, how soon, and which of them would wear somebody down; 2 what the hour sounds like: loudness, silence, brightness, the information."""
import argparse, base64, collections, json, os, statistics as st
import numpy as np
from scipy import signal
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--minutes', type=int, default=60); ap.add_argument('--seed', type=int, default=31); ap.add_argument('--no-sound', action='store_true'); ap.add_argument('--only-sound', action='store_true'); A = ap.parse_args(); O = A.out
db = lambda x: 20 * np.log10(max(float(x), 1e-9))
rms = lambda x: np.sqrt(np.mean(x ** 2)) if len(x) else 1e-9

def sharp(x, sr):
    """What one sound does to an ear that has heard it before: attack in ms (10 to 90 %), share of energy at 2 to 5 kHz, roughness 0..1 (how deep it beats, 25 to 120 times a second)."""
    x = signal.sosfilt(signal.butter(2, 350, 'high', fs=sr, output='sos'), x); w = max(8, int(.002 * sr)); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); top = e.max(); i = int(e.argmax())
    k90 = int(np.argmax(e > .9 * top)); below = np.where(e[:k90 + 1] < .1 * top)[0]; attack = (k90 - (below[-1] if len(below) else 0)) / sr * 1e3
    f, p = signal.welch(x, sr, nperseg=min(1024, len(x))); edge = p[(f > 2000) & (f < 5000)].sum() / (p.sum() + 1e-20)
    s = e[max(0, i - int(.05 * sr)):i + int(.25 * sr)][::max(1, sr // 1000)]; rough = 0
    if len(s) > 80: q = s - signal.savgol_filter(s, 41, 2); rough = min(1, np.sqrt(np.mean(q ** 2)) * 1.41 / (s.mean() + 1e-9))
    return attack, edge, rough

def kind(slot):
    k = slot.split('#')[0].split(':')
    return {'kit': k[-1], 'hic': 'hic ' + k[-1], 'cluck': 'the four steps', 'lid': 'lid ' + (k[1] if len(k) > 1 else ''), 'bell': 'bell', 'song': ' '.join(k), 'world': ' '.join(k), 'two': 'measurement', 'end': ' '.join(k)}.get(k[0])
INSIDE = {'plank', 'knock', 'creak', 'tape', 'tele', 'tomp', 'gasp', 'cough', 'spray', 'clap', 'bintap', 'snooze', 'tick', 'dig'}   # part of a neighbour when he is playing
FEET = {'shoe', 'sock', 'pshoe', 'psock', 'cshoe', 'snowshoe', 'snowsock'}

if not A.only_sound:
  with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
    r = pg.evaluate('([m, s]) => window.hikEvening(m, s)', [A.minutes, A.seed]); H = sorted((h for h in r['heard']), key=lambda h: h[1]); T = A.minutes * 60
    songs = [(h[0], h[1], h[3]) for h in H if h[0].startswith(('song', 'world'))]; inside = lambda t: any(a - .3 <= t <= a + l + 1.5 for _, a, l in songs)
    at = collections.defaultdict(list); level = collections.defaultdict(list); slot_of = {}
    for slot, t, d, l in H:
        k = kind(slot)
        if k is None or (k in INSIDE and inside(t)): continue
        level[k].append(d); slot_of.setdefault(k, slot.split('#')[0])
        if not at[k] or t - at[k][-1] > (3 if k not in ('the four steps', 'land', 'alight', 'hic small') and k not in FEET else .3): at[k].append(t)
    R = r['runs']; print(f'1. {A.minutes} minutes, {len(R)} runs, median {st.median(R):.0f} s, from {min(R):.0f} to {max(R):.0f}. Music {100 * sum(l for *_, l in songs) / T:.0f} % of the time')
    rows = []
    for k, t in at.items():
        g = np.diff(t); s = slot_of[k]; a = e = q = 0
        if not k.startswith(('song', 'world')):
            v = [np.array(x) for x in pg.evaluate('(s) => [0, 1, 2].map(() => { const x = window.hikBake(s); return [...x.data, x.sr]; })', s)]; a, e, q = np.mean([sharp(x[:-1], int(x[-1])) for x in v], 0)
        loud = np.mean(level[k]) if level[k] else 0
        # wear: how loud it is (doubling every 10 dB), how often, and half as much again for a hard edge, a hiss or a rattle. Feet at their level are 1 each.
        wear = len(t) / A.minutes * 2 ** ((loud + 38) / 10) * (1 + .5 * (a < 3) + e + .5 * q); rows.append((wear, k, len(t), len(t) / A.minutes, st.median(g) if len(g) else 0, min(g) if len(g) else 0, sum(g < 20), loud, a, e, q))
    rows.sort(reverse=True); print(f"   {'':16}{'wear':>6}{'times':>7}{'a min':>7}{'gap':>6}{'least':>6}{'<20 s':>6}{'dB':>6}{'attack':>8}{'2-5k':>6}{'rough':>6}")
    for w, k, n, m, g, least, soon, l, a, e, q in rows[:44]:
        if not k.startswith(('song', 'world')): print(f'   {k:16}{w:6.1f}{n:7}{m:7.2f}{g:6.0f}{least:6.1f}{soon:6}{l:6.0f}{a:6.1f} ms{e:6.2f}{q:6.2f}')
    print(f'   wear in all: {sum(x[0] for x in rows if not x[1].startswith(("song", "world"))):.0f}')
    w = collections.Counter(k[6:] for k, *_ in ((x[1],) for x in rows for _ in range(x[2])) if k.startswith('world')); print('   neighbours:', dict(w.most_common())); print('   song:', {x[1][5:]: x[2] for x in rows if x[1].startswith('song')})
    g = {k: np.diff(t) / 60 for k, t in at.items() if k.startswith('world') and len(t) > 1}; print(f"   the same tune again after {min(min(x) for x in g.values()):.0f} minutes at the soonest, median {st.median([y for x in g.values() for y in x]):.0f}")
    big = [(k[4:], len(t)) for k, t in at.items() if k.startswith('hic ') and k[4:] not in ('small', 'mid', 'slip', 'cone', 'itself') and 'answer' not in k]; print(f"   not ready in time after the first minute: {len(r.get('late', []))}", dict(collections.Counter(x.split('#')[0] for x, _ in r.get('late', [])).most_common(12)))
    print(f'   big hiccups: {sum(n for _, n in big)} of {len(big)} kinds, the commonest', sorted(big, key=lambda x: -x[1])[:6])
    b.close()
if A.no_sound: raise SystemExit

print('2. As sound, 30 minutes of it')
K1 = ([1.53090959966428, -2.6509799, 1.16916686], [1, -1.66363794, 0.7125955]); K2 = ([1, -2, 1], [1, -1.98916967, 0.98919159]); S, tone, info, dark = [], [], [], []
def lufs(x): return -.691 + 10 * np.log10(np.mean(x ** 2) + 1e-12)
for n in range(6):
    sr, x = wavfile.read(os.path.join(O, f'hour-{n}.wav')); st2 = x / 32767; x = st2.mean(1); log = [(t, json.loads(e)) for t, e in json.load(open(os.path.join(O, f'hour-{n}.json')))]
    y = signal.lfilter(*K2, signal.lfilter(*K1, st2, axis=0), axis=0) * 2 ** .5; ph = signal.sosfilt(signal.butter(4, 450, 'high', fs=sr, output='sos'), x)
    s = [lufs(y[i:i + 3 * sr]) for i in range(0, len(y) - 3 * sr, sr)]; S.append(s)
    f, t, P = signal.spectrogram(ph, sr, nperseg=2048, noverlap=0); tot = P.sum(0) + 1e-14; e = P[(f > 2000) & (f < 5000)].sum(0); tone.append(e.sum() / tot.sum())
    c = np.cumsum(x ** 2)[::4410]; fast = np.sqrt(np.maximum(0, (c[4:] - c[:-4]) / 17640)); dark.append((100 * np.mean(fast < 10 ** (-45 / 20)), 100 * np.mean(fast < 10 ** (-38 / 20))))
    seg = lambda a, z: ph[int(a * sr):int(z * sr)]
    for a, e in log:
        if e.get('type') == 'step' and e.get('pitch', 0) > .4: info.append(db(rms(seg(a + .005, a + .06))) - db(rms(seg(a - .07, a - .01))))
    print(f"   piece {n}: {lufs(y):.1f} LUFS, 3 s windows from {np.percentile(s, 5):.0f} to {np.percentile(s, 95):.0f} (median {np.median(s):.0f}); 2-5 kHz holds {100 * tone[-1]:.0f} % of what a phone plays; below -45 dB {dark[-1][0]:.0f} % of the time, below -38 {dark[-1][1]:.0f} %")
m = [np.median(s) for s in S]; print(f'   from one piece to the next the middle moves by {max(m) - min(m):.0f} dB; the four steps rise {np.median(info):.0f} dB over what was there, the worst tenth {np.percentile(info, 10):.0f}, the worst {min(info):.0f}, {100 * np.mean(np.array(info) < 6):.0f} % by less than 6')
