# The Hive map's ground as finished pictures (her, 23 Dec 15:17: the SVG only makes the pictures; the site shows
# pictures). Each of the far and middle steps (layers 1-6, map-ground.ts) is drawn once by Chrome from the site's own
# SVG and saved as squares of the map, 512 px each, at a sharpness that suits the closest zoom the step is seen at.
# Each step's squares hold its layer and its Fertile smudge stage; the zones a zoom hides (ruins, grey, castle) are
# their own see-through squares over it, so the site's classes still hide them at the same zooms.
#   python3 bake_ground_tiles.py BUILD OUT        BUILD: a built site (tools/render/rebuild.sh), OUT: images/map/ground/tiles
# Writes OUT/s<step>/<col>_<row>.webp, OUT/s<step>-<zone>/<col>_<row>.webp and OUT/index.json (each set's square size
# in map units, where the squares start, and which squares exist). Copy OUT/index.json to src/ui/map-ground-tiles.json
# and leave it out of OUT. The site is opened at ?ground=drawn, where it draws the SVG instead of showing the pictures.
import json, math, os, sys, time, io
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright
from PIL import Image

BUILD, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None       # e.g. "6,5" to make some sets only
TILE_WIDTH = math.sqrt(2); SIDE = 1200; PX = 512
# Each step: the layer, the closest zoom it shows at (a tile this many of her phone's pixels across) and its smudge
# stage with the strength hive-map.css gives it there. Sharpness: her monitor's pixels at that zoom (a phone pixel is
# 1/2.8125 of a screen pixel), times 1.5 for laptops' sharper screens.
STEPS = [(1, 58, 1, 0.75), (2, 30, 2, 0.75), (3, 8.6, 2, 0.75), (4, 7.1, 3, 0.75), (5, 5.4, 4, 0.6), (6, 3.6, 4, 0.6)]
ZONES = {1: ['ruins', 'grey', 'castle'], 2: ['ruins', 'grey', 'castle'], 3: ['ruins', 'grey', 'castle'], 4: ['ruins'], 5: ['ruins'], 6: ['ruins']}
# The state's diamond in map units: a tile x, y at ((x - y) * TILE_WIDTH / 2, -(x + y) / 2).
LEFT, TOP, WIDTH, HEIGHT = -SIDE * TILE_WIDTH / 2, -SIDE, SIDE * TILE_WIDTH, SIDE

def inside_diamond(x0, y0, size):
    # whether a square touches the diamond (|u| + |v| <= 1 round its middle, with the square's half size as room)
    cx, cy = x0 + size / 2, y0 + size / 2
    u = cx / (WIDTH / 2); v = (cy + SIDE / 2) / (HEIGHT / 2)
    return abs(u) + abs(v) <= 1 + size / (WIDTH / 2) + size / (HEIGHT / 2)

port = 8817; shoot.serve(BUILD, port)
os.makedirs(OUT, exist_ok=True)
index_path = f'{OUT}/index.json'
index = json.load(open(index_path)) if os.path.exists(index_path) else {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = br.new_page(viewport={'width': 1600, 'height': 1000})
    sess = json.dumps({'user': {'id': '1096141f-8fab-4476-9b28-f707e86731da', 'user_metadata': {'full_name': 'Roxanne'}}})
    pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(sess)});")
    pg.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=''))
    pg.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
    pg.goto(f'http://127.0.0.1:{port}/?ground=drawn'); pg.wait_for_timeout(3000)
    pg.evaluate("document.querySelector('.nav-tab[data-page=alliance]').click()"); pg.wait_for_timeout(800)
    pg.evaluate("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Hive').click()")
    pg.wait_for_selector('svg.hm-map', timeout=30000); pg.wait_for_timeout(2000)
    # the ground's pieces from the site's own SVG: its definitions, the six layers and the four smudge stages
    parts = pg.evaluate("""() => {
      const svg = document.querySelector('svg.hm-map');
      const defs = [...svg.querySelectorAll('defs')].map(d => d.innerHTML).join('');
      const one = sel => svg.querySelector(sel)?.outerHTML ?? '';
      const layers = {}; for (let i = 1; i <= 6; i++) layers[i] = one('.hm-gl.gl-' + i);
      const smudges = {}; for (let i = 1; i <= 4; i++) smudges[i] = one('.hm-smudge-' + i);
      return { defs, layers, smudges, base: location.origin };
    }""")
    pg.close()
    # a page of its own for drawing: the ground alone, see-through where nothing is drawn
    page_file = f'{BUILD}/__bake-ground.html'
    with open(page_file, 'w') as f:
        f.write('<!DOCTYPE html><html><head><style>html,body{margin:0;background:transparent}svg{display:block}'
                '.hm-gl,.hm-smudge{display:inline!important}</style></head><body>'
                f'<svg id="g" xmlns="http://www.w3.org/2000/svg" width="{PX}" height="{PX}" preserveAspectRatio="none">'
                f'<defs>{parts["defs"]}</defs><g id="put"></g></svg></body></html>')
    pg = br.new_page(viewport={'width': PX, 'height': PX})
    pg.goto(f'http://127.0.0.1:{port}/__bake-ground.html')
    for step, phone_px, smudge, strength in STEPS:
        if ONLY and str(step) not in ONLY: continue
        per_tile = phone_px / 2.8125 * 1.5                       # pixels a tile width
        size = PX / per_tile * TILE_WIDTH                        # a square's side in map units
        cols, rows = math.ceil(WIDTH / size), math.ceil(HEIGHT / size)
        sets = [(f's{step}', None)] + [(f's{step}-{zone}', zone) for zone in ZONES[step]]
        for name, zone in sets:
            # base: the layer without the zones' own fields, and its smudges; a zone: only that zone's fields of the layer
            hide = ('.hm-gz-ruins,.hm-gz-grey,.hm-gz-castle{display:none}' if zone is None else
                    f'image[href*="-base."]{{display:none}}' + ''.join(f'.hm-gz-{z}{{display:none}}' for z in ZONES[1] if z != zone))
            body = parts["layers"][str(step)] + (f'<g style="opacity:{strength}">{parts["smudges"][str(smudge)]}</g>' if zone is None else '')
            pg.evaluate("([body, hide]) => { document.getElementById('put').innerHTML = body;"
                        " let s = document.getElementById('hide'); if (!s) { s = document.createElement('style'); s.id = 'hide'; document.head.append(s); }"
                        " s.textContent = hide; }", [body, hide])
            pg.evaluate("() => Promise.all([...document.images, ...document.querySelectorAll('image')].map(i => i.decode ? i.decode().catch(() => 0) : 0))")
            os.makedirs(f'{OUT}/{name}', exist_ok=True)
            have, started = [], time.time()
            for c in range(cols):
                for r in range(rows):
                    x0, y0 = LEFT + c * size, TOP + r * size
                    if not inside_diamond(x0, y0, size): continue
                    pg.evaluate(f"document.getElementById('g').setAttribute('viewBox', '{x0:.4f} {y0:.4f} {size:.4f} {size:.4f}')")
                    png = pg.screenshot(omit_background=True, animations='disabled')
                    im = Image.open(io.BytesIO(png)).convert('RGBA')
                    if zone is not None and im.getchannel('A').getextrema()[1] == 0: continue   # nothing of the zone here
                    im.save(f'{OUT}/{name}/{c}_{r}.webp', 'WEBP', quality=88, method=4)
                    have.append(f'{c}_{r}')
            index[name] = {'size': round(size, 4), 'left': LEFT, 'top': TOP, 'squares': have}
            print(name, 'squares', len(have), 'in', round(time.time() - started), 's', flush=True)
            json.dump(index, open(index_path, 'w'), separators=(',', ':'))
    os.remove(page_file)
