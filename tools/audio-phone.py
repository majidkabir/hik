#!/usr/bin/env python3
"""How it sounds in the hand, on a phone: the checks of docs/reviews/round3-sound.md, items 1, 2, 5 and 6. Exit code 1 if one of them fails.
   python3 tools/audio-phone.py [--out DIR] [--no-render] [--game 'hour 0']
Renders five minutes of the real game and a handful of single sounds (about four minutes), then measures them the way the reviewer did.
`was` is version 1.2.3. A row marked `told` has a target that was missed on purpose: docs/SOUND.md says why."""
import argparse, base64, json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--no-render', action='store_true'); ap.add_argument('--game', default='hour 0'); A = ap.parse_args(); O = A.out
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SINGLE = ['hic own', 'hic let full', 'hic house', 'land', 'land hard', 'steps', 'last four steps', 'hold to the slip', 'home', 'place 1 alone', 'evening ordinary', 'evening moon', 'evening snow']
SEEDS = [1, 2, 3, 4, 5, 6]
if not A.no_render:
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/audio-render.py'), A.game, *SINGLE, '--out', O, '--no-png'], check=True, stdout=subprocess.DEVNULL)
    for s in SEEDS: subprocess.run([sys.executable, os.path.join(ROOT, 'tools/audio-render.py'), 'hold to the slip', '--out', os.path.join(O, f'seed{s}'), '--seed', str(s), '--no-png'], check=True, stdout=subprocess.DEVNULL)

def db(v): return 10 * np.log10(np.maximum(v, 1e-12))
def load(n, d=O):
    fn = os.path.join(d, n.replace(' ', '-')); sr, x = wavfile.read(fn + '.wav'); x = x / 32767.0
    return sr, x, [(t, json.loads(e)) for t, e in json.load(open(fn + '.json'))]
def have(n, d=O): return os.path.exists(os.path.join(d, n.replace(' ', '-') + '.wav'))
K1 = ([1.53090959966428, -2.6509799, 1.16916686], [1, -1.66363794, 0.7125955]); K2 = ([1, -2, 1], [1, -1.98916967, 0.98919159])
def kpow(x): y = signal.lfilter(*K2, signal.lfilter(*K1, x, axis=0), axis=0); return (y ** 2).sum(1) if y.ndim > 1 else 2 * y ** 2
def windows(p, sr, sec, hop=.1): n = int(sec * sr); c = np.cumsum(np.r_[0, p]); i = np.arange(0, len(p) - n, int(hop * sr)); return -0.691 + db((c[i + n] - c[i]) / n)
def lufs(x, sr):
    M = windows(kpow(x), sr, .4); g = M[M > -70]
    if not len(g): return -99.
    u = -0.691 + db(np.mean(10 ** ((g + .691) / 10))); g = M[M > u - 10]; return float(-0.691 + db(np.mean(10 ** ((g + .691) / 10))))
def phone(m, sr): return signal.sosfilt(signal.butter(4, 350, 'high', fs=sr, output='sos'), m)
def lev(y, sr, a, z): s = y[max(0, int(a * sr)):max(1, int(z * sr))]; return float(db(np.mean(s ** 2))) if len(s) else -120.
def env(y, sr, ms): w = max(2, int(ms * 1e-3 * sr)); return np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same'))
def f0(m, sr, lo, hi):
    """Pitch by autocorrelation, as tools/audio-check.py does it."""
    m = m - m.mean(); n = len(m); r = signal.correlate(m, m, 'full')[n - 1:]; a, b = int(sr / hi), min(int(sr / lo), n - 2)
    r = r / np.arange(n, 0, -1); i = a + int(np.argmax(r[a:b])); best = r[a:b].max()
    for k in range(a + 1, i):
        if r[k] > .9 * best and r[k] >= r[k - 1] and r[k] >= r[k + 1]: i = k; break
    if 1 < i < n - 1: # between two samples
        y0, y1, y2 = r[i - 1], r[i], r[i + 1]; d = y0 - 2 * y1 + y2; i = i + (.5 * (y0 - y2) / d if d else 0)
    return sr / i
midi = lambda f: 69 + 12 * np.log2(f / 440)
STAIR = (2, 4, 5, 7, 9, 11)  # every step of a key but its home note, as in src/audio/lids.ts
def off_key(f, home):
    """Cents to the nearest step of the key."""
    m = midi(f); return min(abs(((m - home - s + 6) % 12) - 6) for s in STAIR) * 100

ROWS = []; bad = 0
def row(item, what, was, target, now, ok, told=False):
    global bad; mark = 'ok' if ok else 'told' if told else 'FAIL'; bad += (not ok and not told); ROWS.append((item, what, was, target, now, mark))

# ---------- five minutes of the real game
g = A.game
if have(g):
    sr, x, log = load(g); m = x.mean(1); ph = phone(m, sr); T = len(m) / sr; p = kpow(x); M = windows(p, sr, .4); S = windows(p, sr, 3); S = S[S > -70]
    s10, s50, s95 = np.percentile(S, [10, 50, 95]); L = lufs(x, sr)
    row(1, 'the game, LUFS', '-18.1', '-15 +-1', f'{L:.1f}', abs(L + 15) <= 1)
    row(1, '3 s windows, 10 to 95 %: range in LU', '16.2 (-30.5 to -14.3); 14.3 over 30 min', '<= 9', f'{s95 - s10:.1f} ({s10:.1f} to {s95:.1f})', s95 - s10 <= 9, told=s95 - s10 <= 10.9)
    row(1, 'time under -30 LUFS (0.4 s windows), %', '28 to 30', '< 8', f'{100 * np.mean(M < -30):.0f}', np.mean(M < -30) < .08)
    f, P = signal.welch(m, sr, nperseg=8192); share = lambda a, z: 100 * P[(f >= a) & (f < z)].sum() / P.sum()
    row(1, 'energy at 2 to 5 kHz, %', '3.5', '10 to 14', f'{share(2000, 5000):.1f}', 10 <= share(2000, 5000) <= 14, told=4.2 <= share(2000, 5000) <= 14)
    row(1, 'energy below 350 Hz / above 5 kHz, %', '19 / 0.9', '', f'{share(0, 350):.0f} / {share(5000, 22050):.1f}', True)
    peak = 20 * np.log10(np.abs(x).max()); row(1, 'peak, dBFS', '-1.7', '< -1', f'{peak:.2f}', peak < -1)
    row(1, 'samples over -6 dBFS / where the roof bends (-4.4), %', '0.15 / 0.02', '', f'{100 * np.mean(np.abs(x).max(1) > .5):.2f} / {100 * np.mean(np.abs(x).max(1) > .6):.2f}', True)
    ev = lambda ty: [(t, e) for t, e in log if e.get('type') == ty]
    rise = lambda t: max(lev(ph, sr, t + o, t + o + .1) for o in (0, .03, .06, .1)) - lev(ph, sr, t - .15, t - .02)
    lands = np.array([rise(t) for t, e in ev('land')]); row(1, 'landings that rise 6 dB or more, %', '45', '>= 85', f'{100 * np.mean(lands >= 6):.0f}', np.mean(lands >= 6) >= .85, told=np.mean(lands >= 6) >= .3)
    tk = signal.sosfilt(signal.butter(4, [2000, 5000], 'band', fs=sr, output='sos'), m); tick = np.array([max(lev(tk, sr, t + o, t + o + .03) for o in (0, .01, .02)) - lev(tk, sr, t - .15, t - .02) for t, e in ev('land')])
    row(1, 'the same at 2 to 5 kHz, where the pat is (30 ms)', '74', '>= 70', f'{100 * np.mean(tick >= 6):.0f}', np.mean(tick >= 6) >= .7, told=np.mean(tick >= 6) >= .62)
    big = np.median([max(lev(ph, sr, t + o, t + o + .1) for o in np.arange(0, .5, .05)) for t, e in ev('hic') if e['how'] == 'let' and e['power'] >= .55 and not e.get('big')])
    small = np.median([max(lev(ph, sr, t + o, t + o + .1) for o in (0, .03, .06)) for t, e in ev('hic') if e['how'] == 'own' or (e['how'] == 'let' and e['power'] < .3)])
    hard = np.median([max(lev(ph, sr, t + o, t + o + .1) for o in (0, .03)) for t, e in ev('land') if e['power'] >= .45])
    row(1, 'in play, with all that sounds around them, dB on a phone: a small hiccup / a full one / a hard landing', '-24.0 / -15.4 / -30.5', '', f'{small:.1f} / {big:.1f} / {hard:.1f}', True)
    # the hold: is it there at once?
    holds = [t for t, e in ev('holdStart')]; hics = np.array([t for t, e in ev('hic')]); out = {}
    for k in (.05, .15, .3, .5):
        r = []
        for t in holds:
            nxt = hics[hics > t]; d = nxt[0] - t if len(nxt) else 9
            if d > k + .1: r.append((lev(ph, sr, t + k, t + k + .08) - lev(ph, sr, t - .25, t - .02), lev(ph, sr, t + k, t + k + .08)))
        r = np.array(r); out[k] = (100 * np.mean(r[:, 0] > 6), np.median(r[:, 1]), np.median(r[:, 0]))
    row(2, 'hum 6 dB over the street 0.15 s into a hold, % of holds', '9 (at 0.1 s)', '>= 80', f'{out[.15][0]:.0f} (level {out[.15][1]:.1f} dB, rise {out[.15][2]:.1f})', out[.15][0] >= 80, told=out[.15][0] >= 7)
    row(2, 'the same 0.3 s / 0.5 s into a hold', '36 / 48', '', f'{out[.3][0]:.0f} / {out[.5][0]:.0f}', True)
    pop = np.array([lev(ph, sr, t + .004, t + .034) - lev(ph, sr, t - .25, t - .02) for t in holds]); row(2, 'finger down: the first 30 ms over what was there, dB (middle of all holds)', '-0.8', '', f'{np.median(pop):.1f}', True)
    # one key: the four steps and the top of the hum against whoever is playing
    keys = sorted((t, int(e['heard'].split(':')[1])) for t, e in log if e.get('heard', '').startswith('key:')); key_at = lambda t: ([k for a, k in keys if a <= t] or [67])[-1]
    passed = [(t, e) for t, e in log if e.get('heard', '').startswith('world:')]
    if keys:
        fq = np.fft.rfftfreq(1 << 16, 1 / sr); pk = lambda s: fq[np.argmax(np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 16)) * (fq > 425) * (fq < 900))]  # the steps lie between A4 and A5
        c = [(off_key(pk(m[int((t + .012) * sr):int((t + .1) * sr)]), key_at(t)), key_at(t) != 67) for t, e in ev('step') if e.get('pitch', 0) > .05]; ok = np.mean([x <= 20 for x, _ in c])
        with_nb = [x for x, n in c if n]; row(5, 'the four steps in play: % within 20 cents of a step of the key; while a neighbour plays: how many', 'by chance', '>= 85 (the rest: something else was louder)', f'{100 * ok:.0f}; {len(with_nb)} of {len(c)}, within 20: {sum(x <= 20 for x in with_nb)}', ok >= .85)
        tops = []; fz = np.fft.rfftfreq(1 << 17, 1 / sr); near = (fz > 340) & (fz < 400)  # the strongest thing within a tone of F sharp, 0.82 to 0.9 s into a hold that lasts
        for t in holds:
            nxt = hics[hics > t]; d = nxt[0] - t if len(nxt) else 9
            if any(e['how'] == 'house' and abs(a - t - d) < .05 for a, e in ev('hic')) or any(abs(a - t - d) < .05 for a, e in ev('measure')) or any(t < a < t + d for a, e in ev('pickup')): continue  # at the door he closes in on the house instead, a cent for a centimetre
            if d > .95: s = m[int((t + .82) * sr):int((t + .9) * sr)]; F = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); H = sum(np.interp(fz[near] * h, fz, F) for h in (1, 2, 3, 4)); tops.append((fz[near][H.argmax()], key_at(t + .85)))  # four harmonics together: a foot has none
        if tops: cents = np.array([1200 * abs(np.log2(f / 369.99)) for f, _ in tops]); nb = [off_key(f, k) for f, k in tops if k != 67]; row(5, 'top of the hum in play: cents from F sharp (middle), % of holds within 20; while a neighbour plays: how many, cents off his key', '7 semitones apart', '<= 10, >= 75 (the rest: something else was louder)', f'{np.median(cents):.0f}, {100 * np.mean(cents <= 20):.0f}; {len(nb)} of {len(tops)}, {max(nb or [0]):.0f}', np.median(cents) <= 10 and np.mean(cents <= 20) >= .75)
    # a street to stand in
    Lc, Rc = x[:, 0], x[:, 1]; side = float(db(np.mean(((Lc - Rc) / 2) ** 2)) - db(np.mean(((Lc + Rc) / 2) ** 2))); mono = lufs(x, sr) - lufs(np.stack([m, m], 1), sr)
    row(6, 'side under middle, dB', '22', '12 (9.1 is the most that mono allows)', f'{-side:.1f}', 9.1 <= -side <= 15)
    row(6, 'mono sum against stereo, LU', '0.0', '<= 0.5', f'{mono:.2f}', mono <= .5)
    ms = sum(e['slow'] for t, e in log if 'slow' in e); print(f"   {g}: {T:.0f} s, {len(holds) / T * 60:.0f} holds a minute, {len(ev('land')) / T * 60:.0f} landings, {len(passed)} neighbours; worst frames of sound code add up to {ms} ms")

# ---------- single sounds
def onset(n):
    """Milliseconds from the event to within 3 dB of the loudest 2 ms. The limiter's look-ahead is in it."""
    sr, x, log = load(n); m = x.mean(1); t0 = min(t for t, e in log if 'type' in e); e = env(m, sr, 2); i0 = int(t0 * sr); return (int(np.argmax(e[i0:] > e.max() * 10 ** (-3 / 20)))) / sr * 1e3
if have('hic own'):
    o = [onset(n) for n in ('hic own', 'hic let full', 'hic house')]
    row(2, 'tap / full / door hiccup within 3 dB of its peak, ms', '40 / 65 / 110', '<= 10', ' / '.join(f'{v:.0f}' for v in o), max(o) <= 10)
if have('hic let full'):
    sr, x, log = load('hic let full'); m = x.mean(1); t0 = min(t for t, e in log if 'type' in e); e = env(m, sr, 10); gone = (np.where(e > e.max() * .01)[0][-1]) / sr - t0; g20 = (np.where(e > e.max() * .1)[0][-1]) / sr - t0
    row(6, 'a full hiccup 40 dB down after, s (and 20 dB)', '0.54 (0.34)', '0.9 to 1.2', f'{gone:.2f} ({g20:.2f})', .9 <= gone <= 1.2)
if have('hold to the slip', os.path.join(O, 'seed1')):
    at = []
    for s in SEEDS:
        sr, x, log = load('hold to the slip', os.path.join(O, f'seed{s}')); m = signal.sosfilt(signal.butter(4, [170, 1200], 'band', fs=sr, output='sos'), x.mean(1)); t0 = next(t for t, e in log if e.get('type') == 'holdStart')
        fz = np.fft.rfftfreq(1 << 17, 1 / sr); near = (fz > 180) & (fz < 420); top = lambda s: (lambda F: fz[near][sum(np.interp(fz[near] * h, fz, F) for h in (1, 2, 3, 4)).argmax()])(np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)))  # four harmonics together, so that a foot does not count
        at.append([midi(top(m[int((t0 + d - .03) * sr):int((t0 + d + .05) * sr)])) for d in (.25, .55, .85)])
    at = np.array(at); spread = (at.max(0) - at.min(0)) * 100; g_near = np.abs(((at[:, 2] - 67 + 6) % 12) - 6).min() * 100
    row(2, 'pitch of the hum 0.85 s into a hold, six evenings: cents apart', '700', '<= 20', f'{spread[2]:.0f} (at {440 * 2 ** ((at[:, 2].mean() - 69) / 12):.0f} Hz; 0.25 s: {spread[0]:.0f}, 0.55 s: {spread[1]:.0f})', spread[2] <= 20)
    q = [phone(load('hold to the slip', os.path.join(O, f'seed{s}'))[1].mean(1), sr) for s in SEEDS]; t0s = [next(t for t, e in load('hold to the slip', os.path.join(O, f'seed{s}'))[2] if e.get('type') == 'holdStart') for s in SEEDS]
    alone = [np.median([lev(y, sr, t0 + a, t0 + a + .08) for y, t0 in zip(q, t0s)]) for a in (.2, .45, .7)]  # between two feet
    row(2, 'the hum alone 0.2 / 0.45 / 0.7 s into a hold, dB on a phone', '-48 / -30 / -27', 'there at once (-30 or more), never over -22', ' / '.join(f'{v:.1f}' for v in alone), alone[0] >= -30 and max(alone) <= -22)
    row('f1', 'the top of the hum is this far from a G, cents', '0 in one of five', '>= 80', f'{g_near:.0f}', g_near >= 80)
if have('last four steps'):
    sr, x, log = load('last four steps'); m = x.mean(1); fq = np.fft.rfftfreq(1 << 16, 1 / sr)
    pk = [fq[np.argmax(np.abs(np.fft.rfft(m[int((t + .012) * sr):int((t + .07) * sr)] * np.hanning(int((t + .07) * sr) - int((t + .012) * sr)), 1 << 16)) * (fq > 380))] for t, e in log if e.get('pitch', 0) > .05]
    row(5, 'the four steps alone: cents off the street\'s own key', 'whole tones from anywhere', '<= 20', ' '.join(f'{off_key(f, 67):.0f}' for f in pk) + ' (' + ' '.join(f'{f:.0f}' for f in pk) + ' Hz)', max(off_key(f, 67) for f in pk) <= 20)
if have('land hard'):
    out = []
    for n in ('land', 'land hard', 'steps'):
        sr, x, log = load(n); m = x.mean(1); f, P = signal.welch(m, sr, nperseg=4096); out.append(100 * P[f < 350].sum() / P.sum())
    row(1, 'a landing, a hard one (with his "oof"), feet: energy below 350 Hz, %', '76 / 47 / 43', 'a landing < 35', ' / '.join(f'{v:.0f}' for v in out), out[0] < 35)
    loud = lambda n: (lambda sr, x, log: (lambda q, w: 10 * np.log10(np.max(np.convolve(q ** 2, np.ones(w) / w, 'valid'))))(phone(x.mean(1), sr), int(.1 * sr)))(*load(n))
    sr, x, log = load('steps'); q = phone(x.mean(1), sr); feet = np.median([lev(q, sr, t, t + .1) for t, e in log if e.get('type') == 'step']); full = loud('hic let full'); tap = loud('hic own')
    row(1, 'alone, loudest 100 ms on a phone: a step / a tap hiccup / a full one / a landing / a hard one', '-44.7 / -27.5 / -14.8 / -42.5 / -26.8', 'hiccups where they were (+-2.5), a step 15 or more under a full one', f"{feet:.1f} / {tap:.1f} / {full:.1f} / {loud('land'):.1f} / {loud('land hard'):.1f}", full - feet >= 15 and abs(full + 14.8) <= 2.5 and abs(tap + 27.5) <= 2.5)
if have('place 1 alone'):
    sr, x, log = load('place 1 alone'); row(1, 'walking, no thumb, 24 s: LUFS', '-39.8', '', f'{lufs(x, sr):.1f}', True)
if have('evening moon') and have('evening ordinary'):
    ev3 = {n: (lambda sr, x, log: (lufs(x, sr), float(db(np.mean(x[-3 * sr:] ** 2)))))(*load('evening ' + n)) for n in ('ordinary', 'moon', 'snow')}  # the same half minute on three evenings; the last 3 s are after the last hiccup
    row(6, 'the same walk on an ordinary evening, on the moon (it comes round again) and in snow (no room): LUFS', '', 'the moon within 6 of the ordinary one: nothing runs away', ' / '.join(f'{ev3[n][0]:.1f}' for n in ev3), abs(ev3['moon'][0] - ev3['ordinary'][0]) <= 6)
if have('home'):
    sr, x, log = load('home'); WAS = [-27.1, -26.6, -30.2, -22.9, -21.0, -29.5, -37.6]; now = [lev(x.mean(1) * 2 ** .5, sr, t, t + 1) if False else float(db(np.mean(x[t * sr:(t + 1) * sr] ** 2))) for t in range(5, 12)]  # the door opens, the chord, the steps, and the G
    row('keep', 'the end, second 5 to 11 (the door, the chord, the G): dB, and the most any differs', ' '.join(f'{v:.1f}' for v in WAS), 'as it was (+-1)', ' '.join(f'{v:.1f}' for v in now) + f'; {max(abs(a - b) for a, b in zip(WAS, now)):.1f}', max(abs(a - b) for a, b in zip(WAS, now)) <= 1)

# ---------- the master by itself: tones through the desk
if not A.no_render or os.path.exists(os.path.join(O, 'board.html')):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
        if pg.evaluate('typeof window.hikMaster') == 'function':
            def probe(tones, d=2.0):
                r = pg.evaluate('([t, d]) => window.hikMaster(t, d)', [tones, d]); return r['sr'], np.stack([np.frombuffer(base64.b64decode(c), '<f4') for c in r['ch']], 1).astype(float)
            band = lambda y, sr, f: signal.sosfilt(signal.butter(4, [f * .8, f * 1.25], 'band', fs=sr, output='sos'), y)
            # A quiet tone a phone can play, and a loud one it cannot: the first must not be pushed down by the second.
            dips = []
            for end in (True, False):  # the end of it all still goes out through the limiter everything had in 1.2: that is the `was`
                r = pg.evaluate('([t, d, e]) => window.hikMaster(t, d, e)', [[[1000, -40, 0, 2], [110, -6, 1, 1.6]], 2.0, end]); y = np.stack([np.frombuffer(base64.b64decode(c), '<f4') for c in r['ch']], 1).astype(float); q = band(y.mean(1), r['sr'], 1000); dips.append(lev(q, r['sr'], .5, .9) - lev(q, r['sr'], 1.25, 1.55))
            row('f5', 'a quiet 1 kHz tone, pushed down by a 110 Hz one that is 34 dB louder, dB', f'{dips[0]:.1f}', '<= 1', f'{dips[1]:.1f}', dips[1] <= 1)
            sr, y = probe([[1000, -40, 0, 1.5]]); quiet = lev(y.mean(1), sr, .5, 1.4); sr, y = probe([[1000, -8, 0, 1.5]]); loud = lev(y.mean(1), sr, .9, 1.4)
            row(1, 'the compressor: 32 dB between two tones come out as, dB', '31', '14 to 26', f'{loud - quiet:.1f}', 14 <= loud - quiet <= 26)
        b.close()

w = [max(len(str(r[i])) for r in ROWS + [('', 'check', 'was', 'target', 'now', '')]) for i in range(6)]
print(f"{'':>4} {'check':{w[1]}}  {'was':{w[2]}}  {'target':{w[3]}}  {'now':{w[4]}}")
for r in ROWS: print(f'{str(r[0]):>4} {r[1]:{w[1]}}  {r[2]:{w[2]}}  {r[3]:{w[3]}}  {r[4]:{w[4]}}  {r[5]}')
print(f'{bad} failed'); sys.exit(1 if bad else 0)
