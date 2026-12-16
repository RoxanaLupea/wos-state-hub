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
(build / 'index.html').write_text('<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="gallery.css">'
                                  '</head><body><script type="module" src="gallery.js"></script></body></html>')
shoot.serve(str(build), 8811)

def name_of(title):
    return title.lower().replace(' ', '-').replace(',', '').replace('(', '').replace(')', '')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 3400, 'height': 1200})
    failed = []
    page.on('requestfailed', lambda request: failed.append(request.url))
    page.on('response', lambda response: failed.append(response.url) if response.status >= 400 else None)
    page.goto('http://127.0.0.1:8811/index.html')
    page.wait_for_selector('section')
    page.wait_for_load_state('networkidle')
    # Stills: the selected mark at the moment its second line has just left the edge.
    page.add_style_tag(content='.mo-ripple,.mo-pulse{animation-play-state:paused!important;animation-delay:-0.12s!important}')
    for section in page.query_selector_all('section'):
        title = section.get_attribute('data-sheet')
        section.screenshot(path=str(out / f'{name_of(title)}.png'))
    # The movement: every object selected, 26 frames over two rounds of 0.65 s.
    frames = out / 'selected-frames'; frames.mkdir(exist_ok=True)
    page.evaluate("""() => {
      const head = Array.from(document.querySelectorAll('section')).map(one => Array.from(one.querySelectorAll('tr:first-child th')).findIndex(th => th.textContent === 'Selected'));
      const cells = Array.from(document.querySelectorAll('section')).flatMap((one, i) => head[i] < 0 ? [] :
        Array.from(one.querySelectorAll('tr')).slice(1).map(row => row.children[head[i]].innerHTML));
      document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1900px;align-items:center">' +
        cells.map(svg => '<div style="zoom:0.5">' + svg + '</div>').join('') + '</div>';
    }""")
    for frame in range(26):
        page.add_style_tag(content=f'.mo-ripple,.mo-pulse{{animation-delay:-{frame * 0.05:.2f}s!important}}')
        page.screenshot(path=str(frames / f'{frame:02d}.png'), full_page=True)
    browser.close()
print('missing:', sorted(set(failed)) or 'none')
