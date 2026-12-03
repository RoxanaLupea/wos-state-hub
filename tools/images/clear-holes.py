"""Clears the white background left inside a cut picture: the holes the outline closes in (inside a bow, a ribbon loop).

Run it after cut-her-picture.py when the picture has such holes.

Usage:
    python3 tools/images/clear-holes.py PICTURE.png [--min-area 100]

A hole is a patch of near-white grey (every channel 238 or more, the channels within 10 of each other) of at least
MIN_AREA pixels. Warm whites (bandages, cloth) differ by more than 10 between red and blue, so they stay. The hole's
light edge pixels are made half see-through, so no white line shows on a dark page. The picture is saved in place.

Not for silver or steel pictures (a shield, a blade): their highlights are near-white grey too and get cleared (4 Dec).
Look at the result on a red background before keeping it.
"""

import argparse

import numpy as np
from PIL import Image
from scipy import ndimage


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('picture')
    parser.add_argument('--min-area', type=int, default=100)
    args = parser.parse_args()

    picture = np.array(Image.open(args.picture).convert('RGBA')).astype(np.int32)
    colour = picture[:, :, :3]
    lightest = colour.min(axis=2)
    spread = colour.max(axis=2) - lightest
    near_white = (lightest >= 238) & (spread <= 10) & (picture[:, :, 3] > 0)

    patches, count = ndimage.label(near_white)
    sizes = ndimage.sum(near_white, patches, range(1, count + 1))
    holes = np.isin(patches, [index + 1 for index, size in enumerate(sizes) if size >= args.min_area])
    picture[holes, 3] = 0

    # Light pixels on the hole's edge fade out by how white they are.
    edge = ndimage.binary_dilation(holes, iterations=2) & ~holes
    whiteness = np.clip((lightest - 200) / 55.0, 0, 1)
    fade = edge & (spread <= 30)
    picture[fade, 3] = (picture[fade, 3] * (1 - whiteness[fade])).astype(np.int32)

    Image.fromarray(picture.astype(np.uint8), 'RGBA').save(args.picture)
    print(f'{int(holes.sum())} pixels cleared in {len([s for s in sizes if s >= args.min_area])} holes')


if __name__ == '__main__':
    main()
