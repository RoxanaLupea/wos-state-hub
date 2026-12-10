"""Clears the light grey and white left around a cut picture's edge (a soft shadow from its white page), keeping the item.

Usage: python3 -I tools/images/clear-light-edge.py PICTURE.png [OUT.png]
Starting from the see-through outside, it spreads through light, colourless pixels (a drop shadow, white specks) and
makes them see-through, so it never reaches pixels shut inside the item's dark outline. Prints how many it cleared.
"""
import sys
from collections import deque

from PIL import Image

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else src
picture = Image.open(src).convert('RGBA')
width, height = picture.size
pixels = picture.load()


def light_grey(x: int, y: int) -> bool:
    """A pixel the page's shadow left: light and almost without colour."""
    red, green, blue, alpha = pixels[x, y]
    return alpha > 0 and min(red, green, blue) > 150 and max(red, green, blue) - min(red, green, blue) < 30


seen = [[False] * height for _ in range(width)]
queue = deque((x, y) for x in range(width) for y in range(height) if pixels[x, y][3] == 0)
for x, y in queue:
    seen[x][y] = True
cleared = 0
while queue:
    x, y = queue.popleft()
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < width and 0 <= ny < height and not seen[nx][ny]:
            seen[nx][ny] = True
            if light_grey(nx, ny):
                pixels[nx, ny] = (0, 0, 0, 0)
                cleared += 1
                queue.append((nx, ny))
picture.save(out)
print(src, 'cleared', cleared, 'pixels')
