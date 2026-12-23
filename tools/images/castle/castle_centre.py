# The castle's own ground, generated like the rest of the map's (her, 23 Dec 04:34-04:43: "That's not how we did
# anything else", "Generate it yourself"), measured on her castle shot (sources/game-castle-shot.png):
#   - its zone (zone-castle.webp, a tile a pixel like the other zones): round the castle's middle (600, 600), about 6.2
#     tiles out, a little past the outer ring, fading over 1.5 tiles into the grey ground round it, the edge uneven;
#     its tones: ground 57,57,67, about 60%, lighter blotches 70,71,86 (map-ground.ts 'castle' zone);
#   - the two stone rings (castle-rings.webp, in the tiles' plane, tiles 593-607 at 96 px a tile): the outer one 10.9
#     tiles across (her shot: 0.77 of the span between the north and south turrets, which stand 7.07 tiles from the
#     middle), broken in three places, blocks on it here and there; the inner one round the castle's foot, double;
#   - the lava cracks and the red crystals (castle-lava.webp, the screen's plane): only those, taken from her clean
#     picture (sources/castle-centre-ground.png) by their red and orange, nothing of its ground; its outer ring is 1560 of
#     its pixels wide, its middle at 1030, 1025.
#   python3 castle_centre.py GROUND_DIR MAP_DIR
import sys, numpy as np, cv2
from PIL import Image
G, M = sys.argv[1], sys.argv[2]; rng = np.random.default_rng(1458)
t = (np.arange(1200) + 0.5).astype(np.float32); X, Y = np.meshgrid(t, t)
noise = cv2.GaussianBlur(rng.normal(size=(1200, 1200)).astype(np.float32), (0, 0), 1.2); noise /= noise.std()
d = np.hypot(X - 600, Y - 600) + noise * 0.35
w = np.clip((6.2 + 0.75 - d) / 1.5, 0, 1); w = w * w * (3 - 2 * w)
z = np.round(w * 255).astype(np.uint8); cv2.imwrite(f'{G}/zone-castle.webp', np.dstack([z, z, z]), [cv2.IMWRITE_WEBP_QUALITY, 100])

P, FROM, N = 96, 593, 14; S = P * N
img = np.zeros((S, S, 4), np.float32)
def ring(r_tiles, width, gaps, blocks, colour, top):
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / P + FROM
    dd = np.hypot(xx - 600, yy - 600); ang = np.degrees(np.arctan2(yy - 600, xx - 600)) % 360
    band = np.clip(1 - np.abs(dd - r_tiles) / (width / 2), 0, 1)
    band = (band > 0.05).astype(np.float32)
    for a0, a1 in gaps: band[(ang > a0) & (ang < a1)] = 0
    joint = (np.abs(((ang + 3) % 12) - 6) < 0.25) & (band > 0)                 # the stones' joints
    edge = (np.abs(dd - (r_tiles + width / 2 * 0.7)) < width * 0.12) & (band > 0)  # a lighter rim on the outer side
    c = np.zeros((S, S, 3), np.float32) + colour; c[edge] = top; c[joint] = np.array(colour) * 0.7
    for a in blocks:                                                             # a block standing on the ring
        bx, by = 600 + r_tiles * np.cos(np.radians(a)), 600 + r_tiles * np.sin(np.radians(a))
        blk = (np.abs(xx - bx) < width * 0.9) & (np.abs(yy - by) < width * 0.9); band[blk] = 1; c[blk] = np.array(top) * 0.85
    a_ = cv2.GaussianBlur(band, (0, 0), 0.8)
    img[..., :3] = img[..., :3] * (1 - a_[..., None]) + c * a_[..., None]; img[..., 3] = np.maximum(img[..., 3], a_)
ring(5.45, 0.26, [(32, 41), (140, 147), (262, 270)], [5, 78, 120, 200, 236, 300, 330], (38, 38, 46), (70, 70, 82))
ring(2.6, 0.2, [], [], (40, 40, 48), (72, 72, 84)); ring(2.25, 0.12, [], [], (44, 44, 52), (66, 66, 78))
# its soft shadow on the ground, so it sits in it
sh = cv2.GaussianBlur(img[..., 3], (0, 0), 3) * 0.35
out = np.dstack([img[..., :3], np.maximum(img[..., 3], sh) * 255])
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'{M}/castle-rings.webp', 'WEBP', quality=92)

# Her 06:01: "make it look like the picture". Everything on her clean picture's ground is taken, without that ground:
# the lava and crystals by their red and orange, and every dark thing on it (the rings, the cog-shaped craters, the
# wreckage, the ruined walls) by how much darker it is than the ground right round it.
I = np.asarray(Image.open('/home/claude/wos-state-hub/tools/images/castle/sources/castle-centre-ground.png').convert('RGBA')).astype(np.float32)
r, g, b, a = I[..., 0], I[..., 1], I[..., 2], I[..., 3]
warm = np.clip((r - np.maximum(g, b) - 18) / 70, 0, 1) * (a / 255)
glow = cv2.GaussianBlur(warm, (0, 0), 2)
L = (r + g + b) / 3
ground = cv2.medianBlur(np.clip(L, 0, 255).astype(np.uint8), 41).astype(np.float32)   # the ground right round each spot
dark = np.clip((ground - L - 6) / 28, 0, 1) * (a > 200)
alpha = np.clip(np.maximum.reduce([warm, glow * 0.8, dark]), 0, 1)
Image.fromarray(np.dstack([I[..., :3], alpha * 255]).astype(np.uint8)).save(f'{M}/castle-lava.webp', 'WEBP', quality=92)
zg = cv2.imread(f'{G}/zone-grey.webp', 0).astype(np.float32) / 255
zo = np.round(zg * (1 - w) * 255).astype(np.uint8)
cv2.imwrite(f'{G}/zone-grey-not-castle.webp', np.dstack([zo, zo, zo]), [cv2.IMWRITE_WEBP_QUALITY, 100])
print('details cover', round(float((alpha > 0.3).mean()), 3))
