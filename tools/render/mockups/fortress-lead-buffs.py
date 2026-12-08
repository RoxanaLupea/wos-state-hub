"""Mockup (Roxanne, 8 Dec): the leads' buff card as the Season page's right panel, "per alliance and reward, and tell
x player they go to x alliance, what they get and how much time until they expire". Drawn over the built page in a
copy with a made-up published plan and the leads saved on 8 Dec; the countdowns are made up. Nothing in the repo
changes.

    RENDER_USER_ID=... python3 tools/render/mockups/fortress-lead-buffs.py BUILD_FOLDER OUT [laptop-100,monitor]
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from playwright.sync_api import sync_playwright
import shoot
from page import open_site

SCREENS = {'laptop-125': (1480, 740, 1.25), 'laptop-100': (1864, 950, 1), 'monitor': (2480, 1300, 1)}
LEADS = [('JumpMstr', 'DVL', 2), ('BosS_Tiger', 'DVL', 2), ('TokeNaut', 'TOP', 2), ('喵喵喵~小花貓', 'TOP', 2),
         ('DVL Baby', 'DVL', 1), ('ÖriØŇ', 'DVL', 1), ('A҉c҉e҉ ⓪⓪⑦࿐ᴰⱽᴸ', 'DVL', 1), ('Feeds96 ᴵᵀᴬ', 'TOP', 1),
         ('L ELF', 'SKY', 1)]
# The phase's buff forts as the made-up plan holds them: holder, fort, item, picture, time left.
BUFFS = [('TOP', 'Fort 1', 'Troops Health UP II', 'troops-health-up-2', '18h 40m'),
         ('dvl', 'Fort 5', 'Troops Damage UP II', 'troops-damage-up-2', '19h 05m'),
         ('DVL', 'Fort 9', 'Deployment Capacity Boost II', 'deployment-capacity-boost-2', '19h 30m')]

CSS = """
  .lead-buffs { display: flex; flex-direction: column; gap: 22px; padding: 18px 20px 22px; }
  .lead-buffs .lb-group { display: flex; flex-direction: column; gap: 10px; }
  .lead-buffs .lb-group + .lb-group { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 20px; }
  .lead-buffs .lb-head { display: grid; grid-template-columns: 52px 1fr auto; gap: 0 12px; align-items: center; }
  .lead-buffs .lb-head .reward-tile { --tile-size: 52px; }
  .lead-buffs .lb-what { display: flex; flex-direction: column; gap: 3px; }
  .lead-buffs .lb-join { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .lead-buffs .lb-item { font-size: 12px; opacity: 0.75; }
  .lead-buffs .lb-time { text-align: right; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .lead-buffs .lb-time small { display: block; font-size: 11px; font-weight: 500; opacity: 0.6; }
  .lead-buffs .lb-leads { display: grid; grid-template-columns: 1fr auto 1fr auto; gap: 5px 10px; padding-left: 64px;
    font-size: 13px; }
  .lead-buffs .lb-leads b { font-weight: 700; text-align: right; opacity: 0.85; }
  .lead-buffs .lb-leads .from { opacity: 0.55; font-size: 11px; margin-left: 6px; }
"""
SCRIPT = """
([leads, buffs]) => {
  const pill = tag => {
    const one = Array.from(document.querySelectorAll('.season-merge [style]'))
      .find(element => element.children.length === 0 && element.textContent.trim() === tag);
    return one ? one.outerHTML : tag;
  };
  const tile = id => {
    const one = Array.from(document.querySelectorAll('.season-merge .reward-tile'))
      .find(element => element.querySelector('img') && element.querySelector('img').src.includes(id));
    return one ? one.outerHTML : '';
  };
  const groups = buffs.map(([holder, fort, item, id, left]) => {
    const going = leads.filter(([, home]) => home !== holder);
    const rows = going.map(([name, home, amount]) =>
      `<span>${name}<span class="from">${home}</span></span><b>×${amount}</b>`).join('');
    return `<div class="lb-group"><div class="lb-head">${tile(id)}<div class="lb-what">` +
      `<span class="lb-join">Join ${pill(holder)}</span><span class="lb-item">${fort} · ${item}</span></div>` +
      `<span class="lb-time">${left}<small>left</small></span></div><div class="lb-leads">${rows}</div></div>`;
  }).join('');
  const side = document.querySelector('.season-merge > .fp-side.totals');
  side.innerHTML = `<section class="fp lead-buffs">${groups}</section>`;
  const head = document.querySelector('.season-merge > .fp-head.totals .fp-title');
  if (head) head.textContent = 'Phase 6 · Lead buffs';
}
"""
build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-100']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8912)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        pg = open_site(browser, 8912, *SCREENS[name])
        pg.wait_for_timeout(1500)
        pg.click('.main-nav .nav-tab[data-page="fortress"]'); pg.wait_for_timeout(500)
        pg.click('.section-tab[data-sub-page="season"]'); pg.wait_for_timeout(900)
        pg.add_style_tag(content=CSS)
        pg.evaluate(SCRIPT, [LEADS, BUFFS]); pg.wait_for_timeout(500)
        path = f'{out}/Lead-buffs-{name}.png'
        pg.screenshot(path=path)
        print(path)
        pg.close()
    browser.close()
