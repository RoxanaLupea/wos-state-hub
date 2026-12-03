# Mockup of Event > Battle map for SvS (3 Dec): the SvS rules on the left, the castle map on the right,
# drawn isometric like the game, each cell one player's 2x2 spot, alliance areas in the alliance's colour.
# Usage: python3 tools/render/mockups/svs-battle-map.py SCREEN OUT.png   (SCREEN: phone, laptop or monitor)
import sys, os, json
sys.path.insert(0, '/home/claude/wos-state-hub/tools/render')
os.environ.setdefault('RENDER_TIME', '2026-12-05T14:20:00Z')
import shoot, page
from playwright.sync_api import sync_playwright

SCREENS = {'phone': (384, 832, 2.8125), 'laptop': (1536, 864, 1.25), 'monitor': (2560, 1440, 1)}
screen_name, out_file = sys.argv[1], sys.argv[2]

# The map as her example draws it (3 Dec): 14 x 14 spots, the castle's square between the four turrets empty.
# Spot (row, column): row grows down-left, column down-right; the top corner is (0, 0).
SPOTS_PER_SIDE = 14
CASTLE_SPOTS = range(4, 10)                       # the square between the turrets: nothing on it
TURRETS = [(4, 4), (4, 9), (9, 4), (9, 9)]        # the square's four corners
ALLIANCES = {'DVL': '#9A6CCF', 'TOP': '#5582E0'}  # base colours from the alliances table


def area_of(row, column):  # split at the corners: the borders run from the turrets to the map's corners
    if column >= row:
        return None
    return 'DVL' if row + column < SPOTS_PER_SIDE - 1 else 'TOP'


def nearness(row, column):  # 0 next to the castle's square, growing outwards
    return max(4 - min(row, column) - 1 if min(row, column) < 4 else 0, max(row, column) - 10 if max(row, column) > 9 else 0)


# Who sits where, as in her example: names only on the first alliance's spots, leads in bold.
PLAYERS = {
    (9, 3): 'Lordy*', (8, 3): 'Fuxxy*', (7, 3): 'Baby*', (6, 3): 'Tif*', (5, 3): 'Katt*', (4, 3): 'Excellans',
    (9, 2): 'Zeroplayer', (8, 2): 'Cranky', (7, 2): 'Mitzi', (6, 2): 'Steph', (5, 2): 'HSU', (4, 2): 'BPA',
    (8, 1): 'Stinger', (7, 1): 'Rain', (6, 1): 'Rayne', (5, 1): 'Baha', (4, 1): 'Helena',
    (5, 0): 'Beez',
}
AREA_LABELS = {'TOP': (11, 5)}


def map_svg():
    cell_width, cell_height = 104, 60
    width, height = cell_width * SPOTS_PER_SIDE, cell_height * SPOTS_PER_SIDE

    def corner(row, column):  # screen point of a spot's top corner
        return (width / 2 + (column - row) * cell_width / 2, (column + row) * cell_height / 2)

    def diamond(row, column, rows=1, columns=1):
        top = corner(row, column)
        right = corner(row, column + columns)
        bottom = corner(row + rows, column + columns)
        left = corner(row + rows, column)
        return ' '.join(f'{x:.1f},{y:.1f}' for x, y in (top, right, bottom, left))

    def centre(row, column, size=1):
        x, y = corner(row + size / 2, column + size / 2)
        return x, y

    shapes = []
    for row in range(SPOTS_PER_SIDE):
        for column in range(SPOTS_PER_SIDE):
            if row in CASTLE_SPOTS and column in CASTLE_SPOTS:
                continue
            alliance = area_of(row, column)
            fill = (f'color-mix(in srgb, {ALLIANCES[alliance]}, #FFFFFF {14 * nearness(row, column)}%)' if alliance
                    else 'rgba(255,255,255,0.07)')
            shapes.append(f'<polygon points="{diamond(row, column)}" fill="{fill}" '
                          f'stroke="rgba(255,255,255,{0.7 if alliance else 0.22})" stroke-width="1.2"/>')
    shapes.append(f'<polygon points="{diamond(4, 4, 6, 6)}" fill="rgba(255,255,255,0.16)"/>')
    for row, column in TURRETS:
        shapes.append(f'<polygon points="{diamond(row, column)}" fill="#5A6378" stroke="rgba(255,255,255,0.16)"/>')
    x, y = centre(4, 4, 6)
    shapes.append(f'<image href="images/events/castle-battle.webp" x="{x - 110}" y="{y - 130}" width="220" height="220"/>')
    for (row, column), name in PLAYERS.items():
        x, y = centre(row, column)
        lead = name.endswith('*')
        shapes.append(f'<text x="{x:.1f}" y="{y + 5:.1f}" text-anchor="middle" class="spot-name{" lead" if lead else ""}">'
                      f'{name.rstrip("*")}</text>')
    for alliance, (row, column) in AREA_LABELS.items():
        x, y = centre(row, column)
        shapes.append(f'<text x="{x:.1f}" y="{y + 9:.1f}" text-anchor="middle" class="area-tag">{alliance}</text>')
    return (f'<svg class="castle-map" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg">'
            + ''.join(shapes) + '</svg>')


# The rules as her Discord post has them (her-pictures/svs/2026-05-23-rules-post-1060-vs-1175.png), states changed to 1458.
RULE_SECTIONS = [
    ('📍', 'Location', '', [
        '<b>1458 NORTH - 1175 SOUTH</b>',
        'Teleport issues must be handled by R4/R5.',
        'If not resolved within <b>5 mins</b>, cities placed incorrectly <b>may be attacked</b>.']),
    ('⚔️', 'Battle', '', [
        '<b>City and tile attacks allowed at all times.</b>',
        '<b>RED</b> &amp; <b>GREY</b> zone attacks are <b>forbidden</b> from 11 UTC until '
        '15 mins after the castle is shielded.']),
    ('🙏', 'Other', '', [
        'Presidents may not use <b>CEASEFIRE</b> or <b>RANDOM TP</b>.',
        '<b>Respect all players. No offensive or inappropriate language.</b>',
        'Both states have access to all ministries except <b>Minister of Interior</b> and <b>Battle Titles</b> during events.']),
]

RULES_HTML = (
    '<h2 class="rules-heading">SvS RULES <span><i class="ours">1458</i> vs <i class="theirs">1175</i></span></h2>' +
    ''.join(f'<section class="rule-section"><h3><span class="rule-icon">{icon}</span>{title}</h3>'
            + (f'<p class="rule-lead">{lead}</p>' if lead else '')
            + '<ul>' + ''.join(f'<li>{line}</li>' for line in lines) + '</ul></section>'
            for icon, title, lead, lines in RULE_SECTIONS))

SNAPSHOTS = [('12:00', 'past'), ('14:00', 'now'), ('15:15', 'next')]

PAGE = f'''
<style>
  .battle-map-page {{ display: grid; grid-template-columns: minmax(0, 30fr) minmax(0, 70fr); gap: 48px;
    padding: 28px 40px 40px; align-items: start; }}
  .rules-title, .map-title {{ font-family: var(--tag-font); font-weight: 700; letter-spacing: 0.16em; font-size: 15px;
    color: var(--text); margin: 0 0 18px; text-transform: uppercase; }}
  .rules-heading {{ display: flex; align-items: center; gap: 12px; margin: 0 0 26px; font-size: 30px; font-weight: 900;
    color: var(--text); letter-spacing: 0.01em; }}
  .rules-heading i {{ font-style: normal; font-weight: 700; }}
  .rules-heading .ours {{ color: var(--ours); }}
  .rules-heading .theirs {{ color: var(--theirs); }}
  .rules-heading span {{ font-weight: 400; color: var(--text-muted); font-size: 22px; margin-left: 4px; }}
  .rule-section {{ margin-bottom: 26px; }}
  .rule-section h3 {{ display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-family: var(--tag-font);
    font-weight: 700; font-size: 19px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text); }}
  .rule-icon {{ font-size: 24px; letter-spacing: 0; }}
  .rule-section ul {{ list-style: none; margin: 0; padding: 0 0 0 44px; }}
  .rule-section li {{ position: relative; font-size: 16px; line-height: 1.5; color: var(--text-muted); margin-bottom: 7px; }}
  .rule-section li::before {{ content: ''; position: absolute; left: -16px; top: 0.62em; width: 6px; height: 6px;
    border-radius: 50%; background: var(--accent); }}
  .rule-lead {{ margin: 0 0 8px 44px; font-size: 16px; line-height: 1.5; color: var(--text-muted); }}
  .rule-section b {{ color: var(--text); }}
  .rule-section b.zone-red {{ color: var(--theirs); }}
  .rule-section b.zone-grey {{ color: #C3C8D4; }}
  .map-with-snapshots {{ display: grid; grid-template-columns: minmax(0, 1fr) 84px; gap: 20px; align-items: center; }}
  .snapshots {{ display: flex; flex-direction: column; gap: 22px; padding-left: 14px; }}
  .snapshot {{ font-size: 20px; font-weight: 700; color: var(--text); position: relative; }}
  .snapshot.past {{ color: var(--text-faint); font-weight: 500; }}
  .snapshot.next {{ font-weight: 500; color: var(--text-muted); }}
  .snapshot.now::before {{ content: ''; position: absolute; left: -12px; top: 50%; width: 7px; height: 7px;
    margin-top: -3px; border-radius: 50%; background: var(--notice-red); }}
  .castle-map {{ width: 100%; height: auto; display: block; }}
  .spot-name {{ font: 400 18px Roboto, sans-serif; fill: #FFFFFF; paint-order: stroke; stroke: rgba(12,18,32,0.55);
    stroke-width: 2px; }}
  .spot-name.lead {{ font-weight: 700; }}
  .area-tag {{ font: 700 28px Montserrat, sans-serif; letter-spacing: 0.12em; fill: rgba(255,255,255,0.85); }}
</style>
<div class="battle-map-page">
  <section>
    {RULES_HTML}
  </section>
  <section>
    <div class="map-with-snapshots">{map_svg()}
      <div class="snapshots">{''.join(f'<span class="snapshot {kind}">{time}</span>' for time, kind in SNAPSHOTS)}</div>
    </div>
  </section>
</div>'''

width, height, scale = SCREENS[screen_name]
shoot.serve('/tmp/rb', 8811)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = page.open_site(browser, 8811, width, height, scale)
    page.click(pg, '.nav-tab[data-page="event"]')
    page.click(pg, '.section-tab[data-sub-page="battle-map"]')
    pg.evaluate("html => { const target = document.querySelector('.work-page'); target.outerHTML = html; }", PAGE)
    pg.clock.run_for(800)
    pg.screenshot(path=out_file)
    print('saved', out_file)
    browser.close()
