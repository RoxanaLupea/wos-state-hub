"""Traces the State Hub fox logo (her picture: light lines on a dark background) into vector files.
Usage: python3 tools/icons/trace_logo.py SOURCE.png OUT_FOLDER
Writes logo-light.svg and logo-dark.svg (fox and STATE HUB), fox-light.svg and fox-dark.svg (the fox alone, for
small places) and favicon.svg (the fox, dark on a light browser, light on a dark one).
Colours (Roxanne, 3 Dec, "light B" and "dark A"): light runs from the site's blue #8BB7F4 to the page-glow violet
#9678EB; dark from the site's deep blue #3E63AE to a deep violet at the same depth.
"""
import re
import sys
import cv2
import numpy as np
from PIL import Image, ImageFilter

UPSCALE = 4          # trace at 4x so curves come out smooth
SMOOTH = 2.2         # how much each outline is smoothed along its length, in source pixels
STEP = 4          # one curve point every this many source pixels

def alpha_of(path):
    im = Image.open(path).convert('RGB')
    small = im.resize((96, 96), Image.BOX).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(4))
    c = np.asarray(im).astype(float)
    b = np.minimum(np.asarray(small.resize(im.size, Image.BICUBIC)).astype(float), c)
    return np.max((c - b) / np.maximum(255 - b, 1), axis=2)   # how far each pixel is from the background, 0..1

def outlines(alpha):
    big = cv2.resize(alpha.astype(np.float32), None, fx=UPSCALE, fy=UPSCALE, interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), UPSCALE * 0.6)
    mask = (big > 0.5).astype(np.uint8)      # the line itself, without its glow
    found, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    return [c[:, 0, :].astype(float) / UPSCALE for c in found if cv2.contourArea(c) > (UPSCALE * 8) ** 2]

def smooth_closed(points):
    n = len(points)
    k = max(3, int(SMOOTH * 3) * 2 + 1)
    kernel = cv2.getGaussianKernel(k, SMOOTH * UPSCALE / UPSCALE * 1.0)[:, 0]
    pad = np.vstack([points[-k:], points, points[:k]])
    sm = np.column_stack([np.convolve(pad[:, i], kernel, mode='same') for i in range(2)])[k:k + n]
    # keep corners sharper: blend back toward the original where the outline turns hard
    return sm

def path_of(points, step=None):
    step = step or STEP
    pts = smooth_closed(points)
    length = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    keep = max(4, int(length[-1] / step))
    idx = np.linspace(0, len(pts), keep, endpoint=False).astype(int)
    p = pts[idx]
    n = len(p)
    d = [f'M{p[0][0]:.1f},{p[0][1]:.1f}']
    for i in range(n):            # Catmull-Rom through the points, written as cubic curves
        p0, p1, p2, p3 = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        c1 = p1 + (p2 - p0) / 6
        c2 = p2 - (p3 - p1) / 6
        d.append(f'C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}')
    return ''.join(d) + 'Z'

LIGHT = [(0, '#8BB7F4'), (0.55, '#8FB2F3'), (1, '#9678EB')]
DARK = [(0, '#3E63AE'), (0.55, '#4A5DB4'), (1, '#6650C0')]
TEXT_TOP = 842      # in her picture the letters start below this row; everything above is the fox

def gradient(gid, stops, box):
    x0, y0, x1, y1 = box
    inner = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{x0:.0f}" y1="{y0:.0f}" '
            f'x2="{x1:.0f}" y2="{y1:.0f}">{inner}</linearGradient>')

def svg_file(d, box, body):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    side = max(w, h)          # square, centred, so it sits the same in every icon
    sx, sy = x0 - (side - w) / 2, y0 - (side - h) / 2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{sx:.0f} {sy:.0f} {side:.0f} {side:.0f}">\n'
            f'{body}\n</svg>\n')

def main(source, out):
    shapes = outlines(alpha_of(source))
    fox = [s for s in shapes if s[:, 1].max() < TEXT_TOP]
    for name, group in (('logo', shapes), ('fox', fox)):
        pts = np.vstack(group)
        box = (*(pts.min(0) - 12), *(pts.max(0) + 12))
        d = ''.join(path_of(s) for s in group)
        for tone, stops in (('light', LIGHT), ('dark', DARK)):
            body = f'<defs>{gradient("g", stops, box)}</defs><path fill="url(#g)" fill-rule="evenodd" d="{d}"/>'
            open(f'{out}/{name}-{tone}.svg', 'w').write(svg_file(d, box, body))
        if name == 'fox':
            d = ''.join(path_of(s, step=9) for s in group)    # a tab icon is 16-32 px: fewer points, same shape
            d = re.sub(r'(\d+)\.\d', r'\1', d)                 # whole pixels are plenty at this size
            body = (f'<style>path{{fill:url(#k)}}@media (prefers-color-scheme: dark){{path{{fill:url(#l)}}}}</style>'
                    f'<defs>{gradient("l", LIGHT, box)}{gradient("k", DARK, box)}</defs>'
                    f'<path fill-rule="evenodd" d="{d}"/>')
            open(f'{out}/favicon.svg', 'w').write(svg_file(d, box, body))
    print(len(shapes), 'shapes,', len(fox), 'in the fox')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
