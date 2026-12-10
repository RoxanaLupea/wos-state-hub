"""Record the profile's Arena team as drawn: every part's place and its main styles, on the phone and the laptop.

Usage: python3 tools/render/profile-trial/arena-dump.py BUILD OUT.json [trial]
BUILD is a rebuilt site (rebuild.sh). With "trial", the trial layer (/tmp/scripts/profile-trial.css and .js) is put
over the page first, so the trial and the built page can be compared part by part (arena-compare in the same run).
"""
import json, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
trial = len(sys.argv) > 3 and sys.argv[3] == 'trial'
PROPS = ['display', 'font-size', 'font-weight', 'color', 'background-image', 'background-color', 'box-shadow', 'border-radius',
         'text-transform', 'letter-spacing', '-webkit-text-stroke-width', '-webkit-text-stroke-color', 'text-shadow', 'padding',
         'gap', 'fill', 'object-fit', 'line-height']
DUMP = """(props) => {
  const arena = document.querySelector('.pp .arena'); if (!arena) return null;
  const base = arena.getBoundingClientRect();
  const out = [];
  const walk = (el, path) => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    const styles = {}; for (const p of props) styles[p] = cs.getPropertyValue(p);
    out.push({ path, cls: el.getAttribute('class') || '', text: el.children.length ? '' : (el.textContent || '').trim().slice(0, 30),
      rect: [Math.round(r.left - base.left), Math.round(r.top - base.top), Math.round(r.width), Math.round(r.height)], styles });
    Array.from(el.children).forEach((c, i) => { if (c.tagName !== 'path' && c.tagName !== 'circle') walk(c, path + '/' + c.tagName.toLowerCase() + i); });
  };
  walk(arena, 'arena');
  const a = arena.getBoundingClientRect();
  return { arena: [Math.round(a.left), Math.round(a.top), Math.round(a.width), Math.round(a.height)], window: innerWidth, parts: out };
}"""

shoot.serve(build, shoot.PORT)
session = json.dumps({'user': {'id': '00000000-0000-0000-0000-00000000aaaa', 'user_metadata': {'full_name': 'TestPlayer'}}})
result = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, (w, h, s) in {'phone': (384, 832, 1), 'laptop': (1864, 950, 1)}.items():
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=s)
        pg.add_init_script(f"window.localStorage.setItem('standInSession', {json.dumps(session)})")
        pg.route('**/raw.githubusercontent.com/**', shoot.answer_image)
        pg.route('**/accounts.google.com/**', lambda r: r.abort()); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{shoot.PORT}/'); pg.wait_for_selector('.calendar-panel', timeout=15000); pg.wait_for_timeout(600)
        pg.locator('[data-account-menu]').first.click(); pg.wait_for_timeout(300)
        pg.locator('.account-menu [data-page="player"]').first.click(); pg.wait_for_timeout(1200)
        if trial:
            pg.add_style_tag(content=open('/tmp/scripts/profile-trial.css').read())
            pg.evaluate(open('/tmp/scripts/profile-trial.js').read()); pg.wait_for_timeout(500)
        result[name] = pg.evaluate(DUMP, PROPS)
        pg.close()
    b.close()
json.dump(result, open(out, 'w'), indent=1)
for name, r in result.items():
    print(name, 'arena', r and r['arena'], 'parts', r and len(r['parts']))
