# Mockup (Roxanne, 28 Nov): Crazy Joe shows Tuesday and Thursday, each with the main alliance's and the academy's time
# ("we do need kind of a timeline here because we need to display what's happening on Tuesday and then what's happening
# on Thursday"), two ways to compare: A the days one under the other, B the days side by side. Bear with show and hide:
# "Follow another trap" opened, every alliance's traps with the eye after each name. Same list as alliance-times-list.py
# (centred, no lines, UTC after the time). The buttons are the site's own. Pictures go to /tmp/atd.
import sys, json, os, re
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

SRC = '/home/claude/wos-state-hub/src/ui/'
EDIT_ICON = eval(re.search(r"export const EDIT_ICON = ('.*?');\n", open(SRC + 'edit-icon.ts').read(), re.S).group(1).replace("' +\n  '", ''))
PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = "key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key); document.body.appendChild(b); b.click(); b.remove(); }"
GRAB = r"""() => ({ follow: document.querySelector('.times-follow')?.outerHTML ?? '' })"""
GRAB_CHOOSE = r"""() => ({ eyeOn: document.querySelector('.times-eye.on')?.outerHTML ?? '', eyeOff: document.querySelector('.times-eye:not(.on)')?.outerHTML ?? '',
  done: document.querySelector('[data-times="done"]')?.outerHTML ?? '' })"""
GRAB_EDIT = r"""() => ({ add: document.querySelector('.times-add')?.outerHTML ?? '' })"""
PUT = r"""([parts, layout, word, EDIT_ICON, days, choosing, headNote]) => {
  const panel = document.querySelector('.event-page');
  const style = document.createElement('style');
  style.textContent = `
    .atl { display: flex; flex-direction: column; align-items: center; margin-top: 20px; }
    .atl .days { display: flex; flex-direction: column; align-items: center; gap: 18px; }
    .atl .days.side { flex-direction: row; align-items: flex-start; justify-content: center; gap: 36px; }
    .atl .day { display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .atl .day-name { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--text-muted); }
    .atl .rows { display: grid; grid-template-columns: auto auto; column-gap: 14px; row-gap: 10px; align-items: center; }
    .atl .rows.eyes { grid-template-columns: auto auto auto; }
    .atl .name { font-size: 15px; font-weight: 600; color: var(--text); white-space: nowrap; }
    .atl .name.hidden-row, .atl .time.hidden-row { color: var(--text-faint); }
    .atl .name b { font-weight: 800; }
    .atl .time { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--text); white-space: nowrap; }
    .atl .time small { margin-left: 4px; font-size: 10px; font-weight: 800; letter-spacing: .06em; color: var(--text-muted); }
    .atl .after { margin-top: 16px; display: flex; align-items: center; gap: 24px; }
    .atl .after > button { margin: 0; padding-top: 2px; padding-bottom: 2px; align-self: center; line-height: 20px; }
    .atl .eye { display: inline-flex; padding: 0; border: none; background: none; color: var(--text-faint); }
    .atl .eye.on { color: var(--event-color); }
    .event-page-head .head-actions { margin-left: auto; align-self: flex-start; display: flex; gap: 18px; align-items: center; }
  `;
  document.head.appendChild(style);
  const head = panel.querySelector('.event-page-head');
  head.querySelector('.head-actions')?.remove();
  if (headNote) head.querySelector('.event-note').textContent = headNote;
  head.insertAdjacentHTML('beforeend', `<span class="head-actions"><button type="button" class="add-results-top edit-results-top">${EDIT_ICON}<span>Edit</span></button></span>`);
  const EYE = 'M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z';
  const eye = shown => `<button type="button" class="eye${shown ? ' on' : ''}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${EYE}${shown ? '' : 'M4 4l16 16'}"/></svg></button>`;
  const rows = list => `<div class="rows${choosing ? ' eyes' : ''}">` + list.map(([tag, group, time, shown]) => {
    const hidden = choosing && !shown ? ' hidden-row' : '';
    return `<span class="name${hidden}"><b>${tag}</b>${group ? ' ' + group : ''}</span>` +
      `<span class="time${hidden}">${time}<small>UTC</small></span>` + (choosing ? eye(shown) : '');
  }).join('') + '</div>';
  const body = days.length === 1 && !days[0][0] ? rows(days[0][1])
    : `<div class="days${layout === 'side' ? ' side' : ''}">` + days.map(([day, list]) => `<div class="day"><span class="day-name">${day}</span>${rows(list)}</div>`).join('') + '</div>';
  const add = parts.add.replace(/Add legion/g, 'Add ' + word.toLowerCase());
  const follow = parts.follow.replace(/legion/g, word.toLowerCase());
  const after = choosing ? parts.done : add + follow;
  panel.querySelector('.event-page-body').innerHTML = `<div class="atl">${body}<div class="after">${after}</div></div>`;
}"""
JOE = [['Tue 24 Nov', [['dvl', '', '15:00', True], ['DVL', '', '19:00', True]]], ['Thu 26 Nov', [['DVL', '', '15:00', True], ['dvl', '', '19:00', True]]]]
BEAR_ALL = [['', [['DVL', 'BT1', '15:00', True], ['TOP', 'BT1', '17:00', False], ['DVL', 'BT2', '19:00', False], ['TOP', 'BT2', '21:00', False]]]]
tag = sys.argv[1] if len(sys.argv) > 1 else 'phone'
W, H, S = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}[tag]
port = {'phone': 8981, 'laptop': 8982, 'monitor': 8983}[tag]
out = '/tmp/atd'; os.makedirs(out, exist_ok=True)
shoot.serve('/tmp/rb', port)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, port, W, H, S)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})"); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    pg.evaluate(OPEN, 's-foundry|2026-11-23'); pg.clock.run_for(1500)
    parts = pg.evaluate(GRAB)
    page.click(pg, '[data-times="choose"]'); pg.clock.run_for(500)
    parts.update(pg.evaluate(GRAB_CHOOSE))
    page.click(pg, '[data-times="done"]'); pg.clock.run_for(500)
    page.click(pg, '[data-times="edit"]'); pg.clock.run_for(500)
    parts.update(pg.evaluate(GRAB_EDIT))
    page.click(pg, '[data-times="cancel"]'); pg.clock.run_for(500)
    shots = [('joe-A', 'group|crazy-joe|20781', 'stack', 'time', JOE, False, 'Tue 24 – Thu 26 Nov'),
             ('joe-B', 'group|crazy-joe|20781', 'side', 'time', JOE, False, 'Tue 24 – Thu 26 Nov'),
             ('bear-follow', 'group|bear|20783', 'stack', 'trap', BEAR_ALL, True, '')]
    for name, key, layout, word, days, choosing, note in shots:
        pg.evaluate(OPEN, key); pg.clock.run_for(1500)
        pg.evaluate(PUT, [parts, layout, word, EDIT_ICON, days, choosing, note]); pg.clock.run_for(400)
        pg.screenshot(path=f'{out}/{name}-{tag}.png')
    b.close()
