# Step 6's toned-down shade (her, 23 Dec 03:13-03:15: some dark spots are much lighter, and they overlap a lot; her
# Tundra shot 02 at X758 Y491): round and beside the dark patches, joining them into wide areas; 38% of the ground
# shows it, 28% stays dark. Made from the dark floor itself (grown out unevenly, so they overlap and join) and from
# bigger game shapes of its own (a close_texture floor), until the toned shade shows on 38%.
#   python3 make_toned_floor.py DARK.webp COARSE.webp OUT.webp [TONED_SHARE]
import sys, numpy as np, cv2
dark = cv2.imread(sys.argv[1], 0) > 127; coarse = cv2.imread(sys.argv[2], 0) > 127
P = 16; S = dark.shape[0]; rng = np.random.default_rng(1458)
def wrap_blur(m, s):
    pad = int(s * 4); return cv2.GaussianBlur(np.pad(m, pad, mode='wrap'), (0, 0), s)[pad:-pad, pad:-pad]
WANT = float(sys.argv[4]) if len(sys.argv) > 4 else 0.38
noise = wrap_blur(rng.normal(size=(S, S)).astype(np.float32), P * 0.6); noise /= noise.std()
reach = wrap_blur(dark.astype(np.float32), P * 0.8)                      # how near a dark patch
for level in np.linspace(0.6, 0.02, 60):
    toned = (reach + 0.08 * noise > level) | coarse
    if (toned & ~dark).mean() >= WANT: break
m = wrap_blur((toned | dark).astype(np.float32) * 255, 2.5)
m = np.where(m > 127, 255, np.clip((m - 100) * 4, 0, 255)).astype(np.uint8)
cv2.imwrite(sys.argv[3], m, [cv2.IMWRITE_WEBP_QUALITY, 90])
print('dark', round(float(dark.mean()), 2), 'toned shows', round(float((toned & ~dark).mean()), 2), 'light', round(float(1 - (toned | dark).mean()), 2))
