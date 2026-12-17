# One more lake piece from one clean screenshot (her, 18 Dec 00:26: "cut the new one and add it in the options"), made
# the way make_pieces.py makes the others: land made transparent past the shore, the ice past the shore evened to the
# full ice, then its corners and where its ice meets each edge written next to the others.
#   python3 add_one_piece.py SHOT CENTRE_X CENTRE_Y NAME REPO
# SHOT at zoom 1 (a tile 550 x 389, as her lake screenshots); CENTRE: the tile's middle on that screenshot, found on the
# grid of the selected (red) tile in it; the tile must not be under the red or the game's buttons.
import json, os, sys, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = []")[0])     # water_of, corners_of, diamond, TW, TH, FADE
_test = open('algorithm_test.py').read()
exec(_test[_test.index('CORNER = '):_test.index('T = json.load')])  # CORNER, EDGES, N, edge_profile
SHOT, CX, CY, NAME, REPO = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]

shot = cv2.imread(SHOT)
x0, y0 = int(round(CX - TW / 2)), int(round(CY - TH / 2))
middle = shot[y0:y0 + TH, x0:x0 + TW].copy()
assert middle.shape[:2] == (TH, TW), 'the tile is not wholly on the screenshot'

# the shore line: water, with the white lips and small gaps inside it filled; land stays out
water = water_of(middle)
holes = cv2.bitwise_not(water * 255)
k, lab, st, _ = cv2.connectedComponentsWithStats((holes > 0).astype(np.uint8))
for i in range(1, k):
    x, y, w, h, area = st[i]
    touches_edge = x == 0 or y == 0 or x + w >= TW or y + h >= TH
    if area < 0.02 * TW * TH and not touches_edge:
        water[lab == i] = 1
near = cv2.distanceTransform((1 - water).astype(np.uint8), cv2.DIST_L2, 5) < 35
white = (middle[..., 2] > 228) & (middle[..., 1] > 228)
water = ((water > 0) | (near & white)).astype(np.uint8)
water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
water = water & diamond
# land is only what reaches a land corner: a crack or a patch of light inside the ice (one screenshot keeps them) is ice
spots = {'T': (275, 22), 'R': (520, 195), 'B': (275, 368), 'L': (30, 195)}
k3, lab3 = cv2.connectedComponents(((1 - water) & diamond).astype(np.uint8))
land_parts = {lab3[y, x] for name, (x, y) in spots.items() if lab3[y, x] and not water[y - 10:y + 11, x - 14:x + 15].mean() > 0.5}
water = (diamond & ~np.isin(lab3, list(land_parts))).astype(np.uint8)
outside = cv2.distanceTransform((1 - water).astype(np.uint8), cv2.DIST_L2, 5)
alpha = np.clip(1 - outside / FADE, 0, 1) * diamond

# one screenshot, not the middle of several: the ice away from the shore (cracks, light) becomes the full ice, and the
# shade of the shore is matched to it, as in make_pieces.py
full = cv2.imread('full_ice.png')
ice_only = water.astype(bool)                                   # the ice, cracks and light included
inside = cv2.distanceTransform((ice_only | ~diamond).astype(np.uint8), cv2.DIST_L2, 5)
inside[~ice_only] = 0
sample = (inside > 20) if (inside > 20).sum() > 500 else ice_only.astype(bool)
if sample.sum() > 200:
    gain = full[sample].reshape(-1, 3).mean(0) / np.maximum(middle[sample].reshape(-1, 3).mean(0), 1)
    middle = (middle * gain).clip(0, 255).astype(np.uint8)
flat = np.clip((inside - 20) / 25, 0, 1)[..., None]
middle = (middle * (1 - flat) + full * flat).astype(np.uint8)
ice_only = water.astype(bool)
whiteish = (middle[..., 2] > 200) & (middle[..., 1] > 200) & diamond
land = ~ice_only & diamond & ~whiteish
k2, lab2, _, _ = cv2.connectedComponentsWithStats(whiteish.astype(np.uint8))
touches = set(np.unique(lab2[cv2.dilate(land.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0])) - {0}
inner = whiteish & ~np.isin(lab2, list(touches))
from_land = cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)
glint = (middle.astype(int).sum(2) > full.astype(int).sum(2) + 40) & ice_only & (from_land > 8)
glint = cv2.dilate(glint.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
middle[inner | (glint & ice_only)] = full[inner | (glint & ice_only)]

piece = np.dstack([middle, (alpha * 255).astype(np.uint8)])
bb, gg, rr = [middle[..., i].astype(int) for i in range(3)]
assert not (((rr - bb) > 25) & (alpha > 0.25)).sum() > 50, 'red from a selection in the piece'
code = corners_of(water)
cv2.imwrite(f'{REPO}/public/images/map/lake/v2/{NAME}.webp', piece, [cv2.IMWRITE_WEBP_QUALITY, 92])
edges = {}
for (a, b), _, (c, d) in EDGES:
    for (p, q) in ((a, b), (c, d)):
        edges[f'{p}{q}'] = ''.join('1' if v > 0.5 else '0' for v in edge_profile(piece[..., 3], p, q))
table_file = f'{REPO}/src/data/lake-pieces.json'
table = [t for t in json.load(open(table_file)) if t['name'] != NAME]
table.append({'name': NAME, 'corners': code, 'copies': 1, 'edges': edges})
table.sort(key=lambda t: (t['corners'], -t['copies']))
json.dump(table, open(table_file, 'w'), indent=0)
print(NAME, 'corners', code)
