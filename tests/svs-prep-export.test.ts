// What SvS > Preparation exports (src/ui/svs-prep-export.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ExportList, exportText } from '../src/ui/svs-prep-export.ts';

const list = new ExportList('Vice President', 'Monday 28 Dec', [
  { spot: 6, name: 'BosS_Tiger', id: '222', tag: 'DVL' }, { spot: 1, name: 'JumpMstr', id: '111', tag: 'TOP' }, { spot: 47, name: 'Zike', id: '333', tag: '' }
]);

test('the reserved slots are listed by time: the slot, the ID, the name and the alliance', () => {
  assert.equal(list.text('ids'), 'Vice President, Monday 28 Dec (UTC)\nReserved slots:\n00:30-01:00  111  JumpMstr [TOP]\n03:00-03:30  222  BosS_Tiger [DVL]\n23:30-24:00  333  Zike');
  assert.equal(list.count('ids'), 3);
  assert.equal(list.count('free'), 45);
});

test('every available half hour is written by its start time, a dot between, four to a row', () => {
  assert.deepEqual(list.freeSlots.slice(0, 6), [0, 2, 3, 4, 5, 7]);
  assert.equal(list.freeSlots.length, 45);
  const lines = list.text('free').split('\n');
  assert.deepEqual(lines.slice(0, 2), ['Vice President, Monday 28 Dec (UTC)', 'Available slots:']);
  assert.deepEqual(lines.slice(2, 4), ['00:00 • 01:00 • 01:30 • 02:00', '02:30 • 03:30 • 04:00 • 04:30']);
  assert.ok(lines[lines.length - 1].endsWith('22:30 • 23:00'));
});

test('an empty list and a full list say so', () => {
  const empty = new ExportList('Minister of Education', 'Thursday 31 Dec', []);
  assert.equal(empty.text('ids'), 'Minister of Education, Thursday 31 Dec (UTC)\nNo reserved slots.');
  const free = empty.text('free').split('\n');
  assert.equal(free.slice(2).join(' • ').split(' • ').length, 48);
  // A whole free day fits one message of the game: 512 characters, 11 new lines.
  assert.ok(empty.text('free').length <= 512);
  assert.equal(free.length - 1, 11);
  // With 40 free, every row is its own line.
  const forty = new ExportList('Vice President', 'Monday 28 Dec', Array.from({ length: 8 }, (_, spot) => ({ spot, name: 'A', id: String(spot), tag: '' })));
  const rows = forty.text('free').split('\n').slice(2);
  assert.equal(rows.length, 10);
  assert.ok(rows.every(row => row.split(' • ').length === 4));
  const full = new ExportList('Vice President', 'Monday 28 Dec', Array.from({ length: 48 }, (_, spot) => ({ spot, name: 'A', id: String(spot), tag: '' })));
  assert.equal(full.text('free'), 'Vice President, Monday 28 Dec (UTC)\nNo available slots.');
});

test("a day's lists stand one under the other", () => {
  assert.equal(exportText([list, new ExportList('Minister of Education', 'Monday 28 Dec', [])], 'ids').split('\n\n').length, 2);
});
