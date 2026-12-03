// SvS > Attendance (Roxanne, 3 Dec): everyone who answered the availability question, read as a
// list (3 Dec: "players are one row, name and id under, lab score, troop types and availability,
// no copy button, smaller profile pic"): one line per account with its picture, in-game name and
// ID, the three troop types (tier, FC and Exalted skill level), the Labyrinth score, and the
// times or "Can't attend". Sorted by availability (grouped by time, strongest troops first in
// each), by troops, or by when they answered.
import './attendance-page.css';
import { escapeForPage } from './escape.ts';
import { choiceRow } from './data-table.ts';
import { troopIcons } from './invite-row.ts';
import { pictureOf } from './player-profile.ts';
import { castleClock, type AttendanceLine } from '../data/battle-availability.ts';

export type AttendanceSort = 'times' | 'troops' | 'answered';

export const ATTENDANCE_SORTS: [AttendanceSort, string][] = [['times', 'Times'], ['troops', 'Troops'], ['answered', 'Answered']];

// Stronger troops: higher tiers, then FC, then Exalted skill levels.
function strength(line: AttendanceLine): number {
  return (['infantry', 'lancer', 'marksmen'] as const).reduce((total, kind) => {
    const troop = line.player.troops[kind];
    return total + (troop ? troop.tier * 100 + troop.fc * 10 : 0) + (line.player.skills[kind] ?? 0);
  }, 0);
}

function sorted(lines: AttendanceLine[], sort: AttendanceSort): AttendanceLine[] {
  const byStrength = (left: AttendanceLine, right: AttendanceLine) => strength(right) - strength(left);
  const copy = lines.slice();
  if (sort === 'troops') return copy.sort(byStrength);
  if (sort === 'answered') return copy.sort((left, right) => left.answer.answeredAt.localeCompare(right.answer.answeredAt));
  // By time: those who come first, then those who stay longest; can't attend last.
  return copy.sort((left, right) =>
    Number(left.answer.cannotAttend) - Number(right.answer.cannotAttend) ||
    (left.answer.arrive ?? 0) - (right.answer.arrive ?? 0) || (right.answer.leave ?? 0) - (left.answer.leave ?? 0) ||
    byStrength(left, right));
}

function timesOf(line: AttendanceLine): string {
  const { answer } = line;
  if (answer.cannotAttend || answer.arrive === null || answer.leave === null) return '<span class="att-times cant">Can\'t attend</span>';
  return `<span class="att-times">${castleClock(answer.arrive)}–${castleClock(answer.leave)}</span>`;
}

function rowOf(line: AttendanceLine): string {
  const { player } = line;
  const name = player.name || player.playerId;
  return '<div class="att-row">' +
    `<span class="att-pic">${pictureOf(player.avatar, name)}</span>` +
    `<span class="att-who"><b>${escapeForPage(name)}</b><i>${escapeForPage(player.playerId)}</i></span>` +
    `<span class="troops att-troops">${troopIcons(player)}</span>` +
    `<span class="att-lab">${player.labyrinth !== null ? player.labyrinth.toLocaleString('en-US') : ''}</span>` +
    timesOf(line) + '</div>';
}

export function attendancePage(options: { lines: AttendanceLine[] | null; sort: AttendanceSort }): string {
  if (!options.lines) return '<div class="work-page inv inset att"><p class="empty">Loading…</p></div>';
  if (!options.lines.length) return '<div class="work-page inv inset att"><p class="empty">No one has answered yet.</p></div>';
  const rows = sorted(options.lines, options.sort).map(rowOf).join('');
  return `<div class="work-page inv inset att">${choiceRow('attendance-sort', ATTENDANCE_SORTS, options.sort)}` +
    `<div class="att-list" aria-label="${escapeForPage('Attendance')}">` +
    '<div class="att-row att-head"><span></span><span></span><span>Troops</span><span>Labyrinth</span><span>UTC</span></div>' +
    `${rows}</div></div>`;
}
