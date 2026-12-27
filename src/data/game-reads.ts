// What the site knows of each account from the game, and the two rules every feature reads it by (her, 27 Dec 2026:
// "this shouldn't happen ever in any feature"; "they are at least the last level read"):
// - nothing a read knows is lost when newer, thinner data is laid over it (an alliance's roster has no Furnace level);
// - an account's Furnace level never goes down in the game, so it is at least the last level read.
import type { GameRead, RosterEntry } from '../ui/player-profile.ts';

// The event planning is for accounts from 100M power and Furnace 30 (her, 13 Dec).
export const PLANNING_MIN_POWER = 100_000_000;
export const PLANNING_MIN_FURNACE = 30;

// A read with nothing in it yet: what a roster is laid over when the account itself has not been read.
export function emptyGameRead(): GameRead {
  return { name: '', avatar: null, power: null, powerRank: null, furnace: null, state: null, allianceTag: null, allianceRank: null,
    troops: {}, heroes: [], boards: {}, readAt: null, shownAt: null, asked: false };
}

// The Furnace level after another read: the higher of the two, and the one that is known when the other is not.
export function furnaceAfter(known: number | null | undefined, read: number | null | undefined): number | null {
  if (known === null || known === undefined) return read ?? null;
  if (read === null || read === undefined) return known;
  return Math.max(known, read);
}

// The player as shown: everything from their own read; name, picture, power, alliance and rank from whichever is
// newer, their own read or their alliance's roster (read every hour for the main alliances). It starts from the own
// read and replaces only what a roster knows, so a field the roster does not have can never be dropped.
export function withRoster(game: GameRead | null, roster: RosterEntry | undefined): GameRead | null {
  if (!roster) return game;
  if (game?.readAt && Date.parse(game.readAt) >= Date.parse(roster.readAt)) return game;
  const own = game ?? emptyGameRead();
  const member = roster.member;
  return {
    ...own,
    name: member.nick_name ? String(member.nick_name) : own.name,
    avatar: member.avatar_url ? String(member.avatar_url) : own.avatar,
    power: member.power ? Number(member.power) : own.power,
    state: roster.state,
    allianceTag: roster.tag,
    allianceRank: member.alliance_rank_label ? String(member.alliance_rank_label) : own.allianceRank,
    shownAt: roster.readAt
  };
}

// Whether a person with these accounts sees the event planning: one account from 100M power and Furnace 30. An account
// not read yet (no read, or no Furnace level read for it so far) hides nothing: missing data never counts as small.
export function seesPlanningWith(reads: (GameRead | null | undefined)[]): boolean {
  if (!reads.length || reads.some(read => !read || read.furnace === null)) return true;
  return reads.some(read => (read?.power ?? 0) >= PLANNING_MIN_POWER && (read?.furnace ?? 0) >= PLANNING_MIN_FURNACE);
}

// Every account's read, by in-game ID. The one place a read is stored: whatever stores one, its Furnace level is at
// least the last level read for that account.
export class GameReads {
  private readonly byId = new Map<string, GameRead>();
  get(id: string): GameRead | undefined { return this.byId.get(id); }
  has(id: string): boolean { return this.byId.has(id); }
  entries(): IterableIterator<[string, GameRead]> { return this.byId.entries(); }
  set(id: string, read: GameRead): void {
    this.byId.set(id, { ...read, furnace: furnaceAfter(this.byId.get(id)?.furnace, read.furnace) });
  }
}
