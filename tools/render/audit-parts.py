# Checks every part and tab of the events given, on the phone, and prints a short text report:
#   RENDER_USER_ID=... python3 tools/render/audit-parts.py /tmp/rb 'sp-christmas-yearly|2026-12-22' 'sp-harvest-2026|2026-11-24'
# For each tab: what scrolls sideways (and by how much), the largest text sizes, pictures on a white background,
# and the tab's words in short. Add --shots FOLDER to also save a phone screenshot of each tab.
import json
import os
import sys

from playwright.sync_api import sync_playwright

import page
import shoot

args = sys.argv[1:]
shots = args[args.index('--shots') + 1] if '--shots' in args else ''
keys = [a for a in args[1:] if a != '--shots' and a != shots]
build = args[0]
PREFS = {'categories': ['state', 'alliance', 'personal', 'deals'], 'hiddenEvents': [], 'followedScheduleIds': [],
         'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
CHECK = """() => {
  const panel = document.querySelector('.event-page-body') || document.querySelector('.event-page');
  if (!panel) return null;
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const name = el => (el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName.toLowerCase());
  // Boxes that scroll sideways, or stick out of the panel.
  const panelRight = panel.getBoundingClientRect().right;
  const sideways = [];
  for (const el of Array.from(panel.querySelectorAll('*'))) {
    if (!visible(el)) continue;
    const style = getComputedStyle(el);
    if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 2)
      sideways.push(name(el) + ' ' + el.scrollWidth + '/' + el.clientWidth + 'px, ' + el.children.length + ' items');
    else if (el.getBoundingClientRect().right > panelRight + 2 && el.children.length === 0)
      sideways.push(name(el) + ' sticks out ' + Math.round(el.getBoundingClientRect().right - panelRight) + 'px');
  }
  // The largest text sizes, with an example of each.
  const sizes = {};
  for (const el of Array.from(panel.querySelectorAll('*'))) {
    if (!visible(el)) continue;
    const own = Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    if (!own) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    const k = size + 'px ' + name(el);
    if (!sizes[k]) sizes[k] = own.slice(0, 24);
  }
  const big = Object.entries(sizes).sort((a, b) => parseFloat(b[0]) - parseFloat(a[0])).slice(0, 4).map(e => e[0] + ' "' + e[1] + '"');
  // Pictures on a white background: the corner pixel is opaque white.
  const white = [];
  for (const img of Array.from(panel.querySelectorAll('img'))) {
    if (!visible(img) || !img.naturalWidth) continue;
    try {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const p = g.getImageData(1, 1, 1, 1).data;
      if (p[3] > 250 && p[0] > 238 && p[1] > 238 && p[2] > 238) white.push((img.getAttribute('src') || '').split('/').pop());
    } catch (e) {}
  }
  const words = panel.innerText.replace(/\\s+/g, ' ').trim();
  return { sideways: Array.from(new Set(sideways)).slice(0, 6), big, white: Array.from(new Set(white)), words: words.slice(0, 160), length: words.length };
}"""

shoot.serve(build, 8802)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8802, 384, 832, 2.8125)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})")
    pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    for key in keys:
        pg.evaluate(OPEN, key); pg.clock.run_for(1500)
        print(f'== {key}')
        parts = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .part-tab')).map(t => t.getAttribute('data-info-tab'))")
        for part in parts or ['']:
            if part:
                page.click(pg, f'.event-page .part-tab[data-info-tab="{part}"]'); pg.clock.run_for(800)
            tabs = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .info-tabs:not(.rank-tabs):not(.part-tabs) .info-tab')).map(t => t.getAttribute('data-info-tab'))")
            for tab in tabs or ['']:
                if tab:
                    page.click(pg, f'.event-page .info-tab[data-info-tab="{tab}"]'); pg.clock.run_for(600)
                seen = pg.evaluate(CHECK) or {}
                print(f"-- {part or '(event)'} / {tab or '(only)'}  [{seen.get('length', 0)} chars]")
                for line in seen.get('sideways', []): print('   SIDEWAYS ' + line)
                if seen.get('white'): print('   WHITE ' + ', '.join(seen['white']))
                print('   SIZES ' + ' | '.join(seen.get('big', [])))
                print('   TEXT ' + seen.get('words', ''))
                if shots:
                    os.makedirs(shots, exist_ok=True)
                    pg.screenshot(path=os.path.join(shots, f"{key.split('|')[0]}--{part or 'event'}--{tab or 'only'}.png"), full_page=True)
    browser.close()
