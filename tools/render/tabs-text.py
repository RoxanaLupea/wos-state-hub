# Opens one event and prints, for every tab and every part's tab, its length, tile count and first words, plus any page
# error: a text-only check that each tab renders, with no screenshot (Christmas, 4 Dec).
#   RENDER_TIME=2026-12-23T10:00:00Z python3 tools/render/tabs-text.py "sp-christmas-yearly|2026-12-22"
# Run from the repo root after rebuild.sh /tmp/rb.
import json, sys
sys.path.insert(0, 'tools/render')
import page, shoot
from playwright.sync_api import sync_playwright
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
shoot.serve('/tmp/rb', 8801)
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8801, 384, 832, 1)
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errors.append(m.text))
    pg.clock.run_for(3000)
    pg.evaluate(OPEN, sys.argv[1]); pg.clock.run_for(1500)
    print('HEAD', pg.evaluate("() => document.querySelector('.event-page-head')?.innerText.replace(/\\n/g,' | ')"))
    tiles = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .part-tab')).map(t => t.getAttribute('data-info-tab'))")
    for tile in tiles:
        page.click(pg, f'.event-page .part-tab[data-info-tab="{tile}"]'); pg.clock.run_for(600)
        subs = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .info-tabs:not(.part-tabs):not(.leaf-days) .info-tab')).map(t => t.getAttribute('data-info-tab'))") or ['']
        for sub in subs:
            if sub: page.click(pg, f'.event-page .info-tab[data-info-tab="{sub}"]'); pg.clock.run_for(400)
            info = pg.evaluate("""() => { const b = document.querySelector('.event-page-body');
              return [b?.innerText.length, (b?.innerText||'').replace(/\\s+/g,' ').slice(0,110), b?.querySelectorAll('.reward-tile').length] }""")
            print(f'{tile:28} {sub:30} chars={info[0]} tiles={info[2]} :: {info[1]}')
print('ERRORS', errors[:5])
