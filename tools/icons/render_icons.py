"""Renders the PNG icons from the vector logo files in public/icons (run trace_logo.py first).
Usage: python3 tools/icons/render_icons.py
iPhone: the light logo on the site's page colour (her ask, 3 Dec). Tab fallback PNGs: the dark fox, transparent.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ICONS = Path(__file__).resolve().parents[2] / 'public' / 'icons'
PAGE = '#0C1220'

def shot(browser, svg_name, size, out, background=None, inner=1.0):
    svg = (ICONS / svg_name).read_text()
    k = round(size * inner)
    back = f'background:{background};' if background else ''
    html = (f'<html><body style="margin:0;{back}width:{size}px;height:{size}px;display:flex;'
            f'align-items:center;justify-content:center">'
            + svg.replace('<svg ', f'<svg width="{k}" height="{k}" ', 1) + '</body></html>')
    page = browser.new_page(viewport={'width': size, 'height': size})
    page.set_content(html)
    page.screenshot(path=str(ICONS / out), omit_background=background is None)
    page.close()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    shot(browser, 'logo-light.svg', 180, 'apple-touch-icon.png', PAGE, 0.8)
    shot(browser, 'fox-dark.svg', 32, 'favicon-32.png')
    shot(browser, 'fox-dark.svg', 48, 'favicon-48.png')
    browser.close()
print('rendered')
