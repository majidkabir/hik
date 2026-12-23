"""Draws store/icon-source.png (1536 px, see-through) with the art module.  Needs a dev server (npx vite).  Then: npm run icons -- --bg '#ffd23c'"""
import base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
port = sys.argv[1] if len(sys.argv) > 1 else '5173'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto(f'http://localhost:{port}/art.html?stickers=x', timeout=30000); g.wait_for_function('window.ready')
    d = g.evaluate("""async () => { const { createArt } = await import('/src/art/index.ts'), c = document.createElement('canvas'); c.width = c.height = 1536; createArt().sticker(c.getContext('2d'), 'icon-source', 1536); return c.toDataURL('image/png'); }"""); b.close()
(Path(__file__).resolve().parent.parent / 'store/icon-source.png').write_bytes(base64.b64decode(d.split(',')[1])); print('store/icon-source.png')
