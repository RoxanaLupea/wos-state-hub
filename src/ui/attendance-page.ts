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

// Who can attend, the longest first, can't attend last: the hours they are there (Roxanne, 11 Dec: "We care if they
// can attend the full event").
function hours(line: AttendanceLine): number {
  if (line.noReply) return -2;
  return line.answer.cannotAttend || line.answer.arrive === null || line.answer.leave === null ? -1 : line.answer.leave - line.answer.arrive;
}

function sorted(lines: AttendanceLine[], sort: AttendanceSort, longestFirst = false): AttendanceLine[] {
  const byStrength = (left: AttendanceLine, right: AttendanceLine) => strength(right) - strength(left);
  const byLabyrinth = (left: AttendanceLine, right: AttendanceLine) => (right.player.labyrinth ?? 0) - (left.player.labyrinth ?? 0);
  const byHours = (left: AttendanceLine, right: AttendanceLine) => hours(right) - hours(left);
  const copy = lines.slice();
  // Troops: the strongest troops first, then the most hours, then the highest labyrinth (Roxanne, 11 Dec: "if we sort
  // by those with the best troops, then we're gonna prioritize those with best troops and the most time, and then
  // highest labyrinth score").
  if (sort === 'troops') return copy.sort((left, right) => byStrength(left, right) || byHours(left, right) || byLabyrinth(left, right));
  // Labyrinth: the score alone ("for this one, just do the labyrinth").
  if (sort === 'labyrinth') return copy.sort(byLabyrinth);
  if (sort === 'power') return copy.sort((left, right) => (right.player.power ?? 0) - (left.player.power ?? 0));
  if (sort === 'answered') return copy.sort((left, right) => left.answer.answeredAt.localeCompare(right.answer.answeredAt));
  // By time with longestFirst (Frostdragon Tyrant): the most hours first, then the strongest troops, then the highest
  // labyrinth (her, 11 Dec: "we prioritize by how many hours they can attend ... take all the ones who have T12 skill 3
  // and then sort those based on labyrinth. Then the lower troops and so on"). Otherwise those who come first, then
  // those who stay longest; can't attend last.
  if (longestFirst) return copy.sort((left, right) => byHours(left, right) || byStrength(left, right) || byLabyrinth(left, right));
  return copy.sort((left, right) =>
    Number(left.answer.cannotAttend) - Number(right.answer.cannotAttend) ||
    (left.answer.arrive ?? 0) - (right.answer.arrive ?? 0) || (right.answer.leave ?? 0) - (left.answer.leave ?? 0) ||
    byStrength(left, right));
}

function timesOf(line: AttendanceLine, startUtc: number): string {
  const { answer } = line;
  if (line.noReply) return '<span class="att-times none">NO REPLY</span>';
  if (answer.cannotAttend || answer.arrive === null || answer.leave === null) return '<span class="att-times cant">Can\'t attend</span>';
  return `<span class="att-times">${castleClock(answer.arrive, 0, startUtc)}–${castleClock(answer.leave, 0, startUtc)}</span>`;
}

// A leader's answer for the player: "by" that leader under the times (her, 15 Dec).
function byOf(line: AttendanceLine): string {
  return line.answer.answeredBy ? `<i class="att-by">by ${escapeForPage(line.answer.answeredBy)}</i>` : '';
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
    timesOf(line, startUtc).replace(/<\/span>$/, byOf(line) + '</span>') + actions(line) + '</div>';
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
  // Over the list, on its right: "Answer for a player" for those who may (her, 15 Dec 03:22: on top of the Attendance
  // list only, never over the alliances' lists).
  answerFor?: string;
}

export function attendancePage(options: AttendanceOptions): string {
  if (!options.lines) return '<div class="work-page inv inset att"><p class="empty">Loading…</p></div>';
  const top = options.answerFor ? `<div class="att-top">${options.answerFor}</div>` : '';
  if (!options.lines.length) return `<div class="work-page inv inset att">${top}<p class="empty">No one has answered yet.</p></div>`;
  const actions = options.actions ?? (() => '');
  const rows = sorted(options.lines, options.sort, options.longestFirst).map(line => rowOf(line, options.startUtc, actions, options.withPower)).join('');
  // The column heads sort the list (Roxanne, 10 Dec: "why can't we use the table header as filters too"): the lit one is
  // the order in use; the lit one tapped again goes back to the order they answered in.
  const head = (sort: AttendanceSort, word: string) => {
    const isOn = options.sort === sort;
    return `<button type="button" class="att-sort${isOn ? ' on' : ''}" aria-pressed="${isOn}"` +
      ` data-work-choice="${escapeForPage('attendance-sort|' + (isOn ? 'answered' : sort))}">${escapeForPage(word)}</button>`;
  };
  return `<div class="work-page inv inset att">${top}` +
    `<div class="att-list" aria-label="${escapeForPage('Attendance')}">` +
    `<div class="att-row att-head"><span></span><span class="att-player-head">${escapeForPage(options.playerHead ?? 'Player')}</span>${options.withPower ? head('power', 'Power') : ''}${head('troops', 'Troops')}${head('labyrinth', 'Lab')}${head('times', 'Time')}${options.actions ? options.actionsHead ?? '<span></span>' : ''}</div>` +
    `<div class="att-rows">${rows}</div></div></div>`;
}
