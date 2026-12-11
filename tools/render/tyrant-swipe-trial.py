# Trial for the Tyrant roster on the phone (11 Dec): the SvS phone switch (Attendance | each alliance) in the roster's
# controls row, one card shown at a time. Needs add-test-tyrant.py 2026-12-20 ice dvl and RENDER_TIME=2026-12-15T12:00:00Z.
# Writes /tmp/swipe/swipe-1-attendance.png, swipe-2-ice.png, swipe-3-dvl.png.
import sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright
import os; os.makedirs('/tmp/swipe', exist_ok=True)
shoot.serve('/tmp/rb', 8800)
# The SvS phone switch (wordChoice) in the roster's controls row; one card shown at a time.
JS = """(side) => {
  const controls = document.querySelector('.tr-controls');
  let sw = document.querySelector('.tr-switch');
  if (!sw) {
    const tags = Array.from(document.querySelectorAll('.tr-alliance .tr-tag, .tr-alliance .tr-tag-name')).map(e => e.textContent.trim());
    const choices = [['attendance','Attendance'], ...tags.map(t => [t, t])];
    const buttons = choices.map(([v,w]) => `<button type="button" data-side="${v}">${w}</button>`).join('');
    controls.insertAdjacentHTML('beforeend', `<div class="predictions-head tr-switch"><div class="segmented time-switch prediction-pair" role="group" style="grid-template-columns: repeat(${choices.length}, auto)">${buttons}</div></div>`);
    sw = document.querySelector('.tr-switch');
  }
  sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
  const cards = Array.from(document.querySelectorAll('.tyrant-roster > .tr-card'));
  cards.forEach(c => {
    const tag = c.querySelector('.tr-tag, .tr-tag-name')?.textContent.trim();
    c.style.display = (side === 'attendance' ? c.classList.contains('tr-attendance') : tag === side) ? '' : 'none';
  });
  window.scrollTo(0, 0);
}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(b, 8800, 384, 832, 2.8125)
    pg.evaluate("Array.from(document.querySelectorAll('[data-page=event]')).find(e=>/tyrant/i.test(e.getAttribute('aria-label')||'')).click()")
    pg.clock.run_for(2500); page.click(pg, '[data-sub-page=roster]'); pg.clock.run_for(3000)
    for side, name in [('attendance', 'swipe-1-attendance'), ('ICE', 'swipe-2-ice'), ('DVL', 'swipe-3-dvl')]:
        pg.evaluate(JS, side); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/swipe/{name}.png')
    print(pg.evaluate("(()=>{const s=document.querySelector('.tr-switch').getBoundingClientRect();const c=document.querySelector('.tr-controls').getBoundingClientRect();return [s.left,s.right,s.top,c.right,window.innerWidth]})()"))
    b.close()
