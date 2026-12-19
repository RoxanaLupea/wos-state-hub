# Children's Wonderland, fixed by hand on top of the soft cut (full size): smoke off along the crown, the music note
# solid, the white inside the horn's loop off, the lit door and its steps kept.
import numpy as np, cv2
from PIL import Image
src = np.array(Image.open('/mnt/user-data/uploads/1512c9a3-image.jpg').convert('RGB')).astype(np.float32)
cut = Image.open('/tmp/skins2/45full.png'); ox, oy = 413, 112          # where the soft cut starts in her picture
H, W = src.shape[:2]
full = np.zeros((H, W, 4), np.float32); full[oy:oy + cut.size[1], ox:ox + cut.size[0]] = np.array(cut)
alpha = full[..., 3] / 255
diff = 255 - src.min(axis=2)
hsv = cv2.cvtColor(src.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
sat, val = hsv[..., 1] / 255, hsv[..., 2] / 255
yy, xx = np.mgrid[0:H, 0:W]
# Smoke: grey or faint red, low colour; the crown is saturated gold and orange. Above the crown's base, in the
# smoke's column, only the crown stays.
column = (xx > 860) & (xx < 1270) & (yy < 585)
crown = ((sat > 0.45) & (diff > 70) & (yy > 488)).astype(np.uint8)
crown = cv2.morphologyEx(crown, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, labels, stats, _ = cv2.connectedComponentsWithStats(crown, 8)
big = np.zeros(n, bool); big[1:] = stats[1:, cv2.CC_STAT_AREA] > 400
crown = cv2.morphologyEx(big[labels].astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
crown = cv2.GaussianBlur(crown.astype(np.float32), (0, 0), 1)
alpha = np.where(column, alpha * crown, alpha)
# Haze left around the crown's base, under the smoke: grey and pale, while the canopy's rim is gold.
band = (xx > 860) & (xx < 1270) & (yy >= 585) & (yy < 670)
alpha = np.where(band & ~((sat > 0.3) | (diff > 80)), 0, alpha)
# Music note: light cyan on white; solid wherever it is bluer than the page.
note = (xx > 600) & (xx < 760) & (yy > 600) & (yy < 780)
cyan = np.clip((src[..., 2] - src[..., 0] - 12) / 20, 0, 1)
shape = ((diff > 9) & note).astype(np.uint8)
shape = cv2.morphologyEx(shape, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
filled = shape.copy(); m = np.zeros((H + 2, W + 2), np.uint8); cv2.floodFill(filled, m, (0, 0), 2)
shape = cv2.GaussianBlur((filled != 2).astype(np.float32), (0, 0), 1)
alpha = np.where(note, np.maximum(alpha * (yy > 740), shape), alpha)
# Horn loop: the page white seen through it goes.
loop = (xx > 500) & (xx < 640) & (yy > 860) & (yy < 1060) & (diff < 18)
alpha = np.where(loop, 0, alpha)
# Lit door: the glow and the steps inside the arch stay solid (cyan or any colour off white).
door = np.zeros((H, W), np.uint8)
cv2.fillPoly(door, [np.array([(1165, 1505), (1165, 1380), (1180, 1340), (1215, 1312), (1265, 1310), (1300, 1322), (1317, 1350), (1317, 1415), (1300, 1440), (1240, 1480), (1180, 1512)], np.int32)], 1)
door_box = (xx > 1150) & (xx < 1370) & (yy > 1290) & (yy < 1560)
glow = np.clip(np.maximum(cyan, (diff - 10) / 20), 0, 1)
alpha = np.where(door > 0, 1.0, np.where(door_box, np.minimum(alpha, np.clip((src[..., 2] - src[..., 0] - 20) / 25, 0, 1) + (diff > 60)), alpha))
own = (door_box | note)
full[..., :3] = np.where(((alpha > full[..., 3] / 255) | own)[..., None], src, full[..., :3])
full[..., 3] = alpha * 255
out = Image.fromarray(full.astype(np.uint8), 'RGBA')
box = Image.fromarray((alpha > 0.03).astype(np.uint8) * 255).getbbox(); out = out.crop(box)
out.save('/tmp/skins2/45fixed-full.png')
s = 512 / max(out.size); out.resize((round(out.size[0] * s), round(out.size[1] * s)), Image.LANCZOS).save('/tmp/skins2/45.png')
page = Image.new('RGBA', out.size, (30, 34, 48, 255)); page.alpha_composite(out); page = page.convert('RGB')
page.save('/tmp/skins2/z45full.png'); print(box, out.size)
