# Mockup only (1 Dec): Timeline and Packs as icon tabs at the start of the parts' row. Nothing in the repo changes.
import json, os, re, sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

icons = open('/home/claude/wos-state-hub/src/ui/icon-paths.ts').read()
path = lambda name: re.search(r"'%s': '([^']*)'" % name, icons).group(1)
SVG = ('<svg class="event-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"'
       ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>')
TIMELINE, GIFT = SVG % path('calendar'), SVG % path('gift')

MOCK = """([timelineSvg, giftSvg, open]) => {
  const body = document.querySelector('.event-page .event-page-body');
  const row = body.querySelector('.part-tabs');
  // What sits above the parts' row now: the festival's timeline, then its packs (closed).
  const above = Array.from(body.children).slice(0, Array.from(body.children).indexOf(row));
  const packs = above.find(el => el.classList.contains('event-folds'));
  const timeline = above.filter(el => el !== packs);
  above.forEach(el => el.remove());
  const tab = (key, label, svg) => { const b = document.createElement('button'); b.type = 'button';
    b.className = 'info-tab part-tab'; b.setAttribute('role', 'tab'); b.dataset.mock = key;
    b.setAttribute('aria-label', label); b.innerHTML = svg; return b; };
  const tl = tab('timeline', 'Timeline', timelineSvg), pk = tab('packs', 'Packs', giftSvg);
  row.prepend(tl, pk);
  if (open === 'part') return;
  // Timeline or Packs open: the parts lose their selection, the open icon shows its name.
  Array.from(row.querySelectorAll('.part-tab')).forEach(b => { b.setAttribute('aria-selected', 'false');
    b.querySelector('span')?.remove(); });
  const picked = open === 'timeline' ? tl : pk;
  picked.setAttribute('aria-selected', 'true');
  picked.insertAdjacentHTML('beforeend', `<span>${picked.getAttribute('aria-label')}</span>`);
  Array.from(row.parentElement.children).slice(Array.from(row.parentElement.children).indexOf(row) + 1)
    .forEach(el => el.remove());
  if (open === 'timeline') timeline.forEach(el => row.after(el));
  else { packs.querySelector('details')?.setAttribute('open', ''); row.after(packs); }
}"""
MEASURE = """() => { const row = document.querySelector('.event-page .part-tabs');
  return { row: Math.round(row.clientWidth), content: Math.round(row.scrollWidth),
    tabs: Array.from(row.children).map(b => Math.round(b.getBoundingClientRect().width)) }; }"""

SCREENS = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}
KEY = 'sp-harvest-2026|2026-11-24'
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
shoot.serve('/tmp/rb', 8800)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, (w, h, s) in SCREENS.items():
        for state in sys.argv[1:]:
            pg = page.open_site(browser, 8800, w, h, s)
            pg.evaluate(OPEN, KEY); pg.clock.run_for(1500)
            if state.startswith('part:'):
                page.click(pg, f'.event-page .part-tab[data-info-tab="{state}"]')
            if state != 'now':
                pg.evaluate(MOCK, [TIMELINE, GIFT, 'part' if state.startswith('part:') else state]); pg.clock.run_for(500)
            name = state.replace('part:', '')
            print(screen, name, pg.evaluate(MEASURE))
            pg.screenshot(path=f'/tmp/hf-mock/{screen}-{name}.png')
            pg.close()
    browser.close()
