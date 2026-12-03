"""Renders the PNG icons from the vector logo files in public/icons (run trace_logo.py, then mesh_logo.py, first).
Usage: python3 tools/icons/render_icons.py
- iPhone and Android: the light colour logo on the page background as on the page, with its glows (her ask, 3 Dec).
  The background is read from src/ui/tokens.css, so it is the page's own and changes with it.
- Tab fallback PNGs, for browsers that cannot show favicon.svg: the dark colour fox, transparent.
"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ICONS = ROOT / 'public' / 'icons'
TOKENS = re.search(r':root\s*\{.*?\n\}', (ROOT / 'src' / 'ui' / 'tokens.css').read_text(), re.S).group(0)
PAGE = 'background-color:var(--page-color);background-image:var(--page-background);'


def shot(browser, svg_name, size, out, on_page=False, inner=1.0):
    """Draws one icon: the logo at `inner` of the icon's width, centred, on the page background or transparent."""
    svg = (ICONS / svg_name).read_text()
    k = round(size * inner)
    back = PAGE if on_page else ''
    html = (f'<html><head><style>{TOKENS}</style></head>'
            f'<body style="margin:0;{back}width:{size}px;height:{size}px;display:flex;'
            f'align-items:center;justify-content:center">'
            + svg.replace('<svg ', f'<svg width="{k}" height="{k}" ', 1) + '</body></html>')
    page = browser.new_page(viewport={'width': size, 'height': size})
    page.set_content(html)
    page.screenshot(path=str(ICONS / out), omit_background=not on_page)
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    shot(browser, 'logo-colour-light.svg', 180, 'apple-touch-icon.png', True, 0.8)     # iPhone home screen
    shot(browser, 'logo-colour-light.svg', 192, 'icon-192.png', True, 0.8)             # Android
    shot(browser, 'logo-colour-light.svg', 512, 'icon-512.png', True, 0.8)
    # Android may cut the icon to a circle: the logo stays inside the middle 80% circle it promises to keep
    shot(browser, 'logo-colour-light.svg', 512, 'maskable-512.png', True, 0.62)
    shot(browser, 'fox-colour-dark.svg', 32, 'favicon-32.png')
    shot(browser, 'fox-colour-dark.svg', 48, 'favicon-48.png')
    browser.close()
print('rendered')
