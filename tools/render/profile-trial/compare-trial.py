"""Compare the profile as built with the trial layer, part by part, on the phone and the laptop.

Usage: python3 tools/render/profile-trial/compare-trial.py OLD_BUILD NEW_BUILD
OLD_BUILD is the site before the profile was built (the trial layer, /tmp/scripts/profile-trial.css and .js, is put over
it); NEW_BUILD is the site as built. Prints each part's place and size in both, and marks the ones that differ by more
than 2 px. The hero cards are compared on the second hero (the trial's first is made up the same way).
"""
import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright

old_build, new_build = sys.argv[1], sys.argv[2]
# Each part as [trial selector, built selector].
PARTS = [
    ['.pp > .chief', '.pp .chief'], ['.chief .pic', '.chief .pic'], ['.chief .who', '.chief .who'], ['.chief .side', '.chief .side'],
    ['.chief .side .logo', '.chief .side .logo'],
    ['.pp .troops', '.pp .troops'], ['.troops .art.troop', '.troops .art.troop'], ['.pp .boards', '.pp .boards'],
    ['.boards .board', '.boards .board'], ['.boards .board .rk', '.boards .board .place'], ['.boards .board .bar', '.boards .board .bar'],
    ['.pp .stages', '.pp .stages'], ['.stages .board', '.stages .board'],
    ['.pp .arena', '.pp .arena'], ['.arena h2', '.arena h2'], ['.hblock:nth-child(2)', '.hero-card:nth-child(2)'],
    ['.hblock:nth-child(2) .hinfo', '.hero-card:nth-child(2) .hero-facts'], ['.hblock:nth-child(2) .hname', '.hero-card:nth-child(2) .hero-name'],
    ['.hblock:nth-child(2) .hlvl', '.hero-card:nth-child(2) .hero-level'], ['.hblock:nth-child(2) .stars', '.hero-card:nth-child(2) .stars'],
    ['.hblock:nth-child(2) .widget', '.hero-card:nth-child(2) .widget'], ['.hblock:nth-child(2) .wname', '.hero-card:nth-child(2) .widget-name'],
    ['.hblock:nth-child(2) .hcrop', '.hero-card:nth-child(2) .hero-picture'], ['.hblock:nth-child(2) .goggles', '.hero-card:nth-child(2) .goggles'],
    ['.hblock:nth-child(2) .boots', '.hero-card:nth-child(2) .boots'], ['.hblock:nth-child(5)', '.hero-card:nth-child(5)'],
    ['.pp .fresh.page-end', '.pp > .fresh.end'],
]
RECT = """(selector) => { const el = document.querySelector(selector); if (!el) return null; const r = el.getBoundingClientRect();
  if (!r.width && !r.height) return 'hidden'; return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }"""
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})


def measure(build, trial, port):
    shoot.serve(build, port)
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name, (w, h) in {'phone': (384, 832), 'laptop': (1864, 950)}.items():
            pg = b.new_page(viewport={'width': w, 'height': h})
            pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
            pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
            pg.route('**/accounts.google.com/**', lambda r: r.abort()); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
            pg.goto(f'http://127.0.0.1:{port}/'); pg.wait_for_selector('.calendar-panel', timeout=15000); pg.wait_for_timeout(600)
            pg.locator('[data-account-menu]').first.click(); pg.wait_for_timeout(300)
            pg.locator('.account-menu [data-page="player"]').first.click(); pg.wait_for_timeout(1200)
            if trial:
                pg.add_style_tag(content=open('/tmp/scripts/profile-trial.css').read())
                pg.evaluate(open('/tmp/scripts/profile-trial.js').read()); pg.wait_for_timeout(500)
            else:
                # On the phone the Arena team is closed at first: open it to compare.
                if name == 'phone': pg.locator('[data-arena-team]').click(); pg.wait_for_timeout(400)
            out[name] = [pg.evaluate(RECT, part[0 if trial else 1]) for part in PARTS]
            pg.close()
        b.close()
    return out


trial_rects = measure(old_build, True, shoot.PORT)
built_rects = measure(new_build, False, shoot.PORT + 1)
for name in ('phone', 'laptop'):
    print('==', name)
    for part, a, b in zip(PARTS, trial_rects[name], built_rects[name]):
        differs = a != b and not (isinstance(a, list) and isinstance(b, list) and all(abs(x - y) <= 2 for x, y in zip(a, b)))
        print(('!! ' if differs else '   ') + part[1][:40].ljust(40), a, b)
