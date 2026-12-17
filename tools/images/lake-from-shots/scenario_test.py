# Draw lakes from what a user places on the site: water tiles, and land corners where a lake has land inside.
# A corner is water when its 4 tiles are water and it is not marked land (the site's corner rule).
# Tiles with water corners get game pieces, matched to their neighbours; small water with no water corner yet
# gets a puddle that follows the placed tiles, so the user sees where the water is.
import json, os, sys, numpy as np, cv2
exec(open('algorithm_test.py').read().split("for lake in sys.argv[1:]:")[0])
full = cv2.imread('full_ice.png'); ICE = full[195, 275].astype(np.float32)

def corner_code(tiles, land_corners, u, v):
    # T, R, B, L of tile (u, v), each as the vertex "top of tile (a, b)" shared by (a,b) (a+1,b) (a,b+1) (a+1,b+1)
    def wet(a, b):
        return all(t in tiles for t in ((a, b), (a + 1, b), (a, b + 1), (a + 1, b + 1))) and (a, b) not in land_corners
    return ''.join('1' if wet(a, b) else '0' for a, b in ((u, v), (u, v - 1), (u - 1, v - 1), (u - 1, v)))

def draw(tiles, land_corners=(), name='test'):
    tiles = set(tiles); land_corners = set(land_corners)
    code = {k: corner_code(tiles, land_corners, *k) for k in tiles}
    pick = {k: by_code[c][0] for k, c in code.items() if c != '0000' and c in by_code}
    def cost(k, n):
        total = 0.0
        for (a, b), (du, dv), (c, d) in EDGES:
            other = pick.get((k[0] + du, k[1] + dv))
            total += np.abs(pieces[n]['prof'][(a, b)] - (pieces[other]['prof'][(c, d)] if other else NONE)).sum()
        return total
    for sweep in range(6):
        changed = 0
        for k in sorted(pick):
            opts = by_code[code[k]]; best = opts[int(np.argmin([cost(k, n) for n in opts]))]
            if best != pick[k]:
                pick[k] = best; changed += 1
        if not changed:
            break
    bad = sum(1 for k in pick for (a, b), (du, dv), (c, d) in EDGES
              if np.abs(pieces[pick[k]]['prof'][(a, b)] - (pieces[pick[(k[0] + du, k[1] + dv)]]['prof'][(c, d)]
                        if (k[0] + du, k[1] + dv) in pick else NONE)).sum() > 3)
    allk = list(tiles) + [(k[0] + 1, k[1] + 1) for k in tiles] + [(k[0] - 1, k[1] - 1) for k in tiles]
    pos = {k: ((k[0] - k[1]) * 275, -(k[0] + k[1]) * 195) for k in allk}
    x0 = min(p[0] for p in pos.values()) - 300; y0 = min(p[1] for p in pos.values()) - 220
    W = max(p[0] for p in pos.values()) - x0 + 300; H = max(p[1] for p in pos.values()) - y0 + 220
    canvas = np.zeros((H, W, 3), np.uint8); canvas[:] = SNOW
    # the placed tiles, outlined, so the picture shows what the user placed
    for k in tiles:
        cx, cy = pos[k][0] - x0, pos[k][1] - y0
        cv2.polylines(canvas, [np.array([(cx, cy - 195), (cx + 275, cy), (cx, cy + 195), (cx - 275, cy)], np.int32)], True, (200, 180, 180), 2)
    for (a, b) in land_corners:
        cv2.circle(canvas, (int((a - b) * 275 - x0), int(-(a + b) * 195 - 195 - y0)), 14, (60, 60, 200), 3)   # land corner
    # puddle: placed water whose tiles have no water corner yet, joined across shared edges
    lone = [k for k in tiles if code[k] == '0000']
    if lone:
        m = np.zeros((H, W), np.uint8)
        for k in lone:
            cx, cy = pos[k][0] - x0, pos[k][1] - y0
            cv2.fillPoly(m, [np.array([(cx, cy - 105), (cx + 150, cy), (cx, cy + 105), (cx - 150, cy)], np.int32)], 255)
            for du, dv in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                n = (k[0] + du, k[1] + dv)
                if n in lone:
                    nx, ny = pos[n][0] - x0, pos[n][1] - y0
                    cv2.line(m, (cx, cy), (nx, ny), 255, 150)
        m = (cv2.GaussianBlur(m, (0, 0), 22) > 128).astype(np.uint8)
        inside = cv2.distanceTransform(m, cv2.DIST_L2, 5)
        rim = np.clip(1 - (inside - 1) / 6, 0, 1)[..., None] * 0.35           # a darker shore line, like the game's rim
        colour = ICE * (1 - rim)
        a = np.clip(inside / 2, 0, 1)[..., None]
        canvas[:] = (colour * a + canvas * (1 - a)).astype(np.uint8)
    for k, n in pick.items():
        p = pieces[n]['img']; a = p[..., 3:] / 255.0
        px, py = pos[k][0] - 275 - x0, pos[k][1] - 195 - y0
        reg = canvas[py:py + TH, px:px + TW]
        reg[:] = (p[..., :3] * a + reg * (1 - a)).astype(np.uint8)
    cv2.imwrite(f'/home/claude/test_{name}.jpg', cv2.resize(canvas, None, fx=0.4, fy=0.4, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(name, len(tiles), 'tiles,', len(pick), 'game pieces,', len(lone), 'puddle tiles, joints not meeting:', bad)

block = lambda u0, u1, v0, v1: {(u, v) for u in range(u0, u1) for v in range(v0, v1)}
draw({(0, 0)}, name='1_one_tile')
draw({(0, 0), (1, 0)}, name='2_two_in_a_line')
draw({(0, 0), (1, 0), (1, 1)}, name='3_L_of_three')
draw(block(0, 4, 0, 3), name='4_lake_4x3')
draw(block(0, 5, 0, 5) - {(2, 2)}, name='5_island_with_free_tile')
draw(block(0, 4, 0, 4), land_corners={(1, 1)}, name='6_island_smaller_than_a_tile')
draw(block(0, 6, 0, 4), land_corners={(1, 1), (3, 1)}, name='7_two_islands')
