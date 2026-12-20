# Writes the site's ground pictures from the layers (make_layers.py): base colours, each area's weight (where it shows,
# fading at its edge), and each area's shade or smudge pattern in its own colours. See src/ui/map-ground.ts.
import sys, numpy as np, cv2
src, out = sys.argv[1], sys.argv[2]
N = 600                                  # weight and base pictures: the state's 1200 tiles at 2 tiles a pixel
def square(x, y, size, fade):            # 1 inside the square of tiles, 0 outside, a soft edge 'fade' tiles wide
    t = (np.arange(N) + .5) * 1200 / N
    def edge(lo, hi): e = np.minimum(t - lo, hi - t); s = np.clip(e / fade + .5, 0, 1); return s*s*(3-2*s)
    return np.outer(edge(y, y + size), edge(x, x + size))
tundra, fertile, grey = square(300, 300, 600, 24), square(450, 450, 300, 24), square(552, 552, 96, 10)
W = {'near': {'icefield': 1 - tundra, 'tundra': tundra*(1 - fertile), 'fertile': fertile*(1 - grey), 'grey': grey},
     'far':  {'icefield': 1 - tundra, 'tundra': tundra*(1 - fertile), 'fertile': fertile, 'grey': 0*grey}}   # grey goes far out
LIGHT = {'near': {'icefield': (215,218,240), 'tundra': (181,189,215), 'fertile': (160,169,196), 'grey': (111,115,139)},
         'far':  {'icefield': (201,206,228), 'tundra': (187,195,218), 'fertile': (162,170,201), 'grey': (162,170,201)}}
SHADE = {'near': {'icefield': (195,200,224), 'tundra': (143,151,181), 'grey': (86,87,108)},
         'far':  {'icefield': (188,193,220), 'tundra': (151,158,183), 'fertile': (146,152,179)}}
SHADE['middle'] = SHADE['near']
q = [cv2.IMWRITE_WEBP_QUALITY, 90]
# middle uses near's base and weights
for level in ('near', 'far'):
    base = sum(W[level][k][..., None] * np.array(LIGHT[level][k][::-1], np.float32) for k in W[level])
    cv2.imwrite(f'{out}/base-{level}.webp', base.astype(np.uint8), q)
    for k, w in W[level].items():
        if w.max() > 0: cv2.imwrite(f'{out}/weight-{k}-{level}.webp', (w*255).astype(np.uint8), q)
tex = {level: cv2.imread(f'{src}/shade-{level}.png', 0) for level in ('near', 'middle', 'far')}
for level, colours in SHADE.items():
    for k, rgb in colours.items():
        a = tex[level]; rgba = np.dstack([np.full(a.shape + (3,), rgb[::-1], np.uint8), a])
        cv2.imwrite(f'{out}/shade-{k}-{level}.webp', rgba, q)
s = cv2.imread(f'{src}/smudge-near.png', 0)
cv2.imwrite(f'{out}/smudge-fertile-near.webp', np.dstack([np.full(s.shape + (3,), (140,135,170), np.uint8), (s*0.4).astype(np.uint8)]), q)
print('ok')
