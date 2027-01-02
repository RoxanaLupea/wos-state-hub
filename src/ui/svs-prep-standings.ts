// Who stands where in an SvS preparation: players and alliances are the same kind of thing (Standing), each with its
// points per day and what is added under it: a player's farms, an alliance's academy. No drawing here.
import type { PointsByDay, PrepAllianceRow, PrepPlayerRow, PrepView } from '../data/svs-prep-points.ts';

export const ALL_DAYS = 0;
export const PREP_DAYS = [1, 2, 3, 4, 5];
// The game's own ranking is saved down to this place; under it the places are not known.
const PLACES_SAVED = 200;

// What an account's points count for the state, by its furnace: FC4 and up all, FC2 and FC3 half, lower nothing. The
// levels go on after 30 by five a Fire Crystal level, so FC2 is 40 and FC4 is 50.
function shareForState(furnace: number | null): number {
  if (furnace === null || furnace >= 50) return 1;
  return furnace >= 40 ? 0.5 : 0;
}

// An alliance that existed for a while and whose points are another's (her, 2 Jan 2027: "CAT counts for top").
const COUNTS_FOR: Record<string, string> = { CAT: 'TOP' };

export interface Amount { points: number; isWhole: boolean }

export abstract class Standing {
  readonly added: Standing[] = [];
  readonly name: string;
  readonly state: number;
  protected readonly byDay: PointsByDay;
  constructor(name: string, state: number, byDay: PointsByDay) { this.name = name; this.state = state; this.byDay = byDay; }

  abstract readonly picture: string | null;
  // What the points hold besides its own, as written beside them ("6 farms", "top CAT"); empty when nothing was added.
  abstract includes(day: number): string;
  // How much of its points count when it is added under another.
  protected get share(): number { return 1; }

  tagOn(day: number): string {
    const listed = this.byDay[String(day)] ?? this.byDay[String(ALL_DAYS)] ?? Object.values(this.byDay).pop();
    return listed?.[1] ?? '';
  }

  // Its own points that day, null when the game's list did not have it. All days of one under the saved places are the
  // days that are known, so at least that many.
  own(day: number): Amount | null {
    const listed = this.byDay[String(day)];
    if (listed) return { points: Number(listed[0]), isWhole: true };
    if (day !== ALL_DAYS) return null;
    const known = PREP_DAYS.map(one => this.byDay[String(one)]).filter(Boolean);
    return known.length ? { points: known.reduce((sum, one) => sum + Number(one[0]), 0), isWhole: false } : null;
  }

  counted(day: number): Amount | null {
    const own = this.own(day);
    return own && { points: Math.round(own.points * this.share), isWhole: own.isWhole };
  }

  // Those whose points that day count, the most points first.
  protected countedOn(day: number): Standing[] {
    const pointsOf = (one: Standing) => one.counted(day)?.points ?? 0;
    return this.added.filter(one => pointsOf(one) > 0).sort((left, right) => pointsOf(right) - pointsOf(left));
  }

  addedOn(day: number): Amount {
    const amounts = this.added.map(one => one.counted(day));
    return { points: amounts.reduce((sum, one) => sum + (one?.points ?? 0), 0), isWhole: amounts.every(one => one !== null && one.isWhole) };
  }

  together(day: number): number {
    return (this.own(day)?.points ?? 0) + this.addedOn(day).points;
  }
}

export class PlayerStanding extends Standing {
  readonly picture: string | null;
  readonly row: PrepPlayerRow;
  constructor(row: PrepPlayerRow) {
    super(row.name, row.state, row.points);
    this.row = row;
    this.picture = row.picture;
  }
  override tagOn(day: number): string { return super.tagOn(day) || this.row.tag || ''; }
  get isMain(): boolean { return this.row.person === null || this.row.kind === 'main'; }
  protected override get share(): number { return shareForState(this.row.furnace); }

  includes(day: number): string {
    const farms = this.countedOn(day).length;
    return farms ? `${farms} ${farms === 1 ? 'farm' : 'farms'}` : '';
  }
}

export class AllianceStanding extends Standing {
  readonly picture: string | null;
  readonly tag: string;
  constructor(row: PrepAllianceRow, tag: string, logo: string) {
    super(row.name || tag || '–', row.state, row.points);
    this.tag = tag;
    this.picture = logo || null;
  }
  override tagOn(): string { return this.tag; }
  // The game lists every alliance every day, so the sum of its days is its total: an alliance that is gone (CAT) has one too.
  override own(day: number): Amount | null {
    const own = super.own(day);
    return own && { points: own.points, isWhole: true };
  }

  includes(day: number): string {
    return this.countedOn(day).map(one => one.tagOn(day)).join(' ');
  }
}

export interface Place { standing: Standing; place: number | null; points: number }
export interface RankingChoice { day: number; withAdded: boolean; state: number | null; tag: string | null }

// One list in order. Without the added ones every account has its own place, as in the game; with them only the heads
// of the groups are listed, by both together.
export class Ranking {
  private readonly everyone: Standing[];
  private readonly heads: Standing[];
  private readonly knowsAll: boolean;
  constructor(everyone: Standing[], heads: Standing[], knowsAll: boolean) { this.everyone = everyone; this.heads = heads; this.knowsAll = knowsAll; }

  places(choice: RankingChoice): Place[] {
    const { day, withAdded } = choice;
    const pointsOf = (one: Standing) => withAdded ? one.together(day) : one.own(day)?.points ?? 0;
    const listed = (withAdded ? this.heads : this.everyone)
      .filter(one => pointsOf(one) > 0 && (withAdded || one.own(day)?.isWhole))
      .sort((left, right) => pointsOf(right) - pointsOf(left));
    // Under the last place the game's list was saved to, only who is known is listed, so they get no place.
    const isKnown = new Set(this.knowsAll ? listed : listed.slice(0, PLACES_SAVED));
    const shown = listed.filter(one => (choice.state === null || one.state === choice.state) && (choice.tag === null || one.tagOn(day) === choice.tag));
    return shown.map((standing, index) => ({ standing, points: pointsOf(standing),
      place: isKnown.has(standing) || choice.tag !== null ? index + 1 : null }));
  }
}

export interface AllianceFamily { tag: string; mainTag: string | null; logo: string }

export class PrepStandings {
  readonly players: Ranking;
  readonly alliances: Ranking;
  private readonly accounts: PlayerStanding[];
  private readonly ownPlaces = new Map<number, Map<Standing, number | null>>();

  readonly view: PrepView;
  constructor(view: PrepView, families: AllianceFamily[]) {
    this.view = view;
    this.accounts = view.players.map(row => new PlayerStanding(row));
    const heads: Standing[] = [];
    const people = new Map<number, PlayerStanding[]>();
    for (const one of this.accounts) {
      if (one.row.person === null) heads.push(one);
      else people.set(one.row.person, [...(people.get(one.row.person) ?? []), one]);
    }
    for (const accounts of Array.from(people.values())) {
      const head = accounts.find(one => one.isMain) ?? accounts[0];
      head.added.push(...accounts.filter(one => one !== head));
      heads.push(head);
    }
    this.players = new Ranking(this.accounts, heads, false);

    const ours = (tag: string | null) => families.find(one => one.tag === tag);
    const alliances = view.alliances.map(row => new AllianceStanding(row, row.tag ?? '',
      row.state === view.ours ? ours(row.tag)?.logo ?? '' : ''));
    const allianceHeads = alliances.filter(one => {
      if (one.state !== view.ours) return true;
      const mainTag = ours(one.tag)?.mainTag ?? COUNTS_FOR[one.tag];
      const main = mainTag ? alliances.find(other => other.state === view.ours && other.tag === mainTag) : null;
      if (!main) return true;
      main.added.push(one);
      return false;
    });
    this.alliances = new Ranking(alliances, allianceHeads, true);
  }

  // Both states' points that day.
  score(day: number): { ours: number; theirs: number } | null {
    const of = (state: number) => this.view.states.find(one => one[0] === day && one[1] === state)?.[2];
    const ours = of(this.view.ours), theirs = of(this.view.theirs);
    return ours === undefined || theirs === undefined ? null : { ours: Number(ours), theirs: Number(theirs) };
  }

  // The day that is running; once it is over, the last one with points.
  lastDay(): number {
    return this.view.live ?? [...PREP_DAYS].reverse().find(day => this.score(day)) ?? 1;
  }

  // An account's place among all accounts, without farms, as the game gives it.
  placeOf(account: PlayerStanding, day: number): number | null {
    if (!this.ownPlaces.has(day)) {
      this.ownPlaces.set(day, new Map(this.players.places({ day, withAdded: false, state: null, tag: null }).map(one => [one.standing, one.place])));
    }
    return this.ownPlaces.get(day)?.get(account) ?? null;
  }

  account(id: string): PlayerStanding | null {
    return this.accounts.find(one => one.row.id === id) ?? null;
  }
}
