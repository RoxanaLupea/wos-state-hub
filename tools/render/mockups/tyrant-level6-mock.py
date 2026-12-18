"""Mockups (not code): Level 6 tick per alliance (on Line-up or on the timeline), what everyone then sees, and the
Championship Prediction inside Combatant dispatch. Usage: RENDER_USER_ID=... python3 tyrant_mock.py OUT"""
import sys
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
import shoot
from page import open_site
from playwright.sync_api import sync_playwright

out = sys.argv[1]
shoot.serve('/tmp/rb', 8816)
TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
STYLE = """
.mk-lv6 { display:flex; align-items:center; gap:.5rem; margin:.25rem 0 .5rem; }
.mk-lv6 img { width:1.5rem; height:1.5rem; }
.mk-ticks { display:flex; flex-wrap:wrap; gap:.5rem 1rem; margin-top:.625rem; }
.mk-ticks .ts-step-word { width:100%; margin:0; }
.mk-reached { display:flex; align-items:center; gap:.375rem .75rem; flex-wrap:wrap; margin-top:.5rem; font-size:.8125rem; }
.mk-reached strong { color: var(--section); }
.mk-pred { margin-top:.75rem; }
.mk-pred .ts-trivia { display:none; }
.mk-pred summary { list-style:none; cursor:pointer; }
.mk-pred summary::-webkit-details-marker { display:none; }
.mk-pred .ts-trivia-title { margin-top:.5rem !important; }
.mk-pred .ts-bet { margin-bottom:0; }
.mk-pred details.ts-part { margin:0 !important; padding:0 !important; border:0 !important; }
.mk-pred .ts-trivia-title img { width:1.125rem !important; height:1.125rem !important; }
.mk-pred details[open] .ts-trivia { display:block; }
"""

def tick(label, on, img=''):
    return (f'<button type="button" role="checkbox" aria-checked="{"true" if on else "false"}" class="filter-check">'
            f'<span class="check-box">{TICK}</span>{img}{label}</button>')

def go_tyrant(pg):
    pg.evaluate("document.querySelector('.nav-tab[data-page=event]:not([data-event-pick=svs]):not([data-event-pick=hellfire])').click()")
    pg.clock.run_for(2000)
    pg.add_style_tag(content=STYLE)

def tab(pg, name):
    pg.evaluate(f"[...document.querySelectorAll('button')].find(b=>b.offsetParent && b.textContent.trim()==={name!r}).click()")
    pg.clock.run_for(1500)

CHEST = '<img src="./images/items/chief-chest.png" alt="">'
LEVEL6 = ('<b class="ts-lv-bonus"><img src="./images/her-pictures/frostdragon-tyrant/healing-speed.png" alt="">+200%</b>'
          '<b class="ts-lv-bonus"><img src="./images/her-pictures/frostdragon-tyrant/healing-cost.png" alt="">\u221230%</b>')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, w, h, s in [('laptop', 1864, 950, 1), ('phone', 384, 832, 2.8125)]:
        pg = open_site(b, 8816, w, h, s)
        go_tyrant(pg)
        # The level pictures the timeline already uses, so the mockup shows the same ones.
        speed = pg.evaluate("document.querySelector('img[src*=healing-speed]')?.getAttribute('src') ?? ''")
        cost = pg.evaluate("document.querySelector('img[src*=healing-cost]')?.getAttribute('src') ?? ''")
        level6 = LEVEL6.replace('./images/her-pictures/frostdragon-tyrant/healing-speed.png', speed).replace('./images/her-pictures/frostdragon-tyrant/healing-cost.png', cost)
        # B: the ticks on the timeline, in the chests part (that alliance's R4s and R5s tick their own).
        pg.evaluate("""([ticks]) => { const part = document.querySelector('.ts-chestpart');
          part.querySelector('.ts-chestline span').innerHTML = 'Open <b class="ts-chest-word">CHIEF CHESTS</b> only in TOP or SKY.';
          part.insertAdjacentHTML('beforeend', ticks); }""",
                    [f'<div class="mk-ticks"><div class="ts-step-word">Level 6 reached</div>{tick("DVL", True)}{tick("TOP", False)}{tick("SKY", False)}</div>'])
        if screen == 'phone':
            pg.evaluate("document.querySelector('.ts-chestpart').scrollIntoView({block:'center'})")
        pg.screenshot(path=f'{out}/{screen}-B-ticks-on-timeline.png')
        # What everyone sees once DVL is ticked: the chests go to the others, and DVL's level 6 with what it gives.
        pg.evaluate("""([reached]) => { const part = document.querySelector('.ts-chestpart');
          part.querySelector('.mk-ticks').remove(); part.insertAdjacentHTML('beforeend', reached); }""",
                    [f'<div class="ts-level-now"><strong>Level 6 reached in DVL</strong><div class="ts-level-buffs">{level6}</div></div>'])
        pg.screenshot(path=f'{out}/{screen}-result-timeline.png')
        # A: the tick on each alliance's card on Line-up.
        tab(pg, 'Line-up')
        if screen == 'phone':
            pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent && b.textContent.trim()==='Line-up')[1]?.click()")
            pg.clock.run_for(1500)
        pg.evaluate("""([on, off]) => document.querySelectorAll('.tr-alliance').forEach(card => {
          const tag = card.querySelector('.tr-tag').textContent.trim();
          card.querySelector('.tr-title').insertAdjacentHTML('afterend', '<div class="mk-lv6">' + (tag === 'DVL' ? on : off) + '</div>'); })""",
                    [tick('Level 6 reached', True, CHEST), tick('Level 6 reached', False, CHEST)])
        pg.screenshot(path=f'{out}/{screen}-A-tick-on-lineup.png')
        pg.close()
        # The Championship Prediction inside Combatant dispatch, seen during dispatch (17 Dec).
        import os
        os.environ['RENDER_TIME'] = '2026-12-17T10:00:00Z'
        import importlib, page as page_module
        importlib.reload(page_module)
        pg = page_module.open_site(b, 8816, w, h, s)
        go_tyrant(pg)
        tab(pg, 'Info')
        pred = pg.evaluate("[...document.querySelectorAll('.ts-info')].find(c=>/Championship Prediction/.test(c.querySelector('h3')?.textContent))?.innerHTML.replace(/<h3>.*?<\\/h3>/,'') ?? ''")
        tab(pg, 'Overview')
        pg.add_style_tag(content=STYLE)
        pg.evaluate("""([pred]) => { const card = [...document.querySelectorAll('.ts-phase')].find(c=>/Combatant dispatch/i.test(c.querySelector('h3')?.textContent ?? ''));
          const box = document.createElement('div'); box.className = 'mk-pred'; box.innerHTML = pred;
          const title = box.querySelector('.ts-part-title'); title.textContent = 'Championship prediction';
          title.classList.add('ts-chest-word');
          const trivia = box.querySelector('.ts-trivia-title'); const list = box.querySelector('.ts-trivia');
          const fold = document.createElement('details'); fold.className = 'ts-part'; fold.innerHTML = '<summary></summary>';
          fold.querySelector('summary').appendChild(trivia); fold.appendChild(list); box.appendChild(fold);
          card.appendChild(box); }""", [pred])
        if screen == 'phone':
            pg.evaluate("document.querySelector('.mk-pred').scrollIntoView({block:'center'})")
        pg.screenshot(path=f'{out}/{screen}-prediction-in-dispatch.png')
        pg.close()
        os.environ['RENDER_TIME'] = '2026-12-18T11:30:00Z'; importlib.reload(page_module)
    b.close()
