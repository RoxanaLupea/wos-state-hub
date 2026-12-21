# The 8x8 as a game asset (her, 21 Dec 03:20): the mountain whole as in her shots; its edge is where its snow and rock
# really end in the shot near her line, drawn crisp with the snow's own shaded rim and a soft contact shadow on the
# ground. No haze, no band that follows her line.
import cv2, numpy as np, sys
name, src, inside_npy, ox, oy, area, W_TILE = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], float(sys.argv[7])
P8 = cv2.imread(src); H, W = P8.shape[:2]
small = np.load(inside_npy); inside = np.zeros((H, W), np.uint8); inside[oy:oy + small.shape[0], ox:ox + small.shape[1]] = small
f = P8.astype(np.int16)
warm = ((f[..., 2] - f[..., 0]) > -10).astype(np.uint8)                    # the game's orange and red markings
g = P8.astype(np.float32).mean(2)
seam = (np.abs(2*g - np.roll(g, 2, 1) - np.roll(g, -2, 1)) > 6).astype(np.uint8)
seam = cv2.dilate(cv2.erode(seam, np.ones((31, 1), np.uint8)), np.ones((31, 5), np.uint8))   # where her shots were joined
P8 = cv2.inpaint(P8, cv2.dilate(warm, np.ones((15, 15), np.uint8)) | seam, 9, cv2.INPAINT_TELEA)
P = P8.astype(np.float32)
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r + 1, 2*r + 1))
ring = (cv2.dilate(inside, el(70)) > 0) & (cv2.dilate(inside, el(35)) == 0)
x = P[ring]; _, lab2, grounds = cv2.kmeans(x, 2, None, (3, 30, .2), 3, cv2.KMEANS_PP_CENTERS)
dist = np.stack([np.linalg.norm(P - c, axis=2) for c in grounds]).min(0)
lum = P.mean(2); lum_light = grounds.mean(1).max()
# In the game the mountain has no outline: its lowest snow is the land's own light colour and runs into it, and it ends
# only where the land's dark patches begin. So: a pixel the colour of the light land lets our land through, a pixel of
# the dark land is land, snow and rock are mountain. Deep inside her line all is mountain.
light_c = grounds[np.argmax(grounds.mean(1))]; dark_c = grounds[np.argmin(grounds.mean(1))]
d_light = np.linalg.norm(P - light_c, axis=2); d_dark = np.linalg.norm(P - dark_c, axis=2)
# Everything inside her line is the mountain: rock, the snow between the spurs, the shaded faces. Only the game's dark
# land reaching in from outside (where she traced loosely) is taken away, as whole smooth patches.
lum = P.mean(2)
rock = lum < dark_c.mean() - 8
dark_land = ((d_dark < d_light) & (d_dark < 12) & ~rock).astype(np.uint8)
dark_land = cv2.morphologyEx(dark_land, cv2.MORPH_OPEN, el(4))
outside = (1 - inside).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(dark_land | outside)
from_outside = np.isin(lab, np.unique(lab[outside > 0]))                       # dark land joined to the outside, not shade inside
mask = (inside > 0) & ~(from_outside & (dark_land > 0))
mask = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, el(6))
mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, el(3))
n, lab, st, _ = cv2.connectedComponentsWithStats(mask)
mask = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - mask)
for i in range(1, n):
    if not (lab[0] == i).any(): mask[lab == i] = 1                               # no holes
alpha = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.5)                   # smooth edge, no fade band, no bites
out_a = alpha; F = P
ys, xs = np.nonzero(mask); print(name, 'width in tiles', round((xs.max() - xs.min())/W_TILE, 2))
x0, y0, bw, bh = cv2.boundingRect((out_a > 0.01).astype(np.uint8))
rgba = np.dstack([np.clip(F, 0, 255), np.clip(out_a, 0, 1)*255])[y0:y0 + bh, x0:x0 + bw].astype(np.uint8)
cv2.imwrite(f'/tmp/um/mountain-{name}-asset.png', rgba)
a = rgba[..., 3:]/255
cv2.imwrite(f'/tmp/um/{name}-asset-on-dark-page.png', (np.full(rgba.shape[:2] + (3,), (38, 22, 16), np.float32)*(1 - a) + rgba[..., :3]*a).astype(np.uint8))
G = '/home/claude/wos-state-hub/public/images/map/ground/'
light, shade = {'tundra': ((215, 189, 181), 'shade-tundra-near.webp'), 'icefield': ((240, 218, 215), 'shade-icefield-near.webp')}[area]; w_tile = W_TILE
pad = 200; Fd = np.full((bh + 2*pad, bw + 2*pad, 3), light, np.float32)
s = cv2.resize(cv2.imread(G + shade, -1), None, fx=w_tile/24, fy=w_tile/24)
s = np.tile(s, (Fd.shape[0]//s.shape[0] + 1, Fd.shape[1]//s.shape[1] + 1, 1))[:Fd.shape[0], :Fd.shape[1]].astype(np.float32)
sa = s[..., 3:]/255; Fd = Fd*(1 - sa) + s[..., :3]*sa
Fd[pad:pad + bh, pad:pad + bw] = Fd[pad:pad + bh, pad:pad + bw]*(1 - a) + rgba[..., :3]*a
cv2.imwrite(f'/tmp/um/{name}-asset-on-our-{area}.png', Fd.astype(np.uint8))
print(rgba.shape)
