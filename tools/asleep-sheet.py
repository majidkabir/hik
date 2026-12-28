"""Pictures of the sleepers.  PORT=5311 python3 tools/asleep-sheet.py out.png "by=all&ink=pale" ["..." more, side by side]"""
import sys, os
from io import BytesIO
from playwright.sync_api import sync_playwright
from PIL import Image
out, sheets, ims = sys.argv[1], sys.argv[2:], []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print(m.text) if m.type == 'log' else None)
    for s in sheets:
        pg.goto(f"http://127.0.0.1:{os.environ.get('PORT', '5199')}/tools/asleep-sheet.html?{s}"); pg.wait_for_function('window.ready', timeout=20000)
        import base64; ims.append(Image.open(BytesIO(base64.b64decode(pg.evaluate("document.querySelector('canvas').toDataURL()").split(',')[1]))).convert('RGB'))
    b.close()
im = Image.new('RGB', (sum(i.width + 6 for i in ims), max(i.height for i in ims)), '#333'); x = 0
for i in ims: im.paste(i, (x, 0)); x += i.width + 6
im.save(out); print(im.size)
