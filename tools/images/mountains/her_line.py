# Her drawn line, read in full: every pixel she changed towards purple, against the same picture before she drew;
# the inside is everything her line closes off (nothing sorted or joined by guessing), the edge the middle of her stroke.
import cv2, numpy as np, sys
def her_inside(her, before, close=9):
    h = cv2.imread(her).astype(int); o = cv2.imread(before).astype(int)
    d = h - o; ob, og, orr = o[..., 0], o[..., 1], o[..., 2]
    grid = ((orr > 200) & (og < 60) & (ob < 60)) | ((og > 120) & (orr < 60) & (ob < 60)) | ((og > 200) & (ob < 80))   # my grid lines and labels
    grid = cv2.dilate(grid.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    hb, hg, hr = h[..., 0], h[..., 1], h[..., 2]
    purple_now = (hr - hg > 25) & (hb - hg > 40)
    m = ((((d[..., 2] + d[..., 0])/2 - d[..., 1]) > 20) & (~grid | purple_now)).astype(np.uint8)   # on my grid lines only what is purple now
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    m = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 60 and max(st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT]) > 12]).astype(np.uint8)   # her strokes, not specks
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close))
    ring = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # where she lifted her finger or a grid line crossed: each piece joined by a straight bit to its two nearest
    # pieces, at their closest points, so nothing else of her line is smoothed
    n, lab = cv2.connectedComponents(ring)
    pts = [np.argwhere(lab == i) for i in range(1, n)]
    for i in range(len(pts)):
        for j in range(i + 1, len(pts)):
            A, B = pts[i], pts[j]
            for _ in range(2):                       # two pieces of one loop meet at up to two gaps
                dist = cv2.distanceTransform((~np.isin(np.arange(1), [0]) * 0 + (lab != j + 1)).astype(np.uint8), cv2.DIST_L2, 3)
                dA = dist[A[:, 0], A[:, 1]]
                if len(dA) == 0 or dA.min() > 120: break
                a_ = A[np.argmin(dA)]; b_ = B[np.argmin(((B - a_)**2).sum(1))]
                cv2.line(ring, (int(a_[1]), int(a_[0])), (int(b_[1]), int(b_[0])), 1, 5)
                # look for the next gap away from this one
                A = A[((A - a_)**2).sum(1) > 150**2]; B = B[((B - b_)**2).sum(1) > 150**2]
                if len(A) == 0 or len(B) == 0: break
                lab_j = np.zeros_like(lab); lab_j[B[:, 0], B[:, 1]] = 1
                dist = cv2.distanceTransform((lab_j == 0).astype(np.uint8), cv2.DIST_L2, 3); dA = dist[A[:, 0], A[:, 1]]
                if dA.min() > 120: break
                a_ = A[np.argmin(dA)]; b_ = B[np.argmin(((B - a_)**2).sum(1))]
                cv2.line(ring, (int(a_[1]), int(a_[0])), (int(b_[1]), int(b_[0])), 1, 5)
                break
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    out = ring.copy(); cv2.floodFill(out, np.zeros((out.shape[0] + 2, out.shape[1] + 2), np.uint8), (0, 0), 2)
    inside = ((out == 0) | (ring > 0)).astype(np.uint8)
    inside = cv2.erode(inside, k)                 # back to where her stroke was
    inside = cv2.erode(inside, np.ones((3, 3), np.uint8))   # to the middle of her stroke
    n, lab, st, _ = cv2.connectedComponentsWithStats(inside)
    return (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8), m
if __name__ == '__main__':
    import os
    for name, her, before, off in [('6x6', '/mnt/user-data/uploads/ee708c2f-image.png', '/tmp/m8/trace.png', 10),
                                   ('8x8', '/mnt/user-data/uploads/c1f7a1cb-image.png', '/tmp/m9/8x8-high-contrast-to-trace.png', 0)]:
        b = cv2.imread(before); hh = cv2.imread(her).shape[0]; cv2.imwrite(f'/tmp/before-{name}.png', b[off:off + hh])
        inside, strokes = her_inside(her, f'/tmp/before-{name}.png')
        np.save(f'/tmp/inside-{name}.npy', inside)
        view = cv2.imread(her).copy(); cs, _ = cv2.findContours(inside, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(view, cs, -1, (0, 255, 255), 1, cv2.LINE_AA)
        cv2.imwrite(f'/tmp/{name}-my-line-on-your-line.png', view); print(name, inside.sum(), len(cs))
