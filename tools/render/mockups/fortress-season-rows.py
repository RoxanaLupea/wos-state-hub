"""Mockup (Roxanne, 8 Dec): Fortress Season with each building on one line, "Fort1 | TAG | Reward | TAG | Reward and so
on", the alliance before its reward in each phase; and the sizes as designed at her laptop at 125%, not growing on a
bigger screen ("the fonts are too big on the big monitor, tiles too"; "our previous choice to make everything bigger
for a bigger resolution might have been not good"). Drawn over the built page in a copy; nothing in the repo changes.

    RENDER_USER_ID=... python3 tools/render/mockups/fortress-season-rows.py BUILD_FOLDER OUT [laptop-100,monitor]
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
CSS = """
  /* No growing: the panels stay at the size drawn at her laptop at 125%. */
  .season-merge > .fp-side { zoom: 1 !important; }
  /* One line a building: in each phase the alliance, then its reward. */
  .fp .fort-grid .fort-spot { flex-direction: row !important; justify-content: center; align-items: center; gap: 6px !important; }
  .fp .fort-grid .fort-spot .fort-spot-tag { order: 0; }
  .fp .fort-grid .fort-spot .fort-reward { order: 1; }
  .fp .fort-grid td { padding: 4px 0 !important; }
"""

build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-100', 'monitor']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8891)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8891, *SCREENS[name])
        pg.wait_for_timeout(1500)
        pg.click('.main-nav .nav-tab[data-page="fortress"]'); pg.wait_for_timeout(500)
        pg.click('.section-tab[data-sub-page="season"]'); pg.wait_for_timeout(1200)
        pg.add_style_tag(content=CSS); pg.wait_for_timeout(500)
        path = f'{out}/season-rows-{name}.png'
        pg.screenshot(path=path)
        print(path)
        pg.close()
    browser.close()
