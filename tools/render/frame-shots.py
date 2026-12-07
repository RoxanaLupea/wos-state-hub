"""Full-screen pictures of pages in the frame, one per page and screen.

    RENDER_USER_ID=... python3 tools/render/frame-shots.py BUILD_FOLDER OUT 'calendar/,transfers/timeline' [laptop-100,monitor]

Screens: laptop-125 (1480 x 740 at 1.25), laptop-100 (her laptop's window, 1864 x 950), monitor (2480 x 1300).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
build, out, pages = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
screens = sys.argv[4].split(',') if len(sys.argv) > 4 else ['laptop-100']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8879)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8879, *SCREENS[name])
        pg.wait_for_timeout(1500)
        for wanted in pages:
            section, sub = wanted.split('/')
            pg.click(f'.main-nav .nav-tab[data-page="{section}"]'); pg.wait_for_timeout(600)
            if sub:
                pg.click(f'.section-tab[data-sub-page="{sub}"]')
            pg.wait_for_timeout(1200)
            path = f'{out}/{section}-{sub or "page"}-{name}.png'
            pg.screenshot(path=path)
            print(path)
        pg.close()
    browser.close()
