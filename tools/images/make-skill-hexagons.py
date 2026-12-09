# Draws the four skill hexagons of Exalted troops (levels 0 to 3) as pictures: public/images/troops/skill-N.svg.
# Each digit is the site's own font (Roboto, weight 900) turned into a shape and placed by its own outline in the exact
# middle of the hexagon, so no browser or font setting can move it (Roxanne, 9 Dec: "create those graphics and just
# add those tiny logos").
# The colours are the hexagon's as drawn before in invites.css: a light rim, and inside it a round gradient from a
# bright centre to a deeper edge; the digit is white with a dark outline.
# Usage: python3 tools/images/make-skill-hexagons.py
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT_FILE = '/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf'
OUT_FOLDER = Path(__file__).resolve().parents[2] / 'public' / 'images' / 'troops'

# The hexagon's box, twice its size on the lists (0.8125rem by 0.90625rem), so the numbers stay whole.
WIDTH, HEIGHT = 26, 29
RIM = 2.4                    # the light rim's width (0.075rem, twice)
DIGIT_HEIGHT = 12.1          # the digit's height: the cap height of the 8.5px font the hexagon used, twice
OUTLINE = 2                  # the dark outline on each side of the digit (1px, twice)
OUTLINE_COLOUR = '#4A1A0C'

# Per level: the inside's centre, middle and edge, then the rim's top and bottom.
COLOURS = {
    0: ('#B99CF6', '#8D66E2', '#7149CF', '#F3ECFF', '#BCA8EE'),
    1: ('#FFD266', '#F5AE1F', '#EB9614', '#FFF5DC', '#F2CF86'),
    2: ('#FF9A45', '#F05A1E', '#D8401A', '#FFE2C7', '#EC9B5E'),
    3: ('#FF7A66', '#E8322A', '#BE1E1E', '#FFD9D2', '#E58A80'),
}


def hexagon(left: float, top: float, right: float, bottom: float) -> str:
    """The points of a hexagon standing on its tip, filling the box given."""
    width, height = right - left, bottom - top
    points = [(0.5, 0), (1, 0.25), (1, 0.75), (0.5, 1), (0, 0.75), (0, 0.25)]
    return ' '.join(f'{left + x * width:.2f},{top + y * height:.2f}' for x, y in points)


def digit_path(font: TTFont, digit: str) -> str:
    """The digit's outline as an SVG path, scaled to DIGIT_HEIGHT and centred on the hexagon by its own bounds."""
    glyph_set = font.getGlyphSet()
    glyph_name = font.getBestCmap()[ord(digit)]
    bounds_pen = BoundsPen(glyph_set)
    glyph_set[glyph_name].draw(bounds_pen)
    x_min, y_min, x_max, y_max = bounds_pen.bounds
    scale = DIGIT_HEIGHT / (y_max - y_min)
    # The font's y goes up and the picture's goes down: flip it, then move the digit's middle onto the hexagon's.
    move_x = WIDTH / 2 - (x_min + x_max) / 2 * scale
    move_y = HEIGHT / 2 + (y_min + y_max) / 2 * scale
    svg_pen = SVGPathPen(glyph_set)
    glyph_set[glyph_name].draw(TransformPen(svg_pen, (scale, 0, 0, -scale, move_x, move_y)))
    return svg_pen.getCommands()


def picture(level: int, path: str) -> str:
    centre, middle, edge, rim_top, rim_bottom = COLOURS[level]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}">'
            '<defs>'
            f'<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{rim_top}"/>'
            f'<stop offset="1" stop-color="{rim_bottom}"/></linearGradient>'
            f'<radialGradient id="inside" cx="0.5" cy="0.38" r="0.62"><stop offset="0" stop-color="{centre}"/>'
            f'<stop offset="0.58" stop-color="{middle}"/><stop offset="1" stop-color="{edge}"/></radialGradient>'
            '</defs>'
            f'<polygon points="{hexagon(0, 0, WIDTH, HEIGHT)}" fill="url(#rim)"/>'
            f'<polygon points="{hexagon(RIM, RIM, WIDTH - RIM, HEIGHT - RIM)}" fill="url(#inside)"/>'
            f'<path d="{path}" fill="#FFFFFF" stroke="{OUTLINE_COLOUR}" stroke-width="{OUTLINE * 2}" '
            'stroke-linejoin="round" paint-order="stroke"/>'
            '</svg>\n')


def main() -> None:
    font = instantiateVariableFont(TTFont(FONT_FILE), {'wght': 900, 'wdth': 100})
    for level in COLOURS:
        file = OUT_FOLDER / f'skill-{level}.svg'
        file.write_text(picture(level, digit_path(font, str(level))), encoding='utf-8')
        print('written', file.relative_to(OUT_FOLDER.parents[2]))


if __name__ == '__main__':
    main()
