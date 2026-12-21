# Builds a ground layer for a whole area from the game's own shapes, cut from her shots as she sees them (the game's
# angle), with pieces bigger than the shapes so the big shapes stay whole (her, 21 Dec 11:05: too crowded when the pieces
# were cut on the tile grid, where one shot is a thin strip). Image quilting: each new piece is a piece of one of her
# shots whose overlap with what is already laid agrees best; the seam between them runs where the two agree.
#   python3 quilt_screen.py OUT LAYER_PX_A_TILE PIECE_PX X0 Y0 X1 Y1 SAMPLE.mask.png:px_a_tile [...]
#     LAYER_PX_A_TILE: the zoom the layer is built at (the shots are scaled to it); PIECE_PX: piece size at that zoom
#     X0 Y0 X1 Y1: the tile square to cover (the Tundra: 300 300 900 900)
#   -> OUT.png (the layer as seen from the game's angle at that zoom) and OUT.json (its outlines in tile units)
import sys, json, cv2, numpy as np
from quilt_layer import cut

def load(spec, W0):
    f, ppt = spec.split(':'); s = W0 / float(ppt)
    m = cv2.imread(f, 0); cov = cv2.imread(f.replace('.mask.png', '.covered.png'), 0)
    m = cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR) > 127
    known = cv2.resize(cov, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR) < 128
    return m, known

def positions(known, n, every):
    share = cv2.boxFilter(known.astype(np.float32), -1, (n, n), anchor=(0, 0), normalize=True, borderType=cv2.BORDER_CONSTANT)
    h, w = known.shape
    return [(y, x) for y in range(0, h - n + 1, every) for x in range(0, w - n + 1, every) if share[y, x] >= 0.9]

def quilt(samples, H, W, n, rng, target):
    ov = n // 3; step = n - ov
    bank = [(k, y, x, flip) for k, (m, kn) in enumerate(samples) for y, x in positions(kn, n, max(8, n // 24)) for flip in (0, 1)]
    print(len(bank), 'pieces')
    def piece(b, h, w):
        k, y, x, flip = b; p = samples[k][0][y: y + n, x: x + n]
        p = p[:, ::-1] if flip else p
        return p[:h, :w].astype(np.float32)
    out = np.zeros((H, W), np.float32)
    for y0 in range(0, H - ov, step):
        for x0 in range(0, W - ov, step):
            h, w = min(n, H - y0), min(n, W - x0); here = out[y0: y0 + h, x0: x0 + w]
            pick = [bank[i] for i in rng.choice(len(bank), min(len(bank), 300), replace=False)]
            cand = np.array([piece(b, h, w) for b in pick])
            err = np.zeros(len(cand))
            if x0: err += ((cand[:, :, :ov] - here[None, :, :ov]) ** 2).sum((1, 2))
            if y0: err += ((cand[:, :ov, :] - here[None, :ov, :]) ** 2).sum((1, 2))
            done = out[: y0 + h].mean() if (x0 or y0) else target                 # keep the game's share of dark
            err += (cand.mean((1, 2)) - np.clip(2 * target - done, 0, 1)) ** 2 * h * w * 2
            p = cand[rng.choice(np.argsort(err)[:3])]
            keep = np.zeros((h, w), bool)
            if x0: keep[:, :ov] |= cut((p[:, :ov] - here[:, :ov]) ** 2)
            if y0: keep[:ov, :] |= cut(((p[:ov, :] - here[:ov, :]) ** 2).T).T
            out[y0: y0 + h, x0: x0 + w] = np.where(keep, here, p)
    return out > 0.5

if __name__ == '__main__':
    out, W0, n = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
    X0, Y0, X1, Y1 = map(float, sys.argv[4:8])
    samples = [load(s, W0) for s in sys.argv[8:]]
    target = float(np.mean([m[k].mean() for m, k in samples]))
    H0 = W0 / np.sqrt(2)
    # the screen box of the tile square: u = (x - y) W/2, v = -(x + y) H/2, around its middle tile
    cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; half = (X1 - X0) / 2
    Wpx, Hpx = int(2 * half * W0) + n, int(2 * half * H0) + n
    res = quilt(samples, Hpx, Wpx, n, np.random.default_rng(1458), target)
    cv2.imwrite(out + '.png', res.astype(np.uint8) * 255)
    print('dark', round(res.mean() * 100), '% (game', round(target * 100), '%)')
    # outlines, turned back onto the tile grid
    big = cv2.GaussianBlur(cv2.resize(res.astype(np.uint8) * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR), (5, 5), 0)
    cs, _ = cv2.findContours((big > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    paths = []
    for c in cs:
        if len(c) < 8: continue
        c = c[::2, 0, :] / 2.0
        u = c[:, 0] - Wpx / 2; v = c[:, 1] - Hpx / 2
        a = u / (W0 / 2); b = -v / (H0 / 2)                   # x - y, x + y around the middle tile
        x = (a + b) / 2 + cx; y = (b - a) / 2 + cy
        paths.append('M' + 'L'.join(f'{p:.2f} {q:.2f}' for p, q in zip(x, y)) + 'Z')
    json.dump({'zoom': W0, 'box': [X0, Y0, X1, Y1], 'paths': paths}, open(out + '.json', 'w'))
    print(len(paths), 'outlines')
