# Mockup (Roxanne, 28 Nov): Bear Hunt and Crazy Joe on a short timeline with no end point. "For Crazy Joe, use a timeline
# because it has more than one day. And it's just the Crazy Joe attack ... And for Bear Hunt ... It's only gonna be like
# Bear Hunt and then the Alliance BT1 time ... there's no end point." Edit at the top right (Add results' place), the time
# with a small UTC after it, R4s get Add and Follow underneath, everyone else Follow.
# The rows use the site's own timeline classes and buttons. Pictures go to /tmp/att.
import sys, json, os, re
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

SRC = '/home/claude/wos-state-hub/src/ui/'
EDIT_ICON = eval(re.search(r"export const EDIT_ICON = ('.*?');\n", open(SRC + 'edit-icon.ts').read(), re.S).group(1).replace("' +\n  '", ''))
PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = "key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key); document.body.appendChild(b); b.click(); b.remove(); }"
GRAB = r"""() => ({ follow: document.querySelector('.times-follow')?.outerHTML ?? '' })"""
GRAB_EDIT = r"""() => ({ add: document.querySelector('.times-add')?.outerHTML ?? '' })"""
PUT = r"""([parts, EDIT_ICON, days, word, leads, note, end]) => {
  const panel = document.querySelector('.event-page');
  const style = document.createElement('style');
  style.textContent = `
    .att .tree-when small { margin-left: 3px; font-size: 9.5px; font-weight: 800; letter-spacing: .06em; color: var(--text-muted); }
    .att .times-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 22px; }
    .att .times-actions > button { margin: 0; padding-top: 2px; padding-bottom: 2px; line-height: 20px; white-space: nowrap; flex: none; }
    .event-page-head .head-actions { margin-left: auto; align-self: flex-start; display: flex; gap: 18px; align-items: center; }
  `;
  document.head.appendChild(style);
  const head = panel.querySelector('.event-page-head');
  if (note) head.querySelector('.event-note').textContent = note;
  head.querySelector('.head-actions')?.remove();
  if (leads) head.insertAdjacentHTML('beforeend', `<span class="head-actions"><button type="button" class="add-results-top edit-results-top">${EDIT_ICON}<span>Edit</span></button></span>`);
  const line = (extra, inner) => `<span class="tree-line${extra}" style="--line-above:var(--event-color);--line-below:var(--event-color)">${inner}</span>`;
  let html = '';
  days.forEach(([day, label, rows, at], index) => {
    html += `<div class="tree-row main"><span class="tree-when"><b>${day}</b>${at ? `<span>${at}<small>UTC</small></span>` : ''}</span>` +
      line(index === 0 ? ' first' : '', '<span class="tree-dot" style="background:var(--event-color)"></span>') +
      `<span class="tree-label main stage">${label}</span><span></span></div>`;
    for (const [tag, group, time] of rows) {
      html += `<div class="tree-row nested times-row"><span class="tree-when"><span>${time}<small>UTC</small></span></span>` +
        line('', '<span class="tree-step-dot" style="background:var(--event-color)"></span>') +
        `<span class="tree-label"><span class="times-name"><b>${tag}</b>${group ? ' ' + group : ''}</span></span><span></span></div>`;
    }
  });
  const add = parts.add.replace(/Add legion/g, 'Add ' + word.toLowerCase());
  const follow = parts.follow.replace(/legion/g, word.toLowerCase());
  // Bear and Crazy Joe have no end point: the line stops with the last time and the actions sit under it. An event that
  // runs for days (Mercenaries' Personal Challenges) keeps its start and its end, the line going on to the end.
  if (!end) html = html.replace(/(<div class="tree-row nested times-row">(?:(?!<div class="tree-row).)*)$/s, m => m.replace('class="tree-line"', 'class="tree-line last"'));
  html += `<div class="tree-row nested times-row"><span class="tree-when"></span>` +
    (end ? line('', '') : '<span class="tree-line first last"></span>') +
    `<span class="tree-label"><span class="times-actions">${leads ? add : ''}${follow}</span></span><span></span></div>`;
  if (end) html += `<div class="tree-row main"><span class="tree-when"><b>${end[0]}</b><span>${end[1]}<small>UTC</small></span></span>` +
    line(' last', '<span class="tree-cap" style="background:var(--event-color)"></span>') + '<span class="tree-label side-row"></span><span></span></div>';
  for (const tabs of Array.from(panel.querySelectorAll('.info-tab-line, .info-tabs'))) tabs.remove();
  panel.querySelector('.event-page-body').innerHTML = `<div class="event-tree att">${html}</div>`;
}"""
BEAR = [['Thu 26 Nov', 'Bear Hunt', [['DVL', 'BT1', '15:00'], ['DVL', 'BT2', '19:00']]]]
MERCS = [['Sat 14 Nov', os.environ.get('MERCS_LINE', 'Hunt Phaethon Soldiers'), [], '00:00'], ['Mon 16 Nov', os.environ.get('MERCS_BOSSES', 'Summon Captains'), [['DVL', '', '19:00'], ['dvl', '', '19:00']]]]
JOE = [['Tue 24 Nov', 'Crazy Joe Attack', [['dvl', '', '15:00'], ['DVL', '', '19:00']]],
       ['Thu 26 Nov', 'Crazy Joe Attack', [['DVL', '', '15:00'], ['dvl', '', '19:00']]]]
tag = sys.argv[1] if len(sys.argv) > 1 else 'phone'
W, H, S = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}[tag]
port = {'phone': 9001, 'laptop': 9002, 'monitor': 9003}[tag]
out = '/tmp/att'; os.makedirs(out, exist_ok=True)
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
    ENDS = {'mercs-r4': ['Tue 17 Nov', '00:00']}
    for name, key, days, word, leads, note in [('bear-r4', 'group|bear|20783', BEAR, 'trap', True, ''),
                                              ('bear-member', 'group|bear|20783', BEAR, 'trap', False, ''),
                                              ('joe-r4', 'group|crazy-joe|20781', JOE, 'time', True, 'Tue 24 – Thu 26 Nov'),
                                              ('mercs-r4', 's-mercs|2026-11-14', MERCS, 'time', True, '')]:
        if os.environ.get('ONLY') and name != os.environ['ONLY']: continue
        pg.evaluate(OPEN, key); pg.clock.run_for(1500)
        pg.evaluate(PUT, [parts, EDIT_ICON, days, word, leads, note, ENDS.get(name)]); pg.clock.run_for(400)
        pg.screenshot(path=f'{out}/{name}{os.environ.get("SUFFIX", "")}-{tag}.png')
    b.close()
