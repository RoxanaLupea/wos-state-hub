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

export class SvsPrepRanking {
  readonly runs: PrepRun[];
  readonly lines: PrepLine[];
  // The state's points in the SvS whose alliance points are known, so the shares add up to what was counted.
  readonly stateTotal: number;

  constructor(results: Row[], details: Row[], alliances: Alliance[], today: Date) {
    const from = new Date(today);
    from.setMonth(from.getMonth() - MONTHS_COUNTED);
    const fromText = from.toISOString().slice(0, 10);
    this.runs = results.filter(one => one.event_type_id === 'svs' && String(one.event_date) >= fromText)
      .sort((left, right) => String(left.event_date).localeCompare(String(right.event_date)))
      .map(one => PrepRun.from(one, details.filter(detail => detail.result_id === one.id)));
    const counted = alliances.filter(one => !one.connectedToId && (one.mainAllianceId || this.isMain(one, alliances)));
    this.lines = counted.map(alliance => new PrepLine(alliance, this.runs.map(run => run.pointsOf(alliance.id))))
      .sort((left, right) => (right.total ?? -1) - (left.total ?? -1));
    this.stateTotal = this.runs.filter(run => run.allianceShare).reduce((sum, run) => sum + run.statePoints, 0);
  }

  // A main alliance is one with an academy.
  private isMain(alliance: Alliance, alliances: Alliance[]): boolean {
    return alliances.some(one => one.mainAllianceId === alliance.id);
  }

  private shareText(total: number | null): string {
    return total === null || !this.stateTotal ? '–' : total > 0 && total * 1000 < this.stateTotal ? '<0.1%' : (total * 100 / this.stateTotal).toFixed(1) + '%';
  }

  markup(): string {
    if (!this.runs.length) return '<p class="work-empty">No SvS in the last two months.</p>';
    // Short numbers throughout, so the table fits a phone: under a million as 0.6M.
    const points = (value: number | null) => value === null ? '–'
      : escapeForPage(value >= 1e6 ? shortPoints(value) : (value / 1e6).toFixed(1) + 'M');
    const columns: Column<PrepLine>[] = [
      { label: '#', cell: line => line.total === null ? '' : String(this.lines.indexOf(line) + 1), isCentred: true },
      { label: 'Alliance', cell: line => `<b class="prep-tag">${escapeForPage(line.alliance.tag)}</b>` },
      ...this.runs.map((run, index): Column<PrepLine> => ({
        label: shortDayText(dayFromText(run.date)).replace(/^\w+ /, ''), cell: line => points(line.perRun[index]), isNumber: true })),
      { label: 'Total', cell: line => points(line.total), isNumber: true },
      { label: '%', cell: line => this.shareText(line.total), isNumber: true }
    ];
    return dataTable(columns, this.lines, 'No alliance points are recorded yet.');
  }
}

export function prepRankingMarkup(context: WorkContext): string | null {
  const results = context.rowsOf('results'), details = context.rowsOf('result_details');
  if (!results || !details) return null;
  return new SvsPrepRanking(results, details, context.alliances, new Date()).markup();
}
