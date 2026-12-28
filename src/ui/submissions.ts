// Results a member submits for their own alliance's R4s to approve (Roxanne, 27 Nov; all five alliance events, her, 28 Dec):
// kept as tickets. An R4 sees a red dot on their menu while any ticket is open; the menu's Submissions page lists them as
// cards (her mockups, 28 Dec 20:39): the result on the left, the event, its legion or date, who submitted it, and Review,
// which opens the whole result as the event draws it, to approve or reject. The member who submitted sees there how each
// one was resolved.
import { escapeForPage } from './escape.ts';
import type { Row } from '../data/records.ts';
import { eventTypeName } from '../data/catalog.ts';
import { allianceTag } from '../data/alliances.ts';
import { shortDayText } from './day-names.ts';
import { dayFromText } from '../calendar/days.ts';
import './submissions.css';
import type { PersonShown } from './person-chip.ts';
import { pictureOf } from './player-profile.ts';
import { eventBadge, imageUrl } from './event-icon.ts';
import type { SubmittedVerdict } from './results.ts';
import type { UnlockRequest } from '../data/map-elements.ts';

// The events whose results members can submit.
export const SUBMITTED_EVENTS = ['foundry', 'canyon', 'showdown', 'winter-siege', 'alliance-championship'];

// What was typed in a result's form, kept as its fields: each name with all its values.
export type SubmittedFields = Record<string, string[]>;

export function fieldsOfForm(values: FormData): SubmittedFields {
  const fields: SubmittedFields = {};
  values.forEach((value, name) => {
    if (typeof value !== 'string') return;
    (fields[name] ??= []).push(value);
  });
  return fields;
}

// The form's values again, for an R4 approving them.
export function formOfFields(fields: SubmittedFields): FormData {
  const values = new FormData();
  for (const [name, list] of Object.entries(fields)) for (const value of list) values.append(name, value);
  return values;
}

export function isOpen(row: Row): boolean {
  return row.status === 'open';
}

export type SubmissionStatus = 'open' | 'approved' | 'rejected';

export interface SubmissionsPageOptions {
  rows: Row[] | null;
  // An R4 (or admin) sees the tickets as New; a member sees theirs as Pending.
  isReviewer: boolean;
  // The phone's open tab; a computer shows the three lists side by side.
  openTab: SubmissionStatus;
  // The submission opened to look at, or ''.
  openId: string;
  playerOf: (userId: string) => PersonShown;
  leads: (allianceId: string) => boolean;
  // The result alone, for the card, and the whole result as its event draws it (results.ts).
  verdictOf: (row: Row) => SubmittedVerdict;
  resultOf: (row: Row) => string;
  // Requests to unlock something on the Hive map (her, 18 Dec 02:02: "like the rest of submissions"): map keepers
  // answer them here; the one who asked sees theirs.
  unlocks?: UnlockRequest[];
  isMapKeeper?: boolean;
}

// Someone on a card: their picture, what they did and their name, as in the inbox.
function personLine(word: string, person: PersonShown, after = ''): string {
  const name = person.name || 'A member';
  return `<div class="sub-by"><i>${pictureOf(person.avatar, name)}</i><span><small>${word}</small>${escapeForPage(name)}</span>${after}</div>`;
}

function verdictMarkup(row: Row, options: SubmissionsPageOptions): string {
  const verdict = options.verdictOf(row);
  if (verdict.place && verdict.place <= 3) {
    return `<img src="${imageUrl('results/podium-' + verdict.place)}" alt="${verdict.place}"><b>${escapeForPage(allianceTag(String(row.alliance_id)))}</b>`;
  }
  return verdict.art || eventBadge(String(row.event_type_id));
}

// "Legion 1, 13 Dec" where the event has legions, else its date.
function whenText(row: Row, options: SubmissionsPageOptions): string {
  const { legion } = options.verdictOf(row);
  return (legion ? `Legion ${legion}, ` : '') + shortDayText(dayFromText(String(row.event_date))).replace(/^\S+ /, '');
}

const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5"/></svg>';

const mayAnswer = (row: Row, options: SubmissionsPageOptions) => isOpen(row) && options.leads(String(row.alliance_id));

// One ticket. The whole card opens it; Review says so to whoever can answer it. A reviewer reads who submitted it, a member
// how theirs was answered.
function ticket(row: Row, options: SubmissionsPageOptions): string {
  const eventTypeId = String(row.event_type_id);
  const reviews = mayAnswer(row, options);
  const answered = !options.isReviewer && !isOpen(row) && row.resolved_by;
  const person = answered
    ? personLine(row.status === 'approved' ? 'Approved by' : 'Rejected by', options.playerOf(String(row.resolved_by)))
    : personLine('Submitted by', options.playerOf(String(row.submitted_by)), reviews ? '<span class="sub-review">Review</span>' : '');
  return `<button type="button" class="sub-card" data-event="${escapeForPage(eventTypeId)}" data-open-submission="${escapeForPage(String(row.id))}">` +
    `<span class="sub-verdict">${verdictMarkup(row, options)}</span><span class="sub-text">` +
    `<span class="sub-event">${eventBadge(eventTypeId, 'small')}${escapeForPage(eventTypeName(eventTypeId))}<time>${escapeForPage(whenText(row, options))}</time></span>` +
    person + '</span></button>';
}

const UNLOCK_THING: Record<string, string> = { lake: 'lake', mountain: 'mountain', fortress: 'fortress', stronghold: 'stronghold' };
const statusOfUnlock = (one: UnlockRequest): SubmissionStatus => one.answer === 'approved' ? 'approved' : one.answer === 'declined' ? 'rejected' : 'open';
// One request to unlock: what and where, who asked; a map keeper approves (it is unlocked) or rejects it in place.
function unlockTicket(one: UnlockRequest, options: SubmissionsPageOptions): string {
  const thing = UNLOCK_THING[one.kind] ?? (one.kind.startsWith('facility') ? 'facility' : 'resource');
  const answers = !one.answer && options.isMapKeeper
    ? `<span class="sub-answers"><button type="button" class="sub-answer" data-unlock-answer="${escapeForPage(one.id)}|declined">${CROSS}Reject</button>` +
      `<button type="button" class="sub-answer approve" data-unlock-answer="${escapeForPage(one.id)}|approved">${TICK}Approve</button></span>` : '';
  return `<div class="sub-card sub-unlock"><span class="sub-text"><span class="sub-event">Unlock the ${thing} at X:${one.x} Y:${one.y}</span>` +
    personLine('Asked by', options.playerOf(one.askedBy), answers) + '</span></div>';
}

// The submission opened: the result as its event draws it, then who submitted it with Reject and Approve, or who answered it.
function openedSubmission(row: Row, options: SubmissionsPageOptions): string {
  const eventTypeId = String(row.event_type_id);
  const id = escapeForPage(String(row.id));
  const answers = mayAnswer(row, options)
    ? `<span class="sub-answers"><button type="button" class="sub-answer" data-reject-submission="${id}">${CROSS}Reject</button>` +
      `<button type="button" class="sub-answer approve" data-approve-submission="${id}">${TICK}Approve</button></span>` : '';
  return `<div class="sub-opened"><div class="sub-opened-head">${eventBadge(eventTypeId, 'small')}<b>${escapeForPage(eventTypeName(eventTypeId))}</b>` +
    `<time>${escapeForPage(whenText(row, options))}</time></div><div class="sub-result">${options.resultOf(row)}</div>` +
    personLine('Submitted by', options.playerOf(String(row.submitted_by)), answers) +
    (!isOpen(row) && row.resolved_by
      ? personLine(row.status === 'approved' ? 'Approved by' : 'Rejected by', options.playerOf(String(row.resolved_by))) : '') +
    '<p class="form-message" data-submission-message></p></div>';
}

// The Submissions page: New (a member's Pending), Approved and Rejected: tabs on a phone, three lists side by side on a
// computer (Roxanne, 27 Nov, 28 Dec). Newest first in each.
export function submissionsPage(options: SubmissionsPageOptions): string {
  if (!options.rows) return '<div class="work-page submissions"><p class="work-empty">Loading…</p></div>';
  const newestFirst = (left: Row, right: Row) => String(right.submitted_at).localeCompare(String(left.submitted_at));
  const lists: [SubmissionStatus, string][] = [['open', options.isReviewer ? 'New' : 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']];
  const opened = options.openId ? options.rows.find(row => String(row.id) === options.openId) : undefined;
  const tabs = '<div class="sub-tabs-row" role="tablist">' + lists.map(([status, title]) =>
    `<button type="button" role="tab" aria-selected="${status === options.openTab}" data-sub-section="${status}">${title}</button>`).join('') + '</div>';
  const board = lists.map(([status, title]) => {
    const tickets = options.rows!.filter(row => row.status === status).sort(newestFirst).map(row => ticket(row, options)).join('') +
      (options.unlocks ?? []).filter(one => statusOfUnlock(one) === status).map(one => unlockTicket(one, options)).join('');
    return `<section class="sub-column${status === options.openTab ? ' shown' : ''}"><h3 class="panel-title">${title}</h3>` +
      (tickets || '<p class="sub-empty">None</p>') + '</section>';
  }).join('');
  return `<div class="work-page submissions">${tabs}${opened ? openedSubmission(opened, options) : `<div class="sub-board">${board}</div>`}</div>`;
}

// Whether the menu shows a red dot: for an R4, a ticket of their alliance still open; for
// the one who submitted, a ticket of theirs resolved that they have not seen yet.
export function hasSubmissionsDot(rows: Row[] | null, userId: string, leads: (allianceId: string) => boolean): boolean {
  if (!rows) return false;
  return rows.some(row => (isOpen(row) && leads(String(row.alliance_id))) ||
    (!isOpen(row) && row.submitted_by === userId && !row.seen_by_submitter));
}
