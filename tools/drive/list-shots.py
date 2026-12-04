"""List Drive screenshots from a saved search_files result, oldest first.

Usage: python3 -I tools/drive/list-shots.py RESULT.json [app]
RESULT.json is the Drive connector's search_files output saved to a file.
app (optional) keeps only titles containing it, e.g. "Whiteout".
Prints: UTC time, title, file id, and whether more pages exist.
"""
import json
import sys

path = sys.argv[1]
app_filter = sys.argv[2] if len(sys.argv) > 2 else ""

with open(path) as result_file:
    raw = json.load(result_file)
text = raw[0]["text"] if isinstance(raw, list) else json.dumps(raw)
result = json.loads(text)

files = sorted(result.get("files", []), key=lambda f: f["modifiedTime"])
kept = [f for f in files if app_filter in f["title"]]
for f in kept:
    print(f["modifiedTime"][5:19], f["title"][11:26], f["title"][27:40], f["id"])
print(len(kept), "of", len(files), "files;", "more pages" if result.get("nextPageToken") else "last page")
