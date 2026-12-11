// The state at a glance: its alliances with their academies, and the event times each
// one runs. A presentation page rather than a working one.
import './pages.css';
import './data-table.css';
import type { Alliance } from '../data/alliances.ts';
import { inAllianceOrder } from '../data/alliances.ts';
import type { Schedule } from '../calendar/occurrences.ts';

// One alliance's own event times: which event, which of its slots, and at what hour.
interface AllianceTime {
  eventTypeId: string;
  groupNumber: number | null;
  startTimeUtc: string;
}

// A schedule keeps its alliances as one written list, the way the database holds it.
function allianceIdsOf(schedule: Schedule): string[] {
  return (schedule.allianceIds ?? '').split(',').map(id => id.trim()).filter(Boolean);
}

function timesOf(allianceId: string, schedules: Schedule[]): AllianceTime[] {
  return schedules
    .filter(schedule => allianceIdsOf(schedule).includes(allianceId))
    .map(schedule => ({
      eventTypeId: schedule.eventTypeId,
      groupNumber: schedule.groupNumber,
      startTimeUtc: schedule.startTimeUtc ?? ''
    }))
    .sort((left, right) =>
      left.eventTypeId.localeCompare(right.eventTypeId) ||
      (left.groupNumber ?? 0) - (right.groupNumber ?? 0));
}

export interface StatePageOptions {
  alliances: Alliance[];
  schedules: Schedule[];
  // An alliance's card, the one its own page shows (alliance-page.ts allianceCard).
  cardOf: (alliance: Alliance) => string;
}

// The State page's Alliances tab: every alliance's card.
export function statePage(options: StatePageOptions): string {
  if (!options.alliances.length) {
    return '<p class="work-empty">No alliances yet.</p>';
  }

  // Every alliance that has times set, as its own card: the one its alliance page shows, a copy of it here so the
  // state's alliances are seen together (Roxanne, 9 Dec: "I need this to contain the alliances that have times set, in
  // the way we did them for alliance on mobile"; "these will just be copies of that to be displayed together for the
  // state"), in the site's alliance order (11 Dec: the state alliances, the main alliances, the academies, the others),
  // one after another with no place left empty ("academies go under the main alliances but no empty spots if some
  // don't have them").
  const shown = (alliance: Alliance) => timesOf(alliance.id, options.schedules).length > 0;
  // A main alliance's academy has its card even before it has times (her, 9 Dec, on abc: "add it without times").
  const mainOf = (alliance: Alliance) => options.alliances.find(one => one.id === alliance.mainAllianceId);
  const academyOfShownMain = (alliance: Alliance) => {
    const main = mainOf(alliance);
    return !!main && main.isMain && shown(main);
  };
  const cards = inAllianceOrder(options.alliances).filter(alliance => shown(alliance) || academyOfShownMain(alliance)).map(alliance => options.cardOf(alliance)).join('');

  // The cards alone: no title and no count over them (her, 9 Dec: "We don't need a total like that. I never asked for
  // it. There's no point in saying what state we are").
  return cards ? `<div class="alliance-cards alliance-page">${cards}</div>` : '<p class="work-empty">No alliance has set its times yet.</p>';
}
