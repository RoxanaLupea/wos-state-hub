# Where the game draws one of her pictures: the scale and place that match the frame best (masked template match),
# turned into the picture's fit and base point for the map objects. Args: frame, picture, middle x, y, tile px, size.
import sys, numpy as np, cv2
frame_path, pic_path, cx, cy, tile, size = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7])
base_width = float(sys.argv[7])
frame = cv2.imread(frame_path, cv2.IMREAD_COLOR)
pic = cv2.imread(pic_path, cv2.IMREAD_UNCHANGED)
best = None
for width in np.arange(size * tile * 0.45, size * tile * 1.25, 4):
    scale = width / pic.shape[1]
    small = cv2.resize(pic, (int(round(width)), int(round(pic.shape[0] * scale))), interpolation=cv2.INTER_AREA)
    mask = (small[:, :, 3] > 200).astype(np.uint8)
    mask = cv2.erode(mask, np.ones((5, 5), np.uint8))
    templ = small[:, :, :3]
    h, w = templ.shape[:2]
    x0, y0 = int(cx - size * tile * 0.5 - w / 2), int(cy - size * tile * 0.6 - h / 2)
    x1, y1 = int(cx + size * tile * 0.5 + w / 2), int(cy + size * tile * 0.4 + h / 2)
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, frame.shape[1]), min(y1, frame.shape[0])
    region = frame[y0:y1, x0:x1]
    if region.shape[0] < h or region.shape[1] < w: continue
    result = cv2.matchTemplate(region, templ, cv2.TM_CCORR_NORMED, mask=mask * 255)
    result[~np.isfinite(result)] = 0
    _, score, _, loc = cv2.minMaxLoc(result)
    if best is None or score > best[0]: best = (score, width, x0 + loc[0], y0 + loc[1], h)
score, width, left, top, h = best
fit = width * base_width / (size * tile)
print(f'score {score:.4f} width {width:.0f} at ({left},{top}) fit {fit:.3f} baseX {(cx-left)/width:.3f} baseY {(cy-top)/h:.3f}')
