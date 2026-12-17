# Cracks and shading in the game's style, with the numbers measured on her screenshot (crack_style.json):
# - lines 3-8 px wide, each changing thickness along its length, crisp in places and faint in others
# - each line brightest at its centre, its glow fading out over ~40 px (measured colour at each distance)
# - plain ice with broad soft areas from 2% darker to 10% lighter
# - lines connected, wavy, running across tile edges; plates bigger where the ice is wider
import sys, json, numpy as np, cv2
exec(open('make_pieces.py').read().split("groups = []")[0])
rng = np.random.default_rng(1458)
style = json.load(open('crack_style.json'))
PLAIN = np.array(style['plain'], np.float32)
CENTRE = np.array(style['profile'][0], np.float32)             # a line's centre, as measured (typical line)
BRIGHT = np.array((236, 228, 220), np.float32)                  # the crispest lines and the white wedges
def smooth_noise(shape, sigma, seed):
    n = np.random.default_rng(seed).standard_normal((shape[0] // 4 + 1, shape[1] // 4 + 1)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma / 4)
    n = cv2.resize(n, (shape[1], shape[0]), interpolation=cv2.INTER_CUBIC)
    return (n - n.mean()) / (n.std() + 1e-6)

for lake in sys.argv[1:]:
    built = cv2.imread(f'{lake}_by_algorithm.png').astype(np.float32)
    ice = water_of(built.astype(np.uint8)).astype(bool)
    gaps = (~ice).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(gaps)
    ice |= np.isin(lab, [i for i in range(1, k) if st[i, cv2.CC_STAT_AREA] < 4000])
    H, W = ice.shape
    d = cv2.distanceTransform(ice.astype(np.uint8), cv2.DIST_L2, 5)
    half = cv2.dilate(d, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (201, 201)))
    # plates: big, bigger in wide ice
    ys, xs = np.where(ice & (d > 18)); seeds = []
    for i in rng.permutation(len(ys))[:80000]:
        y, x = ys[i], xs[i]; r = np.clip(half[y, x] * 2.63, 263, 908)     # narrow arms get smaller plates, so lines cross them
        if all((y - sy) ** 2 + (x - sx) ** 2 > (r * 0.85) ** 2 for sy, sx in seeds):
            seeds.append((y, x))
    mark = np.zeros((H, W), np.uint8); seed_img = np.ones((H, W), np.uint8)
    for (y, x) in seeds:
        seed_img[y, x] = 0
    _, labels = cv2.distanceTransformWithLabels(seed_img, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    # wavy lines: look up each pixel's plate a little to the side, by a smooth random amount
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    # angular lines, as in the game: straight pieces with a kink every 50-90 px (straight-line steps between random points)
    def kinks(seed, amount):
        g = np.random.default_rng(seed).uniform(-1, 1, (H // 70 + 2, W // 70 + 2)).astype(np.float32)
        return cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR) * amount
    wx = kinks(1, 14); wy = kinks(2, 10)
    plate = cv2.remap(labels.astype(np.float32), X + wx, Y + wy, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
    edge = np.zeros((H, W), np.uint8)
    edge[:, 1:] |= (plate[:, 1:] != plate[:, :-1]); edge[1:, :] |= (plate[1:, :] != plate[:-1, :])
    edge = (edge > 0) & ice
    dist = cv2.distanceTransform((~edge).astype(np.uint8), cv2.DIST_L2, 5)
    # along each line: thickness 1.4-4 px (half), and how crisp it is; both change smoothly along the line
    halfw = 0.9 + 1.6 * np.clip(smooth_noise((H, W), 45, 3) * 0.5 + 0.5, 0, 1)   # thin
    crisp = np.clip(smooth_noise((H, W), 90, 4) * 0.6 + 0.45, 0.0, 1.0)
    depth_left = np.clip(crisp, 0.35, 1.0)                     # where a line fades, its depth stays * np.clip(half / 260, 0.55, 1.0)
    core = np.clip(1 - (dist - halfw) / 1.1, 0, 1) * np.clip((crisp - 0.45) / 0.4, 0, 1) * 0.8   # white only on some cracks
    core = cv2.GaussianBlur(core.astype(np.float32), (0, 0), 0.8)        # smooth edges, no pixel steps
    glow = np.exp(-dist / 12.0) * crisp                         # fades over ~40 px, as measured
    line_colour = CENTRE[None, None] + (BRIGHT - CENTRE)[None, None] * (crisp[..., None] ** 2)
    # broad soft light and shade over the ice: 2% darker to 10% lighter, as measured
    # no broad light and shade: those were cloud shadows passing over the map, not the ice
    surface = np.broadcast_to(PLAIN, (H, W, 3)).astype(np.float32).copy()
    # narrow parts (necks, 1-2 tile arms): darker toward the banks, lighter in the middle, as measured
    NP = np.array(style['narrow_profile'], np.float32)
    rel = np.clip(d / np.maximum(half, 1) * 10, 0, 10)
    lo = np.floor(rel).astype(int); hi = np.minimum(lo + 1, 10); t = (rel - lo)[..., None]
    narrow_colour = NP[lo] * (1 - t) + NP[hi] * t
    narrowness = np.clip((260 - half) / 90, 0, 1)[..., None]           # 1 in arms up to ~1.5 tiles wide, 0 in wide fields
    surface = surface * (1 - narrowness) + narrow_colour * narrowness
    # beside the lines: the turquoise measured on her screenshot (greener than the plain ice), fading out
    TURQ = np.array(style['turquoise'], np.float32)
    # depth: the crack goes down into the ice - a turquoise glow under one side of it, a thin darker edge on the other
    side = cv2.distanceTransform((~np.roll(np.roll(edge, 4, 0), 5, 1)).astype(np.uint8), cv2.DIST_L2, 5)   # the lit side
    shadow_side = cv2.distanceTransform((~np.roll(np.roll(edge, -2, 0), -3, 1)).astype(np.uint8), cv2.DIST_L2, 5)
    # each plate its own tone: some lighter and greener, some darker blue; a crack is often just where two tones meet
    TEAL = np.array(style['teal'], np.float32)
    tone_of = rng.uniform(-1, 1, int(plate.max()) + 2).astype(np.float32)
    tone = cv2.GaussianBlur(tone_of[plate.astype(np.int32)], (0, 0), 3)
    surface = surface + np.where(tone[..., None] > 0, (TEAL - PLAIN) * 0.45, -(TEAL - PLAIN) * 0.25) * np.abs(tone)[..., None]
    # the lit side of each crack: a green-turquoise band right against it, fading into the plate over 20-40 px
    band = np.exp(-side / 22.0) * depth_left
    surface = surface + (TEAL - PLAIN)[None, None] * np.clip(band * 1.3, 0, 1.3)[..., None]
    surface = surface * (1 - 0.07 * np.exp(-shadow_side / 1.5) * depth_left)[..., None]
    surface = surface * (1 - core[..., None]) + line_colour * core[..., None]
    inside = np.clip((d - 26) / 20, 0, 1)[..., None]            # the pieces' own shore stays exactly as it is
    out = built * (1 - inside) + surface * inside
    out[~ice] = built[~ice]
    out = out.clip(0, 255).astype(np.uint8)
    cv2.imwrite(f'/home/claude/{lake}_cracks.jpg', cv2.resize(out, None, fx=0.45, fy=0.45, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
    cv2.imwrite(f'/home/claude/{lake}_cracks_closeup.jpg', out[H // 3:H // 3 + 700, W // 3:W // 3 + 1000], [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(lake, len(seeds), 'plates')
