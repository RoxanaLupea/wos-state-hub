"""Measures, without a picture, how wide each part of a page is on the phone (384 wide), to find what does not use the
phone's width. Prints one line per element: its class, left edge, width and right edge in CSS pixels.
    RENDER_TIME=... RENDER_USER_ID=... python3 tools/render/phone-widths.py BUILD_FOLDER 'CLICK_SELECTOR;CLICK_SELECTOR' 'CSS_SELECTOR'
Example (Frostdragon Tyrant's Schedule):
    python3 tools/render/phone-widths.py /tmp/rb '[data-page="event"];[data-sub-page="schedule"]' '.ts-page, .ts-schedule, .ts-line, .ts-phase'
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site, click

folder, clicks, selector = sys.argv[1], sys.argv[2], sys.argv[3]
port = 8791
shoot.serve(folder, port)
with sync_playwright() as p:
    browser = p.chromium.launch()
    pg = open_site(browser, port, 384, 832, 2.8125)
    for one in [c for c in clicks.split(';') if c]:
        click(pg, one)
    rows = pg.evaluate("""sel => { const seen = new Set(); return Array.from(document.querySelectorAll(sel)).map(el => {
        const r = el.getBoundingClientRect(); const key = el.className + Math.round(r.width); if (seen.has(key)) return null; seen.add(key);
        return `${String(el.className).slice(0, 40).padEnd(40)} left ${Math.round(r.left)}  width ${Math.round(r.width)}  right ${Math.round(r.right)}`; })
        .filter(Boolean); }""", selector)
    print('window width', pg.evaluate('innerWidth'), '| page scroll width', pg.evaluate('document.documentElement.scrollWidth'))
    for row in rows[:25]:
        print(row)
    browser.close()
