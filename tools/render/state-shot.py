"""Pictures of the State page's Overview: the phone's whole page and one computer screen, and the cards' sizes.

    RENDER_USER_ID=... python3 tools/render/state-shot.py BUILD_FOLDER OUT [phone,laptop,monitor]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site, click

SCREENS = {'phone': (384, 832, 2.8125), 'laptop': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['phone']
os.makedirs(out, exist_ok=True)
port = 8361
shoot.serve(build, port)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for screen in screens:
        width, height, scale = SCREENS[screen]
        page = open_site(browser, port, width, height, scale)
        click(page, '.main-nav .nav-tab[data-page="state"]')
        page.wait_for_timeout(800); page.clock.run_for(1000)
        page.evaluate("Promise.all(Array.from(document.images).map(image => image.complete || new Promise(done => { image.onload = image.onerror = done; })))")
        page.wait_for_timeout(300)
        page.screenshot(path=f'{out}/state-{screen}.png', full_page=(screen == 'phone'))
        cards = page.evaluate("""Array.from(document.querySelectorAll('.alliance-cards .ap-card')).map(card => {
            const box = card.getBoundingClientRect();
            const cut = Array.from(card.querySelectorAll('*')).filter(part => part.scrollWidth > part.clientWidth + 1 && getComputedStyle(part).overflowX !== 'visible').length;
            const logo = card.querySelector('img');
            return [card.querySelector('.ap-name')?.textContent, Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height), 'cut ' + cut, logo ? logo.naturalWidth : 'no logo'].join(' | ');
        })""")
        print(screen, page.evaluate('document.documentElement.scrollHeight'), 'page width', page.evaluate('document.documentElement.scrollWidth'))
        for card in cards:
            print('  ', card)
    browser.close()
