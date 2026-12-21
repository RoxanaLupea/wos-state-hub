# The zones' colour weights for the layered ground (map-ground.ts GroundZone): where each zone's colours apply, 1 inside,
# sliding to the next zone's over the border as in the game. Her border shots (21 Dec, X:329 Y:521, steps 4 and 5):
# Icefield to Tundra slides over about 90 tiles around X (and Y) 300 and 900. Fertile Land and the grey area are left
# to their old ground (their old weights are cut out of the Tundra's) until she shoots them.
#   python3 make_zone_weights.py GROUND_DIR    (pictures 600 x 600, one pixel = 2 x 2 tiles, as the old weights)
import sys, cv2, numpy as np
d = sys.argv[1]
t = (np.arange(600) * 2 + 1).astype(np.float32)
def smooth(a, b, v): s = np.clip((v - a) / (b - a), 0, 1); return s * s * (3 - 2 * s)
side = smooth(255, 345, t) * (1 - smooth(855, 945, t))                  # along X (columns) and Y (rows)
square = side[None, :] * side[:, None]
old = lambda name: cv2.imread(f'{d}/weight-{name}-near.webp', 0).astype(np.float32) / 255
grey = old('grey'); fertile = old('fertile') * (1 - grey)
tundra = square * (1 - old('fertile')) * (1 - grey)
icefield = 1 - square
for name, w in (('icefield', icefield), ('tundra', tundra), ('fertile', fertile), ('grey', grey)):
    cv2.imwrite(f'{d}/zone-{name}.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
print('written')
