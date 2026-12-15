"""Makes the two render copies the result-card mockups were shot with (14-15 Dec), from tools/render/data/main.json as
fetched (real data). Writes /tmp/work/main-real.json (untouched), main-full.json (Showdown result 6 with SAMPLE day
points and "Sample" day MVPs: made up, for pictures only, never saved) and main-short.json (Foundry results 5 and 130
without their details, Showdown without the sample days: the short cards). Never commit these (the repo is public)."""
import json, os
os.makedirs('/tmp/work', exist_ok=True)
real = json.load(open('tools/render/data/main.json'))
json.dump(real, open('/tmp/work/main-real.json', 'w'))
full = json.loads(json.dumps(real))
points = {1: ('12.4M', '18.9M'), 2: ('21.7M', '30.2M'), 3: ('26.1M', '19.8M'), 4: ('15.3M', '27.6M'), 5: ('22.9M', '31.4M'), 6: ('38.2M', '52.7M')}
for day, (ours, theirs) in points.items():
    for key, value in (('our_points%d' % day, ours), ('their_points%d' % day, theirs), ('mvp%d' % day, '[DVL]Sample%d' % day)):
        full['result_details'].append({'result_id': 6, 'detail_key': key, 'detail_value': value})
json.dump(full, open('/tmp/work/main-full.json', 'w'))
keep = {'legion', 'opponent_legion', 'opponent_name', 'our_points', 'their_points', 'members_count', 'their_members_count', 'source', 'total_ours', 'total_theirs'}
short = json.loads(json.dumps(full))
short['result_details'] = [x for x in short['result_details']
  if not (x['result_id'] in (5, 130) and x['detail_key'] not in keep)
  and not (x['result_id'] == 6 and x['detail_key'][:-1] in ('our_points', 'their_points', 'mvp'))]
json.dump(short, open('/tmp/work/main-short.json', 'w'))
print('wrote /tmp/work/main-real.json, main-full.json, main-short.json')
