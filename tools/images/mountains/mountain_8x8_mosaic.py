# The 8x8 mountain at 598:834 (her 10 shots, 19 Dec 00:41-00:42, sent 20 Dec 07:45): her close shots from three spots
# laid on one canvas (lined up by matching their features), each pixel from the shots that show it clean (no red tile,
# no buttons or banners), the rest from her zoomed-out shot. This only joins her shots; the cut comes after.
import cv2, numpy as np
exec(open('/home/claude/wos-state-hub/tools/images/lake-from-shots/uimask.py').read())
U = '/mnt/user-data/uploads/'
close = ['6e7c673c', '8220f019', '34b657ef', 'c18d6fce', '70d2a5c8', '18c94efc', 'ba1b95fd', '40ce14a9', 'bc0e7f1d']
img = {k: cv2.resize(cv2.imread(U + k + '-image.png'), (1080, 2340)) for k in close}
far_shot = cv2.resize(cv2.imread(U + 'd5540009-image.png'), (1080, 2340))
ref = 'ba1b95fd'
sift = cv2.SIFT_create(6000); mid = np.zeros((2340, 1080), np.uint8); mid[300:1950, 80:1000] = 255
ui = ui_mask(2340, 1080).astype(np.uint8); ui[690:820] = 0; ui[1090:1250, 850:1020] = 0   # the home-distance bubble too;           # the "Target cannot be occupied" banner too
def match(a, b, ma, mb):
    ga, gb = [cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in (a, b)]
    ka, da = sift.detectAndCompute(ga, ma); kb, db = sift.detectAndCompute(gb, mb)
    good = [p[0] for p in cv2.BFMatcher().knnMatch(db, da, k=2) if len(p) == 2 and p[0].distance < 0.7*p[1].distance]
    pb = np.float32([kb[m.queryIdx].pt for m in good]); pa = np.float32([ka[m.trainIdx].pt for m in good])
    M, inl = cv2.estimateAffinePartial2D(pb, pa, ransacReprojThreshold=3); return M, int(inl.sum())
to_ref = {}
for k in close:
    to_ref[k] = np.float32([[1, 0, 0], [0, 1, 0]]) if k == ref else match(img[ref], img[k], mid & ui*255, mid & ui*255)[0]
Mf, nf = match(img[ref], far_shot, mid, mid); print('zoomed out matched', nf, np.round(Mf, 3).tolist())
# canvas: wide enough for everything the zoomed-out shot shows of the mountain round the reference view
x0, y0, W, H = -900, -200, 2500, 2500
acc = np.zeros((H, W, 3), np.float32); ws = np.zeros((H, W), np.float32)
for k in close:
    b, g, r = [img[k][..., i].astype(int) for i in range(3)]
    red = ((r - g > 40) & (r > 170)).astype(np.uint8)
    ok = ui.copy(); ok[cv2.dilate(red, np.ones((41, 41), np.uint8)) > 0] = 0
    ok = cv2.erode(ok, np.ones((15, 15), np.uint8))
    M = to_ref[k].copy(); M[:, 2] -= (x0, y0)
    w = cv2.warpAffine(cv2.distanceTransform(ok, cv2.DIST_L2, 5).clip(0, 40)/40, M, (W, H))
    acc += cv2.warpAffine(img[k].astype(np.float32), M, (W, H))*w[..., None]; ws += w
M = Mf.copy(); M[:, 2] -= (x0, y0)
far = cv2.warpAffine(far_shot.astype(np.float32), M, (W, H), flags=cv2.INTER_CUBIC)
have = ws > 0.05
res = np.where(have[..., None], acc/np.maximum(ws, 1e-6)[..., None], far).clip(0, 255).astype(np.uint8)
cv2.imwrite('/tmp/m9/mosaic.png', res); cv2.imwrite('/tmp/m9/mosaic-sources.png', np.where(have[..., None], (0, 160, 0), (0, 0, 200)).astype(np.uint8))
print('ok', res.shape)
