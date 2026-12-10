"""Trims the empty transparent border off item pictures, so the item fills its tile like the game's own pictures.

Usage: python3 tools/images/trim-transparent.py FOLDER [MARGIN]
Each PNG in FOLDER is cut to the box of its visible pixels, made square around it with MARGIN (a share of the item's
size, default 0.04) on every side, and saved at its old size. Written for the WOS Wiki widget pictures (10 Dec).
"""
import glob, sys
from PIL import Image

folder = sys.argv[1]
margin = float(sys.argv[2]) if len(sys.argv) > 2 else 0.04
for path in sorted(glob.glob(folder.rstrip('/') + '/*.png')):
    image = Image.open(path).convert('RGBA')
    size = image.size[0]
    box = image.getchannel('A').point(lambda alpha: 255 if alpha > 12 else 0).getbbox()
    if not box:
        continue
    item = image.crop(box)
    side = int(max(item.size) * (1 + 2 * margin))
    square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    square.paste(item, ((side - item.size[0]) // 2, (side - item.size[1]) // 2))
    square.resize((size, size), Image.LANCZOS).save(path)
    print(path.split('/')[-1], 'item was', f'{max(item.size) * 100 // size}%')
