"""Makes every rule that cuts a long text with "…" cut it at its end only, never above or below the letters.

Roxanne, 8 Dec: "stop giving so little space to text ... certain characters are cut, from aces name for example or the
p, q, on the bottom"; "fix it everywhere".

A rule with `text-overflow: ellipsis` and `overflow: hidden` hides everything outside the line's box: tails, accents
and decorated names. This rewrites it to `overflow: hidden; overflow: clip visible`: cut at the sides, whole above and
below (a browser too old to know "clip" keeps the first one). `overflow: hidden` also let the text shrink inside a
row; `min-width: 0` keeps that where the rule has no min-width of its own.

Left as it is: a rule in MEASURED. The site's code asks those elements whether their text fits (scrollWidth), and the
answer changes by the element's side padding once it no longer hides its overflow. Their line is as tall as the bar's
line, so nothing is cut above or below there.

    python3 tools/css/keep-letters-whole.py          # rewrites src/ui/*.css and lists the rules it left alone
    python3 tools/css/keep-letters-whole.py --check  # changes nothing; fails when a rule still cuts letters
"""
import glob
import re
import sys

check_only = '--check' in sys.argv
# The calendar bar's day names: layout-bars.ts (shortenDayNames, the opening marks) measures them.
MEASURED = ['.bar-segment-name, .bar-sub']
changed = 0
left_alone = []
for path in sorted(glob.glob('src/ui/*.css')):
    text = open(path, encoding='utf-8').read()

    def rewrite(match):
        global changed
        selector, body = match.group(1), match.group(2)
        if 'text-overflow: ellipsis' not in body or 'overflow: clip visible' in body:
            return match.group(0)
        if any(one in selector for one in MEASURED):
            return match.group(0)
        line = text.count('\n', 0, match.start()) + 1
        # A text held to a number of lines has to stay hidden below its last line.
        if 'line-clamp' in body or not re.search(r'(?<![-\w])overflow: hidden', body):
            left_alone.append(f'{path}:{line}')
            return match.group(0)
        changed += 1
        body = re.sub(r'(?<![-\w])overflow: hidden', 'overflow: hidden; overflow: clip visible', body, count=1)
        if not re.search(r'(?<![-\w])min-width:', body):
            body = body.replace('overflow: clip visible', 'overflow: clip visible; min-width: 0', 1)
        return selector + '{' + body + '}'

    new_text = re.sub(r'([^{}]*)\{([^{}]*)\}', rewrite, text)
    if new_text != text and not check_only:
        open(path, 'w', encoding='utf-8').write(new_text)

print('rules rewritten:' if not check_only else 'rules that still cut letters:', changed)
if left_alone:
    print('left alone (no overflow: hidden of their own, or held to a number of lines):', ', '.join(left_alone))
if check_only and changed:
    sys.exit(1)
