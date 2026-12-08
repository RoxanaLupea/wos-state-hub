"""Mockup (Roxanne, 8 Dec): Fortress Season's spacing. Her words: "there's literally no spacing in between rows, and
too much in between for the season, help me out here, suggest a good way to display them". Two versions, drawn over the
built page while planning "4 alliances", in a copy; nothing in the repo changes.

  A  rows that breathe: more room between the rows and a thin line between buildings, as the totals' rows have; the
     phases keep their width.
  A  planning "4 alliances".
  B  with nothing published (rewards only): a compact table, each phase only as wide as its reward, the table in the
     middle, the same rows as A.

    RENDER_USER_ID=... python3 tools/render/mockups/fortress-season-spacing.py BUILD_FOLDER OUT [laptop-100]
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
ROWS = """
  .fp .fort-grid td { padding: 9px 0 !important; }
  .fp .fort-grid tbody tr + tr td, .fp .fort-grid tbody tr + tr th { border-top: 1px solid var(--glass-border); }
"""
VERSIONS = {
    # Forts on the left and strongholds on the right, an equal split (her, 8 Dec).
    'C-split': ROWS + """
  .season-merge.alone { grid-template-columns: minmax(0, 1fr) !important; }
  .season-merge > .fp-side.distribution { display: grid !important; grid-template-columns: 1fr 1fr; gap: var(--gutter);
    align-items: start; overflow: visible !important; }
  .fp-side.distribution > .fp { width: auto; }
  .fp .fort-grid { width: 100% !important; }
  .fp .fort-grid td, .fp .fort-grid thead th:not(.fp-corner) { padding-left: 4px !important; padding-right: 4px !important; }
  .fp .fort-grid .reward-tile { zoom: 0.92; }
""",
    'A-rows': ROWS,
    'B-compact': ROWS + """
  .season-merge.alone { grid-template-columns: max-content !important; justify-content: center !important; }
  .season-merge > .fp-side.distribution { align-items: center; }
  .fp .fort-grid col:not(.fp-name-column) { width: 84px !important; }
  .fp-side.distribution > .fp { width: max-content; }
  .fp .fort-grid { width: auto !important; }
  .fp .fort-grid td, .fp .fort-grid thead th:not(.fp-corner) { padding-left: 7px !important; padding-right: 7px !important; }
  .fp .fort-grid th.fort-row-name { padding-right: 10px !important; }
""",
}

build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-100']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8910)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        for version, css in VERSIONS.items():
            if len(sys.argv) > 4 and version not in sys.argv[4].split(','):
                continue
            pg = open_site(browser, 8910, *SCREENS[name])
            pg.wait_for_timeout(1500)
            pg.click('.main-nav .nav-tab[data-page="fortress"]'); pg.wait_for_timeout(500)
            pg.click('.section-tab[data-sub-page="season"]'); pg.wait_for_timeout(900)
            if version.startswith('A'):
                pg.click('[data-fort-plan="edit|"]'); pg.wait_for_timeout(400)
                pg.click('[data-fort-plan="open|1"]'); pg.wait_for_timeout(600)
            pg.add_style_tag(content=css); pg.wait_for_timeout(400)
            path = f'{out}/Season-{version}-{name}.png'
            pg.screenshot(path=path)
            print(path)
            pg.close()
    browser.close()
