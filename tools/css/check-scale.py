"""The guard for the site's one scale (Roxanne, 7 Dec: "make sure we never face this problem again"). Runs on GitHub before
every build (deploy.yml) and stops it when:
  - a style uses a fixed pixel size (thicker than a 1.5px hairline) outside a screen-size query: every size is in rem,
    so the whole page scales as one picture (src/ui/tokens.css);
  - a style adds a width or height limit (max-width, min-width, max-height, min-height, clamp) that is not already in
    tools/css/limits-known.txt. A new limit needs her yes first; with it, add the line to that file with her words
    and the date. The limits in that file were in the site on 7 Dec; none of them was ever confirmed by her.

Usage: python3 tools/css/check-scale.py              (check)
       python3 tools/css/check-scale.py --list-known (print the current limits, to write the file once)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KNOWN = ROOT / 'tools/css/limits-known.txt'
PIXEL_SIZE = re.compile(r'(?<![\w.#-])-?(\d*\.?\d+)px\b')
LIMIT = re.compile(r'\b(max-width|min-width|max-height|min-height)\s*:\s*([^;}]+)|clamp\(')


def style_lines():
    for path in sorted((ROOT / 'src').rglob('*.css')):
        for number, line in enumerate(path.read_text().split('\n'), 1):
            # Screen-size queries choose the phone or the computer layout: they stay in pixels.
            if line.lstrip().startswith(('@media', '@container')):
                line = line.partition('{')[2]
            yield path.relative_to(ROOT), number, line


def limits():
    found = []
    for path, number, line in style_lines():
        for match in LIMIT.finditer(line):
            value = (match.group(2) or '').strip()
            # "none", "0" and a share of the parent (100%) are not limits.
            if match.group(1) and (value in ('none', '0', 'auto') or re.fullmatch(r'\d+%', value) or 'max-content' in value
                                   or 'min-content' in value or 'fit-content' in value):
                continue
            selector = line.split('{')[0].strip() if '{' in line else ''
            found.append(f'{path} | {selector} | {match.group(0).strip()}')
    return found


def main() -> int:
    if '--list-known' in sys.argv:
        print('\n'.join(sorted(set(limits()))))
        return 0
    problems = []
    for path, number, line in style_lines():
        for match in PIXEL_SIZE.finditer(line):
            if float(match.group(1)) > 1.5:
                problems.append(f'{path}:{number}: fixed pixel size {match.group(0)}; use rem (pixels / 16)')
    known = set(KNOWN.read_text().split('\n')) if KNOWN.exists() else set()
    for limit in sorted(set(limits()) - known):
        problems.append(f'new size limit without her yes: {limit}')
    for problem in problems:
        print(problem)
    print(f'{len(problems)} problems' if problems else 'scale check: every size is on the one scale')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
