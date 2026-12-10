import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright
shoot.serve('/tmp/rb', shoot.PORT)
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})
css = open('/tmp/scripts/profile-trial.css').read(); js = open('/tmp/scripts/profile-trial.js').read()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1864, 'height': 950}, device_scale_factor=2)
    pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
    pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
    pg.route('**/accounts.google.com/**', lambda r: r.abort()); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(f'http://127.0.0.1:{shoot.PORT}/'); pg.wait_for_selector('.calendar-panel', timeout=15000); pg.wait_for_timeout(600)
    pg.locator('[data-account-menu]').first.click(); pg.wait_for_timeout(300)
    pg.locator('.account-menu [data-page="player"]').first.click(); pg.wait_for_timeout(1200)
    pg.add_style_tag(content=css); pg.evaluate(js); pg.wait_for_timeout(600)
    card = pg.locator('.pp > .arena').first
    print(card.evaluate("e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + ' x ' + Math.round(r.height) }"))
    card.screenshot(path='/tmp/arena-column.png')
    b.close()
