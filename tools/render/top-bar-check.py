"""Checks that nothing shows through the phone's top bar when the page scrolls, and that a computer's bar did not change.

    RENDER_USER_ID=... python3 tools/render/top-bar-check.py BUILD OUT [BUILD_BEFORE]

Phone: for the Calendar and Fortress, the bar's pixels at the top of the page and after scrolling must be the same
(prints how many differ) and saves OUT/<page>-phone-scrolled.png. With BUILD_BEFORE, a computer's bar is compared
pixel by pixel between the two builds.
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
shoot.serve(build, 8831)
if before:
    shoot.serve(before, 8832)

def picture(pg):
    return Image.open(io.BytesIO(pg.screenshot())).convert('RGB')

def differing(one, other, box):
    diff = ImageChops.difference(one.crop(box), other.crop(box)).convert('L')
    return sum(1 for value in diff.getdata() if value > 6)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = open_site(browser, 8831, 384, 832, 2.8125)
    for section in ['calendar', 'fortress']:
        click(pg, f'.main-nav .nav-tab[data-page="{section}"]')
        bottom = pg.evaluate("() => document.querySelector('.top-bar').getBoundingClientRect().bottom")
        at_top = picture(pg)
        pg.evaluate("() => { document.scrollingElement.scrollTop = 420; }"); pg.clock.run_for(600)
        scrolled = picture(pg)
        scrolled.save(f'{out}/{section}-phone-scrolled.png')
        box = (0, 0, at_top.width, round(bottom * 2.8125))
        print(section, 'phone: pixels of the bar that change when the page scrolls:', differing(at_top, scrolled, box), 'of', box[2] * box[3],
              '| scrolled by', pg.evaluate("() => document.scrollingElement.scrollTop"))
        pg.evaluate("() => { document.scrollingElement.scrollTop = 0; }"); pg.clock.run_for(300)
    if before:
        for width, height in [(1864, 950), (2480, 1300)]:
            shots = []
            for port in (8832, 8831):
                page_ = open_site(browser, port, width, height, 1)
                click(page_, '.main-nav .nav-tab[data-page="fortress"]')
                shots.append(picture(page_)); page_.close()
            print(width, 'computer: pixels of the bar that differ between the builds:', differing(shots[0], shots[1], (0, 0, width, 90)))
    browser.close()
