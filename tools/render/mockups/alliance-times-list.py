# Mockup (Roxanne, 28 Nov): Bear Hunt's times without a timeline. "The edit will stay on the right, like where the
# results, add results are ... we're just gonna have DVL BT1 ... BT1, BT2, and then the time for them. The follow another
# trap can just go underneath." The same for Crazy Joe and Mercenaries (one time per alliance).
# The buttons are the site's own (taken from Foundry's legions, rendered by the site). Pictures go to /tmp/atl.
import sys, json, os, re
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

SRC = '/home/claude/wos-state-hub/src/ui/'
EDIT_ICON = eval(re.search(r"export const EDIT_ICON = ('.*?');\n", open(SRC + 'edit-icon.ts').read(), re.S).group(1).replace("' +\n  '", ''))
PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = "key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key); document.body.appendChild(b); b.click(); b.remove(); }"
GRAB = """() => ({ follow: document.querySelector('.times-follow')?.outerHTML ?? '' })"""
GRAB_EDIT = """() => ({ bin: document.querySelector('.times-remove')?.outerHTML ?? '', add: document.querySelector('.times-add')?.outerHTML ?? '',
  box: document.querySelector('.time-field.times-box')?.outerHTML ?? '', cancel: document.querySelector('[data-times="cancel"]')?.outerHTML ?? '',
  save: document.querySelector('[data-times="save"]')?.outerHTML ?? '' })"""
PUT = r"""([parts, rows, word, editing, EDIT_ICON, leads]) => {
  const panel = document.querySelector('.event-page');
  const style = document.createElement('style');
  style.textContent = `
    .atl { display: flex; flex-direction: column; align-items: center; margin-top: 20px; }
    .atl .rows { display: grid; grid-template-columns: auto auto; column-gap: 14px; row-gap: 12px; align-items: center; }
    .atl .name { font-size: 15px; font-weight: 600; color: var(--text); white-space: nowrap; }
    .atl .name b { font-weight: 800; }
    .atl .rows.editing { grid-template-columns: auto auto auto; }
    .atl .time { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--text); white-space: nowrap; }
    .atl .time small { margin-left: 4px; font-size: 10px; font-weight: 800; letter-spacing: .06em; color: var(--text-muted); }
    .atl .time-field.times-box { width: fit-content; display: flex; height: 26px; font-size: 14px; margin: 0; }
    .atl .after { margin-top: 16px; display: flex; align-items: center; gap: 24px; }
    .atl .after > button { margin: 0; padding-top: 2px; padding-bottom: 2px; align-self: center; line-height: 20px; }
    .atl .after > button .words, .atl .after > button span { line-height: 20px; }
    .atl .times-remove { padding: 0; }
    .atl .times-remove .line-icon { width: 16px; height: 16px; }
    .event-page-head .head-actions { margin-left: auto; align-self: flex-start; display: flex; gap: 18px; align-items: center; }
  `;
  document.head.appendChild(style);
  // The panel's head: Edit at the top right, in Add results' place and shape; Cancel and Save there while editing.
  const head = panel.querySelector('.event-page-head');
  head.querySelector('.head-actions')?.remove();
  head.insertAdjacentHTML('beforeend', editing
    ? `<span class="head-actions">${parts.cancel}${parts.save}</span>`
    : `<span class="head-actions"><button type="button" class="add-results-top edit-results-top">${EDIT_ICON}<span>Edit</span></button></span>`);
  const list = rows.map(([tag, group, time]) => {
    const name = `<span class="name"><b>${tag}</b>${group ? ' ' + group : ''}</span>`;
    const box = parts.box.replace(/value="\d\d" data-tf-part="0"/, `value="${time.slice(0, 2)}" data-tf-part="0"`)
      .replace(/value="\d\d" data-tf-part="1"/, `value="${time.slice(3)}" data-tf-part="1"`);
    return name + (editing ? box + parts.bin : `<span class="time">${time}<small>UTC</small></span>`);
  }).join('');
  const add = parts.add.replace(/Add legion/g, 'Add ' + word.toLowerCase());
  const follow = parts.follow.replace(/legion/g, word.toLowerCase());
  // Underneath: R4s add another or follow another; everyone else follows another.
  const after = editing ? add : (leads ? add + follow : follow);
  panel.querySelector('.event-page-body').innerHTML = `<div class="atl"><div class="rows${editing ? ' editing' : ''}">${list}</div><div class="after">${after}</div></div>`;
}"""
EVENTS = [
  ('bear', 'group|bear|20783', 'trap', [['DVL', 'BT1', '15:00'], ['DVL', 'BT2', '19:00']]),
  ('joe', 'group|crazy-joe|20781', 'time', [['dvl', '', '15:00'], ['DVL', '', '19:00']]),
  ('mercs', 'group|mercenaries|20773', 'time', [['DVL', '', '19:00'], ['dvl', '', '19:00']]),
]
tag = sys.argv[1] if len(sys.argv) > 1 else 'phone'
W, H, S = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}[tag]
port = {'phone': 8961, 'laptop': 8962, 'monitor': 8963}[tag]
out = '/tmp/atl'; os.makedirs(out, exist_ok=True)
shoot.serve('/tmp/rb', port)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, port, W, H, S)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})"); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    pg.evaluate(OPEN, 's-foundry|2026-11-23'); pg.clock.run_for(1500)
    parts = pg.evaluate(GRAB)
    page.click(pg, '[data-times="edit"]'); pg.clock.run_for(500)
    parts.update(pg.evaluate(GRAB_EDIT))
    page.click(pg, '[data-times="cancel"]'); pg.clock.run_for(500)
    for name, key, word, rows in EVENTS:
        # A member, an R4, and the R4 editing (Bear only).
        for mode in (['member', 'r4', 'edit'] if name == 'bear' else ['r4']):
            pg.evaluate(OPEN, key); pg.clock.run_for(1500)
            pg.evaluate(PUT, [parts, rows, word, mode == 'edit', EDIT_ICON, mode != 'member']); pg.clock.run_for(400)
            if mode == 'member': pg.evaluate("() => document.querySelector('.event-page-head .head-actions')?.remove()")
            pg.screenshot(path=f"{out}/{name}-{mode}-{tag}.png")
    b.close()
