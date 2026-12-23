# The zones' colour weights for the layered ground (map-ground.ts GroundZone): where each zone's colours apply, 1 inside,
# sliding to the next zone's over the border as in the game. Her border shots (21 Dec, X:329 Y:521, steps 4 and 5):
# Icefield to Tundra slides over about 90 tiles around X (and Y) 300 and 900. Fertile Land and the grey area are left
# to their old ground (their old weights are cut out of the Tundra's) until she shoots them.
#   python3 make_zone_weights.py GROUND_DIR    (pictures 1200 x 1200, one pixel a tile)
import sys, cv2, numpy as np
d = sys.argv[1]
t = (np.arange(1200) + 0.5).astype(np.float32)
def smooth(a, b, v): s = np.clip((v - a) / (b - a), 0, 1); return s * s * (3 - 2 * s)
X, Y = np.meshgrid(t, t)
def square(middle, half, slide):
    """1 inside a square of the map's tiles, 0 outside, the two zones sliding into each other over `slide` tiles centred
    on its edge, as much on one side as on the other (her, 21 Dec 13:11: the areas keep their shape and their corners,
    only the way they look blends; the Tundra lighter by the Icefield and the Icefield darker by the Tundra). Measured
    as the farther of the two distances to the middle, so the blend keeps the corner's V."""
    outside = np.maximum(np.abs(X - middle), np.abs(Y - middle)) - half
    return 1 - smooth(-slide / 2, slide / 2, outside)
# The zones by the game's squares (her, 16 Dec): Tundra 300-899, Fertile Land 450-749; the grey area round the castle
# (her, 15 Dec: the red zone 4 rows around the castle's square, then about 15 rows of grey fading out)
tundra_all = square(600, 300, 90)
fertile_all = square(600, 105, 90)   # the Tundra keeps its look up to Fertile Land's edge (150) and fades into Fertile only
                                     # inside it, over 90 tiles (her, 22 Dec 16:10, 16:17)
# The grey area round the castle, the Ruins, out to X:552 Y:552 (her screenshot, 16 Dec 17:31), 48 tiles from the middle;
# its edge ragged and visible where the areas end (her, 21 Dec 12:42): pushed in and out by smooth noise, a tile or two soft
rng = np.random.default_rng(1458)
def noise(scale):
    f = np.fft.fftfreq(1200); k = np.hypot(*np.meshgrid(f, f)) * scale
    z = np.fft.ifft2(np.fft.fft2(rng.standard_normal((1200, 1200))) * np.exp(-(k * 6) ** 2)).real
    return z / z.std()
ragged = 1.5 * noise(1.5)   # a diamond on screen, its edge only a little ragged (her, 21 Dec 12:48)
qx, qy = np.abs(X - 600) - 46, np.abs(Y - 600) - 46
reach = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 2   # 48 from the middle, corners barely rounded
grey = 1 - smooth(-2, 2, reach)   # a plain soft fade, no ragged edge, as the forts' ruins (her, 22 Dec 17:18)
fertile = fertile_all   # whole: the grey area is drawn over it and goes when zoomed out (her, 21 Dec 13:40)
tundra = tundra_all * (1 - fertile_all) * (1 - grey)
icefield = 1 - tundra_all
for name, w in (('icefield', icefield), ('tundra', tundra), ('fertile', fertile), ('grey', grey)):
    cv2.imwrite(f'{d}/zone-{name}.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])

# Zoomed out, the zones' borders are drawn along shapes, not as a gradient (her, 21 Dec 13:56: a colour fading into the
# snow with no edge is a shape the game does not have): across the border's 90 tiles each place is one zone or the
# other, the line between them following the outlines of the game's big shapes (the far layer's, before thinning).
# Two pixels a tile.   python3 make_zone_weights.py GROUND_DIR SHAPES.svg
if len(sys.argv) > 2:
    import re, cairocffi as cairo
    side = 2400
    surface = cairo.ImageSurface(cairo.FORMAT_A8, side, side)
    pen = cairo.Context(surface); pen.scale(2, 2); pen.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for piece in re.search(r' d="([^"]*)"', open(sys.argv[2]).read()).group(1).split('Z'):
        points = re.findall(r'(-?[\d.]+) (-?[\d.]+)', piece)
        if len(points) < 3: continue
        pen.move_to(float(points[0][0]), float(points[0][1]))
        for a, b in points[1:]: pen.line_to(float(a), float(b))
        pen.close_path()
    pen.fill(); surface.flush()
    shapes = np.ndarray((side, surface.get_stride()), np.uint8, surface.get_data())[:, :side].astype(np.float32) / 255
    big = lambda w: cv2.resize(w.astype(np.float32), (side, side), interpolation=cv2.INTER_LINEAR)
    def along(w, shapes):
        # how far inside (+) or outside (-) a shape each place is, in tiles: the border sits where that matches how far
        # across the 90 tiles it is, so it runs along the shapes' outlines, a little in or out of them
        inside = shapes > 0.5
        signed = (cv2.distanceTransform(inside.astype(np.uint8), cv2.DIST_L2, 5) -
                  cv2.distanceTransform((~inside).astype(np.uint8), cv2.DIST_L2, 5)) / 2
        line = 0.5 - np.clip(signed / 24, -0.48, 0.48)
        return smooth(-0.01, 0.01, big(w) - line)
    tundra_all_far = along(tundra_all, shapes)
    fertile_all_far = along(fertile_all, shapes.T)             # another part of the shapes for the inner border
    grey_far = big(grey)
    far = {'icefield': 1 - tundra_all_far, 'tundra': tundra_all_far * (1 - fertile_all_far) * (1 - grey_far),
           'fertile': fertile_all_far, 'grey': grey_far}
    for name, w in far.items():
        cv2.imwrite(f'{d}/zone-{name}-far.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
    print('far written')
print('written')
