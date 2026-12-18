"""Goes to each big locked lake with the X/Y boxes, zooms out and in over it, reports stalls. Args: BUILD OUT throttle"""
import json, os, sys
sys.path.insert(0, '/home/claude/scripts'); sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright
build, out, throttle = sys.argv[1], sys.argv[2], float(sys.argv[3])
os.makedirs(out, exist_ok=True); shoot.serve(build, 8813)
WATCH = open('/home/claude/scripts/hive_freeze_check.py').read().split('WATCH = """')[1].split('"""')[0]
def report(pg, label):
    longs = pg.evaluate('window.__long.splice(0)'); frames = pg.evaluate('window.__frames.splice(0)')
    print(f'{label:30s} long tasks {len(longs):3d}, worst {sorted((d for _, d in longs), reverse=True)[:4]} ms; longest frame {max(frames) if frames else 0} ms', flush=True)
LAKES = [(548, 326), (758, 545), (710, 362), (681, 432)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    s = json.dumps({'user': {'id': os.environ['RENDER_USER_ID'], 'user_metadata': {'full_name': 'Roxanne'}}})
    pg = b.new_page(viewport={'width': 1864, 'height': 950})
    if throttle > 1: pg.context.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': throttle})
    pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(s)})"); pg.add_init_script(WATCH)
    pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
    pg.route('**/gof-formal-avatar.akamaized.net/**', lambda r: r.fulfill(status=404, body=b''))
    pg.on('pageerror', lambda e: print('page error:', e))
    pg.goto('http://127.0.0.1:8813/'); pg.wait_for_timeout(4000)
    pg.evaluate("document.querySelector('.nav-tab[data-page=alliance]').click()"); pg.wait_for_timeout(800)
    pg.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Hive').click()")
    pg.wait_for_selector('svg.hm-map'); pg.wait_for_timeout(3000); report(pg, 'open')
    boxes = pg.evaluate("[...document.querySelectorAll('input')].filter(i=>i.offsetParent).map(i=>i.className+'|'+(i.getAttribute('aria-label')||''))")
    print('inputs:', boxes)
    r = pg.evaluate("(()=>{const r=document.querySelector('svg.hm-map').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    for n, (x, y) in enumerate(LAKES):
        xs = pg.locator('input:visible').nth(0); ys = pg.locator('input:visible').nth(1)
        xs.fill(str(x)); xs.press('Enter'); ys.fill(str(y)); ys.press('Enter'); pg.wait_for_timeout(2500)
        report(pg, f'lake {n+1} at {x}:{y}'); pg.screenshot(path=f'{out}/lake{n+1}-at.png')
        pg.mouse.move(*r); pg.keyboard.down('Control')
        for i in range(25): pg.mouse.wheel(0, 60); pg.wait_for_timeout(100)
        pg.keyboard.up('Control'); pg.wait_for_timeout(2000); report(pg, '  zoom out over it')
        pg.screenshot(path=f'{out}/lake{n+1}-out.png')
        pg.keyboard.down('Control')
        for i in range(25): pg.mouse.wheel(0, -60); pg.wait_for_timeout(100)
        pg.keyboard.up('Control'); pg.wait_for_timeout(2000); report(pg, '  zoom in over it')
        for i in range(25): pg.mouse.wheel(30, 20); pg.wait_for_timeout(40)
        pg.wait_for_timeout(1500); report(pg, '  scroll past it')
    print('page answers:', pg.evaluate('new Promise(r => setTimeout(() => r(true), 0))'))
    b.close()
