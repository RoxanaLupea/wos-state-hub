# Which tiles are the same game piece: compare where the ice is in every two shore tiles.
import os, json, numpy as np, cv2
sets = {'lake1': 'lake1_tiles', 'lake2': 'lake2_tiles', 'lake3': 'lake3_tiles', 'lake3b': 'lake3b_tiles',
        'lake4': 'lake4_tiles', 'lake5': 'lake5_tiles', 'lake6': 'lake6_tiles'}
yy, xx = np.mgrid[0:390, 0:550]
dia = (np.abs(xx + 0.5 - 275) / 275 + np.abs(yy + 0.5 - 195) / 195) <= 0.97
tiles = []
for lake, folder in sets.items():
    for f in sorted(os.listdir(folder)):
        t = cv2.imread(f'{folder}/{f}', cv2.IMREAD_UNCHANGED)
        b, r = t[..., 0].astype(int), t[..., 2].astype(int)
        ice = ((b - r) > 40) & dia
        ice = cv2.morphologyEx(ice.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0
        share = ice.sum() / dia.sum()
        if 0.03 < share < 0.97:                     # has shore on it
            small = cv2.resize(ice.astype(np.float32), (110, 78), interpolation=cv2.INTER_AREA)
            tiles.append((lake, f[2:-4], share, small))
print(len(tiles), 'shore tiles')
n = len(tiles); same = []
for i in range(n):
    for j in range(i + 1, n):
        a, b = tiles[i][3], tiles[j][3]
        inter = np.minimum(a, b).sum(); union = np.maximum(a, b).sum()
        if inter / union > 0.85:
            same.append((round(inter / union, 3), i, j))
# groups
parent = list(range(n))
def root(x):
    while parent[x] != x: x = parent[x]
    return x
for s, i, j in same: parent[root(i)] = root(j)
groups = {}
for i in range(n): groups.setdefault(root(i), []).append(i)
multi = sorted([g for g in groups.values() if len(g) > 1], key=len, reverse=True)
print('pieces seen more than once:', len(multi), '| seen once:', sum(1 for g in groups.values() if len(g) == 1))
for g in multi:
    print(len(g), [f'{tiles[i][0]}:{tiles[i][1]}' for i in g])
json.dump([[f'{tiles[i][0]}/t_{tiles[i][1]}' for i in g] for g in groups.values()], open('repeat_groups.json', 'w'))
