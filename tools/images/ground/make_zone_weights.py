# The zones' colour weights for the layered ground (map-ground.ts GroundZone): where each zone's colours apply, 1 inside,
# sliding to the next zone's over the border as in the game. Her border shots (21 Dec, X:329 Y:521, steps 4 and 5):
# Icefield to Tundra slides over about 90 tiles around X (and Y) 300 and 900. Fertile Land and the grey area are left
# to their old ground (their old weights are cut out of the Tundra's) until she shoots them.
#   python3 make_zone_weights.py GROUND_DIR    (pictures 600 x 600, one pixel = 2 x 2 tiles, as the old weights)
import sys, cv2, numpy as np
d = sys.argv[1]
t = (np.arange(600) * 2 + 1).astype(np.float32)
def smooth(a, b, v): s = np.clip((v - a) / (b - a), 0, 1); return s * s * (3 - 2 * s)
X, Y = np.meshgrid(t, t)
def rounded_square(middle, half, radius, width):
    """1 inside a square of the map's tiles, its corners rounded, sliding to 0 over 2 x width tiles at its edge (her,
    21 Dec 12:17: the corners faded so no square or diamond shows)."""
    qx, qy = np.abs(X - middle) - (half - radius), np.abs(Y - middle) - (half - radius)
    outside = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - radius
    return 1 - smooth(-1, 1, outside / width)
# The zones by the game's squares (her, 16 Dec): Tundra 300-899, Fertile Land 450-749; the grey area round the castle
# (her, 15 Dec: the red zone 4 rows around the castle's square, then about 15 rows of grey fading out)
tundra_all = rounded_square(600, 300, 180, 50)
fertile_all = rounded_square(600, 150, 110, 45)
grey = rounded_square(600, 20, 10, 9)
fertile = fertile_all * (1 - grey)
tundra = tundra_all * (1 - fertile_all) * (1 - grey)
icefield = 1 - tundra_all
for name, w in (('icefield', icefield), ('tundra', tundra), ('fertile', fertile), ('grey', grey)):
    cv2.imwrite(f'{d}/zone-{name}.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
print('written')
