"""Renders the calendar and Invites with the side panel taking 3, 4 or 5 of 12 grid columns, on the frame trial
(frame-trial.py), with the 12 columns drawn faintly over the page, one picture per split, page and screen, to choose
the split with Roxanne.

Usage: python3 tools/render/split-trial.py BUILD_FOLDER OUT
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
SCREENS = [('laptop-125', 1480, 740, 1.25), ('laptop-100', 1864, 950, 1), ('monitor', 2480, 1300, 1)]
PAGES = [('calendar', None, None), ('invites', 'transfers', 'invites')]
BASE = """
@media (min-width: 1000px) { html { font-size: min(calc(100vw / 92.5), calc(100vh / 46.25)); } }
html body .app, html body .work-page, html body .inv.work-page:not(.in-card *), html body .pp:where(:not(.in-card)) { max-width: none !important; }
html body .work-page, html body .inv.work-page:not(.in-card *) { margin-left: 0 !important; margin-right: 0 !important; }
html body .inv.work-page.inset:not(.in-card *) { padding-left: 0 !important; padding-right: 0 !important; }
@media (min-width: 1000px) {
  html body .side-column { flex-basis: 27.5rem !important; max-width: 27.5rem !important; }
  html body .inv .two:not(.in-card *) { grid-template-columns: minmax(0, 1fr) 27.5rem !important; column-gap: 1rem !important; }
  html body .predictions-page > .prediction-dates { margin: 0 !important; }
}
"""


def split(columns: int) -> str:
    # n of 12 columns, with a 1rem gap between columns.
    side = f'calc((100% - 11rem) * {columns} / 12 + {columns - 1}rem)'
    return BASE + f"""
@media (min-width: 1000px) {{
  html body .side-column {{ flex-basis: {side} !important; max-width: {side} !important; }}
  html body .inv .two:not(.in-card *) {{ grid-template-columns: minmax(0, 1fr) {side} !important; }}
  html body main.page {{ position: relative; }}
  html body main.page::after {{ content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 50;
    background: repeating-linear-gradient(to right, rgba(255, 255, 255, 0.07) 0 calc((100% - 11rem) / 12),
      transparent calc((100% - 11rem) / 12) calc((100% - 11rem) / 12 + 1rem)); }}
}}"""


shoot.serve(build, 8825)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, width, height, scale in SCREENS:
        for columns in (3, 4, 5):
            page = open_site(browser, 8825, width, height, scale)
            page.add_init_script("document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style');"
                                 f" s.textContent = {split(columns)!r}; document.head.append(s); }})")
            page.reload(); page.clock.run_for(3000); page.wait_for_selector('.calendar-panel', timeout=15000); page.clock.run_for(1500)
            for name, section, sub in PAGES:
                if section:
                    click(page, f'[data-page="{section}"]'); click(page, f'[data-sub-page="{sub}"]')
                page.evaluate("window.dispatchEvent(new Event('resize'))")
                page.wait_for_timeout(1500); page.clock.run_for(1000)
                page.screenshot(path=f'{out}/side-{columns}-of-12-{name}-{screen}.png')
            page.close()
    browser.close()
