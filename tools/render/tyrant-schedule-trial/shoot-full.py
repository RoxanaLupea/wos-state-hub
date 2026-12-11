"""Shoots the whole Tyrant schedule trial top to bottom on her laptop width (1864), folds open, at twice the size,
    as one tall picture and cut into readable parts (schedule-part-1.png, 2, ...) in order.
    RENDER_USER_ID=... RENDER_TIME=2026-12-20T12:40:00Z python3 tools/render/tyrant-schedule-trial/shoot-full.py OUT_FOLDER"""
import os, sys
here = '/home/claude/wos-state-hub/tools/render/tyrant-schedule-trial'
sys.path.insert(0, os.path.dirname(here))
import shoot, page
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
shoot.serve('/tmp/rb', 8800)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, 8800, 1864, 950, 2)
    pg.evaluate("Array.from(document.querySelectorAll('[data-page=event]')).find(e=>/tyrant/i.test(e.getAttribute('aria-label')||'')).click()")
    pg.clock.run_for(2500); page.click(pg, '[data-sub-page=roster]'); pg.clock.run_for(3000)
    pg.add_style_tag(path=os.path.join(here, 'trial.css'))
    pg.evaluate(open(os.path.join(here, 'trial.js')).read()); pg.clock.run_for(2500)
    # Open every fold, and let the schedule run its full height instead of scrolling.
    pg.evaluate("document.querySelectorAll('.ts-closed').forEach(f => f.classList.remove('ts-closed')); document.querySelectorAll('.ts-schedule details').forEach(d => d.open = true)")
    pg.add_style_tag(content='.ts-schedule { overflow: visible !important; height: auto !important; max-height: none !important; }')
    height = pg.evaluate("Math.ceil(document.querySelector('.ts-schedule').getBoundingClientRect().bottom) + 40")
    pg.set_viewport_size({'width': 1864, 'height': height}); pg.clock.run_for(500)
    box = pg.evaluate("(() => { const r = document.querySelector('.ts-schedule').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()")
    pg.screenshot(path=os.path.join(out, 'schedule-full.png'), full_page=True,
                  clip={'x': max(0, box[0] - 140), 'y': max(0, box[1] - 20), 'width': box[2] + 160, 'height': box[3] + 40})
    print(box)
    # Cut into parts about 1,800 pixels tall, each overlapping the one before a little so nothing is cut in half unseen.
    from PIL import Image
    whole = Image.open(os.path.join(out, 'schedule-full.png')); width, tall = whole.size
    part, top, step = 1, 0, 1800
    while top < tall:
        whole.crop((0, top, width, min(tall, top + step + 120))).save(os.path.join(out, f'schedule-part-{part}.png'))
        part += 1; top += step
    b.close()
