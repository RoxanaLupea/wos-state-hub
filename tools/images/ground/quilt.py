# Endless ground from her game shots (her, 20 Dec 05:55: "I need a good result"): image quilting. New ground is put
# together from blocks of the clean shot; each block joins its neighbours along the cut where the two agree best (a
# minimum-error path), so no seam and no ghosting shows. The grid wraps round, so the result repeats without seams.
import cv2, numpy as np, sys
rng = np.random.default_rng(5)
def min_cut(err):                 # a top-to-bottom path through err with the least total: True left of the path
    h, w = err.shape; cost = err.copy(); back = np.zeros((h, w), np.int8)
    for y in range(1, h):
        prev = cost[y-1]; l = np.r_[np.inf, prev[:-1]]; r = np.r_[prev[1:], np.inf]
        stack = np.vstack([l, prev, r]); k = np.argmin(stack, 0); cost[y] += stack[k, np.arange(w)]; back[y] = k - 1
    path = np.zeros(h, int); path[-1] = int(np.argmin(cost[-1]))
    for y in range(h-1, 0, -1): path[y-1] = path[y] + back[y, path[y]]
    return np.arange(w)[None, :] < path[:, None]
def quilt(src, n, block, over, tries=50, junk=None):
    step = block - over; size = n*step
    out = np.zeros((size, size, 3), np.float32); placed = np.zeros((n, n), bool)
    S = src.astype(np.float32); H, W = S.shape[:2]
    wrap = lambda y, x, h, w: ((np.arange(y, y+h) % size)[:, None], (np.arange(x, x+w) % size)[None, :])
    for i in range(n):
        for j in range(n):
            ys, xs = wrap(i*step, j*step, block, block)
            errs = []
            cand = []
            for attempt in range(tries*40):   # blocks with as little painted out as the shot allows: the true ground
                cy, cx = rng.integers(0, H-block), rng.integers(0, W-block)
                if junk is None or junk[cy:cy+block, cx:cx+block].mean() < 0.02: cand.append((cy, cx))
                if len(cand) >= tries: break
            if not cand: cand = [(rng.integers(0, H-block), rng.integers(0, W-block)) for _ in range(tries)]
            have_l, have_t = j > 0, i > 0
            have_r = j == n-1; have_b = i == n-1        # the last ones also meet the first ones (wrap)
            for (cy, cx) in cand:
                p = S[cy:cy+block, cx:cx+block]; cur = out[ys, xs]; e = 0.0
                if have_l or have_r: e += ((p[:, :over]-cur[:, :over])**2).sum() if have_l else 0
                if have_t: e += ((p[:over]-cur[:over])**2).sum()
                if have_r: e += ((p[:, -over:]-cur[:, -over:])**2).sum()
                if have_b: e += ((p[-over:]-cur[-over:])**2).sum()
                errs.append((e, cy, cx))
            errs.sort(key=lambda t: t[0]); lo = errs[0][0]
            ok = [t for t in errs if t[0] <= lo*1.15 + 1e-6]   # any good fit, not always the best: keeps variety
            _, cy, cx = ok[rng.integers(len(ok))]
            p = S[cy:cy+block, cx:cx+block].copy(); cur = out[ys, xs].copy(); m = np.ones((block, block), bool)
            if have_l: m[:, :over] &= ~min_cut(((p[:, :over]-cur[:, :over])**2).sum(2))
            if have_t: m[:over] &= ~min_cut(((p[:over]-cur[:over])**2).sum(2).T).T
            if have_r: m[:, -over:] &= min_cut(((p[:, -over:]-cur[:, -over:])**2).sum(2))
            if have_b: m[-over:] &= min_cut(((p[-over:]-cur[-over:])**2).sum(2).T).T
            out[ys, xs] = np.where(m[..., None], p, cur)
    return out.astype(np.uint8)
if __name__ == '__main__':
    src = cv2.imread(sys.argv[1]); scale = float(sys.argv[3]); n = int(sys.argv[4])
    junk = cv2.imread(sys.argv[1].replace('-clean', '-junk'), 0)
    src = cv2.resize(src, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    junk = None if junk is None else (cv2.resize(junk, (src.shape[1], src.shape[0])) > 0).astype(np.float32)
    cv2.imwrite(sys.argv[2], quilt(src, n, block=int(sys.argv[5]), over=int(sys.argv[6]), junk=junk))
