// SvS > Attendance (Roxanne, 3 Dec): everyone who answered the availability question, read as a
// list (3 Dec: "players are one row, name and id under, lab score, troop types and availability,
// no copy button, smaller profile pic"): one line per account with its picture, in-game name and
// ID, the three troop types (tier, FC and Exalted skill level), the Labyrinth score, and the
// times or "Can't attend". Sorted by availability (grouped by time, strongest troops first in
// each), by troops, or by when they answered.
import './attendance-page.css';
import { escapeForPage } from './escape.ts';
import { shortNumber, troopIcons } from './invite-row.ts';
import { pictureOf, profileOpener } from './player-profile.ts';
import { castleClock, type AttendanceLine } from '../data/battle-availability.ts';

export type AttendanceSort = 'times' | 'troops' | 'labyrinth' | 'power' | 'answered';

export const ATTENDANCE_SORTS: [AttendanceSort, string][] = [['times', 'Times'], ['troops', 'Troops'], ['answered', 'Answered']];

// Stronger troops: higher tiers, then FC, then Exalted skill levels.
function strength(line: AttendanceLine): number {
  return (['infantry', 'lancer', 'marksmen'] as const).reduce((total, kind) => {
    const troop = line.player.troops[kind];
    return total + (troop ? troop.tier * 100 + troop.fc * 10 : 0) + (line.player.skills[kind] ?? 0);
  }, 0);
}

function sorted(lines: AttendanceLine[], sort: AttendanceSort, longestFirst = false): AttendanceLine[] {
  const byStrength = (left: AttendanceLine, right: AttendanceLine) => strength(right) - strength(left);
  const copy = lines.slice();
  if (sort === 'troops') return copy.sort(byStrength);
  if (sort === 'labyrinth') return copy.sort((left, right) => (right.player.labyrinth ?? 0) - (left.player.labyrinth ?? 0));
  if (sort === 'power') return copy.sort((left, right) => (right.player.power ?? 0) - (left.player.power ?? 0));
  if (sort === 'answered') return copy.sort((left, right) => left.answer.answeredAt.localeCompare(right.answer.answeredAt));
  // By time: those who come first, then those who stay longest; can't attend last. With longestFirst, those who can be
  // there the longest come first (Frostdragon Tyrant, Roxanne 10 Dec).
  const length = (line: AttendanceLine) => (line.answer.leave ?? 0) - (line.answer.arrive ?? 0);
  return copy.sort((left, right) =>
    Number(left.answer.cannotAttend) - Number(right.answer.cannotAttend) ||
    (longestFirst ? length(right) - length(left) : 0) ||
    (left.answer.arrive ?? 0) - (right.answer.arrive ?? 0) || (right.answer.leave ?? 0) - (left.answer.leave ?? 0) ||
    byStrength(left, right));
}

function timesOf(line: AttendanceLine, startUtc: number): string {
  const { answer } = line;
  if (answer.cannotAttend || answer.arrive === null || answer.leave === null) return '<span class="att-times cant">Can\'t attend</span>';
  return `<span class="att-times">${castleClock(answer.arrive, 0, startUtc)}–${castleClock(answer.leave, 0, startUtc)}</span>`;
}

function rowOf(line: AttendanceLine, startUtc: number, actions: (line: AttendanceLine) => string, withPower = false): string {
  const { player } = line;
  const name = player.name || player.playerId;
  return '<div class="att-row">' +
    profileOpener(player, pictureOf(player.avatar, name), 'att-pic') +
    profileOpener(player, `<b>${escapeForPage(name)}</b><i>${escapeForPage(player.playerId)}</i>`, 'att-who') +
    (withPower ? `<span class="att-power">${player.power !== null ? escapeForPage(shortNumber(player.power)) : '–'}</span>` : '') +
    `<span class="troops att-troops">${troopIcons(player)}</span>` +
    `<span class="att-lab">${player.labyrinth !== null ? player.labyrinth.toLocaleString('en-US') : ''}</span>` +
    timesOf(line, startUtc) + actions(line) + '</div>';
}

export interface AttendanceOptions {
  lines: AttendanceLine[] | null;
  sort: AttendanceSort;
  // The battle window's start in UTC minutes: the times are written from it (SvS 12:00, Frostdragon Tyrant 11:00).
  startUtc: number;
  // Buttons at the end of a row, such as Frostdragon Tyrant's picks for the roster; none by default.
  actions?: (line: AttendanceLine) => string;
  // The heads of those buttons' columns, such as the alliances' tags; one empty head by default.
  actionsHead?: string;
  // A head over the players' names ("Player" on Frostdragon Tyrant's Roster); none by default.
  playerHead?: string;
  // Sorted by time, those who can be there the longest first.
  longestFirst?: boolean;
  // A Power column after the player (Frostdragon Tyrant, where alliances qualify on power; Roxanne, 10 Dec).
  withPower?: boolean;
}

export function attendancePage(options: AttendanceOptions): string {
  if (!options.lines) return '<div class="work-page inv inset att"><p class="empty">Loading…</p></div>';
  if (!options.lines.length) return '<div class="work-page inv inset att"><p class="empty">No one has answered yet.</p></div>';
  const actions = options.actions ?? (() => '');
  const rows = sorted(options.lines, options.sort, options.longestFirst).map(line => rowOf(line, options.startUtc, actions, options.withPower)).join('');
  // The column heads sort the list (Roxanne, 10 Dec: "why can't we use the table header as filters too"): the lit one is
  // the order in use; the lit one tapped again goes back to the order they answered in.
  const head = (sort: AttendanceSort, word: string) => {
    const isOn = options.sort === sort;
    return `<button type="button" class="att-sort${isOn ? ' on' : ''}" aria-pressed="${isOn}"` +
      ` data-work-choice="${escapeForPage('attendance-sort|' + (isOn ? 'answered' : sort))}">${escapeForPage(word)}</button>`;
  };
  return `<div class="work-page inv inset att">` +
    `<div class="att-list" aria-label="${escapeForPage('Attendance')}">` +
    `<div class="att-row att-head"><span></span><span class="att-player-head">${escapeForPage(options.playerHead ?? '')}</span>${options.withPower ? head('power', 'Power') : ''}${head('troops', 'Troops')}${head('labyrinth', 'Labyrinth')}${head('times', 'UTC')}${options.actions ? options.actionsHead ?? '<span></span>' : ''}</div>` +
    `${rows}</div></div>`;
}
