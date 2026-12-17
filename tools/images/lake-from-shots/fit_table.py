# Which lake pieces meet each other (src/data/lake-pieces.json "fits" and "open"), from where each piece's ice touches
# its edges: two pieces meet along an edge when at most 3 of its 48 spots disagree (the pieces the game shows side by
# side differ by 0-3, the others by 7 or more); a side with no ice at all is open (it can face land).
#   python3 fit_table.py REPO        (run after a piece is added, e.g. by add_one_piece.py)
import json, sys
FILE = f'{sys.argv[1]}/src/data/lake-pieces.json'
table = json.load(open(FILE))
EDGES = [('TR', 'LB'), ('RB', 'TL'), ('BL', 'RT'), ('LT', 'BR')]
apart = lambda a, b: sum(x != y for x, y in zip(a, b))
for piece in table:
    piece['fits'] = {side: [other['name'] for other in table if apart(piece['edges'][side], other['edges'][theirs]) <= 3] for side, theirs in EDGES}
    piece['open'] = [side for side, _ in EDGES if '1' not in piece['edges'][side]]
json.dump(table, open(FILE, 'w'), indent=0)
print(len(table), 'pieces')
