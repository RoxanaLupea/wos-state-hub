# The Hive map's ground (her idea, 20 Dec 03:04): for each kind of ground a small set of pictures whose edges all
# match, so pieces that share their corner kinds can sit next to each other and the map never shows one picture repeating.
#   16 pieces a kind: each corner is one of 2 kinds; a piece's name is its 4 corners, top-left top-right
#   bottom-right bottom-left, e.g. g-0110.webp. An edge's ground follows its two corners, so pieces that share
#   corners share edges. A piece is 12 x 12 game tiles (16.97 x 12 map units).
# How the edges match: the ground is drawn from noise (the game's tones in soft-edged patches, tools/images/ground/
# draw_ground.py). Near each edge the piece blends into that edge kind's own noise, near each corner into that corner
# kind's noise, so two pieces that meet draw exactly the same ground along their common edge.
# Colours: daylight, measured from her shots (20 Dec 01:36-01:37 daylight account; 03:04 night shots brought to
# daylight with the Icefield measured in both lights: day = 222,224,246 / 202,210,230 for night 110,114,142 / 86,90,110).
import cv2, numpy as np, os, sys, itertools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw_ground import fbm
PX = 64                       # picture pixels a game tile (across)
T = 12                        # game tiles a piece
W, H = T*PX, round(T*PX/np.sqrt(2))   # 768 x 543
B = 240                       # edge band where a piece turns into its edge's noise: wide, so big patches bend smoothly, no straight lines
KINDS = {   # name: [(tone RGB, share of the ground)], darkest first. Each zone's own colours, measured
            # from her video (20 Dec 03:48) one frame per second, ground pixels only
    'icefield': [((195,200,224),.45),((215,218,240),.55)],
    'tundra':   [((143,151,181),.55),((181,189,215),.45)],   # her 360:360 shots (20 Dec 05:20)
    'fertile':  [((160,169,196),1.0)],          # one flat colour; the smudges carry its pattern
    'ruins':    [((86,87,108),.62),((111,115,139),.38)],   # grey area, her 570:570 shots (20 Dec 05:02)
    'redzone':  [((86,87,108),.62),((111,115,139),.38)],   # the red area's ground is the grey area's (her, 05:04); only the castle's own ground differs
}
# Fertile Land's soft reddish smudges (game: about 157,135,136 at their strongest): pictures that are see-through
# except for the smudges, laid over the Fertile Land ground
SMUDGE = dict(rgb=(185,140,130), share=.12, most=.40, softness=6)   # game, strongest: about 170,150,150 (her 500:500 shots)   # soft, hazy edges like the game's
CELL = 1.0
OCT = 4    # noise layers: fewer layers, fewer tiny islands and smoother edges
SEED = 7   # which endless ground the pieces come from; the far and near levels use different ones
def field(X, Y, ox, oy, seed=None, tile_px=PX):
    seed = SEED if seed is None else seed
    """The noise the patches are cut from, at screen pixels X, Y moved by (ox, oy): one place of an endless ground."""
    X = X + ox; Y = (Y + oy)*1.41
    cell = tile_px*1.6*CELL   # CELL: how big the patches are on screen at this level
    wx = (fbm(X, Y, cell/3, seed+11, oct=2)-0.5)*cell*0.22; wy = (fbm(X, Y, cell/3, seed+23, oct=2)-0.5)*cell*0.22
    return fbm(X+wx, Y+wy, cell, seed, oct=OCT) + (fbm(X, Y, cell*6, seed+57, oct=2)-0.5)*0.22
def smooth(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def piece(tl, tr, br, bl, number):
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32)+0.5, np.arange(H, dtype=np.float32)+0.5)
    b = lambda d: smooth(1 - d/B)
    bx0, bx1, by0, by1 = b(X), b(W-X), b(Y), b(H-Y)
    F = 1e5   # far apart places of the endless noise: each corner kind, each edge kind and every middle its own
    h = lambda a, c: 1 + 2*a + c          # an edge's kind from its two corners (left/top one first)
    parts = [   # (weight, field)
        ((1-bx0)*(1-bx1)*(1-by0)*(1-by1), field(X, Y, F*(20+number), 0)),               # middle: its own ground
        (by0*(1-bx0)*(1-bx1), field(X, Y, F*h(tl, tr), 0)),                              # top edge, v = y
        (by1*(1-bx0)*(1-bx1), field(X, Y-H, F*h(bl, br), 0)),                            # bottom edge, v = y-H
        (bx0*(1-by0)*(1-by1), field(X, Y, F*(5+h(tl, bl)), F)),                          # left edge, u = x
        (bx1*(1-by0)*(1-by1), field(X-W, Y, F*(5+h(tr, br)), F)),                        # right edge, u = x-W
        (bx0*by0, field(X, Y, F*(12+tl), 2*F)), (bx1*by0, field(X-W, Y, F*(12+tr), 2*F)),     # corners: by kind
        (bx0*by1, field(X, Y-H, F*(12+bl), 2*F)), (bx1*by1, field(X-W, Y-H, F*(12+br), 2*F)),
    ]
    wsum = sum(w for w, _ in parts); return sum(w*f for w, f in parts)/wsum
def paint(f, tones):
    # cut the noise at the shares of each tone, with a soft edge like the game's (about 4 px here)
    cuts = np.quantile(field(*np.meshgrid(np.arange(1024.), np.arange(1024.)), 3e6, 3e6), np.cumsum([s for _, s in tones])[:-1])
    out = np.zeros(f.shape+(3,), np.float32); col = np.array(tones[0][0], np.float32)[::-1]; out[:] = col
    for c, (rgb, _) in zip(cuts, tones[1:]):
        m = np.clip((f-c)*180+0.5, 0, 1)[..., None]; out = out*(1-m) + np.array(rgb, np.float32)[::-1]*m
    return out.astype(np.uint8)
# Three levels, like the game (her, 20 Dec 04:55; her Icefield zoom video 04:53): the map draws one level at a time
# and swaps at set zooms, so the screen always shows about the same amount of detail.
#   near:   12 x 12 tiles a piece (64 px a tile), small sharp patches
#   middle: 24 x 24 tiles a piece (32 px a tile), the same patches twice as big
#   far:    96 x 96 tiles a piece (8 px a tile), very big soft patches with little contrast
# All pieces are 768 x 543 px; the patches are the same size in pixels, so in tiles they grow with the level.
# Far colours (Icefield, measured: 201,206,228 / 188,193,220 against near 215,218,240 / 193,199,221): the light tone
# comes down to shade + 0.36 of the gap, the shade goes 0.25 of the gap darker; the other zones use the same rule
# until there are zoom shots of them.
LEVELS = {   # her 05:26: ours looked crowded; the game has a few big smooth patches
    'middle': dict(seed=31, edge=320, cell=3.0, oct=3),   # big patches, a few small islands
    'near':   dict(seed=31, edge=320, cell=6.0, oct=5),   # middle's shapes seen 2x closer, with finer spots
    'far':    dict(seed=53, edge=90,  cell=5.0, oct=2),   # very big soft shapes
}   # far: game's far patches are about 3x bigger on screen
FAR = {   # measured far colours where she sent zoomed-out shots
    'icefield': [((188,193,220),.30),((201,206,228),.70)],   # her 200:200 video
    'tundra':   [((151,158,183),.20),((187,195,218),.80)],   # her 360:360 shots
    'fertile':  [((146,152,179),.36),((162,170,201),.64)],   # her 500:500 shots
    'ruins':    [((146,152,181),.40),((152,159,189),.60)],   # grey area: fully zoomed out it all but disappears (her 570:570)
    'redzone':  [((146,152,181),.40),((152,159,189),.60)],   # same light ground round the castle fully zoomed out
}
def far_tones(tones, kind=None):
    if kind in FAR: return FAR[kind]
    if len(tones) < 2: return tones
    (s, ss), (l, ls) = tones[0], tones[-1]
    gap = [b - a for a, b in zip(s, l)]
    return [(tuple(round(a - .25*g) for a, g in zip(s, gap)), ss), (tuple(round(a + .36*g) for a, g in zip(s, gap)), ls)]
if __name__ == '__main__':
    out = sys.argv[1]
    def save(path, img): os.makedirs(os.path.dirname(path), exist_ok=True); cv2.imwrite(path, img, [cv2.IMWRITE_WEBP_QUALITY, 92])
    name = lambda c: "".join(map(str, c))
    grid = np.meshgrid(np.arange(1024.), np.arange(1024.))
    for level, opt in LEVELS.items():
        SEED = opt['seed']; CELL = opt['cell']; OCT = opt['oct']
        fields = {c: piece(*c, n) for n, c in enumerate(itertools.product((0, 1), repeat=4))}
        cuts_field = field(*grid, 3e6, 3e6)
        for kind, tones in KINDS.items():
            t = far_tones(tones, kind) if level == 'far' else tones
            cuts = np.quantile(cuts_field, np.cumsum([s for _, s in t])[:-1])
            for c, f in fields.items():
                img = np.zeros(f.shape+(3,), np.float32); img[:] = np.array(t[0][0][::-1], np.float32)
                for cut, (rgb, _) in zip(cuts, t[1:]):
                    m = np.clip((f-cut)*opt['edge']+0.5, 0, 1)[..., None]; img = img*(1-m) + np.array(rgb[::-1], np.float32)*m
                if kind == 'fertile':   # Fertile Land's smudges, drawn into its pieces
                    sc = np.quantile(cuts_field, SMUDGE['share'])
                    a = (np.clip((sc - f)*SMUDGE['softness'], 0, 1)*SMUDGE['most'])[..., None]
                    img = img*(1-a) + np.array(SMUDGE['rgb'][::-1], np.float32)*a
                save(f'{out}/{kind}/{level}/g-{name(c)}.webp', img.astype(np.uint8))
    print('levels', len(LEVELS), 'kinds', len(KINDS), 'pieces 16 each', W, 'x', H)
