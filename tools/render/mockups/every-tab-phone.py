# Every tab of the festival's panel on the phone, whole page, numbered in the order she meets them.
exec(open('/home/claude/wos-state-hub/tools/render/mockups/harvest-icon-tabs.py').read().split("shoot.serve(")[0])
import os
os.makedirs('/tmp/hf-mock/every', exist_ok=True)
TABS = ['timeline', 'pack']
for part, subs in [('harvest-menu', 'rules rewards'), ('harvest-gourmet-rally', 'rules rewards'),
                   ('kasias-wish-house', 'rules wish pack missions merchant'), ('king-of-the-meadows', 'rules rewards'),
                   ('harvest-fertile-symphony', 'rules rewards missions'), ('harvest-top-up', 'rules rewards'),
                   ('harvest-gourmet-quest', 'rules'), ('harvest-feast', 'rules')]:
    TABS += [f'part:{part}|{sub}' for sub in subs.split()]
w, h, s = SCREENS['phone']
shoot.serve('/tmp/rb', 8803)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for number, tab in enumerate(TABS, 1):
        pg = page.open_site(browser, 8803, w, h, s)
        pg.evaluate(OPEN, KEY); pg.clock.run_for(1500)
        if tab != 'timeline':
            if '|' in tab: page.click(pg, f'.event-page .part-tab[data-info-tab="{tab.split("|")[0]}"]')
            page.click(pg, f'.event-page [data-info-tab="{tab}"]')
        name = tab.replace('part:', '').replace('harvest-', '').replace('|', '-')
        # The panel scrolls inside itself: make the screen as tall as everything that scrolls, so nothing is cut.
        extra = pg.evaluate("""() => Array.from(document.querySelectorAll('*')).filter(el => {
            const style = getComputedStyle(el); return /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 2; })
          .reduce((sum, el) => sum + el.scrollHeight - el.clientHeight, 0)""")
        if extra: pg.set_viewport_size({'width': w, 'height': h + extra}); pg.clock.run_for(500)
        pg.screenshot(path=f'/tmp/hf-mock/every/{number:02d}-{name}.png')
        print(number, name, h + extra)
        pg.close()
    browser.close()
