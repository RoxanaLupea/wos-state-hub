import os, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
import page as page_module
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True); shoot.serve('/tmp/rb', 8818)
def settle(pg):
    for _ in range(40):
        if pg.evaluate("[...document.images].filter(i => i.offsetParent).every(i => i.complete)"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(300)
def tyrant(pg):
    pg.evaluate("document.querySelector('.nav-tab[data-page=event]:not([data-event-pick=svs]):not([data-event-pick=hellfire])').click()"); pg.clock.run_for(2000)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, w, h, s in [('laptop', 1864, 950, 1), ('phone', 384, 832, 2.8125)]:
        os.environ['RENDER_TIME'] = '2026-12-18T11:30:00Z'; importlib = __import__('importlib'); importlib.reload(page_module)
        pg = page_module.open_site(b, 8818, w, h, s); tyrant(pg)
        pg.click('[data-ts-six="open"]'); pg.clock.run_for(800); settle(pg)
        pg.screenshot(path=f'{out}/{screen}-1-settings-open.png')
        print(screen, 'ticks:', pg.evaluate("[...document.querySelectorAll('.ts-six-ticks .filter-check')].map(b=>b.textContent+':'+b.getAttribute('aria-checked')+(b.disabled?'(off)':''))"))
        pg.click('.ts-six-ticks [data-ts-six^="tick|"]'); pg.clock.run_for(1500)
        print(screen, 'after tick:', pg.evaluate("[...document.querySelectorAll('.ts-six-ticks .filter-check')].map(b=>b.textContent+':'+b.getAttribute('aria-checked'))"))
        pg.mouse.click(5, h - 5); pg.clock.run_for(800); settle(pg)
        print(screen, 'panel open after outside click:', pg.evaluate("!!document.querySelector('.ts-six-panel')"))
        print(screen, 'eve text:', pg.evaluate("document.querySelector('.ts-chestpart')?.innerText.replace(/\\n/g,' | ')"))
        pg.screenshot(path=f'{out}/{screen}-2-level6-and-predictions-in-eve.png')
        pg.close()
        os.environ['RENDER_TIME'] = '2026-12-17T10:00:00Z'; importlib.reload(page_module)
        pg = page_module.open_site(b, 8818, w, h, s); tyrant(pg); settle(pg)
        print(screen, 'dispatch text:', pg.evaluate("document.querySelector('.ts-chestpart')?.innerText.replace(/\\n/g,' | ')"))
        pg.screenshot(path=f'{out}/{screen}-3-predictions-in-dispatch.png'); pg.close()
    b.close()
