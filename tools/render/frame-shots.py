"""Full-screen pictures of pages in the frame, one per page and screen.

    RENDER_USER_ID=... python3 tools/render/frame-shots.py BUILD_FOLDER OUT 'calendar/,transfers/timeline' [laptop-100,monitor] [TRIAL.css] [TRIAL.js]

Screens: phone (384 x 832 at 2.8125), laptop-125 (1480 x 740 at 1.25), laptop-100 (her laptop's window, 1864 x 950),
monitor (2480 x 1300), monitor-step (the monitor with every size one step bigger, x 1.25; only for trials, the
site's own size rule does this now), small-laptop (1366 x 650), tablet (1024 x 700 at 2).
TRIAL.css is added to the page after it opens, to try a layout without changing the site (bootstrap-frame-trial.css);
TRIAL.js runs on each page before its picture (bootstrap-look-trial.js).
RENDER_TIME sets the clock (page.py), for example 2026-12-08T13:00:00Z.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'phone': (384, 832, 2.8125), 'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1),
           'monitor-step': (1984, 1040, 1.25), 'small-laptop': (1366, 650, 1), 'tablet': (1024, 700, 2)}
build, out, pages = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
screens = sys.argv[4].split(',') if len(sys.argv) > 4 else ['laptop-100']
trial_css = open(sys.argv[5]).read() if len(sys.argv) > 5 else ''
trial_js = open(sys.argv[6]).read() if len(sys.argv) > 6 else ''
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8879)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8879, *SCREENS[name])
        pg.wait_for_timeout(1500)
        if trial_css:
            pg.add_style_tag(content=trial_css)
        for wanted in pages:
            section, sub = wanted.split('/')
            pg.click(f'.main-nav .nav-tab[data-page="{section}"]'); pg.wait_for_timeout(600)
            if sub:
                pg.click(f'.section-tab[data-sub-page="{sub}"]')
            pg.wait_for_timeout(1200)
            if trial_js:
                pg.evaluate(trial_js)
                pg.wait_for_timeout(500)
            path = f'{out}/{section}-{sub or "page"}-{name}.png'
            pg.screenshot(path=path)
            print(path)
        pg.close()
    browser.close()
