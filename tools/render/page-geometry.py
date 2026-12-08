"""Records where every element sits on every page, so a change can be checked for side effects.

    RENDER_USER_ID=... python3 tools/render/page-geometry.py BUILD_FOLDER OUT.json [SCREENS]
    python3 tools/render/page-geometry.py --compare BEFORE.json AFTER.json

The first form opens every section and every page tab (the calendar's three views too) on the computer screens
(laptop-125, laptop-100, monitor; or the names given, comma separated; phone is there too) and saves each visible element's box.
The second prints, page by page, how many elements changed size and how many moved, inside the page and in the frame
(top bar and tabs row) apart. Nothing is printed for a page where nothing changed.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

VERBOSE = int(os.environ.get('VERBOSE', '0'))  # how many changed elements to name per page
SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1),
           'phone': (384, 832, 2.8125)}

# Every visible element under the app, with a path that stays the same between builds (tag, classes, place among
# siblings). The frame (top bar, tabs row) and the page's content are kept apart.
COLLECT = """() => {
  const out = { frame: {}, page: {} };
  const keyOf = (el) => {
    const parts = [];
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const index = node.parentElement ? Array.from(node.parentElement.children).indexOf(node) : 0;
      parts.unshift(node.tagName.toLowerCase() + '.' + Array.from(node.classList).sort().join('.') + ':' + index);
    }
    return parts.join('>');
  };
  const all = Array.from(document.querySelectorAll('.app *'));
  for (const el of all) {
    const box = el.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    const inFrame = el.closest('.top-bar, .section-nav');
    (inFrame ? out.frame : out.page)[keyOf(el)] = [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)];
  }
  return out;
}"""


def record(build, out_path, screens):
    from playwright.sync_api import sync_playwright
    import shoot
    from page import open_site
    port = 8871
    shoot.serve(build, port)
    result = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name in screens:
            width, height, scale = SCREENS[name]
            pg = open_site(browser, port, width, height, scale)
            pg.wait_for_timeout(1500)
            sections = pg.eval_on_selector_all('.main-nav .nav-tab[data-page]', 'els => els.map(e => e.dataset.page)')
            for section in sections:
                pg.click(f'.main-nav .nav-tab[data-page="{section}"]')
                pg.wait_for_timeout(700)
                subs = pg.eval_on_selector_all('.section-tab[data-sub-page]', 'els => els.filter(e => e.offsetWidth > 0).map(e => e.dataset.subPage)') or ['']
                for sub in subs:
                    if sub:
                        pg.click(f'.section-tab[data-sub-page="{sub}"]')
                        pg.wait_for_timeout(700)
                    views = ['']
                    if section == 'calendar':
                        views = pg.eval_on_selector_all('.toolbar .view-icon', 'els => els.map((e, i) => String(i))') or ['']
                    for view in views:
                        if view:
                            pg.locator('.toolbar .view-icon').nth(int(view)).click()
                            pg.wait_for_timeout(700)
                        key = f'{name} | {section}/{sub}' + (f' view {view}' if view else '')
                        result[key] = pg.evaluate(COLLECT)
            pg.close()
        browser.close()
    with open(out_path, 'w') as file:
        json.dump(result, file)
    print(f'{len(result)} pages recorded into {out_path}')


def compare(before_path, after_path):
    before, after = json.load(open(before_path)), json.load(open(after_path))
    quiet = 0
    for key in sorted(set(before) | set(after)):
        if key not in before or key not in after:
            print(f'{key}: only {"after" if key in after else "before"}')
            continue
        lines = []
        for part in ('frame', 'page'):
            old, new = before[key][part], after[key][part]
            common = set(old) & set(new)
            resized = [k for k in common if old[k][2:] != new[k][2:]]
            # A whole part shifting together (the page starting further in) is one move: count only the elements
            # that moved differently from most of them.
            shifts = {}
            for k in common:
                shift = (new[k][0] - old[k][0], new[k][1] - old[k][1])
                shifts[shift] = shifts.get(shift, 0) + 1
            usual = max(shifts, key=shifts.get) if shifts else (0, 0)
            moved = [k for k in common if (new[k][0] - old[k][0], new[k][1] - old[k][1]) != usual]
            gone, added = len(set(old) - set(new)), len(set(new) - set(old))
            if resized or moved or gone or added or usual != (0, 0):
                line = f'{part}: shifted {usual[0]},{usual[1]}; {len(resized)} resized, {len(moved)} moved otherwise'
                line += f', {gone} gone, {added} new of {len(old)}' if gone or added else f' of {len(old)}'
                if VERBOSE:
                    short = lambda k: k.split('>')[-1]
                    line += ''.join(f'\n    size {short(k)} {old[k][2:]} -> {new[k][2:]}' for k in sorted(resized)[:VERBOSE])
                    line += ''.join(f'\n    place {short(k)} {old[k][:2]} -> {new[k][:2]}' for k in sorted(moved)[:VERBOSE])
                lines.append(line)
        if lines:
            print(f'{key}: ' + '; '.join(lines))
        else:
            quiet += 1
    print(f'{quiet} pages unchanged')


if __name__ == '__main__':
    if sys.argv[1] == '--compare':
        compare(sys.argv[2], sys.argv[3])
    else:
        record(sys.argv[1], sys.argv[2], sys.argv[3].split(',') if len(sys.argv) > 3 else list(SCREENS))
