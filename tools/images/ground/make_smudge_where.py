# Where Fertile Land's smudges show (her, 22 Dec 17:40: not over the Tundra's patches): Fertile's own weight, without the
# castle's grey area and the forts' ruins. Run after make_zone_weights.py and make_ruins_weight.py.
#   python3 make_smudge_where.py GROUND_DIR
import sys, cv2, numpy as np
d = sys.argv[1]; w = lambda n: cv2.imread(f'{d}/zone-{n}.webp', 0).astype(np.float32) / 255
cv2.imwrite(f'{d}/smudge-where.webp', np.round(w('fertile') * (1 - w('grey')) * (1 - w('ruins')) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
