// SvS preparation ranking (her, 16 Dec): "alliance points, and percentage of the total ... a season runs for 2 months,
// which means I need the last 2 months to add up and have that ranking there visible for everyone". The main alliances
// and their academies, one column per SvS of the last two months, then the sum and its share of the state's points.
// An SvS whose alliance points are not recorded shows a dash ("we're just gonna put like a minus because we don't have
// the points"). The points are saved on the SvS's result as prep_alliances: [{ alliance, points }].
import { escapeForPage } from './escape.ts';
import { dataTable, type Column } from './data-table.ts';
import { shortPoints } from './svs-results.ts';
import { shortDayText } from './day-names.ts';
import { dayFromText } from '../calendar/days.ts';
import type { Alliance } from '../data/alliances.ts';
import type { Row } from '../data/records.ts';
import type { WorkContext } from './working-pages.ts';

const MONTHS_COUNTED = 2;
const SVS_PER_SEASON = 2;

// One SvS: its date, our state's preparation points and each alliance's, when they are recorded.
class PrepRun {
  constructor(readonly date: string, readonly statePoints: number, readonly allianceShare: Map<string, number> | null) {}

  static from(result: Row, details: Row[]): PrepRun {
    const valueOf = (key: string) => details.find(one => one.detail_key === key)?.detail_value;
    let shares: Map<string, number> | null = null;
    const listed = valueOf('prep_alliances');
    if (listed) {
      try {
        const rows = JSON.parse(String(listed)) as { alliance: string; points: number }[];
        shares = new Map(rows.map(one => [String(one.alliance), Number(one.points)]));
      } catch { shares = null; }
    }
    return new PrepRun(String(result.event_date), Number(valueOf('points_ours') ?? 0), shares);
  }

  pointsOf(allianceId: string): number | null {
    return this.allianceShare ? this.allianceShare.get(allianceId) ?? null : null;
  }
}

// One line of the ranking: an alliance and its points in each SvS.
class PrepLine {
  constructor(readonly alliance: Alliance, readonly perRun: (number | null)[]) {}

  get total(): number | null {
    const known = this.perRun.filter((one): one is number => one !== null);
    return known.length ? known.reduce((sum, one) => sum + one, 0) : null;
  }
}

// One line of the ranking: the alliances it counts (an alliance alone, or a main with its academies) and their points
// in each SvS.
class PrepGroup {
  constructor(readonly alliance: Alliance, readonly counted: string[]) {}

  pointsIn(run: PrepRun): number | null {
    const known = this.counted.map(id => run.pointsOf(id)).filter((one): one is number => one !== null);
    return known.length ? known.reduce((sum, one) => sum + one, 0) : null;
  }
}

// The ranking: some SvS, some lines, each line's total and its share of our state's points in the SvS whose alliance
// points are recorded (so the shares add up to what was counted). The kinds below choose the SvS and the lines.
abstract class PrepRanking {
  readonly runs: PrepRun[];
  readonly lines: PrepLine[];
  readonly stateTotal: number;

  // counts: whether an SvS on a day is counted. Given to the constructor, as a kind's own fields are set only after it.
  constructor(results: Row[], details: Row[], alliances: Alliance[], counts: (day: number) => boolean) {
    this.runs = results.filter(one => one.event_type_id === 'svs' && counts(dayFromText(String(one.event_date))))
      .sort((left, right) => String(left.event_date).localeCompare(String(right.event_date)))
      .map(one => PrepRun.from(one, details.filter(detail => detail.result_id === one.id)));
    this.lines = this.groupsOf(alliances).map(group => new PrepLine(group.alliance, this.runs.map(run => group.pointsIn(run))))
      .sort((left, right) => (right.total ?? -1) - (left.total ?? -1));
    this.stateTotal = this.runs.filter(run => run.allianceShare).reduce((sum, run) => sum + run.statePoints, 0);
  }

  protected abstract groupsOf(alliances: Alliance[]): PrepGroup[];
  protected abstract columns(points: (value: number | null) => string): Column<PrepLine>[];

  // A main alliance is one with an academy; linked alliances count only for forts.
  protected static mains(alliances: Alliance[]): Alliance[] {
    return alliances.filter(one => !one.connectedToId && !one.mainAllianceId && alliances.some(other => other.mainAllianceId === one.id));
  }

  protected rankOf(line: PrepLine): string {
    return line.total === null ? '' : String(this.lines.indexOf(line) + 1);
  }

  protected shareText(total: number | null): string {
    return total === null || !this.stateTotal ? '–' : total > 0 && total * 1000 < this.stateTotal ? '<0.1%' : (total * 100 / this.stateTotal).toFixed(1) + '%';
  }

  // Short numbers throughout, so the table fits a phone: under a million as 0.6M.
  protected pointsText(value: number | null): string {
    return value === null ? '–' : escapeForPage(value >= 1e6 ? shortPoints(value) : (value / 1e6).toFixed(1) + 'M');
  }

  markup(): string {
    if (!this.runs.length) return '<p class="work-empty">No SvS in this time.</p>';
    return dataTable(this.columns(value => this.pointsText(value)), this.lines, 'No alliance points are recorded yet.');
  }
}

// State > Results: the last two months, every main alliance and every academy on its own line, a column per SvS.
export class SvsPrepRanking extends PrepRanking {
  constructor(results: Row[], details: Row[], alliances: Alliance[], today: Date) {
    const from = new Date(today);
    from.setMonth(from.getMonth() - MONTHS_COUNTED);
    const firstDay = dayFromText(from.toISOString().slice(0, 10));
    super(results, details, alliances, day => day >= firstDay);
  }

  protected groupsOf(alliances: Alliance[]): PrepGroup[] {
    const mains = PrepRanking.mains(alliances);
    return alliances.filter(one => mains.includes(one) || (one.mainAllianceId && mains.some(main => main.id === one.mainAllianceId)))
      .map(one => new PrepGroup(one, [one.id]));
  }

  protected columns(points: (value: number | null) => string): Column<PrepLine>[] {
    return [
      { label: '#', cell: line => this.rankOf(line), isCentred: true },
      { label: 'Alliance', cell: line => `<b class="prep-tag">${escapeForPage(line.alliance.tag)}</b>` },
      ...this.runs.map((run, index): Column<PrepLine> => ({
        label: shortDayText(dayFromText(run.date)).replace(/^\w+ /, ''), cell: line => points(line.perRun[index]), isNumber: true })),
      { label: 'Total', cell: line => points(line.total), isNumber: true },
      { label: '%', cell: line => this.shareText(line.total), isNumber: true }
    ];
  }
}

// Fortress > Season, under the Alliance season totals (her, 16 Dec 23:31: "a ranking of the top 4 and the total and the
// percentage"): the 4 main alliances, each on its own points, without its academies (her, 17 Dec 03:04: "I didn't ask you
// to add the academies"). The SvS counted are the 2 before
// the season starts (her, 17 Dec 00:12: "For each fort season that starts, we are going to count the previous 2 SvSs").
export class SeasonPrepRanking extends PrepRanking {
  // The season starts with its first phase's week, six days before that phase's battle.
  constructor(results: Row[], details: Row[], alliances: Alliance[], seasonStart: number) {
    const before = results.filter(one => one.event_type_id === 'svs')
      .map(one => dayFromText(String(one.event_date))).filter(day => day < seasonStart - 6)
      .sort((left, right) => right - left).slice(0, SVS_PER_SEASON);
    super(results, details, alliances, day => before.includes(day));
  }

  protected groupsOf(alliances: Alliance[]): PrepGroup[] {
    return PrepRanking.mains(alliances).map(main => new PrepGroup(main, [main.id]));
  }

  protected columns(): Column<PrepLine>[] {
    return [];
  }

  // Drawn as the Fort and SH totals above it (her, 16 Dec 23:36: "after that much design, you thought to just put it
  // there like that?"). While planning (her, 17 Dec 00:19): "the rank, and then the alliance, and then the prep points,
  // and then the percentage, and a way of selecting the second and third alliance where needed" (choicesOf: a row's
  // dropdowns).
  // While planning (her, 17 Dec 00:30): each rank as one colourful pill, its place and its alliance ("only first,
  // second, third, fourth displayed like that"); tapping it opens, under its row, the picks of its academy and extra
  // ("if we tap on it, then it's gonna let us set the lowercase first and EX1").
  // The points written in full, as the panel has the room (her, 17 Dec 03:12).
  private fullPointsText(value: number | null): string {
    return value === null ? '–' : value.toLocaleString('en-US');
  }

  override markup(places?: { pill: (rank: number, main: Alliance) => string; more: (rank: number) => string }): string {
    // Tapped, a rank's pill opens its academy's and extra's picks in a pop-up over it, as choices open everywhere (her,
    // 17 Dec 00:33: "we don't get an extra row. We just get like a pop-up with those settings like we normally do").
    const rows = this.lines.map((line, index) => '<tr>' +
      (places ? `<td class="prep-pill-cell"><span class="rank-pill-at">${places.pill(index, line.alliance)}${places.more(index)}</span></td>`
        : `<td class="alliance-name">${escapeForPage(line.alliance.tag)}</td>`) +
      `<td>${this.fullPointsText(line.total)}</td><td>${this.shareText(line.total)}</td></tr>`).join('');
    return '<table class="reward-matrix prep-matrix">' +
      '<colgroup><col class="' + (places ? 'prep-pill-column' : 'fp-tag-column') + '"><col><col></colgroup>' +
      `<thead><tr><th class="alliance-column">${places ? 'Rank' : 'SvS'}</th><th>Prep points</th><th>%</th></tr></thead>` +
      `<tbody>${rows}</tbody></table>` +
      (this.runs.length ? '' : '<p class="prep-none">No SvS before this season.</p>');
  }
}

export function prepRankingMarkup(context: WorkContext): string | null {
  const results = context.rowsOf('results'), details = context.rowsOf('result_details');
  if (!results || !details) return null;
  return new SvsPrepRanking(results, details, context.alliances, new Date()).markup();
}

export function seasonPrepRankingMarkup(results: Row[] | null, details: Row[] | null, alliances: Alliance[],
  seasonStart: number, places?: { pill: (rank: number, main: Alliance) => string; more: (rank: number) => string }): string {
  if (!results || !details) return '';
  return `<section class="fp blue prep-ranking">${new SeasonPrepRanking(results, details, alliances, seasonStart).markup(places)}</section>`;
}

// The main alliances in the order of the season's SvS ranking, those with points first (her, 17 Dec 00:15: "the first,
// the second, the third, and the fourth should be the main alliances in the order of the ranking"); empty with none.
export function seasonPrepOrder(results: Row[] | null, details: Row[] | null, alliances: Alliance[], seasonStart: number): string[] {
  if (!results || !details) return [];
  return new SeasonPrepRanking(results, details, alliances, seasonStart).lines.map(line => line.alliance.id);
}
