# Prints the timeline rows of the events named, as text, to compare timelines without screenshots.
#   RENDER_USER_ID=... python3 tools/render/timeline-rows.py /tmp/rb harvest-festival 'sp-christmas-yearly|2026-12-22'
# An event is named by its type or given by its key (schedule|date), which special events need.
# With no events named, every event on the calendar is printed (to compare before and after a change).
# Needs a build from rebuild.sh. Each event is found on the calendar from October to February and opened once.
# For each row: its words, which line it sits on (main or a part's line) and the pictures in it.
import json
import sys

from playwright.sync_api import sync_playwright

import page
import shoot

build, wanted = sys.argv[1], sys.argv[2:]
PREFS = {'categories': ['state', 'alliance', 'personal', 'deals'], 'hiddenEvents': [], 'followedScheduleIds': [],
         'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = """key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key);
  document.body.appendChild(b); b.click(); b.remove(); }"""
READ = """() => Array.from(document.querySelectorAll('.event-page .tree-row')).map(row => ({
  words: row.innerText.replace(/\\n/g, ' / '),
  lines: Array.from(row.querySelectorAll('[class*="line"]')).map(l => l.className).filter((c, i, a) => a.indexOf(c) === i).join(' + '),
  pictures: Array.from(row.querySelectorAll('img')).map(i => (i.getAttribute('src') || '').split('/').pop()).join(', ') }))"""

shoot.serve(build, 8800)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8800, 384, 832, 2.8125)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})")
    pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    found = {}
    for step in [-1, 1, 1, 1, 1]:
        for key, eventType in pg.evaluate("""() => Array.from(document.querySelectorAll('[data-open-event]')).map(e =>
            [e.getAttribute('data-open-event'), e.closest('[data-event-type]')?.getAttribute('data-event-type') || ''])"""):
            name = eventType or key.split('|')[0]
            if not wanted or name in wanted or key.split('|')[0] in wanted:
                found.setdefault(name, key)
        page.click(pg, f'[data-step="{step}"]')
    for name in wanted or list(found):
        key = name if '|' in name else found.get(name)
        if not key:
            print(f'== {name}: not found on the calendar'); continue
        pg.evaluate(OPEN, key); pg.clock.run_for(1500)
        print(f'== {name} ({key})')
        for row in pg.evaluate(READ):
            print(f"  {row['words']}  [{row['lines']}]  {row['pictures']}")
    browser.close()
