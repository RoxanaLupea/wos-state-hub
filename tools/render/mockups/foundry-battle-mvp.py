# Where a Foundry battle's own MVP could go (Roxanne, 28 Nov: "show me how we can add like a battle MVP, like
# where do we put it?"). It can be ours or theirs, so it carries its alliance. Three places on the built banner:
# A under Victory, B first in the MVP row, C a last row on the side of its alliance. Pictures go to /tmp/fmvp.
import sys, json, os
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot, page
from playwright.sync_api import sync_playwright

PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month',
         'timeMode': 'game', 'myAllianceId': 'dvl', 'openInfoTab': 'results'}
OPEN = "key => { const b = document.createElement('button'); b.setAttribute('data-open-event', key); document.body.appendChild(b); b.click(); b.remove(); }"
HEIGHT = """() => { const body = document.querySelector('.event-page-body'); const panel = document.querySelector('.event-page');
  return body && panel ? panel.getBoundingClientRect().top + window.scrollY + (panel.scrollHeight - body.clientHeight) + body.scrollHeight + 40 : 0 }"""
MOCK = r"""
(option) => {
  const style = document.createElement('style');
  style.textContent = `
    .bmvp-a { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0 0 10px; position: relative; z-index: 4; }
    .bmvp-a .lbl { font-size: 10.5px; font-weight: 900; letter-spacing: .08em; color: #F6D66A; text-transform: uppercase; }
    .bmvp .pic { width: 26px; height: 26px; border-radius: 50%; overflow: hidden; display: inline-flex; align-items: center; justify-content: center;
      background: rgba(255,255,255,0.1); box-shadow: 0 0 0 1.5px #F6D66A; font-size: 12px; font-weight: 800; color: #fff; flex: none; }
    .bmvp .who { font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; } .bmvp .who i { font-style: normal; color: rgba(255,255,255,.7); font-weight: 800; }
    .bmvp .score { font-size: 13px; font-weight: 800; color: #F4CF63; font-variant-numeric: tabular-nums; }
    .foundry-result .fb-mvps.five { grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: 4px; }
    .foundry-result .fb-mvp.battle .what { color: #F6D66A; }
    .foundry-result .fb-mvp.battle .pic { box-shadow: 0 0 0 2px #F6D66A; }
    .foundry-result .fb-mvps.five .fb-mvp .pic { width: 40px; height: 40px; }
    .foundry-result .fb-mvps.five .fb-mvp .name, .foundry-result .fb-mvps.five .fb-mvp .amount { font-size: 11.5px; }
    .bmvp-c { display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 12px; border-radius: 10px;
      background: rgba(10,14,26,0.40); box-shadow: inset 0 0 0 1px rgba(246,214,106,0.45); }
    .bmvp-d { display: flex; flex-direction: column; align-items: center; text-align: center; margin-top: 22px; }
    .bmvp-d .what { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #F6D66A; }
    .bmvp-d .pic { margin-top: 8px; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      background: rgba(255,255,255,0.1); box-shadow: 0 0 0 2.5px #F6D66A, 0 0 16px rgba(246,214,106,0.35); font-size: 24px; font-weight: 800; color: #fff; }
    .bmvp-d .name { margin-top: 8px; font-size: 15px; font-weight: 800; color: var(--text); } .bmvp-d .name i { font-style: normal; color: var(--text-muted); }
    .bmvp-d .amount { margin-top: 2px; font-size: 15px; font-weight: 800; color: #F4CF63; font-variant-numeric: tabular-nums; }
    .bmvp-c em { font-style: normal; font-size: 11.5px; font-weight: 800; color: #F6D66A; white-space: nowrap; letter-spacing: .02em; }
    .bmvp-c .bm-side { display: flex; align-items: center; gap: 7px; min-width: 0; margin-left: auto; white-space: nowrap; }`;
  document.head.appendChild(style);
  const pic = '<span class="pic">K</span>';
  const fb = document.querySelector('.foundry-result .fb');
  if (option === 'A') {
    fb.querySelector('.sides').insertAdjacentHTML('beforebegin',
      `<div class="bmvp bmvp-a"><span class="lbl">Battle MVP</span>${pic}<span class="who"><i>[MIS]</i>Kraken</span><span class="score">211,300</span></div>`);
  }
  if (option === 'B') {
    const strip = document.querySelector('.foundry-result .fb-mvps'); strip.classList.add('five');
    strip.insertAdjacentHTML('afterbegin', `<div class="fb-mvp battle"><span class="what">Battle</span><span class="pic">K</span>` +
      `<span class="name"><i>[MIS]</i>Kraken</span><span class="amount">211,300</span></div>`);
  }
  if (option === 'C') {
    fb.querySelector('.rows').insertAdjacentHTML('beforeend',
      `<div class="bmvp bmvp-c"><em>Battle MVP</em><span class="bm-side">${pic}<span class="who"><i>[MIS]</i>Kraken</span>` +
      `<span class="score">211,300</span></span></div>`);
  }
  if (option === 'D') {
    // Her idea (28 Nov): the battle MVP in place of the "MVPs" title, centred and bigger than the four under it.
    document.querySelector('.foundry-result .fb-mvps-title').outerHTML =
      `<div class="bmvp-d"><span class="what">Battle MVP</span><span class="pic">K</span><span class="name"><i>[MIS]</i>Kraken</span><span class="amount">211,300</span></div>`;
    document.querySelector('.foundry-result .fb-mvps').style.marginTop = '20px';
  }
  window.dispatchEvent(new Event('resize'));
}
"""
os.makedirs('/tmp/fmvp', exist_ok=True)
shoot.serve('/tmp/rb', 8841)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for W, H, S, tag in [(384, 832, 2.8125, 'phone'), (1536, 864, 1.25, 'laptop'), (2560, 1440, 1, 'monitor')]:
        for option in ['D']:
            pg = page.open_site(b, 8841, W, H, S)
            pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})"); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000)
            pg.evaluate(OPEN, 's-foundry|2026-11-09'); pg.clock.run_for(1500)
            pg.evaluate(MOCK, option); pg.clock.run_for(800)
            if tag == 'phone': pg.set_viewport_size({'width': W, 'height': max(H, int(pg.evaluate(HEIGHT)))})
            pg.clock.run_for(600); pg.screenshot(path=f'/tmp/fmvp/battle-mvp-{option}-{tag}.png'); pg.close()
    b.close()
