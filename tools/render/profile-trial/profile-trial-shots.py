import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright
shoot.serve('/tmp/rb', shoot.PORT)
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})
css = open('/tmp/scripts/profile-trial.css').read(); js = open('/tmp/scripts/profile-trial.js').read(); overlay = open('/tmp/scripts/overlay18.js').read()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, (w, h, s) in {'phone': (384, 832, 2.8125), 'laptop': (1864, 950, 1)}.items():
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=s)
        pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
        pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
        pg.route('**/accounts.google.com/**', lambda r: r.abort()); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{shoot.PORT}/'); pg.wait_for_selector('.calendar-panel', timeout=15000); pg.wait_for_timeout(600)
        pg.locator('[data-account-menu]').first.click(); pg.wait_for_timeout(300)
        pg.locator('.account-menu [data-page="player"]').first.click(); pg.wait_for_timeout(1200)
        pg.add_style_tag(content=css); pg.evaluate(js); pg.wait_for_timeout(500)
        extra = pg.evaluate("() => { const s = document.querySelector('.admin-page'); return Math.max(s ? s.scrollHeight - s.clientHeight : 0, document.documentElement.scrollHeight - innerHeight) }")
        if extra > 0: pg.set_viewport_size({'width': w, 'height': h + extra + 10}); pg.wait_for_timeout(600)
        if name == 'laptop':
            print('picture', pg.evaluate("() => Math.round(document.querySelector('.chief .pic').getBoundingClientRect().height)"), 'name block', pg.evaluate("() => Math.round(document.querySelector('.chief .who').getBoundingClientRect().height)")); print('arena card bottom', pg.evaluate("() => Math.round(document.querySelector('.pp > .arena').getBoundingClientRect().bottom)"), 'window', h)
            pg.evaluate(overlay)
        pg.screenshot(path=f'/tmp/profile-trial-{name}.png'); print(name, 'height', h + max(extra, 0))
        pg.close()
    b.close()
