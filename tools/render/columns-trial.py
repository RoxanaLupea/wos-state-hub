"""Pictures of the Calendar on a trial number of columns, with the columns drawn, without changing the site.

    RENDER_USER_ID=... RENDER_TIME=2026-12-08T14:30:00Z python3 tools/render/columns-trial.py BUILD_FOLDER OUT 1+12+4+1 laptop-100,monitor [DESIGN_WIDTH]

DESIGN_WIDTH, in rem, is the window width the computer design is drawn at, for the size rule (the site's: 101): a
narrower window shows everything smaller, to fit. Her laptop's window is 116.5rem wide (1864px at 16px).
TOP_BAR=fixed in the environment keeps the top bar at its laptop size (1rem = 16px) on every screen, while the page
under it follows the size rule; the pictures' names then end in -bar-fixed.
OPEN_PAGE=transfers opens that section first (the pictures then show it in place of the Calendar).
TAB_LOGOS=1 opens every section once to collect its logo (window.__sectionLogos), for a trial that shows logos.
TRIAL_JS=FILE runs a script on the page before its pictures (top-bar-cutout-trial.js); TRIAL_NAME is added to the names.

The trial is written as Roxanne says it (8 Dec): edge + main area + side panel + edge, in columns that run across the
whole window with the frame's gap between them. Each screen gives two pictures: with the columns drawn and without.
The Calendar shows the alliance events (her, 8 Dec: "the state events don't show us enough").
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site, click

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1),
           'small-laptop': (1366, 650, 1), 'tablet': (1024, 700, 2)}
build, out, split = sys.argv[1], sys.argv[2], sys.argv[3]
screens = sys.argv[4].split(',') if len(sys.argv) > 4 else ['laptop-100']
edge_columns, main_columns, side_columns, _ = [int(part) for part in split.split('+')]
all_columns = 2 * edge_columns + main_columns + side_columns
# The frame's tokens (src/ui/tokens.css) for this trial: one column from the window's width, the page between the edges.
TRIAL = f"""@media (min-width: 1000px) {{ :root {{
  --columns-count: {main_columns + side_columns}; --main-columns: {main_columns}; --edge-columns: {edge_columns};
  --column: calc((100vw - {all_columns - 1} * var(--gutter)) / {all_columns});
  --container: calc(100vw - {2 * edge_columns} * var(--column) - {2 * edge_columns - 1} * var(--gutter));
  --main-area: calc(var(--column) * {main_columns} + var(--gutter) * {main_columns - 1});
  --side-panel: calc(var(--column) * {side_columns} + var(--gutter) * {side_columns - 1}); }} }}"""
design_width = sys.argv[5] if len(sys.argv) > 5 else ''
if design_width:
    TRIAL += (f' @media (min-width: 1000px) and (max-width: 2199px) {{ html {{ font-size: min(1rem, calc(100vw / {design_width}),'
              ' calc(100vh / 46.25)) !important; } }')
overlay = open(os.path.join(os.path.dirname(__file__), 'columns-overlay.js')).read()
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8883)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen in screens:
        page = open_site(browser, 8883, *SCREENS[screen])
        # Only the alliance events.
        click(page, '[data-filters-open]')
        for category in page.evaluate("Array.from(document.querySelectorAll('.filter-switch')).map(s => s.dataset.category)"):
            switch = f'.filter-switch[data-category="{category}"]'
            if page.evaluate(f"document.querySelector('{switch}').classList.contains('on')") != (category == 'alliance'):
                click(page, switch)
        click(page, '[data-filters-close]')
        page.add_style_tag(content=TRIAL)
        if os.environ.get('TOP_BAR') == 'fixed':
            page.evaluate("document.querySelector('.top-bar').style.zoom = 16 / parseFloat(getComputedStyle(document.documentElement).fontSize)")
        # The calendar places its bars from what it measures: let it measure the trial frame.
        page.evaluate("window.dispatchEvent(new Event('resize'))")
        page.wait_for_timeout(1200); page.clock.run_for(1500)
        name = f'calendar-{split}-{screen}' + (f'-design-{design_width}' if design_width else '') + ('-bar-fixed' if os.environ.get('TOP_BAR') == 'fixed' else '')
        if os.environ.get('TAB_LOGOS'):
            logos = {}
            for section in page.evaluate("Array.from(document.querySelectorAll('.main-nav .nav-tab')).map(tab => tab.dataset.page)"):
                click(page, f'.main-nav .nav-tab[data-page="{section}"]')
                logos[section] = page.evaluate("(document.querySelector('.main-nav .nav-tab[aria-current=\"page\"] .event-icon') || {}).src || ''")
            click(page, '.main-nav .nav-tab[data-page="calendar"]')
            page.wait_for_timeout(800); page.clock.run_for(1000)
            page.evaluate(f"window.__sectionLogos = {logos!r}")
            print('logos:', ', '.join(f"{section} {'yes' if src else 'none'}" for section, src in logos.items()))
        if os.environ.get('OPEN_PAGE'):
            click(page, f'.main-nav .nav-tab[data-page="{os.environ["OPEN_PAGE"]}"]')
            page.wait_for_timeout(800); page.clock.run_for(1000)
            name += '-' + os.environ['OPEN_PAGE']
        if os.environ.get('TRIAL_JS'):
            page.evaluate(open(os.environ['TRIAL_JS']).read())
            page.wait_for_timeout(300)
            name += '-' + os.environ.get('TRIAL_NAME', 'trial')
        page.screenshot(path=f'{out}/{name}-plain.png')
        page.evaluate(overlay)
        size = page.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)")
        print(screen, f'1rem {size}px', page.evaluate('window.__columnsOverlay'))
        page.screenshot(path=f'{out}/{name}.png')
        page.close()
    browser.close()
