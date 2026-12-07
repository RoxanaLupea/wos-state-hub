"""Moves the site's fixed pixel sizes onto the one scale (rem), so every page keeps its ratios on every screen.

The root size is set in src/ui/tokens.css from the screen; 1rem is 16px on her laptop. This script:
  - in every CSS file under src/: turns each pixel size into rem (px / 16), except hairlines (1px and under, 1.5px),
    and except the screen sizes in @media and @container queries, which stay in pixels;
  - in the TypeScript under src/: turns the pixel width and height written on icons (width="18") into rem.
It changes the files in place and prints how many sizes it moved in each. Safe to run again: rem stays rem.

Usage: python3 tools/css/to-scale.py
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PIXEL_SIZE = re.compile(r'(?<![\w.#-])(-?)(\d*\.?\d+)px\b')
# Sizes this thin stay in pixels: a hairline must stay one screen pixel to stay sharp.
HAIRLINE_LIMIT = 1.5
ICON_SIZE = re.compile(r'\b(width|height)="(\d+(?:\.\d+)?)"')


def as_rem(pixels: float) -> str:
    rem = round(pixels / 16, 4)
    text = ('%.4f' % rem).rstrip('0').rstrip('.')
    return text + 'rem'


def scale_line(line: str) -> tuple[str, int]:
    moved = 0

    def replace(match: re.Match) -> str:
        nonlocal moved
        sign, number = match.group(1), float(match.group(2))
        if number <= HAIRLINE_LIMIT:
            return match.group(0)
        moved += 1
        return sign + as_rem(number)

    return PIXEL_SIZE.sub(replace, line), moved


def scale_css(path: Path) -> int:
    moved = 0
    lines = []
    for line in path.read_text().split('\n'):
        # The queries choose between the phone and the computer by the screen's own size: they stay in pixels,
        # but the rules inside them (on the next lines) are moved.
        if line.lstrip().startswith(('@media', '@container')):
            head, brace, rest = line.partition('{')
            if brace:
                rest, count = scale_line(rest)
                moved += count
                line = head + brace + rest
            lines.append(line)
            continue
        line, count = scale_line(line)
        moved += count
        lines.append(line)
    path.write_text('\n'.join(lines))
    return moved


def scale_icons(path: Path) -> int:
    text = path.read_text()
    moved = 0

    def replace(match: re.Match) -> str:
        nonlocal moved
        moved += 1
        return f'{match.group(1)}="{as_rem(float(match.group(2)))}"'

    # Only on svg and img tags written in the code, never on a viewBox or anything else.
    def scale_tag(tag: re.Match) -> str:
        return ICON_SIZE.sub(replace, tag.group(0))

    text = re.sub(r'<(?:svg|img)\b[^>]*>', scale_tag, text)
    path.write_text(text)
    return moved


def main() -> None:
    total = 0
    for path in sorted((ROOT / 'src').rglob('*.css')):
        moved = scale_css(path)
        if moved:
            print(f'{path.relative_to(ROOT)}: {moved} sizes')
        total += moved
    for path in sorted((ROOT / 'src').rglob('*.ts')):
        moved = scale_icons(path)
        if moved:
            print(f'{path.relative_to(ROOT)}: {moved} icon sizes')
        total += moved
    print(f'{total} sizes moved to rem')


if __name__ == '__main__':
    sys.exit(main())
