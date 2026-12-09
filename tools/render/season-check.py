"""Checks the computer's Season: the whole table on screen, viewing and planning, and the drafts' drop-down.

    RENDER_USER_ID=<an owner> python3 tools/render/season-check.py BUILD OUT

For the laptop and the monitor it prints, viewing and then planning with a new draft open: how many of the 16 rows
show whole, where the first row starts (it must not move when planning), whether the title row overflows, and where the
places' pickers sit. Saves OUT/season-<screen>-<mode>.png.
"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8899)
READ = """() => { const names = Array.from(document.querySelectorAll('.fp-side.distribution th.fort-row-name')); const box = document.querySelector('.fp-side.distribution').getBoundingClientRect();
  const row = t => names.find(n => n.textContent.trim() === t).closest('tr').getBoundingClientRect(); const head = document.querySelector('.fp-head.distribution');
  const places = document.querySelector('.fp-places'); const pick = document.querySelector('.fp-draft-pick');
  return {rowsWhole: names.filter(n => n.closest('tr').getBoundingClientRect().bottom <= box.bottom + 0.5).length + ' of ' + names.length, firstRowTop: Math.round(row('F1').top),
    lastRowBottom: Math.round(row('SH4').bottom), boxBottom: Math.round(box.bottom), tile: Math.round(document.querySelector('.fp-side.distribution .reward-tile').getBoundingClientRect().width),
    titleRowOverflows: head.scrollWidth > head.clientWidth + 1, placesIn: places ? places.parentElement.className : null,
    draftPick: pick ? pick.textContent.trim() : null,
    acts: Array.from(document.querySelectorAll('.fp-head .row-word, .fp-head .quiet-word')).map(b => b.textContent.trim())}; }"""

def settle(pg):
    for _ in range(30):
        if pg.evaluate("() => Array.from(document.images).filter(i => i.offsetWidth && !i.complete).length") == 0: break
        time.sleep(0.3)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, width, height in [('laptop', 1864, 950), ('monitor', 2480, 1300)]:
        pg = open_site(browser, 8899, width, height, 1)
        click(pg, '.main-nav .nav-tab[data-page="fortress"]'); click(pg, '.section-tab[data-sub-page="season"]')
        settle(pg); print(name, 'viewing:', json.dumps(pg.evaluate(READ))); pg.screenshot(path=f'{out}/season-{name}-viewing.png')
        click(pg, '.fp-head .edit-button')
        print(name, 'planning, no draft:', json.dumps(pg.evaluate(READ)))
        click(pg, '[data-fort-draft-open]'); click(pg, '[data-fort-draft-choose="new"]'); pg.clock.run_for(800); pg.screenshot(); pg.clock.run_for(300)
        settle(pg); print(name, 'planning, new draft:', json.dumps(pg.evaluate(READ))); pg.screenshot(path=f'{out}/season-{name}-planning.png')
        click(pg, '[data-fort-draft-open]'); click(pg, '[data-fort-draft-choose=""]'); pg.clock.run_for(500); pg.screenshot()
        print(name, 'back to the season plan:', json.dumps(pg.evaluate(READ)['draftPick']))
        pg.close()
    browser.close()
