"""Adds the tables of one or more saved Supabase answers to tools/render/data/main.json, for renders that need more than
fetch-data.sql brings (players, leaderboards, results). Each answer is a query that returns one column "tables" holding a
JSON object of table name to rows; rows of a table already in main.json are added to it (a table fetched in parts).

Usage: python3 tools/render/merge-fetch.py SAVED_ANSWER [SAVED_ANSWER ...]
"""
import json
import re
import sys

path = 'tools/render/data/main.json'
data = json.load(open(path))
for saved in sys.argv[1:]:
    raw = open(saved, encoding='utf-8').read()
    text = json.loads(raw.strip())['result']
    rows = json.loads(re.search(r'\n<untrusted-data-[^>]*>\n(.*?)\n</untrusted-data', text, re.S).group(1))
    tables = rows[0]['tables']
    if isinstance(tables, str):
        tables = json.loads(tables)
    for name, table_rows in tables.items():
        data[name] = data.get(name, []) + (table_rows or [])
        print(name, len(data[name]))
json.dump(data, open(path, 'w'))
