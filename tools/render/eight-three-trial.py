"""Renders the calendar, the Transfers Timeline and Invites on Roxanne's 8 + 3 split (7 Dec): 11 grid columns, 8 for the
main area and 3 for the side panel, between two edges of 5.5rem that hold the arrows and the way-back tab. The columns are drawn on top, numbered: 1-8 the main area, 9-11 the side panel, ½ the edges. One picture per page and screen.
Underneath, still assumptions to decide: sizes grow from her laptop at 125%, no maximum width (frame-trial.py).

Usage: python3 tools/render/eight-three-trial.py BUILD_FOLDER OUT [PAGES] [SCREENS]  (names, comma separated)
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))
import shoot
from page import open_site, click
from playwright.sync_api import sync_playwright

build, out = sys.argv[1], sys.argv[2]
only_pages = sys.argv[3].split(',') if len(sys.argv) > 3 else None
only_screens = sys.argv[4].split(',') if len(sys.argv) > 4 else None
os.makedirs(out, exist_ok=True)
SCREENS = [('phone', 384, 832, 2.8125), ('laptop-125', 1480, 740, 1.25), ('laptop-100', 1864, 950, 1), ('monitor', 2480, 1300, 1)]
PAGES = [('calendar', None, None), ('timeline', 'transfers', 'timeline'), ('invites', 'transfers', 'invites'),
         ('season', 'fortress', 'season')]
# Fortress Season and Rewards as one page (her, 7 Dec: "merge the season with the season rewards, left and right, 6+5,
# or 7+4"): SPLIT is how many of the 11 columns Season takes; Rewards takes the rest, 1rem apart. Reward names are not
# shown (her, 7 Dec), only the tiles.
SPLIT = float(os.environ.get('SPLIT', '7'))  # her, 7 Dec: 6.5 tried, then the totals narrower
SPLIT_NAME = ('%g' % SPLIT)
EDITING = os.environ.get('EDITING', '')  # '' viewing, 'paint' the built editing (23 Nov), 'dropdowns'
BASE = """
@media (min-width: 1000px) { html { font-size: min(calc(100vw / 92.5), calc(100vh / 46.25)); } }
html body .app, html body .work-page, html body .inv.work-page:not(.in-card *), html body .pp:where(:not(.in-card)) { max-width: none !important; }
html body .work-page, html body .inv.work-page:not(.in-card *) { margin-left: 0 !important; margin-right: 0 !important; }
html body .inv.work-page.inset:not(.in-card *) { padding-left: 0 !important; padding-right: 0 !important; }
@media (min-width: 1000px) {
  html body .side-column { flex-basis: 27.5rem !important; max-width: 27.5rem !important; }
  html body .inv .two:not(.in-card *) { grid-template-columns: minmax(0, 1fr) 27.5rem !important; column-gap: 1rem !important; }
  html body .predictions-page > .prediction-dates { margin: 0 !important; }
}
"""
# The edges are a size token, 5.5rem: room for the arrow and the longest way-back tab ("Phase 4") with 1rem around it.
# The 11 columns and their 10 gaps share what is left: 8 for the main area, 3 for the side panel.
# How big everything is (7 Dec, to decide): SIZES=grow (from her laptop at 125%) or fixed (stays at the 125% size);
# MAX=none or a width in px where the frame stops growing (an example, not a decision).
SIZES = os.environ.get('SIZES', 'grow')
MAX = os.environ.get('MAX', 'none')
FRAME = '100vw' if MAX == 'none' else f'min(100vw, {MAX}px)'
EDGE = '5.5rem'
COLUMN = f'(({FRAME} - 11rem - 10rem) / 11)'
SIDE = f'calc({COLUMN} * 3 + 2rem)'
SEASON = f'calc({COLUMN} * {SPLIT} + {SPLIT - 1}rem)'
REWARDS = f'calc({COLUMN} * {11 - SPLIT} + {10 - SPLIT}rem)'
MAIN = f'calc({COLUMN} * 8 + 7rem)'
# The top bar's content: 'columns' runs from column 1 to column 11; 'full' runs to 1.5rem from the window's edges.
TOP_BAR = os.environ.get('TOP_BAR', 'full')  # her choice, 7 Dec: full width
TOP_BAR_PADDING = EDGE if TOP_BAR == 'columns' else '1.5rem'
# The Timeline: 5 dates over columns 2-10 with a full column fading each side (her choice), or 6 over columns 1-10
# with half a column each side (DATES=6, to compare the fade).
DATES = int(os.environ.get('DATES', '6'))  # her choice, 7 Dec: 6 with the even fade
DATE_PEEK = f'calc({COLUMN} + 1rem)' if DATES == 5 else f'calc(({COLUMN} + 1rem) / 2)'
STEPS = [i / 8 for i in range(9)]
FADE_IN = ', '.join(f'rgba(0, 0, 0, {x ** 2.2:.3f}) calc(var(--date-sliver) * {x:.3f})' for x in STEPS)
FADE_OUT = ', '.join(f'rgba(0, 0, 0, {x ** 2.2:.3f}) calc(100% - var(--date-sliver) * {x:.3f})' for x in reversed(STEPS))
# These two are put into TRIAL as they are, so their braces are single.
SIZE_RULE = ''
if SIZES == 'fixed':
    SIZE_RULE = 'html { font-size: 16px !important; }'
elif MAX != 'none':
    SIZE_RULE = 'html { font-size: min(calc(100vw / 92.5), calc(100vh / 46.25), %.3fpx) !important; }' % (int(MAX) / 92.5)
FRAME_RULE = '' if MAX == 'none' else 'html body .app { max-width: %spx !important; margin: 0 auto !important; }' % MAX
TRIAL = BASE + f"""
@media (min-width: 1000px) {{
  {SIZE_RULE}
  {FRAME_RULE}
  html body .app {{ padding-left: 0 !important; padding-right: 0 !important; }}
  html body .app > .top-bar, html body .app > main.page {{ padding-left: {EDGE} !important; padding-right: {EDGE} !important; box-sizing: border-box; }}
  html body .app > .top-bar {{ margin-left: 0 !important; margin-right: 0 !important; padding-left: {TOP_BAR_PADDING} !important; padding-right: {TOP_BAR_PADDING} !important; }}
  /* Her points of 7 Dec: the page arrows sit in the edges, centred in them and on the window's height; the calendar's
     filters and the Invites lists end on column 8; the Timeline shows 5 dates over columns 2-10, and the dates either side
     peek in over one full column each and fade across it. */
  html body .step-controls > :first-child, html body .step-controls > :last-child {{ position: fixed !important; top: 50%; transform: translate(-50%, -50%); z-index: 30; }}
  html body .step-controls > :first-child {{ left: calc(50vw - {FRAME} / 2 + {EDGE} / 2); }}
  html body .step-controls > :last-child {{ left: calc(50vw + {FRAME} / 2 - {EDGE} / 2); }}
  html body .toolbar {{ width: {MAIN} !important; max-width: {MAIN} !important; box-sizing: border-box; }}
  html body .inv .lists:not(.in-card *) {{ margin-right: -6px !important; }}
  html body .predictions-page {{ --date-peek: {DATE_PEEK} !important; }}
  /* An even-looking fade: opacity on a curve (x^2.2), so each step looks as much fainter as the last; a straight
     line reads as fully visible until the last step on the dark background. */
  html body .prediction-dates.can-left {{ -webkit-mask-image: linear-gradient(to right, {FADE_IN}) !important; mask-image: linear-gradient(to right, {FADE_IN}) !important; }}
  html body .prediction-dates.can-right {{ -webkit-mask-image: linear-gradient(to left, {FADE_IN}) !important; mask-image: linear-gradient(to left, {FADE_IN}) !important; }}
  html body .prediction-dates.can-left.can-right {{ -webkit-mask-image: linear-gradient(to right, {FADE_IN}, {FADE_OUT}) !important; mask-image: linear-gradient(to right, {FADE_IN}, {FADE_OUT}) !important; }}
  /* The arrow suggestion (7 Dec): a round button in the date tab's style, its fill in the page's colour and the arrow
     in the tab's ink, as tall as the date tab reads plus a little. */
  html body .step-arrow {{ width: 2.25rem !important; height: 2.25rem !important; border-radius: 50% !important; border: none !important;
    background: linear-gradient(180deg, color-mix(in srgb, var(--event-mark, var(--section)) 86%, white 14%),
      color-mix(in srgb, var(--event-mark, var(--section)) 88%, black 12%)) !important;
    box-shadow: 0 0.375rem 1.125rem rgba(0, 0, 0, 0.35) !important; }}
  html body .step-arrow svg {{ width: 1.25rem !important; height: 1.25rem !important; filter: none !important; }}
  html body .step-arrow svg * {{ stroke: var(--tab-ink, var(--event-ink, #10131c)) !important; stroke-width: 2.6 !important; }}
  /* Her points (7 Dec): the arrow is clickable well beyond its circle, the edge's full width and about twice the
     circle's height; the way-back tab has one size, not fitted to its text, and keeps clear of the arrow's area. */
  html body .step-arrow {{ position: relative; overflow: visible !important; }}
  html body .step-arrow::after {{ content: ''; position: absolute; inset: -1rem -1.625rem; }}
  html body .prediction-side .next-transfer-tab, html body .fort-phase-side .next-transfer-tab {{ width: 4.5rem !important;
    min-height: 1.875rem; padding: 0 !important; justify-content: center; top: calc(100% + 1.25rem) !important; }}
  /* Point 2 (7 Dec, being tried): the title starts at column 1, buttons end where the area they act on ends. */
  html body .inv .lhead .step-head {{ order: 0 !important; margin: 0 !important; }}
  html body .inv .lhead .tops {{ order: 1 !important; margin-left: auto !important; }}
  /* Invites, her way (7 Dec, a mockup): only the line under a list's name runs the full width, the rest is padded by
     1rem; one view for a row, in her order: name and ID with copy, contact, troop types, leaderboards, power, status.
     No FC. The state sits under the ID for now ("i need to see the row to be able to tell"). */
  html body:not(#none):not(#none) .inv .il:not(.in-card *) > h2 {{ padding-left: 1rem !important; padding-right: 1rem !important; }}
  html body:not(#none):not(#none) .inv .il:not(.in-card *) > h2 .view-icons {{ display: none !important; }}
  html body:not(#none):not(#none) .inv .il:not(.in-card *) > .ic {{ margin: 0 !important; display: grid !important; justify-content: space-between !important;
    grid-template-columns: 13rem 4.5rem 9.75rem 14rem 4.5rem 7.25rem !important; padding-left: 1rem !important; padding-right: 1rem !important;
    grid-template-areas: "player pw troops vals con st" !important; align-items: center !important; column-gap: 0.75rem !important;
    min-height: 0 !important; padding-top: 0.375rem !important; padding-bottom: 0.375rem !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .grp {{ display: none !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .av {{ grid-area: av !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > * {{ margin: 0 !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .who {{ grid-area: who !important; justify-self: stretch !important; text-align: left !important; min-width: 0; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .who .pw {{ display: none !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .cfc, html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .cn, html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .cstc {{ display: none !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .side, html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .line2 {{ display: contents !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .side > .con {{ grid-area: con !important; justify-self: start !important; position: static !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .side > :not(.con) {{ grid-area: st !important; justify-self: center !important; position: static !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .line2 > .troops {{ grid-area: troops !important; display: flex !important; gap: 0.375rem !important;
    width: auto !important; margin: 0 !important; position: static !important; justify-self: start !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .line2 > .troops > * {{ margin: 0 !important; position: relative !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .line2 > .vals {{ grid-area: vals !important; display: grid !important; grid-template-columns: repeat(3, 1fr) !important;
    width: 100% !important; justify-self: stretch !important; margin: 0 !important; position: static !important; text-align: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .cpw {{ grid-area: pw !important; display: block !important; text-align: right !important; }}
  html body:not(#none):not(#none) .inv .lists:not(.in-card *) {{ margin: 0 !important; padding: 0.5rem 0 1rem !important; }}
  html body:not(#none):not(#none) .inv .lhead:not(.in-card *) {{ padding-right: 1rem !important; }}
  /* Invites, her way (7 Dec, a mockup): the lists' heads are the Timeline's head band in each list's colour, with the
     column names in it; Add and Edit in the tabs row; the side card rebuilt in her order (SIDE_CARD below). */
  html body:not(#none):not(#none) .inv .lhead:not(.in-card *) {{ display: none !important; }}
  html body:not(#none):not(#none) .inv .lists:not(.in-card *) {{ padding-top: 0 !important; overflow: hidden auto; }}
  html body:not(#none):not(#none) .inv .il:not(.in-card *) > h2 {{ display: block !important; margin: 0 !important; padding: 0.375rem 1rem 0.1875rem !important;
    border: none !important; color: #1b1a22 !important; text-align: center;
    background: linear-gradient(180deg, color-mix(in srgb, var(--lc) 86%, white 14%), color-mix(in srgb, var(--lc) 88%, black 12%)) !important; }}
  html body:not(#none):not(#none) .inv .il:not(.in-card *) {{ overflow: hidden; margin: 0 0 1rem !important; padding: 0 !important;
    background: var(--glass) !important; border: 1px solid var(--glass-border) !important; border-radius: var(--radius) !important;
    box-shadow: var(--glass-shadow) !important; backdrop-filter: var(--blur) !important; -webkit-backdrop-filter: var(--blur) !important; }}
  html body:not(#none):not(#none) .inv .il:not(.in-card *) > h2 > span:first-child {{ display: block !important; width: 100% !important; text-align: center !important; color: #1b1a22 !important; font-size: 0.875rem; letter-spacing: 0.08em; line-height: 1; }}
  html body:not(#none):not(#none) .inv .il > h2 .band-cols {{ display: grid; grid-template-columns: 13rem 4.5rem 9.75rem 14rem 4.5rem 7.25rem; justify-content: space-between;
    column-gap: 0.75rem; margin-top: 0.3125rem; line-height: 1; font-size: 0.6875rem; font-weight: 800; letter-spacing: 0.06em; color: rgba(27, 26, 34, 0.72); text-transform: uppercase; }}
  html body:not(#none):not(#none) .inv .il > h2 .band-cols .three {{ display: grid; grid-template-columns: repeat(3, 1fr); }}
  html body:not(#none):not(#none) .inv .il > h2 .band-cols > span {{ text-align: center !important; }}
  html body:not(#none):not(#none) .inv .il > h2 .band-cols > .three > span {{ text-align: center; }}
  html body:not(#none):not(#none) .inv .il > h2 .band-cols > span:nth-child(7) {{ text-align: center; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .vals > div {{ text-align: center !important; justify-self: stretch !important; min-width: 0; }}
  html body:not(#none):not(#none) .inv .lists:not(.in-card *) {{ scrollbar-gutter: auto !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .vals i {{ display: none !important; }}
  /* The tabs row is the calendar toolbar's height, its items centred in it, so buttons and panels sit at the same
     height on every page (her, 7 Dec). */
  html body .section-side {{ min-height: 2.75rem !important; height: 2.75rem !important; align-items: center !important; margin-bottom: 0 !important; }}
  html body .section-nav {{ margin-bottom: 0 !important; }}
  /* The page tabs higher on every page (her, 7 Dec): their row right under the top bar, as tall as a tab. */
  html body .app {{ row-gap: 0 !important; }}
  html body .app > main.page {{ padding-top: 0 !important; margin-top: 0 !important; }}
  html body .section-nav {{ margin-top: 0 !important; padding-top: 0 !important; }}
  html body .section-side {{ min-height: 2.25rem !important; height: 2.25rem !important; }}
  html body .inv .two:not(.in-card *) {{ margin-top: 0 !important; }}
  html body .section-side .tops {{ margin-left: auto; margin-right: calc({SIDE} + 1rem); display: inline-flex; gap: 0.75rem; }}
  /* One size and one spacing for every control in the row under the top bar, on every page: the calendar's (her, 7 Dec). */
  html body .toolbar {{ align-items: center !important; height: 2.75rem !important; min-height: 2.75rem !important; box-sizing: border-box; padding-top: 0 !important; padding-bottom: 0 !important; }}
  /* The page's title in the row is written like the open tab (her, 7 Dec: "the December is much bigger than the tabs and
     very different"): the tabs' type, in the section's colour. */
  html body .toolbar .period-title {{ font-size: 0.875rem !important; font-weight: 800 !important; text-transform: uppercase !important;
    letter-spacing: 0.07em !important; color: var(--section) !important; line-height: 1 !important; }}
  html body .toolbar .view-icon {{ height: 2rem !important; padding-top: 0 !important; padding-bottom: 0 !important; display: inline-flex !important; align-items: center !important; }}
  html body .toolbar .quiet-button, html body .toolbar .time-word, html body .section-side .tops .edit-button, html body .fp-head .edit-button, html body .section-side .filter-check,
  html body .section-side .segmented {{ height: 2rem !important; min-height: 2rem !important; font-size: 0.9375rem !important; font-weight: 800 !important;
    display: inline-flex !important; align-items: center !important; box-sizing: border-box !important; }}
  html body .section-side .segmented > button {{ height: 100% !important; font-size: 0.9375rem !important; font-weight: 800 !important; padding: 0 0.75rem !important; }}
  html body .section-side, html body .section-side > :not(.section-tabs), html body .toolbar, html body .toolbar > * {{ column-gap: 0.75rem !important; }}
  html body .section-side .tops + * {{ margin-left: 0 !important; }}
  /* The side card. */
  html body:not(#none):not(#none) .inv .tstat {{ text-align: center; }}
  html body:not(#none):not(#none) .inv .tstat h3, html body:not(#none):not(#none) .inv .tstat .gcp i,
  html body:not(#none):not(#none) .inv .tstat .mgr-label, html body:not(#none):not(#none) .inv .tstat .sc .words {{ color: var(--card-label) !important; }}
  html body:not(#none):not(#none) .inv .tstat .cd-date {{ font-size: 1rem; font-weight: 700; margin-top: 0.125rem; color: var(--text, #e8ecf4); }}
  html body:not(#none):not(#none) .inv .tstat .mgr-row {{ display: flex; justify-content: center; align-items: center; gap: 0.875rem; margin: 1.25rem auto 0; width: max-content; }}
  html body:not(#none):not(#none) .inv .tstat .mgr-row .mgr-line {{ align-items: center !important; }}
  html body:not(#none):not(#none) .inv .tstat .mgr-label {{ font-size: 0.75rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; text-align: right; line-height: 1.25; }}
  html body:not(#none):not(#none) .inv .tstat .mgr-row .mgr-line {{ margin: 0 !important; }}
  html body:not(#none):not(#none) .inv .tstat .tgc {{ display: grid; grid-template-columns: repeat(3, 1fr); margin: 1.25rem 0 0; }}
  html body:not(#none):not(#none) .inv .tstat .tgc > div {{ display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }}
  html body:not(#none):not(#none) .inv .tstat .tgc i {{ font-style: normal; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--card-label); }}
  html body:not(#none):not(#none) .inv .tstat .tgc b {{ font-size: 1.125rem; white-space: nowrap; }}
  html body:not(#none):not(#none) .inv .tstat .tgc + h3 {{ margin-top: 1.5rem !important; }}
  html body:not(#none):not(#none) .inv .tstat .pl {{ justify-content: center !important; }}
  html body:not(#none):not(#none) .inv .tstat .sg {{ display: grid !important; grid-template-columns: repeat(3, 1fr) !important; justify-items: center; row-gap: 1rem !important; }}
  html body:not(#none):not(#none) .inv .tstat .sc {{ display: flex !important; flex-direction: column !important; align-items: center !important; gap: 0.25rem; }}
  html body:not(#none):not(#none) .inv .tstat .sc > b {{ order: 2; color: var(--text, #e8ecf4) !important; font-size: 1.5rem; }}
  html body:not(#none):not(#none) .inv .tstat .sc > .stc {{ order: 1; }}
  /* Every column centred, the head's names and the rows' values alike (her, 7 Dec). */
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .who {{ justify-self: center !important; text-align: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .who > * {{ justify-content: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .side > .con {{ justify-self: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .line2 > .troops {{ justify-self: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .cpw {{ justify-self: center !important; text-align: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .av {{ justify-self: center !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) > .player {{ grid-area: player; justify-self: stretch; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: 0.625rem; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .player > .who {{ text-align: left !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .player > .who > * {{ justify-content: flex-start !important; }}
  html body:not(#none):not(#none) .inv .ic:not(.in-card *) .player > .copy-p {{ align-self: center; margin: 0 !important; }}
  /* Ordinary's band in the Fortress purple, with white text (her, 7 Dec). */
  html body:not(#none):not(#none) .inv .il[data-invite-list="ordinary"] > h2 {{ background: linear-gradient(180deg, #615999, #504887) !important; }}
  html body:not(#none):not(#none) .inv .il[data-invite-list="ordinary"] > h2 > span:first-child {{ color: #fff !important; }}
  html body:not(#none):not(#none) .inv .il[data-invite-list="ordinary"] > h2 .band-cols {{ color: rgba(255, 255, 255, 0.78) !important; }}
  html body:not(#none):not(#none) .inv .il[data-invite-list="open"] > h2 {{ background: linear-gradient(180deg, #4a72ad, #3b6198) !important; }}
  html body:not(#none):not(#none) .inv .il[data-invite-list="open"] > h2 > span:first-child {{ color: #fff !important; }}
  html body:not(#none):not(#none) .inv .il[data-invite-list="open"] > h2 .band-cols {{ color: rgba(255, 255, 255, 0.78) !important; }}
  html body:not(#none):not(#none) .inv .tstat .pc em {{ color: var(--text, #e8ecf4) !important; opacity: 0.85; font-weight: 700; }}
  html body .date-block {{ flex-basis: calc((100cqw - 2 * var(--date-peek) - {DATES - 1} * var(--date-gap)) / {DATES}) !important; }}
  html body .side-column {{ flex-basis: {SIDE} !important; max-width: {SIDE} !important; }}
  html body .calendar-layout {{ gap: 1rem !important; }}
  html body .inv .two:not(.in-card *) {{ grid-template-columns: minmax(0, 1fr) {SIDE} !important; column-gap: 1rem !important; }}
  /* Fortress Season and Rewards on one page (her, 7 Dec): a planning tool. Two panels a side, Fortresses in the
     Fortress purple and Strongholds in gold, each headed by the Invites band (name, then the column names); no dates and
     no other text; the building and alliance columns only as wide as their words, the alliances centred. */
  html body .season-merge {{ display: grid; grid-template-columns: {SEASON} minmax(0, 1fr); grid-template-rows: 2.75rem minmax(0, 1fr);
    column-gap: 1rem; align-items: start; flex: 1 1 auto; min-height: 0; margin-top: 0; }}
  /* The second row (her, 7 Dec): each area's title, written like the tabs, its buttons ending where the area ends. */
  html body .fp-head {{ height: 2.75rem; display: flex; align-items: center; gap: 0.75rem; padding-left: 1rem; box-sizing: border-box; }}
  html body .fp-head .fp-title {{ margin: 0; white-space: nowrap; flex: none; }}
  html body .fp-head .fp-button:first-of-type {{ margin-left: auto; }}
  html body .fp-head > .edit-button:only-of-type {{ margin-left: auto; }}
  /* The plan in use: the pin, clearly, and white; the plan on screen: the open tab's colour and line. */
  html body .fp-plans .fp-in-use {{ color: var(--text) !important; }}
  html body .fp-plans {{ --event-color: var(--section); margin-left: 1.5rem; height: 2rem; padding: 0.1875rem !important; box-sizing: border-box; }}
  html body .fp-plans button {{ min-height: 0 !important; height: 100%; padding: 0 0.5rem !important; font-size: 0.9375rem !important; font-weight: 800 !important;
    display: inline-flex; align-items: center; gap: 0.25rem; border-radius: 0.625rem !important; }}
  html body .fp-plans button[aria-pressed="true"] {{ background: var(--section) !important; color: var(--accent-ink, #10131c) !important; box-shadow: none !important; }}
  html body .fp-plans .pin-icon {{ width: 1rem; height: 1rem; }}
  html body .fp-head .fp-button {{ flex: none; }}
  html body .fp-head .fp-plans {{ flex: none; margin-left: 0.75rem; }}
  html body .fp-head .fp-save {{ background: var(--section) !important; border-radius: 999px !important; padding: 0 1rem !important; }}
  html body .fp-head .fp-save .words {{ color: #10131c !important; -webkit-text-fill-color: #10131c !important; background: none !important; }}
  html body .fp-plans .section-tab[aria-current="page"] {{ border-bottom: 0.125rem solid var(--section) !important; }}
  html body .section-tab {{ border-bottom-width: 0.125rem !important; }}
  html body .edit-button .edit-icon {{ width: 1.125rem !important; height: 1.125rem !important; }}
  html body .fp-plans .fp-in-use .pin-icon {{ width: 1rem !important; height: 1rem !important; opacity: 1 !important; }}
  html body .fp-plans {{ margin: 0 0 0 1.5rem !important; padding: 0 !important; gap: 1.25rem !important; }}
  html body .fp-plans .section-tab {{ display: inline-flex; align-items: center; gap: 0.25rem; }}
  html body .fp-plans .pin-icon {{ width: 0.875rem; height: 0.875rem; }}
  html body .season-merge > .fp-side {{ min-height: 0; max-height: 100%; align-self: stretch; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; padding-bottom: 16px; }}
  html body .fp {{ --pill-width: 50px; --pill-text: 14px; overflow: hidden; background: var(--glass); border: 1px solid var(--glass-border); border-radius: var(--radius);
    box-shadow: var(--glass-shadow); backdrop-filter: var(--blur); -webkit-backdrop-filter: var(--blur); flex: none; }}
  html body .fp table {{ width: 100%; table-layout: fixed; border-collapse: collapse; margin: 0; }}
  html body .fp thead th {{ background: var(--band); color: var(--band-ink-soft) !important; border: none !important; }}
  html body .fp.purple {{ --band: linear-gradient(180deg, #615999, #504887); --band-ink: #fff; --band-ink-soft: rgba(255, 255, 255, 0.78); }}
  html body .fp.gold {{ --band: linear-gradient(180deg, color-mix(in srgb, #F0D99D 86%, white 14%), color-mix(in srgb, #F0D99D 88%, black 12%));
    --band-ink: #1b1a22; --band-ink-soft: rgba(27, 26, 34, 0.72); }}
  html body .fp thead tr th {{ padding: 8px 4px !important; font-size: 11px; font-weight: 800; letter-spacing: 0.06em;
    text-transform: uppercase; text-align: center; vertical-align: middle; line-height: 1; }}
  html body .fp thead tr th.now {{ color: var(--band-ink) !important; }}
  html body .fp th.fort-row-name {{ padding: 0 0 0 16px !important; font-size: 14px; white-space: nowrap; }}
  html body .fp .fort-grid td {{ padding: 7px 0 !important; text-align: center; }}
  html body .fp .fort-grid .fort-spot {{ width: auto !important; margin: 0 auto; }}
  html body .fp .reward-matrix {{ min-width: 0 !important; }}
  html body .fp .reward-matrix .reward-tile {{ zoom: 0.82; }}
  html body .fp .reward-matrix thead tr th {{ padding: 6px 0 !important; }}
  html body .fp .reward-matrix thead tr th.alliance-column, html body .fp .reward-matrix tbody tr td.alliance-name {{ text-align: center !important; padding-left: 8px !important; padding-right: 0 !important; }}
  html body .fp .reward-matrix td {{ padding: 7px 0 !important; }}
  html body .fp .reward-matrix tbody tr:last-child td {{ border-bottom: none !important; }}
  /* The tabs in rem, at their designed 14px and 20px apart at her laptop at 125%. */
  html body .section-tab {{ font-size: 0.875rem !important; }}
  html body .section-tabs {{ gap: 1.25rem !important; }}
  html body .fp-title {{ font-size: 0.875rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: var(--section); line-height: 1; margin-left: 2rem; }}
  html body .fp-side > .fort-palette {{ margin: 0 !important; flex: none; }}
  html body .fp-tops {{ margin-left: auto; margin-right: calc({REWARDS} + 1rem); display: inline-flex; gap: 0.75rem; }}
  /* Editing in place: each alliance a dropdown, the pill with its caret. */
  html body .fp-editing .fort-spot-tag {{ position: relative; padding-left: 4px !important; padding-right: 16px !important; width: calc(var(--pill-width) + 16px) !important; cursor: pointer; }}
  html body .fp-editing .fort-spot-tag::after {{ content: ''; position: absolute; right: 7px; top: 50%; width: 4px; height: 4px; margin-top: -3.5px;
    border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); }}
  html body .prediction-side {{ width: {EDGE} !important; }}
  html body .prediction-side.left {{ left: calc(-1 * {EDGE}) !important; }}
  html body .prediction-side.right {{ right: calc(-1 * {EDGE}) !important; }}
}}"""

# The columns drawn on top: the two half edges, 8 main columns, 3 side columns, each outlined and numbered.
# The columns drawn on top of the page as thin lines, labelled in a strip at the bottom: the edges pink, 1-8 (main area) blue, 9-11 (side panel) orange.
OVERLAY = f"""const layer = document.createElement('div');
layer.style.cssText = 'position:fixed;top:0;bottom:0;left:50%;width:{FRAME};transform:translateX(-50%);z-index:99999;pointer-events:none;';
const paint = (cell, colour, label) => {{
  cell.style.cssText += `border-left:1px solid rgba(${{colour}},0.7);border-right:1px solid rgba(${{colour}},0.7);box-sizing:border-box;`;
  const tag = document.createElement('div');
  tag.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:26px;background:rgba(${{colour}},0.85);color:#0b1020;`
    + `font:700 13px sans-serif;display:flex;align-items:center;justify-content:center;`;
  tag.textContent = label;
  cell.style.position = cell.style.position || 'relative';
  cell.append(tag);
}};
for (const place of ['left', 'right']) {{
  const edge = document.createElement('div');
  edge.style.cssText = `position:absolute;top:0;bottom:0;${{place}}:0;width:{EDGE};`;
  paint(edge, '255, 80, 140', 'edge'); layer.append(edge);
}}
const grid = document.createElement('div');
grid.style.cssText = 'position:absolute;inset:0 {EDGE};display:grid;grid-template-columns:repeat(11, minmax(0, 1fr));column-gap:1rem;';
for (let number = 1; number <= 11; number++) {{
  const cell = document.createElement('div');
  const left = number <= (window.__leftColumns || 8);
  paint(cell, left ? '70, 190, 255' : '255, 165, 40', `${{left ? (window.__leftName || 'main') : (window.__rightName || 'side')}} ${{number}}`);
  grid.append(cell);
}}
layer.append(grid);
document.body.append(layer);"""

# The Invites mockup (7 Dec): the date moves into the side card under the countdown; Add and Edit go to the tabs row;
# the card in her order: head, the transfer manager on one centred line, state type / group / power cap in three
# columns, the invites left, the status; one colour for every label that is not colour-coded.
SIDE_CARD = """(() => {
  const card = document.querySelector('.inv .tstat'); if (!card) return;
  const date = document.querySelector('.inv .lhead .period-title')?.textContent.trim() ?? '';
  const tops = document.querySelector('.inv .lhead .tops'); const tabsRow = document.querySelector('.section-side');
  if (tops && tabsRow) tabsRow.insertBefore(tops, document.querySelector('.section-tabs').nextSibling);
  card.style.setProperty('--card-label', getComputedStyle(card.querySelector('.cd-ph')).color);
  const head = card.querySelector('.cd'); const value = head.querySelector('.cd-v');
  const dateLine = document.createElement('div'); dateLine.className = 'cd-date'; dateLine.textContent = date; value.after(dateLine);
  const group = head.querySelector('.gcp > div:first-child b')?.textContent ?? ''; const cap = head.querySelector('.gcp > div:last-child b')?.textContent ?? '';
  const type = head.querySelector('.state-type .selected')?.textContent.replace(' state', '') ?? '';
  head.querySelector('.gcp')?.remove(); head.querySelector('.state-type')?.remove();
  const managerTitle = Array.from(card.querySelectorAll('h3')).find(h => h.textContent.includes('Transfer manager'));
  const managerLine = card.querySelector('.mgr-line');
  const row = document.createElement('div'); row.className = 'mgr-row';
  row.innerHTML = '<span class="mgr-label">Transfer<br>manager</span>'; row.append(managerLine); managerTitle.replaceWith(row);
  const facts = document.createElement('div'); facts.className = 'tgc';
  facts.innerHTML = `<div><i>State type</i><b>${type}</b></div><div><i>Group</i><b>${group}</b></div><div><i>Power cap</i><b>${cap}</b></div>`;
  row.after(facts);
  for (const table of Array.from(document.querySelectorAll('.inv .il'))) table.classList.add('glass');
  for (const row of Array.from(document.querySelectorAll('.inv .il .ic'))) {
    const player = document.createElement('div'); player.className = 'player';
    const picture = row.querySelector(':scope > .av'); const who = row.querySelector(':scope > .who');
    const copy = row.querySelector('.copy-p');
    if (picture && who) { picture.before(player); player.append(picture, who); if (copy) player.append(copy); }
  }
  for (const list of Array.from(document.querySelectorAll('.inv .il > h2'))) {
    list.querySelector('.hr')?.remove();
    const columns = document.createElement('div'); columns.className = 'band-cols';
    columns.innerHTML = '<span>Player</span><span>Power</span><span>Troops</span>'
      + '<span class="three"><span>Kills</span><span>Labyrinth</span><span>Score</span></span><span>Contact</span><span>Status</span>';
    list.append(columns);
  }
})()"""

# Her alignment (7 Dec, a mockup): the tabs, the title and the list names start where the text inside a panel starts,
# 1rem in from column 1. The lists of Invites get a panel like the calendar's.
ALIGN = """(() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const target = 6.5 * rem;
  const textLeft = (element) => { const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) { if (!node.textContent.trim()) continue;
      const range = document.createRange(); range.selectNodeContents(node); const box = range.getBoundingClientRect();
      if (box.width > 0) return box.left; } return null; };
  const shift = (element) => { if (!element) return; const left = textLeft(element); if (left === null) return;
    element.style.transform = `translateX(${target - left}px)`; };
  shift(document.querySelector('.section-tabs'));
  for (const title of Array.from(document.querySelectorAll('.step-head .period-title'))) shift(title);
})()"""

# Fortress Season and Rewards rebuilt from the live page's own parts (her, 7 Dec): the Season table split into a
# Fortresses and a Strongholds panel, the two reward tables into the same two panels; no dates, no other text.
SEASON_PAGE = """({ rewards, editing, confirmSwitch }) => {
  const EDIT_ICON = '<svg class="edit-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="edit-icon-colour" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color: var(--edit-colour)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs><g fill="none" stroke="url(#edit-icon-colour)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3.5H7A3.5 3.5 0 0 0 3.5 7v10A3.5 3.5 0 0 0 7 20.5h10a3.5 3.5 0 0 0 3.5-3.5v-4.5"/><path d="M17.6 3.2a2.3 2.3 0 0 1 3.2 3.2L12 15.2l-4.2 1 1-4.2z"/></g></svg>';
  const season = document.querySelector('main.page .fort-season'); if (!season) return;
  const table = season.querySelector('.fort-grid');
  const seasonName = season.querySelector('.fort-season-title .fort-phase-title')?.textContent.trim() ?? '';
  const liveEdit = season.querySelector('[data-fortress-edit]');
  const nowPhase = Array.from(table.querySelectorAll('thead th')).slice(1).findIndex(th => th.classList.contains('now'));
  const rows = Array.from(table.querySelectorAll('tbody tr')).filter(row => row.querySelector('th.fort-row-name'));
  const forts = rows.filter(row => /^fort/i.test(row.querySelector('th.fort-row-name').textContent.trim()));
  const strongholds = rows.filter(row => !forts.includes(row));
  const band = (columns) => `<thead><tr><th class="fp-corner"></th>${columns.join('')}</tr></thead>`;
  const phasePanel = (kind, title, ofRows) => {
    const panel = document.createElement('section'); panel.className = `fp ${kind}`;
    const phases = Array.from({ length: 8 }, (_, index) => `<th${index === nowPhase ? ' class="now"' : ''}>Phase ${index + 1}</th>`);
    // The band's first row spans every column, so the widths come from the columns themselves: the buildings' names
    // only as wide as "Fort 12", the phases sharing the rest.
    panel.innerHTML = `<table class="fort-grid"><colgroup><col style="width: 50px">${'<col>'.repeat(8)}</colgroup>`
      + `${band(phases)}<tbody></tbody></table>`;
    panel.querySelector('tbody').append(...ofRows); return panel;
  };
  const left = document.createElement('div'); left.className = 'fp-side' + (editing === 'dropdowns' ? ' fp-editing' : '');
  const palette = season.querySelector('.fort-palette');
  left.append(phasePanel('purple', 'Fortresses', forts), phasePanel('gold', 'Strongholds', strongholds));
  const holder = document.createElement('div'); holder.innerHTML = rewards;
  const right = document.createElement('div'); right.className = 'fp-side';
  Array.from(holder.querySelectorAll('table.reward-matrix')).forEach((matrix, index) => {
    const head = matrix.querySelector('thead tr'); const count = head.children.length;
    const columns = document.createElement('colgroup'); columns.innerHTML = '<col style="width: 52px">' + '<col>'.repeat(count - 1);
    matrix.prepend(columns);
    // The tags say what they are: the corner over them stays empty, as on the left, and the column is only as wide as a tag.
    // Fort or SH in the rewards' own row (her, 7 Dec), no name above the panel.
    const corner = matrix.querySelector('th.alliance-column'); if (corner) corner.textContent = index ? 'SH' : 'F';
    const panel = document.createElement('section'); panel.className = `fp ${index ? 'gold' : 'purple'}`; panel.append(matrix); right.append(panel);
  });
  for (const name of Array.from(left.querySelectorAll('th.fort-row-name'))) name.textContent = name.textContent.replace(/fort\\s*/i, 'F').replace(/sh\\s*/i, 'SH');
  const head = (text) => { const box = document.createElement('div'); box.className = 'fp-head';
    box.innerHTML = `<span class="fp-title">${text}</span>`; return box; };
  const leftHead = head('Reward distribution'); const rightHead = head('Alliance season totals');
  const merge = document.createElement('div'); merge.className = 'season-merge'; season.replaceWith(merge); merge.append(leftHead, rightHead, left, right);
  // The tabs: Phase and Season; the season's name in the row, Edit ending where Season's area ends.
  document.querySelector('[data-sub-page="rewards"]')?.remove();
  const row = document.querySelector('.section-side'); const tabs = document.querySelector('.section-tabs');
  const edit = liveEdit ?? Object.assign(document.createElement('button'), { className: 'edit-button', type: 'button' });
  if (!edit.innerHTML.trim()) edit.innerHTML = EDIT_ICON + '<span><span class="words">Edit</span></span>';
  edit.classList.toggle('on', Boolean(editing)); if (palette) left.prepend(palette);
  // Saved plans while editing (being designed with her, 7 Dec): their names in the title row, like tabs, the pin on
  // the plan in use, the plan on screen underlined; New plan at the end. Made-up names.
  if (editing) {
    const PIN_ICON = '<svg class="pin-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="pin-icon-colour" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color: var(--event-color)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs><g fill="none" stroke="url(#pin-icon-colour)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.6c-.6-.5-7-6.3-7-11.6a7 7 0 0 1 14 0c0 5.3-6.4 11.1-7 11.6z"/><circle cx="12" cy="10" r="2.8"/></g></svg>';
    // The plans in the site's segmented control (her, 7 Dec: "I need a better way to select a plan in order to save it
    // as using it"): the pressed one is the plan selected, which Save puts in use; the pin marks the plan in use now.
    const plans = document.createElement('div'); plans.className = 'segmented fp-plans';
    const names = [['Plan A', true, false], ['Plan B', false, true], ['NAP split', false, false], ['Backup', false, false]];
    plans.style.gridTemplateColumns = `repeat(${names.length}, auto)`;
    plans.innerHTML = names.map(([name, inUse, picked]) => `<button type="button" aria-pressed="${picked}"${inUse ? ' class="fp-in-use"' : ''}>${inUse ? PIN_ICON : ''}${name}</button>`).join('');
    leftHead.append(plans);
    // Editing turns Edit into Cancel and Save (her, 7 Dec); New plan is a button beside them.
    const button = (text, kind) => Object.assign(document.createElement('button'), { type: 'button', className: `edit-button fp-button ${kind}`, innerHTML: `<span><span class="words">${text}</span></span>` });
    leftHead.append(button('+ New plan', 'fp-new'), button('Cancel', 'fp-cancel'), button('Save', 'fp-save'));
    edit.remove();
  }
  if (!editing) leftHead.append(edit);
  // Switching the plan in use asks first (her, 7 Dec), in the site's own pop-up.
  if (confirmSwitch) document.body.insertAdjacentHTML('beforeend', '<div class="leave-prompt"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">'
    + '<p class="leave-prompt-text">Use Plan B instead of Plan A? Played phases stay as they are.</p>'
    + '<div class="leave-prompt-actions"><button type="button" class="ghost-button">Cancel</button><button type="button" class="primary-button">Use Plan B</button></div></div></div>');
  // Today's sizes are pixels drawn at her laptop at 125% (1rem = 16px): both sides grow by the screen's unit, as the
  // build will by writing them in rem.
  const grow = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  for (const side of [left, right]) side.style.zoom = grow;
  const prompt = document.querySelector('.leave-prompt-box'); if (prompt) prompt.style.zoom = grow;
}"""

shoot.serve(build, 8826)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for screen, width, height, scale in SCREENS:
        if only_screens and screen not in only_screens: continue
        page = open_site(browser, 8826, width, height, scale)
        page.add_init_script("document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style');"
                             f" s.textContent = {TRIAL!r}; document.head.append(s); }})")
        page.reload(); page.clock.run_for(3000); page.wait_for_selector('.calendar-panel', timeout=15000); page.clock.run_for(1500)
        for name, section, sub in PAGES:
            if only_pages and name not in only_pages: continue
            rewards = None
            if name == 'season':
                click(page, '[data-page="fortress"]'); click(page, '[data-sub-page="rewards"]')
                page.wait_for_timeout(800)
                rewards = page.evaluate("document.querySelector('main.page .work-page')?.outerHTML ?? ''")
            if section:
                click(page, f'[data-page="{section}"]'); click(page, f'[data-sub-page="{sub}"]')
            if name == 'invites':
                page.evaluate("document.querySelector('[data-invite-view=\"invites|ordinary|details\"]')?.click()")
                page.wait_for_timeout(800)
                page.evaluate("document.querySelector('[data-invite-view=\"invites|open|details\"]')?.click()")
                page.wait_for_timeout(800)
            if name == 'timeline':
                page.evaluate("document.querySelector('.prediction-dates')?.scrollBy({left: 2000})")
            page.evaluate("window.dispatchEvent(new Event('resize'))")
            page.wait_for_timeout(1500); page.clock.run_for(1000)
            if name == 'invites':
                page.evaluate(SIDE_CARD)
            if name == 'season':
                # The frame (7 Dec): the arrows in the edges, round, in the page's colour.
                # They leave the glass card, whose backdrop filter would hold fixed children inside it.
                page.evaluate("(() => { const head = document.querySelector('.fort-season-head'); if (!head) return;"
                              " const controls = document.createElement('div'); controls.className = 'step-controls';"
                              " for (const arrow of Array.from(head.querySelectorAll('.fort-step'))) { arrow.classList.add('step-arrow'); controls.append(arrow); }"
                              " })()")  # her, 7 Dec: "there's no need to have <>" on Season; the arrows are left out.
                if EDITING == 'paint':
                    # The built editing: Edit on, then an alliance picked in the palette as the brush.
                    click(page, '[data-fortress-edit]'); page.wait_for_timeout(500)
                    page.evaluate("document.querySelectorAll('[data-fort-brush]')[1]?.click()"); page.wait_for_timeout(500)
                page.evaluate(SEASON_PAGE, {'rewards': rewards, 'editing': EDITING, 'confirmSwitch': bool(os.environ.get('CONFIRM'))})
                page.evaluate(f"window.__leftColumns = {SPLIT}; window.__leftName = 'season'; window.__rightName = 'rewards'")
                page.wait_for_timeout(500)
            page.evaluate(ALIGN)
            whole = name == 'invites' and bool(os.environ.get('ALL_TABLES'))
            if name == 'invites' and os.environ.get('THREE_ROWS'):
                # Three rows in each table, so all three show on one screen (her, 7 Dec). The rest are folded to
                # nothing rather than display: none, which would drop the icon colours they define for the whole page.
                page.evaluate("for (const table of Array.from(document.querySelectorAll('.inv .il')))"
                              " Array.from(table.querySelectorAll(':scope > .ic')).slice(3).forEach(row => { for (const [key, value] of [['height', '0'], ['min-height', '0'], ['padding', '0'], ['border', '0'], ['overflow', 'hidden'], ['opacity', '0']]) row.style.setProperty(key, value, 'important'); })")
                page.wait_for_timeout(300)
            if whole:
                page.add_style_tag(content='html, body, .app, .app > main.page, .inv, .inv .two, .inv .lists, .inv .stats { height: auto !important;'
                                   ' max-height: none !important; overflow: visible !important; min-height: 0 !important; }')
                page.wait_for_timeout(500)
            if whole:
                # A window as tall as the page: 1rem is set by the width on these screens, so nothing changes size.
                page.add_style_tag(content='.inv .stats { align-self: start !important; }')
                tall = page.evaluate('document.documentElement.scrollHeight')
                page.set_viewport_size({'width': width, 'height': max(height, tall)})
                page.wait_for_timeout(800)
            page.evaluate(OVERLAY)
            page.screenshot(path=f'{out}/{name}{("-" + SPLIT_NAME + ("-" + EDITING if EDITING else "") + ("-confirm" if os.environ.get("CONFIRM") else "")) if name == "season" else ""}-{screen}.png')
            if whole:
                page.set_viewport_size({'width': width, 'height': height})
        page.close()
    browser.close()
