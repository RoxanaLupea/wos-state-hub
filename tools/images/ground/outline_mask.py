# Turns a quilted layer (quilt_layer.py, a cell a pixel) into smooth outlines in tile units, the same way the tracer
# makes its outlines (twice the resolution, a half-cell smoothing of the steps), for render_shapes.py and the map.
#   python3 outline_mask.py LAYER.png CELLS OUT.json
import sys, json, cv2, numpy as np
m = cv2.imread(sys.argv[1], 0) > 127; cells = float(sys.argv[2])
big = cv2.GaussianBlur(cv2.resize(m.astype(np.uint8) * 255, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR), (5, 5), 0)
cs, _ = cv2.findContours((big > 127).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
paths = []
for c in cs:
    if len(c) < 8: continue
    c = c[::2, 0, :] / 2.0 / cells
    paths.append('M' + 'L'.join(f'{x:.3f} {y:.3f}' for x, y in c) + 'Z')
json.dump({'period': m.shape[0] / cells, 'layers': {'shade': paths}}, open(sys.argv[3], 'w'))
print(len(paths), 'outlines')
