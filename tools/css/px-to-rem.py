"""Writes every pixel size in the site's styles in rem, the site's one unit (Roxanne, 8 Dec: one size rule for the
whole site). 16px becomes 1rem, so nothing changes where 1rem is 16px (the phone, and a computer at the design's size);
on other screens every size follows the size rule in src/ui/tokens.css together.

Left in pixels: the screen widths in @media and @container lines, lines of 1px and thinner (they stay sharp), the
words in comments, and the size rule itself (lines marked "size rule").

Usage: python3 tools/css/px-to-rem.py [--check]     (--check only counts, changes nothing)
"""
import glob
import re
import sys

PIXELS = re.compile(r'(?<![\w#.-])(\d*\.?\d+)px\b')
# The parts of a stylesheet that are left alone: comments, addresses of pictures, and the conditions of @media rules.
LEFT_ALONE = re.compile(r'/\*.*?\*/|url\([^)]*\)|@(?:media|container)[^{]*\{', re.S)


def in_rem(match):
    pixels = float(match.group(1))
    if pixels <= 1:
        return match.group(0)
    return ('%.5f' % (pixels / 16)).rstrip('0').rstrip('.') + 'rem'


def convert(text):
    converted, changed, position = [], 0, 0
    for kept in LEFT_ALONE.finditer(text):
        piece, count = convert_piece(text[position:kept.start()])
        converted += [piece, kept.group(0)]
        changed += count
        position = kept.end()
    piece, count = convert_piece(text[position:])
    return ''.join(converted) + piece, changed


def convert_piece(piece):
    lines, changed = [], 0
    for line in piece.split('\n'):
        if 'size rule' not in line:
            line, count = PIXELS.subn(in_rem, line)
            changed += count
        lines.append(line)
    return '\n'.join(lines), changed


check_only = '--check' in sys.argv
total = 0
for path in sorted(glob.glob('src/ui/*.css')):
    text = open(path, encoding='utf-8').read()
    converted, changed = convert(text)
    left = len(PIXELS.findall(LEFT_ALONE.sub('', converted)))
    total += changed
    if changed or left:
        print('%-32s %5d written in rem, %4d left in pixels' % (path.split('/')[-1], changed, left))
    if not check_only and converted != text:
        open(path, 'w', encoding='utf-8').write(converted)
print('total written in rem:', total)
