# The castle's ground (her, 20 Dec 07:14): the 12 x 12 tile square between the turrets (594-605), redrawn as it is in the
# game, laid on the map's tiles like every other ground picture. Each of its pixels is a spot on the tiles, read from
# her shots at that spot (b8b61169 has the castle in the middle, b7bf3f3b on the left, same zoom: a tile is 155 px
# wide). The red crystals and cracks are ground and stay; the castle, the turrets and the labels are painted out with
# the ground round them. Where her shots do not reach (the left corner), the square is read mirrored (x and y swapped).
import cv2, numpy as np
U = '/mnt/user-data/uploads/'
A = cv2.resize(cv2.imread(U + 'b8b61169-image.png'), (1080, 2340)); B = cv2.resize(cv2.imread(U + 'b7bf3f3b-image.png'), (1080, 2340))
W_TILE = 155.0; CX, CY = 528.0, 1330.0             # A: a tile's width; the screen spot of tile 600,600 (the castle's middle)
X0, SIZE, PX = 594, 12, 64                         # the square, and the picture's pixels a tile
n = SIZE*PX
u, v = np.meshgrid(X0 + (np.arange(n) + .5)/PX, X0 + (np.arange(n) + .5)/PX)   # u = tile x (columns), v = tile y (rows)
def screen(u, v):
    return CX + (u - v - 0)*W_TILE/2, CY - ((u - 600) + (v - 600))*W_TILE/(2*np.sqrt(2))
def read(img, sx, sy):
    return cv2.remap(img, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
sx, sy = screen(u, v)
inA = (sx >= 0) & (sx < 1080) & (sy >= 0) & (sy < 2340); inB = (sx - 332 >= 0) & (sx - 332 < 1080)
out = np.where(inA[..., None], read(A, sx, sy), read(B, sx - 332, sy))
have = inA | inB
mx, my = screen(v, u)                               # mirrored: x and y swapped
mirror = np.where(((mx >= 0) & (mx < 1080))[..., None], read(A, mx, my), read(B, mx - 332, my))
out = np.where(have[..., None], out, mirror)
f = out.astype(np.float32); hs = cv2.cvtColor(out, cv2.COLOR_BGR2HSV)
red = (f[..., 2] > f[..., 0] + 20) & (f[..., 2] > f[..., 1] + 25) & (f[..., 2] > 80)                   # crystals, lava, embers: ground, kept
junk = (((hs[..., 1] > 70) | (f.mean(2) > 140)) & ~red)
def square(x, y, s): return (u >= x) & (u < x + s) & (v >= y) & (v < y + s)
under = square(597, 597, 6) | (square(596.3, 596.3, 7.4) & (u + v < 1200))   # its front edge reaches a little further                                       # the castle
for x, y in [(594, 594), (594, 604), (604, 594), (604, 604)]: under |= square(x, y, 2)   # the turrets
junk |= under
gold = (hs[..., 0] >= 12) & (hs[..., 0] <= 40) & (hs[..., 1] > 60) & (f.mean(2) > 90)   # the castle's gold: not ground
near_red = cv2.dilate(red.astype(np.uint8), np.ones((31, 31), np.uint8)) > 0     # a crystal's bright core sits in its red
junk = ((junk | gold | (f.mean(2) > 125)) & ~(red & ~gold) & ~(near_red & ~gold)) | (f.min(2) > 200)   # white UI: never ground
junk = cv2.dilate(junk.astype(np.uint8), np.ones((11, 11), np.uint8))
clean = cv2.inpaint(out, (junk & ~under.astype(np.uint8))*255, 9, cv2.INPAINT_TELEA)
# under the castle and the turrets: the dark ground's own colour, softly joined (the buildings stand there)
dark = np.median(out[(f.mean(2) < 80) & (f.mean(2) > 50) & ~junk.astype(bool)], axis=0)
soft = cv2.GaussianBlur(under.astype(np.float32), (0, 0), 10)[..., None]
clean = (clean*(1 - soft) + dark*soft).astype(np.uint8)
# the whole diamond, solid to its edges (her, 07:20: "Where is our perfect diamond"), only its outermost line softened
edge = np.minimum.reduce([u - X0, X0 + SIZE - u, v - X0, X0 + SIZE - v])
alpha = np.clip(edge / 0.25, 0, 1)
cv2.imwrite('/tmp/cg/castle-square.png', np.dstack([clean, (alpha*255).astype(np.uint8)]))
# to look at: on a dark page, and as the map shows it (a diamond)
page = np.full(clean.shape, (38, 22, 16), np.float32); a = alpha[..., None]
flat = (page*(1 - a) + clean*a).astype(np.uint8)
k = PX                                              # the diamond as the map draws it: a tile PX wide
A2 = np.float32([[0.5, -0.5, n/2], [-0.5/np.sqrt(2), -0.5/np.sqrt(2), n/np.sqrt(2)]])   # (col,row) -> the map view
view = cv2.warpAffine(flat, A2, (n, int(n/np.sqrt(2))), borderValue=(38, 22, 16))
cv2.imwrite('/tmp/cg/castle-square-on-map.png', view)
print('ok', n, 'px; painted out', round(junk.mean()*100, 1), '%; read mirrored', round((~have).mean()*100, 1), '%')
