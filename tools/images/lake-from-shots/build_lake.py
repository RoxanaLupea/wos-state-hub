# Build one lake from a set of her screenshots, using only real game pixels.
#   python3 build_lake.py NAME SHOTS [OVERVIEW_SHOT]      e.g.  build_lake.py lake1 0-32
# 1. every screenshot is scaled so a tile is 550 x 389 (the game's tile at zoom 1)
# 2. where each red tile sits on the game's grid: matching every two screenshots
# 3. exact line-up: every two overlapping screenshots, solved together
# 4. one picture: each spot from the screenshots where it is not under the red
# 5. the tiles cut from it on the game's grid, and placed next to each other
import json, sys, os, numpy as np, cv2
exec(open('uimask.py').read())
NAME = sys.argv[1]
SHOTS = []
for part in sys.argv[2].split(','):
    a, b = (part.split('-') + [part])[:2]
    SHOTS += range(int(a), int(b) + 1)
OVERVIEW = int(sys.argv[3]) if len(sys.argv) > 3 else None
D = json.load(open('detect.json'))
A, B = 275.0, 194.5                        # half a tile, at zoom 1
UI0 = ui_mask(2340, 1080)

def upload(k):
    return cv2.imread(f"/mnt/user-data/uploads/{D[k]['file']}-image.png")[:2340, :1080]

# ---------- 1. load, scaled to zoom 1 ----------
shot = {}
for k in SHOTS:
    zoom = D[k].get('scale') or 1.0
    grow = 1 / zoom
    raw = cv2.resize(upload(k), None, fx=grow, fy=grow, interpolation=cv2.INTER_CUBIC)
    h, w = raw.shape[:2]
    ui = cv2.resize(UI0.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
    cx, cy = D[k]['cx'] * grow, D[k]['cy'] * grow
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    red_distance = np.abs(X - cx) / A + np.abs(Y - cy) / B
    r, b = raw[..., 2].astype(np.int16), raw[..., 0].astype(np.int16)
    usable = ui & (red_distance > 1.12) & (r < b - 4)          # not the red tile, not red, not a button
    usable = cv2.erode(usable.astype(np.uint8), np.ones((9, 9), np.uint8))
    weight = (np.minimum(cv2.distanceTransform(usable, cv2.DIST_L2, 5), 80) / 80).astype(np.float32)
    have_clean = os.path.exists(f"s{k:02d}_clean_full.png")
    clean = cv2.resize(cv2.imread(f"s{k:02d}_clean_full.png")[:2340, :1080], (w, h), interpolation=cv2.INTER_CUBIC) if have_clean else raw
    own = (ui & (red_distance < 0.93) & have_clean).astype(np.uint8)        # the tile's own pixels, red removed, away from the line
    own_weight = (np.minimum(cv2.distanceTransform(own, cv2.DIST_L2, 5), 30) / 30).astype(np.float32)
    gray = cv2.cvtColor(raw, cv2.COLOR_BGR2GRAY)
    edges = cv2.magnitude(cv2.Sobel(gray, cv2.CV_32F, 1, 0), cv2.Sobel(gray, cv2.CV_32F, 0, 1))
    shot[k] = dict(raw=raw, weight=weight, clean=clean, own_weight=own_weight, red=np.array([cx, cy]),
                   gray=gray, edges=edges, usable=usable, size=(w, h))
print(NAME, len(SHOTS), 'shots loaded')

def screen_of(u, v):
    return np.array([(u - v) * A, -(u + v) * B])

# ---------- 2. each red tile on the grid ----------
known = f'{NAME}_cells.json'
saved = {r['shot']: r['game'] for r in json.load(open('tiles.json')) if r.get('game')}
if all(k in saved for k in SHOTS) and not os.environ.get('FIND'):           # her map coordinates of each red tile
    g0 = saved[SHOTS[0]]
    cell = {k: (saved[k][0] - g0[0], saved[k][1] - g0[1]) for k in SHOTS}
elif os.path.exists(known):
    cell = {int(k): tuple(v) for k, v in json.load(open(known)).items()}
else:
    sift = cv2.SIFT_create(nfeatures=6000, contrastThreshold=0.008)
    feats = {k: sift.detectAndCompute(shot[k]['gray'], shot[k]['usable'] * 255) for k in SHOTS}
    matcher = cv2.BFMatcher()
    links = []
    for i_n, i in enumerate(SHOTS):
        for j in SHOTS[i_n + 1:]:
            (ki, di), (kj, dj) = feats[i], feats[j]
            if di is None or dj is None or len(di) < 20 or len(dj) < 20:
                continue
            pairs = [m for m, n in matcher.knnMatch(di, dj, k=2) if m.distance < 0.8 * n.distance]
            if len(pairs) < 12:
                continue
            move = np.array([np.array(ki[m.queryIdx].pt) - np.array(kj[m.trainIdx].pt) for m in pairs])
            bins = {}
            for n_, key in enumerate(map(tuple, np.round(move / 4).astype(int))):
                bins.setdefault(key, []).append(n_)
            best = None
            for key, members in sorted(bins.items(), key=lambda t: -len(t[1]))[:8]:
                crowd = np.linalg.norm(move - move[members].mean(0), axis=1) < 6
                if crowd.sum() < 12:
                    continue
                m = np.median(move[crowd], axis=0)
                step = shot[j]['red'] + m - shot[i]['red']
                u = (step[0] / A - step[1] / B) / 2
                v = (-step[1] / B - step[0] / A) / 2
                if max(abs(u - round(u)), abs(v - round(v))) < 0.15 and (best is None or crowd.sum() > best[0]):
                    best = (int(crowd.sum()), int(round(u)), int(round(v)))
            if best:
                links.append((i, j, best[1], best[2], best[0]))
    # strongest links first, each shot placed once
    cell = {SHOTS[0]: (0, 0)}
    changed = True
    while changed:
        changed = False
        for i, j, u, v, n in sorted(links, key=lambda t: -t[4]):
            if i in cell and j not in cell:
                cell[j] = (cell[i][0] + u, cell[i][1] + v); changed = True; break
            if j in cell and i not in cell:
                cell[i] = (cell[j][0] - u, cell[j][1] - v); changed = True; break
    disagree = [(i, j, n) for i, j, u, v, n in links if i in cell and j in cell
                and (cell[j][0] - cell[i][0], cell[j][1] - cell[i][1]) != (u, v)]
    print('links', len(links), 'placed', len(cell), 'of', len(SHOTS), 'disagreeing links', disagree[:10])
    json.dump({str(k): v for k, v in cell.items()}, open(known, 'w'))
missing = [k for k in SHOTS if k not in cell]
if missing:
    print('NOT PLACED', missing)
SHOTS = [k for k in SHOTS if k in cell]

# ---------- 3. exact line-up ----------
corner = {k: screen_of(*cell[k]) - shot[k]['red'] for k in SHOTS}     # where each screenshot's (0,0) sits
eqs = []
for i_n, i in enumerate(SHOTS):
    for j in SHOTS[i_n + 1:]:
        d = np.round(corner[j] - corner[i]).astype(int)
        wi, hi = shot[i]['size']; wj, hj = shot[j]['size']
        x0, x1 = max(0, d[0]), min(wi, wj + d[0]); y0, y1 = max(0, d[1]), min(hi, hj + d[1])
        if x1 - x0 < 200 or y1 - y0 < 200:
            continue
        both = shot[i]['weight'][y0:y1, x0:x1] * shot[j]['weight'][y0 - d[1]:y1 - d[1], x0 - d[0]:x1 - d[0]]
        if both.sum() < 40000:
            continue
        window = cv2.GaussianBlur(both, (0, 0), 20)
        (dx, dy), sure = cv2.phaseCorrelate(shot[i]['edges'][y0:y1, x0:x1] * window,
                                            shot[j]['edges'][y0 - d[1]:y1 - d[1], x0 - d[0]:x1 - d[0]] * window)
        if sure > 0.08 and abs(dx) < 60 and abs(dy) < 60:
            eqs.append((i, j, dx, dy, sure))
index = {k: n for n, k in enumerate(SHOTS)}
rows, bx, by, wt = [], [], [], []
for i, j, dx, dy, sure in eqs:
    row = np.zeros(len(SHOTS)); row[index[j]] = 1; row[index[i]] = -1
    rows.append(row); bx.append(-dx); by.append(-dy); wt.append(sure)
row = np.zeros(len(SHOTS)); row[0] = 1; rows.append(row); bx.append(0); by.append(0); wt.append(10)
M = np.array(rows) * np.sqrt(wt)[:, None]
fix_x = np.linalg.lstsq(M, np.array(bx) * np.sqrt(wt), rcond=None)[0]
fix_y = np.linalg.lstsq(M, np.array(by) * np.sqrt(wt), rcond=None)[0]
miss = np.hypot(np.array(rows)[:-1] @ fix_x - bx[:-1], np.array(rows)[:-1] @ fix_y - by[:-1])
print('overlaps', len(eqs), 'agree within px: median', np.median(miss).round(1), 'worst', miss.max().round(1))
bad = sorted([(round(float(m), 1), e[0], e[1]) for m, e in zip(miss, eqs) if m > 4], reverse=True)[:8]
if bad:
    print('overlaps that disagree', bad)
for k in SHOTS:
    corner[k] = corner[k] + [fix_x[index[k]], fix_y[index[k]]]

# ---------- 4. one picture ----------
left = min(corner[k][0] for k in SHOTS) - 10; top = min(corner[k][1] for k in SHOTS) - 10
W = int(max(corner[k][0] + shot[k]['size'][0] for k in SHOTS) - left + 10)
H = int(max(corner[k][1] + shot[k]['size'][1] for k in SHOTS) - top + 10)
def put(k):
    x, y = int(round(corner[k][0] - left)), int(round(corner[k][1] - top)); w, h = shot[k]['size']
    return slice(y, y + h), slice(x, x + w)
total = np.zeros((H, W, 3), np.float32); weights = np.zeros((H, W), np.float32)
for k in SHOTS:
    ys, xs = put(k); total[ys, xs] += shot[k]['raw'] * shot[k]['weight'][..., None]; weights[ys, xs] += shot[k]['weight']
mean = total / np.maximum(weights, 1e-6)[..., None]
# things only one screenshot shows (a passing march, a timer) count less
total2 = np.zeros_like(total); weights2 = np.zeros_like(weights)
for k in SHOTS:
    ys, xs = put(k)
    differ = np.abs(shot[k]['raw'] - mean[ys, xs]).max(axis=2)
    w2 = shot[k]['weight'] * np.exp(-(differ / 22) ** 2)
    total2[ys, xs] += shot[k]['raw'] * w2[..., None]; weights2[ys, xs] += w2
del mean
use2 = weights2 > 0.05
total[use2] = total2[use2]; weights[use2] = weights2[use2]; del total2, weights2
picture = total / np.maximum(weights, 1e-6)[..., None]; del total
own_total = np.zeros((H, W, 3), np.float32); own_weights = np.zeros((H, W), np.float32)
for k in SHOTS:
    ys, xs = put(k); own_total[ys, xs] += shot[k]['clean'] * shot[k]['own_weight'][..., None]; own_weights[ys, xs] += shot[k]['own_weight']
mix = np.clip(weights / 0.15, 0, 1)[..., None]
picture = picture * mix + own_total / np.maximum(own_weights, 1e-6)[..., None] * (1 - mix); del own_total
empty = (weights < 1e-6) & (own_weights < 1e-6)
picture = picture.clip(0, 255).astype(np.uint8)
picture[empty] = 40
cv2.imwrite(f'{NAME}_picture.png', picture)

# ---------- 5. the grid, the tiles, placed ----------
lattice = np.array([[1, *cell[k]] for k in SHOTS], float)
centres = np.array([corner[k] + shot[k]['red'] - [left, top] for k in SHOTS])
grid = np.linalg.lstsq(lattice, centres, rcond=None)[0]
off = np.hypot(*(lattice @ grid - centres).T)
print('grid step', grid[1].round(1), grid[2].round(1), 'red tiles off grid px: median', np.median(off).round(1), 'worst', off.max().round(1))
TW, TH = 550, 390
yy, xx = np.mgrid[0:TH, 0:TW]
diamond = (np.abs(xx + 0.5 - TW / 2) / (TW / 2) + np.abs(yy + 0.5 - TH / 2) / (TH / 2)) <= 1
gx, gy = grid[1], grid[2]
scale_x = np.linalg.norm(gx) / np.hypot(275, 195)       # the grid's own size, so tiles come out 550 x 390
os.makedirs(f'{NAME}_tiles', exist_ok=True)
for f in os.listdir(f'{NAME}_tiles'):
    os.remove(f'{NAME}_tiles/{f}')
shot_cells = set(cell[k] for k in SHOTS)
us = [c[0] for c in shot_cells]; vs = [c[1] for c in shot_cells]
cells = {(u, v) for u in range(min(us) - 1, max(us) + 2) for v in range(min(vs) - 1, max(vs) + 2)}   # every tile the shots show
cut = {}
for (u, v) in cells:
    c = grid[0] + u * gx + v * gy
    # map: tile pixel (x,y) -> picture point c + (x - 275)*ex + (y - 195)*ey, with the grid's real directions
    ex = (gx - gy) / 2 / 275; ey = -(gx + gy) / 2 / 195
    Mt = np.array([[ex[0], ey[0], c[0] - 275 * ex[0] - 195 * ey[0]],
                   [ex[1], ey[1], c[1] - 275 * ex[1] - 195 * ey[1]]], np.float32)
    tile = cv2.warpAffine(picture, Mt, (TW, TH), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=(40, 40, 40))
    hole = cv2.warpAffine(empty.astype(np.uint8), Mt, (TW, TH), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP, borderValue=1)
    if (u, v) not in shot_cells and (hole[diamond] > 0).mean() > 0.02:
        continue
    specks = (hole > 0) & diamond
    if (u, v) not in shot_cells and specks.any():          # a few pixels no shot shows: continued from around them
        tile = cv2.inpaint(tile, specks.astype(np.uint8), 5, cv2.INPAINT_TELEA); hole[:] = 0
    out = np.dstack([tile, (diamond & (hole == 0)).astype(np.uint8) * 255])
    cv2.imwrite(f'{NAME}_tiles/t_{u}_{v}.png', out); cut[(u, v)] = out
spot = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in cut}
x0 = min(p[0] for p in spot.values()) - 275; y0 = min(p[1] for p in spot.values()) - 195
CW = max(p[0] for p in spot.values()) - x0 + 275; CH = max(p[1] for p in spot.values()) - y0 + 195
canvas = np.full((CH, CW, 3), (70, 60, 60), np.uint8)
for k, t in cut.items():
    px, py = spot[k][0] - 275 - x0, spot[k][1] - 195 - y0
    region = canvas[py:py + TH, px:px + TW]
    region[:] = np.where(t[..., 3:] > 0, t[..., :3], region)
cv2.imwrite(f'{NAME}_placed.png', canvas)
json.dump({'cells': {str(k): cell[k] for k in SHOTS}, 'grid': grid.tolist(), 'left_top': [left, top]},
          open(f'{NAME}_build.json', 'w'))
print('tiles cut', len(cut), '(' + str(len(shot_cells)) + ' selected in her screenshots)')
