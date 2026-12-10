"""Draw reward tiles with the site's own styles, without the database, to check a tile change.

Usage: python3 tools/render/tile-check.py OUT.png [ZOOM]
Tiles at the sizes the site uses (event rows, shops, packs, Prestige), each colour, short and long amounts.
ZOOM (default 4) enlarges the picture so a 1 px outline can be seen.
"""
import os, sys, tempfile, shutil
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out, zoom = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 4

items = ['advanced-teleporter', 'adventure-coin', 'advanced-wild-mark', 'alliance-banner-skin']
colours = ['grey', 'green', 'blue', 'purple', 'orange']
amounts = ['8K', 'Lv.13', '1.2M', '50', '999K']
sizes = [('event row', '2.75rem'), ('shop', '3.375rem'), ('pack', '4rem'), ('Prestige', '6.5rem')]

rows = []
for label, size in sizes:
    tiles = ''.join(
        f'<span class="reward-tile tile-{colours[i % 5]}" style="width:{size};height:{size}">'
        f'<img src="public/images/items/{items[i % 4]}.png">' +
        ('<span class="tile-top">1 hr(s)</span>' if i == 4 else '') +
        f'<span class="tile-qty">{amounts[i]}</span></span>'
        for i in range(5))
    rows.append(f'<div class="row"><b>{label}</b>{tiles}</div>')

page = f"""<!doctype html><html><head>
<link rel="stylesheet" href="src/ui/tokens.css"><link rel="stylesheet" href="src/ui/event-panel.css">
<style>body{{margin:0;padding:16px;background:#1b2140;font-family:Roboto,sans-serif;color:#fff}}
.row{{display:flex;align-items:center;gap:12px;margin-bottom:14px}} .row b{{width:80px;font-size:12px}}</style>
</head><body>{''.join(rows)}</body></html>"""

path = os.path.join(REPO, '_tile-check.html')
with open(path, 'w') as f:
    f.write(page)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        pg = browser.new_page(viewport={'width': 560, 'height': 420}, device_scale_factor=zoom)
        pg.goto('file://' + path)
        pg.wait_for_timeout(300)
        pg.screenshot(path=out, full_page=True)
        browser.close()
finally:
    os.remove(path)
print(out)
