"""Fills the current transfer's lists in tools/render/data/main.json to the most they can hold (35 ordinary invites,
20 open places), with made-up players copied from the ones already there, so renders show a full page (Roxanne,
7 Dec: "if you know we can have 20 of them, then you put 20 of them"). Run after add-test-transfers.py.

Usage: python3 tools/render/fill-invites.py [WINDOW_ID]
"""
import json
import random
import sys

path = 'tools/render/data/main.json'
data = json.load(open(path))
invites = data['transfer_invites']
window = int(sys.argv[1]) if len(sys.argv) > 1 else max(row['window_id'] for row in invites if row['list'] == 'ordinary')
random.seed(7)
next_id = max(row['id'] for row in invites) + 1
next_player = max(int(row['player_id']) for row in invites) + 1
for list_name, most in (('ordinary', 35), ('open', 20)):
    rows = [row for row in invites if row['window_id'] == window and row['list'] == list_name]
    models = rows or [row for row in invites if row['list'] == 'ordinary']
    while len(rows) < most:
        row = dict(models[len(rows) % len(models)])
        row.update(id=next_id, player_id=next_player, list=list_name, position=len(rows) + 1, window_id=window,
                   name=f'Player {len(rows) + 1}', power=round(random.uniform(0.3e9, 1.4e9)))
        rows.append(row); invites.append(row)
        next_id += 1; next_player += 1
    print(f'{list_name}: {len(rows)}')
json.dump(data, open(path, 'w'))
