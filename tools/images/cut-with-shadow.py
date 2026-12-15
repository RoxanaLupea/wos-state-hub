# Cut a picture from its white page together with its grey shadow:
# the page is every light, colourless pixel joined to the border.
import sys, cv2, numpy as np
src, out, light = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 175
img = cv2.imread(src)
lo = img.min(axis=2).astype(int); hi = img.max(axis=2).astype(int)
page_like = ((lo > light) & (hi - lo < 28)).astype(np.uint8)
count, labels = cv2.connectedComponents(page_like, connectivity=4)
border = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
page = np.isin(labels, list(border)) & (page_like == 1)
# closed-in bits of page (inside pipe loops, rings): very white and not tiny
for i in (set(range(1, count)) - border) if "keep-inside" not in sys.argv else []:
    piece = labels == i
    if piece.sum() > 150 and lo[piece].mean() > 212: page |= piece
keep = (~page).astype(np.uint8)
# drop specks, keep the biggest piece and anything large
count, labels, stats, _ = cv2.connectedComponentsWithStats(keep, connectivity=8)
big = stats[1:, cv2.CC_STAT_AREA].max()
keep = np.isin(labels, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] > big * 0.002]).astype(np.uint8)
keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
alpha = cv2.GaussianBlur(keep * 255, (3, 3), 0)
x, y, w, h = cv2.boundingRect(keep)
rgba = np.dstack([img, alpha])[y:y+h, x:x+w]
scale = 640 / w
rgba = cv2.resize(rgba, (640, round(h * scale)), interpolation=cv2.INTER_AREA)
cv2.imwrite(out, rgba)
