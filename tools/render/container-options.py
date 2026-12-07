"""Renders pages with a trial container, to choose the site's container (notes/standards/layout.md, rule 1): every
page's own width cap is lifted and one container decides, either a maximum width (centred beyond it) or none.
One picture per page, container and screen, never side by side (Roxanne, 7 Dec).

Usage: python3 tools/render/container-options.py BUILD_FOLDER OUT MAX_WIDTHS...   (a max width of 0 means none)
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

build, out, widths = sys.argv[1], sys.argv[2], [int(w) for w in sys.argv[3:]]
os.makedirs(out, exist_ok=True)
SCREENS = [('laptop-125', 1480, 740, 1.25), ('laptop-100', 1864, 950, 1), ('monitor', 2480, 1300, 1)]
PAGES = [('calendar', None, None), ('timeline', 'transfers', 'timeline'), ('invites', 'transfers', 'invites')]
NO_PAGE_CAPS = ('html body .app, html body .work-page, html body .inv.work-page:not(.in-card *), '
                'html body .pp:where(:not(.in-card)) { max-width: none !important; } '
                'html body .work-page, html body .inv.work-page:not(.in-card *) { margin-left: 0 !important; margin-right: 0 !important; }')


def container(max_width: int) -> str:
    if not max_width:
        return NO_PAGE_CAPS
    return NO_PAGE_CAPS + (f' html body .app > .top-bar, html body .app > main.page {{ width: 100%; max-width: {max_width}px !important;'
                           ' margin-left: auto !important; margin-right: auto !important; box-sizing: border-box; }')


shoot.serve(build, 8822)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, width, height, scale in SCREENS:
        for max_width in widths:
            page = open_site(browser, 8822, width, height, scale)
            page.add_init_script(f"document.addEventListener('DOMContentLoaded', () => {{ const s = document.createElement('style');"
                                 f" s.textContent = {container(max_width)!r}; document.head.append(s); }})")
            page.reload(); page.clock.run_for(3000); page.wait_for_selector('.calendar-panel', timeout=15000); page.clock.run_for(1500)
            for name, section, sub in PAGES:
                if section:
                    click(page, f'[data-page="{section}"]'); click(page, f'[data-sub-page="{sub}"]')
                # The calendar places its bars from what it measures: let it measure the trial container.
                page.evaluate("window.dispatchEvent(new Event('resize'))")
                page.wait_for_timeout(1200); page.clock.run_for(1000)
                label = f'max-{max_width}' if max_width else 'no-max'
                page.screenshot(path=f'{out}/{name}-{screen}-{label}.png')
            page.close()
    browser.close()
