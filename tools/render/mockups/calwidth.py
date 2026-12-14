import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render'); import shoot
from playwright.sync_api import sync_playwright
build, port = sys.argv[1], int(sys.argv[2])
shoot.serve(build, port)
session = json.dumps({'user': {'id': '1096141f-8fab-4476-9b28-f707e86731da', 'user_metadata': {'full_name': 'Roxanne'}}})
fonts = ("@font-face{font-family:'Roboto';font-weight:400 900;src:url(http://127.0.0.1:%d/fonts/roboto.ttf)}"
         "@font-face{font-family:'Montserrat';font-weight:700;src:url(http://127.0.0.1:%d/fonts/montserrat.ttf)}") % (port, port)
# Mockup (her, 19:40): in the calendar the card keeps the phone card's width (in rem, so it grows with the monitor's bigger text), centred.
# Her, 19:44: right on the phone, too narrow on the laptop and monitor. On a computer: the laptop panel's full width
# (22.875rem, 366px there), which grows with the monitor's bigger text; the phone keeps the phone card's width.
# Her, 19:47: the laptop with the monitor's margin on each side (1.225rem), so it looks like the phone and monitor.
WIDTH = ".event-folds .foundry-result{max-width:19.375rem;margin-left:auto !important;margin-right:auto !important}@media (min-width:1000px){.event-folds .foundry-result{max-width:min(22.875rem,calc(100% - 2.45rem))}}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, W, H, S in [('phone',384,832,2.8125),('laptop',1864,950,1),('monitor',2560,1440,1)]:
        for ev, url in [('foundry','/?day=2026-12-13&event=s-foundry%7C2026-12-07'),('showdown','/?day=2026-12-07&event=s-showdown%7C2026-12-07')]:
            pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=S)
            pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
            pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=fonts))
            pg.route('**/fonts.gstatic.com/**', lambda r: r.abort())
            pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
            pg.route('**/gof-formal-avatar.akamaized.net/**', lambda r: r.fulfill(status=404, body=b''))
            pg.goto(f'http://127.0.0.1:{port}{url}'); pg.wait_for_timeout(3000)
            pg.evaluate("Array.from(document.querySelectorAll('.info-tab')).find(e=>e.offsetParent&&/^Results$/i.test(e.textContent.trim()))?.click()"); pg.wait_for_timeout(1500)
            pg.add_style_tag(content=WIDTH)
            pg.evaluate(open('/tmp/work/showdown_mock.js').read())
            pg.evaluate("window.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(1200)
            pg.evaluate(open('/tmp/work/canyon_patch.js').read()); pg.wait_for_timeout(300)
            print(name, ev, pg.evaluate("Array.from(document.querySelectorAll('.event-folds .foundry-result .fb')).filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().width))"))
            pg.screenshot(path=f'/tmp/work/cal-{name}-{ev}.png')
            pg.close()
    b.close()
