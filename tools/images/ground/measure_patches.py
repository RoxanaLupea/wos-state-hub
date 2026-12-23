# Counts the game's dark patches in one of her shots: how many, how big, what colour (her, 23 Dec 02:45). Icons, cities,
# labels and the blue borders are left out and filled from the ground round them before the patches are found.
#   python3 measure_patches.py SHOT.png PHONE_PX_PER_TILE_WIDTH [TOP BOTTOM]   (TOP/BOTTOM: share of the height to use)
import sys, numpy as np, cv2
p, tw = sys.argv[1], float(sys.argv[2]); top, bottom = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (0.05, 0.92)
I = cv2.imread(p); h, w = I.shape[:2]; I = I[int(h * top):int(h * bottom)]
f = I.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
hsv = cv2.cvtColor(I, cv2.COLOR_BGR2HSV)
ground = (hsv[..., 1] < 70) & (b > r + 8) & (f.sum(2) > 330) & (f.sum(2) < 690)
ground = cv2.erode(ground.astype(np.uint8), np.ones((7, 7), np.uint8))
fill = cv2.inpaint(I, (1 - ground).astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA)
L = cv2.GaussianBlur(fill.astype(np.float32).sum(2), (0, 0), tw * 0.06)
vals = L[ground > 0]
lo, hi = np.percentile(vals, 15), np.percentile(vals, 85); split = (lo + hi) / 2
dark = (L < split).astype(np.uint8)
tile_area = tw * tw / (2 * 2 ** 0.5)       # a tile: tw wide, tw/sqrt2 high, a diamond (zoom from the cities' 2-tile spacing)
n, lab, st, _ = cv2.connectedComponentsWithStats(dark)
a = st[1:, 4].astype(float); a = a[a > tile_area * 0.3]
whole = I.shape[0] * I.shape[1] / tile_area
print(f'{p.split("/")[-1]}: {whole:.0f} tiles on screen; dark share {dark.mean():.2f}; {len(a)} patches ({len(a) / whole * 100:.1f} per 100 tiles)')
print(f'  sizes in tiles (area): median {np.median(a) / tile_area:.1f}, biggest {np.sort(a)[::-1][:5].round() / tile_area}')
print(f'  colours: light {fill[(L >= split) & (ground > 0)].mean(0)[::-1].round()}  dark {fill[(L < split) & (ground > 0)].mean(0)[::-1].round()}')
cv2.imwrite('/tmp/cmp/patches-' + p.split('/')[-1].replace('.png', '.jpg'), cv2.resize(np.dstack([dark * 255] * 3).astype(np.uint8), (w // 3, int(I.shape[0] / 3))))
