# Mockup (Roxanne, 28 Nov): where Bear, Crazy Joe and Mercenaries set their alliances' times. "It's the event. The
# whole event is that. For Crazy Joe and Bear, we have nothing else ... So we only have to set a time." Each panel is
# the event's timeline with its one row, and under it the same alliance times as Foundry's legions (one feature for
# all of them): Bear has two traps per alliance, Crazy Joe and Mercenaries one time per alliance.
# The rows are Foundry's own (rendered by the site) moved into each event's panel. Pictures go to /tmp/abjm.
import sys, json, os
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
OPEN = "key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key); document.body.appendChild(b); b.click(); b.remove(); }"
# The Battle row and the times under it, as the site draws them.
GRAB = """() => { const head = document.querySelector('.event-tree .times-row').previousElementSibling; const rows = [head.outerHTML];
  let next = head.nextElementSibling; while (next && next.classList.contains('times-row')) { rows.push(next.outerHTML); next = next.nextElementSibling; }
  return rows.join(''); }"""
# The event's own panel keeps its head; its body becomes the timeline with that one row.
PUT = """([rows, when, label, word, times, names]) => {
  const panel = document.querySelector('.event-page');
  for (const old of Array.from(panel.querySelectorAll(':scope > :not(.event-page-head)'))) old.remove();
  const tree = document.createElement('div'); tree.className = 'event-tree'; tree.innerHTML = rows;
  const body = document.createElement('div'); body.className = 'event-page-body'; body.appendChild(tree); panel.appendChild(body);
  const first = tree.querySelector('.tree-row');
  first.querySelector('.tree-when').innerHTML = when;
  // The lines and dots take this event's own colour.
  for (const el of Array.from(tree.querySelectorAll('[style]'))) el.setAttribute('style', el.getAttribute('style').replace(/(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))/g, 'var(--event-color)'));
  const labelText = first.querySelector('.tree-label'); const walker = document.createTreeWalker(labelText, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.textContent.trim() === 'Battle') node.textContent = label;
  first.querySelector('.tree-line')?.classList.add('first');
  let index = 0;
  for (const row of Array.from(tree.querySelectorAll('.times-row'))) {
    const box = row.querySelector('.time-field'); const shown = row.querySelector('.tree-when > span');
    const time = times[index];
    if (time !== undefined && box) { const parts = box.querySelectorAll('.tf-part'); if (parts[0].value) { parts[0].value = time.slice(0, 2); parts[1].value = time.slice(3); index++; } }
    else if (time !== undefined && shown && /\\d\\d:\\d\\d/.test(shown.textContent)) { shown.textContent = time; index++; }
    // A name drawn across several elements is renamed on the smallest element that holds all of it.
    for (const [from, to] of names) {
      const holders = Array.from(row.querySelectorAll('*')).filter(el => el.textContent.replace(/\s+/g, ' ').trim() === from);
      const smallest = holders.find(el => !holders.some(other => other !== el && el.contains(other)));
      if (smallest) smallest.textContent = to;
    }
    const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      let text = node.textContent;
      for (const [from, to] of names) text = text.split(from).join(to);
      text = text.replace(/Legion/g, word).replace(/legion/g, word.toLowerCase());
      node.textContent = text;
    }
    for (const attr of ['aria-label']) for (const el of Array.from(row.querySelectorAll('[' + attr + ']'))) el.setAttribute(attr, el.getAttribute(attr).replace(/Legion/g, word));
  }
  const last = tree.querySelectorAll('.tree-row'); last[last.length - 1].querySelector('.tree-line')?.classList.add('last');
}"""
EVENTS = [
  # key, when, row label, group word, times, renames
  ('bear', 'group|bear|20783', '', 'Bear Hunt', 'Trap', ['15:00', '19:00'], [('Legion 1', 'Trap 1'), ('Legion 2', 'Trap 2')]),
  ('joe', 'group|crazy-joe|20781', '', 'Crazy Joe', '', ['15:00', '19:00'], [('DVL · Legion 1', 'dvl'), ('DVL · Legion 2', 'DVL')]),
  ('mercs', 's-mercs|2026-11-14', '<b>Mon 16 Nov</b>', 'Bosses', '', ['19:00', '19:00'], [('DVL · Legion 1', 'DVL'), ('DVL · Legion 2', 'dvl')]),
]
tag = sys.argv[1] if len(sys.argv) > 1 else 'phone'
W, H, S = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}[tag]
port = {'phone': 8881, 'laptop': 8882, 'monitor': 8883}[tag]
out = '/tmp/abjm'; os.makedirs(out, exist_ok=True)
shoot.serve('/tmp/rb', port)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, port, W, H, S)
    pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})"); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
    for mode in ['view', 'edit']:
        pg.evaluate("() => document.querySelector('.back-link, [data-back]')?.click()"); pg.clock.run_for(800)
        pg.evaluate(OPEN, 's-foundry|2026-11-23'); pg.clock.run_for(1500)
        print(mode, 'times head:', pg.evaluate("() => !!document.querySelector('.event-tree .times-head-row')"), pg.evaluate("() => document.querySelector('.event-page-head')?.innerText.replace(/\\n/g,' ')"))
        if mode == 'edit':
            page.click(pg, '[data-times="edit"]'); pg.clock.run_for(500)
        rows = pg.evaluate(GRAB)
        for name, key, when, label, word, times, renames in EVENTS:
            if mode == 'edit' and name != 'bear': continue
            if name == 'bear' and mode == 'edit':
                rows_here = rows.replace('Add legion', 'Add trap')
            else:
                rows_here = rows.replace('Follow another legion', 'Follow another ' + (word.lower() or 'time'))
            pg.evaluate(OPEN, key); pg.clock.run_for(1500)
            pg.evaluate(PUT, [rows_here, when, label, word or 'Legion', times, renames])
            if not word:
                # One time per alliance: no word after the alliance.
                pg.evaluate("() => { for (const n of Array.from(document.querySelectorAll('.event-tree .times-row *'))) if (n.childNodes.length === 1 && n.firstChild.nodeType === 3) n.firstChild.textContent = n.firstChild.textContent.replace(' · Legion 1', '').replace(' · Legion 2', ''); }")
            pg.clock.run_for(400)
            pg.screenshot(path=f'{out}/{name}-{mode}-{tag}.png')
    b.close()
