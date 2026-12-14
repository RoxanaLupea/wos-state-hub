import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render'); import shoot
from playwright.sync_api import sync_playwright
build, port = sys.argv[1], int(sys.argv[2])
shoot.serve(build, port)
session = json.dumps({'user': {'id': '1096141f-8fab-4476-9b28-f707e86731da', 'user_metadata': {'full_name': 'Roxanne'}}})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, W, H, S in [('phone',384,832,2.8125),('laptop',1864,950,1),('monitor',2560,1440,1)]:
        pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=S)
        pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
        pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
        for label, url, tab in [('calendar showdown', '/?day=2026-12-07&event=s-showdown%7C2026-12-07', True), ('alliance results', '/?page=alliance&sub=results', False)]:
            if url: pg.goto(f'http://127.0.0.1:{port}{url}'); pg.wait_for_timeout(2500)
            else:
                pg.goto(f'http://127.0.0.1:{port}/'); pg.wait_for_timeout(2500)
            if tab: pg.evaluate("Array.from(document.querySelectorAll('.info-tab')).find(e=>e.offsetParent&&/^Results$/i.test(e.textContent.trim()))?.click()"); pg.wait_for_timeout(1500)
            print(name, label, pg.evaluate("Array.from(document.querySelectorAll('.foundry-result .fb')).filter(e=>e.offsetParent).slice(0,6).map(e=>Math.round(e.getBoundingClientRect().width))"), pg.evaluate("location.search"))
        pg.close()
    b.close()
