"""Opens every page and tab of the site as the signed-in player and lists, for each: how much text it shows,
whether it shows the "not built yet" plan, whether it sits on the 18 columns, and where its content starts and ends.

    RENDER_USER_ID=... RENDER_TIME=2026-12-12T15:00:00Z python3 tools/render/page-survey.py /tmp/rb [width height]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site
from playwright.sync_api import sync_playwright

build_folder = sys.argv[1]
width = int(sys.argv[2]) if len(sys.argv) > 2 else 1864
height = int(sys.argv[3]) if len(sys.argv) > 3 else 950
port = 8811
shoot.serve(build_folder, port)

MEASURE = """() => {
  const main = document.querySelector('main') || document.body;
  const text = (main.innerText || '').replace(/\\s+/g, ' ').trim();
  const style = getComputedStyle(document.documentElement);
  const column = parseFloat(style.getPropertyValue('--column')) || 0;
  let left = 1e9, right = 0;
  for (const element of Array.from(main.querySelectorAll('*'))) {
    const box = element.getBoundingClientRect();
    if (box.width < 4 || box.height < 4 || box.width > innerWidth - 2) continue;
    left = Math.min(left, box.left); right = Math.max(right, box.right);
  }
  return { characters: text.length, start: text.slice(0, 70), plan: !!main.querySelector('.page-plan'),
           column: style.getPropertyValue('--column').trim().slice(0, 30), left: Math.round(left), right: Math.round(right) };
}"""

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = open_site(browser, port, width, height, 1)
    pg.wait_for_timeout(1500)
    pages = pg.eval_on_selector_all('.nav-tab[data-page]', 'tabs => tabs.map(tab => tab.dataset.page)')
    seen = set()
    for page_id in pages:
        if page_id in seen: continue
        seen.add(page_id)
        pg.eval_on_selector(f'.nav-tab[data-page="{page_id}"]', 'tab => tab.click()'); pg.wait_for_timeout(900)
        subs = pg.eval_on_selector_all('.section-tab[data-sub-page]',
            'tabs => tabs.filter(tab => tab.offsetParent).map(tab => tab.dataset.subPage)') or ['']
        for sub in subs:
            if sub:
                pg.eval_on_selector(f'.section-tab[data-sub-page="{sub}"]', 'tab => tab.click()'); pg.wait_for_timeout(900)
            found = pg.evaluate(MEASURE)
            print(f"{page_id}/{sub or '-'}: {found['characters']} chars, plan={found['plan']}, column={found['column']}, "
                  f"content {found['left']}-{found['right']} | {found['start']}")
    browser.close()
