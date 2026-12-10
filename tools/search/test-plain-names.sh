#!/bin/bash
# Checks the name search (src/ui/plain-name.ts) on the real member names in the render copy
# (tools/render/data/main.json, game_alliances): what each typed word finds, and names that would have nothing searchable.
#   bash tools/search/test-plain-names.sh ace kat izzy
set -e
cd "$(dirname "$0")/../.."
mkdir -p /tmp/plain-name-test
npx --yes esbuild src/ui/plain-name.ts --format=esm --outfile=/tmp/plain-name-test/plain-name.mjs --log-level=warning
cat > /tmp/plain-name-test/run.mjs <<'SCRIPT'
import { plainName } from './plain-name.mjs';
import { readFileSync } from 'fs';
const [path, ...words] = process.argv.slice(2);
const tables = JSON.parse(readFileSync(path, 'utf8'));
const names = (tables.game_alliances ?? []).flatMap(row => (row.data?.members ?? []).map(member => member.nick_name)).filter(Boolean);
for (const word of words) console.log(word, '->', names.filter(name => plainName(name).includes(plainName(word))).slice(0, 6).join(' | '));
const empty = names.filter(name => !plainName(name));
console.log('names with nothing searchable:', empty.length, empty.slice(0, 8).join(' | '));
SCRIPT
node /tmp/plain-name-test/run.mjs tools/render/data/main.json "$@"
