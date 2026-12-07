"""Turns the Symphony mission icons into vectors (her, 7 Dec: "turn them all into vectors ... we're gonna need them for
future events too"): each icon's outline is traced from its picture (public/images/festival/fertile-mission-*.png,
cut from the game) into smooth curves, gaps included, and drawn in one colour, so every icon matches and stays sharp
at any size.

  python3 tools/images/trace-mission-icons.py [NAME ...]
Writes public/images/festival/missions/NAME.svg for every icon picture (or only the names given).
A new icon: cut it with tools/images/cut-mission-icons.py, then run this.
"""
import glob, os, sys
import cv2
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
PICTURES = os.path.join(HERE, '..', '..', 'public', 'images', 'festival')
OUT = os.path.join(PICTURES, 'missions')
SCALE = 6                       # traced at six times the picture's size, so the curves come out smooth
TOP_COLOUR, BOTTOM_COLOUR = '#A4561F', '#B15C1F'   # the cut Fertile icons' own colour, top and bottom
SMALLEST_SHAPE = 2.0            # shapes smaller than this many square pixels (a speck) are left out


def outline(points: np.ndarray) -> str:
    """One closed shape as smooth curves: through the middle of each side, bending at each corner point."""
    points = [p / SCALE for p in points.reshape(-1, 2).astype(float)]
    middles = [(points[i] + points[(i + 1) % len(points)]) / 2 for i in range(len(points))]
    path = f'M{middles[-1][0]:.2f} {middles[-1][1]:.2f}'
    for corner, middle in zip(points, middles):
        path += f'Q{corner[0]:.2f} {corner[1]:.2f} {middle[0]:.2f} {middle[1]:.2f}'
    return path + 'Z'


def trace(picture_path: str) -> str:
    picture = Image.open(picture_path).convert('RGBA')
    width, height = picture.size
    alpha = picture.getchannel('A').resize((width * SCALE, height * SCALE), Image.LANCZOS)
    alpha = alpha.filter(ImageFilter.GaussianBlur(SCALE / 3))
    solid = (np.array(alpha) > 128).astype(np.uint8) * 255
    # Every outline, outer edges and the edges of gaps alike: drawn with the even-odd rule, a gap stays see-through.
    contours, _ = cv2.findContours(solid, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    shapes = []
    for contour in contours:
        if cv2.contourArea(contour) / (SCALE * SCALE) < SMALLEST_SHAPE:
            continue
        simpler = cv2.approxPolyDP(contour, SCALE * 0.25, True)
        if len(simpler) >= 3:
            shapes.append(outline(simpler))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">'
            '<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{TOP_COLOUR}"/><stop offset="1" stop-color="{BOTTOM_COLOUR}"/>'
            f'</linearGradient></defs><path fill="url(#c)" fill-rule="evenodd" d="{"".join(shapes)}"/></svg>\n')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or sorted(os.path.basename(p)[len('fertile-mission-'):-4]
                                   for p in glob.glob(os.path.join(PICTURES, 'fertile-mission-*.png')))
    for name in names:
        svg = trace(os.path.join(PICTURES, f'fertile-mission-{name}.png'))
        with open(os.path.join(OUT, f'{name}.svg'), 'w') as file:
            file.write(svg)
        print(f'{name}: {len(svg) // 1024 + 1} KB')
