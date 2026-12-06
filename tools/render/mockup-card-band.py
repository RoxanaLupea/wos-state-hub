"""Mockup: the special events' card around the tab band (Roxanne, 6 Dec: "I love how the band looks. I don't love the
rest of the cards"). Two ideas she asked to see, on Christmas and Harvests and Feasts:
  header  the band's colour runs up through the whole top of the card; the body below is one calm, solid colour
  body    the whole card is one calm, solid colour taken from the event
The band itself is drawn by the site's own code (main.ts, drawTabBands); only the card's colours change here.

  python3 tools/render/mockup-card-band.py BUILD OUT_FOLDER
Writes OUT_FOLDER/<event>-<idea>.png, phone size unless WIDTH, HEIGHT and SCALE say otherwise.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import page, shoot

build, out_folder = sys.argv[1], sys.argv[2]
width, height, scale = int(os.environ.get('WIDTH', 384)), int(os.environ.get('HEIGHT', 832)), float(os.environ.get('SCALE', 2.8125))
os.makedirs(out_folder, exist_ok=True)

PREFS = {'categories': ['state', 'alliance', 'personal', 'deals', 'special'], 'hiddenEvents': [], 'followedScheduleIds': [],
         'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""

# Each event: where to open it, its band (as in event-types.json), the calm body colour, and the title colours used
# when the title sits on the band's colour.
EVENTS = {
    'christmas': {'key': 'sp-christmas-yearly|2026-12-22', 'band': ['#FFFFFF', '#DCE6F2'], 'body': '#5E1A22',
                  'title': '#8E1B26', 'subtitle': 'rgba(142,27,38,0.72)',
                  'edge': 'rgba(64,86,120,0.75)', 'openIcon': '#FFFFFF'},
    'harvests': {'key': 'sp-harvest-2026|2026-11-24', 'band': ['#9F312F', '#812524'], 'body': '#3B2620',
                 'title': '#FFFFFF', 'subtitle': 'rgba(255,255,255,0.78)',
                 'edge': 'rgba(255,228,200,0.8)', 'openIcon': ''},
}

# The band's icons (Roxanne, 6 Dec: they are "not that visible if one of their colours is the colour of the header,
# like the white in Christmas"): a thin soft edge in a shade that stands out on the band, and the open tab's timeline
# clock in a colour that stands out on the body.
ICONS = """ev => {
  const style = document.createElement('style');
  style.textContent = `.event-page .info-tabs.band-tabs .part-tab:not([aria-selected="true"]) .event-icon {
      filter: drop-shadow(0 0 0.6px ${ev.edge}) drop-shadow(0 0 0.6px ${ev.edge}) drop-shadow(0 0 0.6px ${ev.edge}); }` +
    (ev.openIcon ? `.event-page .info-tabs.band-tabs .part-tab[aria-selected="true"] { --tab-color: ${ev.openIcon}; color: ${ev.openIcon}; }` : '');
  document.head.appendChild(style); return style;
}"""

# Paints the card. "header": the band's colours run from the card's top to the band's bottom, so the header and the
# band read as one; the band's own picture is redrawn with the lower part of that run. Under the band the card is the
# calm body colour, which is also what shows in the open tab.
RECOLOUR = """([idea, ev]) => {
  const card = document.querySelector('.event-page');
  const row = card.querySelector('.info-tabs.band-tabs');
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) +
    parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  if (idea === 'body') {
    card.style.background = ev.body;
  } else {
    const cardTop = card.getBoundingClientRect().top;
    const bandTop = row.getBoundingClientRect().top - cardTop, bandBottom = bandTop + row.offsetHeight;
    const atBandTop = mix(ev.band[0], ev.band[1], bandTop / bandBottom);
    card.style.background = `linear-gradient(180deg, ${ev.band[0]} 0, ${atBandTop} ${bandTop}px, ${ev.body} ${bandTop}px)`;
    row.dataset.band = atBandTop + ',' + ev.band[1];
    const title = card.querySelector('.event-page-title h2');
    if (title) title.style.color = ev.title;
    for (const line of Array.from(card.querySelectorAll('.event-page-title > :not(h2)'))) line.style.color = ev.subtitle;
  }
  window.dispatchEvent(new Event('resize'));
}"""

shoot.serve(build, 8860)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8860, width, height, scale)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})")
    pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(1500)
    for name, ev in EVENTS.items():
        for idea in os.environ.get('IDEAS', 'header,body').split(','):
            pg.evaluate(OPEN, ev['key']); pg.clock.run_for(1500)
            icons = pg.evaluate_handle(ICONS, ev) if idea == 'header' else None
            pg.evaluate(RECOLOUR, [idea, ev]); pg.clock.run_for(400)
            pg.screenshot(path=os.path.join(out_folder, f'{name}-{idea}.png'))
            if icons: icons.evaluate('s => s.remove()')
            print('wrote', f'{name}-{idea}.png')
    browser.close()
