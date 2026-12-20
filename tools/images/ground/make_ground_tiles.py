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
B = 1.0*PX                    # edge band where a piece turns into its edge's noise
KINDS = {   # name: [(tone RGB, share of the ground)], darkest first. Each zone's own colours, measured
            # from her video (20 Dec 03:48) one frame per second, ground pixels only
    'icefield': [((195,200,224),.45),((215,218,240),.55)],
    'tundra':   [((143,152,183),.30),((179,187,214),.70)],
    'fertile':  [((160,169,201),1.0)],          # one flat colour; the smudges carry its pattern
    'ruins':    [((90,93,117),.50),((106,109,136),.50)],
    'redzone':  [((52,52,65),.50),((71,72,88),.50)],
}
# Fertile Land's soft reddish smudges (game: about 157,135,136 at their strongest): pictures that are see-through
# except for the smudges, laid over the Fertile Land ground
SMUDGE = dict(rgb=(165,115,115), share=.22, most=.60, softness=8)   # soft, hazy edges like the game's
def field(X, Y, ox, oy, seed=7, tile_px=PX):
    """The noise the patches are cut from, at screen pixels X, Y moved by (ox, oy): one place of an endless ground."""
    X = X + ox; Y = (Y + oy)*1.41
    cell = tile_px*1.6
    wx = (fbm(X, Y, cell/3, seed+11)-0.5)*cell*0.28; wy = (fbm(X, Y, cell/3, seed+23)-0.5)*cell*0.28
    return fbm(X+wx, Y+wy, cell, seed) + (fbm(X, Y, cell*6, seed+57, oct=2)-0.5)*0.22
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
if __name__ == '__main__':
    out = sys.argv[1]
    fields = {}
    for n, c in enumerate(itertools.product((0, 1), repeat=4)):
        fields[c] = piece(*c, n)
    for kind, tones in KINDS.items():
        os.makedirs(f'{out}/{kind}', exist_ok=True)
        for c, f in fields.items():
            cv2.imwrite(f'{out}/{kind}/g-{"".join(map(str, c))}.webp', paint(f, tones), [cv2.IMWRITE_WEBP_QUALITY, 92])
    os.makedirs(f'{out}/smudge', exist_ok=True)
    cut = np.quantile(field(*np.meshgrid(np.arange(1024.), np.arange(1024.)), 3e6, 3e6), SMUDGE['share'])
    for c, f in fields.items():
        a = np.clip((cut - f)*SMUDGE['softness'], 0, 1)*SMUDGE['most']      # soft edges, at most 30% strong
        rgba = np.dstack([np.full(f.shape+(3,), SMUDGE['rgb'][::-1], np.float32), a*255]).astype(np.uint8)
        cv2.imwrite(f'{out}/smudge/g-{"".join(map(str, c))}.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 92])
    print('pieces', len(fields), 'kinds', len(KINDS), W, 'x', H)
