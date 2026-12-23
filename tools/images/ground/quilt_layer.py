# Builds new ground for one layer from the game's own shapes (her, 21 Dec 10:32): image quilting. Her traced shots
# (trace_layer.py) are laid flat on the tile grid, cut into overlapping square patches, and new ground is assembled
# patch by patch: each new patch is the sample patch whose overlap with what is already placed agrees best, and the
# seam between them runs where the two agree (a minimum-cost cut), so no seam shows. The arrangement is new; every
# outline keeps the game's detail. A patch may be mirrored across the tile diagonal (left-right on screen).
#   python3 quilt_layer.py OUT.png TILES CELLS PATCH_TILES SAMPLE.mask.png:px_a_tile:centre_y [more samples...]
#     TILES: size of the new ground in tiles; CELLS: cells a tile; PATCH_TILES: patch size in tiles
#     each sample: the mask from trace_layer.py, the shot's pixels a tile (diamond width), the screen row of the
#     shot's centre within the mask (the coordinate under the search bar is the screen centre)
#   -> OUT.png (the new layer, a cell a pixel, x to the right, y down), OUT.steps/ pictures of the first placements
import os, sys, cv2, numpy as np

def flat(mask_file, px_a_tile, centre_y, cells):
    """The shot's mask laid on the tile grid: cell (x, y) -> screen (x - y) W/2, -(x + y) H/2 around the centre."""
    m = cv2.imread(mask_file, 0); cov = cv2.imread(mask_file.replace('.mask.png', '.covered.png'), 0)
    h, w = m.shape; W = px_a_tile; H = W / np.sqrt(2); cx = w / 2
    reach = int((w / W + h / H) * cells) + 4                     # cells that can land on the screen
    ys, xs = np.mgrid[-reach:reach, -reach:reach].astype(np.float32) / cells
    u = ((xs - ys) * W / 2 + cx).astype(np.float32); v = (-(xs + ys) * H / 2 + centre_y).astype(np.float32)
    take = lambda img: cv2.remap(img, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=255)
    known = (take(cov) < 128) & (u >= 0) & (u < w) & (v >= 0) & (v < h)
    return (take(m) > 127).astype(np.float32), known

def patches(samples, n):
    """Every patch of n cells that lies on the shot and mostly on known ground (under a small cover the traced fill
    stands in), and its mirror."""
    out = []
    for m, known in samples:
        share = cv2.boxFilter(known.astype(np.float32), -1, (n, n), anchor=(0, 0), normalize=True,
                              borderType=cv2.BORDER_CONSTANT)
        on_shot = cv2.boxFilter((m >= 0).astype(np.float32) * 0 + 1, -1, (n, n), anchor=(0, 0), normalize=True)
        ok = share >= 0.9
        ys, xs = np.nonzero(ok[: m.shape[0] - n, : m.shape[1] - n])
        pick = np.linspace(0, len(ys) - 1, min(len(ys), 700)).astype(int) if len(ys) else []
        for y, x in zip(ys[pick], xs[pick]):
            p = (m[y: y + n, x: x + n] > 0.5).astype(np.uint8)        # small in memory
            out += [p, p.T.copy()]
    return np.array(out)

def cut(err):
    """Cheapest top-to-bottom path through an overlap's error (columns); 1 left of it keeps the old, right the new."""
    h, w = err.shape; cost = err.copy(); back = np.zeros((h, w), int)
    # a seam along the overlap's own edge would show as a straight line: keep it away from the two edges
    edge = np.minimum(np.arange(w), np.arange(w)[::-1]).astype(np.float32)
    cost += np.where(edge < w // 6, 4.0, 0.0)[None, :]; err = cost.copy()
    for y in range(1, h):
        for x in range(w):
            lo, hi = max(0, x - 1), min(w, x + 2); j = lo + np.argmin(cost[y - 1, lo:hi])
            cost[y, x] += cost[y - 1, j]; back[y, x] = j
    keep_old = np.zeros((h, w), bool); x = int(np.argmin(cost[-1]))
    for y in range(h - 1, -1, -1):
        keep_old[y, :x] = True; x = back[y, x]
    return keep_old

def quilt(bank, size, n, ov, rng, steps_dir=None, target=None):
    """New ground, size x size cells, that repeats seamlessly: it is built on a ring (what leaves at the right comes back
    at the left), so the last patches of a row and column meet the first ones with a cut seam too."""
    step = n - ov; count = max(2, round(size / step)); size = count * step
    out = np.zeros((size, size), np.float32); placed = np.zeros((size, size), bool); k = 0
    share = bank.reshape(len(bank), -1).mean(1)
    for j in range(count):
        for i in range(count):
            y0, x0 = j * step, i * step
            rows = (np.arange(n) + y0) % size; cols = (np.arange(n) + x0) % size
            here = out[np.ix_(rows, cols)]; was = placed[np.ix_(rows, cols)]
            idx = rng.choice(len(bank), min(len(bank), 500), replace=False)
            cand = bank[idx].astype(np.float32)
            err = (((cand - here[None]) ** 2) * was[None]).sum((1, 2))
            if target is not None:
                # the game's share of dark, kept over the ground placed so far (no drift to all light or all dark)
                done = out[placed].mean() if placed.any() else target
                want = np.clip(2 * target - done, 0, 1)
                err += (share[idx] - want) ** 2 * n * n * 4
            best = np.argsort(err)[: max(1, int(len(err) * 0.02))]       # among the best few, at random
            p = cand[rng.choice(best)].copy()
            keep = np.zeros((n, n), bool)
            d = (p - here) ** 2
            if was[:, :ov].all(): keep[:, :ov] |= cut(d[:, :ov])                                  # left
            if was[:ov, :].all(): keep[:ov, :] |= cut(d[:ov, :].T).T                              # top
            if was[:, -ov:].all(): keep[:, -ov:] |= cut(d[:, -ov:][:, ::-1])[:, ::-1]             # right (ring)
            if was[-ov:, :].all(): keep[-ov:, :] |= cut(d[-ov:, :][::-1].T).T[::-1]               # bottom (ring)
            out[np.ix_(rows, cols)] = np.where(keep & was, here, p)
            placed[np.ix_(rows, cols)] = True
            k += 1
            if steps_dir and k <= 12:
                cv2.imwrite(f'{steps_dir}/{k:02d}.png', np.where(placed, (1 - out) * 255, 128).astype(np.uint8))
    return out

if __name__ == '__main__':
    out, tiles, cells, patch_tiles = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
    samples = []
    for s in sys.argv[5:]:
        f, ppt, cy = s.split(':'); samples.append(flat(f, float(ppt), float(cy), cells))
    n = int(patch_tiles * cells); ov = n // 2
    bank = patches(samples, n)
    print(f'{len(bank)} patches of {patch_tiles} tiles from {len(samples)} shots')
    steps = out[:-4] + '.steps'; os.makedirs(steps, exist_ok=True)
    for i, (m, known) in enumerate(samples):
        cv2.imwrite(f'{steps}/sample{i}.png', np.where(known, (1 - m) * 255, 128).astype(np.uint8))
    target = float(np.mean([m[k].mean() for m, k in samples]))
    res = quilt(bank, tiles * cells, n, ov, np.random.default_rng(1458), steps, target)
    cv2.imwrite(out, (res > 0.5).astype(np.uint8) * 255)
    print('dark', round(float((res > 0.5).mean()) * 100), '% (sample', round(float(np.mean([m[k].mean() for m, k in samples])) * 100), '%)')
