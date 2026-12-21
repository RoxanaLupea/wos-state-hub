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
fertile_all = square(600, 150, 90)   # its slide not measured yet: the Tundra's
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
grey = 1 - smooth(-1, 1, (reach - ragged) / 1.2)
fertile = fertile_all   # whole: the grey area is drawn over it and goes when zoomed out (her, 21 Dec 13:40)
tundra = tundra_all * (1 - fertile_all) * (1 - grey)
icefield = 1 - tundra_all
for name, w in (('icefield', icefield), ('tundra', tundra), ('fertile', fertile), ('grey', grey)):
    cv2.imwrite(f'{d}/zone-{name}.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
print('written')
