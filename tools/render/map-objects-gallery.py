# Pictures of every Hive map object in every state (16 Dec), from the real classes in src/ui/map-objects.ts.
# Usage, from the repo root: python3 tools/render/map-objects-gallery.py OUT_FOLDER
# Writes one PNG per sheet (objects by kind, territory zoomed in and out) and, in OUT/selected-frames, the selected
# mark's movement as frames (the animation stepped by hand, 20 a second) for a short video.
import sys, subprocess, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
import shoot

repo = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
build = Path('/tmp/map-gallery'); shutil.rmtree(build, ignore_errors=True); build.mkdir()
defines = ['--define:import.meta.env.BASE_URL="./"', '--define:import.meta.env.VITE_SUPABASE_URL=""',
           '--define:import.meta.env.VITE_SUPABASE_ANON_KEY=""', '--define:import.meta.env.VITE_SITE_VERSION=""',
           '--define:import.meta.env.DEV=false']
subprocess.run(['/opt/npm-tools/node_modules/.bin/esbuild', 'tools/render/map-objects-gallery.ts', '--bundle', '--format=esm',
                f'--outfile={build}/gallery.js', '--loader:.png=file', '--log-level=warning', *defines], cwd=repo, check=True)
subprocess.run(['python3', 'tools/images/make-webp.py', 'public/images', '/tmp/webp-cache'], cwd=repo, check=True, capture_output=True)
shutil.copytree('/tmp/webp-cache', build / 'images')
# Pictures already in WebP are served as they are, as the site's build copies public/.
for one in (repo / 'public' / 'images').rglob('*.webp'):
    target = build / 'images' / one.relative_to(repo / 'public' / 'images'); target.parent.mkdir(parents=True, exist_ok=True); shutil.copy(one, target)
shutil.copytree(repo / 'public' / 'fonts', build / 'fonts', dirs_exist_ok=True) if (repo / 'public' / 'fonts').exists() else None
# Her game frames, for the comparisons.
game = Path('/home/claude/wos-screenshots/map/2026-12-16-game-highlights')
(build / 'game').mkdir()
for one in list(game.glob('full-*.jpg')) + [game / 'selected-city-animation' / 'tenth-09.jpg']:
    shutil.copy(one, build / 'game' / one.name)
(build / 'index.html').write_text('<!DOCTYPE html><html><head><meta charset="utf-8">'
                                  '</head><body><script type="module" src="gallery.js"></script></body></html>')
shoot.serve(str(build), 8811)

def name_of(title):
    return title.lower().replace(' ', '-').replace(',', '').replace('(', '').replace(')', '')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 3400, 'height': 1200}, device_scale_factor=2.8125)
    failed = []
    page.on('requestfailed', lambda request: failed.append(request.url))
    page.on('response', lambda response: failed.append(response.url) if response.status >= 400 else None)
    page.goto('http://127.0.0.1:8811/index.html')
    page.wait_for_selector('section')
    page.wait_for_load_state('networkidle')
    # Stills: every picture stopped at its moment (the comparisons at the game frame's; the rest just after the ring
    # has left the line).
    page.evaluate("() => document.querySelectorAll('svg[data-time]').forEach(svg => { svg.pauseAnimations(); svg.setCurrentTime(+svg.dataset.time); })")
    for section in page.query_selector_all('section'):
        title = section.get_attribute('data-sheet')
        # The comparisons in phone pixels, as her frames; the sheets in CSS pixels, as big as her phone shows them.
        if title.endswith('moving'): continue
        section.screenshot(path=str(out / f'{name_of(title)}.png'), scale='device' if title.startswith('Game and ours') else 'css')
    # The movement beside the game's: her 14 frames of the selected city (10 a second, twice over) and ours cut the same
    # way, each of ours at the moment of the game's frame beside it (her frame 7 is the ring leaving the line), a second
    # after selecting so the line has come in.
    moving = page.query_selector('section[data-sheet$="moving"] svg')
    (out / 'moving').mkdir(exist_ok=True)
    from PIL import Image
    for i in range(28):
        page.evaluate(f"() => {{ const svg = document.querySelector('section[data-sheet$=\"moving\"] svg'); svg.pauseAnimations(); svg.setCurrentTime({1 + ((i % 14 + 1 - 7) % 10) / 10}); }}")
        moving.screenshot(path='/tmp/ours.png', scale='device')
        ours = Image.open('/tmp/ours.png').convert('RGB')
        w, h = ours.size
        cut = ours.crop((round(w / 2 - 398), round(h * 0.52 - 469), round(w / 2 - 398) + 760, round(h * 0.52 - 469) + 520))
        both = Image.new('RGB', (1540, 520), (27, 32, 48))
        both.paste(Image.open(game / 'selected-city-animation' / f'tenth-{i % 14 + 1:02d}.jpg').convert('RGB'), (0, 0))
        both.paste(cut, (780, 0))
        both.save(out / 'moving' / f'{i:02d}.png')
    # The movement: every object selected, 20 frames a second over two seconds, at the game's size.
    frames = out / 'selected-frames'; frames.mkdir(exist_ok=True)
    page.evaluate("""() => {
      const head = Array.from(document.querySelectorAll('section')).map(one => Array.from(one.querySelectorAll('tr:first-child th')).findIndex(th => th.textContent === 'Selected'));
      const cells = Array.from(document.querySelectorAll('section')).flatMap((one, i) => head[i] < 0 ? [] :
        Array.from(one.querySelectorAll('tr')).slice(1).map(row => row.children[head[i]].innerHTML));
      document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px;width:1300px;align-items:center">' +
        cells.map(svg => '<div style="zoom:0.4">' + svg + '</div>').join('') + '</div>';
    }""")
    page.set_viewport_size({'width': 1312, 'height': 1200})
    for frame in range(40):
        page.evaluate(f"() => document.querySelectorAll('svg').forEach(svg => {{ svg.pauseAnimations(); svg.setCurrentTime({frame * 0.05}); }})")
        page.screenshot(path=str(frames / f'{frame:02d}.png'), full_page=True, scale='css')
    browser.close()
print('missing:', sorted(set(failed)) or 'none')
