#!/usr/bin/env python3
"""Checks what can be checked without ears. Run tools/audio-render.py first (it bundles the page).
   python3 tools/audio-check.py [--out DIR]"""
import argparse, base64, json, os
import numpy as np
from scipy import signal
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--seed', type=int, default=7, help='another evening, for the gags'); A = ap.parse_args(); O = A.out
SR = 44100
def db(x): return 20 * np.log10(max(float(x), 1e-9))
def load(n):
    sr, x = wavfile.read(os.path.join(O, n.replace(' ', '-') + '.wav')); return x.mean(1) / 32767, json.load(open(os.path.join(O, n.replace(' ', '-') + '.json')))
PH = signal.butter(4, 450, 'high', fs=SR, output='sos')                       # a small phone speaker, roughly
def phone(m): return signal.sosfilt(PH, m)
def rms(m, a, b): s = m[int(a * SR):int(b * SR)]; return db(np.sqrt(np.mean(s ** 2)))
def f0(m, lo=80, hi=1500):
    """Pitch by autocorrelation, best window of 25 ms."""
    m = m - m.mean(); n = len(m); r = signal.correlate(m, m, 'full')[n - 1:]; a, b = int(SR / hi), min(int(SR / lo), n - 2)
    r = r / np.arange(n, 0, -1); i = a + int(np.argmax(r[a:b])); best = r[a:b].max()
    for k in range(a + 1, i):
        if r[k] > .9 * best and r[k] >= r[k - 1] and r[k] >= r[k + 1]: i = k; break
    return SR / i, r[i] / r[0]

print('1. Is the last note (G) really never played? Notes in 400 s of band, singing, forty doors and forty lullabies')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
    for pl in range(1, 6):
        for tr in ([], ['oneEye'], ['dejaVu'], ['words'], ['lean']):
            n = pg.evaluate('([p, t]) => window.hikNotes(p, t)', [pl, tr]); g = sum(1 for x in n if x % 12 == 7)
            if g or not tr: print(f'   place {pl} {tr or ""}: {len(n)} notes, {g} G')
    print('2. A hundred of each hiccup: length, lowest and highest pitch in the voiced part, brightness, ms to make')
    for how, pw in [('own', 0), ('let', .2), ('let', .6), ('let', 1), ('slip', .35), ('after', 0), ('house', 1), ('cone', .5)]:
        r = pg.evaluate('''([h, p]) => { const o = []; let ms = 0; for (let i = 0; i < 100; i++) { const a = performance.now(), x = window.hikHic(44100, h, p); ms += performance.now() - a; if (i < 40) o.push(btoa(String.fromCharCode(...new Uint8Array(new Int16Array(x.map((v) => v * 12000)).buffer).slice(0, 60000)))); } return [o, ms / 100]; }''', [how, pw])
        L, lo, hi, ce = [], [], [], []
        for s in r[0]:
            m = np.frombuffer(base64.b64decode(s), '<i2') / 12000.; e = np.sqrt(np.convolve(m ** 2, np.ones(220) / 220, 'same')); on = np.where(e > .1 * e.max())[0]; L.append((on[-1] - on[0]) / SR)
            t = []
            for i in range(on[0], min(len(m) - 700, on[0] + int(.33 * SR)), 300):
                w = m[i:i + (1100 if how == 'house' else 600)]
                if np.sqrt(np.mean(w ** 2)) > .3 * e.max():
                    f, q = f0(w, 70 if how == 'house' else 170); q > .55 and t.append(f)
            if t: lo.append(min(t)); hi.append(max(t))
            f, P = signal.welch(m, SR, nperseg=1024); ce.append((f * P).sum() / P.sum())
        print(f'   {how:6}{pw:4}: {np.mean(L)*1e3:4.0f} ms (sd {np.std(L)*1e3:3.0f}), {np.median(lo):4.0f} -> {np.median(hi):4.0f} Hz (sd {np.std(hi):3.0f}), centre {np.mean(ce):4.0f} Hz (sd {np.std(ce):3.0f}), {r[1]:.1f} ms')
    GAGS = pg.evaluate('window.hikGags'); b.close()

print('3. The last four footsteps, on a phone speaker: pitch found, and how far above the music of the last half second')
m, log = load('last four steps'); steps = [t for t, e in log if '"pitch"' in e]
print('   alone:', [round(f0(m[int((t + .012) * SR):int((t + .06) * SR)], 450, 900)[0]) for t in steps], 'Hz, wanted [523, 587, 659, 740]')
for pl in range(1, 6):
    m, log = load(f'place {pl}'); q = phone(m); S = [(t, json.loads(e)['pitch']) for t, e in log if '"pitch"' in e]; d = [rms(q, t, t + .05) - rms(q, t - .06, t - .005) for t, k in S if k > .4]
    H = [t for t, e in log if '"hic"' in e]; W = [t for t, e in log if '"land"' in e]
    hic = np.mean([rms(q, t + .02, t + .14) for t in H]); mus = np.mean([rms(q, t + .1, t + .8) for t in W if t + 1 < 30])
    print(f'   place {pl}: steps rise {np.median(d):4.1f} dB above what was there; hiccup {hic:5.1f}, band {mus:5.1f} dB, so {hic - mus:4.1f} dB apart')

print('4. The hum')
m, log = load('hold to the slip'); t0 = next(t for t, e in log if 'holdStart' in e); q = phone(m)
trk = [round(f0(m[int((t0 + x) * SR):int((t0 + x + .05) * SR)], 190, 480)[0]) for x in np.arange(.05, 1.35, .1)]
print('   pitch every 0.1 s from the touch:', trk, 'Hz (F sharp 370, the note that never comes 392)'); print(f'   on a phone: at 0.1 s {rms(q, t0+.08, t0+.18):.1f}, at 0.8 s {rms(q, t0+.75, t0+.85):.1f}, just before it slips {rms(q, t0+1.2, t0+1.3):.1f} dB')

print('5. The door: how fast the house and Hik beat against each other after the measurement')
for cm in (3, 11, 64):
    m, _ = load(f'measure {cm} cm'); s = m[int(.45 * SR):int(1.45 * SR)]; s = signal.sosfilt(signal.butter(3, [320, 420], 'band', fs=SR, output='sos'), s); env = np.abs(signal.hilbert(s)); env = env - env.mean()
    F = np.abs(np.fft.rfft(env * np.hanning(len(env)), 1 << 18)); fr = np.fft.rfftfreq(1 << 18, 1 / SR); k = (fr > .5) & (fr < 40)
    print(f'   {cm} cm: {fr[k][F[k].argmax()]:.1f} Hz, theory {370 * (1 - 2 ** (-cm / 1200)):.1f}')

print('5b. Before he lets go: the strongest pulse in the band around F sharp, with time standing still')
for cm in (64, 30, 11):
    m, _ = load(f'door at {cm} cm'); s = signal.sosfilt(signal.butter(3, [330, 410], 'band', fs=SR, output='sos'), m[int(.6 * SR):int(2.5 * SR)]); env = np.abs(signal.hilbert(s)); env = signal.sosfilt(signal.butter(3, 25, 'low', fs=SR, output='sos'), env)[4000:]
    depth = (np.percentile(env, 97) - np.percentile(env, 3)) / (np.percentile(env, 97) + np.percentile(env, 3)); env = env - env.mean(); F = np.abs(np.fft.rfft(env * np.hanning(len(env)), 1 << 18)); fr = np.fft.rfftfreq(1 << 18, 1 / SR); k = (fr > .8) & (fr < 25)
    print(f'   {cm} cm: {fr[k][F[k].argmax()]:.1f} Hz, theory {370 * (1 - 2 ** (-cm / 1200)):.1f}, depth {depth:.2f}')
print('5c. Gags, in the real game with band, hiccup and measurement: each cue against everything else, on a phone, in dB.')
print('    The joke is marked * and must be 3 or more. The last word must be 0 or more. Second number: landing in the loudest place')
weak = 0; WORDS = 'hHmm hWorry hQ hYes hSigh hOh hDizzy hEvening'.split()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
    def heard(name, without=-1):
        r = pg.evaluate('([n, w, s]) => window.hikRender(n, s, w)', [name, without, A.seed]); x = sum(np.frombuffer(base64.b64decode(c), '<f4').astype(float) for c in r['ch']) / 2
        assert any('"measure"' in e for _, e in r['log']), 'no measurement in ' + name
        return phone(x), next(t for t, e in r['log'] if '"house"' in e and '"hic"' in e)
    for g, d in GAGS.items():
        out = []
        full = {pl: heard(f'visit {g} {pl}') for pl in (1, 3)}
        for i, c in enumerate(d['cues']):
            v = []
            for pl in (1, 3):
                x, h = full[pl]; y, _ = heard(f'visit {g} {pl}', i); t = h + c[0]
                k = max(np.arange(0, .5, .02), key=lambda k: rms(x - y, t + k, t + k + .1)) # where the cue itself is loudest
                v.append(rms(x - y, t + k, t + k + .1) - max(rms(y, t + k, t + k + .1), -60))
            joke, end = i == d['joke'], i == max((n for n, w in enumerate(d['cues']) if w[1] in WORDS), default=-1); bad = (joke and min(v) < 3) or (end and min(v) < 0); weak += bad
            out.append(f"{c[0]}{'*' if joke else ''} {c[1]} {v[0]:+.0f}/{v[1]:+.0f}{' WEAK' if bad else ''}")
        print(f'   {g}: ' + ', '.join(out))
    b.close()
print(f'   {weak} too weak')
print('6. Bicycle bells'); m, log = load('bikes'); T = [t for t, e in log if 'bikeFall' in e]
print('   strongest partial after each:', [int(f[P.argmax()]) for t in T for f, P in [signal.welch(m[int((t + .03) * SR):int((t + .078) * SR)], SR, nperseg=2048, nfft=16384)]], 'Hz, bells 587 740 880 1047 1319 1976')
print('7. Cured: level in the middle of it'); m, log = load('cured'); print(f'   band before {rms(m, 1, 2.4):.1f}, during {rms(m, 4.6, 6.8):.1f} dB (footsteps only)')

print('8. Who speaks, in the real game with the test player')
for n in ('game from 0', 'game from 60', 'game from 170', 'game from 280', 'game from 390', 'game from 560'):
    m, log = load(n); V = [(t, json.loads(e)['voice']) for t, e in log if 'voice' in e]; his = [t for t, v in V if v in ('mumble', 'ohq', 'proud', 'cones')]; C = [t for t, e in log if '"pitch"' in e and json.loads(e)['pitch'] > .05]
    c = {v: sum(1 for _, x in V if x == v) for _, v in V}; print(f'   {n}, {len(m)/SR:.0f} s: {c}; small talk that began on top of a climbing step: {sum(1 for t in his if any(0 <= t - s < .2 for s in C))}')
print('9. How much of each voice a phone can play (share of energy above 300 Hz)')
rep = json.load(open(os.path.join(O, 'report.json'))) if os.path.exists(os.path.join(O, 'report.json')) else {}
print('   ' + ', '.join(f"{k[6:]} {v['over300']}" for k, v in rep.items() if k.startswith('voice')))
print('10. Sounds that were not ready and had to be made in the frame that needed them (there is no worker here, so the first seconds do not count)')
for n in ('game from 0', 'game from 60', 'game from 170', 'game from 280', 'game from 390', 'game from 560'):
    m, log = load(n); L = [(round(t, 1), json.loads(e)['late']) for t, e in log if '"late"' in e and t > 12]; print(f'   {n}: {len(L)} {L[:8]}')
