// What one run of an event looks like from the inside: every moment of it, in order,
// as rows of a timeline.
//
// An event is rarely one thing. SvS is matchmaking, preparation, a battle and field
// triage, with Castle Battle inside the battle day. Tundra Arms League runs for weeks
// with phases, named days, timed steps, and predictions that open and close beside it.
// All of those become rows here, at two levels: the main line, and what hangs under it.

import { MINUTES_PER_DAY } from './days.ts';
import { phaseMinutes, type EventPhase } from './bars.ts';
import { nowMinute } from './time-mode.ts';
import type { Occurrence } from './occurrences.ts';
import { playWindowsIn } from './day-timeline.ts';
import type { EventStep } from './day-timeline.ts';

export interface TreeRow {
  minute: number;
  // Where a phase ends, used to gather the rows that belong inside it.
  endMinute?: number;
  label: string;
  // A smaller line under the label, used for an opening's own name.
  subLabel?: string;
  // An event played at set times each day (Wild Brawl): each window is a row where it
  // opens, carrying when it closes, and a row where it closes. The line between the two
  // is lit.
  playOpensUntil?: number;
  isPlayClose?: boolean;
  note?: string;
  // A line always shown under the step's name, which is then drawn as a heading
  // (Alliance Championship: "ROUND 1" over "Adjust lanes").
  detail?: string;
  eventTypeId: string;
  occurrence: Occurrence;
  // 0 is the main line, 1 is a row hanging under it.
  level: number;
  // A stage of the event (State of Power's Matchmaking, Preparation, Battle, Field
  // Triage), written in capitals.
  isStage?: boolean;
  dayNumber?: number;
  pointSourceIds: string[];
  // Rows of a part drawn on its own line beside the main one.
  isSideRow?: boolean;
  isSideStep?: boolean;
  isSideEnd?: boolean;
  // The cap at the very end of the run.
  isEndRow?: boolean;
  isCancelled?: boolean;
  // Rows of a part that is only open at certain times.
  openingPartKey?: string;
  openingStart?: number;
  openingEnd?: number;
  // Filled in once the rows are in order.
  key?: string;
  isCurrent?: boolean;
  // Tapped in the timeline: highlighted, without the pin.
  isPicked?: boolean;
}

export interface SidePart {
  occurrence: Occurrence;
  openings: { start: number; end: number; label: string }[] | null;
}

export interface EventTree {
  rows: TreeRow[];
  side: SidePart | null;
  openingSides: SidePart[];
  // True when any row has scoring rows of its own, so the event's own list is not
  // repeated underneath.
  hasPoints: boolean;
  currentRowKey: string;
  // A festival's shop open days after its other parts end (Christmas' Penguin Shop): drawn as Flame and Fangs' dotted
  // line after the festival's end.
  shopDaysAfter?: number;
}

export interface TreeOptions {
  phasesByEventType: Map<string, EventPhase[]>;
  stepsByEventType: Map<string, EventStep[]>;
  minutesFromTime: (time: string | null) => number;
  partOfByEventTypeId: Map<string, string | null>;
  nameOf: (eventTypeId: string) => string;
  // A stage's name (State of Power: Matchmaking, Preparation, Battle, Field Triage), or
  // empty for an event that is not a stage. A stage is written in capitals in the timeline.
  stageNameOf: (eventTypeId: string) => string;
  shortNameOf: (eventTypeId: string) => string;
  phaseNameOf: (phaseId: string) => string;
  stepLabel: (stepId: string) => string;
  // Events whose times of a day are one line on the day's row (Wild Brawl).
  timesInLine: (eventTypeId: string) => boolean;
  // A phase's or a step's instructions, opened from its row like points.
  phaseNoteOf: (phaseId: string) => string;
  stepNoteOf: (stepId: string) => string;
  stepDetailOf?: (stepId: string) => string;
  dayNameOf: (eventTypeId: string, dayNumber: number) => string;
  // The scoring rows of one day, by their ids.
  pointSourceIdsForDay: (eventTypeId: string, dayNumber: number) => string[];
  // Whether a day of this event has scoring rows of its own.
  hasOwnPoints: (eventTypeId: string, dayNumber: number) => boolean;
  openingsOf: (occurrence: Occurrence) => { start: number; end: number; label: string }[] | null;
  marksOpeningsByLabel: (eventTypeId: string) => boolean;
  // The row the player tapped, which stays marked.
  pickedRowKey?: string | null;
  // What was tapped to open the event (a bar, a day of it, a part on it) and the minute
  // it starts. When the event is not running, the row it points to is marked.
  tappedKey?: string | null;
  tappedMinute?: number;
  // A festival part's kind (catalog festivalPart), for the festival's timeline.
  festivalPartKindOf?: (eventTypeId: string) => string | null;
}

// A festival's timeline (the special-event base, Roxanne 5 Dec; Harvests and Feasts' timeline, Roxanne 1-2 Dec): its main
// game and King on the main line, King's days under it, the finale after them; a part that runs only some of the days
// on its own line beside it (Kasia, Lost Loot); a shop open after every other part has ended as the dotted line after
// the end; the parts that run the whole festival (its track, board, top-up) are not repeated on it.
const FESTIVAL_MAIN_LINE = ['main-game', 'king', 'finale'];
function festivalMembers(members: Occurrence[], options: TreeOptions): { members: Occurrence[]; shopDaysAfter: number } {
  const kindOf = options.festivalPartKindOf;
  const whole = members.find(member => !options.partOfByEventTypeId.get(member.eventTypeId));
  if (!kindOf || !whole || !members.some(member => kindOf(member.eventTypeId))) return { members, shopDaysAfter: 0 };
  const hasMainLine = members.some(member => FESTIVAL_MAIN_LINE.includes(kindOf(member.eventTypeId) ?? ''));
  const shop = members.find(member => kindOf(member.eventTypeId) === 'shop');
  const othersEnd = Math.max(...members.filter(member => member !== whole && member !== shop).map(member => member.endMinute));
  const daysAfter = shop && shop.endMinute === whole.endMinute && othersEnd < shop.endMinute
    ? (shop.endMinute - othersEnd) / MINUTES_PER_DAY : 0;
  const shown = Number.isInteger(daysAfter) && daysAfter > 0 ? { ...whole, endMinute: othersEnd,
    endDay: whole.endDay - daysAfter, lengthDays: whole.lengthDays - daysAfter } : whole;
  const kept = members.map(member => member === whole ? shown : member).filter(member => {
    const kind = kindOf(member.eventTypeId);
    if (!kind || FESTIVAL_MAIN_LINE.includes(kind)) return true;
    if (member === shop && shown !== whole) return false;
    // With nothing on the main line (New Year: a pass and a shop), the parts that run the whole festival are its timeline.
    if (!hasMainLine) return true;
    return !(member.startMinute <= shown.startMinute && member.endMinute >= shown.endMinute);
  });
  // Parts starting together stand in the festival's order: the festival, its main game, King, then the rest.
  const rank = (member: Occurrence) => member === shown ? -1 :
    (FESTIVAL_MAIN_LINE.indexOf(kindOf(member.eventTypeId) ?? '') + FESTIVAL_MAIN_LINE.length + 1) % (FESTIVAL_MAIN_LINE.length + 1);
  kept.sort((left, right) => left.startMinute - right.startMinute || rank(left) - rank(right));
  return { members: kept, shopDaysAfter: shown === whole ? 0 : daysAfter };
}

function byMinute(left: { minute: number }, right: { minute: number }): number {
  return left.minute - right.minute;
}

// Everything belonging to the same event as this run: its parts, and the whole it is
// a part of. A long event keeps parts that start well after it does.
export function familyOccurrences(
  occurrence: Occurrence,
  allNearby: Occurrence[],
  partOfByEventTypeId: Map<string, string | null>
): Occurrence[] {
  const familyId = partOfByEventTypeId.get(occurrence.eventTypeId) ?? occurrence.eventTypeId;
  // An event with no parts that is not a part itself is its own whole family, as in the
  // old app. Without this, a weekly event (Alliance Championship) pulled in last
  // week's run as if it were part of this one.
  const isPart = Boolean(partOfByEventTypeId.get(occurrence.eventTypeId));
  const hasParts = Array.from(partOfByEventTypeId.values()).includes(familyId);
  if (!isPart && !hasParts) return [occurrence];
  const reach = Math.max(10, occurrence.lengthDays || 0);
  return allNearby.filter(other => {
    const otherFamily = partOfByEventTypeId.get(other.eventTypeId) ?? other.eventTypeId;
    if (otherFamily !== familyId) return false;
    if (other.allianceIds.join(',') !== occurrence.allianceIds.join(',')) return false;
    return Math.abs(other.originalDay - occurrence.originalDay) <= reach;
  }).sort((left, right) => left.startMinute - right.startMinute);
}

// The days and timed steps of one event in the family.
function memberContent(member: Occurrence, options: TreeOptions): TreeRow[] {
  const rows: TreeRow[] = [];

  for (let dayNumber = 1; dayNumber <= member.lengthDays; dayNumber++) {
    const labels: string[] = [];
    // The instructions of the day's steps without a time, which the day's row stands for.
    const notes: string[] = [];
    const dayName = options.dayNameOf(member.eventTypeId, dayNumber);
    if (dayName) labels.push(dayName);
    for (const step of options.stepsByEventType.get(member.eventTypeId) ?? []) {
      if (step.startTimeUtc || step.dayNumber !== dayNumber) continue;
      const label = options.stepLabel(step.id);
      if (!labels.includes(label)) labels.push(label);
      const note = options.stepNoteOf(step.id);
      if (note && !notes.includes(note)) notes.push(note);
    }
    const hasOwnPoints = options.hasOwnPoints(member.eventTypeId, dayNumber);
    if (!labels.length && !hasOwnPoints) continue;
    rows.push({
      minute: dayNumber === 1 ? member.startMinute : (member.startDay + dayNumber - 1) * MINUTES_PER_DAY,
      label: labels.join(' · ') || 'Day ' + dayNumber, note: notes.join(' '),
      eventTypeId: member.eventTypeId, occurrence: member, dayNumber, level: 1,
      pointSourceIds: hasOwnPoints ? options.pointSourceIdsForDay(member.eventTypeId, dayNumber) : []
    });
  }

  // An event played at set times each day: a row where each window opens, named as the
  // game names it, and a row where it closes.
  if (options.timesInLine(member.eventTypeId)) {
    const whole = { start: member.startMinute, end: member.endMinute };
    for (const window of playWindowsIn(member, options.stepsByEventType.get(member.eventTypeId) ?? [], whole)) {
      rows.push({
        minute: window.start, label: options.stepLabel(window.stepId), playOpensUntil: window.end,
        eventTypeId: member.eventTypeId, occurrence: member, level: 0, pointSourceIds: []
      });
      rows.push({
        minute: window.end, label: '', isPlayClose: true,
        eventTypeId: member.eventTypeId, occurrence: member, level: 1, pointSourceIds: []
      });
    }
  }
  const timedSteps = options.timesInLine(member.eventTypeId)
    ? [] : options.stepsByEventType.get(member.eventTypeId) ?? [];
  for (const step of timedSteps) {
    if (!step.startTimeUtc || step.dayNumber > member.lengthDays) continue;
    rows.push({
      minute: (member.startDay + step.dayNumber - 1) * MINUTES_PER_DAY +
        options.minutesFromTime(step.startTimeUtc),
      label: options.stepLabel(step.id), note: options.stepNoteOf(step.id),
      detail: options.stepDetailOf?.(step.id) || undefined,
      eventTypeId: member.eventTypeId, occurrence: member, level: 1, pointSourceIds: []
    });
  }

  return rows.sort(byMinute);
}

export function buildEventTree(
  occurrence: Occurrence,
  allNearby: Occurrence[],
  options: TreeOptions
): EventTree {
  const festival = festivalMembers(familyOccurrences(occurrence, allNearby, options.partOfByEventTypeId)
    .filter(member => !member.wasCancelled || member.key === occurrence.key), options);
  const members = festival.members;

  // A part short enough to sit inside a longer member hangs under it; a long one gets
  // its own line beside the main one. A part that starts with the whole event and runs until another
  // part fills the rest stays on the event's own line (Harvests and Feasts: the Menu and King of the
  // Meadows start with the festival, which runs one day longer for its feast; Roxanne, 1 Dec).
  const mainMembers: Occurrence[] = [];
  const sideParts: Occurrence[] = [];
  const nestedParts: { part: Occurrence; host: Occurrence }[] = [];

  for (const member of members) {
    const isPart = Boolean(options.partOfByEventTypeId.get(member.eventTypeId));
    const isLong = member.endMinute - member.startMinute > MINUTES_PER_DAY;
    // The whole runs past this part only for another part that fills the rest (the feast).
    const restIsAPart = (whole: Occurrence) => members.some(next => next !== member && next !== whole &&
      next.startMinute === member.endMinute && next.endMinute === whole.endMinute);
    // And that part (the feast) is the whole's last stretch, on the main line after them.
    const isTheRest = (whole: Occurrence) => member.endMinute === whole.endMinute && members.some(earlier =>
      earlier !== member && earlier !== whole && earlier.startMinute === whole.startMinute &&
      earlier.endMinute === member.startMinute);
    // A festival's King starting with the festival stays on the main line, its days under it, also where the main game runs a
    // day longer (Gilded Jade: the Nian's eighth day).
    const isKingFromStart = options.festivalPartKindOf?.(member.eventTypeId) === 'king' &&
      members.every(other => other.startMinute >= member.startMinute);
    const host = isPart && !isKingFromStart ? members.find(other =>
      other !== member && other.startMinute <= member.startMinute &&
      !(isLong && other.startMinute === member.startMinute && restIsAPart(other)) &&
      !isTheRest(other) &&
      other.endMinute >= member.endMinute &&
      other.endMinute - other.startMinute > member.endMinute - member.startMinute) : undefined;
    if (!host) mainMembers.push(member);
    else if (member.endMinute - member.startMinute > MINUTES_PER_DAY) sideParts.push(member);
    else nestedParts.push({ part: member, host });
  }

  const rows: TreeRow[] = [];
  const isSingle = mainMembers.length === 1;
  // A festival's own name and each of its parts starting are written as phases are (Foundry's Registration, Battles):
  // they are what matters on its timeline, the days under them are steps (Roxanne, 5 Dec).
  const isFestival = members.some(member => options.festivalPartKindOf?.(member.eventTypeId));

  for (const member of mainMembers) {
    const content = memberContent(member, options);
    const partsHere: TreeRow[] = nestedParts
      .filter(nested => nested.host === member)
      .map(nested => ({
        minute: nested.part.startMinute,
        label: options.nameOf(nested.part.eventTypeId),
        eventTypeId: nested.part.eventTypeId, occurrence: nested.part, level: 1,
        pointSourceIds: options.pointSourceIdsForDay(nested.part.eventTypeId, 1),
        isCancelled: nested.part.wasCancelled
      }));

    const phaseRows: TreeRow[] = (options.phasesByEventType.get(member.eventTypeId) ?? [])
      .map(phase => {
        const span = phaseMinutes(member, phase, options.minutesFromTime);
        if (!span) return null;
        return {
          minute: span.start, endMinute: span.end, label: options.phaseNameOf(phase.id),
          note: options.phaseNoteOf(phase.id),
          eventTypeId: member.eventTypeId, occurrence: member, level: 0, pointSourceIds: []
        } as TreeRow;
      })
      .filter((row): row is TreeRow => row !== null)
      .sort(byMinute);

    if (isSingle && phaseRows.length) {
      // The phases are the main line; the days and steps of each phase sit under it.
      // A phase is written like State of Power's stages (owner, 25 Nov).
      const inside = content.concat(partsHere);
      phaseRows.forEach((phaseRow, phaseIndex) => {
        rows.push({ ...phaseRow, isStage: true });
        const isLastPhase = phaseIndex === phaseRows.length - 1;
        inside
          .filter(row => row.minute >= phaseRow.minute &&
            (row.minute < (phaseRow.endMinute as number) ||
              (isLastPhase && row.minute === phaseRow.endMinute)))
          .sort(byMinute)
          .forEach(row => rows.push(row));
      });
    } else if (isSingle) {
      // No phases: the days themselves are the main line.
      for (const row of content) rows.push({ ...row, level: 0 });
      for (const row of partsHere) rows.push(row);
    } else {
      // Several events in one run: each on the main line, everything else under it.
      const hasDays = content.some(row => row.dayNumber);
      const stageName = options.stageNameOf(member.eventTypeId);
      rows.push({
        minute: member.startMinute, label: stageName || options.nameOf(member.eventTypeId),
        isStage: Boolean(stageName) || isFestival,
        eventTypeId: member.eventTypeId, occurrence: member, level: 0,
        isCancelled: member.wasCancelled,
        pointSourceIds: hasDays ? [] : options.pointSourceIdsForDay(member.eventTypeId, 1)
      });
      phaseRows.concat(content, partsHere).sort(byMinute)
        .forEach(row => rows.push({ ...row, level: 1 }));
    }
  }

  // Parts that are only open at certain times get their own narrow column, with a row
  // where each opening starts and, unless the openings are named, one where it closes.
  const openingSides = sideParts
    .filter(part => options.openingsOf(part))
    .slice(0, 2)
    .map(part => ({ occurrence: part, openings: options.openingsOf(part) }));

  for (const side of openingSides) {
    const labelled = options.marksOpeningsByLabel(side.occurrence.eventTypeId);
    const name = options.nameOf(side.occurrence.eventTypeId);
    for (const opening of side.openings ?? []) {
      rows.push({
        minute: opening.start,
        label: labelled ? name + (opening.label ? ' ' + opening.label : '') : name,
        subLabel: labelled ? '' : opening.label,
        eventTypeId: side.occurrence.eventTypeId, occurrence: side.occurrence,
        level: 1, isSideRow: true, openingPartKey: side.occurrence.key,
        openingStart: opening.start, pointSourceIds: []
      });
      if (!labelled) {
        rows.push({
          minute: opening.end, label: '',
          eventTypeId: side.occurrence.eventTypeId, occurrence: side.occurrence,
          level: 1, isSideRow: true, openingPartKey: side.occurrence.key,
          openingEnd: opening.end, pointSourceIds: []
        });
      }
    }
  }

  // A part running beside the event for days (Trade Route) gets one line of its own.
  const side: SidePart | null = openingSides.length
    ? null
    : sideParts[0] ? { occurrence: sideParts[0], openings: null } : null;

  if (side) {
    const part = side.occurrence;
    // Its start is shown by its own line, its logo and circle on the row at that moment (Roxanne, 2 Dec: "Remove Kasia's
    // Wish House starts"): it gets a row of its own only when no row of the event is at that minute.
    if (!mainMembers.some(member => member.startMinute === part.startMinute) &&
      !rows.some(row => row.minute === part.startMinute)) {
      rows.push({
        minute: part.startMinute, label: options.shortNameOf(part.eventTypeId) + ' starts',
        eventTypeId: part.eventTypeId, occurrence: part, level: 1, isSideRow: true,
        pointSourceIds: []
      });
    }
    for (const step of options.stepsByEventType.get(part.eventTypeId) ?? []) {
      if (!step.startTimeUtc) continue;
      const minute = (part.startDay + step.dayNumber - 1) * MINUTES_PER_DAY +
        options.minutesFromTime(step.startTimeUtc);
      if (minute <= part.startMinute || minute >= part.endMinute) continue;
      rows.push({
        minute, label: options.stepLabel(step.id), note: options.stepNoteOf(step.id),
        eventTypeId: part.eventTypeId, occurrence: part, level: 1,
        isSideRow: true, isSideStep: true, pointSourceIds: []
      });
    }
    rows.push({
      minute: part.endMinute, label: '', eventTypeId: part.eventTypeId, occurrence: part,
      level: 1, isSideRow: true, isSideEnd: true, pointSourceIds: []
    });
  }

  // Every timeline ends with a cap on the line, showing the time and no words.
  const lastMember = mainMembers.slice().sort((left, right) => left.endMinute - right.endMinute).pop();
  if (lastMember && rows.length) {
    rows.push({
      minute: lastMember.endMinute, label: '', eventTypeId: lastMember.eventTypeId,
      occurrence: lastMember, level: 0, isEndRow: true, pointSourceIds: []
    });
  }

  // A ticket that opens at the same moment as a step of the event with words of its own
  // (Tundra Arms League's ROUND 1, Match Predictions) starts on that step's row; a named
  // opening (Champion Prediction x16) keeps its row (Roxanne, 27 Nov).
  for (const row of rows.slice()) {
    if (row.openingStart === undefined || options.marksOpeningsByLabel(row.eventTypeId)) continue;
    if (rows.some(other => !other.isSideRow && other.level > 0 && other.minute === row.minute)) {
      rows.splice(rows.indexOf(row), 1);
    }
  }

  // A ticket that closes at the moment of a row of the event (Icefire Warhymn League: the prediction for Elimination 1
  // closes at 10:00, when Elimination 1 is played) ends on that row's own dot, with no row of its own (Roxanne, 8 Dec:
  // "Where ... is the dot on the line for elimination 1? Shouldn't the end of prediction 1 be there, since they match?").
  for (const row of rows.slice()) {
    if (row.openingEnd === undefined) continue;
    if (rows.some(other => !other.isSideRow && other.minute === row.minute)) rows.splice(rows.indexOf(row), 1);
  }

  // A side line that ends at the same moment as another row ends on that row, so the time
  // is never written twice (Roxanne, 27 Nov: "Something is doubled, it has to not be doubled").
  const sideEnd = rows.find(row => row.isSideEnd);
  if (sideEnd && rows.some(row => row !== sideEnd && !row.isSideRow && row.minute === sideEnd.minute)) {
    rows.splice(rows.indexOf(sideEnd), 1);
  }

  const ordered = orderRows(rows, isSingle);
  for (const row of ordered) row.key = row.occurrence.key + '|' + row.minute;

  // The marked row: the one tapped, or while the run is on, the last one that started.
  const runStart = Math.min(...members.map(member => member.startMinute));
  const runEnd = Math.max(...members.map(member => member.endMinute));
  const now = nowMinute();
  const picked = options.pickedRowKey
    ? ordered.find(row => row.key === options.pickedRowKey) : undefined;
  const isRunning = now >= runStart && now < runEnd;
  const started = isRunning
    ? ordered.filter(row => row.minute <= now && !row.isSideRow && !row.isEndRow && !row.openingPartKey)
    : [];
  // The pin marks only the row that is on now, while the event runs (owner, 25 Nov). Only a
  // row tapped in the timeline is highlighted: tapping a bar opens the whole event with no
  // row picked (Roxanne, 27 Nov: "it selects the entire event and then we navigate through
  // the timeline").
  const current = isRunning ? started[started.length - 1] : undefined;
  if (current) current.isCurrent = true;
  if (picked) picked.isPicked = true;

  return {
    rows: ordered,
    side,
    openingSides,
    hasPoints: ordered.some(row => row.pointSourceIds.length > 0),
    currentRowKey: current?.key ?? '',
    ...(festival.shopDaysAfter ? { shopDaysAfter: festival.shopDaysAfter } : {})
  };
}

// Main-line order is kept, and the rows under a main row stay under it. Side rows slot
// into time order among the rest.
function orderRows(rows: TreeRow[], isSingle: boolean): TreeRow[] {
  const withOrder = rows.map((row, index) => ({ row, index }));
  const hasPhasesOnMainLine = rows.some(row => row.level === 0 && row.endMinute !== undefined);
  const sorted = isSingle && !hasPhasesOnMainLine
    ? withOrder.slice().sort((left, right) =>
        left.row.minute - right.row.minute ||
        left.row.level - right.row.level ||
        left.index - right.index).map(one => one.row)
    : rows.slice();

  const ordered: TreeRow[] = [];
  for (const row of sorted) {
    if (!row.isSideRow) {
      ordered.push(row);
      continue;
    }
    let at = ordered.length;
    while (at > 0 && ordered[at - 1].minute > row.minute) at -= 1;
    ordered.splice(at, 0, row);
  }
  return ordered;
}
