"""Inventory of State Hub: for every event, what the site holds and what is only collected elsewhere.

Run from the repo root:
    python3 tools/inventory/inventory.py [SCREENSHOTS_FOLDER] > /tmp/inventory.md

SCREENSHOTS_FOLDER is a checkout of the "screenshots" branch (default /home/claude/wos-screenshots).
Dates come from tools/render/data/dates-summary.json, made with tools/inventory/dates-summary.sql;
without it the dates columns are left empty.

For each event (its parts folded in) it lists:
  - dates: schedules in the database, how many are estimated, how many say they were seen in game
  - catalog: phases, steps, reward lists, point sources, rules lines (point sources in the "rules",
    "how-to" and "predictions" lists), buildings
  - results: results saved in the database
  - notes: its notes/events file
  - captures: the data/captures files that name it (facts collected but maybe not on the site)
  - screenshots: how many of her screenshots are filed under it
  - old app: text fields the old Apps Script app had for it that the site's text has not
Then everything that matches no event: captures files, notes files, screenshot folders,
database schedules and old-app events.
"""

import json
import os
import re
import sys
from collections import Counter, defaultdict

REPO = os.getcwd()
SCREENSHOTS = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/wos-screenshots'


def load_json(path):
    with open(os.path.join(REPO, path), encoding='utf-8') as file:
        return json.load(file)


def read_text(path):
    with open(path, encoding='utf-8', errors='replace') as file:
        return file.read()


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower().replace("'", '')).strip('-')


event_types = load_json('data/catalog/event-types.json')
texts = load_json('data/text/en.json')
by_id = {event['id']: event for event in event_types}
parts_of = defaultdict(list)
for event in event_types:
    if event.get('partOf'):
        parts_of[event['partOf']].append(event['id'])


def family(event_id):
    """The event and every part under it, at any depth."""
    ids = [event_id]
    for part in parts_of.get(event_id, []):
        ids += family(part)
    return ids


def name_of(event_id):
    return texts.get(f'eventType.{event_id}.name', event_id)


# Every way an event may be written in a file name or a note: its id, its name, its short name.
def names_for(event_id):
    found = {event_id, slug(name_of(event_id))}
    short = texts.get(f'eventType.{event_id}.shortName')
    if short:
        found.add(slug(short))
    found.add(slug(re.sub(r'\(.*?\)', '', name_of(event_id))))
    return {name for name in found if len(name) >= 3}


# Catalog counts per event id.
def count_by_event(path):
    return Counter(row.get('eventTypeId') for row in load_json(path))


phases = count_by_event('data/catalog/event-phases.json')
steps = count_by_event('data/catalog/event-steps.json')
RULES_LISTS = {'rules', 'how-to', 'predictions'}
points, rules = Counter(), Counter()
for source in load_json('data/catalog/point-sources.json'):
    (rules if source.get('list') in RULES_LISTS else points)[source['eventTypeId']] += 1
buildings = count_by_event('data/catalog/event-buildings.json')
reward_lists = defaultdict(set)
for reward in load_json('data/catalog/rewards.json'):
    reward_lists[reward['eventTypeId']].add(reward.get('list') or 'rewards')

# Dates from the database copy.
dates, results = {}, {}
dates_path = os.path.join(REPO, 'tools/render/data/dates-summary.json')
if os.path.exists(dates_path):
    summary = json.load(open(dates_path))
    if isinstance(summary, list):  # the tool's answer as returned: [{"summary": {...}}]
        summary = summary[0]['summary']
    dates = {row['event_type_id']: row for row in summary.get('schedules') or []}
    results = {row['event_type_id']: row['results'] for row in summary.get('results') or []}

# Notes files.
notes_dir = os.path.join(REPO, 'notes/events')
notes_files = sorted(name[:-3] for name in os.listdir(notes_dir) if name.endswith('.md'))

# Captures: which files name which event (by its name, short name or id).
captures_dir = os.path.join(REPO, 'data/captures')
captures = {name: read_text(os.path.join(captures_dir, name)).lower()
            for name in sorted(os.listdir(captures_dir)) if name.endswith('.md')}
captures_skip = {'README.md', 'screenshot-index.md', 'game-vs-guides.md'}

# Screenshots: every picture in the screenshots branch, by folder and file name.
pictures = []
for folder, _, files in os.walk(SCREENSHOTS):
    if '/.git' in folder:
        continue
    for name in files:
        if name.lower().endswith(('.png', '.jpg', '.jpeg', '.mp4', '.webp')):
            pictures.append(os.path.relpath(os.path.join(folder, name), SCREENSHOTS))

# Old app: the text fields each old event type had.
old_setup = read_text(os.path.join(REPO, 'old-app/Setup.gs'))
block = old_setup[old_setup.index('const STARTING_EVENT_TYPES'):]
block = block[:block.index('\n];')]
old_events = {}
for match in re.finditer(r"\{ id: '([^']+)'(.*?)(?=\n  \{ id: '|\Z)", block, re.S):
    fields = set(re.findall(r"(\w+): '[^']", match.group(2)))  # only fields with text
    old_events[match.group(1)] = fields
# Fields that are settings, not text: the catalog holds them as keys.
# Old-app text she does not want on the site (her words in the notes/events file).
NOT_WANTED = {('foundry', 'notes'), ('canyon', 'notes')}  # canyon-clash.md, 1 Dec: "the note from canyon is trash"
SETTINGS = {'imageFile', 'category', 'color', 'colorEnd', 'icon', 'sortOrder', 'partOf', 'timelineColor',
            'lineColor', 'opponentCount', 'resultType', 'resultsBy', 'resultsFrom', 'groupCount', 'groupWord',
            'datesLocked', 'logoColors'}


def old_missing(event_id):
    fields = old_events.get(event_id)
    if fields is None:
        return None
    have = set(by_id.get(event_id, {})) | {key.split('.')[2] for key in texts
                                          if key.startswith(f'eventType.{event_id}.')}
    return sorted(field for field in fields - SETTINGS - have if (event_id, field) not in NOT_WANTED)


used_notes, used_captures, used_pictures, used_dates = set(), set(), set(), set()
rows = []
top_events = sorted((event for event in event_types if not event.get('partOf')),
                    key=lambda event: (event['category'], name_of(event['id']).lower()))
for event in top_events:
    ids = family(event['id'])
    names = set().union(*(names_for(one) for one in ids))
    words = {name_of(one).lower() for one in ids if len(name_of(one)) >= 5}

    schedules = sum(dates.get(one, {}).get('schedules', 0) for one in ids)
    estimated = sum(int(dates.get(one, {}).get('estimated') or 0) for one in ids)
    in_game = sum(dates.get(one, {}).get('seen_in_game', 0) for one in ids)
    used_dates.update(one for one in ids if one in dates)

    notes = [name for name in notes_files if name in names or any(name.startswith(n) or n.startswith(name)
                                                                     for n in names if len(n) >= 6)]
    used_notes.update(notes)
    found_captures = [name[:-3] for name, text in captures.items()
                      if name not in captures_skip and (name[:-3] in names or any(word in text for word in words))]
    used_captures.update(name + '.md' for name in found_captures)
    found_pictures = [path for path in pictures if path.split('/')[0] in names
                      or any(name in slug(path) for name in names if len(name) >= 5)]
    used_pictures.update(found_pictures)

    lists = sorted(set().union(*(reward_lists.get(one, set()) for one in ids)))
    missing_old = [old_missing(one) for one in ids]
    old_text = ', '.join(sorted({field for fields in missing_old if fields for field in fields}))
    in_old = any(fields is not None for fields in missing_old)

    rows.append({
        'name': name_of(event['id']), 'id': event['id'], 'category': event['category'],
        'parts': len(ids) - 1,
        'dates': (f"{schedules}" + (f" ({estimated} est.)" if estimated else '') if schedules else 'none')
        if dates else '?',
        'in_game': (str(in_game) if in_game else '-') if dates else '?',
        'phases': sum(phases[one] for one in ids), 'steps': sum(steps[one] for one in ids),
        'rewards': ', '.join(lists) or '-', 'points': sum(points[one] for one in ids),
        'buildings': sum(buildings[one] for one in ids),
        'rules': sum(rules[one] for one in ids),
        'results': (str(sum(results.get(one, 0) for one in ids)) or '-') if dates else '?',
        'notes': ', '.join(notes) or '-', 'captures': ', '.join(found_captures) or '-',
        'pictures': len(found_pictures), 'old': ('not in old app' if not in_old else (old_text or 'all carried')),
    })

out = []
out.append('# State Hub inventory\n')
out.append(f'{len(top_events)} events ({len(event_types)} with their parts). '
           f'"est." = schedules with estimated dates. In game = schedules whose note says the dates were seen in game.\n')
for category in sorted({row['category'] for row in rows}):
    group = [row for row in rows if row['category'] == category]
    out.append(f'\n## {category} ({len(group)})\n')
    out.append('| Event | Schedules | In game | Phases / steps | Reward lists | Points | Rules lines | Results | Notes | Captures | Shots | Old app text not on the site |')
    out.append('|---|---|---|---|---|---|---|---|---|---|---|---|')
    for row in group:
        parts = f" (+{row['parts']} parts)" if row['parts'] else ''
        out.append(f"| {row['name']}{parts} | {row['dates']} | {row['in_game']} | {row['phases']} / {row['steps']} | "
                   f"{row['rewards']} | {row['points'] or '-'} | {row['rules'] or '-'} | {row['results'].replace('0', '-') if row['results'] == '0' else row['results']} | {row['notes']} | {row['captures']} | "
                   f"{row['pictures'] or '-'} | {row['old']} |")

out.append('\n## Matching no event\n')
out.append('- Notes files: ' + (', '.join(sorted(set(notes_files) - used_notes)) or 'none'))
out.append('- Captures files: ' + (', '.join(sorted(set(captures) - used_captures - captures_skip)) or 'none'))
folders = Counter(path.split('/')[0] if '/' in path else '(top)' for path in pictures if path not in used_pictures)
out.append('- Screenshots not under any event name, by folder: ' +
           (', '.join(f'{folder} {count}' for folder, count in sorted(folders.items())) or 'none'))
out.append('- Database schedules for ids not in the catalog: ' +
           (', '.join(sorted(set(dates) - set(by_id))) or 'none'))
out.append('- Old app events not in the catalog: ' + (', '.join(sorted(set(old_events) - set(by_id))) or 'none'))
no_dates = [row['name'] for row in rows if row['dates'] == 'none']
out.append(f'- Events with no dates in the database ({len(no_dates)}): ' + ', '.join(no_dates))
print('\n'.join(out))
