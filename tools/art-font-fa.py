"""Called by art-font-fa.mjs: outlines on stdin, a woff2 out that joins Persian letters."""
import json, sys, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
out, style, css = sys.argv[1], sys.argv[2], int(sys.argv[3]); data = json.load(sys.stdin)
order, cmap, glyphs, adv = ['.notdef', 'space', 'half', 'hold'], {32: 'space', 160: 'space', 0x200c: 'half', 0x200d: 'hold'}, {}, {'.notdef': (500, 0), 'space': (270, 0), 'half': (0, 0), 'hold': (0, 0)}
for n in order: glyphs[n] = TTGlyphPen(None).glyph()
groups = ([], [], [])
def add(name, contours, width):
    pen = TTGlyphPen(None)
    for c in contours:
        pen.moveTo(tuple(c[0])); [pen.lineTo(tuple(p)) for p in c[1:]]; pen.closePath()
    glyphs[name] = pen.glyph(); order.append(name); adv[name] = (width, min(p[0] for c in contours for p in c))
alt = lambda n, i: n + ('' if i == 0 else '.alt%d' % i)
for table in (data['glyphs'], {'u%X' % ord(c): v for c, v in data['signs'].items()}):
    for name, versions in table.items():
        for i, v in enumerate(versions): add(alt(name, i), v['c'], v['adv']); groups[i].append(alt(name, i))
add('bar', data['bar'], 300); cmap[0x640] = 'bar'
for c in data['signs']: cmap[ord(c)] = 'u%X' % ord(c)
SAME = {'ك': 'ک', 'ي': 'ی', 'ى': 'ی', 'إ': 'ا'}
for name in data['glyphs']:
    base, form = name.split('.'); code = int(base[1:], 16)
    if form == 'o' and code < 0xfe00: cmap[code] = name
for a, b in SAME.items(): cmap[ord(a)] = 'u%X.o' % ord(b)
marks = {}
for c, m in data['marks'].items(): n = 'm%X' % ord(c); add(n, m['c'], 0); cmap[ord(c)] = n; marks[n] = m['low']
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(adv)
fb.setupHorizontalHeader(ascent=930, descent=-290); fb.setupNameTable({'familyName': 'Hik Hand Persian', 'styleName': style})
fb.setupOS2(sTypoAscender=930, sTypoDescender=-290, usWinAscent=1100, usWinDescent=620, usWeightClass=css, sxHeight=500, sCapHeight=770); fb.setupPost()
A, B, C = (' '.join(g) for g in groups); G = data['glyphs']
def sub(form): return '\n'.join('sub %s by %s;' % (n[:-1] + 'o', n) for n in G if n.endswith('.' + form))
every = lambda n: '[' + ' '.join(alt(n, i) for i in range(3)) + ']'
spots = '\n'.join('pos base %s <anchor %d %d> mark @TOP <anchor %d %d> mark @LOW;' % (alt(n, i), *v['top'], *v['low']) for n, vs in G.items() for i, v in enumerate(vs))
# dots on the same side in two neighbours
BELOW, ABOVE = 'بپجچی', 'تثخنفقشغ'; near = ''
for side in (BELOW, ABOVE):
    has = lambda f: [n for n in ('u%X.%s' % (ord(c), f) for c in side) if n in G]; following = '[' + ' '.join(has('m') + has('n') + ([n for n in has('f') if side is ABOVE])) + ']'
    before = '[' + ' '.join(has('i') + has('j') + has('m') + has('n')) + ']'
    near += '\n'.join("sub %s' %s by %s;" % (n[:-1] + 'i', following, n) for n in has('j')) + '\n' + '\n'.join("sub %s %s' by %s;" % (before, n[:-1] + 'm', n) for n in has('n')) + '\n'
LA, LAF, MA, MAF = 'uFEFB.o', 'uFEFB.f', 'uFEF5.o', 'uFEF5.f'
fea = f"""languagesystem DFLT dflt; languagesystem arab dflt; languagesystem arab FAR;
@a=[{A}]; @b=[{B}]; @c=[{C}]; 
{''.join('markClass %s <anchor 0 0> @%s;' % (n, 'LOW' if low else 'TOP') + chr(10) for n, low in marks.items())}
feature init {{ {sub('i')} }} init;
feature medi {{ {sub('m')} }} medi;
feature fina {{ {sub('f')} }} fina;
feature rlig {{ sub u644.i u627.f by {LA}; sub u644.m u627.f by {LAF}; sub u644.i u622.f by {MA}; sub u644.m u622.f by {MAF}; }} rlig;
feature calt {{ lookup near {{ {near} }} near; lookup one {{ sub @a @a' by @b; }} one; lookup two {{ sub @b @b' by @c; sub @b @a' by @c; }} two; }} calt;
feature kern {{ lookupflag IgnoreMarks; {chr(10).join('enum pos %s %s <%d 0 %d 0>;' % (every(a), every(b), v, v) if False else 'pos %s %s <%d 0 %d 0>;' % (every(a), every(b), v, v) for a, b, v in data['kern'])} }} kern;
feature mark {{ {spots} }} mark;
table GDEF {{ GlyphClassDef [@a @b @c bar], , [{' '.join(marks)}], ; }} GDEF;"""
addOpenTypeFeaturesFromString(fb.font, fea)
for g in fb.font['glyf'].glyphs.values():
    if g.numberOfContours > 0: g.flags[0] |= 0x40
fb.font.flavor = 'woff2'; fb.save(out); print(out, os.path.getsize(out), len(order), 'glyphs')
