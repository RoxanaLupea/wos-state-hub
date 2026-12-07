"""Cuts Symphony mission icons from a screenshot of the board, as the Fertile ones were cut: each cell's beige made
see-through, the brown icon kept, trimmed and sized like public/images/festival/fertile-mission-*.png.

  python3 tools/images/cut-mission-icons.py SCREENSHOT NAME=X,Y [NAME=X,Y ...]
X,Y is the middle of the icon in the screenshot; each icon is written to
public/images/festival/fertile-mission-NAME.png. Add --report to print each cut's size and how much was kept.
"""
import os, sys
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'images', 'festival')
HALF_WIDTH, HALF_HEIGHT = 62, 56      # the box searched around an icon's middle, clear of the cell's corner stitches
LARGEST_SIDE = 84                     # the cut Fertile icons are about 84 px on their longer side


def cut(screenshot: Image.Image, middle_x: int, middle_y: int) -> Image.Image:
    box = screenshot.crop((middle_x - HALF_WIDTH, middle_y - HALF_HEIGHT, middle_x + HALF_WIDTH, middle_y + HALF_HEIGHT))
    pixels = list(box.get_flattened_data())
    # The cell's beige: the lightest third of the box, its middle value.
    lightness = sorted(sum(p[:3]) / 3 for p in pixels)
    beige = lightness[len(lightness) * 5 // 6]
    out = Image.new('RGBA', box.size)
    data = []
    for red, green, blue, *_ in pixels:
        darker = beige - (red + green + blue) / 3
        # Clearly darker than the beige is the icon; the faint watermark and paper grain fall below the cut.
        alpha = max(0, min(255, int((darker - 28) * 255 / 42)))
        data.append((red, green, blue, alpha))
    out.putdata(data)
    # Trimmed to the solid icon, so a faint cell edge or watermark at the box's border is left out.
    solid = out.getchannel('A').point(lambda a: 255 if a > 170 else 0)
    trimmed = out.crop(solid.getbbox())
    scale = LARGEST_SIDE / max(trimmed.size)
    return trimmed.resize((round(trimmed.width * scale), round(trimmed.height * scale)), Image.LANCZOS)


if __name__ == '__main__':
    arguments = [a for a in sys.argv[1:] if a != '--report']
    screenshot = Image.open(arguments[0]).convert('RGB')
    for item in arguments[1:]:
        name, place = item.split('=')
        x, y = (int(v) for v in place.split(','))
        icon = cut(screenshot, x, y)
        path = os.path.join(OUT, f'fertile-mission-{name}.png')
        icon.save(path)
        if '--report' in sys.argv:
            kept = sum(1 for a in icon.getchannel("A").get_flattened_data() if a > 128) / (icon.width * icon.height)
            print(f'{name}: {icon.width} x {icon.height}, {kept:.0%} solid')
