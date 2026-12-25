"""Gives the left panel of SvS Preparation the phone's choices when four lists stand beside it on a computer.

Usage: python3 -I tools/css/four-lists.py PATH/TO/src/ui/svs-prep.css

Her, 25 Dec 2026 20:15: "For when we have 4 views, 4 lists on the right, we should use the same choices that we made
for the phone view." The phone's rules live in "@media (max-width: 999px)" blocks of svs-prep.css. This copies the ones
that are about the left panel (who is answered for, the stockpile, the calculator and what opens in it), puts
".sp-page.lists-4" before each, and writes them between the two marker lines at the end of the file, for screens of
1000 px and wider. Run it again whenever a phone rule of the left panel changes; it replaces what it wrote before.
The rules about the page itself, the schedule, the days and the lists are left out: on a computer they stay as they are.

The calculator stays in the left column, always open there, in the phone's formatting (her, 20:22: "Why are you making
the calculator a pop-up for the view with 4 tables when it should be on the left column? I said the same choices in a
sense of keeping that formatting"): the phone's closed line of three buffs is not copied, and the rules of the phone's
opened calculator are given to the calculator as it stands in the column.
"""
import re
import sys

path = sys.argv[1]
css = open(path).read()
START = '/* >>> four lists: the phone\'s choices for the left panel; written by tools/css/four-lists.py, do not edit here */'
END = '/* <<< four lists */'
if START in css:
    css = css[:css.index(START)].rstrip('\n') + '\n' + css[css.index(END) + len(END):].lstrip('\n')

# Parts of the page the left panel is made of.
LEFT = re.compile(r'\.sp-(forms|mine|account|stock|item|calc|buffs|setting|speed|bgrid|bcard|groups|kind|tree|node|up-arrow|rows|troop|box)')
# Never copied: the lists' own things and what belongs to another count of lists.
SKIP = re.compile(r'\.sp-(app-acts|toast|controls|announce|ann-|dayrow|card\b|settings|on-computer|on-phone|calc-cell|calc-close)|\.sp-calculator:not\(\.open\)|lists-3|lists-three|@keyframes')


def blocks(text):
    """The body of every phone block, in order."""
    for found in re.finditer(r'@media \(max-width: 999px\) \{', text):
        depth, at = 1, found.end()
        while depth:
            depth += {'{': 1, '}': -1}.get(text[at], 0)
            at += 1
        yield text[found.end():at - 1]


def rules(body):
    """Each rule of a block as (selectors, declarations); comments and nested at-rules are passed over."""
    body = re.sub(r'/\*.*?\*/', '', body, flags=re.S)
    at = 0
    while True:
        opening = body.find('{', at)
        if opening < 0:
            return
        depth, closing = 1, opening + 1
        while depth:
            depth += {'{': 1, '}': -1}.get(body[closing], 0)
            closing += 1
        selectors, inside = body[at:opening].strip(), body[opening + 1:closing - 1].strip()
        at = closing
        if selectors.startswith('@') or '{' in inside:
            continue
        yield selectors, inside


def scoped(selectors):
    kept = []
    for one in [part.strip() for part in selectors.split(',')]:
        if SKIP.search(one) or not LEFT.search(one):
            continue
        one = one.replace('.sp-calculator.open', '.sp-calculator')
        kept.append('.sp-page.lists-4' + one[len('.sp-page'):] if one.startswith('.sp-page') else '.sp-page.lists-4 ' + one)
    return ', '.join(kept)


lines = []
for body in blocks(css):
    for selectors, inside in rules(body):
        mine = scoped(selectors)
        if mine:
            lines.append(f'  {mine} {{ {inside} }}')

# What a computer needs on top of the phone's choices: the left column is as tall as the lists, the calculator fills
# what the account and the stockpile leave of it, in its place, and has no way back to show.
lines += [
    '  .sp-page.lists-4 .sp-forms { align-self: stretch; height: 100%; min-height: 0; grid-template-rows: auto minmax(0, 1fr); align-content: stretch; }',
    '  .sp-page.lists-4 .sp-calculator { position: static; inset: auto; z-index: auto; min-height: 0; height: auto; padding: 0.5rem 0.5rem 0.375rem; border: 1px solid var(--glass-border); border-radius: 0.875rem; background: var(--glass); overflow: hidden; }',
    '  .sp-page.lists-4 .sp-calc-close, .sp-page.lists-4 .sp-calc-cells { display: none; }',
    # Training: Train and Promote both fit the column (her, 20:33: "make training and promoting fit together on that
    # thing"): the troops' box beside the troops (Train) or beside the name (Promote), the numbers in one row under them.
    '  .sp-page.lists-4 .sp-rows:has(> .sp-bcard.troop) { flex: 1; min-height: 0; grid-template-rows: none; grid-auto-rows: auto; align-content: stretch; gap: 0.375rem; overflow-y: auto; }',
    '  .sp-page.lists-4 .sp-bcard.building.troop, .sp-page.lists-4 .sp-bcard.building.troop.planned { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "name name" "line count" "stats stats"; align-items: center; align-content: center; justify-items: center; gap: 0.5rem 0.5rem; padding: 0.4375rem 0.5rem; }',
    '  .sp-page.lists-4 .sp-bcard.building.troop.promote { grid-template-areas: "name count" "line line" "stats stats"; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-bcard-name { grid-area: name; font-size: 0.9375rem; }',
    '  .sp-page.lists-4 .sp-troop-line { grid-area: line; }',
    '  .sp-page.lists-4 .sp-troop-count { grid-area: count; gap: 0.125rem; }',
    '  .sp-page.lists-4 .sp-troop-stats { grid-area: stats; flex-wrap: nowrap; gap: 0.5rem; }',
    '  .sp-page.lists-4 .sp-troop-pics img { width: 3rem; height: 3rem; }',
    '  .sp-page.lists-4 .sp-troop-pics img + img { margin-left: -1rem; }',
    '  .sp-page.lists-4 .sp-troop-side { gap: 0.25rem; }',
    '  .sp-page.lists-4 .sp-troop-go { margin-bottom: 1.75rem; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-bcard-name { justify-self: center; }',
    '  .sp-page.lists-4 .sp-bcard.troop.promote .sp-bcard-name { justify-self: start; padding-left: 0.375rem; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-set-box { height: 1.5rem; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-set-pick { font-size: 0.8125rem; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-box.troops { height: 2.125rem; width: 9rem; }',
    '  .sp-page.lists-4 .sp-bcard.troop .sp-box.troops .sp-box-in { font-size: 1rem; }',
    '  .sp-page.lists-4 .sp-troop-count > i, .sp-page.lists-4 .sp-troop-stat i { font-size: 0.6875rem; line-height: 1.15; }',
    '  .sp-page.lists-4 .sp-troop-stat b { font-size: 0.875rem; }',
    '  .sp-page.lists-4 .sp-troop-stat.points b { font-size: 0.9375rem; }',
    '  .sp-page.lists-4 .sp-troop-stat b img { width: 0.875rem; height: 0.875rem; }',
]
css = css.rstrip('\n') + '\n' + START + '\n@media (min-width: 1000px) {\n' + '\n'.join(lines) + '\n}\n' + END + '\n'
open(path, 'w').write(css)
print(len(lines), 'rules written')
