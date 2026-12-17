# Rebuild a lake from the clean pieces only: each tile gets the piece whose shore matches it best.
import json, os, sys, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = json.load")[0])
T = [t for t in json.load(open('pieces/pieces.json')) if t['copies'] >= 2]
P = {t['piece']: cv2.imread('pieces/' + t['piece'] + '.png', cv2.IMREAD_UNCHANGED) for t in T}
masks = {k: (v[..., 3] > 128) for k, v in P.items()}
SNOW = np.array((232, 214, 214), np.uint8)       # plain map snow behind (BGR), for the picture only
for lake in sys.argv[1:]:
    files = [f for f in os.listdir(f'{lake}_tiles') if f.endswith('.png')]
    cells = {tuple(map(int, f[2:-4].split('_'))): f for f in files}
    pos = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in cells}
    x0 = min(p[0] for p in pos.values()) - 275; y0 = min(p[1] for p in pos.values()) - 195
    W = max(p[0] for p in pos.values()) - x0 + 275; H = max(p[1] for p in pos.values()) - y0 + 195
    canvas = np.zeros((H, W, 3), np.uint8); canvas[:] = SNOW
    chosen = {}
    for k, f in cells.items():
        t = cv2.imread(f'{lake}_tiles/{f}', cv2.IMREAD_UNCHANGED)
        w = water_of(t[..., :3]).astype(bool) & diamond & (t[..., 3] > 0)
        if w.sum() < 0.02 * diamond.sum():
            continue                                    # land
        best = min(masks, key=lambda n: (masks[n] ^ w)[diamond].sum())
        chosen[k] = best
        px, py = pos[k][0] - 275 - x0, pos[k][1] - 195 - y0
        p = P[best]; a = p[..., 3:] / 255.0
        reg = canvas[py:py + TH, px:px + TW]
        reg[:] = (p[..., :3] * a + reg * (1 - a)).astype(np.uint8)
    cv2.imwrite(f'{lake}_rebuilt.png', canvas)
    print(lake, len(chosen), 'tiles from', len(set(chosen.values())), 'pieces')
