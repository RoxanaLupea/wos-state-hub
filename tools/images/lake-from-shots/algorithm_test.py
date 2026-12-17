# What the site's algorithm would draw: it is given only which corners are water, and picks every piece itself.
#   python3 algorithm_test.py lake2 lake1 ...
# 1. each piece: its 4 corners (water or land) and, along each of its 4 edges, where the ice touches the edge
# 2. each tile gets a piece with its corners; among those, the one whose edges agree with the pieces around it
#    (a land neighbour has no ice on that edge); where several agree equally, the default (seen most often)
import json, os, sys, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = []")[0])
CORNER = {'T': (275, 0), 'R': (550, 195), 'B': (275, 390), 'L': (0, 195)}
# each edge, and the neighbour that shares it with that neighbour's edge in the same direction along the line
EDGES = [(('T', 'R'), (1, 0), ('L', 'B')), (('R', 'B'), (0, -1), ('T', 'L')),
         (('B', 'L'), (-1, 0), ('R', 'T')), (('L', 'T'), (0, 1), ('B', 'R'))]
N = 48

def edge_profile(alpha, a, b):
    # where along the edge from corner a to corner b the piece has ice (sampled 4 px inside the tile)
    p0, p1 = np.array(CORNER[a], float), np.array(CORNER[b], float)
    centre = np.array((275.0, 195.0))
    out = []
    for t in (np.arange(N) + 0.5) / N:
        p = p0 + (p1 - p0) * t
        p = p + (centre - p) / np.linalg.norm(centre - p) * 4
        out.append(alpha[int(round(p[1])), int(round(p[0]))] > 128)
    return np.array(out, float)

T = json.load(open('pieces/pieces.json'))
pieces = {}
for t in T:
    img = cv2.imread('pieces/' + t['piece'] + '.png', cv2.IMREAD_UNCHANGED)
    prof = {}
    for (a, b), _, _ in EDGES:
        prof[(a, b)] = edge_profile(img[..., 3], a, b)
    for (a, b), _, (c, d) in EDGES:
        prof[(c, d)] = edge_profile(img[..., 3], c, d)
    pieces[t['piece']] = dict(img=img, code=t['corners'], copies=t['copies'], prof=prof)
by_code = {}
for name, p in sorted(pieces.items(), key=lambda kv: -kv[1]['copies']):
    by_code.setdefault(p['code'], []).append(name)          # first = default
by_code = {c: ([n for n in names if pieces[n]['copies'] >= 2] or names[:1]) for c, names in by_code.items()}
NONE = np.zeros(N)
SNOW = np.array((232, 214, 214), np.uint8)

for lake in sys.argv[1:]:
    files = {tuple(map(int, f[2:-4].split('_'))): f for f in os.listdir(f'{lake}_tiles') if f.endswith('.png')}
    # the only input: which corners are water (read off her screenshots here; on the site, from the lake tiles)
    pos0 = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in files}
    ax = min(p[0] for p in pos0.values()) - 275; ay = min(p[1] for p in pos0.values()) - 195
    AW = max(p[0] for p in pos0.values()) - ax + 275; AH = max(p[1] for p in pos0.values()) - ay + 195
    allw = np.zeros((AH, AW), np.uint8)
    for k, f in files.items():
        t = cv2.imread(f'{lake}_tiles/{f}', cv2.IMREAD_UNCHANGED); px, py = pos0[k][0] - 275 - ax, pos0[k][1] - 195 - ay
        allw[py:py + TH, px:px + TW] |= (water_of(t[..., :3]) & diamond & (t[..., 3] > 0)).astype(np.uint8)
    n_, lab, st, _ = cv2.connectedComponentsWithStats(allw)
    main = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    # a corner is shared by 4 tiles: read it once, from the lake around that point, so all 4 tiles agree
    def corner_wet(x, y):
        x, y = int(round(x)), int(round(y))
        patch = main[max(0, y - 14):y + 15, max(0, x - 20):x + 21]
        return patch.size > 0 and patch.mean() > 0.5
    code = {}
    for k, f in files.items():
        cx, cy = pos0[k][0] - ax, pos0[k][1] - ay
        c = ''.join('1' if corner_wet(cx + dx, cy + dy) else '0' for dx, dy in ((0, -195), (275, 0), (0, 195), (-275, 0)))
        if c != '0000' and c in by_code:
            code[k] = c
    pick = {k: by_code[c][0] for k, c in code.items()}
    def cost(k, name):
        total = 0.0
        for (a, b), (du, dv), (c, d) in EDGES:
            other = pick.get((k[0] + du, k[1] + dv))
            theirs = pieces[other]['prof'][(c, d)] if other else NONE
            total += np.abs(pieces[name]['prof'][(a, b)] - theirs).sum()
        return total
    for sweep in range(6):
        changed = 0
        for k in sorted(code):
            options = by_code[code[k]]
            costs = [cost(k, n) for n in options]
            best = options[int(np.argmin(costs))]          # ties keep the first, the default
            if best != pick[k]:
                pick[k] = best; changed += 1
        if not changed:
            break
    bad_edges = sum(1 for k in code for (a, b), (du, dv), (c, d) in EDGES
                    if np.abs(pieces[pick[k]]['prof'][(a, b)] - (pieces[pick[(k[0] + du, k[1] + dv)]]['prof'][(c, d)]
                              if (k[0] + du, k[1] + dv) in pick else NONE)).sum() > 3)
    pos = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in files}
    x0 = min(p[0] for p in pos.values()) - 275; y0 = min(p[1] for p in pos.values()) - 195
    W = max(p[0] for p in pos.values()) - x0 + 275; H = max(p[1] for p in pos.values()) - y0 + 195
    canvas = np.zeros((H, W, 3), np.uint8); canvas[:] = SNOW
    for k, name in pick.items():
        p = pieces[name]['img']; a = p[..., 3:] / 255.0
        px, py = pos[k][0] - 275 - x0, pos[k][1] - 195 - y0
        reg = canvas[py:py + TH, px:px + TW]
        reg[:] = (p[..., :3] * a + reg * (1 - a)).astype(np.uint8)
    cv2.imwrite(f'{lake}_by_algorithm.png', canvas)
    cv2.imwrite(f'/home/claude/{lake}_by_algorithm.jpg', cv2.resize(canvas, None, fx=0.45, fy=0.45, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(lake, len(pick), 'tiles,', len(set(pick.values())), 'pieces used, edges where the shore does not meet:', bad_edges // 1)
