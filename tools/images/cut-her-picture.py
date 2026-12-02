"""Cuts one of Roxanne's clean pictures (drawn on white) out of its background, for public/images.

Usage:
    python3 tools/images/cut-her-picture.py SOURCE OUTPUT.png [--mode sticker|dish] [--size 512] [--shadow-from 0.6]

sticker: a drawing with a dark outline (tab logos, point icons, chef hats). Everything outside the outline that is
    white or grey (the white ring around the sticker and its shadow) is taken away. Coloured glow outside the outline
    (the beaver's trail) is kept, see-through where it fades into the white.
dish: a painted object with no dark outline (the dishes). The object is found with GrabCut, started from the picture's
    border as background; the grey shadow under it is taken away as background.

Both: the edge is softened by about a pixel and the white is taken out of the half-see-through edge pixels, so no
white line shows on a dark page. The result is cropped to the picture and saved with its longest side SIZE pixels.
"""

import argparse

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

WORKING_SIZE = 1024


def load(path):
    picture = Image.open(path).convert('RGB')
    picture.thumbnail((WORKING_SIZE, WORKING_SIZE), Image.LANCZOS)
    return np.asarray(picture).astype(np.float32)


def lightness_and_saturation(rgb):
    brightest = rgb.max(axis=2)
    darkest = rgb.min(axis=2)
    saturation = (brightest - darkest) / np.maximum(brightest, 1)
    return rgb.mean(axis=2), saturation


def connected_to_border(region):
    """The parts of a yes/no region that touch the picture's border."""
    labels, _ = ndimage.label(region)
    border_labels = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
    return np.isin(labels, list(border_labels))


def sticker_alpha(rgb):
    lightness, saturation = lightness_and_saturation(rgb)
    # Everything light that the border reaches without crossing the dark outline: the white, the white ring, the
    # grey shadow, and any coloured glow drawn outside the outline.
    outside = connected_to_border(lightness > 110)
    # A white ring cut off from the border by a thin grey line of shadow still goes: any white or grey patch that
    # touches what is already outside is outside too.
    plain = (lightness > 80) & (saturation < 0.12)
    labels, _ = ndimage.label(plain)
    touching = set(np.unique(labels[ndimage.binary_dilation(outside, iterations=2) & plain])) - {0}
    outside = outside | np.isin(labels, list(touching))
    # Outside the outline, the white and grey that reach the border go. Coloured glow stays as light, in the colours
    # it was drawn: as solid as its colour is strong, so its pale outer bloom fades away. White-hot middles of stars,
    # which have no colour but sit inside strong glow, stay solid. (Taking the white out of a glow drawn on white
    # turns it dark and muddy on a dark page, so the colours are kept.)
    background = connected_to_border((lightness > 110) & (saturation < 0.16))
    glow = outside & ~background
    glow_alpha = np.clip((saturation - 0.18) / 0.32, 0, 1) ** 0.8
    strong = glow & (glow_alpha > 0.5)
    middles = ndimage.binary_fill_holes(strong) & ~strong & glow
    glow_alpha = np.where(middles, 0.95, glow_alpha)
    keep_drawn_colours = glow
    # The thin line some stickers have along the edge of their shadow goes, and with it the white ring it closed in:
    # thin strokes away from the drawing do not survive a small opening, while the drawing's own details next to it
    # are kept.
    body = ~outside
    solid = ndimage.binary_opening(body, iterations=2)
    labels, count = ndimage.label(solid)
    if count:
        sizes = ndimage.sum(solid, labels, range(1, count + 1))
        solid = np.isin(labels, 1 + np.flatnonzero(sizes > 0.01 * sizes.max()))
    body = body & ndimage.binary_dilation(solid, iterations=3)
    labels, _ = ndimage.label(plain & body)
    touching = set(np.unique(labels[ndimage.binary_dilation(~body, iterations=2) & plain & body])) - {0}
    body = body & ~np.isin(labels, list(touching))
    return np.where(glow, glow_alpha, np.where(body, 1.0, 0.0)), keep_drawn_colours



def dish_alpha(rgb, shadow_from=0.0):
    lightness, saturation = lightness_and_saturation(rgb)
    height, width = lightness.shape
    image = rgb.astype(np.uint8)[:, :, ::-1].copy()
    mask = np.full((height, width), cv2.GC_PR_FGD, np.uint8)
    near_white = connected_to_border((lightness > 236) & (saturation < 0.06))
    mask[near_white] = cv2.GC_BGD
    # The shadow: grey, no colour, reached from the white around it.
    shadow = connected_to_border((lightness > 150) & (saturation < 0.07)) & ~near_white
    # --shadow-from: the shadow is only looked for below that part of the height, so a light grey frame at the top
    # (Artisan's Trove's red chest, its silver lid) is not taken for shadow.
    shadow[:int(height * shadow_from)] = False
    mask[shadow] = cv2.GC_PR_BGD
    background_model = np.zeros((1, 65), np.float64)
    foreground_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(image, mask, None, background_model, foreground_model, 6, cv2.GC_INIT_WITH_MASK)
    keep = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
    # Keep the largest piece and fill holes in it; crumbs left on the background go.
    labels, count = ndimage.label(keep)
    if count:
        sizes = ndimage.sum(keep, labels, range(1, count + 1))
        keep = labels == (1 + int(np.argmax(sizes)))
    keep = ndimage.binary_fill_holes(keep)
    return keep.astype(np.float32), np.zeros_like(keep)


def soften_and_clean(rgb, alpha, keep_colours):
    # Pull the edge in by a pixel, then soften it, so no background is left in the edge.
    hard = alpha >= 0.999
    pulled_in = ndimage.binary_erosion(hard, iterations=1)
    soft_edge = cv2.GaussianBlur(pulled_in.astype(np.float32), (0, 0), 0.9)
    alpha = np.where(hard | (alpha < 0.999), np.minimum(np.maximum(alpha * (alpha < 0.999), soft_edge), 1), soft_edge)
    # Take the white out of the half-see-through pixels.
    safe_alpha = np.maximum(alpha, 0.05)[..., None]
    cleaned = (rgb - (1 - safe_alpha) * 255.0) / safe_alpha
    cleaned = np.where((alpha[..., None] > 0.98) | keep_colours[..., None], rgb, np.clip(cleaned, 0, 255))
    return cleaned, alpha


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('source')
    parser.add_argument('output')
    parser.add_argument('--mode', choices=['sticker', 'dish'], default='sticker')
    parser.add_argument('--size', type=int, default=512)
    parser.add_argument('--shadow-from', type=float, default=0.0,
                        help='dish: look for the shadow only below this fraction of the height (0.6 = the lower 40%%)')
    arguments = parser.parse_args()

    rgb = load(arguments.source)
    alpha, glow = sticker_alpha(rgb) if arguments.mode == 'sticker' else dish_alpha(rgb, arguments.shadow_from)
    rgb, alpha = soften_and_clean(rgb, alpha, glow)
    picture = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    picture = picture.crop(picture.getchannel('A').point(lambda value: 255 if value > 8 else 0).getbbox())
    picture.thumbnail((arguments.size, arguments.size), Image.LANCZOS)
    picture.save(arguments.output)


if __name__ == '__main__':
    main()
