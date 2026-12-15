# Her, 15 Dec 02:35: the Tyrant line-up with three alliances; Attendance still shows who answered, its row a little
# squeezed, the alliances narrower. MOCK is the trial CSS (none = as built today).
import sys, os
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright
port = int(sys.argv[1]); out = sys.argv[2]; W, H = int(sys.argv[3]), int(sys.argv[4]); mock = sys.argv[5] if len(sys.argv) > 5 else ''
shoot.serve('/tmp/rb', port)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, port, W, H, 1 if W > 1000 else 2.8125)
    pg.evaluate("Array.from(document.querySelectorAll('[data-page=event]')).find(e=>/tyrant/i.test(e.getAttribute('aria-label')||'')).click()")
    pg.clock.run_for(2500); page.click(pg, '[data-sub-page=roster]'); pg.clock.run_for(3000)
    if mock: pg.add_style_tag(content=open(mock).read()); pg.clock.run_for(500)
    if os.environ.get('ADDS'): pg.evaluate(open('/tmp/work/roster3-add.js').read(), os.environ['ADDS'] == 'open'); pg.clock.run_for(300)
    print(pg.evaluate("""() => { const r = document.querySelector('.tyrant-roster'); if (!r) return 'no roster';
      const cards = Array.from(r.children).map(c => Math.round(c.getBoundingClientRect().width));
      const row = document.querySelector('.tr-attendance .att-row:not(.att-head)');
      const over = row ? Array.from(row.children).filter(c => c.scrollWidth > c.clientWidth + 1).map(c => c.className) : [];
      return {cards, page: Math.round(r.getBoundingClientRect().width), scroll: document.documentElement.scrollWidth, rowOverflow: over,
        alliances: getComputedStyle(r).getPropertyValue('--alliances')}; }"""))
    pg.screenshot(path=out)
    b.close()
