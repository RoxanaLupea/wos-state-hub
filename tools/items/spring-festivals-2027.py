"""Writes Valentine's 2027 (Sweetheart Season) and Lunar New Year 2027 (Gilded Jade) into the catalog.

Every value is read from emi wos's two preview videos (data/captures/spring-festivals-2027.md). Run again after a change here:
it takes its own rows out first, so nothing is written twice.
"""
import copy, json, re
SOURCE = 'emi-wos preview video (guide), read 31 Dec 2026'
PATHS = {name: f'data/catalog/{name}.json' for name in ('rewards', 'items', 'event-types', 'point-sources')}
PATHS['text'] = 'data/text/en.json'
data = {name: json.load(open(path, encoding='utf-8')) for name, path in PATHS.items()}
rewards, items, types, sources, text = (data[n] for n in ('rewards', 'items', 'event-types', 'point-sources', 'text'))

NEW_PARTS = ['snap-spree', 'roses-and-love-poems', 'sweet-dreams-shop', 'love-symphony', 'sweetheart-top-up',
             'attack-of-the-nian', 'lucky-spring', 'gilded-jade-kasia', 'symphony-of-the-new-year', 'pot-of-fortune', 'gilded-jade-top-up']
def ours(row):
    return row.get('eventTypeId') in NEW_PARTS + ['lunar-new-year', 'valentines'] or \
        (row.get('eventTypeId') == 'king-of-spring' and row.get('list') in ('ranking', 'rules'))
gone = {r['id'] for r in rewards if ours(r)} | {s['id'] for s in sources if ours(s)}
rewards[:] = [r for r in rewards if not ours(r)]
sources[:] = [s for s in sources if not ours(s)]
types[:] = [t for t in types if t['id'] not in NEW_PARTS]
for key in [k for k in text if re.sub(r'\.[^.]+$', '', re.sub(r'^(reward|pointSource|eventType)\.', '', k)) in gone | set(NEW_PARTS)]:
    del text[key]
order = max(r['sortOrder'] for r in rewards) + 1
rule_order = max(s['sortOrder'] for s in sources) + 1

def add(event, list_, item, tile, quantity, label='', band='', section='', note=''):
    global order
    base = 'rw-' + re.sub(r'[^a-z0-9]+', '-', '-'.join(x for x in (event, list_, section, band, label, item) if x).lower()).strip('-')
    ident, n = base, 2
    known = add.known
    while ident in known: ident, n = f'{base}-{n}', n + 1
    known.add(ident)
    row = {'id': ident, 'eventTypeId': event, 'list': list_}
    if band: row['band'] = band
    if section: row['section'] = section
    row.update(itemId=item, tile=tile, quantity=quantity, sortOrder=order, source=SOURCE)
    rewards.append(row); order += 1
    if label: text[f'reward.{ident}.rowLabel'] = label
    if note: text[f'reward.{ident}.note'] = note
add.known = {r['id'] for r in rewards}

def many(event, list_, rows, **more):
    for label, *tiles in rows:
        for item, tile, quantity in tiles: add(event, list_, item, tile, quantity, label=label, **more)

def rule(event, words):
    global rule_order
    ident = f'p{event}-{rule_order}'
    sources.append({'id': ident, 'eventTypeId': event, 'list': 'rules', 'sortOrder': rule_order}); rule_order += 1
    text[f'pointSource.{ident}.task'] = words

def copy_rows(source, list_, target, change=lambda row, label: (row, label)):
    """The same rows as another festival's part, where the videos show the same ones."""
    for r in [r for r in rewards if r['eventTypeId'] == source and r['list'] == list_]:
        words = {k: text.get(f"reward.{r['id']}.{k}", '') for k in ('rowLabel', 'note')}
        row, label = change(copy.copy(r), words['rowLabel'])
        if row: add(target, list_, row['itemId'], row['tile'], row['quantity'], label, row.get('band', ''), row.get('section', ''), words['note'])

# Frostjade's picture was in the folder already, only not linked.
next(i for i in items if i['id'] == 'frostjade')['imageFile'] = 'items/frostjade.png'
def item(ident, name, picture='', label=''):
    if not any(i['id'] == ident for i in items):
        items.append({'id': ident, **({'imageFile': picture} if picture else {})})
    text[f'item.{ident}.name'] = name
    if label: text[f'item.{ident}.label'] = label

def event(ident, name, **more):
    types.append({'id': ident, **more}); text[f'eventType.{ident}.name'] = name; text[f'eventType.{ident}.shortName'] = name

# ---- the short names of what the videos show ----
O, P, B, G = 'orange', 'purple', 'blue', 'green'
def t(item_, tile): return lambda n: (item_, tile, n)
sv, rose, rosepoint, fc = t('sweet-voucher', O), t('sweetheart-rose', O), t('love-poem-rose', P), t('fire-crystal', O)
shard, ess, key, enh = t('mythic-general-hero-shard', O), t('essence-stones', O), t('gold-key', P), t('enhancement-xp-component', P)
enh10, can, badge, fj = t('enhancement-xp-component-10', G), t('pet-can-unnamed', B), t('mystery-badge', O), t('frostjade', O)
gems, gemsO, gems1k, gems100 = t('gems', P), t('gems', O), t('gems-1000', O), t('gems-100', P)
swordP, flagP = t('epic-expedition-skill-manual', P), t('epic-exploration-manual', P)      # by their pictures: crossed swords, a flag
sword, flag = t('mythic-exploration-manual', O), t('mythic-expedition-skill-manual', O)
s5, c5, r5, tr5 = (t(f'speedup-{k}-5m', G) for k in ('general', 'construction', 'research', 'training'))
s1, c1, r1, tr1 = (t(f'speedup-{k}-1h', B) for k in ('general', 'construction', 'research', 'training'))
s3, s8, xp5, xp10 = t('speedup-general-3h', P), t('speedup-general-8h', O), t('hero-xp-5k', B), t('hero-xp-10k', P)
gear, luck, charmbox, chest = t('chief-gear-materials-chest', O), t('lucky-hero-gear-chest', O), t('random-chief-charm-material-chest', O), t('secured-resource-supply-chest', B)
token = t('skin-token', O)
meat, wood, coal, iron = (t(k + '-10k', B) for k in ('meat', 'wood', 'coal', 'iron'))

for ident, name in [('sweet-voucher', 'Sweet Voucher'), ('sweetheart-rose', 'Golden rose (shop currency), name not seen'),
    ('love-poem-rose', 'Red rose (track points), name not seen'), ('sweetheart-nameplate-unnamed', 'Purple nameplate, name not seen'),
    ('chocolate-workshop', 'Chocolate Workshop'), ('sweet-sentiments-avatar-frame', 'Sweet Sentiments Avatar Frame (Permanent)'),
    ('sweet-sentiments-name-card', 'Sweet Sentiments Name Card (Permanent)'), ('shy-emote', 'Action Emote: Shy'),
    ('sweetheart-skin-3d', 'Valentine skin, not shown yet (3-Day)'), ('sweetheart-skin-14d', 'Valentine skin, not shown yet (14-Day)'),
    ('sweetheart-skin', 'Valentine skin, not shown yet'), ('sweetheart-heart-city-unnamed', 'City skin with a pink heart, name not seen'),
    ('sweetheart-march-unnamed', 'Valentine reward, not shown yet'),
    ('cosmic-riches-avatar-frame', 'Cosmic Riches Avatar Frame (Permanent)'), ('cosmic-riches-name-card', 'Cosmic Riches Name Card (Permanent)'),
    ('cosmic-riches-name-card-7d', 'Cosmic Riches Name Card (7-Day)'), ('cosmic-riches-name-card-3d', 'Cosmic Riches Name Card (3-Day)'),
    ('gala-shadowlight', 'Gala Shadowlight'), ('pop-pop-emote', 'Action Emote: Pop Pop'), ('prosperity-city-skin', 'Custom City Skin: Prosperity'),
    ('gilded-jade-skin-3d', 'City skin with a sheep, name not seen (3-Day)'), ('gilded-jade-skin-14d', 'City skin with a sheep, name not seen (14-Day)'),
    ('gilded-jade-march-unnamed', 'March skin with a sheep, name not seen'), ('pot-ticket', 'Pot Ticket')]: item(ident, name)

# ================= Valentine's: Sweetheart Season =================
V = dict(category='special', color='#E0527F', colorEnd='#A92F57', partOf='valentines')
event('snap-spree', 'Snap Spree', partDays=[1, 7], festivalPart='main-game', festivalGame='snap', icon='star', sortOrder=1, **V)
event('roses-and-love-poems', 'Roses and Love Poems', partDays=[1, 7], festivalPart='pass', icon='flag', sortOrder=2,
      clubNames=['Free', 'Fragrant Bloom', 'Garden of Fragrance'], **V)
event('sweet-dreams-shop', 'Sweet Dreams Shop', partDays=[1, 8], festivalPart='shop', icon='gift', sortOrder=3, **V, shopLook={
    'card': ['#CB3E6D', '#D0416F 40%', '#D64A78 78%'], 'daily': ['#F1B44C 25%', '#F4C057 50%', '#F8D063 78%'], 'price': '#FBE3EA', 'dailyPrice': '#FDF5D2',
    'ink': '#8C2348', 'dailyInk': '#715B38', 'line': 'rgba(255,255,255,0.28)', 'snow': ['#F6E9F0', '#FBEDDF']})
event('love-symphony', 'Love Symphony', partDays=[1, 7], festivalPart='board', icon='star', sortOrder=4, **V,
      boardLook={'frame': '#7A3A35', 'cell': ['rgba(255,214,227,0.92)', 'rgba(255,176,201,0.88)'], 'line': 'rgba(176,52,98,0.32)', 'ink': '#B4245A', 'band': ['#E0527F', '#A92F57']})
event('sweetheart-top-up', 'Top-up Benefits', partDays=[1, 7], festivalPart='top-up', icon='gift', sortOrder=5, **V)

snaps = [(8, 850, '2.993%'), (7, 400, '8.814%'), (6, 200, '12.678%'), (5, 100, '19.386%'), (4, 50, '22.425%'), (3, 25, '16.523%'), (2, 10, '11.613%'), (1, 5, '3.572%')]
for count, roses, chance in snaps: add('snap-spree', 'exits', *rose(roses), label=str(count), note=chance)
many('snap-spree', 'targets', [('30', rose(500)), ('50', rose(1000)), ('70', sv(10)), ('100', ('sweetheart-nameplate-unnamed', P, 1)), ('150', rose(2000)),
    ('200', rose(5000)), ('250', badge(5000)), ('400', rose(10000)), ('720', ('chocolate-workshop', O, 10))])
many('snap-spree', 'missions', [('Trigger 5 Lucky Macarons', rose(250)), ('Complete 5 Snap Matches', ess(3))], band='Daily Limited Mission')
for chance, tile in [('4%', gear(50)), ('10%', fc(50)), ('12%', t('design-plans', O)(48)), ('12%', t('charm-design', O)(48)), ('12%', t('charm-guide', O)(48)),
    ('10%', shard(10)), ('10%', luck(20)), ('10%', ess(20)), ('10%', enh(25)), ('10%', s1(55))]: add('snap-spree', 'rates', *tile, label=chance, section='sweetheart-chest')

rows = {200: (sv(1), gems(50), sv(2), gems(300), sv(5)), 400: (meat(100), gems(50), enh(1), gems(300), enh(3)), 600: (swordP(1), gems(50), can(2), gems(300), fc(40)),
 800: (flagP(1), ('sweet-sentiments-avatar-frame', O, 1), key(1), gems(300), enh(3)), 1000: (sv(1), shard(2), sv(1), ess(18), sv(5)), 1200: (c5(6), gems(50), sword(2), gems(300), enh(3)),
 1400: (swordP(2), gems(50), flag(2), gems(300), fc(40)), 1600: (s5(6), gems(50), can(2), gems(300), enh(3)), 1800: (flagP(2), gems(200), key(1), gems(800), fc(40)),
 2000: (sv(1), shard(2), sv(1), ess(18), sv(5)), 2200: (r5(6), gems(100), xp10(3), gems(300), enh(3)), 2400: (('sweetheart-skin-3d', P, 1), gems(100), enh(1), ('sweetheart-skin-14d', P, 1), fc(40)),
 2600: (s5(6), gems(100), can(3), gems(300), enh(3)), 2800: (xp5(3), gems(200), key(1), gems(800), fc(30)), 3000: (sv(1), shard(2), sv(1), ess(18), sv(5)),
 3200: (tr5(6), gems(100), sword(3), gems(300), enh(3)), 3400: (xp5(5), gems(100), flag(3), gems(300), fc(40)), 3600: (s5(6), gems(100), can(3), gems(300), enh(3)),
 3800: (xp5(5), gems(200), key(1), gems(800), fc(40)), 4000: (shard(1), shard(2), sv(1), ess(18), sv(5))}
for level, tiles in rows.items():
    for section, tile in zip(('free', 'silver', 'silver', 'gold', 'gold'), tiles): add('roses-and-love-poems', 'club', *tile, label=f'{level:,}', section=section)
# What the game's own "Max Level Rewards Preview" adds up to, so a misread tile cannot pass.
def total(section, name): return sum(q for tiles in rows.values() for s, (i, _, q) in zip(('free', 'silver', 'silver', 'gold', 'gold'), tiles) if s == section and i == name)
for section, name, right in [('silver', 'gems', 1500), ('silver', 'sweet-voucher', 6), ('silver', 'mythic-general-hero-shard', 8), ('silver', 'pet-can-unnamed', 10), ('gold', 'gems', 6000),
    ('gold', 'fire-crystal', 270), ('gold', 'sweet-voucher', 25), ('gold', 'essence-stones', 72), ('gold', 'enhancement-xp-component', 24)]:
    assert total(section, name) == right, (section, name, total(section, name))
many('roses-and-love-poems', 'missions', [('Log in', rosepoint(200), sv(1), s5(10)), ('Call rally and hunt down 5 Polar Terrors', rosepoint(100), sv(1), tr5(10)),
    ('Defeat 5 Beasts', rosepoint(100), enh10(5), s5(20)), ('Use Epic Recruitment 2 times', rosepoint(100), enh10(5), r5(10)),
    ('Finish 5 Intel Missions', rosepoint(100), xp10(1), chest(2)), ('Train/Promote up 30,000 Troop Power', rosepoint(100), enh10(5), chest(2))], band='Daily Missions')
rule('roses-and-love-poems', 'After all the rewards have been claimed, every 500 points gained gives an extra supply: 100 Gems and a 1h General Speedup.')
rule('roses-and-love-poems', 'Fragrant Bloom also doubles the Daily Mission rewards.')

shop = [(100, shard(1), 'Daily Limit 2'), (10, fc(1), 'Daily Limit 35'), (45000, ('sweetheart-skin', O, 1), 'Limit 1'), (45000, ('sweetheart-heart-city-unnamed', O, 1), 'Limit 1'),
 (2500, ('chocolate-workshop', O, 1), 'Limit 48'), (12000, ('sweet-sentiments-name-card', O, 1), 'Limit 1'), (500, ('shy-emote', O, 1), 'Limit 1'), (15, fc(1), 'Limit 600'),
 (800, ('mithril', O, 1), 'Limit 30'), (135, ('common-expert-sigil', O, 1), 'Limit 150'), (135, ('sail-of-conquest', O, 1), 'Limit 150'), (155, ('book-of-knowledge', O, 100), 'Limit 130'),
 (200, shard(1), 'Limit 20'), (60, luck(1), 'Limit 300'), (60, ess(1), 'Limit 300'), (60, gear(1), 'Limit 240'), (20, ('design-plans', O, 1), 'Limit 240'), (400, ('charm-secrets', O, 1), 'Limit 100'),
 (20, ('charm-design', O, 1), 'Limit 240'), (20, ('charm-guide', O, 1), 'Limit 240'), (20, s1(1), 'Limit 200'), (50, tr1(1), 'Limit 9999')]
for price, tile, limit in shop: add('sweet-dreams-shop', 'shop', *tile, label=f'{price:,}', note=limit)

copy_rows('christmas-symphony', 'missions', 'love-symphony')
many('love-symphony', 'targets', [('Love Treasure', sv(3), fc(40), shard(2), gems1k(2)), ('A row or column chest', sv(2), fc(12), flag(2), xp5(2))])
def top_up(skin):
    def change(row, label):
        if row['itemId'] == 'aurora-express': row['itemId'] = skin
        if label == '2,500' and row['itemId'] == 'chief-gear-materials-chest': row['itemId'] = 'lucky-hero-gear-chest'
        return row, label
    return change
copy_rows('christmas-top-up', 'targets', 'sweetheart-top-up', top_up('sweetheart-march-unnamed'))

def packs(event_, name, rows_):
    for band, limit, points, *tiles in rows_:
        for tile in tiles: add(event_, 'pack', *tile, band=band)
        add(event_, 'pack', 'top-up-points', 'none', points, band=band, section='price', note=limit)
free = [t('meat-10k-unsecured', B)(10), t('wood-10k-unsecured', B)(10), t('coal-1k-unsecured', G)(20), t('iron-1k-unsecured', G)(5)]
vip, vip1k, box = t('vip-points', B), t('vip-points-1k', P), t('resource-chest-purple-unnamed', P)
gift = {name: (f'{name}-snowflake-chest-unnamed', tile, 1) for name, tile in [('grey', 'grey'), ('green', G), ('blue', B), ('purple', P), ('gold', O)]}
packs('snap-spree', 'Sweet Snap', [('Daily Free Pack', 'Daily Limit: 1', 0, sv(1), *free),
    ('Sweet Snap Pack 1', 'Daily Limit: 1', 500, gems(500), sv(2), vip(5), box(4), gift['grey']), ('Sweet Snap Pack 2', 'Daily Limit: 1', 1500, gemsO(1500), sv(4), vip(15), box(12), gift['grey']),
    ('Sweet Snap Pack 3', 'Daily Limit: 1', 2500, gemsO(2500), sv(6), vip(25), box(20), gift['grey']), ('Sweet Snap Pack 4', 'Daily Limit: 1', 5000, gemsO(5000), sv(10), vip(40), box(40), gift['green']),
    ('Sweet Snap Pack 5', 'Daily Limit: 1', 10000, gemsO(10000), sv(18), vip(60), box(80), gift['blue']), ('Sweet Snap Pack 6', 'Daily Limit: 1', 25000, gemsO(25000), sv(33), vip1k(12), box(200), gift['purple']),
    ('Sweet Snap Pack 7', 'Daily Limit: 3', 50000, gemsO(50000), sv(60), vip1k(20), box(400), gift['gold'])])

# ================= Lunar New Year: Gilded Jade =================
L = dict(category='special', color='#E2584A', colorEnd='#A8322F', partOf='lunar-new-year')
event('attack-of-the-nian', 'Attack of the Nian', partDays=[1, 8], festivalPart='main-game', festivalGame='boxing', icon='dragon', sortOrder=1, **L)
event('lucky-spring', 'Lucky Spring', partDays=[1, 7], festivalPart='pass', icon='flag', sortOrder=2, clubNames=['Free', 'Ripple Romance', 'Gilded Blessings'], **L)
event('gilded-jade-kasia', "Kasia's Wish House", partDays=[1, 6], festivalPart='mini-game', festivalGame='wish', imageFile='kasias-wish-house', icon='star', sortOrder=3, **L)
event('symphony-of-the-new-year', 'Symphony of the New Year', partDays=[1, 7], festivalPart='board', icon='star', sortOrder=5, **L)
event('pot-of-fortune', 'Pot of Fortune', partDays=[1, 7], festivalPart='mini-game', festivalGame='pot', icon='target', sortOrder=6, **L)
event('gilded-jade-top-up', 'Top-up Benefits', partDays=[1, 7], festivalPart='top-up', icon='gift', sortOrder=7, **L)
king = next(x for x in types if x['id'] == 'king-of-spring')
king.pop('subEventNotLinked', None); king.update(partOf='lunar-new-year', partDays=[1, 7], festivalPart='king', rewardListTabs=True, sortOrder=4)

ranks = [('1', 80000, 30), ('2', 48000, 21), ('3', 28800, 18), ('4-5', 18000, 14), ('6-10', 10000, 11)]
for rank, stones, hours in ranks:
    for tile in (('prosperity-city-skin', O, 1), gemsO(stones), c1(hours), r1(hours), tr1(hours)): add('attack-of-the-nian', 'ranking', *tile, label=rank)
for section, lines in {'nian-victory': [('2%', gear(1)), ('2%', charmbox(1)), ('2%', ess(1)), ('8%', s1(1)), ('86%', gems100(1))],
    'nian-attack': [('1%', luck(1)), ('3%', can(1)), ('10%', gems100(1)), ('17%', xp5(1)), ('23%', c5(1)), ('23%', r5(1)), ('23%', tr5(1))],
    'nian-king': [('1.5%', luck(2)), ('2%', gear(1)), ('2%', charmbox(1)), ('2%', ess(1)), ('12%', s3(1)), ('20%', gems1k(1)), ('60.5%', gems100(1))]}.items():
    assert abs(sum(float(c[:-1]) for c, _ in lines) - 100) < 0.01, section
    for chance, tile in lines: add('attack-of-the-nian', 'rates', *tile, label=chance, section=section)
rule('attack-of-the-nian', 'Lucky Strike gives a random number of attacks that cost no Frostjade.')
rule('attack-of-the-nian', 'Frostjade left at the end becomes 1K Secured Resource Supply Chests, sent by mail.')

def lucky(row, label):
    swap = {'rally-chef': 'pop-pop-emote', 'rally-3-day': 'gilded-jade-skin-3d', 'rally-city-skin-14d': 'gilded-jade-skin-14d',
            'mythic-exploration-manual': 'mythic-expedition-skill-manual', 'mythic-expedition-skill-manual': 'mythic-exploration-manual'}
    if row['itemId'] == 'gourmet-bag': row.update(itemId='frostjade', quantity=row['quantity'] * 10)
    elif row['itemId'] == 'rally-3-day': row.update(itemId='gilded-jade-skin-3d', tile=P)
    elif row['itemId'] == 'speedup-general-5m': row['tile'] = G
    elif row['itemId'] == 'mystery-badge': row['tile'] = O
    else: row['itemId'] = swap.get(row['itemId'], row['itemId'])
    return row, label
copy_rows('harvest-gourmet-rally', 'club', 'lucky-spring', lucky)
for list_ in ('rates', 'wish-board', 'wish-milestones', 'missions', 'pack'): copy_rows('kasias-wish-house', list_, 'gilded-jade-kasia')
for price, tile, limit in [(50, luck(12), 300), (50, enh(24), 300), (50, ess(12), 100), (50, ('mithril', O, 1), 60), (100, ('design-plans', O, 60), 50), (100, gear(24), 50),
    (50, ('charm-secrets', O, 2), 60), (50, ('charm-design', O, 20), 100), (50, ('charm-guide', O, 24), 100), (50, ('common-expert-sigil', O, 10), 50), (50, ('sail-of-conquest', O, 8), 50),
    (50, ('book-of-knowledge', O, 1000), 50), (50, c1(40), 50), (50, ('pet-advancement-materials-custom-chest', O, 10), 30), (50, ('advanced-wild-mark', O, 4), 50),
    (50, ('pet-food', B, 10000), 30), (50, ('mythic-general-decoration-component', O, 3), 80), (40, s1(24), 100)]:
    add('gilded-jade-kasia', 'shop', *tile, label=str(price), note=f'Limit {limit}')
for s in [s for s in sources if s['eventTypeId'] == 'kasias-wish-house' and s.get('list') == 'rules']: rule('gilded-jade-kasia', text[f"pointSource.{s['id']}.task"])
def spring(row, label):
    row['itemId'] = row['itemId'].replace('meadows-name-card', 'cosmic-riches-name-card'); return row, label
copy_rows('king-of-the-meadows', 'ranking', 'king-of-spring', spring)
for s in [s for s in sources if s['eventTypeId'] == 'king-of-the-frost' and s.get('list') == 'rules']: rule('king-of-spring', text[f"pointSource.{s['id']}.task"])
def gemsLast(row, label):
    return ({**row, 'itemId': 'iron-10k', 'quantity': 15}, 'Use 2,500 Gem(s)') if label.startswith('Purchase') else (row, label)
copy_rows('harvest-fertile-symphony', 'missions', 'symphony-of-the-new-year', gemsLast)
many('symphony-of-the-new-year', 'targets', [('Verdant Reliquary', fj(2000), fc(50), shard(2), token(100))])
meat100, wood100 = t('meat-100k', B), t('wood-100k', B)
many('pot-of-fortune', 'targets', [('2,500+', token(30), s3(2), meat100(5), wood100(5)), ('1,500', token(20), s1(5), meat100(3), wood100(3)),
    ('1,000', token(15), s1(3), meat100(2), wood100(2)), ('0', token(10), s1(2), meat100(1), wood100(1))])
ticket = t('pot-ticket', O)
many('pot-of-fortune', 'missions', [('Log in', ticket(2)), ('Finish 1 round in Pot of Fortune', ticket(1))], band='Daily Missions')
many('pot-of-fortune', 'missions', [('Earn 3,000 points in total', gems(500), enh(5)), ('Earn 10,000 points in total', gemsO(1000), shard(2)), ('Earn 30,000 points in total', gemsO(1500), ess(3)),
    ('Earn 60,000 points in total', gemsO(2500), shard(3), ess(2)), ('First Hit, 3 times', gems(500), s3(1)), ('Final Hit, 3 times', gems(500), s3(1)),
    ('Hit Streak or Precision Streak, 3 times', gems(500), s3(1)), ('Hit Streak or Precision Streak, 10 times', gemsO(1000), shard(3)),
    ('Hit Streak or Precision Streak, 30 times', gemsO(2000), ess(5), enh(5)), ('Perfect Round, 3 times', gemsO(1000), shard(3)), ('Perfect Round, 10 times', gemsO(2000), ess(5), enh(5))], band='Seasonal Missions')
rule('pot-of-fortune', 'Leaving before a round is finished gives no rewards; the round can be played again without another Pot Ticket, from the start.')
copy_rows('christmas-top-up', 'targets', 'gilded-jade-top-up', top_up('gilded-jade-march-unnamed'))
packs('lunar-new-year', '', [('Golden Spring Ram Pack 1', 'Limit: 1', 2500, gemsO(2500), ('cosmic-riches-avatar-frame', O, 1), fj(1000), luck(28), fc(43), s1(10), vip(25), meat(500), wood(500), coal(100), iron(25), s5(120), gift['grey']),
    ('Gala Shadowlight Decoration Pack', 'Limit: 1', 5000, gemsO(5000), ('gala-shadowlight', O, 1), s1(10), vip(40), meat(1000), wood(1000), coal(200), iron(50), gift['green'])])

# ---- the two festivals' own looks, from the game's colours in the videos ----
for x in types:
    if x['id'] == 'valentines':
        x.update(color='#E0527F', colorEnd='#A92F57', partsFrom='2027-01-01', calendarLines=[], barPattern='hearts',
                 tabBand={'top': '#C2456B', 'bottom': '#8F2A4C', 'body': '#4A1429', 'title': '#FFFFFF', 'subtitle': 'rgba(255,255,255,0.86)', 'pattern': 'hearts'})
    if x['id'] == 'lunar-new-year':
        x.update(color='#E2584A', colorEnd='#A8322F', partsFrom='2027-01-01', calendarLines=['gilded-jade-kasia'],
                 tabBand={'top': '#CA5544', 'bottom': '#A23A35', 'body': '#3D1A1C', 'title': '#FFF3D6', 'subtitle': 'rgba(255,243,214,0.86)'})
known_items = {i['id'] for i in items}
missing = {r['itemId'] for r in rewards if ours(r)} - known_items
assert not missing, missing
for name, path in PATHS.items():
    with open(path, 'w', encoding='utf-8') as out: json.dump(data[name], out, ensure_ascii=False, indent=2); out.write('\n')
print(len([r for r in rewards if ours(r)]), 'rewards written')
