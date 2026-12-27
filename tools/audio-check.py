#!/usr/bin/env python3
"""Checks what can be checked without ears. Run tools/audio-render.py first (it bundles the page).
   python3 tools/audio-check.py [--out DIR]"""
import argparse, base64, json, os
import numpy as np
from scipy import signal
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/hik-audio'); ap.add_argument('--seed', type=int, default=7, help='another evening, for the gags'); ap.add_argument('--fast', action='store_true', help='without 5c, the gags, which take five minutes'); A = ap.parse_args(); O = A.out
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

print('1. Is the last note (G) of the song really never played?')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
    n = pg.evaluate('window.hikNotes()'); print(f'   sixty doors, sixty lullabies, sixty times humming it: {len(n)} notes, {sum(1 for x in n if x % 12 == 7)} G')
    print('2. The kinds of big hiccup: 6 of each. Length, where most of it lies, and which other kind is most like it (1 = as different as two of the same kind)')
    kinds = pg.evaluate('window.hikKinds'); ALL = kinds['common'] + kinds['rare']; F = {}
    def shape(m):
        """What it is like, roughly as an ear would file it: 14 bands by 20 moments of its own length, and the length."""
        f, t, S = signal.spectrogram(m, SR, nperseg=1024, noverlap=768); e = np.geomspace(120, 9000, 15); B = np.array([S[(f >= a) & (f < z)].sum(0) + 1e-9 for a, z in zip(e, e[1:])]); B = np.log10(B); B = np.maximum(B, B.max() - 4) - B.max()
        T = np.linspace(0, .9, 24); return np.concatenate([np.interp(T, t, r, right=-4) for r in B])
    for k in ALL:
        F[k] = [np.frombuffer(base64.b64decode(x), '<f4').astype(float) for x in pg.evaluate("""(k) => Array.from({ length: 6 }, () => { const u = new Uint8Array(window.hikHic(44100, k).buffer); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(o); })""", k)]
    V = {k: [shape(m) for m in x] for k, x in F.items()}; dist = lambda a, z: np.mean([np.sqrt(np.mean((x - y) ** 2)) for x in a for y in z if x is not y]); own = np.mean([dist(v, v) for v in V.values()])
    for k in ALL:
        near = min((dist(V[k], V[o]) / own, o) for o in ALL if o != k); m = F[k][0]; f, P = signal.welch(m, SR, nperseg=1024)
        print(f"   {'(rare) ' if k in kinds['rare'] else ''}{k:10} {np.mean([len(x) for x in F[k]])/SR*1e3:5.0f} ms, centre {(f*P).sum()/P.sum():5.0f} Hz, nearest {near[1]} at {near[0]:.1f}")
    GAGS = pg.evaluate('window.hikGags'); b.close()

print('3. The last four footsteps, on a phone speaker, against everything else at that moment; small and big hiccups')
m, log = load('last four steps'); steps = [t for t, e in log if '"pitch"' in e]; q = phone(m)
peak = lambda x: np.fft.rfftfreq(1 << 16, 1 / SR)[np.argmax(np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 16)) * (np.fft.rfftfreq(1 << 16, 1 / SR) > 380))]; p4 = [round(peak(m[int((t + .012) * SR):int((t + .07) * SR)])) for t in steps]; print('   alone:', p4, 'Hz, four steps of the stair in a row (a tone is 1.12, half a tone 1.06):', [round(z / a, 2) for a, z in zip(p4, p4[1:])])
m, log = load('game sofa'); q = phone(m); d, small, big = [], [], []
for t, e in log:
    e = json.loads(e)
    if e.get('pitch', 0) > .4: d.append(rms(q, t + .005, t + .06) - rms(q, t - .07, t - .01))
    if e.get('type') == 'hic' and e['how'] in ('own', 'let'):
        if e['how'] == 'own' or e['power'] < .3: small.append(max(rms(q, t + x, t + x + .1) for x in (0, .03, .06)))
        elif e['power'] >= .55: big.append(max(rms(q, t + x, t + x + .1) for x in np.arange(0, .7, .05)))
print(f'   steps rise {np.median(d):.0f} dB above what was there (worst tenth {np.percentile(d, 10):.0f}); small hiccups {np.median(small):.0f} dB, big ones {np.median(big):.0f} dB')
print('4. The hum')
m, log = load('hold to the slip'); t0 = next(t for t, e in log if 'holdStart' in e); q = phone(m)
trk = [round(f0(m[int((t0 + x) * SR):int((t0 + x + .05) * SR)], 190, 480)[0]) for x in np.arange(.05, 1.1, .1)]
print('   pitch every 0.1 s from the touch:', trk, 'Hz '); print(f'   on a phone: at 0.1 s {rms(q, t0+.08, t0+.18):.1f}, at 0.8 s {rms(q, t0+.75, t0+.85):.1f}, at full power {rms(q, t0+1.02, t0+1.12):.1f}, and when he stands still {rms(q, t0+1.2, t0+1.3):.1f} dB')

print('5. The door: how fast the house and Hik beat against each other after the measurement')
for cm in (3, 11):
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
    for g, d in ({} if A.fast else GAGS).items():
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

print('8. An evening on the sofa: 15 minutes of real runs, one after the other. Times per minute, and in all')
import collections, statistics
OFTEN = {'shoe', 'sock', 'pshoe', 'psock', 'cshoe', 'land', 'alight', 'mp', 'hic small', 'hic mid', 'the four steps', 'lid bin', 'lid plank', 'lid cone', 'lid tick', 'lidBin', 'lidPlank', 'lidCone', 'stagger'}   # his body, and what the player has to know
MADE_UP = {'mumble'}                                                                                        # new every time, twice a minute
TOGETHER = {'hop', 'clatter', 'bell', 'pane', 'scuff', 'peep', 'leaves', 'drag', 'tip', 'tomp', 'politely', 'stone', 'paper', 'tock', 'plank', 'knock', 'pop', 'quack', 'clap', 'hic cone', 'cloth'}  # several at a time belong to one moment
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(f'file://{os.path.abspath(O)}/board.html?render'); pg.wait_for_function('!!window.hikNotes')
    for seed in (21, 22, 23):
        r = pg.evaluate('(s) => window.hikEvening(15, s)', seed); H = r['heard']; C = collections.Counter(); last = {}; gaps = collections.defaultdict(list)
        songs = [(h[0], h[1], h[3]) for h in H if h[0].startswith(('song', 'world'))]; inside = lambda t: any(a - .3 <= t <= a + l + 1.5 for _, a, l in songs)
        body = [(t, t + l) for slot, t, _, l in H if slot.split('#')[0] not in {'kit:' + x for x in OFTEN} | {'hic:small', 'hic:mid'} and not slot.startswith(('cluck', 'inst', 'leak', 'lid', 'key'))]
        for slot, t, _, _ in sorted(H, key=lambda h: h[1]):
            k = slot.split('#')[0].split(':'); k = {'kit': k[-1], 'hic': 'hic ' + k[-1], 'cluck': 'the four steps', 'lid': 'lid ' + k[1], 'bell': 'bell', 'song': ' '.join(k), 'world': ' '.join(k), 'two': 'measurement'}.get(k[0])
            if k is None or (not k.startswith(('song', 'world', 'hic')) and k in ('plank', 'knock', 'creak', 'tape', 'tele', 'tomp', 'gasp', 'cough', 'spray', 'clap', 'bintap', 'snooze', 'tick', 'dig') and inside(t)): continue
            if k in TOGETHER and t - last.get(k, -9) < 3: last[k] = t; continue
            if k in last: gaps[k].append(t - last[k])
            last[k] = t; C[k] += 1
        cover = np.zeros(9000, bool)
        for a, z in body: cover[int(a * 10):int(z * 10) + 1] = True
        still = best = 0
        for x in cover: still = 0 if x else still + 1; best = max(best, still)
        R = r['runs']; share = sum(l for _, _, l in songs) / 9; rest = [z - a - l for (_, a, l), (_, z, _) in zip(songs, songs[1:]) if z - a - l > 3]
        print(f'   evening {seed}: {len(R)} runs, median {statistics.median(R):.0f} s; music {share:.0f} % of the time, quiet between {min(rest):.0f} to {max(rest):.0f} s, median {statistics.median(rest):.0f}; nothing but his own body {100 * (1 - cover.mean()):.0f} % of the time, longest {best / 10:.0f} s')
        print('     his body:', ', '.join(f'{k} {C[k]/15:.1f}' for k in sorted(OFTEN | MADE_UP, key=lambda k: -C[k]) if C[k]))
        top = [(k, n) for k, n in C.most_common() if k not in OFTEN | MADE_UP]; over = [(k, n) for k, n in top if n / 15 > 1.2]; bad += len(over)
        print('     most heard of the rest:', ', '.join(f'{k} {n/15:.1f} ({n})' for k, n in top[:14])); print('     more than 1.2 a minute:', over or 'none')
        print('     the song:', {k: C[k] for k in C if k.startswith('song') or k.endswith('ours')}, '| neighbours:', {k[6:]: C[k] for k in C if k.startswith('world') and not k.endswith('ours')})
        K = [h[0].split(':')[1].split('#')[0] for h in sorted(H, key=lambda h: h[1]) if h[0].startswith('hic:')]; K = [k for k in K if k in ALL]
        print(f'     big hiccups: {len(K)}, {len(set(K))} kinds; closest repeat {min([j - i for i in range(len(K)) for j in range(i + 1, len(K)) if K[i] == K[j]] or [99])} apart;', dict(collections.Counter(K).most_common(30)))
    off = pg.evaluate('() => window.hikEvening(4, 24, false)')['heard']; kinds_off = {h[0].split(':')[0] for h in off}
    print('   with the music switched off:', 'songs or neighbours heard' if kinds_off & {'song', 'world'} else 'no songs, no neighbours', '| still there:', ', '.join(w for w, k in (('four steps', 'cluck'), ('hiccups', 'hic'), ('hum', 'leak'), ('feet and things', 'kit')) if k in kinds_off or k == 'leak'), '| note to measure against at the door:', any(h[0] == 'inst:still:66' for h in off))
    b.close()
print(f'   {bad} things too often')
m, log = load('game sofa'); e = np.sqrt(np.convolve(m ** 2, np.ones(int(.4 * SR)) / int(.4 * SR), 'same'))[::4410]; q = e < 10 ** (-38 / 20); run = best = 0
for x in q: run = run + 1 if x else 0; best = max(best, run)
print(f'   three minutes of it as sound: half of the time below {db(np.median(e)):.0f} dB, {100 * q.mean():.0f} % below -38 dB')
print('9. How much of each voice a phone can play (share of energy above 300 Hz)')
rep = json.load(open(os.path.join(O, 'report.json'))) if os.path.exists(os.path.join(O, 'report.json')) else {}
print('   ' + ', '.join(f"{k[6:]} {v['over300']}" for k, v in rep.items() if k.startswith('voice')))
print('10. Sounds that were not ready and had to be made in the frame that needed them (there is no worker here, so the first seconds do not count)')
for n in ('game sofa', 'game from 60', 'game from 170', 'game from 280', 'game from 390', 'game from 560'):
    m, log = load(n); L = [(round(t, 1), json.loads(e)['late']) for t, e in log if e.startswith('{"late"') and t > 12]; print(f'   {n}: {len(L)} {L[:8]}')
print('11. Lids: the loudest tone of each, as a note, and how loud it is on a phone. It has to climb every time (an octave down is still up), and never be a G')
NAMES = 'C C# D D# E F F# G G# A A# B'.split(); wrong = 0
for n in ('lids 5', 'lids 5 cones', 'lids 5 mixed', 'lids 8', 'lids 14'):
    m, log = load(n); q = phone(m); T = [t for t, e in log if '"bounce"' in e]; out, notes = [], []
    for t in T:
        s = m[int((t + .06) * SR):int((t + .2) * SR)]; F = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); f = np.fft.rfftfreq(1 << 17, 1 / SR); k = (f > 430) & (f < 1700)
        w = [(F[(f > 440 * 2 ** ((x - 69.4) / 12)) & (f < 440 * 2 ** ((x - 68.6) / 12))].max(), x) for x in range(69, 93)]; notes.append(max(w)[1]); out.append(f'{NAMES[max(w)[1] % 12]}{max(w)[1] // 12 - 1} {max(rms(q, t + a, t + a + .1) for a in (0, .05)):.0f}')
    up = [(b - a) % 12 for a, b in zip(notes, notes[1:])]; bad = sum(x not in (1, 2, 3) for x in up) + sum(x % 12 == 7 for x in notes); wrong += bad; print(f'   {n}: ' + ', '.join(out) + (f'   {bad} NOT A STEP' if bad else ''))
m, log = load('a really big one'); q = phone(m); t = next(t for t, e in log if '"big"' in e and '"hic"' not in e); h = next(t for t, e in log if '"hic"' in e and '"big"' in e)
print(f'12. The really big one: humming {rms(m, t - .15, t - .01):.0f} dB, in the silence {rms(m, t + .03, h):.0f} dB, then {max(rms(q, h + x, h + x + .1) for x in np.arange(0, .6, .05)):.0f} dB on a phone; an ordinary big one {max(rms(phone(load("hic let full")[0]), .1 + x, .2 + x) for x in np.arange(0, .5, .05)):.0f}, a small one {max(rms(phone(load("hic own")[0]), .1 + x, .2 + x) for x in np.arange(0, .2, .03)):.0f}')
print('13. More windows for every door: loudness in the middle of it, by how many have joined in')
for n in sorted(os.listdir(O)):
    if n.startswith('neighbour') and n.endswith('.wav') and '-with-' in n: m, _ = load(n[:-4]); a, _ = load(n[:n.index('-with')]); print(f'   {n[10:-4]}: {rms(phone(m), 4, 9):.0f} dB, alone {rms(phone(a), 4, 9):.0f}; the last seconds of it {rms(phone(m), 12, 15):.0f}')
print('14. The end. The first time, and when he has been home before')
for n, G in (('home', 8.7), ('home again', 14.4)):
    m, log = load(n); H = [(t, json.loads(e)) for t, e in log if '"heard"' in e]; click = next(t for t, e in H if e['heard'] == 'end:click'); g = [t for t, e in H if e['heard'] == 'end:g0']; other = [e['heard'] for t, e in H if e['heard'].startswith(('inst', 'back')) and int(e['heard'].split(':')[2]) % 12 == 7]
    t = g[0] + .3; s = m[int((t + .3) * SR):int((t + 2.5) * SR)]; F = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 20)); f = np.fft.rfftfreq(1 << 20, 1 / SR); k = (f > 330) & (f < 480)
    away = [round(20 * np.log10(np.sqrt(np.mean(m[int((t + x) * SR):int((t + x + .3) * SR)] ** 2)) + 1e-9)) for x in (0, 1, 2, 3, 5, 8)]
    print(f'   {n}: click at {click:.2f}, then for as long as he holds {rms(m, click + .45, click + 1.95):.0f} dB; the G comes {len(g)} time, at {t:.2f}, {f[k][F[k].argmax()]:.1f} Hz (392 is in tune), {rms(m, t - .75, t - .4):.0f} dB before it, dying away {away}; the small hic at the end {rms(phone(m), 24.95, 25.05):.0f} dB over a night of {rms(phone(m), 22, 24):.0f}')
print('15. Evenings: what was heard that an ordinary one does not have, and how different its colour is (dB over 14 bands)')
bands = lambda m: np.log10(np.array([p[(f >= a) & (f < z)].sum() + 1e-12 for f, p in [signal.welch(m, SR, nperseg=2048)] for a, z in zip(np.geomspace(120, 9000, 15), np.geomspace(120, 9000, 15)[1:])])) * 10
names = lambda log: collections.Counter(json.loads(e)['heard'].split('#')[0] for _, e in log if '"heard"' in e)
base, log0 = load('evening ordinary'); b0, n0 = bands(base), names(log0)
for n in sorted(x[:-4] for x in os.listdir(O) if x.startswith('evening-') and x.endswith('.wav') and x != 'evening-ordinary.wav'):
    m, log = load(n); d = bands(m) - b0; d = d - np.median(d); new = [k.replace('kit:', '') for k in names(log) if k not in n0 and not k.startswith(('hic', 'inst', 'cluck', 'lid', 'back', 'leak'))]
    print(f"   {n[8:]}: {np.sqrt(np.mean(d ** 2)):.1f} dB | {', '.join(new[:9])}{' | tunes backwards' if any(k.startswith('back') for k in names(log)) else ''}{' | upside down: ' + str(sum(v for k, v in names(log).items() if k.startswith('hic:~'))) if any(k.startswith('hic:~') for k in names(log)) else ''}")
