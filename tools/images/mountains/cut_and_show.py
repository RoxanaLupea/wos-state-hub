# Cut the 6x6 and the 8x8 on her line (read by her_line.py), colours as the approved mountains (rock real, white snow
# lit like our ice field and 30% see-through), and show each one on a field of our map's Icefield ground at the game's
# size, next to the same view in her game shot.
import cv2, numpy as np
def make(name, src, inside_small, off, w_tile):
    canvas = cv2.imread(src).astype(np.float32); H, W = canvas.shape[:2]
    inside = np.zeros((H, W), np.uint8); ox, oy = off; h, w = inside_small.shape
    inside[oy:oy + h, ox:ox + w] = inside_small*255
    L = canvas.mean(2)
    ring = (cv2.dilate(inside, np.ones((61, 61), np.uint8)) > 0) & (inside == 0)
    gain = np.array([246, 215, 210], np.float32)/np.percentile(canvas[ring], 75, axis=0)
    snow = cv2.GaussianBlur(np.clip((L - (np.percentile(L[ring], 50) - 15))/14, 0, 1), (0, 0), 1.5)[..., None]
    lit = np.clip(canvas*(1 - snow) + canvas*gain*snow, 0, 255)
    alpha = cv2.GaussianBlur(inside.astype(np.float32), (0, 0), 1.0)*(1 - 0.3*snow[..., 0])
    x0, y0, bw, bh = cv2.boundingRect(inside); m = 30; x0, y0, bw, bh = x0 - m, y0 - m, bw + 2*m, bh + 2*m
    rgba = np.dstack([lit, alpha])[y0:y0 + bh, x0:x0 + bw].astype(np.uint8)
    cv2.imwrite(f'/tmp/mt/mountain-{name}.png', rgba)
    # our map's Icefield ground at the game's size: its light colour, its shade patches (24 px a tile) scaled to the shot
    pad = 260; F = np.full((bh + 2*pad, bw + 2*pad, 3), (240, 218, 215), np.float32)
    sh = cv2.imread('/home/claude/wos-state-hub/public/images/map/ground/shade-icefield-near.webp', -1)
    if sh is not None:
        s = cv2.resize(sh, None, fx=w_tile/24, fy=w_tile/24, interpolation=cv2.INTER_LINEAR)
        reps = (int(np.ceil(F.shape[0]/s.shape[0])), int(np.ceil(F.shape[1]/s.shape[1])), 1)
        s = np.tile(s, reps)[:F.shape[0], :F.shape[1]].astype(np.float32); a = s[..., 3:]/255
        F = F*(1 - a) + s[..., :3]*a
    a = rgba[..., 3:]/255; F[pad:pad + bh, pad:pad + bw] = F[pad:pad + bh, pad:pad + bw]*(1 - a) + rgba[..., :3]*a
    cv2.imwrite(f'/tmp/mt/{name}-on-our-icefield.png', F.astype(np.uint8))
    game = canvas[max(y0 - pad, 0):y0 + bh + pad, max(x0 - pad, 0):x0 + bw + pad].astype(np.uint8)
    cv2.imwrite(f'/tmp/mt/{name}-in-the-game.png', game)
    print(name, rgba.shape)
make('6x6', '/tmp/m8/canvas.png', np.load('/tmp/inside-6x6.npy'), (0, 1010), 177)
make('8x8', '/tmp/m9/mosaic.png', np.load('/tmp/inside-8x8.npy'), (150, 700), 220)
