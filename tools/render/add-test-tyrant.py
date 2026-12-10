"""Adds a made-up Frostdragon Tyrant run to the render copy (tools/render/data/main.json): answers to the attendance
question (the battle_attendance rpc of supabase-stand-in.js) and full rosters, to see the Roster page at its fullest.
    python3 tools/render/add-test-tyrant.py BATTLE_DATE ALLIANCE_ID [ALLIANCE_ID ...]
Each alliance gets a roster on that battle day with 60 combatants and 40 fillers; 20 more players answer and are not
picked. Run it again to start over (it replaces what it added before). Shoot with RENDER_TIME inside the run."""
import json, random, sys

battle_date, alliance_ids = sys.argv[1], sys.argv[2:]
path = 'tools/render/data/main.json'
tables = json.load(open(path))
random.seed(7)
syllables = ['frost', 'ka', 'ri', 'thor', 'vel', 'mira', 'zen', 'dra', 'lux', 'ny', 'sol', 'eira', 'bjorn', 'ash', 'kai', 'ro']
def name_of(index):
    name = ''.join(random.choice(syllables) for _ in range(random.randint(2, 4))).capitalize()
    return (name + random.choice(['', '', 'X', '99', 'ˣ'])) [:16] if index % 9 else 'ImALongerNameHere'
people = []
for index in range(len(alliance_ids) * 100 + 20):
    arrive = random.choice([0, 0, 0, 30, 60, 120, 180])
    cannot = index % 23 == 5
    tier = random.choice([10, 11, 11, 12])
    people.append({'player_id': str(40000000 + index * 7919), 'name': name_of(index), 'avatar': None,
      'power': random.randint(60, 420) * 1000000, 'furnace': 30, 'labyrinth': random.randint(800, 6400),
      'troops': [{'type': kind, 'tier': tier, 'fc': random.randint(3, 10)} for kind in ['infantry', 'lancer', 'marksman']],
      'skills': {kind: (random.randint(0, 5) if tier == 12 else None) for kind in ['infantry', 'lancer', 'marksmen']},
      'cannot_attend': cannot, 'arrive_minute': None if cannot else arrive,
      'leave_minute': None if cannot else random.choice([240, 360, 420, 420]), 'answered_at': f'2026-12-1{index % 9}T10:00:00Z'})
tables['battle_attendance_rows'] = people
tables['rosters'] = [one for one in tables.get('rosters', []) if not (one['event_type_id'] == 'tyrant' and one['event_date'] == battle_date)]
tables['roster_members'] = []
member_id = 1
for number, alliance_id in enumerate(alliance_ids):
    roster_id = 900 + number
    tables['rosters'].append({'id': roster_id, 'event_type_id': 'tyrant', 'event_date': battle_date, 'alliance_id': alliance_id,
      'status': 'in_progress'})
    for place, person in enumerate(people[number * 100:(number + 1) * 100]):
        tables['roster_members'].append({'id': member_id, 'roster_id': roster_id, 'in_game_id': person['player_id'],
          'in_game_name': person['name'], 'member_role': 'joiner' if place < 60 else 'filler', 'sort_order': place})
        member_id += 1
tables['event_run_alliances'] = [{'event_type_id': 'tyrant', 'event_date': '2026-10-25', 'qualifying_power': 18400000000}]
json.dump(tables, open(path, 'w'))
print(len(people), 'answers,', len(alliance_ids), 'rosters')
