from pathlib import Path
"""A picture of the SvS castle map alone, drawn by the site's own code from tools/render/castle-map/draft.json
(her 5 Dec map draft) with a few made-up names. Needs a build in /tmp/rb for the pictures (rebuild.sh).
    python3 tools/render/castle-map/shoot.py OUT.png [WIDTH]"""
import os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from playwright.sync_api import sync_playwright
import shoot

here = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['npx', '--yes', 'esbuild', os.path.join(here, 'preview.ts'), '--bundle', '--format=iife', '--loader:.css=empty', '--alias:@supabase/supabase-js=' + str(Path(__file__).resolve().parents[1] / 'supabase-stand-in.js'),
                '--define:import.meta.env.BASE_URL="./"', '--define:import.meta.env.VITE_SUPABASE_URL=""', '--define:import.meta.env.VITE_SUPABASE_ANON_KEY=""', '--outfile=/tmp/rb/castle-map-preview.js', '--log-level=warning'], check=True)
page_html = ('<!doctype html><html><head><link rel="stylesheet" href="main.css">'
  '<style>@font-face{font-family:Roboto;font-weight:100 900;font-stretch:75% 100%;src:url(fonts/roboto.ttf)}body{margin:0;background:#1b2033}body::before,body::after{display:none!important}#map{width:MAPWIDTHpx}</style></head><body><div id="map"></div>'
  '<script src="castle-map-preview.js"></script></body></html>')
width_for_page = int(sys.argv[2]) if len(sys.argv) > 2 else 1200
open('/tmp/rb/castle-map-preview.html', 'w').write(page_html.replace('MAPWIDTH', str(width_for_page)))
shoot.serve('/tmp/rb', 8881)
width = int(sys.argv[2]) if len(sys.argv) > 2 else 1200
# The window the map sits in (her laptop's by default), so the site's size rule gives the same rem as on her screen.
window = int(sys.argv[3]) if len(sys.argv) > 3 else 1864
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': window, 'height': 1500})
    page.on('pageerror', lambda error: print('page error:', error))
    page.goto('http://127.0.0.1:8881/castle-map-preview.html' + ('?view=' + sys.argv[4] if len(sys.argv) > 4 else '')); page.wait_for_timeout(1500)
    # The map's own styles as they are in the repo now, over the build's.
    page.add_style_tag(path=os.path.join(here, '..', '..', '..', 'src', 'ui', 'battle-map.css')); page.wait_for_timeout(300)
    page.evaluate("window.dispatchEvent(new Event('resize'))"); page.wait_for_timeout(300)
    print('at the line:', page.evaluate("document.elementsFromPoint(10, 35).map(e => e.tagName + '.' + (e.getAttribute('class') || '') + (e.id ? '#' + e.id : '')).slice(0, 4)"))
    print('before/after on html, body:', page.evaluate("['html','body'].map(t => getComputedStyle(document.querySelector(t), '::before').content + ' / ' + getComputedStyle(document.querySelector(t), '::after').content + ' ' + getComputedStyle(document.querySelector(t), '::after').top)"))
    # Each name's box against its spot's diamond: names that reach outside their spots.
    print('names outside their spots:', page.evaluate('''() => {
      const svg = document.querySelector('svg.bt-castle-map'); const out = [];
      for (const text of Array.from(svg.querySelectorAll('text.bt-spot-name'))) {
        const box = text.getBBox(); const x = Number(text.getAttribute('x'));
        const centreY = box.y + box.height / 2; const w = 104, h = 104 / 1.56;
        // The diamond's half width at the box's top and bottom edges.
        const half = dy => (w / 2) * (1 - 2 * Math.abs(dy) / h);
        const inside = box.width / 2 <= half(box.y - centreY) && box.width / 2 <= half(box.y + box.height - centreY);
        if (!inside) out.push(text.textContent + ' ' + Math.round(box.width) + 'x' + Math.round(box.height));
      }
      return out; }'''))
    page.locator('#map').screenshot(path=sys.argv[1]); print(sys.argv[1])
    browser.close()
