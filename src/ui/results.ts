// Results: how each run went, in the event's Results tab, and the form that records
// it. State results (SvS, Tyrant, TAL played by a state alliance) are entered by
// admins; an alliance's own results by its alliance managers. The SvS and TAL history
// collected from the game before the site existed is shown with them.
import { currentName, currentAvatar } from '../data/current-players.ts';
import { escapeForPage } from './escape.ts';
import { EDIT_ICON, editButton } from './edit-forms.ts';
import { cancelWord, dataTable, formSection, rowForm, saveWord, text, type Column, type Field } from './data-table.ts';
import type { Row } from '../data/records.ts';
import { allianceTag } from '../data/alliances.ts';
import { SVS_FAMILY, dayNameOf, eventTypeById, eventTypeColor, eventTypeName, eventsWithResults } from '../data/catalog.ts';
import { longDayText, shortDayText, shortDayYearText } from './day-names.ts';
import { dayFromText } from '../calendar/days.ts';
import type { WorkContext } from './working-pages.ts';
import { SHOWDOWN_RESULT_FORM_ID, showdownResult, showdownTotals } from './showdown-result.ts';
import { winterSiegeResult } from './winter-siege-result.ts';
import { canyonResult } from './canyon-result.ts';
import { SUNFIRE_EDIT_FORM_ID, sunfireResult, sunfireResultEditor, type SunfireRun } from './sunfire-results.ts';
import { SVS_EDIT_FORM_ID, historyLink, svsResult, svsResultEditor, type Outcome, type SvsHold, type SvsPart, type SvsRun } from './svs-results.ts';
import svsHistory from '../../seed/svs-results.json';
import sunfireHistory from '../../seed/sunfire-results.json';
import talHistory from '../../seed/tal-results.json';
import { ADD_ICON } from './invite-row.ts';
import { eventBadge, imageUrl } from './event-icon.ts';
import { GEAR } from './shell.ts';
import { CHAMPIONSHIP_EDIT_FORM_ID, addResultsButton, championshipResult, championshipViewOf, rankingFromForm } from './championship-results.ts';
import { SUBMITTED_EVENTS, formOfFields } from './submissions.ts';
import { personChip, type PersonShown } from './person-chip.ts';
import { FOUNDRY_RESULT_FORM_ID, foundryResult, verdictArt } from './foundry-result.ts';
import { prepRankingMarkup } from './svs-prep-ranking.ts';

// Every event with results follows one rule (Roxanne, 27 Nov: "if at the start, when we have
// no results recorded ... there should not be a results tab"; "it's not applied for svs so
// clearly you didn't cover all event panels"). Which events keep results, and who records
// them, is in each event's own entry in event-types.json (resultsBy, resultsFrom):
// - no Results tab until the run has results (or they are being added);
// - the trophy Results button in the head for whoever may record them, once the run has
//   something to record (resultsFrom), while it has none;
// - once there are results, Edit on the tabs' line for whoever may change them.

// The events an alliance records for itself.
export const ALLIANCE_RESULT_EVENTS = eventsWithResults('alliance');

// The event a run's results belong to: every part of State of Power keeps the whole SvS's.
function resultsEventOf(eventTypeId: string): string {
  return SVS_FAMILY.includes(eventTypeId) ? 'svs' : eventTypeId;
}

function keepsResults(eventTypeId: string): boolean {
  return Boolean(eventTypeById(resultsEventOf(eventTypeId))?.resultsBy);
}

export interface ResultsOptions {
  context: WorkContext;
  eventTypeId: string;
  // The run open on the page, as a date ("2026-11-28").
  runDate: string;
  // Our state's number.
  stateNumber: number;
  // Events an alliance switched off in its results section.
  isSwitchedOff: (allianceId: string, eventTypeId: string) => boolean;
  // Whether the run has something to record yet (from its resultsFrom phase or step), and
  // for a Championship how many rounds' battles have started: only what already happened
  // is asked for.
  canRecord: boolean;
  roundsFought: number;
  // A person as the game shows them (name and picture), from their account id.
  playerOf: (userId: string) => PersonShown;
  // Foundry: our alliance's legions whose time has passed this run ("1", "2"). A legion's
  // result can be added only then (Roxanne, 28 Nov: "they cannot add results without the times").
  legionsPlayed?: string[];
}

interface ResultView {
  row: Row;
  details: Map<string, string>;
  opponents: Row[];
}

function resultsOf(context: WorkContext, eventTypeId: string): ResultView[] | null {
  const results = context.rowsOf('results');
  const details = context.rowsOf('result_details');
  const opponents = context.rowsOf('result_opponents');
  if (!results || !details || !opponents) return null;
  return results.filter(one => one.event_type_id === eventTypeId).map(row => ({
    row,
    details: new Map(details.filter(one => one.result_id === row.id)
      .map(one => [String(one.detail_key), String(one.detail_value ?? '')])),
    opponents: opponents.filter(one => one.result_id === row.id)
      .sort((left, right) => Number(left.slot) - Number(right.slot))
  })).sort((left, right) => String(right.row.event_date).localeCompare(String(left.row.event_date)));
}

function dateCell(date: unknown): string {
  return date ? escapeForPage(shortDayText(dayFromText(String(date)))) +
    `<small>${escapeForPage(String(date).slice(0, 4))}</small>` : '—';
}

function outcomeText(value: unknown): string {
  return value === 'win' ? 'Win' : value === 'loss' ? 'Loss' : value === 'draw' ? 'Draw' : '—';
}

function opponentText(opponent: Row | undefined): string {
  if (!opponent) return '—';
  const parts = [opponent.opponent_alliance ? String(opponent.opponent_alliance) : '',
    opponent.opponent_state ? '#' + opponent.opponent_state : ''].filter(Boolean);
  return parts.length ? escapeForPage(parts.join(' ')) : '—';
}

const OUTCOMES: [string, string][] = [['', 'Not known'], ['win', 'Win'], ['loss', 'Loss']];

// The key a result's form saves under: the event, the date, the alliance (empty for a
// state result) and the row being changed, if there is one.
function formKey(eventTypeId: string, date: string, allianceId: string, existing: ResultView | undefined): string {
  return [eventTypeId, date, allianceId, existing ? String(existing.row.id) : ''].join('|');
}

// The key the Results button and Edit open: this run's results, added or changed in place.
function resultsKey(options: ResultsOptions): string {
  const eventTypeId = resultsEventOf(options.eventTypeId);
  if (eventTypeId === 'svs') return svsEditKey(options.runDate);
  if (eventTypeId === 'sunfire') return 'sunfire-result|' + options.runDate;
  if (eventTypeId === 'alliance-championship') return championshipEdit(options.runDate);
  return `add-result|${eventTypeId}|${options.runDate}`;
}

function isEditing(options: ResultsOptions): boolean {
  const key = resultsKey(options);
  const editing = options.context.editing ?? '';
  return editing === key || editing.startsWith(key + '|');
}

// Whether this person may record this event's results: admins for the state's (any
// alliance's R4s too for Tundra Arms League, played by one of our alliances); for an
// alliance's own, its R4s, and any member where members submit them for review.
function mayRecord(options: ResultsOptions): boolean {
  const { context } = options;
  const eventTypeId = resultsEventOf(options.eventTypeId);
  const by = eventTypeById(eventTypeId)?.resultsBy;
  if (by === 'alliance') {
    const allianceId = context.myAllianceId;
    if (!allianceId || options.isSwitchedOff(allianceId, eventTypeId)) return false;
    return context.leads(allianceId) || (SUBMITTED_EVENTS.includes(eventTypeId) && Boolean(context.userId) && context.belongsTo(allianceId));
  }
  if (by !== 'state') return false;
  if (eventTypeId === 'hellfire') return context.isAdmin || context.alliances.some(one => context.leads(one.id));
  return context.isAdmin;
}

// A result already kept is changed by the alliance's R4s only; members submit what is missing.
function changesKept(options: ResultsOptions): boolean {
  if (eventTypeById(resultsEventOf(options.eventTypeId))?.resultsBy !== 'alliance') return true;
  return Boolean(options.context.myAllianceId) && options.context.leads(options.context.myAllianceId as string);
}

// Whether this run has results recorded: true, false, or null while they are loading.
function runHasResults(options: ResultsOptions): boolean | null {
  const { context, runDate } = options;
  const eventTypeId = resultsEventOf(options.eventTypeId);
  const recorded = resultsOf(context, eventTypeId);
  if (!recorded) return null;
  const ofRun = recorded.filter(one => one.row.event_date === runDate);
  if (eventTypeId === 'svs') {
    return ofRun.length > 0 || (svsHistory as Record<string, unknown>[]).some(one => one.date === runDate);
  }
  if (eventTypeId === 'sunfire') {
    const run = sunfireRunOf(ofRun[0], (sunfireHistory as Record<string, unknown>[]).find(one => one.date === runDate));
    return run.holds.length > 0 || Boolean(run.president);
  }
  if (eventTypeById(eventTypeId)?.resultsBy === 'alliance') {
    return Boolean(context.myAllianceId) && ofRun.some(one => one.row.alliance_id === context.myAllianceId);
  }
  if (eventTypeId === 'tyrant') return ofRun.some(one => !one.row.alliance_id);
  return ofRun.length > 0;
}

// The Results tab of an event: only once its run has results, or while they are added.
export function resultsTab(options: ResultsOptions): string {
  if (!keepsResults(options.eventTypeId)) return '';
  const eventTypeId = resultsEventOf(options.eventTypeId);
  if (eventTypeById(eventTypeId)?.resultsBy === 'alliance' &&
      (!options.context.myAllianceId || options.isSwitchedOff(options.context.myAllianceId, eventTypeId))) return '';
  if (!runHasResults(options) && !(isEditing(options) && mayRecord(options))) return '';
  if (eventTypeId === 'svs') return svsResults(options);
  if (eventTypeId === 'sunfire') return sunfireResults(options);
  if (eventTypeId === 'hellfire') return talResults(options);
  if (eventTypeId === 'tyrant') return tyrantResults(options);
  return allianceResults(options);
}

// The Results button at the top right of an event's head (Roxanne, 27 Nov: "a button that
// says add results"), for whoever may record them, once the run has something to record,
// while it has none.
export function addResultsHead(options: ResultsOptions): string {
  if (!keepsResults(options.eventTypeId) || !mayRecord(options)) return '';
  if (options.eventTypeId === 'foundry') {
    if (isEditing(options)) return '';
    const missing = foundryLegionsMissing(options);
    if (missing.length) return options.canRecord ? addResultsButton(resultsKey(options) + '|' + missing[0]) : '';
    // Once every legion has its results, Edit takes Add results' place in the head, for the legion shown, not on the
    // legions' line (her, 14 Dec 11:10: "If add results is at the top, that's where edit goes").
    const shown = changesKept(options) ? legionShown(options) : '';
    return shown ? editResultsButton(resultsKey(options) + '|' + shown) : '';
  }
  if (!options.canRecord || isEditing(options)) return '';
  // Once results are kept, Edit takes the place of Add results, drawn the same way (Roxanne, 28 Nov: "add results and
  // edit, they swap places, and the edit has the design we agreed on").
  const has = runHasResults(options);
  // Every event the same, Championship too (her, 14 Dec 11:21: "that should be how all of them are done"); there only
  // its R4s edit, members submit.
  if (has === true && !changesKept(options)) return '';
  if (has === true) return editResultsButton(resultsKey(options));
  return has === false ? addResultsButton(resultsKey(options)) : '';
}

// Edit in the event's head, in Add results' place and shape: the site's edit icon over its word.
function editResultsButton(edit: string): string {
  return `<button type="button" class="add-results-top edit-results-top" data-edit="${escapeForPage(edit)}">` +
    `${EDIT_ICON}<span>Edit</span></button>`;
}

// ---------------------------------------------------------------------------
// SvS: one record per SvS, as the old sheet kept it.
// ---------------------------------------------------------------------------

// Every SvS: those recorded here, and the history collected before the site.
function svsRows(context: WorkContext): Row[] | null {
  const recorded = resultsOf(context, 'svs');
  if (!recorded) return null;
  const recordedDates = new Set(recorded.map(one => String(one.row.event_date)));
  const history = (svsHistory as Record<string, unknown>[]).filter(one => !recordedDates.has(String(one.date)));
  const rowOf = (date: string, run: SvsRun, note: unknown): Row => ({ date, run, note });
  return recorded.map(one => rowOf(String(one.row.event_date),
      svsRunOf(one, (svsHistory as Record<string, unknown>[]).find(known => known.date === one.row.event_date)), one.row.note))
    .concat(history.map(one => rowOf(String(one.date), svsRunFromHistory(one), '')))
    .sort((left, right) => String(right.date).localeCompare(String(left.date)));
}

// One SvS as recorded, by its battle's date; null until it is.
export function svsRunOn(context: WorkContext, date: string): SvsRun | null {
  const row = (svsRows(context) ?? []).find(one => one.date === date);
  return row ? row.run as SvsRun : null;
}

// The president as the game writes it, blue for ours and red for theirs (the invader,
// when they won both parts), after the game's president or Supreme President logo.
function presidentCell(run: SvsRun): string {
  if (!run.president) return '—';
  const side = run.preparation === 'loss' && run.battle === 'loss' ? 'theirs' : 'ours';
  const isSupreme = !!run.preparation && run.preparation === run.battle;
  const title = isSupreme ? 'Supreme President' : 'President';
  return `<span class="history-president"><img src="${imageUrl(isSupreme ? 'supreme-president' : 'president')}" alt="${title}"` +
    ` title="${title}"><span class="svs-name ${side}">[${escapeForPage(run.president.tag)}]${escapeForPage(run.president.name)}</span></span>`;
}

// A win, loss or draw in SvS's colours: blue for a win, red for a loss.
function outcomeMark(value: unknown): string {
  const word = outcomeText(value);
  return word === '—' ? word : `<span class="history-outcome ${String(value)}">${word}</span>`;
}

const runOf = (row: Row) => row.run as SvsRun;
const PREP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-7M12 20V5M19 20v-10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
function prepCell(row: Row, prepDates: string[]): string {
  const outcome = outcomeMark(runOf(row).preparation);
  if (!prepDates.includes(String(row.date))) return outcome;
  return `<button type="button" class="opens-prep" data-result-history="svs:${escapeForPage(String(row.date))}">${PREP_ICON}${outcome === '—' ? 'Points' : outcome}</button>`;
}
const svsColumns = (prepDates: string[]): Column[] => [
  { label: 'Date', cell: row => dateCell(row.date) },
  { label: 'Opponent', cell: row => runOf(row).opponentState ? '#' + runOf(row).opponentState : '—', isCentred: true },
  { label: 'Prep', cell: row => prepCell(row, prepDates), isCentred: true },
  { label: 'Battle', cell: row => outcomeMark(runOf(row).battle), isCentred: true },
  { label: 'Total', cell: row => outcomeMark(runOf(row).result), isCentred: true },
  { label: 'President', cell: row => presidentCell(runOf(row)) }
];

// One event's history on the State page's Results: its logo and name above a panel, in the event's colour (her,
// 12 Dec: SvS on columns 1-7, Sunfire 8-11, Tyrant 12-16; Hellfire and Icefire Warhymn to come).
function historyPanel(eventTypeId: string, id: string, body: string, after = ''): string {
  return `<section class="history-part" id="${id}" style="--event-colour:${escapeForPage(eventTypeColor(eventTypeId))}">` +
    `<div class="history-head">${eventBadge(eventTypeId, 'small')}<h2>${escapeForPage(eventTypeName(eventTypeId))}</h2></div>` +
    `<div class="history-panel glass">${body}</div>${after}</section>`;
}

// Frostdragon Tyrant's results: none recorded yet; its place is kept (her, 12 Dec: "put it there anyway").
export function tyrantHistorySection(context: WorkContext): string {
  const recorded = resultsOf(context, 'tyrant');
  return historyPanel('tyrant', 'tyrant-history', recorded === null ? '<p class="work-empty">Loading…</p>'
    : '<p class="work-empty">Nothing is recorded yet.</p>');
}

// The whole SvS history, for the State page.
// An SvS whose preparation points are saved opens them from its Prep cell.
export function svsHistorySection(context: WorkContext, prepDates: string[] = []): string {
  const rows = svsRows(context);
  // Under the history, its own panel: the preparation ranking of the last two months (her, 16 Dec).
  const ranking = prepRankingMarkup(context) ?? '<p class="work-empty">Loading…</p>';
  return historyPanel('svs', 'svs-history',
    rows ? dataTable(svsColumns(prepDates), rows, 'No SvS is recorded yet.') : '<p class="work-empty">Loading…</p>',
    `<div class="history-panel glass prep-panel"><h3 class="prep-title">Preparation ranking</h3>${ranking}</div>`);
}

// An SvS event's Results tab: this SvS, drawn like the game's screens, and the way to
// the whole history.
// Admins change it: the edit button on the tabs' line swaps it to editing in place
// (resultsTabActions), and Save goes back to the results.
function svsResults(options: ResultsOptions): string {
  const { context } = options;
  const recorded = resultsOf(context, 'svs');
  if (!recorded) return '<p class="work-empty">Loading…</p>';
  const existing = recorded.find(one => one.row.event_date === options.runDate);
  const known = (svsHistory as Record<string, unknown>[]).find(one => one.date === options.runDate);
  const run = existing ? svsRunOf(existing, known) : known ? svsRunFromHistory(known) : null;
  if (context.isAdmin && isEditing(options)) {
    return svsResultEditor({
      run: run ?? EMPTY_RUN, ourState: options.stateNumber, dayNameOf: day => dayNameOf('svs-prep', day),
      formKey: formKey('svs', options.runDate, '', existing),
      castleAllianceId: String(existing ? existing.row.state_alliance_id ?? '' : known?.castleAllianceId ?? '')
    });
  }
  // Every part of the SvS opens the whole event, so its results are always the whole SvS.
  const part: SvsPart = 'whole';
  return run
    ? svsResult({ run, part, ourState: options.stateNumber, dayNameOf: day => dayNameOf('svs-prep', day) })
    : historyLink();
}

const EMPTY_RUN: SvsRun = { opponentState: null, result: '', preparation: '', battle: '', points: null, holds: [], president: null };

function svsEditKey(runDate: string): string {
  return 'svs-result|' + runDate;
}

// At the right of the tabs' line: Edit for whoever may change these results, and Cancel and
// Save in its place while they are being added or changed. The forms not redesigned yet
// (Tundra Arms League, Tyrant and the alliance events but the Championship) carry their own.
export function resultsTabActions(options: ResultsOptions): string {
  const eventTypeId = resultsEventOf(options.eventTypeId);
  if (eventTypeId === 'alliance-championship') return championshipTabActions(options);
  if (!keepsResults(eventTypeId) || !mayRecord(options)) return '';
  // Foundry's sit on its legion tabs' line, inside the Results tab (foundryResults).
  if (eventTypeId === 'foundry') return '';
  // Edit sits in the event's head (addResultsHead); the tab line holds Cancel and Save while editing.
  if (!isEditing(options)) return '';
  if (eventTypeId !== 'svs' && eventTypeId !== 'sunfire' && eventTypeId !== 'showdown') return '';
  const formId = eventTypeId === 'sunfire' ? SUNFIRE_EDIT_FORM_ID : eventTypeId === 'showdown' ? SHOWDOWN_RESULT_FORM_ID : SVS_EDIT_FORM_ID;
  return cancelWord() + saveWord(changesKept(options) ? 'Save' : 'Submit').replace('type="submit"', `type="submit" form="${formId}"`);
}

function outcomeOf(value: unknown): Outcome {
  return value === 'win' || value === 'loss' || value === 'draw' ? value : '';
}

// A run from the history collected before the site.
function svsRunFromHistory(known: Record<string, unknown>): SvsRun {
  return {
    opponentState: known.opponentState ? Number(known.opponentState) : null,
    result: outcomeOf(known.result), preparation: outcomeOf(known.preparation), battle: outcomeOf(known.castleBattle),
    points: null, holds: [],
    president: known.presidentName ? { tag: String(known.presidentTag ?? ''), name: String(known.presidentName) } : null
  };
}

// A run recorded on the site. Its points and Occupation Ranking are details: points_ours,
// points_theirs, points_ours_1 … points_theirs_5, and hold_1, hold_2 … as "ours|DVL|7090"
// (side, tag, seconds held). What it does not hold yet comes from the history.
function svsRunOf(view: ResultView, known: Record<string, unknown> | undefined): SvsRun {
  const fromHistory = known ? svsRunFromHistory(known) : null;
  const number = (key: string) => Number(view.details.get(key) ?? NaN);
  const ours = number('points_ours'), theirs = number('points_theirs');
  const points = Number.isFinite(ours) && Number.isFinite(theirs) ? {
    ours, theirs,
    days: [1, 2, 3, 4, 5].map(day => [number('points_ours_' + day), number('points_theirs_' + day)] as [number, number])
      .filter(([ourDay, theirDay]) => Number.isFinite(ourDay) && Number.isFinite(theirDay))
  } : null;
  const holds: SvsHold[] = [];
  for (let place = 1; view.details.has('hold_' + place); place++) {
    const [side, tag, seconds] = String(view.details.get('hold_' + place)).split('|');
    holds.push({ side: side === 'theirs' ? 'theirs' : 'ours', tag: tag ?? '', seconds: Number(seconds) || 0 });
  }
  const presidentTag = view.row.president_alliance_id ? allianceTag(String(view.row.president_alliance_id))
    : view.details.get('president_tag') ?? '';
  return {
    opponentState: view.opponents[0]?.opponent_state ? Number(view.opponents[0].opponent_state) : fromHistory?.opponentState ?? null,
    result: outcomeOf(view.details.get('result') ?? view.row.outcome) || (fromHistory?.result ?? ''),
    preparation: outcomeOf(view.details.get('preparation')) || (fromHistory?.preparation ?? ''),
    battle: outcomeOf(view.details.get('castle_battle')) || (fromHistory?.battle ?? ''),
    points, holds,
    president: view.row.president_name ? { tag: presidentTag,
      name: currentName(view.details.get('president_id'), String(view.row.president_name)),
      id: view.details.get('president_id'), avatar: currentAvatar(view.details.get('president_id'), view.details.get('president_avatar')) ?? undefined }
      : fromHistory?.president ?? null
  };
}

// ---------------------------------------------------------------------------
// Sunfire Castle: the Occupation Ranking and the president, from the game's screenshots.
// ---------------------------------------------------------------------------

function sunfireRunOf(view: ResultView | undefined, known: Record<string, unknown> | undefined): SunfireRun {
  const holds: SvsHold[] = [];
  for (let place = 1; view?.details.has('hold_' + place); place++) {
    const [side, tag, seconds] = String(view.details.get('hold_' + place)).split('|');
    holds.push({ side: side === 'theirs' ? 'theirs' : 'ours', tag: tag ?? '', seconds: Number(seconds) || 0 });
  }
  const recordedTag = view?.row.president_alliance_id ? allianceTag(String(view.row.president_alliance_id))
    : view?.details.get('president_tag') ?? '';
  const president = view?.row.president_name ? { tag: recordedTag,
      name: currentName(view.details.get('president_id'), String(view.row.president_name)),
      id: view.details.get('president_id'), avatar: currentAvatar(view.details.get('president_id'), view.details.get('president_avatar')) ?? undefined }
    : known?.presidentName ? { tag: String(known.presidentTag ?? ''), name: String(known.presidentName) } : null;
  return { holds, president };
}

function sunfireResults(options: ResultsOptions): string {
  const recorded = resultsOf(options.context, 'sunfire');
  if (!recorded) return '<p class="work-empty">Loading…</p>';
  const existing = recorded.find(one => one.row.event_date === options.runDate);
  const known = (sunfireHistory as Record<string, unknown>[]).find(one => one.date === options.runDate);
  const run = sunfireRunOf(existing, known);
  if (options.context.isAdmin && isEditing(options)) {
    return sunfireResultEditor(run, formKey('sunfire', options.runDate, '', existing));
  }
  return run.holds.length || run.president ? sunfireResult(run) : historyLink('sunfire-history');
}

// Every Sunfire Castle's president: those recorded here, and the Hall of Fame before.
export function sunfireHistorySection(context: WorkContext): string {
  const recorded = resultsOf(context, 'sunfire');
  if (!recorded) return historyPanel('sunfire', 'sunfire-history', '<p class="work-empty">Loading…</p>');
  const dates = new Set(recorded.map(one => String(one.row.event_date)));
  const rows: Row[] = recorded.map(one => ({ date: one.row.event_date, run: sunfireRunOf(one, undefined) } as Row))
    .concat((sunfireHistory as Record<string, unknown>[]).filter(one => !dates.has(String(one.date)))
      .map(one => ({ date: one.date, run: sunfireRunOf(undefined, one) } as Row)))
    .sort((left, right) => String(right.date).localeCompare(String(left.date)));
  const columns: Column[] = [
    { label: 'Date', cell: row => dateCell(row.date) },
    { label: 'President', cell: row => {
      const president = (row.run as SunfireRun).president;
      return president ? `<span class="history-president"><img src="${imageUrl('president')}" alt="President" title="President">` +
        `<span>[${escapeForPage(president.tag)}]${escapeForPage(president.name)}</span></span>` : '—';
    } }
  ];
  return historyPanel('sunfire', 'sunfire-history', dataTable(columns, rows, 'No Sunfire Castle is recorded yet.'));
}

// ---------------------------------------------------------------------------
// Tundra Arms League: each legion's season, zone and final rank.
// ---------------------------------------------------------------------------

function talResults(options: ResultsOptions): string {
  const { context } = options;
  const recorded = resultsOf(context, 'hellfire');
  if (!recorded) return '<p class="work-empty">Loading…</p>';
  const rows: Row[] = recorded.map(one => ({
    season: one.details.get('season'), zone: one.details.get('zone'),
    alliance: one.row.alliance_id ? allianceTag(String(one.row.alliance_id)) : one.row.state_alliance_id
      ? allianceTag(String(one.row.state_alliance_id)) : '',
    legion: one.details.get('legion'), rank: one.row.rank
  } as Row)).concat((talHistory as Record<string, unknown>[]).map(one => ({
    season: one.season, zone: one.zone, alliance: one.allianceTag, legion: one.legion, rank: one.rank
  })))
    .sort((left, right) => Number(right.season) - Number(left.season) || Number(left.rank) - Number(right.rank));
  const columns: Column[] = [
    { label: 'Season', cell: row => text(row.season), isNumber: true },
    { label: 'Zone', cell: row => text(row.zone), isNumber: true },
    { label: 'Alliance', cell: row => text(row.alliance) },
    { label: 'Legion', cell: row => text(row.legion), isNumber: true },
    { label: 'Final rank', cell: row => text(row.rank), isNumber: true }
  ];
  const form = isEditing(options) && mayRecord(options) ? rowForm({
    form: 'result', key: formKey('hellfire', options.runDate, '', undefined),
    title: 'Record a legion', canCancel: true,
    fields: [
      { name: 'alliance_id', label: 'Alliance', kind: 'select', isRequired: true,
        choices: [['', 'Pick an alliance'], ...context.alliances
          .filter(one => context.isAdmin || context.leads(one.id)).map(one => [one.id, one.tag] as [string, string])] },
      { name: 'detail_season', label: 'Season', kind: 'number', isRequired: true },
      { name: 'detail_zone', label: 'Zone', kind: 'number' },
      { name: 'detail_legion', label: 'Legion', kind: 'select', value: '1', choices: [['1', '1'], ['2', '2']] },
      { name: 'rank', label: 'Final rank', kind: 'number' }
    ]
  }) : '';
  return form + dataTable(columns, rows, 'No season is recorded yet.');
}

// ---------------------------------------------------------------------------
// Frostdragon Tyrant: the state's rank, and who played as the state alliance.
// ---------------------------------------------------------------------------

function tyrantResults(options: ResultsOptions): string {
  const { context } = options;
  const recorded = resultsOf(context, 'tyrant');
  if (!recorded) return '<p class="work-empty">Loading…</p>';
  const columns: Column[] = [
    { label: 'Date', cell: one => dateCell(one.event_date) },
    { label: 'Played as', cell: one => text(one.state_alliance_id ? allianceTag(String(one.state_alliance_id)) : '') },
    { label: 'Rank', cell: one => text(one.rank), isNumber: true },
    { label: 'Note', cell: one => text(one.note) }
  ];
  const existing = recorded.find(one => one.row.event_date === options.runDate && !one.row.alliance_id);
  const form = isEditing(options) && mayRecord(options) ? rowForm({
    form: 'result', key: formKey('tyrant', options.runDate, '', existing),
    title: `Tyrant of ${longDayText(dayFromText(options.runDate))}`, canCancel: true,
    fields: [
      { name: 'state_alliance_id', label: 'Played as', kind: 'select', value: existing?.row.state_alliance_id ?? '',
        choices: [['', 'Not known'], ...context.alliances.map(one => [one.id, one.tag] as [string, string])] },
      { name: 'rank', label: 'Rank', kind: 'number', value: existing?.row.rank ?? '' },
      { name: 'note', label: 'Note', kind: 'text', value: existing?.row.note ?? '' }
    ]
  }) : '';
  return form + dataTable(columns, recorded.map(one => one.row), 'No Tyrant is recorded yet.');
}

// ---------------------------------------------------------------------------
// An alliance's own results: Showdown, Foundry, Canyon, Winter Siege, Championship.
// ---------------------------------------------------------------------------

// The tiers, as the game names them, lowest first.
export const WINTER_SIEGE_TIERS = ['Rookie', 'Stalwart', 'Pioneer', 'Exalted', 'Mythic', 'Legendary'];
export const CHAMPIONSHIP_TIERS = ['Iron', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Ultimate'];

// Stars an alliance gets for its final group rank in the Championship, by its tier.
const STARS_BY_RANK: Record<string, number[]> = {
  //          rank 1, 2, 3, 4, 5, 6
  Iron:     [4, 3, 3, 2, 2, 1],
  Bronze:   [4, 3, 3, 2, 2, 1],
  Silver:   [3, 2, 2, 1, 1, 1],
  Gold:     [3, 2, 2, 1, 1, 1],
  Diamond:  [3, 2, 2, 1, 1, -1],
  Ultimate: [2, 1, 1, -1, -1, -2]
};

export function championshipStars(tier: string, rank: number | null): number {
  if (!rank || rank < 1 || rank > 6) return 0;
  return STARS_BY_RANK[tier]?.[rank - 1] ?? 0;
}

// The rounds of a Championship group: each alliance meets the other 5, one round each.
const CHAMPIONSHIP_ROUNDS = 5;
// Foundry and Canyon are recorded per legion.
export const LEGION_EVENTS = ['foundry', 'canyon'];

const FOUNDRY_MAIL: [string, string][] = [
  ['our_points', 'Our Arsenal Points'], ['their_points', 'Their Arsenal Points'],
  ['control_duration', 'Imperial Foundry Control Duration'],
  ['control_mvp', 'Control MVP'], ['control_amount', 'Control amount'],
  ['gathering_mvp', 'Gathering MVP'], ['gathering_amount', 'Gathering amount'],
  ['loot_mvp', 'Loot MVP'], ['loot_amount', 'Loot amount'],
  ['ko_mvp', 'KO Rewards MVP'], ['ko_amount', 'KO Rewards amount'],
  ['mercenary_sieges', 'Sieges by Mercenaries']
];
const CANYON_MAIL: [string, string][] = [
  ['our_points', 'Our points'], ['opponent_points', 'First opponent\'s points'], ['opponent_points_2', 'Second opponent\'s points'],
  ...[['fuel', 'Total Fuel Used'], ['squads', 'Enemy Squads Defeated'], ['buildings', 'Occupied Buildings'],
    ['speedups', 'Total Battle Speedups Used'], ['accelerator_1', 'Total March Accelerator I Used'],
    ['accelerator_2', 'Total March Accelerator II Used'], ['retreats', 'Total Retreats'], ['advances', 'Total Advances']]
    .flatMap(([key, label]) => [[key + '_mvp', label + ' MVP'], [key + '_amount', label + ' amount']] as [string, string][])
];

function opponentFields(existing: ResultView | undefined, count: number, words: (slot: number) => string): Field[] {
  const fields: Field[] = [];
  for (let slot = 1; slot <= count; slot++) {
    const suffix = slot === 1 ? '' : '_' + slot;
    const opponent = existing?.opponents.find(one => Number(one.slot) === slot);
    fields.push(
      { name: 'opponent_state' + suffix, label: words(slot) + ' state', kind: 'number', value: opponent?.opponent_state ?? '' },
      { name: 'opponent_alliance' + suffix, label: words(slot) + ' alliance', kind: 'text', value: opponent?.opponent_alliance ?? '' });
  }
  return fields;
}

function detailFields(existing: ResultView | undefined, details: [string, string][]): Field[] {
  return details.map(([key, label]) => ({ name: 'detail_' + key, label, kind: 'text' as const, value: existing?.details.get(key) ?? '' }));
}

// The fields of one alliance's result for one run (and one legion, where it has them).
function allianceResultFields(eventTypeId: string, allianceId: string, existing: ResultView | undefined): Field[] {
  const note: Field = { name: 'note', label: 'Note', kind: 'text', value: existing?.row.note ?? '' };
  if (eventTypeId === 'showdown') {
    const fields = opponentFields(existing, 1, () => 'Opponent');
    for (let day = 1; day <= 6; day++) {
      fields.push(
        { name: 'detail_winner' + day, label: `Day ${day} won by`, kind: 'select', value: existing?.details.get('winner' + day) ?? '',
          choices: [['', 'Not played yet'], ['us', allianceTag(allianceId)], ['them', 'Opponent'], ['tie', 'Tie']] },
        { name: 'detail_mvp' + day, label: `Day ${day} MVP`, kind: 'text', value: existing?.details.get('mvp' + day) ?? '' });
    }
    return [...fields, note];
  }
  if (eventTypeId === 'winter-siege') {
    return [...opponentFields(existing, 1, () => 'Opponent'),
      { name: 'detail_outcome', label: 'Result', kind: 'select', value: existing?.details.get('outcome') ?? existing?.row.outcome ?? '',
        choices: [['', 'Not known'], ['win', 'Win'], ['loss', 'Loss'], ['no_opponent', 'No opponent']] }, note];
  }
  if (eventTypeId === 'alliance-championship') {
    const fields: Field[] = [];
    for (let round = 1; round <= CHAMPIONSHIP_ROUNDS; round++) {
      const suffix = round === 1 ? '' : '_' + round;
      const opponent = existing?.opponents.find(one => Number(one.slot) === round);
      fields.push(
        { name: 'opponent_state' + suffix, label: `Round ${round} opponent state`, kind: 'number', value: opponent?.opponent_state ?? '' },
        { name: 'opponent_alliance' + suffix, label: `Round ${round} opponent alliance`, kind: 'text', value: opponent?.opponent_alliance ?? '' },
        { name: `detail_round${round}_ours`, label: `Round ${round} our flags`, kind: 'select', value: existing?.details.get(`round${round}_ours`) ?? '',
          choices: [['', '—'], ['0', '0'], ['1', '1'], ['2', '2'], ['3', '3']] },
        { name: `detail_round${round}_theirs`, label: `Round ${round} their flags`, kind: 'select', value: existing?.details.get(`round${round}_theirs`) ?? '',
          choices: [['', '—'], ['0', '0'], ['1', '1'], ['2', '2'], ['3', '3']] });
    }
    fields.push({ name: 'rank', label: 'Final group rank', kind: 'select', value: String(existing?.row.rank ?? ''),
      choices: [['', 'Not yet'], ...[1, 2, 3, 4, 5, 6].map(rank => [String(rank), String(rank)] as [string, string])] });
    return [...fields, note];
  }
  if (eventTypeId === 'foundry') {
    return [{ name: 'outcome', label: 'Result', kind: 'select', value: existing?.row.outcome ?? '', choices: OUTCOMES },
      ...opponentFields(existing, 1, () => 'Opponent'), ...detailFields(existing, FOUNDRY_MAIL), note];
  }
  if (eventTypeId === 'canyon') {
    return [{ name: 'rank', label: 'Rank among the three', kind: 'select', value: String(existing?.row.rank ?? ''),
        choices: [['', 'Not known'], ['1', '1'], ['2', '2'], ['3', '3']] },
      ...opponentFields(existing, 2, slot => slot === 1 ? 'First opponent' : 'Second opponent'),
      ...detailFields(existing, CANYON_MAIL), note];
  }
  return [note];
}

// A Championship run in a few words: its rounds won, drawn and lost, and its rank.
function championshipText(view: ResultView): string {
  let wins = 0, draws = 0, losses = 0;
  for (let round = 1; round <= CHAMPIONSHIP_ROUNDS; round++) {
    const ours = view.details.get(`round${round}_ours`);
    const theirs = view.details.get(`round${round}_theirs`);
    if (ours === undefined || theirs === undefined) continue;
    if (Number(ours) > Number(theirs)) wins++;
    else if (Number(ours) < Number(theirs)) losses++;
    else draws++;
  }
  const rounds = wins + draws + losses ? `${wins} won, ${draws} drawn, ${losses} lost` : '';
  return [view.row.rank ? `Rank ${view.row.rank}` : '', rounds].filter(Boolean).join(' · ') || '—';
}

function resultText(eventTypeId: string, view: ResultView): string {
  if (eventTypeId === 'showdown') return showdownTotalText(view);
  if (eventTypeId === 'alliance-championship') return escapeForPage(championshipText(view));
  if (eventTypeId === 'canyon') return view.row.rank ? `Rank ${escapeForPage(String(view.row.rank))} of 3` : '—';
  if (eventTypeId === 'winter-siege') return view.details.get('outcome') === 'no_opponent' ? 'No opponent'
    : outcomeText(view.details.get('outcome') ?? view.row.outcome);
  return outcomeText(view.row.outcome);
}

// An alliance's past runs of one event.
function allianceRunsTable(eventTypeId: string, ours: ResultView[]): string {
  const columns: Column[] = [{ label: 'Date', cell: row => dateCell(row.event_date) }];
  if (LEGION_EVENTS.includes(eventTypeId)) {
    columns.push({ label: 'Legion', cell: row => text(ours.find(one => one.row === row)?.details.get('legion')), isNumber: true });
  }
  columns.push(
    { label: eventTypeId === 'alliance-championship' ? 'Opponents' : 'Opponent', cell: row => {
      const view = ours.find(one => one.row === row);
      return view && view.opponents.length ? view.opponents.map(opponentText).join('<br>') : '—';
    } },
    { label: 'Result', cell: row => { const view = ours.find(one => one.row === row); return view ? resultText(eventTypeId, view) : '—'; } },
    { label: 'Note', cell: row => text(row.note) });
  return dataTable(columns, ours.map(one => one.row), 'Nothing is recorded yet.');
}

// The outcome of the alliance's run just before a date (Winter Siege's win streak).
function previousOutcomeOf(recorded: { row: Record<string, unknown> }[], allianceId: string, date: string): string {
  const before = recorded.filter(one => one.row.alliance_id === allianceId && String(one.row.event_date) < date)
    .sort((left, right) => String(right.row.event_date).localeCompare(String(left.row.event_date)))[0];
  return before ? String(before.row.outcome ?? '') : '';
}

function allianceResults(options: ResultsOptions): string {
  const { context, eventTypeId } = options;
  const allianceId = context.myAllianceId;
  const recorded = resultsOf(context, eventTypeId);
  if (!allianceId || !recorded) return '';
  if (eventTypeId === 'alliance-championship') return championshipResults(options, allianceId, recorded);
  if (eventTypeId === 'foundry') return foundryResults(options, allianceId, recorded);
  if (eventTypeId === 'showdown') return showdownResults(options, allianceId, recorded);
  if (eventTypeId === 'canyon' && !isEditing(options)) return canyonResults(options, allianceId);
  if (eventTypeId === 'winter-siege' && !isEditing(options)) {
    const run = recorded.find(one => one.row.event_date === options.runDate && one.row.alliance_id === allianceId);
    if (run) {
      const opponent = run.opponents.find(one => Number(one.slot) === 1);
      return winterSiegeResult({
        ourState: options.stateNumber, ourTag: allianceTag(allianceId), ourName: context.alliances.find(one => one.id === allianceId)?.name ?? '',
        opponentState: String(opponent?.opponent_state ?? ''), opponentTag: String(opponent?.opponent_alliance ?? ''), details: run.details,
        previousOutcome: previousOutcomeOf(recorded, allianceId, String(run.row.event_date)),
        tier: String((context.rowsOf('alliance_records') ?? []).find(one => one.alliance_id === allianceId)?.winter_siege_tier ?? '')
      });
    }
  }
  const ours = recorded.filter(one => one.row.alliance_id === allianceId);
  const runTitle = `${allianceTag(allianceId)} · ${eventTypeName(eventTypeId)} of ${longDayText(dayFromText(options.runDate))}`;

  let forms = '';
  if (mayRecord(options) && isEditing(options)) {
    const legions = LEGION_EVENTS.includes(eventTypeId) ? ['1', '2'] : [''];
    forms = legions.map(legion => {
      const existing = ours.find(one => one.row.event_date === options.runDate &&
        (!legion || one.details.get('legion') === legion));
      if (existing && !changesKept(options)) return '';
      const fields = allianceResultFields(eventTypeId, allianceId, existing);
      if (legion) fields.unshift({ name: 'detail_legion', label: 'Legion', kind: 'hidden', value: legion });
      // Saving writes the details again from the form: what the form does not ask (members, totals, names) goes with it.
      existing?.details.forEach((value, key) => {
        if (!fields.some(field => field.name === 'detail_' + key)) fields.push({ name: 'detail_' + key, label: '', kind: 'hidden', value });
      });
      return rowForm({
        form: 'result', key: formKey(eventTypeId, options.runDate, allianceId, existing),
        title: legion ? `${runTitle} · Legion ${legion}` : runTitle, fields, canCancel: true,
        submitLabel: changesKept(options) ? 'Save' : 'Submit'
      });
    }).join('');
  }
  return forms + allianceRunsTable(eventTypeId, ours);
}

function showdownTotalText(view: ResultView | undefined): string {
  if (!view) return '—';
  // A run kept from the Battle Record only: its two Victory Point totals.
  if (view.details.get('total_ours') && view.details.get('total_theirs')) return `${view.details.get('total_ours')}–${view.details.get('total_theirs')}`;
  const wins = [1, 2, 3, 4, 5, 6].filter(day => view.details.get('winner' + day) === 'us').length;
  const losses = [1, 2, 3, 4, 5, 6].filter(day => view.details.get('winner' + day) === 'them').length;
  return wins || losses ? `${wins}–${losses} days` : '—';
}

// Showdown: the run's result as its own page (showdown-result.ts), edited in place.
function showdownResults(options: ResultsOptions, allianceId: string, recorded: ResultView[]): string {
  const existing = recorded.find(one => one.row.event_date === options.runDate && one.row.alliance_id === allianceId);
  const editing = isEditing(options) && mayRecord(options) && (!existing || changesKept(options));
  if (!existing && !editing) return '';
  const opponent = existing?.opponents.find(one => Number(one.slot) === 1);
  const alliance = options.context.alliances.find(one => one.id === allianceId);
  return showdownResult({
    eventTypeId: 'showdown', ourState: options.stateNumber, ourTag: allianceTag(allianceId), ourName: alliance?.name ?? '',
    opponentState: String(opponent?.opponent_state ?? ''), opponentTag: String(opponent?.opponent_alliance ?? ''),
    details: existing?.details ?? new Map(),
    editing: editing ? { formKey: formKey('showdown', options.runDate, allianceId, existing), note: String(existing?.row.note ?? '') } : null
  });
}

function legionOfResult(one: ResultView): string {
  return String(one.details.get('legion') || '1');
}

// One result as the event draws it, nothing to edit: on My alliance › Results and in a submission's review.
function resultCard(context: WorkContext, stateNumber: number, allianceId: string, eventTypeId: string, one: ResultView): string {
  const alliance = context.alliances.find(each => each.id === allianceId);
  const opponent = one.opponents.find(other => Number(other.slot) === 1);
  const sides = { ourState: stateNumber, ourTag: allianceTag(allianceId), ourName: alliance?.name ?? '',
    opponentState: String(opponent?.opponent_state ?? ''), opponentTag: String(opponent?.opponent_alliance ?? ''), details: one.details };
  if (eventTypeId === 'foundry') {
    const members = (context.membersOf(allianceId) ?? []).map(entry => ({
      name: String(entry.member.nick_name ?? ''), avatar: entry.member.avatar_url ? String(entry.member.avatar_url) : null
    })).filter(each => each.name);
    return '<div class="latest-result">' + foundryResult({ ...sides, tabsHtml: '', actionsHtml: '', legion: legionOfResult(one),
      outcome: String(one.row.outcome ?? ''), members, editing: null }) + '</div>';
  }
  if (eventTypeId === 'showdown') return showdownResult({ ...sides, eventTypeId: 'showdown', editing: null });
  if (eventTypeId === 'alliance-championship') {
    // Her Championship card as on the event's Results (approved 14 Dec 02:17), without its edit parts.
    return championshipResult({
      view: championshipViewOf(one.details, one.opponents.map(other => ({
        slot: Number(other.slot), state: other.opponent_state ? String(other.opponent_state) : '',
        alliance: other.opponent_alliance ? String(other.opponent_alliance) : '' })), one.row.rank ? Number(one.row.rank) : null),
      ourState: stateNumber, ourAlliance: alliance ? `[${alliance.tag}]${alliance.name}` : allianceTag(allianceId),
      roundsFought: 5, isEditing: false, withRanking: false, formKey: '', addRankingEdit: '',
      addIcon: ADD_ICON, contributors: []
    });
  }
  if (eventTypeId === 'canyon') {
    return canyonResult({ ...sides, legion: legionOfResult(one), opponents: [1, 2].map(slot => {
      const other = one.opponents.find(each => Number(each.slot) === slot);
      return { state: String(other?.opponent_state ?? ''), tag: String(other?.opponent_alliance ?? '') };
    }).filter(other => other.state || other.tag) });
  }
  const record = (context.rowsOf('alliance_records') ?? []).find(each => each.alliance_id === allianceId);
  return winterSiegeResult({ ...sides, previousOutcome: previousOutcomeOf(resultsOf(context, 'winter-siege') ?? [], allianceId, String(one.row.event_date)),
    tier: String(record?.winter_siege_tier ?? '') });
}

// ---------------------------------------------------------------------------
// A member's submission (ui/submissions.ts): the result it would become, before an R4 approves it.
// ---------------------------------------------------------------------------

// What was typed, read as a saved result is, so every event's own drawing shows it.
function resultOfSubmission(submission: Row): ResultView {
  const fields = submission.fields as Record<string, string[]>;
  const first = (name: string) => String(fields[name]?.[0] ?? '').trim();
  const details = new Map(Object.keys(fields).filter(name => name.startsWith('detail_') && first(name))
    .map(name => [name.slice(7), first(name)] as [string, string]));
  let rank = first('rank');
  if (submission.event_type_id === 'alliance-championship') {
    // The ranking sorted as saving it sorts it.
    const ranking = rankingFromForm(formOfFields(fields));
    if (ranking) details.set('ranking', JSON.stringify(ranking.rows));
    if (ranking?.rank) rank = String(ranking.rank);
  }
  const opponents = [1, 2, 3, 4, 5].map(slot => {
    const suffix = slot === 1 ? '' : '_' + slot;
    return { slot, opponent_state: first('opponent_state' + suffix), opponent_alliance: first('opponent_alliance' + suffix) };
  }).filter(one => one.opponent_state || one.opponent_alliance);
  return { row: { event_type_id: submission.event_type_id, event_date: submission.event_date, alliance_id: submission.alliance_id,
    outcome: first('outcome') || first('detail_outcome'), rank, note: first('note') }, details, opponents };
}

export function submittedResultCard(context: WorkContext, stateNumber: number, submission: Row): string {
  return resultCard(context, stateNumber, String(submission.alliance_id), String(submission.event_type_id), resultOfSubmission(submission));
}

// The result alone, for a submission's card: the place on the podium, or Victory and Defeat; nothing while neither is known.
export interface SubmittedVerdict { art: string; place: number | null; legion: string }
export function submittedVerdict(submission: Row): SubmittedVerdict {
  const one = resultOfSubmission(submission);
  const eventTypeId = String(submission.event_type_id);
  const legion = LEGION_EVENTS.includes(eventTypeId) ? legionOfResult(one) : '';
  if (eventTypeId === 'alliance-championship' || eventTypeId === 'canyon') {
    let place = Number(one.row.rank) || 0;
    if (!place && eventTypeId === 'canyon') {
      const points = (key: string) => Number((one.details.get(key) ?? '').replace(/[^0-9.]/g, '')) || 0;
      const ours = points('our_points');
      if (ours) place = 1 + ['opponent_points', 'opponent_points_2'].filter(key => points(key) > ours).length;
    }
    return { art: '', place: place || null, legion };
  }
  let outcome = String(one.row.outcome ?? '');
  if (eventTypeId === 'showdown') {
    const totals = showdownTotals('showdown', one.details);
    outcome = totals.ours > totals.theirs ? 'win' : totals.ours < totals.theirs ? 'loss' : '';
  }
  return { art: verdictArt(outcome === 'win', outcome === 'loss', eventTypeId === 'foundry' ? 'foundry' : eventTypeId === 'winter-siege' ? 'siege' : ''),
    place: null, legion };
}

// ---------------------------------------------------------------------------
// My alliance · Results: what the alliance keeps, its ratings and tiers, its history.
// ---------------------------------------------------------------------------

// An alliance as a part's title: its tag and name, so an academy whose tag differs only
// in capitals (DVL, dvl) is told apart in the capitals of the title.
function allianceTitleOf(context: WorkContext, allianceId: string): string {
  const alliance = context.alliances.find(one => one.id === allianceId);
  return alliance ? `${alliance.tag} · ${alliance.name}` : allianceTag(allianceId);
}

// historyOf: the event whose history is open (her, 14 Dec 00:31: "Clicking on the event should open that event history
// and we should have a back button to go to the current results"); empty shows the latest results.
export function allianceResultsPage(context: WorkContext, stateNumber: number, settingsOpen = false, historyOf = ''): string {
  const allianceId = context.myAllianceId;
  const wrap = (body: string) => '<div class="work-page">' + body + '</div>';
  const section = (title: string, body: string) =>
    `<section class="work-section"><div class="work-head"><h2>${escapeForPage(title)}</h2></div>${body}</section>`;
  if (!allianceId) return wrap(section('Results', '<p class="work-empty">Pick your alliance on your page to see its results.</p>'));
  const records = context.rowsOf('alliance_records');
  const all = context.rowsOf('results');
  if (!records || !all || !context.rowsOf('result_details') || !context.rowsOf('result_opponents')) {
    return wrap(section('Results', '<p class="work-empty">Loading…</p>'));
  }
  const record = records.find(one => one.alliance_id === allianceId);
  const switchedOff = Array.isArray(record?.results_off) ? record.results_off as string[] : [];
  const canEdit = context.leads(allianceId);
  const tierChoices = (tiers: string[]): [string, string][] => [['', 'Not set'], ...tiers.map(tier => [tier, tier] as [string, string])];

  const facts: Column[] = [
    // The Star Rating with Alliance Showdown's star trophy, her picture (13 Dec).
    { label: 'Showdown Star Rating', cell: row => row.showdown_star_rating === null || row.showdown_star_rating === undefined || row.showdown_star_rating === ''
      ? text(row.showdown_star_rating)
      : `<span class="rs-star"><img src="${imageUrl('results/showdown-star')}" alt="">${text(row.showdown_star_rating)}</span>`, isNumber: true },
    { label: 'Winter Siege tier', cell: row => text(row.winter_siege_tier) },
    { label: 'Championship tier', cell: row => text(row.championship_tier) },
    { label: 'Championship Stars', cell: row => text(row.championship_stars), isNumber: true }
  ];
  const allianceTitle = allianceTitleOf(context, allianceId);
  const kept = canEdit
    ? formSection({
        form: 'alliance-records', key: allianceId, title: allianceTitle,
        fields: [
          ...ALLIANCE_RESULT_EVENTS.map(eventTypeId => ({
            name: 'keep_' + eventTypeId, label: eventTypeName(eventTypeId), kind: 'checkbox' as const,
            value: !switchedOff.includes(eventTypeId)
          })),
          { name: 'showdown_star_rating', label: 'Showdown Star Rating', kind: 'number', value: record?.showdown_star_rating ?? '' },
          { name: 'winter_siege_tier', label: 'Winter Siege tier', kind: 'select', value: record?.winter_siege_tier ?? '', choices: tierChoices(WINTER_SIEGE_TIERS) },
          { name: 'championship_tier', label: 'Championship tier', kind: 'select', value: record?.championship_tier ?? '', choices: tierChoices(CHAMPIONSHIP_TIERS) },
          { name: 'championship_stars', label: 'Championship Stars', kind: 'number', value: record?.championship_stars ?? '' }
        ]
      })
    : section(allianceTitle, dataTable(facts, record ? [record] : [], 'Nothing is recorded yet.'));

  // The alliance's ratings and tiers are set in a pop-up behind the settings button, on the tabs' line at the right
  // where Edit sits (allianceResultsControls); the sheet holds one line per event: its logo, its name and its switch,
  // with what is set for it beneath (her, 12 Dec).
  const pickWords = (name: string, tiers: string[], value: unknown) => {
    const picked = tiers.includes(String(value ?? '')) ? String(value) : '';
    return `<input type="hidden" name="${name}" value="${escapeForPage(picked)}"><div class="pick-words" role="group">` +
      tiers.map(tier => `<button type="button" class="pick-word${tier === picked ? ' on' : ''}" data-pick="${escapeForPage(tier)}"` +
        ` aria-pressed="${tier === picked}">${escapeForPage(tier)}</button>`).join('') + '</div>';
  };
  const numberBox = (name: string, value: unknown, label: string) =>
    `<label class="rs-value"><span class="work-field-name">${escapeForPage(label)}</span>` +
    `<input class="text-input rs-number" name="${name}" value="${escapeForPage(String(value ?? ''))}" inputmode="decimal"></label>`;
  // Which events show their results is kept as it is, in hidden fields: the sheet does not ask it (her, 12 Dec).
  const keptSwitches = ALLIANCE_RESULT_EVENTS.map(eventTypeId =>
    `<input type="hidden" name="keep_${eventTypeId}" value="${switchedOff.includes(eventTypeId) ? '' : 'on'}">`).join('');
  const eventLine = (eventTypeId: string, values: string) => '<div class="rs-event">' +
    `<div class="rs-event-head">${eventBadge(eventTypeId, 'small')}<span class="rs-event-name">${escapeForPage(eventTypeName(eventTypeId))}</span></div>` +
    `<div class="rs-event-values">${values}</div></div>`;
  const valuesOf: Record<string, string> = {
    showdown: numberBox('showdown_star_rating', record?.showdown_star_rating, 'Star Rating'),
    'alliance-championship': `<div class="rs-value work-field"><span class="work-field-name">Tier</span>${pickWords('championship_tier', CHAMPIONSHIP_TIERS, record?.championship_tier)}</div>` +
      numberBox('championship_stars', record?.championship_stars, 'Stars'),
    'winter-siege': `<div class="rs-value work-field"><span class="work-field-name">Tier</span>${pickWords('winter_siege_tier', WINTER_SIEGE_TIERS, record?.winter_siege_tier)}</div>`
  };
  // In an event's history only that event's settings; on Results every event's (her, 15 Dec 05:13). The others are kept
  // as they are, in hidden fields, since the sheet saves them all.
  const shownSettings = Object.keys(valuesOf).filter(eventTypeId => !historyOf || eventTypeId === historyOf);
  const hidden = (name: string, value: unknown) => `<input type="hidden" name="${name}" value="${escapeForPage(String(value ?? ''))}">`;
  const keptValues = (shownSettings.includes('showdown') ? '' : hidden('showdown_star_rating', record?.showdown_star_rating)) +
    (shownSettings.includes('alliance-championship') ? '' : hidden('championship_tier', record?.championship_tier) + hidden('championship_stars', record?.championship_stars)) +
    (shownSettings.includes('winter-siege') ? '' : hidden('winter_siege_tier', record?.winter_siege_tier));
  const settingsSheet = canEdit && settingsOpen && shownSettings.length
    ? '<div class="filters-shade" data-filters-close></div>' +
      '<div class="filters-sheet results-settings" role="dialog" aria-label="Settings"><div class="filters-scroll">' +
      '<div class="filters-grab" aria-hidden="true"></div>' +
      `<form class="work-form rs-form" data-form="alliance-records" data-key="${escapeForPage(allianceId)}">` +
      `<div class="filters-head"><h2>Settings</h2><span class="form-actions">${saveWord('Save')}` +
      '<button type="button" class="filters-done" data-filters-close>Done</button></span></div>' +
      keptSwitches + keptValues + shownSettings.map(eventTypeId => eventLine(eventTypeId, valuesOf[eventTypeId])).join('') +
      '<p class="form-message" data-form-message></p></form></div></div>'
    : '';
  // The latest results, a card per legion, at the width they have on the event's timeline (her, 12 Dec: "show me how
  // a Foundry card would look like on this page at the same size it is on the timeline"). Tapping one opens that
  // event's history.
  type SavedResult = ResultView;
  const legionOf = legionOfResult;
  // The alliance's saved results of an event, newest first; Foundry's legions in order on the same day.
  const runsOf = (eventTypeId: string) => (resultsOf(context, eventTypeId) ?? []).filter(one => one.row.alliance_id === allianceId)
    .sort((left, right) => String(right.row.event_date).localeCompare(String(left.row.event_date)) || legionOf(left).localeCompare(legionOf(right)));
  const cardOf = (eventTypeId: string, one: SavedResult): string => resultCard(context, stateNumber, allianceId, eventTypeId, one);
  // Every panel has a title, the legion at its right for Foundry, so every card starts at the same height (her, 13 Dec
  // 19:37: "something that I could put on the right of Foundry Battle ... Legion 1 or Legion 2").
  // A panel that opens its history has a go-to arrow after its name (her, 14 Dec 03:33).
  // Drawn as a link (her, 14 Dec 03:35: "more like a link"): a box with an arrow going out of it.
  // In the page's icon style (her, 14 Dec 03:38), the edit icon's: one stroke from the page's colour into white, a soft glow.
  // Each its own gradient id: one shared id would draw every icon in the first panel's colour (her, 14 Dec 03:43).
  const goTo = (eventTypeId: string) => `<svg class="go-to edit-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="go-to-${eventTypeId}" x1="0" y1="0" x2="1" y2="1">` +
    '<stop offset="0" style="stop-color: var(--edit-colour)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>' +
    `<g fill="none" stroke="url(#go-to-${eventTypeId})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">` +
    '<path d="M11 3.5H7A3.5 3.5 0 0 0 3.5 7v10A3.5 3.5 0 0 0 7 20.5h10a3.5 3.5 0 0 0 3.5-3.5v-4"/><path d="M14.5 3.5h6v6"/><path d="M20.5 3.5L11 13"/></g></svg>';
  const head = (eventTypeId: string, title: string, beside: string, goes = false, withBadge = true) =>
    `<div class="history-head">${withBadge ? eventBadge(eventTypeId, 'small') : ''}<h2>${escapeForPage(title)}</h2>${goes ? goTo(eventTypeId) : ''}` +
    `${beside ? `<span class="head-beside">${escapeForPage(beside)}</span>` : ''}</div>`;
  const panel = (eventTypeId: string, title: string, body: string, beside: string, opensHistory: boolean, withBadge = true) =>
    `<div class="latest-panel${opensHistory ? ' opens-history' : ''}" style="--event-colour:${escapeForPage(eventTypeColor(eventTypeId))}"` +
    (opensHistory ? ` data-result-history="${escapeForPage(eventTypeId)}" role="button" tabindex="0"` +
      ` aria-label="${escapeForPage(eventTypeName(eventTypeId))} history"` : '') + `>${head(eventTypeId, title, beside, opensHistory, withBadge)}${body}</div>`;
  const RESULT_PANEL_EVENTS = ['foundry', 'canyon', 'showdown', 'winter-siege', 'alliance-championship'];
  let latest: string;
  if (historyOf && RESULT_PANEL_EVENTS.includes(historyOf)) {
    // One event's history: every saved result, newest first, as the same panels laid out the same way, each titled by
    // its date. Back returns to the latest results.
    const runs = runsOf(historyOf);
    // Each titled by its date alone, no event logo; Foundry's legion just above its card on the left, as on the results
    // page (her, 14 Dec 03:54).
    // Foundry's legions of one day under that date written once, side by side, as on the results page (her, 14 Dec 03:55).
    const days: SavedResult[][] = [];
    for (const one of runs) {
      const last = days[days.length - 1];
      if (LEGION_EVENTS.includes(historyOf) && last && last[0].row.event_date === one.row.event_date) last.push(one);
      else days.push([one]);
    }
    // Each legion its own panel in date order, so no column stays empty; the date is written once over a day's two
    // legions when they share a row, and over both when the second goes to the next row (her, 14 Dec 03:57). The row
    // order and the date are set by layOutResultPanels (data-in-order, data-day-part).
    const panels = days.map(day => {
      const date = shortDayYearText(dayFromText(String(day[0].row.event_date)));
      if (!LEGION_EVENTS.includes(historyOf)) return panel(historyOf, date, cardOf(historyOf, day[0]), '', false, false);
      // Canyon's legion is written on its card, under the podium (her, 14 Dec 16:38).
      return day.map((one, index) => panel(historyOf, date,
        `<div class="foundry-legion">${historyOf === 'foundry' ? `<span class="legion-label">Legion ${escapeForPage(legionOf(one))}</span>` : ''}${cardOf(historyOf, one)}</div>`,
        '', false, false).replace('<div class="latest-panel',
        `<div${day.length > 1 ? ` data-day-part="${index ? 'second' : 'first'}"` : ''} class="latest-panel`)).join('');
    }).join('');
    latest = `<div class="result-history" data-colour="${escapeForPage(eventTypeColor(historyOf))}"><div class="result-history-top"><button type="button" class="day-back result-back" data-result-history="">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"` +
      ` stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Back</button>` +
      `${head(historyOf, eventTypeName(historyOf), '')}</div>` +
      (panels ? `<div class="latest-panels" data-result-panels data-in-order>${panels}</div>` : '<p class="work-empty">Nothing is recorded yet.</p>') + '</div>';
  } else {
    // Every event's latest result, in her order (Foundry, Canyon, Showdown, ...; an event without one is left out and the
    // next moves up), as panels of one width that fill the page: the first row in order, then each next one under the
    // shortest column (her, 13 Dec 19:31-19:34). The width and the places are set by layOutResultPanels.
    const foundryRuns = runsOf('foundry');
    const lastFoundryDate = foundryRuns[0]?.row.event_date;
    // Her arrangement (14 Dec 03:29): Foundry once over both legions, two columns; the Championship third (04:11); Showdown
    // with Winter Siege under it after. Each opens its history.
    const legions = foundryRuns.filter(one => one.row.event_date === lastFoundryDate);
    const foundryPanel = legions.length
      ? panel('foundry', eventTypeName('foundry'), '<div class="foundry-pair">' + legions.map(one =>
          `<div class="foundry-legion"><span class="legion-label">Legion ${escapeForPage(legionOf(one))}</span>${cardOf('foundry', one)}</div>`).join('') +
          '</div>', '', true).replace('<div class="latest-panel', `<div data-span="${legions.length}" class="latest-panel`)
      : '';
    // Canyon after Foundry, its legions side by side the same way, the legion on each card (her arrangement, 14 Dec).
    const canyonRuns = runsOf('canyon');
    const canyonLegions = canyonRuns.filter(one => one.row.event_date === canyonRuns[0]?.row.event_date);
    const canyonPanel = canyonLegions.length
      ? panel('canyon', eventTypeName('canyon'), '<div class="foundry-pair">' + canyonLegions.map(one =>
          `<div class="foundry-legion">${cardOf('canyon', one)}</div>`).join('') + '</div>', '', true)
        .replace('<div class="latest-panel', `<div data-span="${canyonLegions.length}" class="latest-panel`)
      : '';
    const newestPanel = (eventTypeId: string, under = false) => {
      const newest = runsOf(eventTypeId)[0];
      const drawn = newest ? panel(eventTypeId, eventTypeName(eventTypeId), cardOf(eventTypeId, newest), '', true) : '';
      return under && drawn ? drawn.replace('<div class="latest-panel', '<div data-stack="under" class="latest-panel') : drawn;
    };
    const panels = foundryPanel + canyonPanel + newestPanel('alliance-championship') + newestPanel('showdown') +
      newestPanel('winter-siege');
    latest = panels ? `<div class="latest-panels" data-result-panels>${panels}</div>` : '<p class="work-empty">Nothing is recorded yet.</p>';
  }
  void kept;
  return '<div class="work-page alliance-results">' + latest + '</div>' + settingsSheet;
}

// ---------------------------------------------------------------------------
// My alliance · Opponents: notes on opponent alliances, by state and tag.
// ---------------------------------------------------------------------------

export function opponentNotesPage(context: WorkContext, hidesOthers: boolean, hidesAll: boolean): string {
  const wrap = (body: string) => '<div class="work-page">' + body + '</div>';
  const section = (title: string, body: string, beside = '') =>
    `<section class="work-section"><div class="work-head"><h2>${escapeForPage(title)}</h2>${beside}</div>${body}</section>`;
  const mayRead = context.isAdmin || context.alliances.some(one => context.leads(one.id));
  if (!mayRead) return wrap(section('Opponents', '<p class="work-empty">Opponent notes are for R4s and R5s.</p>'));
  const notes = context.rowsOf('opponent_notes');
  if (!notes) return wrap(section('Opponents', '<p class="work-empty">Loading…</p>'));
  const shown = hidesAll ? [] : notes
    .filter(one => !hidesOthers || one.alliance_id === context.myAllianceId)
    .sort((left, right) => Number(left.opponent_state) - Number(right.opponent_state) ||
      String(left.opponent_tag).localeCompare(String(right.opponent_tag)) ||
      String(right.written_at ?? '').localeCompare(String(left.written_at ?? '')));
  const columns: Column[] = [
    { label: 'Opponent', cell: row => text(row.opponent_tag) + `<small>#${text(row.opponent_state)}</small>` },
    { label: 'Note', cell: row => text(row.note), isLong: true },
    { label: 'By', cell: row => text(row.alliance_id ? allianceTag(String(row.alliance_id)) : '') +
      `<small>${row.written_at ? escapeForPage(shortDayText(dayFromText(String(row.written_at).slice(0, 10)))) : ''}</small>` }
  ];
  const toggles = '<div class="work-choices">' +
    `<button type="button" class="work-choice${hidesOthers ? ' on' : ''}" data-opponent-toggle="others">Only ours</button>` +
    `<button type="button" class="work-choice${hidesAll ? ' on' : ''}" data-opponent-toggle="all">Hide all notes</button></div>`;
  return wrap(
    section('Opponents', dataTable(columns, shown, hidesAll ? 'Opponent notes are hidden.' : 'No note yet.'), toggles) +
    (context.myAllianceId && context.leads(context.myAllianceId) ? formSection({
      form: 'opponent-note', key: context.myAllianceId, title: 'New note', submitLabel: 'Add',
      fields: [
        { name: 'opponent_state', label: 'State', kind: 'number', isRequired: true },
        { name: 'opponent_tag', label: 'Alliance tag', kind: 'text', isRequired: true },
        { name: 'note', label: 'Note', kind: 'textarea', isRequired: true }
      ]
    }) : ''));
}

// ---------------------------------------------------------------------------
// Adding results: the Results button at the top of an event (Roxanne, 27 Nov).
// ---------------------------------------------------------------------------

function championshipEdit(runDate: string): string {
  return 'championship-result|' + runDate;
}

function championshipResults(options: ResultsOptions, allianceId: string, recorded: ResultView[]): string {
  const { context } = options;
  const existing = recorded.find(one => one.row.alliance_id === allianceId && one.row.event_date === options.runDate);
  const edit = championshipEdit(options.runDate);
  const mayAdd = mayRecord(options);
  const isEditing = Boolean(context.editing?.startsWith(edit)) && mayAdd;
  if (!existing && !isEditing) return '';
  const view = existing
    ? championshipViewOf(existing.details, existing.opponents.map(one => ({
        slot: Number(one.slot), state: one.opponent_state ? String(one.opponent_state) : '',
        alliance: one.opponent_alliance ? String(one.opponent_alliance) : '' })),
      existing.row.rank ? Number(existing.row.rank) : null)
    : { rounds: [], ranking: [], rank: null };
  const ours = context.alliances.find(one => one.id === allianceId);
  return championshipResult({
    view, ourState: options.stateNumber, ourAlliance: ours ? `[${ours.tag}]${ours.name}` : allianceTag(allianceId),
    roundsFought: options.roundsFought, isEditing,
    withRanking: isEditing && (context.editing === edit + '|ranking' || view.ranking.length > 0),
    formKey: formKey('alliance-championship', options.runDate, allianceId, existing),
    addRankingEdit: context.leads(allianceId) ? edit + '|ranking' : '', addIcon: ADD_ICON,
    contributors: existing ? (existing.details.get('submitted_by') || String(existing.row.updated_by ?? ''))
      .split(',').filter(Boolean).map(userId => personChip(options.playerOf(userId))) : []
  });
}

// At the right of the tabs' line on a Championship's Results: Cancel and Save while it is being added or changed.
// Edit is in the event's head, in Add results' place (her, 14 Dec 11:21).
function championshipTabActions(options: ResultsOptions): string {
  const { context } = options;
  const allianceId = context.myAllianceId;
  if (!allianceId || !context.userId) return '';
  const edit = championshipEdit(options.runDate);
  const submit = (word: string) => saveWord(word).replace('type="submit"', `type="submit" form="${CHAMPIONSHIP_EDIT_FORM_ID}"`);
  if (context.editing?.startsWith(edit)) {
    // An R4 saves; a member submits, and an R4 reviews it on Submissions.
    return cancelWord() + submit(context.leads(allianceId) ? 'Save' : 'Submit');
  }
  return '';
}

// ---------------------------------------------------------------------------
// Foundry: one result per legion, as the game's banner (foundry-result.ts).
// ---------------------------------------------------------------------------

// Our alliance's results of this run, by legion.
function legionRunResults(options: ResultsOptions): Map<string, ResultView> {
  const allianceId = options.context.myAllianceId;
  const recorded = resultsOf(options.context, options.eventTypeId) ?? [];
  return new Map(recorded.filter(one => one.row.alliance_id === allianceId && one.row.event_date === options.runDate)
    .map(one => [one.details.get('legion') || '1', one]));
}

// The legions played this run that have no result yet.
function foundryLegionsMissing(options: ResultsOptions): string[] {
  const results = legionRunResults(options);
  return (options.legionsPlayed ?? []).filter(legion => !results.has(legion));
}

// The legion being edited, if one is.
function foundryLegionEdited(options: ResultsOptions): string {
  const editing = options.context.editing ?? '';
  const key = resultsKey(options) + '|';
  return editing.startsWith(key) ? editing.slice(key.length) : '';
}

// The legion whose result is shown: the one picked on its tab, else the first with results.
function legionShown(options: ResultsOptions): string {
  const legions = Array.from(legionRunResults(options).keys()).sort();
  const picked = options.context.choiceOf(options.eventTypeId + '-legion');
  return legions.includes(picked) ? picked : legions[0] ?? '';
}

// A tab per legion with results, inside the Results tab: Foundry's and Canyon's.
function legionTabs(options: ResultsOptions, allianceId: string, legions: string[], shown: string): string {
  return `<div class="info-tabs rank-tabs sub-tabs legion-tabs" role="tablist">` + legions.map(legion =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${legion === shown}" data-work-choice="${options.eventTypeId}-legion|${escapeForPage(legion)}">` +
    `${escapeForPage(allianceTag(allianceId))} · Legion ${escapeForPage(legion)}</button>`).join('') + '</div>';
}

// Canyon: one result per legion, each its own card as on My alliance › Results, picked on the legions' tabs as Foundry's.
function canyonResults(options: ResultsOptions, allianceId: string): string {
  const results = legionRunResults(options);
  const shown = legionShown(options);
  const one = results.get(shown);
  return one ? `<div class="foundry-result"><div class="fb-tab-line">${legionTabs(options, allianceId, Array.from(results.keys()).sort(), shown)}</div></div>` +
    resultCard(options.context, options.stateNumber, allianceId, 'canyon', one) : '';
}

function foundryResults(options: ResultsOptions, allianceId: string, recorded: ResultView[]): string {
  const { context } = options;
  const results = legionRunResults(options);
  const beingEdited = isEditing(options) && mayRecord(options) ? foundryLegionEdited(options) : '';
  const edited = beingEdited && results.has(beingEdited) && !changesKept(options) ? '' : beingEdited;
  const shown = edited || legionShown(options);
  if (!shown) return '';
  const tag = allianceTag(allianceId);
  // A tab per legion with results (one Results tab, a tab per legion inside it); while one is
  // edited, only its own.
  const legions = edited ? [edited] : Array.from(results.keys()).sort();
  const tabs = legionTabs(options, allianceId, legions, shown);
  const existing = results.get(shown);
  const opponent = existing?.opponents.find(one => Number(one.slot) === 1);
  const alliance = context.alliances.find(one => one.id === allianceId);
  const members = (context.membersOf(allianceId) ?? []).map(entry => ({
    name: String(entry.member.nick_name ?? ''), avatar: entry.member.avatar_url ? String(entry.member.avatar_url) : null
  })).filter(one => one.name);
  void recorded;
  // Edit is in the head once every legion has results (addResultsHead); on this line only while a legion still has
  // none, and Cancel and Save while editing.
  const actions = !mayRecord(options) ? ''
    : edited ? cancelWord() + saveWord(changesKept(options) ? 'Save' : 'Submit').replace('type="submit"', `type="submit" form="${FOUNDRY_RESULT_FORM_ID}"`)
      : foundryLegionsMissing(options).length && changesKept(options) ? editButton(resultsKey(options) + '|' + shown) : '';
  return foundryResult({
    tabsHtml: tabs, actionsHtml: actions,
    legion: shown, ourState: options.stateNumber, ourTag: tag, ourName: alliance?.name ?? '',
    outcome: String(existing?.row.outcome ?? ''),
    opponentState: String(opponent?.opponent_state ?? ''), opponentTag: String(opponent?.opponent_alliance ?? ''),
    details: existing?.details ?? new Map(), members,
    editing: edited ? { formKey: formKey('foundry', options.runDate, allianceId, existing), note: String(existing?.row.note ?? '') } : null
  });
}

// The events with settings on My alliance › Results; an event's history shows the gear only when it has some.
export const EVENTS_WITH_RESULT_SETTINGS = ['showdown', 'alliance-championship', 'winter-siege'];

// My alliance · Results: Settings on the tabs' line, at the right where Edit sits, for whoever leads the alliance.
export function allianceResultsControls(canEdit: boolean, settingsOpen: boolean): string {
  return canEdit
    ? `<button type="button" class="quiet-button filters-button rs-gear${settingsOpen ? ' open' : ''}" data-filters-open` +
      ` aria-expanded="${settingsOpen}" aria-label="Settings">${GEAR}<span class="rs-gear-word">Settings</span></button>` : '';
}

