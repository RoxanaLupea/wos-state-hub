# Saves the HTML of every part and tab of the events given, one file each, so a change can be checked to leave an
# event exactly as it was (compare two folders with `diff -r`):
#   RENDER_USER_ID=... python3 tools/render/panel-html.py /tmp/rb OUT 'sp-harvest-2026|2026-11-24'
# Opens on the phone, as audit-parts.py does. Also saves the calendar once (calendar.html), after the last event.
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

import page
import shoot

build, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
PREFS = {'categories': ['state', 'alliance', 'personal', 'deals'], 'hiddenEvents': [], 'followedScheduleIds': [],
         'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
HTML = "() => (document.querySelector('.event-page') || document.body).outerHTML"


def save(name, html):
    # One tag a line, so a difference shows where it is.
    with open(os.path.join(out, re.sub(r'[^\w.-]+', '_', name) + '.html'), 'w', encoding='utf-8') as file:
        file.write(re.sub(r'>\s*<', '>\n<', html))


os.makedirs(out, exist_ok=True)
shoot.serve(build, 8803)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8803, 384, 832, 2.8125)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})")
    pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    count = 0
    for key in keys:
        pg.evaluate(OPEN, key); pg.clock.run_for(1500)
        event = key.split('|')[0]
        parts = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .part-tab')).map(t => t.getAttribute('data-info-tab'))")
        for part in parts or ['']:
            if part:
                page.click(pg, f'.event-page .part-tab[data-info-tab="{part}"]'); pg.clock.run_for(800)
            tabs = pg.evaluate("() => Array.from(document.querySelectorAll('.event-page .info-tabs:not(.rank-tabs):not(.part-tabs) .info-tab')).map(t => t.getAttribute('data-info-tab'))")
            for tab in tabs or ['']:
                if tab:
                    page.click(pg, f'.event-page .info-tab[data-info-tab="{tab}"]'); pg.clock.run_for(600)
                save(f"{event}--{part or 'event'}--{tab or 'only'}", pg.evaluate(HTML))
                count += 1
    pg.keyboard.press('Escape'); pg.clock.run_for(800)
    save('calendar', pg.evaluate("() => (document.querySelector('.calendar-panel') || document.body).outerHTML"))
    browser.close()
print(f'{count} tabs saved in {out}')
