"""Mockups 2 (her, 18 Dec 13:39), not code: Settings gear on the Timeline's line (R4s only) with the Level 6 ticks;
the timeline once DVL is ticked; "Predictions are open" in Eve of battle (and in dispatch too); Export readable.
    RENDER_USER_ID=... python3 tools/render/mockups/tyrant-level6-mock2.py OUT"""
import importlib, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import shoot
import page as page_module
from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
shoot.serve('/tmp/rb', 8817)
TICK = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5" fill="none" stroke="currentColor"'
        ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>')
GEAR = open(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'src', 'ui', 'shell.ts')).read().split("export const GEAR = ")[1].split(';\n')[0]
GEAR = ''.join(part.split("'")[1] for part in GEAR.split('+'))
STYLE = """
.mk-head { position: relative; z-index: 1000 !important; isolation: isolate; }
.mk-gear { background: none; border: 0; padding: 0; cursor: pointer; color: var(--text); font: inherit; }
.mk-gear svg { width: 1rem !important; height: 1rem !important; }
.mk-panel { position: absolute; z-index: 20; right: 0; top: 1.75rem; min-width: 13rem; padding: 0.875rem 1rem; border-radius: 0.875rem;
  background: rgb(16, 22, 40); border: 1px solid var(--glass-border); box-shadow: 0 0.75rem 2rem rgba(0,0,0,.45);
  text-transform: none; letter-spacing: 0; }
.mk-panel .ts-step-word { margin: 0 0 0.625rem; }
.mk-panel .mk-ticks { display: flex; flex-direction: column; gap: 0.625rem; }
.mk-panel .filter-check { font-size: 0.875rem; margin: 0 !important; padding: 0 !important; }
.mk-panel .filter-check[disabled] { opacity: .45; cursor: default; }
.mk-phone-head { display: flex !important; justify-content: flex-end; margin: 0 0 0.5rem !important; }
.ts-chestline + .mk-predline { margin-top: 0.375rem; }
.bt-map-frame > .bt-export-corner.mk-export { background: rgba(10, 14, 26, 0.72) !important; border-color: rgba(255,255,255,.18) !important;
  color: #fff !important; backdrop-filter: blur(6px); }
"""

def tick(label, on, enabled=True):
    return (f'<button type="button" role="checkbox" aria-checked="{"true" if on else "false"}" class="filter-check"'
            f'{"" if enabled else " disabled"}><span class="check-box">{TICK}</span>{label}</button>')

def open_at(b, when, w, h, s):
    os.environ['RENDER_TIME'] = when
    importlib.reload(page_module)
    pg = page_module.open_site(b, 8817, w, h, s)
    pg.evaluate("document.querySelector('.nav-tab[data-page=event]:not([data-event-pick=svs]):not([data-event-pick=hellfire])').click()")
    pg.clock.run_for(2000)
    pg.add_style_tag(content=STYLE)
    return pg

GEAR_BUTTON = f'<button type="button" class="ts-action mk-gear" aria-label="Settings">{GEAR}<span>Settings</span></button>'

def add_gear(pg, phone):
    if phone:
        pg.evaluate("""([gear]) => { const line = document.querySelector('.ts-line'); line.insertAdjacentHTML('beforebegin',
          '<div class="ts-colhead mk-phone-head mk-head">' + gear + '</div>'); }""", [GEAR_BUTTON])
    else:
        pg.evaluate("""([gear]) => { const head = document.querySelector('.ts-timeline-head'); head.classList.add('mk-head');
          head.style.display = 'flex'; head.style.justifyContent = 'space-between'; head.style.alignItems = 'center';
          head.insertAdjacentHTML('beforeend', gear); }""", [GEAR_BUTTON])

def predictions_line(pg, phase):
    line = ('<div class="ts-chestline mk-predline"><img src="./images/items/dragon-mark.png" alt="">'
            '<span><b class="ts-chest-word">PREDICTIONS</b> are open.</span></div>')
    pg.evaluate("""([phase, line]) => { const card = [...document.querySelectorAll('.ts-phase')].find(c => new RegExp(phase, 'i').test(c.querySelector('h3')?.textContent ?? ''));
      (card.querySelector('.ts-chestpart') ?? card).insertAdjacentHTML('beforeend', line); }""", [phase, line])

def settle(pg):
    # Every picture loaded before the shot.
    for _ in range(40):
        if pg.evaluate("[...document.images].filter(i => i.offsetParent).every(i => i.complete)"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(300)

def readable_export(pg):
    pg.evaluate("document.querySelectorAll('.bt-export-corner').forEach(b => b.classList.add('mk-export'))")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, w, h, s in [('laptop', 1864, 950, 1), ('phone', 384, 832, 2.8125)]:
        phone = screen == 'phone'
        # 1. Settings open: an R4 of DVL ticks DVL; the other alliances' ticks are theirs to set.
        pg = open_at(b, '2026-12-18T11:30:00Z', w, h, s)
        add_gear(pg, phone)
        pg.evaluate("""([panel]) => document.querySelector('.mk-head').insertAdjacentHTML('beforeend', panel)""",
                    ['<div class="mk-panel"><div class="ts-step-word">Level 6 reached</div><div class="mk-ticks">' +
                     tick('DVL', True) + tick('TOP', False, False) + tick('SKY', False, False) + '</div></div>'])
        settle(pg); pg.screenshot(path=f'{out}/{screen}-1-settings-open.png')
        pg.close()
        # 2. What everyone sees once DVL is ticked, with predictions open in Eve of battle; Export readable.
        pg = open_at(b, '2026-12-18T11:30:00Z', w, h, s)
        add_gear(pg, phone)
        pg.evaluate("""() => { const part = document.querySelector('.ts-chestpart');
          part.querySelector('.ts-chestline span').innerHTML = 'Open <b class="ts-chest-word">CHIEF CHESTS</b> only in TOP or SKY.';
          const speed = document.querySelector('img[src*=healing-speed]').getAttribute('src');
          const cost = document.querySelector('img[src*=healing-cost]').getAttribute('src');
          part.insertAdjacentHTML('beforeend', '<div class="ts-level-now"><strong>Level 6 reached in DVL</strong><div class="ts-level-buffs">' +
            '<b class="ts-lv-bonus"><img src="' + speed + '" alt="">+200%</b><b class="ts-lv-bonus"><img src="' + cost + '" alt="">\u221230%</b></div></div>'); }""")
        predictions_line(pg, 'Eve of battle')
        readable_export(pg)
        settle(pg); pg.screenshot(path=f'{out}/{screen}-2-level6-and-predictions-in-eve.png')
        if phone:
            pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.offsetParent && b.textContent.trim()==='Setups and map').click()")
            pg.clock.run_for(1500)
            readable_export(pg)
            pg.evaluate("document.querySelector('.bt-export-corner')?.scrollIntoView({block:'center'})")
            settle(pg); pg.screenshot(path=f'{out}/{screen}-4-export.png')
        pg.close()
        # 3. Predictions in both: from Combatant dispatch (seen on 17 Dec), the same one line.
        pg = open_at(b, '2026-12-17T10:00:00Z', w, h, s)
        add_gear(pg, phone)
        predictions_line(pg, 'Combatant dispatch')
        settle(pg); pg.screenshot(path=f'{out}/{screen}-3-predictions-in-dispatch.png')
        pg.close()
    b.close()
