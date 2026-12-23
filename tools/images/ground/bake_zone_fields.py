# Speed (her, 23 Dec 12:46: "I need the map to be very fast"). The ground was drawn as every zone under its own mask,
# each holding its light, toned and dark under the shapes' masks: six zones times three masked fills, for every layer
# shown, redrawn at each move. The same picture comes from three fields of colour laid once each: the zones' light
# colours already blended by their weights, the same for their dark and their toned colours, so each layer is its
# light field, its toned field under the toned shapes, its dark field under the dark shapes. The zones a zoom hides
# (the grey area, the castle's and the ruins' ground) stay their own see-through layers with their own classes, so
# hive-map.css still hides and fades them as before. Colours read from map-ground.ts, weights from zone-<name>.webp.
#   python3 bake_zone_fields.py PREVIEW_DIR
import sys, re, numpy as np, cv2
P = sys.argv[1]; G = f'{P}/public/images/map/ground'
src = open(f'{P}/src/ui/map-ground.ts').read()
zones = []
for m in re.finditer(r"new GroundZone\('(\w+)', 'rgb\((\d+),(\d+),(\d+)\)', 'rgb\((\d+),(\d+),(\d+)\)'(?:, 'rgb\((\d+),(\d+),(\d+)\)')?\)", src):
    name = m.group(1); v = [int(x) if x else None for x in m.groups()[1:]]
    light, dark = v[0:3], v[3:6]; toned = v[6:9] if v[6] is not None else dark
    zones.append((name, np.array(light, np.float32), np.array(dark, np.float32), np.array(toned, np.float32)))
OWN = {'grey', 'ruins', 'castle'}                  # zones a zoom hides or fades: their own layers
def weight(name): return cv2.imread(f'{G}/zone-{name}.webp', 0).astype(np.float32) / 255
for kind, k in (('light', 1), ('dark', 2), ('toned', 3)):
    base = np.zeros((1200, 1200, 3), np.float32); cover = np.zeros((1200, 1200), np.float32)
    for z in zones:
        if z[0] in OWN: continue
        w = weight(z[0])[..., None]; base = base * (1 - w) + z[k] * w; cover = cover + (1 - cover) * w[..., 0]
    colour = base / np.maximum(cover, 1e-4)[..., None]          # over nothing, as the zones were: see-through where they leave a gap
    cv2.imwrite(f'{G}/field-{kind}-base.webp', np.round(np.dstack([colour[..., ::-1], cover * 255])).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
    for z in zones:
        if z[0] not in OWN: continue
        w = weight(z[0]); rgba = np.dstack([np.tile(z[k][::-1], (1200, 1200, 1)), w * 255])
        cv2.imwrite(f'{G}/field-{kind}-{z[0]}.webp', np.round(rgba).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 100])
print('fields for', [z[0] for z in zones], '; base covers at least', round(float(cover.min()), 3))
