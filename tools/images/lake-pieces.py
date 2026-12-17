# The lake pieces for the Hive map: one picture per corner state, cut from her game screenshots (17 Dec).
# Each piece is a tile diamond (550 x 390, the map's tile shape) holding only the ice: the snow is see-through, because
# the pieces lie on the map's own snow. The ice reaches 3 px past the diamond so neighbouring pieces overlap: no seams.
# Usage: python3 tools/images/lake-pieces.py TILES_DIR OUT_DIR   (TILES_DIR: the untinted cuts, tile_sNN.png)
import sys, numpy as np, cv2
from PIL import Image

tiles_dir, out_dir = sys.argv[1], sys.argv[2]
W, H = 550, 390
# Corner state as four bits, top right bottom left (1 = the corner is ice) -> the shot whose piece fills it.
PIECES = {'0001': 9, '0010': 5, '0011': 8, '0100': 1, '0101': 41, '0110': 2, '0111': 28, '1000': 0, '1001': 17,
          '1011': 10, '1100': 15, '1101': 32, '1110': 24}
FULL_ICE = [33, 34, 35, 36]          # four pieces of plain ice, mixed inside a lake

def load(shot):
    return np.asarray(Image.open(f'{tiles_dir}/tile_s{shot:02d}.png').convert('RGBA')).copy()

yy, xx = np.mgrid[0:H, 0:W]
def diamond(grow):                   # the tile's diamond, grown by some pixels
    return (np.abs(xx - W / 2 + 0.5) / (W / 2 + grow) + np.abs(yy - H / 2 + 0.5) / (H / 2 + grow * H / W)) <= 1

def only_ice(rgba):
    rgb = np.ascontiguousarray(rgba[..., :3]); inside = rgba[..., 3] > 200
    # colours carried past the diamond's edge, so the overlap with the next piece is the same ice
    rgb = cv2.inpaint(rgb, (~inside).astype(np.uint8), 4, cv2.INPAINT_TELEA)
    r, b = rgb[..., 0].astype(int), rgb[..., 2].astype(int)
    ice = ((b - r > 42) & (r < 190)).astype(np.uint8)
    ice = cv2.morphologyEx(ice, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(ice)
    keep = np.zeros(n, bool); keep[1:] = stats[1:, cv2.CC_STAT_AREA] > 1500       # no stray specks
    ice = keep[lab].astype(np.uint8)
    # light streaks inside the ice stay ice: fill the holes that do not reach the tile's edge
    edge = cv2.dilate((~diamond(0)).astype(np.uint8), np.ones((5, 5), np.uint8))
    n, lab = cv2.connectedComponents(1 - ice); reaches = np.zeros(n, bool); reaches[np.unique(lab[edge > 0])] = True
    ice = ice | ((~reaches[lab]) & (ice == 0)).astype(np.uint8)
    alpha = cv2.GaussianBlur(ice.astype(np.float32), (3, 3), 0) * diamond(3)
    return np.dstack([rgb, (alpha * 255).astype(np.uint8)])

def save(rgba, name):
    Image.fromarray(rgba).save(f'{out_dir}/{name}.webp', quality=86, method=6)

for code, shot in PIECES.items():
    save(only_ice(load(shot)), code)
# Up-down channel (1010): no shot of it; the bend with snow on its left gives the left half, the bend with snow on its
# right the right half (her idea, 17 Dec: "it's using common sense").
left, right = load(PIECES['1110']), load(PIECES['1011'])
channel = left.copy(); channel[:, W // 2:] = right[:, W // 2:]
save(only_ice(channel), '1010')
for i, shot in enumerate(FULL_ICE):
    save(only_ice(load(shot)), f'1111-{i + 1}')
