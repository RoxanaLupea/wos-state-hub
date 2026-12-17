# The lake pieces for the site: images (public/images/map/lake/v2/<name>.webp) and their facts
# (src/data/lake-pieces.json): corners, how often the game showed them, and where the ice meets each edge.
import json, os, sys, numpy as np, cv2
REPO = sys.argv[1]
exec(open('algorithm_test.py').read().split("for lake in sys.argv[1:]:")[0])      # pieces, by_code, EDGES
os.makedirs(f'{REPO}/public/images/map/lake/v2', exist_ok=True)
out = []
used = sorted({n for names in by_code.values() for n in names if pieces[n]['code'] != '0000'})
for name in used:
    p = pieces[name]
    cv2.imwrite(f'{REPO}/public/images/map/lake/v2/{name}.webp', p['img'], [cv2.IMWRITE_WEBP_QUALITY, 92])
    edges = {f'{a}{b}': ''.join('1' if v > 0.5 else '0' for v in p['prof'][(a, b)])
             for (a, b), _, (c, d) in EDGES for (a, b) in ((a, b), (c, d))}
    out.append({'name': name, 'corners': p['code'], 'copies': p['copies'], 'edges': edges})
out.sort(key=lambda t: (t['corners'], -t['copies']))
json.dump(out, open(f'{REPO}/src/data/lake-pieces.json', 'w'), indent=0)
print(len(out), 'pieces;', sum(os.path.getsize(f'{REPO}/public/images/map/lake/v2/{t["name"]}.webp') for t in out) // 1024, 'KB')
