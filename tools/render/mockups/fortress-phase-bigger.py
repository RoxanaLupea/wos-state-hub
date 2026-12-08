"""Mockup (Roxanne, 8 Dec): Fortress Phase cards bigger ("they're too small, i need them bigger"), shown with alliances
and changes of hands ("show me how it looks with alliances and swaps"). Drawn over the built page in a copy; the
copy's alliances are made up when nothing is published. Nothing in the repo changes.

    RENDER_USER_ID=... python3 tools/render/mockups/fortress-phase-bigger.py BUILD_FOLDER OUT [laptop-100,monitor]
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
CSS = """
  .fort-phase-card.before, .fort-phase-card.picked, .fort-phase-card.after { width: 540px !important; }
  .fort-phase-row .fort-spots { --tile-size: 64px !important; gap: 16px 14px !important; }
  .fort-phase-row .fort-board:not(.glass) { --pill-width: 40px !important; --pill-text: 12px !important; }
"""
build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-100']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8911)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8911, *SCREENS[name])
        pg.wait_for_timeout(1500)
        pg.click('.main-nav .nav-tab[data-page="fortress"]'); pg.wait_for_timeout(500)
        pg.click('.section-tab[data-sub-page="phase"]'); pg.wait_for_timeout(900)
        pg.add_style_tag(content=CSS); pg.wait_for_timeout(400)
        path = f'{out}/Phase-bigger-{name}.png'
        pg.screenshot(path=path)
        print(path)
        pg.close()
    browser.close()
