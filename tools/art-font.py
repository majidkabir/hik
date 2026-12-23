"""Called by art-font.mjs: outlines on stdin, a woff2 out."""
import json, sys, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
out, style, css = sys.argv[1], sys.argv[2], int(sys.argv[3]); data = json.load(sys.stdin)
order, cmap, glyphs, adv, groups = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {'.notdef': (500, 0), 'space': (250, 0)}, ([], [], [])
for n in order: glyphs[n] = TTGlyphPen(None).glyph()
for ch, versions in data.items():
    base = 'u%04X' % ord(ch); cmap[ord(ch)] = base
    for i, v in enumerate(versions):
        name = base + ('' if i == 0 else '.alt%d' % i); pen = TTGlyphPen(None)
        for c in v['c']:
            pen.moveTo(tuple(c[0])); [pen.lineTo(tuple(p)) for p in c[1:]]; pen.closePath()
        g = pen.glyph(); glyphs[name] = g; order.append(name); groups[i].append(name)
        g.recalcBounds(None) if False else None
        adv[name] = (v['adv'], min(p[0] for c in v['c'] for p in c))
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(adv)
fb.setupHorizontalHeader(ascent=930, descent=-290); fb.setupNameTable({'familyName': 'Hik Hand', 'styleName': style})
fb.setupOS2(sTypoAscender=930, sTypoDescender=-290, usWinAscent=1010, usWinDescent=300, usWeightClass=css, sxHeight=500, sCapHeight=770); fb.setupPost()
A, B, C = (' '.join(g) for g in groups)  # no two neighbours are the same drawing
addOpenTypeFeaturesFromString(fb.font, f"""@a=[{A}]; @b=[{B}]; @c=[{C}]; @any=[@a @b @c];
feature calt {{ lookup one {{ sub @a @a' by @b; }} one; lookup two {{ sub @b @b' by @c; sub @b @a' by @c; }} two; }} calt;""")
for g in fb.font['glyf'].glyphs.values():
    if g.numberOfContours > 0: g.flags[0] |= 0x40
fb.font.flavor = 'woff2'; fb.save(out); print(out, os.path.getsize(out), len(order), 'glyphs')
