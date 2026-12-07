"""Prints where each page's first tab and its content start, at one screen size, to check that every page's tabs and
content start in the same spot (Roxanne, 7 Dec: "We said all the tabs will show in the same spot").

Usage: python3 tools/render/measure-tabs.py BUILD_FOLDER [WIDTH HEIGHT]
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

width, height = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1864, 950)
shoot.serve(sys.argv[1], 8821)
MEASURE = """(() => {
  const box = selector => { const e = document.querySelector(selector); if (!e) return null; const b = e.getBoundingClientRect();
    return [Math.round(b.left), Math.round(b.top), Math.round(b.right)]; };
  const main = document.querySelector('main');
  // The first thing drawn after the tabs row: where the page's content starts.
  const after = main && Array.from(main.children).find(child => !child.matches('.section-nav, .toolbar'));
  const content = after ? after.getBoundingClientRect() : null;
  return { brand: box('.brand'), tab: box('.section-nav .section-tab, .toolbar .step-head'),
           content: content ? [Math.round(content.left), Math.round(content.top), Math.round(content.right)] : null };
})()"""
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = open_site(browser, 8821, width, height, 1)
    sections = page.evaluate("Array.from(document.querySelectorAll('.main-nav [data-page]')).map(b => b.dataset.page)")
    for section in sections + ['player']:
        click(page, f'[data-page="{section}"]')
        subs = page.evaluate("Array.from(document.querySelectorAll('.section-nav [data-sub-page]')).map(b => b.dataset.subPage)") or ['']
        for sub in subs:
            if sub:
                click(page, f'[data-sub-page="{sub}"]')
            print(f'{section}-{sub}'.rstrip('-'), page.evaluate(MEASURE))
    browser.close()
