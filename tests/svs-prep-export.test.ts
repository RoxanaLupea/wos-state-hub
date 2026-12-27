// What SvS > Preparation exports (src/ui/svs-prep-export.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ExportList, exportText } from '../src/ui/svs-prep-export.ts';

const list = new ExportList('Vice President', 'Monday 28 Dec', [
  { spot: 6, name: 'BosS_Tiger', id: '222', tag: 'DVL' }, { spot: 1, name: 'JumpMstr', id: '111', tag: 'TOP' }, { spot: 47, name: 'Zike', id: '333', tag: '' }
]);

test('the confirmed are listed by time: the time, the ID, the name and the alliance', () => {
  assert.equal(list.text('ids'), 'Vice President, Monday 28 Dec (UTC)\n00:30  111  JumpMstr [TOP]\n03:00  222  BosS_Tiger [DVL]\n23:30  333  Zike');
});

test('free half hours in a row are one stretch, and a taken one splits them', () => {
  assert.deepEqual(list.freeRanges, [[0, 1], [2, 6], [7, 47]]);
  assert.equal(list.text('free'), 'Vice President, Monday 28 Dec (UTC)\nFree slots:\n00:00 - 00:30\n01:00 - 03:00\n03:30 - 23:30');
});

test('an empty list and a full list say so', () => {
  const empty = new ExportList('Minister of Education', 'Thursday 31 Dec', []);
  assert.equal(empty.text('ids'), 'Minister of Education, Thursday 31 Dec (UTC)\nNo one confirmed yet.');
  assert.equal(empty.text('free'), 'Minister of Education, Thursday 31 Dec (UTC)\nFree slots:\n00:00 - 24:00');
  const full = new ExportList('Vice President', 'Monday 28 Dec', Array.from({ length: 48 }, (_, spot) => ({ spot, name: 'A', id: String(spot), tag: '' })));
  assert.equal(full.text('free'), 'Vice President, Monday 28 Dec (UTC)\nNo free slots.');
});

test("a day's lists stand one under the other", () => {
  assert.equal(exportText([list, new ExportList('Minister of Education', 'Monday 28 Dec', [])], 'ids').split('\n\n').length, 2);
});
