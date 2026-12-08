"""Adds made-up fort holders to tools/render/data/main.json, so Fortress renders show a full page: every fort and
stronghold of a season, all 8 phases, held by one of the alliances. None of it is in the database.

Usage: python3 tools/render/add-test-forts.py [SEASON]   (16 when not given)
"""
import json
import random
import sys

random.seed(8)
path = 'tools/render/data/main.json'
data = json.load(open(path))
season = int(sys.argv[1]) if len(sys.argv) > 1 else 16
forts = ['F%d' % number for number in range(1, 13)] + ['SH%d' % number for number in range(1, 5)]
alliances = [alliance['id'] for alliance in data['alliances']]
rows = []
for phase in range(1, 9):
    for fort in forts:
        # Strongholds go to the four main alliances; forts to any alliance, academies included.
        holder = random.choice(alliances[:4] if fort.startswith('SH') else alliances)
        rows.append({'id': len(rows) + 1, 'season': season, 'phase': phase, 'fort': fort, 'alliance_id': holder,
                     'credited_to': None, 'reserved_for_leads': 0, 'battle_time_utc': None})
data['fort_assignments'] = rows
json.dump(data, open(path, 'w'))
print('fort holders:', len(rows))
