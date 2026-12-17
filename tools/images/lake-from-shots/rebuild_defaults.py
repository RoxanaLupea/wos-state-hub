# Rebuild a lake from the default pieces only: each tile's corners (water or land) decide its piece.
import json, os, sys, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = []")[0])
edge_band = diamond & ~cv2.erode(diamond.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
def lake_water(img):
    # only ice that runs on past the tile's edge: arrows, lines and chips in the snow are not lake
    m = water_of(img) & diamond
    k, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    keep = [i for i in range(1, k) if (edge_band & (lab == i)).sum() > 40]
    return np.isin(lab, keep)
T = json.load(open('pieces/pieces.json'))
default = {}
for t in sorted(T, key=lambda t: -t['copies']):
    default.setdefault(t['corners'], t['piece'])          # the shape the game uses most
json.dump(default, open('pieces/defaults.json', 'w'), indent=1)
P = {n: cv2.imread('pieces/' + n + '.png', cv2.IMREAD_UNCHANGED) for n in default.values()}
SNOW = np.array((232, 214, 214), np.uint8)
for lake in sys.argv[1:]:
    cells = {tuple(map(int, f[2:-4].split('_'))): f for f in os.listdir(f'{lake}_tiles') if f.endswith('.png')}
    pos = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in cells}
    x0 = min(p[0] for p in pos.values()) - 275; y0 = min(p[1] for p in pos.values()) - 195
    W = max(p[0] for p in pos.values()) - x0 + 275; H = max(p[1] for p in pos.values()) - y0 + 195
    canvas = np.zeros((H, W, 3), np.uint8); canvas[:] = SNOW
    for k, f in cells.items():
        t = cv2.imread(f'{lake}_tiles/{f}', cv2.IMREAD_UNCHANGED)
        w = lake_water(t[..., :3]).astype(np.uint8)
        if w.sum() < 0.02 * diamond.sum():
            continue
        code = corners_of(w)
        if code not in default:
            continue
        p = P[default[code]]; a = p[..., 3:] / 255.0
        px, py = pos[k][0] - 275 - x0, pos[k][1] - 195 - y0
        reg = canvas[py:py + TH, px:px + TW]
        reg[:] = (p[..., :3] * a + reg * (1 - a)).astype(np.uint8)
    cv2.imwrite(f'{lake}_defaults.png', canvas)
    cv2.imwrite(f'/home/claude/{lake}_from_default_pieces.jpg', cv2.resize(canvas, None, fx=0.45, fy=0.45, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])
print(default)
