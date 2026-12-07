"""Renders pages with a trial of the layout frame (notes/standards/layout.md) on top of the branch's code, one picture
per page and screen, never side by side, to decide the frame with Roxanne. The trial (7 Dec):
  - sizes grow with the screen from her laptop at 125% (1480 x 740 window = 1rem of 16px), so every screen looks like
    the calendar she liked there, by width or height, whichever is tighter;
  - no maximum width: every page uses the whole window with the same margins, like the top bar she liked;
  - one main area plus side panel template: Invites' card is as wide as the calendar's side panel, with the same gap;
  - the Transfers Timeline without the side spaces added on 7 Dec.

Usage: python3 tools/render/frame-trial.py BUILD_FOLDER OUT
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
SCREENS = [('phone', 384, 832, 2.8125), ('laptop-125', 1480, 740, 1.25), ('laptop-100', 1864, 950, 1), ('monitor', 2480, 1300, 1)]
PAGES = [('calendar', None, None), ('timeline', 'transfers', 'timeline'), ('invites', 'transfers', 'invites')]
TRIAL = """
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

shoot.serve(build, 8823)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, width, height, scale in SCREENS:
        page = open_site(browser, 8823, width, height, scale)
        page.add_init_script("document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style');"
                             f" s.textContent = {TRIAL!r}; document.head.append(s); }})")
        page.reload(); page.clock.run_for(3000); page.wait_for_selector('.calendar-panel', timeout=15000); page.clock.run_for(1500)
        for name, section, sub in PAGES:
            if section:
                click(page, f'[data-page="{section}"]'); click(page, f'[data-sub-page="{sub}"]')
            page.evaluate("window.dispatchEvent(new Event('resize'))")
            page.wait_for_timeout(1500); page.clock.run_for(1000)
            page.screenshot(path=f'{out}/{name}-{screen}.png')
        page.close()
    browser.close()
