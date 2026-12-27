// The rules of src/data/game-reads.ts, run on every build (27 Dec 2026: an alliance's roster laid over a player's data
// dropped the Furnace level, and every account under a newer roster counted as a small account).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameReads, emptyGameRead, furnaceAfter, seesPlanningWith, withRoster } from '../src/data/game-reads.ts';
import type { GameRead, RosterEntry } from '../src/ui/player-profile.ts';

const own = (changes: Partial<GameRead> = {}): GameRead => ({
  name: 'Main', avatar: 'own.png', power: 1_050_000_000, powerRank: 12, furnace: 80, state: 1458, allianceTag: 'OLD', allianceRank: 'R3',
  troops: { infantry: { tier: 11, fc: 8 } }, heroes: [], boards: { 'Personal Power': { value: 1, label: null, rank: 12 } },
  readAt: '2026-12-26T14:12:00+00:00', shownAt: '2026-12-26T14:12:00+00:00', asked: false, ...changes
});
const roster = (readAt: string, member: Record<string, unknown> = {}): RosterEntry =>
  ({ member: { chief_id: 1, nick_name: 'Main', power: 1_060_000_000, alliance_rank_label: 'R4', ...member }, state: 1458, tag: 'DVL', readAt });

test('a newer roster replaces only what a roster knows', () => {
  const laid = withRoster(own(), roster('2026-12-26T16:20:00+00:00'));
  if (!laid) throw new Error('a roster laid over a read gave nothing');
  assert.equal(laid.power, 1_060_000_000);
  assert.equal(laid.allianceTag, 'DVL');
  assert.equal(laid.allianceRank, 'R4');
  assert.equal(laid.shownAt, '2026-12-26T16:20:00+00:00');
  assert.equal(laid.furnace, 80);
  assert.equal(laid.powerRank, 12);
  assert.deepEqual(laid.troops, own().troops);
  assert.deepEqual(laid.boards, own().boards);
  assert.equal(laid.readAt, own().readAt);
});

test('no field of a read is ever dropped by a roster, whatever fields a read has', () => {
  const withMore = { ...own(), somethingAddedLater: 'kept' } as GameRead;
  const laid = withRoster(withMore, roster('2026-12-26T16:20:00+00:00')) as unknown as Record<string, unknown>;
  for (const field of Object.keys(withMore)) assert.ok(field in laid, `the roster dropped "${field}"`);
  assert.equal(laid.somethingAddedLater, 'kept');
});

test('an older roster changes nothing', () => {
  const read = own();
  assert.equal(withRoster(read, roster('2026-12-26T10:00:00+00:00')), read);
  assert.equal(withRoster(read, undefined), read);
});

test('a person with a big main under a newer roster is not a small account', () => {
  const laid = [own(), own({ name: 'Farm', power: 97_000_000, furnace: 42 })].map(read => withRoster(read, roster('2026-12-26T16:20:00+00:00', { power: read.power })));
  assert.equal(seesPlanningWith(laid), true);
});

test('missing data never counts as small', () => {
  assert.equal(seesPlanningWith([]), true);
  assert.equal(seesPlanningWith([undefined]), true);
  assert.equal(seesPlanningWith([withRoster(null, roster('2026-12-26T16:20:00+00:00', { power: 50_000_000 }))]), true);
  assert.equal(seesPlanningWith([own({ power: 50_000_000, furnace: null })]), true);
});

test('a read small account is small, and one big account is enough', () => {
  assert.equal(seesPlanningWith([own({ power: 50_000_000, furnace: 26 })]), false);
  assert.equal(seesPlanningWith([own({ power: 500_000_000, furnace: 29 })]), false);
  assert.equal(seesPlanningWith([own({ power: 50_000_000, furnace: 26 }), own()]), true);
});

test('the Furnace level is at least the last level read', () => {
  assert.equal(furnaceAfter(null, null), null);
  assert.equal(furnaceAfter(null, 30), 30);
  assert.equal(furnaceAfter(42, null), 42);
  assert.equal(furnaceAfter(42, undefined), 42);
  assert.equal(furnaceAfter(42, 40), 42);
  assert.equal(furnaceAfter(42, 45), 45);
  const reads = new GameReads();
  reads.set('1', own({ furnace: 80 }));
  reads.set('1', { ...emptyGameRead(), name: 'Main', power: 1 });
  assert.equal(reads.get('1')?.furnace, 80);
  reads.set('1', own({ furnace: 30 }));
  assert.equal(reads.get('1')?.furnace, 80);
  reads.set('1', own({ furnace: 81 }));
  assert.equal(reads.get('1')?.furnace, 81);
  assert.equal(reads.get('1')?.name, 'Main');
});
