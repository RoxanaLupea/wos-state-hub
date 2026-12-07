"""Measures the rows under the top bar (tabs row, title row) and everything in them, and the arrows, on the pages given.

    RENDER_USER_ID=... python3 tools/render/row-audit.py BUILD_FOLDER 'calendar/,transfers/timeline' [laptop-125,monitor]

Prints, per page and screen, in rem of that screen: the edge, the rows' top and height, and each item's left, right,
height and font size, so the frame's rules (layout.md) can be checked in code before any picture.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}

MEASURE = """() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const r = (value) => Math.round(value / rem * 100) / 100;
  const lines = [];
  const page = document.querySelector('main.page');
  lines.push(`1rem ${rem.toFixed(1)}px, window ${innerWidth}, page padding ${r(parseFloat(getComputedStyle(page).paddingLeft))}`);
  const rows = [['tabs', '.section-side'], ['title', '.page > .toolbar, .inv .lhead, .fp-head']];
  for (const [name, selector] of rows) {
    for (const row of Array.from(document.querySelectorAll(selector))) {
      const box = row.getBoundingClientRect(); if (box.height < 1) continue;
      lines.push(`${name} row: top ${r(box.top)} height ${r(box.height)} left ${r(box.left)} right ${r(innerWidth - box.right)}`);
      const items = Array.from(row.querySelectorAll('button, input, h1, h2, .period-title, .fp-title, .step-head'))
        .filter(el => el.getBoundingClientRect().width > 0);
      for (const el of items.slice(0, 16)) {
        const b = el.getBoundingClientRect(); const style = getComputedStyle(el);
        const text = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 18);
        lines.push(`  ${el.tagName.toLowerCase()}.${el.classList[0] || ''} "${text}" left ${r(b.left)} right ${r(innerWidth - b.right)}` +
          ` h ${r(b.height)} font ${r(parseFloat(style.fontSize))}`);
      }
    }
  }
  for (const el of Array.from(document.querySelectorAll('.step-arrow, .next-transfer-tab'))) {
    const b = el.getBoundingClientRect(); if (b.width < 1) continue;
    lines.push(`arrow ${el.className.split(' ')[0]} "${(el.getAttribute('aria-label') || el.textContent).trim().slice(0, 14)}"` +
      ` centre ${r(b.left + b.width / 2)},${r(b.top + b.height / 2)} size ${r(b.width)}x${r(b.height)}` +
      (el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)) ? '' : ' HIDDEN or covered'));
  }
  return lines.join('\\n');
}"""

build, pages = sys.argv[1], sys.argv[2].split(',')
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-125']
shoot.serve(build, 8872)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8872, *SCREENS[name])
        pg.wait_for_timeout(1500)
        for wanted in pages:
            section, sub = wanted.split('/')
            pg.click(f'.main-nav .nav-tab[data-page="{section}"]'); pg.wait_for_timeout(600)
            if sub:
                pg.click(f'.section-tab[data-sub-page="{sub}"]'); pg.wait_for_timeout(600)
            print(f'== {name} {wanted}\n' + pg.evaluate(MEASURE))
        pg.close()
    browser.close()
