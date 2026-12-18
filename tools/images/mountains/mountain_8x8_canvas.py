# The 8x8 mountain at 13:928, made the way the lake pieces were: her close shots with a red tile put on one grid, joined
# where no red tile or button covers them, the corners only the zoomed-out shot shows taken from it, then cut along the
# mountain's 8x8 diamond and scaled to the lake pieces' tile (550 x 389).
import cv2, numpy as np, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/images/lake-from-shots')
exec(open('/home/claude/wos-state-hub/tools/images/lake-from-shots/uimask.py').read())
U = '/mnt/user-data/uploads/'
shots = {'bottom': '16440df5', 'top': 'a2edfe03', 'left': 'cb1e7cb4', 'right': '6a90f889'}
img = {k: cv2.imread(U + v + '-image.png')[:2340, :1080] for k, v in shots.items()}
out_shot = cv2.imread(U + 'ea281025-image.png')[:2340, :1080]
orb = cv2.ORB_create(6000)
def align(a, b, mask_a=None, mask_b=None, full=False):
    ga = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY); gb = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
    ka, da = orb.detectAndCompute(ga, mask_a); kb, db = orb.detectAndCompute(gb, mask_b)
    m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
    pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(pb, pa, ransacReprojThreshold=3)   # b -> a
    return M, int(inl.sum())
mid = np.zeros((2340, 1080), np.uint8); mid[650:1700, 60:1020] = 255
ref = 'bottom'
to_ref = {ref: np.float32([[1, 0, 0], [0, 1, 0]])}
for k in ('top', 'left', 'right'):
    to_ref[k], n = align(img[ref], img[k], mid, mid); print(k, n, np.round(to_ref[k], 2).tolist())
# The red tiles' centres, in the bottom shot's pixels (each from its own shot).
WINDOWS = {'bottom': (420, 1470, 690, 1700), 'top': (420, 610, 690, 830), 'left': (30, 990, 330, 1250), 'right': (690, 1120, 970, 1360)}
def red_centre(im, k):
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    m = ((r - g > 40) & (r > 170) & (b > 130)).astype(np.uint8)
    win = np.zeros_like(m); X0, Y0, X1, Y1 = WINDOWS[k]; win[Y0:Y1, X0:X1] = 1; m *= win
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    ys, xs = np.nonzero(m); return np.array([(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2]), m
red = {}; redmask = {}
for k in shots:
    c, m = red_centre(img[k], k); redmask[k] = m
    M = to_ref[k]; red[k] = M[:, :2] @ c + M[:, 2]
print({k: np.round(v, 1).tolist() for k, v in red.items()})
# The four red tiles are the mountain's corner tiles, 7 tile steps apart.
a = (red['right'][0] - red['left'][0]) / 14; b = (red['bottom'][1] - red['top'][1]) / 14   # half a tile
cx = (red['left'][0] + red['right'][0] + red['top'][0] + red['bottom'][0]) / 4
cy = (red['left'][1] + red['right'][1] + red['top'][1] + red['bottom'][1]) / 4
print('half tile', round(a, 1), round(b, 1), 'ratio', round(a / b, 3), 'centre', round(cx, 1), round(cy, 1))
N = 8; HW, HH = N * a, N * b
# Canvas in the bottom shot's frame, wide enough for the diamond.
PAD = 160
x0, y0 = int(cx - HW) - PAD, int(cy - HH) - PAD; W, H = int(2 * HW) + 2 * PAD, int(2 * HH) + 2 * PAD
acc = np.zeros((H, W, 3), np.float32); ws = np.zeros((H, W), np.float32)
ui = ui_mask(2340, 1080).astype(np.uint8)
for k in shots:
    ok = ui.copy()
    hull = cv2.convexHull(np.argwhere(redmask[k] > 0)[:, ::-1].astype(np.int32))
    cv2.fillConvexPoly(ok, hull, 0)
    ok[740:930, 870:1080] = 0                          # the red skull button and its timer
    ok[:, :2] = 0; ok[:, -2:] = 0; ok[:2, :] = 0; ok[-2:, :] = 0
    ok = cv2.erode(ok, np.ones((25, 25), np.uint8))
    # the home-distance bubble and marching panel move with the view: masked by hand where they sit
    for bx0, by0, bx1, by1 in [(860, 900, 1010, 1060)]: ok[by0:by1, bx0:bx1] = 0
    M = to_ref[k].copy(); M[:, 2] -= (x0, y0)
    warped = cv2.warpAffine(img[k].astype(np.float32), M, (W, H))
    w = cv2.warpAffine(cv2.distanceTransform(ok, cv2.DIST_L2, 5).clip(0, 60) / 60, M, (W, H))
    acc += warped * w[..., None]; ws += w
# The zoomed-out shot, for what no close shot shows.
sift = cv2.SIFT_create(8000)
ga = cv2.cvtColor(img[ref], cv2.COLOR_BGR2GRAY); gb = cv2.cvtColor(out_shot, cv2.COLOR_BGR2GRAY)
mo = np.zeros_like(gb); mo[850:1700, 80:1000] = 255
ka, da = sift.detectAndCompute(ga, mid); kb, db = sift.detectAndCompute(gb, mo)
pairs = cv2.BFMatcher().knnMatch(db, da, k=2)
good = [p[0] for p in pairs if len(p) == 2 and p[0].distance < 0.75 * p[1].distance]
pb = np.float32([kb[m.queryIdx].pt for m in good]); pa = np.float32([ka[m.trainIdx].pt for m in good])
Mo, inl = cv2.estimateAffinePartial2D(pb, pa, ransacReprojThreshold=4); print('zoomed out', len(good), int(inl.sum()), np.round(Mo, 3).tolist())
Mo[:, 2] -= (x0, y0)
far = cv2.warpAffine(out_shot.astype(np.float32), Mo, (W, H), flags=cv2.INTER_CUBIC)
have = ws > 0.05
res = np.where(have[..., None], acc / np.maximum(ws, 1e-6)[..., None], far)
print('pixels from the zoomed-out shot:', int((~have).sum()))
np.save('/tmp/m8-canvas.npy', res.clip(0,255).astype(np.uint8)); np.save('/tmp/m8-geom.npy', np.array([x0,y0,cx,cy,HW,HH]))
# Cut along the diamond and scale to the lake pieces' tile.
yy, xx = np.mgrid[0:H, 0:W]
dia = (np.abs(xx + x0 - cx) / HW + np.abs(yy + y0 - cy) / HH) <= 1
rgba = np.dstack([res.clip(0, 255).astype(np.uint8), (dia * 255).astype(np.uint8)])
sub = rgba[int(cy - HH) - y0:int(cy + HH) - y0, int(cx - HW) - x0:int(cx + HW) - x0]
# A wolf on the map (level 3) pokes its head over the bottom-right edge in every shot: painted over from the snow.
paint = np.zeros(sub.shape[:2], np.uint8); paint[686:718, 1098:1136] = 255
paint &= (sub[..., 0] < 190).astype(np.uint8) * 255
paint = cv2.dilate(paint, np.ones((7, 7), np.uint8))
sub[..., :3] = cv2.inpaint(np.ascontiguousarray(sub[..., :3]), paint, 6, cv2.INPAINT_TELEA)
final = cv2.resize(sub, (N * 550, N * 389), interpolation=cv2.INTER_CUBIC)
cv2.imwrite('/tmp/mountain-8x8.png', final)
check = cv2.resize(sub, (sub.shape[1], sub.shape[0]))
bg = np.full(check.shape[:2] + (3,), (90, 60, 40), np.uint8)
al = check[..., 3:4] / 255.0
cv2.imwrite('/tmp/mountain-8x8-check.png', (check[..., :3] * al + bg * (1 - al)).astype(np.uint8))
cv2.imwrite('/tmp/mountain-8x8-sources.png', np.where(dia[..., None], np.where(have[..., None], (0, 160, 0), (0, 0, 200)), 0).astype(np.uint8))
print(final.shape)
