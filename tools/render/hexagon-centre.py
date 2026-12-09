# Measures how far the skill level's digit sits from the middle of its hexagon on the profile's troops, on the phone
# and on the laptop, signed in as the test player (add-test-player.py; give a troop a level in tools/render/data/main.json,
# table exalted_skill_levels). The hexagon fills the box of its element, so the box's middle is the hexagon's middle;
# the digit is the white ink inside it.
# Usage: python3 tools/render/hexagon-centre.py /tmp/rb
# Prints, for each hexagon: the digit's ink above and below it, in screen pixels (equal numbers mean centred).
import io, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import shoot
from PIL import Image
from playwright.sync_api import sync_playwright

SCREENS = {'phone': (384, 832, 2.8125), 'laptop': (1864, 950, 1)}
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})
shoot.serve(sys.argv[1], shoot.PORT)


def ink_gaps(png: bytes) -> tuple[int, int, int, int]:
    """The space above and below the digit's white ink inside the hexagon, the ink's height and the hexagon's, all
    in screen pixels. The hexagon's top and bottom are read down its middle column, where it is warm (red well above
    blue): the background is dark and the troop picture behind it is white."""
    picture = Image.open(io.BytesIO(png)).convert('RGB')
    width, height = picture.size
    pixels = picture.load()
    centre = width // 2
    hexagon = [y for y in range(height) if pixels[centre, y][0] > 170 and pixels[centre, y][0] - pixels[centre, y][2] > 40
               or min(pixels[centre, y]) > 245]
    # Only the middle half of the width: the corners outside the hexagon show the troop picture's white edge.
    middle = range(width // 4, width - width // 4)
    rows = [y for y in range(hexagon[0], hexagon[-1] + 1) if any(min(pixels[x, y]) > 245 for x in middle)]
    if not rows:
        return 0, 0, 0, hexagon[-1] - hexagon[0] + 1
    return rows[0] - hexagon[0], hexagon[-1] - rows[-1], rows[-1] - rows[0] + 1, hexagon[-1] - hexagon[0] + 1


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, (width, height, scale) in SCREENS.items():
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=scale)
        page.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
        page.route('**/fonts.googleapis.com/**', lambda route: route.abort())
        page.route('**/raw.githubusercontent.com/**', shoot.answer_image)
        page.goto(f'http://127.0.0.1:{shoot.PORT}/')
        page.wait_for_selector('.calendar-panel', timeout=15000)
        page.wait_for_timeout(600)
        page.locator('[data-account-menu]').first.click()
        page.wait_for_timeout(300)
        page.locator('.account-menu [data-page="player"]').first.click()
        page.wait_for_timeout(1000)
        for badge in page.locator('.troops .sk').all():
            above, below, ink, box = ink_gaps(badge.screenshot())
            print(f'{name}: digit {badge.inner_text()} ink {ink}px in a {box}px hexagon, {above} above, {below} below')
        page.close()
    browser.close()
