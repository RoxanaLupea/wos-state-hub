"""Checks the phone's travelling background and the rows that paint it over what scrolls under them.

    RENDER_USER_ID=... python3 tools/render/background-check.py BUILD OUT [BUILD_BEFORE]

1. With BUILD_BEFORE: every section at the top of the page, phone and laptop, must look the same in both builds
   (prints how many pixels differ per page).
2. Scrolled, on the phone (a short screen, so pages scroll): the page's content is hidden and the picture is taken
   twice, with and without the painted rows. If they paint the piece of background that lies behind them, the two
   pictures are the same (prints how many pixels differ). Saves OUT/<section>-scrolled.png as the page really looks.
"""
import io, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
before = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8841)
if before:
    shoot.serve(before, 8842)
SECTIONS = ['calendar', 'fortress', 'transfers', 'state', 'alliance', 'map']
HIDE_CONTENT = '.page > :not(.section-nav):not(.toolbar), .calendar-panel .weeks > :not(.held-dates) { visibility: hidden !important; }'
NO_PAINT = ('.top-bar::before, .page > .section-nav::after, .weekday-names::before, .weekday-names::after, .held-dates::before,'
            ' .held-dates::after { display: none !important; } .page > .toolbar { background: none !important; }')

def picture(pg):
    return Image.open(io.BytesIO(pg.screenshot())).convert('RGB')

def differing(one, other, level=6):
    return sum(1 for value in ImageChops.difference(one, other).convert('L').getdata() if value > level)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    if before:
        for name, width, height, scale in [('phone', 384, 832, 2.8125), ('laptop', 1864, 950, 1)]:
            pages = [open_site(browser, port, width, height, scale) for port in (8842, 8841)]
            for section in SECTIONS:
                shots = []
                for pg in pages:
                    if pg.query_selector(f'.main-nav .nav-tab[data-page="{section}"]'):
                        click(pg, f'.main-nav .nav-tab[data-page="{section}"]'); shots.append(picture(pg))
                if len(shots) == 2:
                    print(name, section, 'top of the page, pixels that differ between the builds:', differing(shots[0], shots[1]))
            for pg in pages: pg.close()
    pg = open_site(browser, 8841, 384, 560, 2.8125)
    for section in SECTIONS:
        if not pg.query_selector(f'.main-nav .nav-tab[data-page="{section}"]'): continue
        click(pg, f'.main-nav .nav-tab[data-page="{section}"]')
        room = pg.evaluate("() => document.scrollingElement.scrollHeight - innerHeight")
        if room < 60:
            print(section, 'does not scroll on this screen'); continue
        pg.evaluate("y => { document.scrollingElement.scrollTop = y; }", min(room, 700)); pg.clock.run_for(600)
        picture(pg).save(f'{out}/{section}-scrolled.png')
        hide = pg.add_style_tag(content=HIDE_CONTENT); pg.clock.run_for(100)
        painted = picture(pg)
        bare_style = pg.add_style_tag(content=NO_PAINT); pg.clock.run_for(100)
        bare = picture(pg)
        held = pg.evaluate("() => Array.from(document.querySelectorAll('.stuck, .showing')).map(e => String(e.className).split(' ')[0])")
        print(section, 'scrolled by', pg.evaluate("() => Math.round(scrollY)"), 'held:', held, '| pixels where a painted row differs from the page behind it:',
              differing(painted, bare, 3), 'of', painted.width * painted.height)
        pg.evaluate("() => { Array.from(document.querySelectorAll('style')).slice(-2).forEach(s => s.remove()); document.scrollingElement.scrollTop = 0; }"); pg.clock.run_for(300)
    browser.close()
