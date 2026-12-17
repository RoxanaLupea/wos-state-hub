# One clean piece per shore shape, from all the copies her screenshots show.
# Copies are lined up, then each pixel is the middle value of the copies: cracks, sparkle, map objects and
# border lines differ between copies, so they drop out; the shore is the same in all, so it stays exact.
# Then the land snow outside the shore line is made transparent, fading over a few pixels on the land side.
import json, os, numpy as np, cv2

FADE = 5                                     # pixels of fade on the land side of the shore
TW, TH = 550, 390
yy, xx = np.mgrid[0:TH, 0:TW]
diamond = (np.abs(xx + 0.5 - TW / 2) / (TW / 2) + np.abs(yy + 0.5 - TH / 2) / (TH / 2)) <= 1

def water_of(img):
    b, r = img[..., 0].astype(np.int16), img[..., 2].astype(np.int16)
    m = (((b - r) > 40) & (b < 215)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = [i for i in range(1, k) if st[i, cv2.CC_STAT_AREA] > 1500]
    return np.isin(lab, keep).astype(np.uint8)

def line_up(ref, img, ref_alpha, alpha):
    g1 = cv2.GaussianBlur(water_of(ref).astype(np.float32), (0, 0), 2)
    g2 = cv2.GaussianBlur(water_of(img).astype(np.float32), (0, 0), 2)
    win = cv2.erode(((ref_alpha > 0) & (alpha > 0)).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(np.float32)
    (dx, dy), sure = cv2.phaseCorrelate(g1 * win, g2 * win)
    if sure < 0.05 or abs(dx) > 8 or abs(dy) > 8:
        return img, alpha
    M = np.float32([[1, 0, -dx], [0, 1, -dy]])
    return (cv2.warpAffine(img, M, (TW, TH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE),
            cv2.warpAffine(alpha, M, (TW, TH), flags=cv2.INTER_NEAREST))

def corners_of(water):
    # T, R, B, L: is the tile's corner water? (looked at just inside each corner)
    spots = {'T': (275, 22), 'R': (520, 195), 'B': (275, 368), 'L': (30, 195)}
    out = ''
    for name in 'TRBL':
        x, y = spots[name]
        out += '1' if water[y - 10:y + 11, x - 14:x + 15].mean() > 0.5 else '0'
    return out

groups = []
for g in json.load(open('repeat_groups.json')):
    # split a group until every copy in a part is the same shape at full size (94% alike or more)
    ms = []
    for p in g:
        lake, t = p.split('/')
        ms.append(water_of(cv2.imread(f'{lake}_tiles/{t}.png')).astype(bool) & diamond)
    parts = []
    for i in range(len(g)):
        for part in parts:
            if all((ms[i] & ms[j]).sum() / max((ms[i] | ms[j]).sum(), 1) >= 0.94 for j in part):
                part.append(i); break
        else:
            parts.append([i])
    groups += [[g[i] for i in part] for part in parts]
os.makedirs('pieces', exist_ok=True)
for f in os.listdir('pieces'):
    os.remove('pieces/' + f)
table = []
for n, g in enumerate(sorted(groups, key=len, reverse=True)):
    copies = []
    for p in g:
        lake, t = p.split('/')
        im = cv2.imread(f'{lake}_tiles/{t}.png', cv2.IMREAD_UNCHANGED)
        copies.append((im[..., :3], im[..., 3]))
    ref, ref_a = copies[0]
    stack, alphas = [ref.astype(np.float32)], [ref_a]
    for img, a in copies[1:]:
        img2, a2 = line_up(ref, img, ref_a, a)
        stack.append(img2.astype(np.float32)); alphas.append(a2)
    stack = np.array(stack); valid = np.array(alphas) > 0
    stack[~valid] = np.nan
    middle = np.nanmedian(stack, axis=0)
    middle = np.where(np.isnan(middle), 0, middle).clip(0, 255).astype(np.uint8)
    # the shore itself comes from ONE real copy (the one most like all the others), so its shape stays clear;
    # the middle value is used only well inside the ice, where it removes the cracks and the sparkle
    if len(copies) > 1:
        filled = np.where(np.isnan(stack), middle[None].astype(np.float32), stack)
        typical = int(np.argmin([np.abs(c - middle).mean() for c in filled]))
        one = filled[typical].clip(0, 255).astype(np.uint8)
        ice = water_of(one).astype(bool)
        inside = cv2.distanceTransform((ice | ~diamond).astype(np.uint8), cv2.DIST_L2, 5)
        inside[~ice] = 0
        blend = np.clip((inside - 25) / 15, 0, 1)[..., None]       # 25 px from the shore: all the middle value
        middle = (one * (1 - blend) + middle * blend).astype(np.uint8)
    # the shore line: water, with the white lips and small gaps inside it filled; land stays out
    water = water_of(middle)
    holes = cv2.bitwise_not(water * 255)
    k, lab, st, _ = cv2.connectedComponentsWithStats((holes > 0).astype(np.uint8))
    for i in range(1, k):
        x, y, w, h, area = st[i]
        touches_edge = x == 0 or y == 0 or x + w >= TW or y + h >= TH
        if area < 0.02 * TW * TH and not touches_edge:
            water[lab == i] = 1                              # a lip or a gap inside the ice, not land
    # the white snow ledges along the shore belong to the shore: whiter than the map's snow, right next to the water
    near = cv2.distanceTransform((1 - water).astype(np.uint8), cv2.DIST_L2, 5) < 35
    white = (middle[..., 2] > 228) & (middle[..., 1] > 228)
    water = ((water > 0) | (near & white)).astype(np.uint8)
    water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    water = water & diamond
    outside = cv2.distanceTransform((1 - water).astype(np.uint8), cv2.DIST_L2, 5)
    alpha = np.clip(1 - outside / FADE, 0, 1) * diamond
    if os.path.exists('full_ice.png'):
        full = cv2.imread('full_ice.png')
        ice_only = water_of(middle)                                  # the ice itself, not the white ledges
        # distance from the real shore only: past the tile's own border the lake goes on
        inside = cv2.distanceTransform((ice_only.astype(bool) | ~diamond).astype(np.uint8), cv2.DIST_L2, 5)
        inside[~ice_only.astype(bool)] = 0
        # the screenshots' light differs: scale the whole piece (shore too) so its ice has the full ice's shade;
        # one factor per colour keeps the shore's relief exactly, only lighter or darker as a whole
        sample = (inside > 20) if (inside > 20).sum() > 500 else ice_only.astype(bool)
        if sample.sum() > 200:
            gain = full[sample].reshape(-1, 3).mean(0) / np.maximum(middle[sample].reshape(-1, 3).mean(0), 1)
            middle = (middle * gain).clip(0, 255).astype(np.uint8)
        flat = np.clip((inside - 20) / 25, 0, 1)[..., None]          # 20 px from the shore on: plain ice
        middle = (middle * (1 - flat) + full * flat).astype(np.uint8)
    if os.path.exists('full_ice.png'):
        ice_only = water_of(middle).astype(bool)
        whiteish = (middle[..., 2] > 200) & (middle[..., 1] > 200) & diamond
        land = ~ice_only & diamond & ~whiteish
        k2, lab2, _, _ = cv2.connectedComponentsWithStats(whiteish.astype(np.uint8))
        touches = set(np.unique(lab2[cv2.dilate(land.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0])) - {0}
        inner = whiteish & ~np.isin(lab2, list(touches))
        # bright spots of light near the shore: white more than 8 px from the land is not part of the shore edge
        from_land = cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)
        glint = (middle.astype(int).sum(2) > full.astype(int).sum(2) + 40) & ice_only & (from_land > 8)
        glint = cv2.dilate(glint.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
        inner = inner | (glint & ice_only)
        middle[inner] = full[inner]
    piece = np.dstack([middle, (alpha * 255).astype(np.uint8)])
    # march arrows and the alliance border line are brighter and bluer than any ice: such a piece is not used
    bb, gg, rr = [middle[..., i].astype(int) for i in range(3)]
    if (((bb - rr) > 70) & (gg > 160) & (alpha > 0.5)).sum() > 300:
        continue
    # red from the selection, or black where no screenshot showed the spot: such a piece is not used either
    if (((rr - bb) > 25) & (alpha > 0.25)).sum() > 50 or (((bb + gg + rr) < 150) & (alpha > 0.25)).sum() > 200:
        continue
    code = corners_of(water)
    name = f'piece_{n:02d}'
    cv2.imwrite(f'pieces/{name}.png', piece)
    table.append({'piece': name, 'corners': code, 'copies': len(g), 'from': g})
# full ice: from every full-ice tile of every lake (full_ice.png), not from one screenshot
for t in [t for t in table if t['corners'] == '1111']:
    os.remove('pieces/' + t['piece'] + '.png')
table = [t for t in table if t['corners'] != '1111']
if os.path.exists('full_ice.png'):
    cv2.imwrite('pieces/piece_full.png', np.dstack([cv2.imread('full_ice.png'), (diamond * 255).astype(np.uint8)]))
    table.append({'piece': 'piece_full', 'corners': '1111', 'copies': 11, 'from': ['all full-ice tiles']})
json.dump(table, open('pieces/pieces.json', 'w'), indent=1)
from collections import Counter
print(len(table), 'pieces')
print(sorted(Counter(t['corners'] for t in table).items()))
