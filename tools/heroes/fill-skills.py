"""Writes the SQL that fills the hero skill tables (supabase/hero-skills.sql) from data/captures/hero-skills-wiki.json
and skill-labels.json, with the groups and the tests that settle them. Run: python3 tools/heroes/fill-skills.py > supabase/hero-skills-fill.sql; the database runs that file from GitHub in one go"""
import json, re, sys

wiki = json.load(open('data/captures/hero-skills-wiki.json'))
labels = json.load(open('data/captures/skill-labels.json'))

# The groups, in the order the page shows them; a note says what settles each.
GROUPS = [
    ('damage_lethality', 'Damage Up and Lethality Up', 'Damage dealt and Lethality are one group: they add (her runs 13-15).'),
    ('attack', 'Attack Up', 'Its own group: multiplies with Damage Up (her runs 11, 17); copies add (runs 16, 19, 20).'),
    ('enemy_defense_down', 'Enemy Defense Down', 'Its own group: multiplies with the others (her run 21; WOS Nerds tests).'),
    ('health', 'Health Up', 'Multiplies with the others, by more than its percentage (her run 22).'),
    ('defense', 'Defense Up', None),
    ('damage_taken_down', 'Damage Taken Down', None),
    ('enemy_attack_down', 'Enemy Attack Down', None),
    ('enemy_damage_down', 'Enemy Damage Down', None),
    ('enemy_lethality_down', 'Enemy Lethality Down', None),
    ('enemy_damage_taken_up', 'Enemy Damage Taken Up', None),
    ('normal_attack_damage_up', 'Normal Attack Damage Up', None),
    ('skill_damage_up', 'Skill Damage Up', None),
    ('normal_skill_damage_taken_down', 'Normal Attack and Skill Damage Taken Down', None),
    ('critical_rate', 'Critical Rate', None),
    ('dodge_rate', 'Dodge Rate Up', None),
    ('shield', 'Shield Value Up', None),
    ('extra_damage_vs_type', 'Extra Damage to a troop type', None),
    ('own_attack_down', 'Own troops Attack Down', None),
]

def group_of(label):
    """The group a label belongs to, read from the label's words."""
    rules = [
        (r'^Normal Attack Damage Taken Down|^Skill Damage Taken Down', 'normal_skill_damage_taken_down'),
        (r'^Normal Attack Damage Up', 'normal_attack_damage_up'),
        (r'^Skill Damage Up', 'skill_damage_up'),
        (r'^Enemy .*Defense Down', 'enemy_defense_down'),
        (r'^Enemy .*Attack Down', 'enemy_attack_down'),
        (r'^Enemy .*Lethality Down', 'enemy_lethality_down'),
        (r'^Enemy .*Damage Taken Up', 'enemy_damage_taken_up'),
        (r'^Enemy .*Damage( Dealt)? Down', 'enemy_damage_down'),
        (r'^Extra Damage to', 'extra_damage_vs_type'),
        (r'Damage Taken Down', 'damage_taken_down'),
        (r'^Damage Up|Lethality Up', 'damage_lethality'),
        (r'Attack Up', 'attack'),
        (r'Attack Down', 'own_attack_down'),
        (r'Defense Up', 'defense'),
        (r'Health Up', 'health'),
        (r'^Critical Rate', 'critical_rate'),
        (r'^Dodge Rate', 'dodge_rate'),
        (r'^Shield Value', 'shield'),
    ]
    for pattern, group in rules:
        if re.search(pattern, label):
            return group
    raise SystemExit('no group for label: ' + label)

# Skills a test has put in their group (hero, slot).
CONFIRMED = {('Jasser', 1), ('Blanchette', 1), ('Seo-yoon', 1), ('Hendrik', 1), ('Patrick', 1)}

FACILITY = ("Lv.1 Tech Facility. Leader 1,000 T6 of each type; defender 2,000 T6 of each type (+12% attack, +10% defense, "
            "lethality, health); joiners T1 infantry; no pets. Measured: defender injured + lightly injured (base 876, run 1).")
HER = "Roxanne, facility tests (Claude Sheet 'WOS rally tests', Facility tests tab)"
TESTS = [
    ('Each skill alone: Jasser, Blanchette, Seo-yoon', HER, '2026-11-03', FACILITY,
     'Runs 2, 7, 8, 9: each joiner alone at +10% (skill level 2): 964 = 876 x 1.100.',
     'A joiner adds its first expedition skill only; each gives exactly its percentage.',
     [('Jasser', 1), ('Blanchette', 1), ('Seo-yoon', 1)]),
    ('Jasser and Blanchette add', HER, '2026-11-04', FACILITY,
     'Runs 13-15: Jasser + Blanchette, Jasser x 2, Blanchette x 2 all give 1,052 = 876 x 1.20.',
     'Damage dealt (Jasser) and Lethality (Blanchette) are one group: they add. Copies add.',
     [('Jasser', 1), ('Blanchette', 1)]),
    ('Seo-yoon copies add', HER, '2026-11-04', FACILITY,
     'Run 16: Seo-yoon x 2 = 1,052 (x1.20). Run 20: Seo-yoon x 4 = 1,228 (x1.40).',
     'Attack Up copies add.',
     [('Seo-yoon', 1)]),
    ('Attack multiplies with damage and lethality', HER, '2026-11-03', FACILITY,
     'Run 11: Seo-yoon + Jasser = 1,061. Run 17: Blanchette + Seo-yoon = 1,061. 876 x 1.10 x 1.10 = 1,060.',
     'Attack Up is a group of its own, apart from Damage Up and Lethality Up.',
     [('Seo-yoon', 1), ('Jasser', 1), ('Blanchette', 1)]),
    ('Leader and joiner share groups', HER, '2026-11-04', FACILITY,
     'Runs 24-26, leader Seo-yoon (lv2): no joiner 1,232; + joiner Seo-yoon 1,345 (1,344 if they share a group, '
     '1,355 if not); + joiner Jasser 1,357 (predicted 1,355).',
     "The leader's and the joiners' skills fall into the same groups.",
     [('Seo-yoon', 1), ('Jasser', 1)]),
    ('Hendrik is a group of its own', HER, '2026-11-04', FACILITY,
     'Run 21: Blanchette + Seo-yoon + Jasser + Hendrik = 1,274, which fits Hendrik as its own x1.10 group. '
     'Hendrik level assumed 2.',
     'Enemy Defense Down multiplies with the other groups.',
     [('Hendrik', 1), ('Blanchette', 1), ('Seo-yoon', 1), ('Jasser', 1)]),
    ('Patrick (Health Up) multiplies', HER, '2026-11-04', FACILITY,
     'Run 22: Jasser + Seo-yoon + Hendrik + Patrick = 1,332, above the 1,284 another x1.10 group would give. '
     'Patrick level to confirm.',
     'Health Up multiplies with the others and gives more than its percentage; how much more is not understood yet.',
     [('Patrick', 1), ('Jasser', 1), ('Seo-yoon', 1), ('Hendrik', 1)]),
    ('Norah in place of Jasser', HER, '2026-11-04', FACILITY,
     'Run 23: Norah + Seo-yoon + Hendrik + Patrick = 1,322, against 1,332 with Jasser (run 22). Norah level assumed 2.',
     'Not settled: which group Norah falls into.',
     [('Norah', 1)]),
    ('Hendrik copies add', 'WOS Nerds Discord, xeneo (April 2025), numbers checked 18 Dec 2026', '2025-04-01',
     'Bear trap rallies, Hendrik joiners at skill level 2.',
     'Base 10,983; 1 Hendrik 12,081 (x1.100); 2 Hendrik 13,179 (x1.200).',
     'Enemy Defense Down copies add.',
     [('Hendrik', 1)]),
    ('Jessie copies add, Jessie and Hendrik multiply', "WOS Nerds Discord, 'i love roar' (May 2025), numbers checked 18 Dec 2026",
     '2025-05-01', 'Bear trap rallies, joiners at skill level 1.',
     'Base 15,043; 2 Jessie 16,548 (x1.100); 1 Jessie + 1 Hendrik 16,585 (x1.05 x 1.05); '
     '2 Jessie + 1 Hendrik 17,375 (x1.10 x 1.05).',
     'Jessie copies add; Jessie and Hendrik are different groups. Jessie was not tested with Jasser or Blanchette.',
     [('Jessie', 1), ('Hendrik', 1)]),
]

def quoted(value):
    return 'null' if value is None else "'" + str(value).replace("'", "''") + "'"

def generation_of(text):
    found = re.match(r'Generation (\d+)', text)
    return found.group(1) if found else 'null'

lines = ['delete from skill_test_skills; delete from skill_tests; delete from skill_effects;',
         'delete from hero_skills; delete from skill_groups; delete from heroes;']
for order, (group_id, name, note) in enumerate(GROUPS, 1):
    lines.append(f'insert into skill_groups (id, name, sort_order, note) values ({quoted(group_id)}, {quoted(name)}, {order}, {quoted(note)});')

labels_by_hero = {hero['name']: hero['expedition'] for hero in labels['heroes']}
kinds = labels['kinds']
for hero in wiki['heroes']:
    troop = 'Marksman' if hero['class'].startswith('Marksm') else hero['class']
    lines.append(f"insert into heroes (id, name, generation, rarity, troop_type) values ({quoted(hero['wiki'])}, {quoted(hero['name'])}, "
                 f"{generation_of(hero['generation'])}, {quoted(hero['rarity'])}, {quoted(troop)});")
    for kind in ('exploration', 'expedition'):
        for slot, (name, text) in enumerate(hero[kind], 1):
            game_text, read_on = None, None
            if kind == 'expedition':
                labelled = labels_by_hero[hero['name']][slot - 1]
                if 'game_text' in labelled:
                    game_text, read_on = labelled['game_text'], '2026-12-18'
            lines.append(f"insert into hero_skills (hero_id, kind, slot, name, wiki_text, game_text, game_read_on) values "
                         f"({quoted(hero['wiki'])}, '{kind}', {slot}, {quoted(name)}, {quoted(text)}, {quoted(game_text)}, {quoted(read_on)});")
            if kind != 'expedition':
                continue
            # One row per label: the game's labels where read, else the label of each wording kind.
            if 'game_labels' in labelled:
                rows = [(label, 'game', kinds[labelled['kinds'][min(i, len(labelled['kinds']) - 1)]]['wording'])
                        for i, label in enumerate(labelled['game_labels'])]
            else:
                rows = []
                for kind_id in labelled['kinds']:
                    label = kinds[kind_id]['label']
                    if kind_id in ('not_combat', 'stun'):
                        continue
                    for part in label.split(' + '):
                        part = re.sub(r' \(.*\)$', '', part).replace('<troop>', 'troop type').replace(', one per troop type', '')
                        rows.append((part, 'wording', kinds[kind_id]['wording']))
            in_group = 'confirmed' if (hero['name'], slot) in CONFIRMED else 'by label'
            for position, (label, source, wording) in enumerate(rows, 1):
                lines.append(
                    f"insert into skill_effects (skill_id, position, label, label_from, wording_kind, group_id, in_group) "
                    f"select id, {position}, {quoted(label)}, '{source}', {quoted(wording)}, {quoted(group_of(label))}, '{in_group}' "
                    f"from hero_skills where hero_id = {quoted(hero['wiki'])} and kind = 'expedition' and slot = {slot};")

slug = {hero['name']: hero['wiki'] for hero in wiki['heroes']}
for title, source, tested_on, setup, numbers, conclusion, skills in TESTS:
    lines.append(f"with test as (insert into skill_tests (title, source, tested_on, setup, numbers, conclusion) values "
                 f"({quoted(title)}, {quoted(source)}, {quoted(tested_on)}, {quoted(setup)}, {quoted(numbers)}, {quoted(conclusion)}) returning id) "
                 f"insert into skill_test_skills (test_id, skill_id) select test.id, skill.id from test, hero_skills skill "
                 f"where skill.kind = 'expedition' and (skill.hero_id, skill.slot) in ("
                 + ', '.join(f"({quoted(slug[name])}, {slot})" for name, slot in skills) + ');')

sys.stdout.write('\n'.join(lines) + '\n')
