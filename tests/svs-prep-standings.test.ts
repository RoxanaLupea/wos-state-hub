// What counts in an SvS preparation's rankings (src/ui/svs-prep-standings.ts), her rules of 2 Jan 2027.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PrepStandings } from '../src/ui/svs-prep-standings.ts';
import type { PrepPlayerRow, PrepView } from '../src/data/svs-prep-points.ts';

const account = (id: string, all: number, changes: Partial<PrepPlayerRow> = {}): PrepPlayerRow =>
  ({ id, name: id, state: 1458, points: { 0: [all, 'DVL'] }, picture: null, furnace: 80, person: null, kind: null, tag: 'DVL', ...changes });
const view: PrepView = {
  ours: 1458, theirs: 1550, read_at: '', live: 5, states: [[0, 1458, 10], [0, 1550, 20]],
  alliances: [{ tag: 'TOP', name: 'TOP', state: 1458, points: { 0: [100, 'TOP'], 3: [10, 'TOP'] } },
    { tag: 'top', name: 'TOPacademy', state: 1458, points: { 0: [30, 'top'] } },
    { tag: 'CAT', name: 'Meowwww', state: 1458, points: { 3: [25, 'CAT'] } },
    { tag: 'HMB', name: 'HoldMyBeer', state: 1550, points: { 0: [140, 'HMB'] } }],
  players: [account('main', 100, { person: 1, kind: 'main' }), account('fc10', 50, { person: 1, kind: 'farm' }),
    account('fc3', 40, { person: 1, kind: 'farm', furnace: 45 }), account('fc1', 30, { person: 1, kind: 'farm', furnace: 35 }),
    account('other', 120), account('theirs', 200, { state: 1550 }),
    account('hidden main', 0, { person: 2, kind: 'main', points: {} }), account('boo', 60, { person: 2, kind: 'farm' })]
};
const standings = new PrepStandings(view, [{ tag: 'TOP', mainTag: null, logo: '' }, { tag: 'top', mainTag: 'TOP', logo: '' }]);
const names = (withAdded: boolean, state: number | null = null, day = 0) =>
  standings.players.places({ day, withAdded, state, tag: null }).map(one => one.standing.name);

test('without farms every account has its own place, as in the game', () => {
  assert.deepEqual(names(false), ['theirs', 'other', 'main', 'boo', 'fc10', 'fc3', 'fc1']);
});
test('with farms a player counts all of FC4 and up, half of FC2 and FC3, none below', () => {
  const places = standings.players.places({ day: 0, withAdded: true, state: 1458, tag: null });
  assert.deepEqual(places.map(one => [one.standing.name, one.points]), [['main', 170], ['other', 120], ['hidden main', 60]]);
});
test('an academy and CAT count for their main alliance', () => {
  const [hmbOrTop] = standings.alliances.places({ day: 0, withAdded: true, state: null, tag: null });
  assert.equal(hmbOrTop.standing.name, 'TOP');
  assert.equal(hmbOrTop.points, 155);
  assert.deepEqual(standings.alliances.places({ day: 3, withAdded: false, state: null, tag: null }).map(one => one.standing.name), ['Meowwww', 'TOP']);
});
test('an alliance that is gone has its days as its total', () => {
  assert.deepEqual(standings.alliances.places({ day: 0, withAdded: false, state: 1458, tag: null }).map(one => [one.standing.name, one.points]),
    [['TOP', 100], ['TOPacademy', 30], ['Meowwww', 25]]);
});
test('beside the points stands what they hold: the farms that count, the academies by their tags', () => {
  const [main] = standings.players.places({ day: 0, withAdded: true, state: 1458, tag: null });
  assert.equal(main.standing.includes(0), '2 farms');
  assert.equal(main.standing.includes(3), '');
  const top = standings.alliances.places({ day: 0, withAdded: true, state: 1458, tag: null })[0];
  assert.equal(top.standing.includes(0), 'top CAT');
  assert.equal(top.standing.includes(3), 'CAT');
});
test('the own place is the one without farms', () => {
  const account = standings.account('main');
  assert.ok(account);
  assert.equal(standings.placeOf(account, 0), 3);
  assert.equal(standings.placeOf(account, 1), null);
});
