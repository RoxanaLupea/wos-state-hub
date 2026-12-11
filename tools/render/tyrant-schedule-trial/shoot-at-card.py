"""Shoots the Tyrant schedule trial on her laptop window (1864 x 950), with and without the 18 columns drawn on top.
    RENDER_USER_ID=... RENDER_TIME=2026-12-20T12:40:00Z python3 tools/render/tyrant-schedule-trial/shoot.py OUT_FOLDER"""
import os, sys
here = '/home/claude/wos-state-hub/tools/render/tyrant-schedule-trial'
sys.path.insert(0, os.path.dirname(here))
import shoot, page
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
GRID = """(() => { const s = getComputedStyle(document.documentElement); const col = parseFloat(getComputedStyle(document.querySelector('.ts-page')).columnGap);
  const w = innerWidth; const c = (w - 17 * col) / 18; const p = document.querySelector('.ts-page').getBoundingClientRect().left; const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  for (let i = 0; i < 18; i++) { const d = document.createElement('div'); d.style.cssText = `position:absolute;top:0;bottom:0;left:${p - (c + col) + i * (c + col)}px;width:${c}px;background:rgba(255,120,200,0.10);border-left:1px solid rgba(255,120,200,0.35);border-right:1px solid rgba(255,120,200,0.35)`;
    const n = document.createElement('div'); n.textContent = i === 0 || i === 17 ? 'edge' : i; n.style.cssText = 'position:absolute;bottom:4px;left:0;right:0;text-align:center;font:700 12px sans-serif;color:#FF9AD5'; d.appendChild(n); o.appendChild(d); }
  [[1, 5, 'Schedule'], [7, 11, 'Skills and map']].forEach(([a, b, name]) => { const d = document.createElement('div');
    d.textContent = name + ' ' + a + '–' + b; d.style.cssText = `position:absolute;top:2px;left:${(a - 1) * (c + col)}px;width:${(b - a + 1) * c + (b - a) * col}px;text-align:center;font:700 12px sans-serif;color:#FF9AD5;background:rgba(40,10,40,0.6)`; o.appendChild(d); });
  document.body.appendChild(o); })()"""
shoot.serve('/tmp/rb', 8800)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, 8800, 1864, 950, 1)
    pg.evaluate("Array.from(document.querySelectorAll('[data-page=event]')).find(e=>/tyrant/i.test(e.getAttribute('aria-label')||'')).click()")
    pg.clock.run_for(2500); page.click(pg, '[data-sub-page=roster]'); pg.clock.run_for(3000)
    pg.add_style_tag(path=os.path.join(here, 'trial.css'))
    pg.evaluate(open(os.path.join(here, 'trial.js')).read()); pg.clock.run_for(2500)
    pg.screenshot(path=os.path.join(out, 'laptop.png'))
    pg.evaluate("(() => { const s = document.querySelector('.ts-schedule'); const now = document.querySelector('.ts-now'); s.scrollTop = (document.querySelectorAll('.ts-phase')[" + os.environ.get('CARD', '1') + "]).offsetTop - 16; })()"); pg.clock.run_for(200)
    pg.screenshot(path=os.path.join(out, 'laptop-card-' + os.environ.get('CARD', '1') + '.png'))
    pg.evaluate("document.querySelector('.ts-schedule').scrollTop = 0")
    pg.evaluate(GRID); pg.clock.run_for(200)
    pg.screenshot(path=os.path.join(out, 'laptop-grid.png'))
    print(pg.evaluate("[document.querySelector('.ts-schedule').scrollHeight, document.querySelector('.ts-schedule').clientHeight]"))
    b.close()
