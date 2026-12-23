# The ruins' zone (her, 22 Dec 16:20-16:21): the ground round every fortress, stronghold and facility is its own area,
# the Tundra's shapes in the ruins' two greys, with a plain soft fade at its edge, no ragged edge. Fortresses and
# strongholds: 27 tiles round their 6x6 (hive-map.ts FORT_PATCH_REACH); facilities: 6 round their 3x3 (FACILITY_REACH).
#   python3 make_ruins_weight.py GROUND_DIR PLACES.json   (PLACES: [[x, y, size, reach], ...], from the database)
import sys, json, cv2, numpy as np
d, places = sys.argv[1], json.load(open(sys.argv[2]))
t = (np.arange(1200) + 0.5).astype(np.float32); X, Y = np.meshgrid(t, t)
FADE = 4   # tiles, centred on the edge
def smooth(a, b, v): s = np.clip((v - a) / (b - a), 0, 1); return s * s * (3 - 2 * s)
w = np.zeros((1200, 1200), np.float32)
for x, y, size, reach in places:
    mx, my, half = x + size / 2, y + size / 2, size / 2 + reach
    outside = np.maximum(np.abs(X - mx), np.abs(Y - my)) - half
    w = np.maximum(w, 1 - smooth(-FADE / 2, FADE / 2, outside))
cv2.imwrite(f'{d}/zone-ruins.webp', np.round(w * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
print(len(places), 'ruins')
