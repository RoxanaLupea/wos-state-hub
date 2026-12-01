"""Saves the answer of fetch-data.sql as tools/render/data/main.json.

The Supabase tool keeps a large answer in a file instead of showing it. Give that file's path:
    python3 tools/render/save-fetch.py PATH_OF_THE_SAVED_ANSWER
"""
import json
import re
import sys

raw = open(sys.argv[1], encoding='utf-8').read()
text = json.loads(raw.strip())['result']
# The rows sit between the second pair of untrusted-data tags (the first is named in the notice above them).
rows = json.loads(re.search(r'\n<untrusted-data-[^>]*>\n(.*?)\n</untrusted-data', text, re.S).group(1))
# The tool sends the value either as text or already read as JSON.
tables = rows[0]['tables']
if isinstance(tables, str):
    tables = json.loads(tables)
json.dump(tables, open('tools/render/data/main.json', 'w'))
print({name: len(rows) for name, rows in tables.items()})
