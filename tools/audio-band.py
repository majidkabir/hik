#!/usr/bin/env python3
"""The band and the score: the checks of docs/reviews/round3-sound.md, items 3 and 4. Exit code 1 if one of them fails.
   python3 tools/audio-band.py [--out DIR] [--no-render] [--fast]
Renders single sounds, neighbours with nobody to five who have joined in, three falls, four walks past a record, and (unless --fast) the same five minutes
of the real game with the music on and off: about eight minutes. What is left when the second is taken from the first is the band.
`was` is 1.3 after phase A (the thumb, before the band). A row marked `told` has a target that was missed on purpose: docs/SOUND.md says why."""
import argparse, json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--no-render', action='store_true'); ap.add_argument('--fast', action='store_true', help='without the two renders of five minutes'); A = ap.parse_args(); O = A.out
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHO = ['trumpet 1', 'piano 2']; DOORS = [f'neighbour {w}' + (f' with {k}' if k else '') for w in WHO for k in range(6)]
FALLS = ['neighbour trumpet 1 with 3 falls', 'neighbour accordion 1 with 5 falls', 'neighbour choir 1 with 4 falls']
RECORDS = [f'game record {k}' for k in (1, 2, 3, 4)]
SINGLE = ['record', 'line last', 'line sitting', 'metres 100', 'metres 200', 'metres 500', 'metres 1000', 'tally', 'hic let full', 'hic own']
GAME, BARE = 'hour 0', 'hour 0 without music'
if not A.no_render:
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/audio-render.py'), *SINGLE, *DOORS, *FALLS, *RECORDS, *([] if A.fast else [GAME, BARE]), '--out', O, '--no-png'], check=True, stdout=subprocess.DEVNULL)

def db(v): return 10 * np.log10(np.maximum(v, 1e-12))
def load(n):
    fn = os.path.join(O, n.replace(' ', '-')); sr, x = wavfile.read(fn + '.wav'); x = x / 32767.0
    return sr, x, [(t, json.loads(e)) for t, e in json.load(open(fn + '.json'))]
def have(n): return os.path.exists(os.path.join(O, n.replace(' ', '-') + '.wav'))
K1 = ([1.53090959966428, -2.6509799, 1.16916686], [1, -1.66363794, 0.7125955]); K2 = ([1, -2, 1], [1, -1.98916967, 0.98919159])
def kpow(x): y = signal.lfilter(*K2, signal.lfilter(*K1, x, axis=0), axis=0); return (y ** 2).sum(1)
def windows(p, sr, sec, hop=.1): n = int(sec * sr); c = np.cumsum(np.r_[0, p]); i = np.arange(0, max(1, len(p) - n), int(hop * sr)); return -0.691 + db((c[np.minimum(i + n, len(p))] - c[i]) / n)
def lufs(x, sr):
    M = windows(kpow(x), sr, .4); g = M[M > -70]
    if not len(g): return -99.
    u = -0.691 + db(np.mean(10 ** ((g + .691) / 10))); g = M[M > u - 10]; return float(-0.691 + db(np.mean(10 ** ((g + .691) / 10))))
def moment(p, sr, a, z):
    """The loudest 0.4 s between a and z, in LUFS: how loud a moment is."""
    n = int(.4 * sr); c = np.cumsum(np.r_[0, p]); i = np.arange(int(a * sr), min(int(z * sr), len(p) - n), int(.02 * sr)); return float(-0.691 + db((c[i + n] - c[i]) / n).max()) if len(i) else -99.
def phone(m, sr): return signal.sosfilt(signal.butter(4, 350, 'high', fs=sr, output='sos'), m)
def lev(y, sr, a, z): s = y[max(0, int(a * sr)):max(1, int(z * sr))]; return float(db(np.mean(s ** 2))) if len(s) else -120.
ev = lambda log, ty: [(t, e) for t, e in log if e.get('type') == ty]
heard = lambda log, what: [(t, e) for t, e in log if e.get('heard', '').startswith(what)]

ROWS = []; bad = 0
def row(item, what, was, target, now, ok, told=False):
    global bad; mark = 'ok' if ok else 'told' if told else 'FAIL'; bad += (not ok and not told); ROWS.append((item, what, was, target, now, mark))

# ---------- 3: the band
if all(have(n) for n in DOORS):
    for w in WHO:
        L = [lufs(*load(f'neighbour {w}' + (f' with {k}' if k else ''))[:2][::-1]) for k in range(6)]; steps = np.diff(L)
        row(3, f'{w}, passed once, with nobody to five who have joined in: LUFS', '-18.1 / . / . / -15.4 / . / -14.5' if w == WHO[0] else '-18.1 / . / . / -15.1 / . / -15.0', '+1.5 LU or more a door', ' / '.join(f'{v:.1f}' for v in L) + f' (a door: {" ".join(f"{v:+.1f}" for v in steps)})', min(steps) >= 1.5, told=L[5] - L[0] >= 3 and min(steps) > -.3 and L[5] <= -13.5)
if all(have(n) for n in FALLS):
    out = []
    for n in FALLS:
        sr, x, log = load(n); m = x.mean(1); t0 = ev(log, 'fall')[0][0]; before = lev(m, sr, t0 - 1, t0); e = np.array([lev(m, sr, t0 + k * .02, t0 + k * .02 + .05) for k in range(100)])
        last = np.where(e > before - 20)[0]; out.append((before - lev(m, sr, t0 + .8, t0 + 1), (last[-1] + 1) * .02 if len(last) else 0, before - lev(m, sr, t0 + 1.2, t0 + 1.4)))
    row(3, 'he falls: the music 0.8 to 1 s later is so many dB down (three bands); still within 20 dB of it for, s', 'no band: the neighbour stopped in 0.16 s', '>= 30; <= 0.6', ' / '.join(f'{a:.0f}' for a, _, _ in out) + '; ' + ' / '.join(f'{b:.2f}' for _, b, _ in out) + '; 1.2 s later: ' + ' / '.join(f'{c:.0f}' for _, _, c in out), min(a for a, _, _ in out) >= 30 and max(b for _, b, _ in out) <= .6, told=min(c for _, _, c in out) >= 30 and max(b for _, b, _ in out) <= .95)
if have(GAME):
    sr, x, log = load(GAME); m = x.mean(1); T = len(m) / sr; p = kpow(x); ph = phone(m, sr)
    bands = [(t, t + e['s'], int(e['heard'][5:])) for t, e in heard(log, 'band:') if 's' in e]; shut = [(t, t + e['s']) for t, e in heard(log, 'shut:') if 's' in e]
    turns = [t for t, e in ev(log, 'gag') if e['phase'] == 'turn']; starts = [0.] + [t for t, e in ev(log, 'restart')]
    def doors(t): a = max(s for s in starts if s <= t); return min(3, sum(1 for q in turns if a <= q <= t))
    def playing(t): return max([k for a, z, k in bands if a <= t < z], default=-1)
    falls = [t for t, e in ev(log, 'fall')]; walking = lambda t: not any(f <= t < min([s for s in starts if s > f], default=1e9) for f in falls)
    grid = [i / 4 for i in range(int(T * 4)) if walking(i / 4)]; D = np.array([doors(t) for t in grid]); P = np.array([playing(t) for t in grid]); own = np.array([playing(t) >= 0 or not any(a <= t < z for a, z in shut) for t in grid])
    by = [100 * np.mean(P[D == d] >= 0) if np.any(D == d) else float('nan') for d in range(4)]; mine = [100 * np.mean(P[(D == d) & own] >= 0) if np.any((D == d) & own) else float('nan') for d in range(4)]
    row(3, 'five minutes on the sofa: somebody plays for so much of his walking, by doors reached (0 / 1 / 2 / 3 and more), %', 'a neighbour 32 % of the time, whatever the doors (the review)', 'none: <= 35; three: >= 80', ' / '.join(f'{v:.0f}' for v in mine) + ' of the time that is not the door\'s; ' + ' / '.join(f'{v:.0f}' for v in by) + ' of all of it', mine[0] <= 35 and mine[3] >= 80, told=mine[0] <= 35 and mine[3] >= 70)
    if have(BARE):
        _, xb, _ = load(BARE); pb = kpow(xb); n = min(len(p), len(pb)); L = []
        for d in range(4):
            idx = [int(t * sr) for t, q in zip(grid, D) if q == d]; a = sum(p[i:i + sr // 4].sum() for i in idx); b = sum(pb[i:i + sr // 4].sum() for i in idx); k = len(idx) * (sr // 4)
            L.append(float(-0.691 + db(max(a - b, 0) / k)) if k else float('nan'))
        row(3, 'the game with the band, and without it: LUFS', '-15.6', '-15 +-1', f'{lufs(x, sr):.1f} / {lufs(xb, sr):.1f}', abs(lufs(x, sr) + 15) <= 1)
    # the thumb under the band: a landing has its pat where the wall keeps the band out
    tk = signal.sosfilt(signal.butter(4, [2000, 5000], 'band', fs=sr, output='sos'), m); pat = lambda t: max(lev(tk, sr, t + o, t + o + .03) for o in (0, .01, .02)) - lev(tk, sr, t - .15, t - .02)
    lands = [(pat(t), playing(t)) for t, e in ev(log, 'land')]; alone = [r for r, k in lands if k < 0]; few = [r for r, k in lands if 0 <= k < 3]; many = [r for r, k in lands if k >= 3]; pc = lambda v: f'{100 * np.mean(np.array(v) >= 6):.0f}' if v else '-'
    row(3, 'the pat of a landing rises 6 dB at 2 to 5 kHz: with nobody playing / with up to two / with a band, %', '79 over all', 'a band takes no more than a quarter of them', f'{pc(alone)} / {pc(few)} / {pc(many)} ({len(alone)}, {len(few)}, {len(many)} landings)', not many or not alone or np.mean(np.array(many) >= 6) >= .75 * np.mean(np.array(alone) >= 6))
    # ---------- 4: the tally, in play
    ticks = [t for t, e in heard(log, 'tally:')]
    if ticks:
        hi = signal.sosfilt(signal.butter(4, 2000, 'high', fs=sr, output='sos'), m)
        rise = np.array([max(lev(ph, sr, t + o, t + o + .03) for o in (.002, .012, .022)) - lev(ph, sr, t - .15, t - .02) for t in ticks]); top = np.array([max(lev(hi, sr, t + o, t + o + .03) for o in (.002, .012, .022)) - lev(hi, sr, t - .15, t - .02) for t in ticks])
        row(4, f'a tally tick in play ({len(ticks) / T * 60:.0f} a minute): 6 dB over the street, % of them; the same above 2 kHz, where it ticks', 'no tally', '>= 70', f'{100 * np.mean(rise >= 6):.0f}; {100 * np.mean(top >= 6):.0f}', np.mean(rise >= 6) >= .7, told=np.mean(top >= 6) >= .3)
if have('tally'):
    sr, x, log = load('tally'); q = phone(x.mean(1), sr); ticks = [t for t, e in heard(log, 'tally:')]; steps = [t for t, e in ev(log, 'step')]
    clear = [t for t in ticks if not any(-.1 < s - t < .11 for s in steps)] or ticks; loud = [max(lev(q, sr, t + o, t + o + .1) for o in (0, .02)) for t in clear]
    row(4, f'a tally tick by itself, {len(clear)} of them one step up each: the loudest 100 ms on a phone, dB (the loudest of them)', 'no tally', 'never over -30 (the loudest has a foot in it)', f'{np.median(loud):.1f} ({max(loud):.1f})', np.percentile(loud, 75) <= -30)
# ---------- 4: the record
if have('record') and have('hic let full'):
    sr, x, log = load('record'); rec = (lufs(x, sr), moment(kpow(x), sr, 0, 9)); sr, x, log = load('hic let full'); hic = (lufs(x, sr), moment(kpow(x), sr, 0, 9))
    row(4, 'the record by itself against a full hiccup by itself: LUFS, and the loudest 0.4 s of each', '-15.6 against -17.6', '3 LU over the hiccup', f'{rec[0]:.1f} against {hic[0]:.1f} ({rec[0] - hic[0]:+.1f}); {rec[1]:.1f} against {hic[1]:.1f} ({rec[1] - hic[1]:+.1f})', rec[0] - hic[0] >= 3 and rec[1] - hic[1] >= 1)
if all(have(n) for n in RECORDS):
    recs = []; hics = []
    for n in RECORDS:
        sr, x, log = load(n); p = kpow(x); ph = phone(x.mean(1), sr)
        for t, e in ev(log, 'record'): recs.append((float(-0.691 + db(p[int(t * sr):int((t + 1.6) * sr)].mean())), moment(p, sr, t, t + 1.6), lev(ph, sr, t + .05, t + 1.35) - lev(ph, sr, t - 1.4, t - .1)))
        hics += [(float(-0.691 + db(p[int(t * sr):int((t + .4) * sr)].mean())), moment(p, sr, t - .05, t + .6)) for t, e in ev(log, 'hic') if e['how'] == 'let' and e['power'] >= .55 and not e.get('big')]
    if recs and hics:
        r = np.array(recs); h = np.array(hics); over = np.median(r[:, 1]) - np.median(h[:, 1])
        row(4, f'in the real game, {len(r)} records among {len(h)} full hiccups: the loudest 0.4 s of a record over that of a full hiccup, LU (each record)', '-5.9 (the review, 1.2.3)', '>= 3', f'{over:+.1f} ({" ".join(f"{v - np.median(h[:, 1]):+.1f}" for v in r[:, 1])})', over >= 3 and min(r[:, 1]) - np.median(h[:, 1]) >= 1.5)
        row(4, 'the 1.3 s of a record over the 1.3 s before it, dB on a phone (each record)', 'not measured', '>= 8', ' '.join(f'{v:+.1f}' for v in r[:, 2]), np.median(r[:, 2]) >= 8, told=np.median(r[:, 2]) >= 3)
# ---------- 4: the small ones
names = ['metres 100', 'metres 200', 'metres 500', 'metres 1000', 'line last', 'line sitting', 'record']
if all(have(n) for n in names) and have('hic own'):
    q = {n: (lambda sr, x, log: moment(kpow(x), sr, 0, 9))(*load(n)) for n in names + ['hic own', 'hic let full']}
    row(4, '100 m / 200 m / 500 m / 1000 m / the chalk of last time / of this sitting / the record: the loudest 0.4 s of each, LUFS', 'a hat at -37 dB; chalk and "hey"', 'a bell under a full hiccup; the lines under the bells; the record over all', ' / '.join(f'{q[n]:.1f}' for n in names) + f" (a tap hiccup {q['hic own']:.1f}, a full one {q['hic let full']:.1f})",
        q['metres 100'] < q['hic let full'] and max(q['line last'], q['line sitting']) < q['metres 500'] and q['record'] > max(q[n] for n in names[:-1]) and q['metres 500'] > q['metres 100'])
    fq = np.fft.rfftfreq(1 << 16, 1 / 44100); top = []
    for n in ('metres 100', 'metres 200'):
        sr, x, log = load(n); m = x.mean(1); i = int(np.argmax(np.convolve(signal.sosfilt(signal.butter(4, 1000, 'high', fs=sr, output='sos'), m) ** 2, np.ones(2205), 'same'))); s = m[max(0, i - 1000):i + 6000]; top.append(fq[np.argmax(np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 16)) * (fq > 500) * (fq < 1400))])
    row(4, 'the bell at 100 m and the one at 200 m, Hz: the second is a third higher', 'no bell', '3 to 4 semitones', f'{top[0]:.0f} and {top[1]:.0f} ({12 * np.log2(top[1] / top[0]):.1f} semitones)', 2.7 <= 12 * np.log2(top[1] / top[0]) <= 4.3)

w = [max(len(str(r[i])) for r in ROWS + [('', 'check', 'was', 'target', 'now', '')]) for i in range(6)]
print(f"{'':>4} {'check':{w[1]}}  {'was':{w[2]}}  {'target':{w[3]}}  {'now':{w[4]}}")
for r in ROWS: print(f'{str(r[0]):>4} {r[1]:{w[1]}}  {r[2]:{w[2]}}  {r[3]:{w[3]}}  {r[4]:{w[4]}}  {r[5]}')
print(f'{bad} failed'); sys.exit(1 if bad else 0)
