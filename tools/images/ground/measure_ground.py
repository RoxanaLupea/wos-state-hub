# Measures the game's ground in her shots, per zoom: intensity, frequency and size of the dark patches and of Fertile's
# smudges (her, 22 Dec 18:15: "take notes about the intensity, the frequency, and the size"). Screen terms: phone px.
#   python3 measure_ground.py SHOT.png [PX_PER_TILE]
import sys, numpy as np, cv2
p = sys.argv[1]; ppt = float(sys.argv[2]) if len(sys.argv) > 2 else 0
I = cv2.imread(p)[:, :, ::-1].astype(np.int32)
h, w = I.shape[:2]; I = I[int(h * .2):int(h * .8), int(w * .05):int(w * .85)]     # skip the game's buttons
r, g, b = I[..., 0], I[..., 1], I[..., 2]; L = r + g + b
ice = (b - r > 15) & (L > 250)                                                      # snow, not icons
warm = (r - b > -14) & (r - g > 6) & (r - g < 45) & (L > 330)                      # not the red beast icons                                      # Fertile's reddish smudges
grey = ice & ~warm
lv = np.sort(L[grey]); split = (np.percentile(lv, 25) + np.percentile(lv, 85)) / 2 if lv.size else 0
dark = grey & (L < split)
def blobs(m, minpx):
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, _, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    a = st[1:, 4].astype(float); a = a[a >= minpx]
    # typical size as the eye sees it: weighted by area, so specks don't hide the real patches
    return len(a), (np.sqrt((a * a).sum() / a.sum()) if len(a) else 0), (np.sqrt(a.max()) if len(a) else 0)
nd, md, xd = blobs(dark, 60); nw, mw, xw = blobs(warm, 30)
area = I.shape[0] * I.shape[1] / 1e5
light_mean = I[grey & ~dark].mean(0).round() if (grey & ~dark).any() else '-'
dark_mean = I[dark].mean(0).round() if dark.any() else '-'
warm_mean = I[warm].mean(0).round() if warm.any() else '-'
t = (lambda v: f' = {v / ppt:.1f} tiles') if ppt else (lambda v: '')
print(f'{p.split("/")[-2][-22:]}/{p.split("/")[-1]}')
print(f'  dark patches: share {dark.mean() / max(grey.mean(), 1e-9):.2f} of the snow, {nd / area:.1f} per 100k px, typical size {md:.0f} px{t(md)}, biggest {xd:.0f} px{t(xd)}; light {light_mean} dark {dark_mean}')
print(f'  fertile smudges: share {warm.mean():.3f}, {nw / area:.1f} per 100k px, typical size {mw:.0f} px{t(mw)}, biggest {xw:.0f} px{t(xw)}; colour {warm_mean}')
