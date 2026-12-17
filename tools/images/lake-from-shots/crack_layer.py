# The game's cracks and shading as one layer: how much each spot of real ice is lighter or darker than plain ice.
# Taken from her screenshots of a lake, then laid over that lake rebuilt from the default pieces.
import os, sys, json, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = []")[0])
full = cv2.imread('full_ice.png').astype(np.float32)
plain = full[diamond].mean(0)                                  # the plain ice colour
for lake in sys.argv[1:]:
    cells = {tuple(map(int, f[2:-4].split('_'))): f for f in os.listdir(f'{lake}_tiles') if f.endswith('.png')}
    pos = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in cells}
    x0 = min(p[0] for p in pos.values()) - 275; y0 = min(p[1] for p in pos.values()) - 195
    W = max(p[0] for p in pos.values()) - x0 + 275; H = max(p[1] for p in pos.values()) - y0 + 195
    real = np.zeros((H, W, 3), np.uint8); known = np.zeros((H, W), bool)
    for k, f in cells.items():
        t = cv2.imread(f'{lake}_tiles/{f}', cv2.IMREAD_UNCHANGED)
        px, py = pos[k][0] - 275 - x0, pos[k][1] - 195 - y0
        a = t[..., 3] > 0
        real[py:py + TH, px:px + TW][a] = t[..., :3][a]; known[py:py + TH, px:px + TW] |= a
    ice = water_of(real).astype(bool) & known
    # the light of each screenshot differs: take it out at a large scale, keep the cracks and the shading
    r = real.astype(np.float32)
    big = cv2.GaussianBlur(r * ice[..., None], (0, 0), 120) / np.maximum(cv2.GaussianBlur(ice.astype(np.float32), (0, 0), 120), 1e-3)[..., None]
    layer = np.where(ice[..., None], r / np.maximum(big, 1) , 1.0)            # 1 = plain, above 1 = lighter (cracks)
    # the light's sparkle: a wide bright patch, not a thin crack line - left out
    bright = (layer.mean(2) > 1.12).astype(np.uint8)
    blob = cv2.dilate(cv2.morphologyEx(bright, cv2.MORPH_OPEN, np.ones((25, 25), np.uint8)), np.ones((9, 9), np.uint8)) > 0
    layer[blob] = 1.0
    real_inside = cv2.distanceTransform(ice.astype(np.uint8), cv2.DIST_L2, 5)
    np.save(f'{lake}_cracks.npy', layer.astype(np.float16))
    built = cv2.imread(f'{lake}_rebuilt.png').astype(np.float32)
    built_ice = water_of(built.astype(np.uint8)).astype(bool)
    # on the rebuilt lake: only where it is plain ice (away from the shore), so the shore stays as in the pieces
    inside = cv2.distanceTransform(built_ice.astype(np.uint8), cv2.DIST_L2, 5)
    w = (np.clip((inside - 8) / 12, 0, 1) * np.clip((real_inside - 8) / 12, 0, 1))[..., None]   # away from both shores
    out = built * (1 - w) + built * layer * w
    cv2.imwrite(f'/home/claude/{lake}_with_cracks.jpg', cv2.resize(out.clip(0, 255).astype(np.uint8), None, fx=0.45, fy=0.45, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
    cv2.imwrite(f'/home/claude/{lake}_game_for_comparison.jpg', cv2.resize(np.where(known[..., None], real, np.uint8([232, 214, 214])), None, fx=0.45, fy=0.45, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(lake, 'done')
