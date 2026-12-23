# The far level of the Hive map's ground (her, 20 Dec 05:49: zoomed out, small repeating patches looked horrible): one
# picture per kind for the whole state, 1200 x 1200 tiles, so nothing repeats; big soft shapes, the far colours.
import sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_ground_tiles as g
W, H = 2048, 1448                  # the state's diamond box: 1200 tiles across, 1.7 px a tile
out = sys.argv[1]
g.SEED, g.CELL, g.OCT = 53, 1.7, 3
X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
f = g.field(X, Y, 0, 0)
for kind, tones in g.KINDS.items():
    t = g.far_tones(tones, kind)
    cuts = np.quantile(f, np.cumsum([s for _, s in t])[:-1])
    img = np.zeros(f.shape+(3,), np.float32); img[:] = np.array(t[0][0][::-1], np.float32)
    for cut, (rgb, _) in zip(cuts, t[1:]):
        m = np.clip((f-cut)*60+0.5, 0, 1)[..., None]; img = img*(1-m) + np.array(rgb[::-1], np.float32)*m
    if kind == 'fertile':
        sc = np.quantile(f, g.SMUDGE['share']); a = (np.clip((sc-f)*g.SMUDGE['softness'], 0, 1)*g.SMUDGE['most'])[..., None]
        img = img*(1-a) + np.array(g.SMUDGE['rgb'][::-1], np.float32)*a
    os.makedirs(f'{out}/{kind}', exist_ok=True)
    cv2.imwrite(f'{out}/{kind}/far.webp', img.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
print('far pictures', len(g.KINDS), W, 'x', H)
