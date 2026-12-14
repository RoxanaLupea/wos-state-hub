import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render'); import shoot
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); W,H,S=int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]); out=sys.argv[5]
shoot.serve('/tmp/rb', port)
session = json.dumps({'user': {'id': '1096141f-8fab-4476-9b28-f707e86731da', 'user_metadata': {'full_name': 'Roxanne'}}})
fonts = ("@font-face{font-family:'Roboto';font-weight:400 900;src:url(http://127.0.0.1:%d/fonts/roboto.ttf)}"
         "@font-face{font-family:'Montserrat';font-weight:700;src:url(http://127.0.0.1:%d/fonts/montserrat.ttf)}") % (port, port)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=S)
    pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
    pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=fonts))
    pg.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
    pg.route('**/gof-formal-avatar.akamaized.net/**', lambda r: r.fulfill(status=404, body=b''))
    pg.on('pageerror', lambda e: print('page error:', e))
    pg.goto(f'http://127.0.0.1:{port}/?page=alliance&sub=results'); pg.wait_for_timeout(3500)
    pg.evaluate(open('/tmp/work/foundry_art_mock.js').read()); pg.wait_for_timeout(800)
    pg.evaluate(open('/tmp/work/champ_mock.js').read()); pg.wait_for_timeout(600)
    pg.evaluate(open('/tmp/work/siege_mock.js').read()); pg.wait_for_timeout(600)
    pg.evaluate(open('/tmp/work/showdown_mock.js').read()); pg.wait_for_timeout(600)
    pg.evaluate("window.__ccAll=true; window.__ccLayout='list'")
    pg.evaluate(open('/tmp/work/canyon_mock.js').read()); pg.wait_for_timeout(1500)
    pg.evaluate(open('/tmp/work/canyon_patch.js').read()); pg.wait_for_timeout(300)
    pg.evaluate(open('/tmp/work/uniform_mock.js').read()); pg.wait_for_timeout(2500)
    print('short heights', pg.evaluate('window.__uniformDone'))
    pg.evaluate("window.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(1500)
    pg.evaluate(open('/tmp/work/canyon_patch.js').read()); pg.wait_for_timeout(300)
    # Canyon's card shape (the Championship kind) starts 25 px higher in its drawing than Foundry's: move it down so
    # the card tops line up and both pictures rise the same 52 px above them.
    pg.evaluate("(()=>{const f=document.querySelector('.latest-panel[data-result-history=foundry] .fb').getBoundingClientRect().top; Array.from(document.querySelectorAll('.latest-panel[data-result-history=canyon] .foundry-legion')).forEach(lg=>{const c=lg.querySelector('.fb').getBoundingClientRect().top; const m=parseFloat(getComputedStyle(lg).marginTop)||0; lg.style.setProperty('margin-top',(m+(f-c))+'px','important')})})()")
    pg.wait_for_timeout(600)
    print('heights', pg.evaluate("Array.from(document.querySelectorAll('.latest-panel[data-result-history=foundry] .fb, .latest-panel[data-result-history=canyon] .fb')).map(f=>{const r=f.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]})"))
    h = pg.evaluate("Math.max(...Array.from(document.querySelectorAll('.latest-panel')).map(e=>e.getBoundingClientRect().bottom))")
    pg.set_viewport_size({'width': W, 'height': int(h)+40}); pg.wait_for_timeout(1200)
    pg.evaluate(open('/tmp/work/canyon_patch.js').read()); pg.wait_for_timeout(300)
    print('cards', pg.evaluate("Array.from(document.querySelectorAll('.latest-panel .fb')).map(f=>{const s=f.querySelector('svg.art');const r=s.getBoundingClientRect();const b=s.querySelector('path').getBBox();const a=f.querySelector('.verdict img, .cc-shield.s1 img').getBoundingClientRect();return Math.round(r.top+b.y)+'-'+Math.round(r.top+b.y+b.height)+' art '+Math.round(a.top)})"))
    print('ws', pg.evaluate("(()=>{const f=document.querySelector('.fb.siege-art');const s=f.querySelector('svg.art');const r=s.getBoundingClientRect();const b=s.querySelector('path').getBBox();const i=f.querySelector('.verdict img').getBoundingClientRect();return [r.top+b.y, i.top, i.height, i.top+0.6626*i.height]})()"))
    print('boxes', pg.evaluate("Array.from(document.querySelectorAll('.latest-panel')).map(e=>{const r=e.getBoundingClientRect();return [e.dataset.resultHistory,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]})"))
    print('panels', pg.evaluate("Array.from(document.querySelectorAll('.latest-panel')).map(e=>e.dataset.resultHistory+' '+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top))"))
    pg.screenshot(path=out)
    b.close()
