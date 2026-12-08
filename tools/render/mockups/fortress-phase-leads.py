"""Mockup (Roxanne, 8 Dec): the Phase page taller ("i obviously want it taller ... so we can see how it better fits with
columns"), with the leads' buff card in the side panel when leads have to move, and the phase centred when none do
("there will be phases where no leads have to move and the we display the phase centered"). The tiles take the
height there is. When the card is on, the cards before and after peek at the main area's sides, faded, as the
calendar's days do. Drawn over the built page in a copy with a made-up plan and made-up countdowns; nothing in the
repo changes.

    RENDER_USER_ID=... python3 tools/render/mockups/fortress-phase-leads.py BUILD_FOLDER OUT [laptop-100,monitor]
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
# Phase 6's buff forts as the made-up plan holds them: holder, fort, buff, picture, time left.
BUFFS = [('TOP', 'Fort 1', 'Troops Health UP II', 'troops-health-up-2', '18h 40m'),
         ('DVL', 'Fort 5', 'Troops Damage UP II', 'troops-damage-up-2', '19h 05m'),
         ('DVL', 'Fort 9', 'Deployment Capacity Boost II', 'deployment-capacity-boost-2', '19h 30m')]

CSS = """
  .lb-layout { position: relative; display: grid; grid-template-columns: var(--main-area) var(--side-panel);
    gap: var(--gutter); align-items: stretch; }
  .lb-layout > .fort-phase-row { overflow: hidden; min-width: 0;
    -webkit-mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); }
  .lb-layout > .fort-phase-side { position: absolute; }
  .lead-buffs { display: flex; flex-direction: column; overflow: hidden; }
  .lead-buffs .lb-body { display: flex; flex-direction: column; gap: 18px; padding: 16px 20px 20px; overflow-y: auto; }
  .lead-buffs .lb-group { display: flex; flex-direction: column; gap: 10px; }
  .lead-buffs .lb-group + .lb-group { border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px; }
  .lead-buffs .lb-head { display: grid; grid-template-columns: 48px 1fr auto; gap: 0 12px; align-items: center; }
  .lead-buffs .lb-head .reward-tile { --tile-size: 48px; }
  .lead-buffs .lb-what { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .lead-buffs .lb-join { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .lead-buffs .lb-item { font-size: 12px; opacity: 0.75; }
  .lead-buffs .lb-time { text-align: right; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .lead-buffs .lb-time small { display: block; font-size: 11px; font-weight: 500; opacity: 0.6; }
  .lead-buffs .lb-leads { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; padding-left: 60px;
    font-size: 13px; }
  .lead-buffs .lb-leads b { font-weight: 700; text-align: right; opacity: 0.85; }
  .lead-buffs .lb-leads .from { opacity: 0.55; font-size: 11px; margin-left: 6px; }
"""
# Sizes come from the frame's unit (rem), so every screen keeps the same proportions; the height left over goes
# into the space between the lines of buildings, not into bigger tiles.
SIZES = """
  .fort-phase-row .fort-spots { --tile-size: 4.5rem; column-gap: 0.5rem; }
  .fort-phase-row .fort-board:not(.glass) { --pill-width: 2.5rem; --pill-text: 0.62rem; }
  .fort-phase-row .fort-spots .fort-spot { row-gap: 0.45rem; width: 6rem; }
  .fort-phase-row .fort-spot-name { font-size: 0.75rem; }
  .fort-phase-row .fort-spot-arrow { font-size: 0.7rem; }
  .fort-phase-row .fort-spot-holders { gap: 0.2rem; }
  .fort-phase-card.before, .fort-phase-card.picked, .fort-phase-card.after { width: calc(4 * 6rem + 3 * 0.5rem + 2.5rem) !important; }
  .fort-phase-row .fort-board:not(.glass) { --spots-width: 100%; }
  .lead-buffs .lb-body { font-size: 0.7rem; }
  .lead-buffs .lb-join, .lead-buffs .lb-time { font-size: 0.8rem !important; }
  .lead-buffs .lb-item, .lead-buffs .lb-leads .from, .lead-buffs .lb-time small { font-size: 0.6rem !important; }
  .lead-buffs .lb-leads { font-size: 0.7rem !important; padding-left: 3.4rem !important; gap: 0.3rem 0.6rem !important; }
  .lead-buffs .lb-head { grid-template-columns: 2.6rem 1fr auto !important; gap: 0 0.7rem !important; }
  .lead-buffs .lb-head .reward-tile { --tile-size: 2.6rem !important; }
  .lead-buffs .lb-body { gap: 1rem !important; padding: 1rem 1.1rem !important; }
"""
FIT = """
() => {
  const row = document.querySelector('.fort-phase-row');
  const picked = row.querySelector('.fort-phase-card.picked');
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize);
  for (let gap = 4; gap >= 0.8; gap -= 0.05) {
    row.querySelectorAll('.fort-spots').forEach(spots => { spots.style.rowGap = gap + 'rem'; });
    if (picked.getBoundingClientRect().bottom <= innerHeight - 1.5 * unit) return gap;
  }
  return 0;
}
"""
CARD = """
([leads, buffs]) => {
  const row = document.querySelector('.fort-phase-row');
  const picked = row.querySelector('.fort-phase-card.picked');
  const pill = tag => {
    const one = Array.from(row.querySelectorAll('.fort-phase-card.picked .fort-spot-tag.held'))
      .find(element => element.textContent.trim() === tag);
    return one ? one.outerHTML : tag;
  };
  const tile = id => {
    const one = Array.from(row.querySelectorAll('.fort-phase-card.picked .reward-tile'))
      .find(element => element.querySelector('img') && element.querySelector('img').src.includes(id));
    return one ? one.outerHTML : '';
  };
  const groups = buffs.map(([holder, fort, item, id, left]) => {
    const rows = leads.filter(([, home]) => home !== holder).map(([name, home, amount]) =>
      `<span>${name}<span class="from">${home}</span></span><b>×${amount}</b>`).join('');
    return `<div class="lb-group"><div class="lb-head">${tile(id)}<div class="lb-what">` +
      `<span class="lb-join">Join ${pill(holder)}</span><span class="lb-item">${fort} · ${item}</span></div>` +
      `<span class="lb-time">${left}<small>left</small></span></div><div class="lb-leads">${rows}</div></div>`;
  }).join('');
  // The card's head is the phase card's own head, with its words changed.
  const head = picked.querySelector('.fort-phase-title').cloneNode(true);
  head.querySelector('.fort-phase-pin')?.remove();
  const words = head.querySelectorAll('.fort-phase-text > *');
  if (words[0]) words[0].textContent = 'Lead buffs';
  if (words[1]) words[1].textContent = 'Phase 6 · join, take, come back';
  const card = document.createElement('div');
  card.className = 'fort-phase-card glass lead-buffs';
  card.append(head);
  card.insertAdjacentHTML('beforeend', `<div class="lb-body">${groups}</div>`);
  const layout = document.createElement('div');
  layout.className = 'lb-layout';
  row.before(layout);
  layout.append(row, card);
  row.querySelectorAll(':scope > .fort-phase-side').forEach(side => layout.append(side));
}
"""
build, out = sys.argv[1], sys.argv[2]
screens = sys.argv[3].split(',') if len(sys.argv) > 3 else ['laptop-100']
os.makedirs(out, exist_ok=True)
shoot.serve(build, 8913)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name in screens:
        for version in ('with-leads', 'no-leads'):
            pg = open_site(browser, 8913, *SCREENS[name])
            pg.wait_for_timeout(1500)
            pg.click('.main-nav .nav-tab[data-page="fortress"]'); pg.wait_for_timeout(500)
            pg.click('.section-tab[data-sub-page="phase"]'); pg.wait_for_timeout(900)
            if version == 'no-leads':
                pg.click('.fort-phase-side.left .step-arrow'); pg.wait_for_timeout(700)
            pg.add_style_tag(content=CSS + SIZES); pg.wait_for_timeout(200)
            if version == 'with-leads':
                pg.evaluate(CARD, [LEADS, BUFFS]); pg.wait_for_timeout(300)
            size = pg.evaluate(FIT); pg.wait_for_timeout(300)
            path = f'{out}/Phase-{version}-{name}.png'
            pg.screenshot(path=path)
            print(path, 'row gap rem', round(size, 2))
            pg.close()
    browser.close()
