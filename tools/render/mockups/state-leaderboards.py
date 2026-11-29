# State page, Leaderboards tab (Roxanne, 29 Nov: "in the state tab, leaderboards tab we will display our state
# leaderboards and during svs week we will have them side by side, I also want to filter them fast and see
# top20/top50/top100"). A mockup: our boards and the SvS opponent's side by side, 1252 standing in for the opponent.
# Real rows of 28 Nov from the database copy are in /tmp/lbmock/data.py (not committed).
import sys, json, os
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
sys.path.insert(0, '/tmp/lbmock')
import shoot, page
from data import OURS, THEIRS
from playwright.sync_api import sync_playwright
PREFS = {'categories': ['state','alliance','personal','deals'], 'hiddenEvents': [], 'followedScheduleIds': [], 'calendarView': 'month', 'timeMode': 'game', 'myAllianceId': 'dvl'}
MOCK = r"""
([ours, theirs]) => {
  const filters = window.__filters;
  const style = document.createElement('style');
  style.textContent = `
    .lb-controls { display: flex; align-items: center; gap: 16px; margin-left: auto; }
    .lb-top { display: inline-flex; align-items: baseline; gap: 12px; }
    .lb-top-word { font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--text-faint); }
    @media (max-width: 899px) { .lb-filter { display: none; } }
    .lb-page { display: block !important; padding-top: 0 !important; margin-top: 0 !important; max-width: none !important; }
    main.page[data-section="state"] > .section-nav { margin-bottom: 0 !important; padding-bottom: 4px !important; }
    .lb-sides { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; padding: 0 0 2px; }
    .lb-sides b { font-size: 20px; font-weight: 900; letter-spacing: .02em; }
    .lb-sides .us { color: #8EC5FF; } .lb-sides .them { color: #F2A0A0; }
    .lb-board { margin-top: 20px; }
    .lb-boards > .lb-board:first-child { margin-top: 0; }
    .lb-title { font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 4px; text-align: center; }
    .lb-board-sides { display: none; }
    /* A subtle tint of the page's own colour sets each board apart from the background (Roxanne, 29 Nov: "give them a
       tint different than the background, subtle so we can still read the numbers"). */
    .lb-board.glass { background: color-mix(in srgb, var(--section) 9%, var(--glass)); padding: 10px 10px 4px; }
    /* One line per rank for every board (Roxanne, 29 Nov: "the rank number is the utmost left, the player numbers have to
       be next to each other in the middle, and somehow we have to display the leaderboards that have millions or
       hundreds in the same way"): the rank, our picture, name and number, then their number, name and picture. */
    /* The rank small, right-aligned, a tiny space before the picture; the gap between the two numbers in the middle. */
    .lb-row { display: grid; grid-template-columns: 18px minmax(0, 1fr) minmax(0, 1fr); column-gap: 0; align-items: center; border-bottom: 1px solid rgba(255,255,255,.07); padding: 5px 0; }
    .lb-row .rank { font-size: 10px; line-height: 1; font-weight: 800; color: var(--text-faint); font-variant-numeric: tabular-nums; text-align: right; padding-right: 4px; align-self: center; }
    .lb-side.us { padding-right: 4px; } .lb-side.them { padding-left: 4px; }
    .lb-row.top3 .rank { color: #F4CF63; }
    .lb-side { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; column-gap: 6px; align-items: center; min-width: 0; }
    .lb-side.them { grid-template-columns: auto minmax(0, 1fr) 24px; text-align: right; }
    .lb-side .av { width: 24px; height: 24px; border-radius: 25%; background: rgba(255,255,255,.10); display: flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 800; color: var(--text-muted); }
    .lb-side .who { display: contents; }
    .lb-side .nm { font-size: 12.5px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .lb-side .pw { font-size: 12.5px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .lb-side.us .pw { color: #8EC5FF; } .lb-side.them .pw { color: #F2A0A0; }
    .lb-side.them .pw { order: 0; } .lb-side.them .nm { order: 1; } .lb-side.them .av { order: 2; }
    .lb-board-sides { padding-left: 18px; }
    @media (min-width: 900px) {
      .lb-page > .lb-sides { display: none; }
      /* Each board its own card, three to a row (Roxanne, 29 Nov: "i need them each to have a card on pc ... they
         don't read like 3 separate leaderboards right now"). */
      .lb-boards { display: grid; grid-template-columns: repeat(3, 460px); justify-content: center; gap: 24px; align-items: start; }

      .lb-board.glass { padding: 14px 16px 6px; }
      .lb-row:last-child { border-bottom: none; }
      .lb-boards > .lb-board, .lb-boards > .lb-board:first-child { margin-top: 0; }
      .lb-board-sides { display: flex; justify-content: space-between; margin-bottom: 2px; padding-left: 22px; }
      .lb-board-sides b { font-size: 18px; font-weight: 900; } .lb-board-sides .us { color: #8EC5FF; } .lb-board-sides .them { color: #F2A0A0; }
      .lb-row { grid-template-columns: 22px minmax(0, 1fr) minmax(0, 1fr); column-gap: 0; padding: 6px 0; }
      .lb-side.us { padding-right: 5px; } .lb-side.them { padding-left: 5px; }
      .lb-side { grid-template-columns: 28px minmax(0, 1fr) auto; column-gap: 8px; }
      .lb-side.them { grid-template-columns: auto minmax(0, 1fr) 28px; }
      .lb-side .av { width: 28px; height: 28px; font-size: 12px; }
      .lb-side .nm, .lb-side .pw { font-size: 13.5px; }
      .lb-row .rank { font-size: 11px; }
      .lb-side.alliance, .lb-side.them.alliance { grid-template-columns: minmax(0, 1fr); }
    }
    /* The wide screen: more boards to a row, inside the site's width (1950px). */
    @media (min-width: 1950px) {
      .lb-boards { grid-template-columns: repeat(${window.__wideCols}, ${window.__wideCols === 5 ? 362 : 456}px); }
    }
  `;
  // Only our state, outside SvS week (Roxanne, 29 Nov: "that means the card looks normal, and of course it's gonna take
  // less width"): one side per row, no state numbers over the boards, narrower cards.
  if (window.__single) style.textContent += `
    .lb-sides, .lb-board-sides { display: none !important; }
    .lb-row { grid-template-columns: 18px minmax(0, 1fr) !important; }
    .lb-side.us { padding-right: 0 !important; }
    /* Bigger on the phone when there is room (Roxanne, 29 Nov: "on mobile everything is too small, I think we can
       probably show full numbers when it's just 1 state"). */
    @media (max-width: 899px) {
      .lb-row { grid-template-columns: 22px minmax(0, 1fr) !important; padding: 7px 0 !important; }
      .lb-row .rank { font-size: 12px !important; }
      .lb-side { grid-template-columns: 30px minmax(0, 1fr) auto !important; column-gap: 10px !important; }
      .lb-side .av { width: 30px !important; height: 30px !important; font-size: 13px !important; }
      .lb-side .nm, .lb-side .pw { font-size: 15px !important; }
      .lb-title { font-size: 13px !important; }
    }
    @media (min-width: 900px) { .lb-row { grid-template-columns: 22px minmax(0, 1fr) !important; }
      .lb-boards { grid-template-columns: repeat(4, 340px) !important; } }
    @media (min-width: 1950px) { .lb-boards { grid-template-columns: repeat(5, 340px) !important; } }`;
  document.head.appendChild(style);
  // Boards written with B (Roxanne, 29 Nov: "Personal power and alliance power can be written with b"); every other board in full.
  // K, M and B, each number in its own unit (Roxanne, 29 Nov: "Use the k, m and b").
  const inUnits = n => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n);
  const inBillions = n => n >= 1e8 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n.toLocaleString('en-US');
  const letter = name => [...name.replace(/[^\p{L}\p{N}]/gu, '')][0] ?? '?';
  const side = (one, which, isAlliance, title) => `<div class="lb-side ${which}${isAlliance ? ' alliance' : ''}">` +
    (isAlliance ? '' : `<span class="av">${letter(one[0])}</span>`) +
    `<span class="who"><span class="nm">${one[0]}</span><span class="pw">${window.__single ? one[2].toLocaleString('en-US') : window.__unitBoards.includes(title) ? inUnits(one[2]) : window.__bBoards.includes(title) ? inBillions(one[2]) : one[2].toLocaleString('en-US')}</span></span></div>`;
  const board = title => {
    // Every board the same: the alliance boards show the alliance's badge where a player's picture goes
    // (Roxanne, 29 Nov: "the leaderboards will have the same format, with the pic and everything the same").
    const isAlliance = false;
    const rows = ours[title].slice(0, window.__count).map((one, i) => `<div class="lb-row${i < 3 ? ' top3' : ''}"><span class="rank">${i + 1}</span>` +
      `${side(one, 'us', isAlliance, title)}${window.__single ? '' : side(theirs[title][i], 'them', isAlliance, title)}</div>`).join('');
    const small = Math.max(...ours[title].map(one => one[2]), ...theirs[title].map(one => one[2])) < 1e6;
    return `<section class="lb-board glass${small ? ' small' : ''}"><div class="lb-title">${title}</div>` +
      '<div class="lb-board-sides"><b class="us">1458</b><b class="them">1252</b></div>' +
      `<div class="lb-list">${rows}</div></section>`;
  };
  const nav = document.querySelector('main.page > nav.section-nav') ;
  const tabs = '<div class="section-tabs"><button type="button" class="section-tab">Overview</button>' +
    '<button type="button" class="section-tab" aria-current="page">Leaderboards</button></div>';
  // How many entries every board shows, one choice for all of them (Roxanne, 29 Nov: "we're gonna select how many entries
  // we can see 10/20/50/75/100"; "the top20/50/100 apply to all of them at once"). The filter is the computer's only.
  const counts = [10, 20, 50, 75, 100].map(n => `<button type="button" class="pick-word${n === window.__count ? ' on' : ''}">${n}</button>`).join('');
  const controls = `<span class="lb-controls"><span class="lb-top"><span class="lb-top-word">Top</span>${counts}</span>` +
    `<span class="lb-filter">${filters}</span></span>`;
  const navHtml = `<nav class="section-nav" aria-label="State"><div class="section-side">${tabs}${controls}</div></nav>`;
  const main = document.querySelector('main.page');
  if (nav) nav.outerHTML = navHtml; else main.insertAdjacentHTML('afterbegin', navHtml);
  const body = '<div class="work-page lb-page"><div class="lb-sides"><b class="us">1458</b><b class="them">1252</b></div>' +
    '<div class="lb-boards">' + window.__boards.map(board).join('') + '</div></div>';
  main.querySelector('.work-page').outerHTML = body;
}
"""
BOARDS = os.environ.get('BOARDS', 'Personal Power,Alliance Power,Kill Count,Furnace Level,Exploration Stage,The Labyrinth').split(',')
B_BOARDS = os.environ.get('B_BOARDS', 'Personal Power,Alliance Power').split(',')
UNIT_BOARDS = os.environ.get('UNIT_BOARDS', '').split(',')
SINGLE = os.environ.get('SINGLE') == '1'
WIDE_COLS = int(os.environ.get('WIDE_COLS', '4'))
COUNT = int(os.environ.get('COUNT', '20'))
MEASURE = "() => document.documentElement.scrollHeight"
shoot.serve('/tmp/rb', 9051)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for (W, H, S, tag) in [(384, 832, 2.8125, 'phone'), (1536, 864, 1.25, 'laptop'), (2560, 1440, 1, 'monitor')]:
        pg = page.open_site(b, 9051, W, H, S)
        pg.evaluate(f"window.localStorage.setItem('stateHub.preferences', {json.dumps(json.dumps(PREFS))})"); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(1500)
        pg.evaluate("() => { const f = document.querySelector('.filters-button'); window.__filters = f ? f.outerHTML : ''; }")
        page.click(pg, '[data-page="state"]'); pg.clock.run_for(1500)
        pg.evaluate("v => { window.__bBoards = v[0]; window.__boards = v[1]; window.__count = v[2]; window.__unitBoards = v[3]; window.__wideCols = v[4]; window.__single = v[5]; }", [B_BOARDS, BOARDS, COUNT, UNIT_BOARDS, WIDE_COLS, SINGLE])
        pg.evaluate(MOCK, [OURS, THEIRS]); pg.clock.run_for(500)
        # The tabs and the filters row line up with the boards (Roxanne, 29 Nov: "I don't like that the filters row is
        # further than the tables in the right").
        pg.evaluate("""() => { if (innerWidth < 900) return; const g = document.querySelector('.lb-boards'), cards = g.querySelectorAll('.lb-board');
          const left = cards[0].getBoundingClientRect().left, right = Math.max(...Array.from(cards).map(c => c.getBoundingClientRect().right));
          const nav = document.querySelector('main.page > nav.section-nav'); const r = nav.getBoundingClientRect();
          nav.style.marginLeft = (left - r.left) + 'px'; nav.style.marginRight = (r.right - right) + 'px'; }"""); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/lbmock/lb{os.environ.get("SUF", "")}-{tag}.png')
        if tag != 'phone':
            pg.evaluate("() => document.querySelectorAll('.lb-board')[3].scrollIntoView({block: 'start'})"); pg.clock.run_for(400)
            pg.screenshot(path=f'/tmp/lbmock/lb{os.environ.get("SUF", "")}-{tag}-small.png')
        else:
            pg.evaluate("() => { const b = document.querySelectorAll('.lb-board')[2]; window.scrollTo(0, b.getBoundingClientRect().top + scrollY - 110); }"); pg.clock.run_for(400)
            pg.screenshot(path=f'/tmp/lbmock/lb{os.environ.get("SUF", "")}-{tag}-small.png')
            pg.evaluate("() => window.scrollTo(0, 0)")
        if tag == 'phone':
            h = pg.evaluate(MEASURE); pg.set_viewport_size({'width': W, 'height': int(h)}); pg.clock.run_for(400)
            pg.screenshot(path=f'/tmp/lbmock/lb{os.environ.get("SUF", "")}-{tag}-whole.png')
        pg.close()
    b.close()
