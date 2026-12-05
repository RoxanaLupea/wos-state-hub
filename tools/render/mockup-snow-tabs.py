"""Mockup of the snow tab bar for special events (Roxanne, 5 Dec), drawn over the built site in a copy:
nothing in the code changes. A solid snow band runs edge to edge of the card; the open tab is cut out of it in the
card's own colour, rounded at the top, curving out into the band at the bottom (her example: "version 2").

  python3 tools/render/mockup-snow-tabs.py BUILD_DIR OUT.png [event key] [tab]
  e.g.  python3 tools/render/mockup-snow-tabs.py /tmp/rb /tmp/tabs.png 'sp-christmas-yearly|2026-12-22' timeline
Phone size; pass WIDTH HEIGHT SCALE in the environment for the laptop (1536 864 1.25) or the monitor (2560 1440 1).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import page, shoot

build, out = sys.argv[1], sys.argv[2]
event_key = sys.argv[3] if len(sys.argv) > 3 else 'sp-christmas-yearly|2026-12-22'
tab_key = sys.argv[4] if len(sys.argv) > 4 else 'timeline'
width, height, scale = int(os.environ.get('WIDTH', 384)), int(os.environ.get('HEIGHT', 832)), float(os.environ.get('SCALE', 2.8125))

# The agreed sizes (phone, 5 Dec): band 34 px tall, tabs 70 px wide, icons 24 px.
BAND_HEIGHT, TAB_WIDTH, ICON = 34, 70, 24
PREFS = {'categories': ['state', 'alliance', 'personal', 'deals', 'special'], 'hiddenEvents': [], 'followedScheduleIds': [],
         'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
CSS = f"""
.event-page .info-tabs.part-tabs {{ border-bottom: none; gap: 0; align-items: stretch; height: {BAND_HEIGHT}px; padding: 0;
  margin-top: 10px; -webkit-mask-image: none !important; mask-image: none !important; background-repeat: no-repeat;
  background-attachment: local; }}
.event-page .info-tabs.part-tabs .part-tab {{ flex: 0 0 {TAB_WIDTH}px; box-sizing: border-box; min-height: 0;
  height: {BAND_HEIGHT}px; padding: 4px 0 0; margin: 0; border: 0; background: none; }}
.event-page .info-tabs.part-tabs .part-tab .event-icon, .event-page .info-tabs.part-tabs .part-tab svg {{
  width: {ICON}px; height: {ICON}px; opacity: 1; }}
"""
# The band is one SVG: the whole strip minus the open tab's shape. The card's body clips sideways, so it is widened
# to the card's edges and keeps its content where it was.
BAND = """H => {
  const card = document.querySelector('.event-page');
  const body = card.querySelector('.event-page-body');
  const row = card.querySelector('.info-tabs.part-tabs');
  const cardBox = card.getBoundingClientRect(), border = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
  const bleed = body.getBoundingClientRect().left - cardBox.left - border;
  body.style.marginLeft = body.style.marginRight = `-${bleed}px`;
  body.style.paddingLeft = body.style.paddingRight = `${bleed}px`;
  row.style.marginLeft = row.style.marginRight = `-${bleed}px`;
  row.style.paddingLeft = row.style.paddingRight = `${bleed}px`;
  const tab = row.querySelector('.part-tab[aria-selected="true"]');
  const W = row.scrollWidth, top = 4, r = 9, f = 7;
  const x = tab.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft + 3, w = tab.offsetWidth - 6;
  const fill = `M0 0H${W}V${H}H${x + w + f}` +
    `C${x + w + f * 0.45} ${H} ${x + w} ${H - f * 0.45} ${x + w} ${H - f}V${top + r}` +
    `C${x + w} ${top + r * 0.45} ${x + w - r * 0.45} ${top} ${x + w - r} ${top}H${x + r}` +
    `C${x + r * 0.45} ${top} ${x} ${top + r * 0.45} ${x} ${top + r}V${H - f}` +
    `C${x} ${H - f * 0.45} ${x - f * 0.45} ${H} ${x - f} ${H}H0Z`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>` +
    `<defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#FFFFFF'/>` +
    `<stop offset='1' stop-color='#DCE6F2'/></linearGradient></defs><path fill='url(#s)' d='${fill}'/></svg>`;
  row.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  row.style.backgroundSize = `${W}px ${H}px`;
}"""
shoot.serve(build, 8860)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8860, width, height, scale)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})")
    pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(1500)
    pg.add_style_tag(content=CSS)
    pg.evaluate(OPEN, event_key); pg.clock.run_for(1500)
    page.click(pg, f'.event-page .part-tab[data-info-tab="{tab_key}"]'); pg.clock.run_for(900)
    pg.evaluate(BAND, BAND_HEIGHT); pg.clock.run_for(400)
    pg.screenshot(path=out)
    browser.close()
