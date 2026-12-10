"""Pictures of the built profile, signed in as the test player: the phone at the Arena team (opened) and the laptop.

Usage: python3 tools/render/profile-trial/profile-shots.py BUILD OUT_FOLDER
"""
import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
shoot.serve(build, 8813)
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, (w, h, s) in {'phone': (384, 832, 2.8125), 'laptop': (1864, 950, 1), 'monitor': (2560, 1300, 1)}.items():
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=s)
        pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
        pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
        pg.route('**/accounts.google.com/**', lambda r: r.abort()); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        pg.goto('http://127.0.0.1:8813/'); pg.wait_for_selector('.calendar-panel', timeout=15000); pg.wait_for_timeout(600)
        pg.locator('[data-account-menu]').first.click(); pg.wait_for_timeout(300)
        pg.locator('.account-menu [data-page="player"]').first.click(); pg.wait_for_timeout(1500)
        if name == 'phone':
            pg.screenshot(path=f'{out}/profile-phone-top.png')
            pg.locator('[data-arena-team]').click(); pg.wait_for_timeout(500)
            # The Arena team's title just under the top bar.
            pg.evaluate("""() => { const top = document.querySelector('.pp .arena').getBoundingClientRect().top;
              const bar = document.querySelector('.app > header, header.bar, .top-bar')?.getBoundingClientRect().bottom ?? 80;
              for (const el of [document.scrollingElement, document.querySelector('.admin-page')]) if (el) el.scrollTop += top - bar - 16; }""")
            pg.wait_for_timeout(500)
        pg.screenshot(path=f'{out}/profile-{name}.png')
        pg.close()
    b.close()
print('done')
