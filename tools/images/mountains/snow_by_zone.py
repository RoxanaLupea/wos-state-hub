# Mountains' snow in each zone's colour (her 22 Dec 16:04: snow colour changes by zone; 16:05: "whatever you think it's
# best"): every approved mountain picture gets an Icefield, a Tundra and a Fertile Land version. Its snow (light, grey
# pixels) is scaled by the ratio of the zone's ground snow to the snow of the zone it was lit for; rock stays.
# 5x3 and 8x8 were cut from her Tundra shots (their snow is 181,187,213), so they are lit for Tundra (23 Dec).
import cv2, numpy as np, sys
from PIL import Image
D = sys.argv[1]                                     # public/images/map/mountains
GROUND = {'icefield': (216, 220, 240), 'tundra': (181, 189, 214), 'fertile': (161, 170, 199)}   # RGB, map-ground.ts
LIT_FOR = {'4x4': 'fertile', '5x5': 'fertile', '5x3': 'tundra', '4x6': 'icefield', '6x6': 'icefield', '8x8': 'tundra'}
for size, src_zone in LIT_FOR.items():
    im = np.array(Image.open(f'{D}/mountain-{size}.webp').convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3]
    L = rgb.mean(2); sat = rgb.max(2) - rgb.min(2)
    ref = np.percentile(L[a > 200], 70)
    # snow is as grey as its zone's ground snow, plus a margin (Tundra snow is bluer than Icefield snow)
    grey_limit = 45 if src_zone == 'icefield' else max(GROUND[src_zone]) - min(GROUND[src_zone]) + 25
    snow = np.clip((L - (ref - 45)) / 30, 0, 1) * np.clip((grey_limit - sat) / 20, 0, 1)
    snow = cv2.GaussianBlur(snow, (0, 0), 1.0)[..., None]
    for zone, col in GROUND.items():
        k = np.array(col, np.float32) / np.array(GROUND[src_zone], np.float32)
        out = np.clip(rgb * (1 + snow * (k - 1)), 0, 255)
        Image.fromarray(np.dstack([out, a]).astype(np.uint8)).save(f'{D}/mountain-{size}-{zone}.webp', lossless=True)
    print(size, 'snow share', round(float((snow[..., 0] * (a > 200)).sum() / (a > 200).sum()), 2))
