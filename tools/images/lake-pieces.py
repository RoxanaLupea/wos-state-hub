# The lake pieces for the Hive map: one picture per corner state, cut from her game screenshots (17 Dec).
# Each piece is a tile diamond (550 x 390, the map's tile shape) holding only the ice: the snow is see-through, because
# the pieces lie on the map's own snow. The ice reaches 8 px past the diamond so neighbouring pieces overlap: no seams.
# Usage: python3 tools/images/lake-pieces.py TILES_DIR OUT_DIR   (TILES_DIR: the untinted cuts, tile_sNN.png)
import sys, numpy as np, cv2
from PIL import Image

tiles_dir, out_dir = sys.argv[1], sys.argv[2]
W, H = 550, 390
# Corner state as four bits, top right bottom left (1 = the corner is ice) -> the shot whose piece fills it.
PIECES = {'0001': 9, '0010': 5, '0011': 8, '0100': 1, '0101': 41, '0110': 2, '0111': 28, '1000': 0, '1001': 17,
          '1011': 10, '1100': 15, '1101': 32, '1110': 24}
FULL_ICE = [33, 34, 35, 36]          # four pieces of plain ice, mixed inside a lake
# The open ice is one plain blue (her, 17 Dec 14:07: "a generic blue without all those shadings"): the middle of the
# four plain-ice shots. Only the shore keeps the game's picture: its wall and rim, within SHORE px of the snow.
PLAIN = np.array([110, 149, 180], np.float32)
SHORE, FADE = 26, 14
SNOW_RIM = 14
# The wall's dark blue: it closes the shore where two pieces meet and runs as a thin line all along it (her, 14:18:
# "don't be afraid to use that darker color to just fill in the gaps").
WALL = np.array([64, 94, 134], np.float32)

def load(shot):
    return np.asarray(Image.open(f'{tiles_dir}/tile_s{shot:02d}.png').convert('RGBA')).copy()

yy, xx = np.mgrid[0:H, 0:W]
def diamond(grow):                   # the tile's diamond, grown by some pixels
    return (np.abs(xx - W / 2 + 0.5) / (W / 2 + grow) + np.abs(yy - H / 2 + 0.5) / (H / 2 + grow * H / W)) <= 1


# Pieces come from different lakes, so their shores cross the tile edges at different points and the walls break where
# two pieces meet (her circles, 17 Dec 14:12). Each piece is bent so its shore crosses every tile edge at the edge's
# middle: then neighbouring pieces always meet shore to shore. Thin-plate spline: the corners and the middle stay put.
CORNERS = np.array([[275, 0], [550, 195], [275, 390], [0, 195]], np.float64)      # top, right, bottom, left
def rough_ice(rgb):
    r, b = rgb[..., 0].astype(int), rgb[..., 2].astype(int)
    return cv2.morphologyEx(((b - r > 42) & (r < 190)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
def ice_mask(rgba, code, inside=None):
    """Ice of a piece whose corners (top, right, bottom, left) are given by code: snow is only what reaches a dry
    corner; light streaks and glare inside the ice stay ice wherever they are."""
    inside = rgba[..., 3] > 200 if inside is None else inside
    ice = rough_ice(rgba[..., :3]) * inside
    n, lab = cv2.connectedComponents((1 - ice) * inside.astype(np.uint8))
    snow = np.zeros(ice.shape, bool)
    for bit, (cx, cy) in zip(code, CORNERS):
        if bit == '0':
            near = (np.hypot(xx - cx, yy - cy) < 45) & inside
            for label in np.unique(lab[near]):
                if label: snow |= lab == label
    return (~snow & inside).astype(np.uint8)
def crossing(ice, a, b):
    """Where the shore crosses the edge from corner a to corner b, as a part of the edge (None when it does not)."""
    middle = CORNERS.mean(axis=0)
    ts = np.linspace(0.04, 0.96, 300)
    pts = [(a + (b - a) * t) * 0.93 + middle * 0.07 for t in ts]          # just inside the edge, past the old red line
    line = np.array([ice[int(round(y)), int(round(x))] for x, y in pts])
    if line[0] == line[-1]: return None
    flips = np.nonzero(np.diff(line))[0]
    return ts[flips[0]] if line[0] == 0 else ts[flips[-1]]        # the shore nearest the dry corner
def tps(src, dst):
    """Map from dst points to src points (for remap)."""
    n = len(dst); U = lambda r2: np.where(r2 == 0, 0, r2 * np.log(r2 + 1e-12))
    K = U(((dst[:, None] - dst[None]) ** 2).sum(-1)); P = np.hstack([np.ones((n, 1)), dst])
    L = np.zeros((n + 3, n + 3)); L[:n, :n] = K; L[:n, n:] = P; L[n:, :n] = P.T
    w = np.linalg.solve(L + np.eye(n + 3) * 1e-8, np.vstack([src, np.zeros((3, 2))]))
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float64), np.arange(H, dtype=np.float64)); g = np.stack([gx.ravel(), gy.ravel()], 1)
    out = U(((g[:, None] - dst[None]) ** 2).sum(-1)) @ w[:n] + w[n] + g @ w[n + 1:]
    return out[:, 0].reshape(H, W).astype(np.float32), out[:, 1].reshape(H, W).astype(np.float32)
def shores_to_middle(rgba, code):
    ice = ice_mask(rgba, code)
    src, dst = [*CORNERS, CORNERS.mean(axis=0)], [*CORNERS, CORNERS.mean(axis=0)]
    for i in range(4):
        a, b = CORNERS[i], CORNERS[(i + 1) % 4]; mid = (a + b) / 2
        t = crossing(ice, a, b) if code[i] != code[(i + 1) % 4] else None
        src.append(a + (b - a) * t if t is not None else mid); dst.append(mid)
    mx, my = tps(np.array(src), np.array(dst))
    return cv2.remap(rgba, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def only_ice(rgba, code):
    rgba = shores_to_middle(rgba, code)
    warped_ice = ice_mask(rgba, code, diamond(0))
    rgb = np.ascontiguousarray(rgba[..., :3]); inside = (rgba[..., 3] > 200) & diamond(-12)   # the last 12 px re-painted
    # colours carried past the diamond's edge, so the overlap with the next piece is the same ice
    rgb = cv2.inpaint(rgb, (~inside).astype(np.uint8), 6, cv2.INPAINT_TELEA)
    ice = np.where(diamond(0), warped_ice, rough_ice(rgb)).astype(np.uint8)   # past the edge: by colour
    soft = cv2.GaussianBlur(ice.astype(np.float32), (3, 3), 0)
    # plain blue away from the shore; the snow inside the tile is the shore (the tile's own edge is not)
    snow = ((ice == 0) & diamond(0)).astype(np.uint8)
    away = cv2.distanceTransform(1 - snow, cv2.DIST_L2, 5) if snow.any() else np.full(ice.shape, 1e6, np.float32)
    keep = np.clip(1 - (away - SHORE) / FADE, 0, 1)[..., None]
    rgb = (rgb * keep + PLAIN * (1 - keep)).astype(np.uint8)
    # the overlap past the tile's edge: as solid as the edge on open ice, following the ice along the shore
    solid = cv2.dilate(soft * diamond(0), np.ones((17, 17), np.uint8))
    alpha = np.where(keep[..., 0] > 0.5, soft, np.maximum(soft, solid)) * diamond(8)
    # the game's snow just past the shore stays (her, 15:07: "the snow inside the border should have stayed"): a rim
    # of the shot's own snow, fading out over SNOW_RIM px, so the shore keeps its snowy edge on the map's ground
    outside = cv2.distanceTransform((ice == 0).astype(np.uint8), cv2.DIST_L2, 5)
    rim = np.clip(1 - outside / SNOW_RIM, 0, 1) * diamond(0) * (ice == 0)
    alpha = np.maximum(alpha, rim)
    # where two pieces meet (the middle of a tile edge the shore crosses), no light or turquoise: the wall's blue
    joins = np.zeros(ice.shape, bool)
    for i in range(4):
        if code[i] != code[(i + 1) % 4]:
            mx, my = (CORNERS[i] + CORNERS[(i + 1) % 4]) / 2
            joins |= np.hypot(xx - mx, yy - my) < 45
    r, g, b = [rgb[..., c].astype(int) for c in range(3)]
    light = (0.3 * r + 0.59 * g + 0.11 * b > 195) | (g > b - 20)
    rgb[joins & (ice > 0) & light] = WALL.astype(np.uint8)
    # a thin dark line along the whole shore, the same in every piece, so the border runs on unbroken
    # as in the game (her lake, 17 Dec 14:54): shores with the snow above them show the dark wall, shores with the
    # snow below them a white lip of snow
    land = ((ice == 0) & diamond(0)).astype(np.uint8)
    line = (ice > 0) & (cv2.dilate(land, np.ones((7, 7), np.uint8)) > 0)
    above = cv2.dilate(land, np.ones((9, 1), np.uint8), anchor=(0, 8)) > 0      # snow just above this pixel
    rgb[line & above] = (rgb[line & above] * 0.35 + WALL * 0.65).astype(np.uint8)
    lip = line & ~above
    rgb[lip] = (rgb[lip] * 0.3 + np.array([236, 242, 252]) * 0.7).astype(np.uint8)
    # specks of the red line's leftover tint (green-cyan or pink) take the plain blue
    r, g, b = [rgb[..., c].astype(int) for c in range(3)]
    tinted = ((g > b - 20) | (r > g)) & (ice > 0)
    rgb[tinted] = PLAIN.astype(np.uint8)
    global last_open
    last_open = ((1 - keep[..., 0]) * alpha * 255).astype(np.uint8)
    return np.dstack([rgb, (alpha * 255).astype(np.uint8)])

def save(rgba, name):
    Image.fromarray(rgba).save(f'{out_dir}/{name}.webp', quality=86, method=6)
    white = np.full(rgba.shape[:2] + (3,), 255, np.uint8)
    Image.fromarray(np.dstack([white, last_open])).save(f'{out_dir}/open-{name}.webp', quality=80, method=6)

for code, shot in PIECES.items():
    save(only_ice(load(shot), code), code)
# Up-down channel (1010): no shot of it; the bend with snow on its left gives the left half, the bend with snow on its
# right the right half (her idea, 17 Dec: "it's using common sense").
left, right = load(PIECES['1110']), load(PIECES['1011'])
channel = left.copy(); channel[:, W // 2:] = right[:, W // 2:]
save(only_ice(channel, '1010'), '1010')
# Plain ice: one plain piece; the cracks come from the lake surface (tools/images/lake-surface.py), shown on the
# open ice through each piece's open-ice mask (open-<name>.webp: white, see-through where the shore keeps its picture).
save(only_ice(load(FULL_ICE[0]), '1111'), '1111')

# A lake tile none of whose corners is ice (a single tile, or a line one tile wide) still shows water: a puddle, the
# four tips that meet round an ice corner, moved to the tile's middle (her, 17 Dec 14:48: "it has to be a puddle that
# tells me I've successfully placed water").
def puddle(prefix):
    canvas = np.zeros((H, W, 4), np.uint8)
    for code, (dx, dy) in {'0010': (0, -H // 2), '1000': (0, H // 2), '0100': (-W // 2, 0), '0001': (W // 2, 0)}.items():
        piece = np.asarray(Image.open(f'{out_dir}/{prefix}{code}.webp').convert('RGBA'))
        moved = np.zeros_like(piece)
        ys, xs = slice(max(dy, 0), H + min(dy, 0)), slice(max(dx, 0), W + min(dx, 0))
        moved[ys, xs] = piece[max(-dy, 0):H - max(dy, 0), max(-dx, 0):W - max(dx, 0)]
        a = moved[..., 3:4].astype(np.float32) / 255
        canvas[..., :3] = (canvas[..., :3] * (1 - a) + moved[..., :3] * a).astype(np.uint8)
        canvas[..., 3] = np.maximum(canvas[..., 3], moved[..., 3])
    Image.fromarray(canvas).save(f'{out_dir}/{prefix}puddle.webp', quality=86, method=6)
puddle(''); puddle('open-')
