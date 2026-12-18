"""Opens the Hive map at her laptop size, zooms out to the whole state and back, pans, and reports the longest
stalls (long tasks) and slow frames. Usage: RENDER_USER_ID=... python3 hive_freeze_check.py BUILD OUT [throttle]"""
import json, os, sys, time
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
throttle = float(sys.argv[3]) if len(sys.argv) > 3 else 1
os.makedirs(out, exist_ok=True)
port = 8811
shoot.serve(build, port)

WATCH = """
window.__long = []; window.__frames = [];
new PerformanceObserver(list => { for (const e of list.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); })
  .observe({ type: 'longtask', buffered: true });
let last = performance.now();
(function tick(now) { window.__frames.push(Math.round(now - last)); last = now; requestAnimationFrame(tick); })(last);
"""

def report(pg, label):
    longs = pg.evaluate('window.__long.splice(0)')
    frames = pg.evaluate('window.__frames.splice(0)')
    worst = sorted((d for _, d in longs), reverse=True)[:5]
    slow = sum(1 for f in frames if f > 100)
    print(f'{label:28s} long tasks {len(longs):3d}, worst {worst} ms; frames {len(frames)}, over 100 ms {slow}, '
          f'longest frame {max(frames) if frames else 0} ms')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    session = json.dumps({'user': {'id': os.environ.get('RENDER_USER_ID', ''), 'user_metadata': {'full_name': 'Roxanne'}}})
    pg = browser.new_page(viewport={'width': 1864, 'height': 950}, device_scale_factor=1)
    if throttle > 1:
        cdp = pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': throttle})
    pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
    pg.add_init_script(WATCH)
    pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=''))
    pg.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
    pg.route('**/gof-formal-avatar.akamaized.net/**', lambda r: r.fulfill(status=404, body=b''))
    pg.on('pageerror', lambda e: print('page error:', e))
    pg.on('console', lambda m: m.type == 'error' and print('console:', m.text[:200]))
    pg.goto(f'http://127.0.0.1:{port}/'); pg.wait_for_timeout(4000)
    pg.evaluate("document.querySelector('.nav-tab[data-page=alliance]').click()")
    pg.wait_for_timeout(800)
    t = time.time()
    pg.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Hive').click()")
    pg.wait_for_selector('svg.hm-map', timeout=30000); pg.wait_for_timeout(3000)
    print(f'open: {time.time() - t:.1f} s')
    report(pg, 'open Hive')
    pg.screenshot(path=f'{out}/1-open.png')
    box = pg.evaluate("(()=>{const r=document.querySelector('svg.hm-map').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    pg.mouse.move(*box)
    pg.keyboard.down('Control')
    for step in range(40):
        pg.mouse.wheel(0, 120); pg.wait_for_timeout(60)
    pg.keyboard.up('Control'); pg.wait_for_timeout(3000)
    report(pg, 'zoom out to the whole map')
    pg.screenshot(path=f'{out}/2-far.png')
    lake = (715, 620)
    pg.mouse.move(*lake); pg.keyboard.down('Control')
    for step in range(30):
        pg.mouse.wheel(0, -60); pg.wait_for_timeout(120)
        if step % 10 == 9:
            pg.keyboard.up('Control'); pg.wait_for_timeout(1500); report(pg, f'into the lake, step {step+1}')
            pg.screenshot(path=f'{out}/lake-{step+1}.png'); pg.keyboard.down('Control')
    pg.keyboard.up('Control')
    for i in range(30):
        pg.mouse.wheel(25, 15); pg.wait_for_timeout(40)
    pg.wait_for_timeout(1500); report(pg, 'scroll along the lake')
    pg.keyboard.down('Control')
    for step in range(30):
        pg.mouse.wheel(0, 60); pg.wait_for_timeout(120)
    pg.keyboard.up('Control'); pg.wait_for_timeout(2000); report(pg, 'back out')
    pg.mouse.down()
    for i in range(30):
        pg.mouse.move(box[0] + i * 12, box[1] + i * 6); pg.wait_for_timeout(30)
    pg.mouse.up(); pg.wait_for_timeout(1500)
    report(pg, 'drag far out')
    pg.keyboard.down('Control')
    for step in range(40):
        pg.mouse.wheel(0, -120); pg.wait_for_timeout(60)
    pg.keyboard.up('Control'); pg.wait_for_timeout(3000)
    report(pg, 'zoom back in')
    pg.screenshot(path=f'{out}/3-close.png')
    for i in range(30):
        pg.mouse.wheel(40, 30); pg.wait_for_timeout(30)
    pg.wait_for_timeout(1500)
    report(pg, 'scroll close')
    alive = pg.evaluate('new Promise(r => setTimeout(() => r(performance.now()), 0))')
    print('page answers:', bool(alive))
    browser.close()
