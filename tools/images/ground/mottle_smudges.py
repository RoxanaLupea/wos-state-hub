# Fertile Land's smudges are not one flat colour (her, 22 Dec 18:02-18:14; her Fertile shots X:691 Y:685): inside each
# the colour comes and goes like a stain, with stronger darker cores, and the edges fade out unevenly, wispy, never a
# clean outline. This takes a smudge picture (one colour, its alpha the shape) and makes it so; the noise repeats with
# the picture, so a repeating floor stays seamless.
#   python3 mottle_smudges.py IN.webp OUT.webp FEATURE_PX SEED
import sys, numpy as np
from PIL import Image

def periodic_noise(size, feature, rng):
    # Fractal noise built in frequency space, so it wraps round at the picture's edges.
    f = np.fft.fftfreq(size)[:, None] ** 2 + np.fft.fftfreq(size)[None, :] ** 2
    f = np.sqrt(f); f[0, 0] = 1
    spectrum = (rng.normal(size=(size, size)) + 1j * rng.normal(size=(size, size))) * f ** -1.6 * np.exp(-(f * feature / 2.5) ** 2)
    spectrum[0, 0] = 0
    n = np.real(np.fft.ifft2(spectrum)); n = (n - n.mean()) / (n.std() + 1e-9)
    return np.clip(0.5 + n * 0.22, 0, 1)

src, out, feature, seed = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
img = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
a = img[..., 3] / 255; peak = a.max() or 1; a = a / peak
rng = np.random.default_rng(seed); size = a.shape[0]
coarse, fine = periodic_noise(size, feature, rng), periodic_noise(size, feature / 3, rng)
ragged = np.clip((a - 0.45 * (1 - coarse)) / 0.55, 0, 1)            # edges eaten in unevenly, wispy
stain = ragged * (0.4 + 0.6 * np.clip(0.55 * coarse + 0.45 * fine, 0, 1) ** 1.2)
core = np.clip((stain - 0.35) / 0.5, 0, 1)                           # the stronger spots also go darker
light, dark = np.array([184, 156, 162]), np.array([192, 126, 116])   # her shots: cores go warm brown-red
rgb = light[None, None] * (1 - core[..., None]) + dark[None, None] * core[..., None]
res = np.dstack([rgb, np.clip(stain * peak * 255 * 1.6, 0, 255)]).astype(np.uint8)
Image.fromarray(res).save(out, lossless=True)
