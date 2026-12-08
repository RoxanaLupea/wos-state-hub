"""Opens Fortress Phase and reports the leads' buffs card: each lead's name width against its room, then a picture."""
import json, os, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright
out = sys.argv[1]
shoot.serve(os.environ.get('RENDER_BUILD', '/tmp/rb'), 8811)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, w, h, s in [('laptop', 1864, 950, 1), ('phone', 384, 832, 2.8125), ('monitor', 2560, 1300, 1)]:
        pg = page.open_site(browser, 8811, w, h, s)
        page.click(pg, '.main-nav .nav-tab[data-page="fortress"]')
        # RENDER_BACK=1 steps to the phase before: the one just fought, whose buffs are running out.
        if os.environ.get('RENDER_BACK'):
            page.click(pg, '[aria-label="Phase before"]')
        info = pg.evaluate("""() => {
          const card = document.querySelector('.lead-buffs');
          if (!card) return {card: null, tabs: Array.from(document.querySelectorAll('.section-tab')).map(t => t.textContent.trim())};
          const r = card.getBoundingClientRect();
          const cut = Array.from(card.querySelectorAll('.lb-lead .name, .lb-alliance, .lb-item, .lb-time')).filter(n => n.scrollWidth > n.clientWidth + 0.5)
            .map(n => [n.className, n.textContent, n.clientWidth, n.scrollWidth]);
          const lead = card.querySelector('.lb-lead').getBoundingClientRect();
          const body = card.querySelector('.lb-body');
          return {card: [Math.round(r.width), Math.round(r.height)], groups: card.querySelectorAll('.lb-group').length,
            leads: card.querySelectorAll('.lb-lead').length, leadWidth: lead.width, cut,
            head: Array.from(card.querySelectorAll('.lb-head')).map(h => Math.round(h.getBoundingClientRect().height)), time: card.querySelector('.lb-time')?.textContent, bodyScroll: [body.clientHeight, body.scrollHeight], title: card.querySelector('h2').textContent};
        }""")
        print(name, json.dumps(info, ensure_ascii=False))
        if name == 'phone':
            pg.evaluate("() => { const c = document.querySelector('.lead-buffs'); if (c) { const s = document.scrollingElement; s.scrollTop += c.getBoundingClientRect().top - 150; } }")
            pg.clock.run_for(500)
            print('phone card top', pg.evaluate("() => document.querySelector('.lead-buffs')?.getBoundingClientRect().top"))
        pg.screenshot(path=f'{out}/{name}.png')
        pg.close()
    browser.close()
