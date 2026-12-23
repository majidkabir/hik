#!/usr/bin/env python3
"""Is our song somebody else's? Compares every phrase, interval by interval and beat by beat, with well-known openings
(typed from memory as scale degrees, only as much as is needed to recognise them) and, if given, with folders of ABC files.
   python3 tools/audio-tunes.py [--abc DIR]        e.g. the folk song folders that come with the Python package music21
Our own song is reported when 4 intervals in a row are the same, or 3 in a row with the same rhythm,
or 3 in a row that are the first notes of the known tune, whatever the rhythm: an opening is recognised by its notes alone.
The neighbours play whole tunes of eight bars and more, and there "5 4 3 2" is not a quotation but a scale. They are reported when
5 in a row are the same, or 4 with the same rhythm, or 4 (3 with the same rhythm) from the first note of the known tune,
or 3 of those when they begin a bar of ours, where they would be heard as an opening."""
import argparse, glob, json, os, re, subprocess
from fractions import Fraction as F
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# degree[#b][',]:beats   0 = rest. Major scale of the key; b and # change a degree.
KNOWN = {
 # carols and hymns
 'Silent Night / Glade jul': "5:1.5 6:.5 5:1 3:3 5:1.5 6:.5 5:1 3:3 2':2 2':1 7:3 1':2 1':1 5:3",
 'Silent Night, second line': "6:2 6:1 1':1.5 7:.5 6:1 5:1.5 6:.5 5:1 3:3", 'O Christmas Tree': "5,:.5 1:.75 1:.25 1:1 2:.5 3:.75 3:.25 3:1.5",
 'Joy to the World': "1':1 7:.75 6:.25 5:1.5 4:.5 3:1 2:1 1:1.5", 'Jingle Bells': "3:1 3:1 3:2 3:1 3:1 3:2 3:1 5:1 1:1.5 2:.5 3:4",
 'We Wish You': "5,:1 1:1 1:.5 2:.5 1:.5 7,:.5 6,:1 6,:1 6,:1 2:1", 'What Child / Greensleeves': "6,:1 1:2 2:1 3:1.5 4#:.5 3:1 2:2 7,:1 5,:1.5",
 'Away in a Manger': "5:1 5:.75 4:.25 3:1 3:.75 2:.25 1:1 1:1 7,:1 6,:1", 'First Noel': "3:.5 2:.5 1:1.5 2:.5 3:.5 4:.5 5:2 6:.5 7:.5 1':1",
 'Et barn er født / Danish carol': "5:1 5:1 6:1 5:1 1':1 7:1 6:1 5:2", 'Dejlig er jorden / Fairest Lord': "1:1 1:1 1:1 2:.5 7,:.5 1:2 3:1 3:1 3:1 4:.5 2:.5 3:2",
 'Hojt fra traeets gronne top': "5,:.5 1:.75 7,:.25 1:.5 2:.5 3:.5 2:.5 3:.5 4:.5 5:1", 'Nu er det jul igen': "5:.5 5:.5 5:.5 3:.5 5:1 4:1 4:.5 4:.5 4:.5 2:.5 4:1 3:1",
 'Et barn er fodt i Betlehem': "1:1 1:1 1:1 5:1 5:1 5:1 6:1 6:1 5:2", 'Auld Lang Syne': "5,:1 1:1.5 1:.5 1:1 3:1 2:1.5 1:.5 2:1 3:1", 'Amazing Grace': "5,:1 1:2 3:.5 1:.5 3:2 2:1 1:2 6,:1 5,:2",
 'Carol of the Bells': "3:1 2:.5 3:.5 1:1 3:1 2:.5 3:.5 1:1", 'Dies irae': "1':1 7:1 1':1 6:1 7:1 5:1 6:1 6:1",
 # nursery
 'Twinkle': "1:1 1:1 5:1 5:1 6:1 6:1 5:2 4:1 4:1 3:1 3:1 2:1 2:1 1:2", 'Lightly Row / Haenschen klein': "5:1 3:1 3:2 4:1 2:1 2:2 1:1 2:1 3:1 4:1 5:1 5:1 5:2",
 'Frere Jacques / Mester Jakob': "1:1 2:1 3:1 1:1 1:1 2:1 3:1 1:1 3:1 4:1 5:2", 'Mary had a little lamb': "3:1 2:1 1:1 2:1 3:1 3:1 3:2 2:1 2:1 2:2", 'London Bridge': "5:1.5 6:.5 5:1 4:1 3:1 4:1 5:2",
 'Ring a Roses': "5:1 5:.5 3:1 6:.5 5:1 3:.5", 'Rock-a-bye Baby': "3:1 5:1 3':1.5 2':.5 1':1 5:1", 'Happy Birthday': "5,:.75 5,:.25 6,:1 5,:1 1:1 7,:2 5,:.75 5,:.25 6,:1 5,:1 2:1 1:2",
 'Pop goes the Weasel': "1:1 1:.5 2:1 2:.5 3:.5 5:.5 3:.5 1:1", 'Oh where has my little dog gone': "5:1 3:2 1:1 3:2 1:1 2:1 7,:1 5,:1", 'Itsy Bitsy Spider': "1:1 1:.5 1:1 2:.5 3:1 3:.5 3:1 2:.5 1:1 2:.5 3:1 1:1.5",
 'Three Blind Mice': "3:1.5 2:1.5 1:3 3:1.5 2:1.5 1:3 5:1.5 4:1 4:.5 3:3", 'Brahms Lullaby': "3:.5 3:.5 5:2 3:.5 3:.5 5:2 3:.5 5:.5 1':1 7:1.5 6:.5 6:1 5:1", 'Row Row Row': "1:1.5 1:1.5 1:1 2:.5 3:1.5 3:1 2:.5 3:1 4:.5 5:3",
 # Danish
 'Solen er sa rod mor': "5:1 5:1 5:1 6:1 5:1 3:2 4:1 4:1 4:1 5:1 4:1 2:2", 'Se min kjole': "1:1 1:1 5:2 1:1 1:1 5:2 5:.5 6:.5 5:.5 4:.5 3:1 4:1 2:2", 'Jeg ved en laerkerede': "5,:1 1:1.5 2:.5 3:1 1:1 5:2 3:1", 'Der er et yndigt land': "5,:1 1:1 1:1 1:1 3:1 2:1.5 1:.5 2:1 3:1 1:2",
 'I skovens dybe stille ro': "5:1 5:1 1':1 1':1 7:.5 6:.5 5:2 3:1", 'Dromte mig en drom': "1:1 1:1 7b,:1 1:2 4:1 3b:1 1:1 2:1 1:3", 'Kong Christian': "1:1 1:.75 2:.25 3:1 3:.75 4:.25 5:1 5:.75 6:.25 5:1", 'I ostergade / Jens Vejmand': "5,:1 1:1 1:1 2:1 3:1.5 2:.5 1:1 5,:1",
 'Ro ro til fiskeskaer': "5:1 3:1 5:1 3:1 5:.5 5:.5 4:.5 4:.5 3:2", 'Skaere skaere havre': "5:1 3:1 5:1 3:1 5:1 6:1 5:1 3:1", 'Nu er jord og himmel stille': "3:1 3:1 5:1 5:1 6:1 6:1 5:2", 'Den lille Ole': "5:1 1':1 1':.5 7:.5 6:1 5:2 3:1", 'Mariehonen Evigglad': "5:.5 3:.5 5:.5 3:.5 5:.5 1':.5 7:1",
 'Svantes lykkelige dag': "5,:1 3:2 2:1 1:2 6,:1 5,:3", 'Vi har det godt / En lille nisse rejste': "5,:1 1:1 1:1 1:1 1:.5 2:.5 3:1 3:1 3:1", 'Hist hvor vejen': "5:1 5:.5 5:.5 1':1 1':.5 1':.5 7:1 6:1 5:2", 'Vem kan segla': "6,:1 1:1 1:1 3:1 2:1 7,:1 1:1 6,:2",
 # drinking and party songs
 'Ein Prosit': "5,:1 1:2 1:1 3:2 2:1 1:3", 'Ach du lieber Augustin': "5:1.5 6:.5 5:.5 4:.5 3:1 1:1 1:1 2:1 5,:1 5,:1 3:1 1:1 1:1", 'Beer Barrel Polka': "5:1 3:1 5:1 3:1 5:2 4:1 3:1 2:2", 'For he is a jolly good fellow': "1:.5 3:1 3:.5 3:.5 2:.5 3:.5 4:1.5 3:1", 'Show me the way to go home': "5:1 5:.5 5:1 3:.5 4:1 5:1 1':2",
 'My Bonnie': "5,:1 3:1 2:1 1:1 2:1 1:1 6,:1 5,:1 3,:3", 'Drunken Sailor': "2:1 2:.5 2:.5 2:1 2:.5 2:.5 2:1 4:1 6:1", 'Clementine': "1:.75 1:.25 1:1 5,:1 3:.75 3:.25 3:1 1:1 1:.75 3:.25 5:1.5", 'Wild Rover': "5,:1 1:1 1:1 1:1 1:2 3:1 5:1 4:1 6:1 5:3", 'Sollima / O sole mio': "5:1.5 4:.5 3:.5 2:.5 1:1 1:1", 'La Cucaracha': "5,:.5 5,:.5 5,:.5 1:1.5 3:1",
 # waltzes
 'Blue Danube': "1:1 1:1 3:1 5:1 5:2 5':1 5':2 3':1 3':2", 'Skaters': "3:3 5:3 7:2 6:1 6:3", 'Merry Widow': "5:1 1':1 2':1 3':2 3':1 3':1 2':1 1':1", 'Edelweiss': "3:2 5:1 2':3 1':2 5:1 4:3 3:2 3:1 3:1 4:1 5:1", 'Moon River': "5:3 2':1 1':2 7:1.5 6:.5 5:.5 4:.5 5:2 1:1", 'My Favourite Things': "6:1 3':1 3':1 2':1 6:1 6:1 3:1 6:1 6:1 7:1 6:2",
 'Fascination': "3:1 4:1 4#:1 5:1 3':2 5:1 3':2", 'Amelie waltz': "6:1 3:1 6:1 1':1 7:1 6:1 7:2", 'Tennessee Waltz': "1:1 2:1 3:2 5:1 1':2 5:1 3:3", 'Take me out to the ball game': "1:2 1':1 6:1 5:1 3:1 5:3 2:3", 'Take it to the limit': "3:1 5:1 6:1 1':3", 'Daisy Bell': "1':3 6:3 4:3 1:3 2:1 3:1 4:1 2:2 4:1 1:3", 'Chim chim cheree': "6,:1 3:1 3:1 5#,:1 3:1 3:1 5,:1 3:1 3:1",
 'Que sera': "5,:1 5,:1 1:1 3:2 3:1 3:1 4:1 3:1 2:2", 'La valse d Amelie': "3:1 6:1 1':1 3':3", 'Shostakovich waltz 2': "3':3 1':1.5 7:.5 6:1 6:3 6:1 3:1 5:1 7:1 6:2", 'Minute in G / Minuet': "5:1 1:.5 2:.5 3:.5 4:.5 5:1 1:1 1:1", 'Scarborough Fair': "6,:2 6,:1 3:1 3:1 3:1 7,:1.5 1:.5 7,:1 6,:3", 'Norwegian Wood': "5:1.5 5:.5 6:.5 5:.5 4:1 3:.5 2:.5 1:1",
 # film, television, games
 'Simpsons': "1:1.5 3:1 4#:1 6:.5 5:1.5 3:1 1:1 6,:.5 4#,:.5", 'Maria': "1:1 4#:1 5:3 1:.5 4#:.5 5:1 6:1 4#:.5", 'Zelda lullaby': "3:2 5:1 2:3 1:.5 2:.5 3:2 5:1 2:3 3:2 5:1 2':2 1':1 5:3", 'Song of storms': "2:.5 4:.5 2':2 2:.5 4:.5 2':2 3':1.5 4':.5 3':.5", 'Song of time': "6:1 2:2 4:1 6:1 2:2 4:1", 'Eponas song': "5':1 3':1 2':4 5':1 3':1 2':4 5':1 3':1 2':2 3':2 1':4", 'Sarias song': "4:.5 6:.5 7:1 4:.5 6:.5 7:1 4:.5 6:.5 7:.5 3':.5 2':1 7:.5 1':.5",
 'Super Mario': "3:.5 3:1 3:1 1:.5 3:1 5:2 5,:2", 'Super Mario water waltz': "5,:1 6,:1 7,:1 1:2 2:1 3:3", 'Tetris / Korobeiniki': "3':1 7:.5 1':.5 2':1 1':.5 7:.5 6:1 6:.5 1':.5 3':1", 'Bobs Burgers-ish / Addams': "5,:.5 1:.5 3:.5 1:.5 6,:.5 6:1", 'Harry Potter Hedwig': "3:1 6:1.5 1':.5 7:1 6:2 3':1 2':3 7:3 6:1.5 1':.5 7:1 5#:2 2':1 3:3", 'Star Wars': "1:2 5:2 4:.33 3:.33 2:.34 1':2 5:1",
 'ET / Superman': "1:2 5:1 4:.5 3:.5 4:.5 1:2", 'Godfather waltz': "3:1 6:1 1':1 7:1 6:1 1':1 6:1 7:1 6:1 4:1 5:1 3:3", 'Animal Crossing-ish lazy waltz': "5:2 3:1 4:2 2:1 3:3", 'Pokemon center': "3:1 5:1 1':1 5:1", 'Chopsticks': "4:1 4:1 4:1 4:1 4:1 4:1 3:1", 'Pink Panther': "2#:.5 3:1.5 4#:.5 5:1.5", 'Somewhere over': "1:2 1':2 7:1 5:.5 6:.5 7:1 1':1", 'Swan lake': "3':2 6:.5 7:.5 1':.5 2':.5 3':1.5 1':.5 3':1.5", 'Danny Boy': "7,:.5 1:.5 2:.5 3:1.5 2:.5 3:.5 6:.5 5:.5 3:.5 2:.5 1:1",
}
SEMI = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11}
def degrees(s):
    out = []
    for w in s.split():
        d, l = w.split(':'); n = int(d[0]); out.append((None if n == 0 else SEMI[n] + d.count('#') - d.count('b') + 12 * d.count("'") - 12 * d.count(','), float(l)))
    return out

def ours():
    """The song, and the neighbours' tunes with where their bars begin."""
    src = "import {PHRASES} from '%s/src/audio/song.ts';console.log(JSON.stringify(Object.fromEntries(Object.entries(PHRASES).map(([k,p])=>[k,p.bars.flatMap((b,i)=>b.map(([x,m,l])=>[i*3+x,m,l]))]))))" % ROOT
    r = json.loads(subprocess.run(['node', '--experimental-strip-types', '--no-warnings', '--input-type=module', '-e', src], capture_output=True, text=True, check=True).stdout)
    # from one start to the next, so that a hole counts as length
    seq = lambda p: [(m, (p[i + 1][0] - x) if i + 1 < len(p) else l) for i, (x, m, l) in enumerate(p)]
    src = "import {TUNES} from '%s/src/audio/tunes.ts';console.log(JSON.stringify(TUNES))" % ROOT
    t = json.loads(subprocess.run(['node', '--experimental-strip-types', '--no-warnings', '--input-type=module', '-e', src], capture_output=True, text=True, check=True).stdout)
    def sung(s): # chords and bar lines are for the band; a rest belongs to the note before it, for whoever is listening
        out = []
        for m, l in degrees(' '.join(w for w in s.split() if ':' in w)): out.append((m, l)) if m is not None else out.__setitem__(-1, (out[-1][0], out[-1][1] + l))
        return [(m + 7, l) for m, l in out]
    for w, both in t.items():
        for i, x in enumerate(both):
            at = 0; BARS[f'{w} {i + 1}'] = {0}
            for bar in x.split(' | '):
                BARS[f'{w} {i + 1}'].add(at); at += sum(1 for n in bar.split() if ':' in n and n[0] != '0')
    return {**{k: seq(p) for k, p in r.items()}, **{f'{w} {i + 1}': sung(x) for w, both in t.items() for i, x in enumerate(both)}}
BARS = {} # for each tune, the numbers of the notes that begin a bar

def begins(a, b, starts):
    """The known tune's opening, looked for only where a bar of ours begins: how many intervals, and how many with the rhythm."""
    best = bestr = 0
    for i in starts:
        k = r = 0; same = True
        while i + k + 1 < len(a) and k + 1 < len(b) and None not in (b[k][0], b[k + 1][0]) and a[i + k + 1][0] - a[i + k][0] == b[k + 1][0] - b[k][0]:
            same = same and abs(b[k][1] / a[i + k][1] - b[0][1] / a[i][1]) < .02; k += 1; r = k if same else r
        best, bestr = max(best, k), max(bestr, r)
    return best, bestr

def opening(a, b):
    """How many intervals from the very first note of b are found somewhere in a."""
    iv = lambda t: [None if x[0] is None or y[0] is None else y[0] - x[0] for x, y in zip(t, t[1:])]
    ia, ib = iv(a), iv(b); best = 0
    for i in range(len(ia)):
        k = 0
        while i + k < len(ia) and k < len(ib) and ia[i + k] == ib[k]: k += 1
        best = max(best, k)
    return best

def runs(a, b):
    """Longest run of equal intervals, and of equal intervals with equal rhythm (up to a common tempo)."""
    ia = [(a[i + 1][0] - a[i][0]) for i in range(len(a) - 1)]; ib = [None if b[i + 1][0] is None or b[i][0] is None else b[i + 1][0] - b[i][0] for i in range(len(b) - 1)]
    best = bestr = 0
    for i in range(len(ia)):
        for j in range(len(ib)):
            k = r = 0; q = b[j][1] / a[i][1]; same = True
            while i + k < len(ia) and j + k < len(ib) and ia[i + k] == ib[j + k]:
                same = same and abs(b[j + k][1] / a[i + k][1] - q) < .02; k += 1; r = k if same else r
            best = max(best, k); bestr = max(bestr, r)
    return best, bestr

NOTE = re.compile(r"(\^\^|\^|__|_|=)?([A-Ga-gzx])([,']*)(\d*)(/*)(\d*)")
SHARPS = 'FCGDAEB'
def key(k):
    m = re.match(r"\s*([A-G])([#b]?)\s*(.*)", k)
    if not m: return {}
    maj = {'C': 0, 'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F': -1}[m[1]] + (7 if m[2] == '#' else -7 if m[2] == 'b' else 0); mode = m[3].lower()
    maj += -3 if re.match(r"m(?!aj|ix)|min", mode) else -2 if mode.startswith('dor') else -1 if mode.startswith('mix') else -4 if mode.startswith('phr') else 1 if mode.startswith('lyd') else 0
    return {c: 1 for c in SHARPS[:maj]} if maj > 0 else {c: -1 for c in SHARPS[::-1][:-maj]} if maj < 0 else {}
def abc(path):
    title, ks, notes = '', {}, []
    for line in open(path, encoding='latin-1'):
        if re.match(r'^X:', line):
            if notes: yield title, notes
            title, ks, notes = '', {}, []
        elif line.startswith('T:') and not title: title = line[2:].strip()
        elif line.startswith('K:'): ks = key(line[2:])
        elif re.match(r'^[A-Za-z%]:', line) or line.startswith('%'): continue
        else:
            line = re.sub(r'"[^"]*"|![^!]*!|\{[^}]*\}|\[[A-Z]:[^\]]*\]', '', line); acc = {}; tied = False
            for bar in line.split('|'):
                acc = {}
                for m in NOTE.finditer(bar):
                    l = float(F(int(m[4] or 1)) / (int(m[6]) if m[6] else 2 ** len(m[5]) if m[5] else 1)); c = m[2]
                    if c in 'zx': notes.append((None, l)); continue
                    u = c.upper(); a = {'^': 1, '^^': 2, '_': -1, '__': -2, '=': 0}.get(m[1]) if m[1] else None
                    if a is not None: acc[c] = a
                    p = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[u] + (12 if c.islower() else 0) + 12 * m[3].count("'") - 12 * m[3].count(',') + acc.get(c, ks.get(u, 0)); notes.append((p, l))
    if notes: yield title, notes

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--abc'); a = ap.parse_args(); mine = ours(); hits = 0
    for k, p in mine.items():
        iv = [p[i + 1][0] - p[i][0] for i in range(len(p) - 1)]
        print(f"{k}: degrees in G {' '.join({0:'1',2:'2',4:'3',5:'4',7:'5',9:'6',11:'7'}.get((m - 7) % 12, '#' + str((m - 7) % 12)) for m, _ in p)} | steps {' '.join('%+d' % x for x in iv)} | beats {' '.join('%g' % l for _, l in p)}")
        close = sorted(((*runs(p, degrees(t))[::-1], n) for n, t in KNOWN.items()), reverse=True)
        for r, i, n in close:
            o = opening(p, degrees(KNOWN[n]))
            if k in BARS:
                h, hr = begins(p, degrees(KNOWN[n]), BARS[k]); near = i >= 5 or r >= 4 or o >= 4 or h >= 3
            else: near = i >= 4 or r >= 3 or o >= 3
            if near: hits += 1; print(f'   !! {n}: {i} intervals in a row, {r} with the same rhythm, {o} from its first note')
        r, i, n = close[0]; print(f'   nearest of {len(KNOWN)} well-known tunes: {n} ({i} intervals, {r} with rhythm)')
    if a.abc:
        songs = [(t, n, os.path.basename(f)) for f in glob.glob(os.path.join(a.abc, '**', '*.abc'), recursive=True) for t, n in abc(f)]; print(f'{len(songs)} tunes in ABC')
        for k, p in mine.items():
            full = sorted(((*runs(p, n)[::-1], t, f) for t, n, f in songs), reverse=True)
            print(f'   {k}: with rhythm, longest', full[:3], '| intervals only, longest', sorted(full, key=lambda x: -x[1])[:3])
        # the same three intervals open some folk tune somewhere, always; five or more, with the rhythm, would be a copy
        for k, p in mine.items():
            if k in BARS: hits += sum(runs(p, n)[0] >= 9 or runs(p, n)[1] >= 7 for _, n, _ in songs); continue # whole tunes share scales with everybody
            same = [(o, t, f) for t, n, f in songs for o in [opening(p, n)] if o >= 5]; copy = [(t, f) for t, n, f in songs if runs(p, n)[1] >= 5]
            hits += len(same) + len(copy); print(f'   {k}: {len(same)} that open with 5 of our intervals {same[:3]}, {len(copy)} with 5 in a row and the same rhythm {copy[:3]}')
    print('CLEAR' if not hits else f'{hits} TOO CLOSE')
