"""Renders every section and page of the site at one screen size, twice: as the site is, and with every page-width
cap lifted (full width), and puts each pair side by side in OUT/<section>-<page>.png. It also prints how much text each
page shows, so pages with no data in the copy can be spotted.

Usage: python3 tools/render/all-pages.py BUILD_FOLDER OUT [WIDTH HEIGHT]
Sign in as the made-up player first: python3 tools/render/add-test-player.py, and set RENDER_USER_ID to its id.
"""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from PIL import Image
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
width, height = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1864, 950)
os.makedirs(out, exist_ok=True)

# Every page-width cap in the styles, lifted.
FULL_WIDTH = ('.app, .work-page, .work-page.bt-page, .inv.work-page, .pp, .inv.att .att-list, .admin-page '
              '{ max-width: none !important; }')

shoot.serve(build, 8820)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = open_site(browser, 8820, width, height, 1)
    sections = page.evaluate("Array.from(document.querySelectorAll('.main-nav [data-page]')).map(b => b.dataset.page)")
    sections += ['player']
    for section in sections:
        click(page, f'[data-page="{section}"]')
        subs = page.evaluate("Array.from(document.querySelectorAll('.section-nav [data-sub-page]')).map(b => b.dataset.subPage)") or ['']
        for sub in subs:
            if sub:
                click(page, f'[data-sub-page="{sub}"]')
            page.wait_for_timeout(600); page.clock.run_for(1000)
            name = f'{section}-{sub}' if sub else section
            text = page.evaluate("document.querySelector('main') ? document.querySelector('main').innerText.length : 0")
            page.screenshot(path=f'{out}/{name}-now.png')
            page.add_style_tag(content=FULL_WIDTH); page.wait_for_timeout(300)
            page.screenshot(path=f'{out}/{name}-full.png')
            # The page is drawn again on the next tap, which drops the lifted caps.
            now, full = Image.open(f'{out}/{name}-now.png'), Image.open(f'{out}/{name}-full.png')
            pair = Image.new('RGB', (now.width * 2 + 40, now.height), (255, 255, 255))
            pair.paste(now, (0, 0)); pair.paste(full, (now.width + 40, 0))
            pair.save(f'{out}/{name}.png')
            os.remove(f'{out}/{name}-now.png'); os.remove(f'{out}/{name}-full.png')
            print(f'{name}: {text} characters')
            click(page, f'[data-page="{section}"]')
    browser.close()
