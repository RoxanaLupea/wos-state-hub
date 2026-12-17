# Does a lake picture use only pieces we have?  python3 check_lake.py FILE_ID [FILE_ID ...]
# 1. where the ice is, in her picture and in every piece we cut
# 2. the game's tile grid on her picture: the size and place where our pieces explain the shore best
# 3. each shore tile against every piece; a tile no piece matches is a missing piece, circled
import sys, os, json, numpy as np, cv2

R = 32                                          # one tile = R x R in "tile space" (u, v)
FULL, NONE = np.ones((R, R), np.float32), np.zeros((R, R), np.float32)

def ice_of(img):
    b, r = img[..., 0].astype(np.int16), img[..., 2].astype(np.int16)
    m = (((b - r) > 40) & (b < 215)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return m

def tile_to_square(tile_ice):
    # a 550 x 390 diamond -> an R x R square, u to the right, v down
    # square pixel (a, b), centred: u = a/R - 0.5, v = b/R - 0.5 ; x = 275 + (u - v)*275, y = 195 - (u + v)*195
    M = np.float32([[275 / R, -275 / R, 275], [-195 / R, -195 / R, 195 + 195]])
    return cv2.warpAffine(tile_ice.astype(np.float32), M, (R, R), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP)

# ---------- the pieces we have ----------
groups = json.load(open('repeat_groups.json'))
library, names = [], []
for g in groups:
    masks = []
    for p in g:
        lake, t = p.split('/')
        img = cv2.imread(f'{lake}_tiles/{t}.png')
        masks.append(tile_to_square(ice_of(img)))
    library.append((np.mean(masks, 0) > 0.5).astype(np.float32)); names.append(g[0])
library += [FULL, NONE]; names += ['all ice', 'no ice']
L = np.array(library).reshape(len(library), -1)

def cells_at(ice, scale, ox, oy, step):
    # her picture -> tile space at this zoom; tile (u, v) centre sits at (ox, oy) + u*(A,-B) + v*(-A,-B)
    A, B = 275 * scale, 195 * scale
    h, w = ice.shape
    us = np.array([0, w, 0, w]); ys = np.array([0, 0, h, h])
    U = ((us - ox) / A - (ys - oy) / B) / 2; V = (-(us - ox) / A - (ys - oy) / B) / 2
    u0, u1 = int(np.floor(U.min())) - 1, int(np.ceil(U.max())) + 1
    v0, v1 = int(np.floor(V.min())) - 1, int(np.ceil(V.max())) + 1
    W_, H_ = (u1 - u0) * R, (v1 - v0) * R
    # square pixel (a, b) -> u = u0 + (a + .5)/R - .5 ... picture x = ox + (u - v)*A, y = oy - (u + v)*B
    M = np.float32([[A / R, -A / R, ox + (u0 - v0) * A], [-B / R, -B / R, oy - (u0 + v0 - 1) * B]])
    sq = cv2.warpAffine(ice.astype(np.float32), M, (W_, H_), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    sq = sq[:(H_ // R) * R, :(W_ // R) * R]
    cells = sq.reshape(H_ // R, R, W_ // R, R).transpose(0, 2, 1, 3).reshape(-1, R * R)
    ids = [(u0 + j - 0.5 + 0.5, v0 + i) for i in range(H_ // R) for j in range(W_ // R)]
    return cells, ids, (u0, v0, M)

def score(cells):
    has = cells.sum(1) > 0
    c = cells[has]
    inter = c @ L.T
    xor = c.sum(1)[:, None] + L.sum(1)[None] - 2 * inter
    best = xor.min(1)
    return best.sum() / max(c.sum(), 1), best / (R * R), xor.argmin(1), np.where(has)[0]

for fid in sys.argv[1:]:
    img = cv2.imread(f'/mnt/user-data/uploads/{fid}-image.png')
    ice = ice_of(img)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(ice)
    keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 0.15 * stats[1:, cv2.CC_STAT_AREA].max()]
    ice = np.isin(lab, keep).astype(np.float32)               # the lake only (a border shadow can split it)
    ys_, xs_ = np.where(ice > 0); cx, cy = xs_.mean(), ys_.mean()
    best = None
    for scale in np.arange(0.20, 0.62, 0.01):
        A, B = 275 * scale, 195 * scale
        for fu in np.arange(0, 1, 1 / 12):
            for fv in np.arange(0, 1, 1 / 12):
                ox = cx + (fu - fv) * A; oy = cy - (fu + fv) * B
                cells, ids, _ = cells_at(ice, scale, ox, oy, 0)
                s = score(cells)[0]
                if best is None or s < best[0]:
                    best = (s, scale, ox, oy)
    # finer
    s0, sc0, ox0, oy0 = best
    for scale in np.arange(sc0 - 0.01, sc0 + 0.0101, 0.002):
        for dx in np.arange(-6, 7, 2):
            for dy in np.arange(-6, 7, 2):
                cells, ids, _ = cells_at(ice, scale, ox0 + dx, oy0 + dy, 0)
                s = score(cells)[0]
                if s < best[0]:
                    best = (s, scale, ox0 + dx, oy0 + dy)
    s, scale, ox, oy = best
    cells, ids, (u0, v0, M) = cells_at(ice, scale, ox, oy, 0)
    total, miss, which, where = score(cells)
    A, B = 275 * scale, 195 * scale
    out = img.copy()
    missing = []
    # simpler: recompute centres from the warp
    cols = len(set(t[0] for t in ids))
    for k, idx in enumerate(where):
        i, j = divmod(idx, cols)
        a, b = (j + 0.5) * R, (i + 0.5) * R
        x = M[0, 0] * a + M[0, 1] * b + M[0, 2]; y = M[1, 0] * a + M[1, 1] * b + M[1, 2]
        diamond = np.array([(x, y - B), (x + A, y), (x, y + B), (x - A, y)], np.int32)
        bad = miss[k] > 0.08
        cv2.polylines(out, [diamond], True, (0, 0, 255) if bad else (0, 200, 0), 3 if bad else 1)
        if bad:
            missing.append((round(float(miss[k]), 2), names[which[k]]))
    cv2.imwrite(f'check_{fid}.png', out)
    print(fid, 'zoom', round(scale, 3), 'shore explained', round(100 * (1 - total)), '% | tiles no piece matches:', len(missing), missing)
