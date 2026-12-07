"""Draws Symphony mission icons the game has but we could not cut from her recordings, in the style of the cut ones
(public/images/festival/fertile-mission-*.png): one orange-brown colour, lighter at the top, details as gaps.
Her, 7 Dec: "You drew the others too, so draw these too" (Christmas Symphony's Use Gems, Train Troops, Defeat Beasts
and Heal Soldiers cards).

  python3 tools/images/draw-mission-icons.py
Writes public/images/festival/fertile-mission-<name>.png for each icon below, 84 x 78 like the cut ones.
"""
import os
from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', 'festival')
WIDTH, HEIGHT = 84, 78

# Each icon: shapes filled in the icon's colour (inside <g fill>), and gaps cut out of them (inside the mask, in black).
ICONS = {
    # A cut gem seen from the side: the crown on top, the point below, facet lines as gaps.
    'gems': ('<path d="M20 12 H64 L80 30 L42 72 L4 30 Z"/>',
             '<path d="M4 30 H80 M20 12 L30 30 L42 72 M64 12 L54 30 L42 72 M30 30 L42 12 L54 30" stroke="black" '
             'stroke-width="3.2" fill="none" stroke-linejoin="round"/>'),
    # A soldier's helmet: the dome, the brim, the chin strap.
    'train-troops': ('<path d="M10 50 C10 20 26 8 44 8 C62 8 76 22 76 46 L76 52 H10 Z"/>'
                     '<path d="M4 50 H80 Q80 60 70 60 H14 Q4 60 4 50 Z"/>'
                     '<path d="M20 60 Q20 74 36 74 H46 L46 68 H36 Q27 68 27 60 Z"/>',
                     '<path d="M18 40 C22 24 32 16 44 15" stroke="black" stroke-width="3.2" fill="none" '
                     'stroke-linecap="round"/>'),
    # A wild beast's head facing forward: ears, brow, long muzzle, eyes and nose as gaps.
    'beasts': ('<path d="M10 4 L28 22 Q42 16 56 22 L74 4 L72 34 Q76 44 66 54 L54 70 Q42 78 30 70 L18 54 '
               'Q8 44 12 34 Z"/>',
               '<path d="M24 38 L36 42 M60 38 L48 42" stroke="black" stroke-width="4" stroke-linecap="round"/>'
               '<path d="M36 58 H48 L42 64 Z" fill="black"/>'
               '<path d="M16 12 L26 24 M68 12 L58 24" stroke="black" stroke-width="2.6" stroke-linecap="round"/>'),
    # The helmet with a plus at its lower right, as Troop Power's helmet has an arrow there.
    'heal': ('<path d="M6 44 C6 18 20 6 38 6 C56 6 68 18 68 40 L68 46 H6 Z"/>'
             '<path d="M2 44 H70 Q70 54 60 54 H12 Q2 54 2 44 Z"/>'
             '<path d="M56 46 H66 V56 H76 V66 H66 V76 H56 V66 H46 V56 H56 Z"/>',
             '<path d="M14 36 C17 20 26 13 38 12" stroke="black" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
             '<path d="M52 42 H70 V52 H80 V70 H70 V80 H52 V70 H42 V52 H52 Z" fill="black"/>'
             '<path d="M56 46 H66 V56 H76 V66 H66 V76 H56 V66 H46 V56 H56 Z" fill="white"/>'),
}


def svg(shapes: str, gaps: str) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 84 78">'
            '<defs><linearGradient id="colour" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#C4691F"/><stop offset="1" stop-color="#9E4B12"/></linearGradient>'
            f'<mask id="gaps"><rect width="84" height="78" fill="white"/>{gaps}</mask></defs>'
            f'<g fill="url(#colour)" mask="url(#gaps)">{shapes}</g></svg>')


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT}, device_scale_factor=1)
    for name, (shapes, gaps) in ICONS.items():
        page.set_content(f'<html><body style="margin:0;background:transparent">{svg(shapes, gaps)}</body></html>')
        path = os.path.join(OUT, f'fertile-mission-{name}.png')
        page.screenshot(path=path, omit_background=True, clip={'x': 0, 'y': 0, 'width': WIDTH, 'height': HEIGHT})
        print('wrote', os.path.relpath(path))
    browser.close()
