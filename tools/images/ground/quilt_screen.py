# Builds a ground layer for a whole area from the game's own shapes, cut from her shots as she sees them (the game's
# angle), with pieces bigger than the shapes so the big shapes stay whole (her, 21 Dec 11:05: too crowded when the pieces
# were cut on the tile grid, where one shot is a thin strip). Image quilting: each new piece is a piece of one of her
# shots whose overlap with what is already laid agrees best; the seam between them runs where the two agree.
#   python3 quilt_screen.py OUT LAYER_PX_A_TILE PIECE_PX X0 Y0 X1 Y1 SAMPLE.mask.png:px_a_tile [...]
#     LAYER_PX_A_TILE: the zoom the layer is built at (the shots are scaled to it); PIECE_PX: piece size at that zoom
#     X0 Y0 X1 Y1: the tile square to cover (the Tundra: 300 300 900 900)
#   -> OUT.png (the layer as seen from the game's angle at that zoom) and OUT.json (its outlines in tile units)
#   KEEP=layer.png:X0,Y0,X1,Y1 before the samples: ground already approved (her Tundra, 21 Dec 11:19) stays exactly as it
#   is, and the new ground is built around it, agreeing with it at its edge.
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

DARK_WEIGHT = 2.0   # how strongly the share of dark is held to the game's (raise it when a layer comes out too light)

def quilt(samples, H, W, n, rng, target, fixed=None, fixed_value=None):
    ov = n // 3; step = n - ov
    bank = [(k, y, x, flip) for k, (m, kn) in enumerate(samples) for y, x in positions(kn, n, max(8, n // 24)) for flip in (0, 1)]
    print(len(bank), 'pieces')
    def piece(b, h, w):
        k, y, x, flip = b; p = samples[k][0][y: y + n, x: x + n]
        p = p[:, ::-1] if flip else p
        return p[:h, :w].astype(np.float32)
    out = np.zeros((H, W), np.float16); placed = np.zeros((H, W), bool)
    used = np.zeros(len(bank))                                    # how often each piece was laid (no rows of one piece)
    if fixed is not None:
        out[fixed] = fixed_value[fixed]; placed |= fixed
    for y0 in range(0, H - ov, step):
        for x0 in range(0, W - ov, step):
            h, w = min(n, H - y0), min(n, W - x0); here = out[y0: y0 + h, x0: x0 + w].astype(np.float32)
            if fixed is not None:
                held = fixed[y0: y0 + h, x0: x0 + w]
                if held.all(): continue                                   # all kept ground: nothing to lay here
            idx = rng.choice(len(bank), min(len(bank), 300), replace=False); pick = [bank[i] for i in idx]
            cand = np.array([piece(b, h, w) for b in pick])
            err = np.zeros(len(cand))
            was = placed[y0: y0 + h, x0: x0 + w]
            err += (((cand - here[None]) ** 2) * was[None]).sum((1, 2))    # agree with all that is laid (kept ground too)
            done = float(out[placed].astype(np.float32).mean()) if placed.any() else target                 # keep the game's share of dark
            err += (cand.mean((1, 2)) - np.clip(2 * target - done, 0, 1)) ** 2 * h * w * DARK_WEIGHT
            # a piece laid before costs more each time (her, 21 Dec 12:06: one piece in rows read as stripes)
            err += used[idx] * (h * w * 0.08)
            choice = rng.choice(np.argsort(err)[:5]); p = cand[choice]
            k_, y_, x_, _ = bank[idx[choice]]
            for j, (k2, y2, x2, _f) in enumerate(bank):                    # the piece and its near neighbours
                if k2 == k_ and abs(y2 - y_) < n // 3 and abs(x2 - x_) < n // 3: used[j] += 1
            keep = np.zeros((h, w), bool)
            # the seam is cut wherever the overlap is partly laid too (next to kept ground): unlaid cells cost nothing, so
            # the piece never meets what is laid along its straight box edge (her, 21 Dec 19:10: no straight lines)
            if x0 and was[:, :ov].any(): keep[:, :ov] |= cut((p[:, :ov] - here[:, :ov]) ** 2 * was[:, :ov]) & was[:, :ov]
            if y0 and was[:ov, :].any(): keep[:ov, :] |= (cut(((p[:ov, :] - here[:ov, :]) ** 2 * was[:ov, :]).T).T) & was[:ov, :]
            if fixed is not None: keep |= held
            out[y0: y0 + h, x0: x0 + w] = np.where(keep & was, here, p)
            placed[y0: y0 + h, x0: x0 + w] = True
    return out > 0.5

if __name__ == '__main__':
    import os
    DARK_WEIGHT = float(os.environ.get('DARK_WEIGHT', DARK_WEIGHT))
    out, W0, n = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
    X0, Y0, X1, Y1 = map(float, sys.argv[4:8])
    rest = sys.argv[8:]; keep_spec = None
    if rest and rest[0].startswith('KEEP='): keep_spec, rest = rest[0][5:], rest[1:]
    samples = [load(s, W0) for s in rest]
    target = float(np.mean([m[k].mean() for m, k in samples]))
    game = target
    # AIM: what the builder steers for, when the seams leave a layer lighter than the shots (layer 4 aimed 36 for 30)
    target = float(os.environ.get('AIM', target))
    H0 = W0 / np.sqrt(2)
    # the screen box of the tile square: u = (x - y) W/2, v = -(x + y) H/2, around its middle tile
    cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; half = (X1 - X0) / 2
    Wpx, Hpx = int(2 * half * W0) + n, int(2 * half * H0) + n
    fixed = value = None
    if keep_spec:
        # the kept layer was built over its own tile square at this zoom, around that square's middle tile
        f, box = keep_spec.split(':'); kx0, ky0, kx1, ky1 = map(float, box.split(','))
        k = cv2.imread(f, 0) > 127; kh, kw = k.shape
        # where the kept square's middle lands in this picture
        du = ((kx0 + kx1) / 2 - (ky0 + ky1) / 2 - (cx - cy)) * W0 / 2
        dv = -((kx0 + kx1) / 2 + (ky0 + ky1) / 2 - (cx + cy)) * H0 / 2
        top, left = int(round(Hpx / 2 + dv - kh / 2)), int(round(Wpx / 2 + du - kw / 2))
        value = np.zeros((Hpx, Wpx), np.float16); fixed = np.zeros((Hpx, Wpx), bool)
        value[top: top + kh, left: left + kw] = k
        # only the kept square's own tiles are kept (the picture's corners outside them were extra)
        corner = lambda x, y: (Wpx / 2 + (x - y - (cx - cy)) * W0 / 2, Hpx / 2 - (x + y - (cx + cy)) * H0 / 2)
        diamond = np.array([corner(kx0, ky0), corner(kx1, ky0), corner(kx1, ky1), corner(kx0, ky1)], np.int32)
        held = np.zeros((Hpx, Wpx), np.uint8); cv2.fillConvexPoly(held, diamond, 1)
        fixed = held > 0
        # RING=inner,outer: only the Tundra's ring (tiles from the middle) is laid again, all the rest of the kept layer
        # stays (her, 21 Dec 18:59: a balanced Tundra, everything else as approved)
        if os.environ.get('RING'):
            inner, outer = map(float, os.environ['RING'].split(','))
            yy, xx = np.mgrid[0:Hpx, 0:Wpx].astype(np.float32)
            a = (xx - Wpx / 2) / (W0 / 2); b = -(yy - Hpx / 2) / (H0 / 2)
            tx, ty = (a + b) / 2 + cx, (b - a) / 2 + cy
            reach = np.maximum(np.abs(tx - 600), np.abs(ty - 600))
            fixed &= ~((reach >= inner) & (reach < outer))
    res = quilt(samples, Hpx, Wpx, n, np.random.default_rng(1458), target, fixed, value)
    cv2.imwrite(out + '.png', res.astype(np.uint8) * 255)
    print('dark', round(res.mean() * 100), '% (game', round(game * 100), '%)')
    # outlines, turned back onto the tile grid
    big = cv2.GaussianBlur(cv2.resize(res.astype(np.uint8) * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR), (5, 5), 0)
    cs, _ = cv2.findContours((big > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    paths = []
    for c in cs:
        if len(c) < 4: continue
        c = c[:, 0, :] / 2.0
        u = c[:, 0] - Wpx / 2; v = c[:, 1] - Hpx / 2
        a = u / (W0 / 2); b = -v / (H0 / 2)                   # x - y, x + y around the middle tile
        x = (a + b) / 2 + cx; y = (b - a) / 2 + cy
        paths.append('M' + 'L'.join(f'{p:.2f} {q:.2f}' for p, q in zip(x, y)) + 'Z')
    json.dump({'zoom': W0, 'box': [X0, Y0, X1, Y1], 'paths': paths}, open(out + '.json', 'w'))
    print(len(paths), 'outlines')
