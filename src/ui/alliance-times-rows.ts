// The alliances' own times under an event's row (Foundry's and Canyon's Battle): one feature for
// every event with set times, drawn once here (Roxanne, 28 Nov: "it's one feature for all of them").
// Mockup: tools/render/mockups/foundry-battle-legions.py.
//
// Every member sees the times they follow: their own alliance's, unless they took one out, and any
// other alliance's they added. "Follow another legion" lists every alliance's times in time order with
// an eye after each name; Done closes it. R4s and admins get Edit after the row's name: a saved time
// keeps its name and only its time changes, a bin after the name asks in the site's pop-up, "Add
// legion" adds a row where the alliance and the legion are picked apart, then Cancel and Save.

import { escapeForPage } from './escape.ts';
import { timeField } from './time-field.ts';

export interface AllianceTimeEntry {
  scheduleId: string;
  allianceId: string;
  tag: string;
  group: number;
  // "14:00", in the time the page shows.
  timeText: string;
  // The saved time in UTC, "14:00", what the edit box starts with.
  timeUtc: string;
  isOurs: boolean;
  isShown: boolean;
  // The day the time falls on (Crazy Joe's Tuesday and Thursday each have their own row).
  day?: number;
}

export interface AllianceTimesDraft {
  times: Map<string, string>;
  removed: Set<string>;
  // New times being added, until Save.
  adding: { allianceId: string; group: number; time: string }[];
  asking: string | null;
}

export interface AllianceTimesRowsOptions {
  groupWord: string;
  groupCount: number;
  // Every alliance's times on this row's day, in time order.
  entries: AllianceTimeEntry[];
  mode: 'view' | 'choose' | 'edit';
  mayEdit: boolean;
  // The alliances this person may add or change times for (an R4's own alliance and academies;
  // every alliance for admins), in their order.
  editableAlliances: { id: string; tag: string }[];
  draft: AllianceTimesDraft;
  // How a time is named: "trap" (DVL BT1), "alliance" (DVL); the legions' "DVL · Legion 1" otherwise.
  nameStyle?: 'legion' | 'trap' | 'alliance';
  // The words for each group when adding (BT1 and BT2; Crazy Joe's two days), in place of "Legion 1".
  groupLabels?: string[];
}

const EYE = 'M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z';
const EYE_OFF = EYE + 'M4 4l16 16';
export const CROSS = 'M6 6l12 12M18 6L6 18';
export const BIN = 'M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 11v5M13.8 11v5';
export const TICK = 'M4.5 12.5l5 5L19.5 6.5';

let iconCount = 0;
export function lineIcon(path: string, width = 2.4): string {
  const id = 'times-icon-' + (iconCount++);
  return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" style="stop-color: var(--word-tint)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
    `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// The eye, drawn as the site's line icons: something to look at without changing it.
export function eyeIcon(): string {
  return lineIcon(EYE, 2);
}

// The clock with a plus: adding a time (Roxanne, 28 Nov: "Put the time thing").
const CLOCK_ADD = '<svg class="edit-icon" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="times-add-colour" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" style="stop-color: var(--event-color)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>' +
  '<g fill="none" stroke="url(#times-add-colour)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="9.5"/>' +
  '<path d="M14 8.5V14l3.5 2.5"/></g><circle cx="24.5" cy="23.5" r="6" fill="var(--event-color)"/>' +
  '<path d="M24.5 20.5v6M21.5 23.5h6" stroke="#0B1222" stroke-width="2" stroke-linecap="round"/></svg>';

// Every alliance's times it may still add: each alliance has as many as the event allows
// (2 legions, 2 Bear traps; 1 for the Mercenaries), less those set.
export function freeSlots(options: AllianceTimesRowsOptions): { allianceId: string; group: number }[] {
  const taken = new Set(options.entries.filter(entry => !options.draft.removed.has(entry.scheduleId))
    .map(entry => entry.allianceId + '|' + entry.group)
    .concat(options.draft.adding.map(one => one.allianceId + '|' + one.group)));
  const free: { allianceId: string; group: number }[] = [];
  for (const alliance of options.editableAlliances) {
    for (let group = 1; group <= options.groupCount; group++) {
      if (!taken.has(alliance.id + '|' + group)) free.push({ allianceId: alliance.id, group });
    }
  }
  return free;
}

function groupText(options: AllianceTimesRowsOptions, group: number): string {
  return options.groupLabels?.[group - 1] ?? `${options.groupWord} ${group}`;
}

function nameOf(entry: { tag: string; group: number }, options: AllianceTimesRowsOptions, faint = false): string {
  const style = options.nameStyle ?? 'legion';
  const after = style === 'trap' ? ' ' + escapeForPage(groupText(options, entry.group))
    : style === 'alliance' ? '' : ` · ${escapeForPage(options.groupWord)} ${entry.group}`;
  return `<span class="times-name${faint ? ' faint' : ''}"><b>${escapeForPage(entry.tag)}</b>${after}</span>`;
}

// The name in words, for the pop-up and the bin's label: "DVL · Legion 1", "DVL BT1", "DVL · Thu 26 Nov".
function plainName(entry: { tag: string; group: number }, options: AllianceTimesRowsOptions): string {
  const style = options.nameStyle ?? 'legion';
  if (style === 'trap') return entry.tag + ' ' + groupText(options, entry.group);
  if (style === 'alliance') return options.groupCount > 1 ? entry.tag + ' · ' + groupText(options, entry.group) : entry.tag;
  return `${entry.tag} · ${options.groupWord} ${entry.group}`;
}

// A shown time. No UTC after the times on a timeline (Roxanne, 28 Nov: "do not add utc in the timeline").
function timeShown(text: string, _options: AllianceTimesRowsOptions): string {
  return `<span>${escapeForPage(text)}</span>`;
}

// The Edit button that goes after the row's name, for those who may edit (not while editing).
export function allianceTimesHead(options: AllianceTimesRowsOptions, editIcon: string): string {
  if (!options.mayEdit || options.mode === 'edit') return '';
  return `<button type="button" class="edit-button times-edit" data-times="edit">${editIcon}<span><span class="words">Edit</span></span></button>`;
}

// Whether there is anything to draw under the row.
export function hasAllianceTimesRows(options: AllianceTimesRowsOptions): boolean {
  return options.entries.length > 0 || options.mode === 'edit';
}

type RowMaker = (when: string, dotStyle: string | null, inner: string, lineless?: boolean) => string;

function rowMaker(line: string, dot: string): { row: RowMaker; solid: string; hollow: string } {
  const lineStyle = `--line-above:${line};--line-below:${line}`;
  const solid = `background:${dot}`;
  const hollow = `background:transparent;box-shadow:inset 0 0 0 0.09375rem ${dot}`;
  const row: RowMaker = (when, dotStyle, inner, lineless = false) =>
    `<div class="tree-row nested times-row"><span class="tree-when">${when}</span>` +
    (lineless ? '<span class="tree-line first last"></span>'
      : `<span class="tree-line${dotStyle === hollow ? ' hollow' : ''}" style="${lineStyle}">${dotStyle === null ? '' : `<span class="tree-step-dot" style="${dotStyle}"></span>`}</span>`) +
    `<span class="tree-label">${inner}</span><span></span></div>`;
  return { row, solid, hollow };
}

export function wordButton(cls: string, tint: string, path: string, words: string, data: string, disabled = false,
  attribute = 'data-times'): string {
  return `<button type="button" class="quiet-word ${cls}" style="--word-tint: ${tint}" ${attribute}="${data}"${disabled ? ' disabled' : ''}>` +
    `${lineIcon(path)}<span class="words">${escapeForPage(words)}</span></button>`;
}

// The times themselves, as the mode shows them: while editing, those this person may change, each
// with its box and bin; while choosing, every time with its eye; otherwise the times followed.
function entryRows(options: AllianceTimesRowsOptions, entries: AllianceTimeEntry[], maker: ReturnType<typeof rowMaker>): string {
  const { row, solid, hollow } = maker;
  const { draft } = options;
  let html = '';
  if (options.mode === 'edit') {
    const editable = new Set(options.editableAlliances.map(one => one.id));
    for (const entry of entries) {
      if (!editable.has(entry.allianceId) || draft.removed.has(entry.scheduleId)) continue;
      const time = draft.times.get(entry.scheduleId) ?? entry.timeUtc;
      const bin = `<button type="button" class="quiet-word remove times-remove" style="--word-tint: var(--notice-red)"` +
        ` data-times="remove|${escapeForPage(entry.scheduleId)}" aria-label="Remove ${escapeForPage(plainName(entry, options))}">` +
        `${lineIcon(BIN)}</button>`;
      html += row(timeField({ value: time, className: 'svs-field times-box', extra: ` data-times-box="${escapeForPage(entry.scheduleId)}"`,
        label: `${plainName(entry, options)}, time in UTC` }),
        solid, `<span class="times-line">${nameOf(entry, options)}${bin}</span>`);
    }
    return html;
  }
  const eye = (entry: AllianceTimeEntry) =>
    `<button type="button" class="times-eye${entry.isShown ? ' on' : ''}" data-times="eye|${escapeForPage(entry.scheduleId)}"` +
    ` aria-label="${entry.isShown ? 'Take out of my timeline' : 'Add to my timeline'}" aria-pressed="${entry.isShown}">` +
    `${lineIcon(entry.isShown ? EYE : EYE_OFF, 2)}</button>`;
  if (options.mode === 'choose') {
    for (const entry of entries) {
      html += row(timeShown(entry.timeText, options), entry.isShown ? solid : hollow,
        `<span class="times-line">${nameOf(entry, options, !entry.isShown)}${eye(entry)}</span>`);
    }
    return html;
  }
  for (const entry of entries.filter(one => one.isShown)) {
    html += row(timeShown(entry.timeText, options), solid, nameOf(entry, options));
  }
  return html;
}

// The new times being added, each with its box and the alliance and group to pick.
function addingRows(options: AllianceTimesRowsOptions, maker: ReturnType<typeof rowMaker>): string {
  if (options.mode !== 'edit') return '';
  const { row, hollow } = maker;
  const { draft } = options;
  let html = '';
  draft.adding.forEach((adding, index) => {
    // Only what can be saved (Roxanne, 28 Nov: "let's not offer options we cannot save"): an
    // alliance with all its times set is not offered, and of the picked one only its free times.
    // This row's own pick counts as free for it.
    const others = { ...options, draft: { ...draft, adding: draft.adding.filter((_, at) => at !== index) } };
    const free = freeSlots(others);
    const freeAlliances = options.editableAlliances.filter(one => free.some(slot => slot.allianceId === one.id));
    const groups: [string, string][] = free.filter(slot => slot.allianceId === adding.allianceId)
      .map(slot => [String(slot.group), groupText(options, slot.group)]);
    const picks = (choices: [string, string][], chosen: string, data: string) =>
      `<span class="pick-words">${choices.map(([value, text]) =>
        `<button type="button" class="pick-word${value === chosen ? ' on' : ''}" data-times="${data}|${index}|${escapeForPage(value)}">${escapeForPage(text)}</button>`).join('')}</span>`;
    html += row(timeField({ value: adding.time, className: 'svs-field times-box', extra: ` data-times-box="new|${index}"`,
      label: 'New time in UTC' }), hollow,
      `<span class="times-picks">${picks(freeAlliances.map(one => [one.id, one.tag]), adding.allianceId, 'pick-alliance')}` +
      `${options.groupCount > 1 ? picks(groups, String(adding.group), 'pick-group') : ''}</span>`);
  });
  return html;
}

// The clock-and-plus button that adds a time ("Add legion", "Add trap").
function addButton(options: AllianceTimesRowsOptions, data: string): string {
  return `<button type="button" class="edit-button times-add" data-times="${data}" style="--edit-colour: var(--event-color)">${CLOCK_ADD}` +
    `<span><span class="words">Add ${escapeForPage(options.groupWord.toLowerCase())}</span></span></button>`;
}

// What comes under the times: while editing, Add and then Cancel and Save; while choosing, Done;
// otherwise "Follow another ...", and with addInView (the short timelines) Add beside it for those
// who may edit (Roxanne, 28 Nov: "2 options for our R4s. For the rest of them, it will just be
// follow another trap").
function actionRows(options: AllianceTimesRowsOptions, maker: ReturnType<typeof rowMaker>, lineless: boolean, addInView: boolean): string {
  const { row } = maker;
  const { draft } = options;
  if (options.mode === 'edit') {
    let html = '';
    // Add only while some alliance this person may edit still has a free time.
    if (freeSlots(options).length) html += row('', null, addButton(options, 'add'), lineless);
    const changed = draft.times.size > 0 || draft.removed.size > 0 || draft.adding.length > 0;
    return html + row('', null, `<span class="times-actions">${wordButton('cancel', 'var(--notice-red)', CROSS, 'Cancel', 'cancel')}` +
      `${wordButton('confirm', 'var(--save-green)', TICK, 'Save', 'save', !changed)}</span>`, lineless);
  }
  if (options.mode === 'choose') return row('', null, wordButton('times-done', 'var(--save-green)', TICK, 'Done', 'done'), lineless);
  const add = addInView && options.mayEdit && freeSlots(options).length ? addButton(options, 'add-new') : '';
  const follow = options.entries.length ? `<button type="button" class="quiet-word times-follow" data-times="choose">` +
    `${lineIcon(EYE, 2)}<span class="words">Follow another ${escapeForPage(options.groupWord.toLowerCase())}</span></button>` : '';
  if (!add && !follow) return '';
  return row('', null, add ? `<span class="times-actions">${add}${follow}</span>` : follow, lineless);
}

// The rows under the event's row (Foundry's and Canyon's Battle). line and dot are the timeline's
// own colours at that row.
export function allianceTimesRows(options: AllianceTimesRowsOptions, line: string, dot: string): string {
  const maker = rowMaker(line, dot);
  return entryRows(options, options.entries, maker) + addingRows(options, maker) + actionRows(options, maker, false, false);
}

// Bear Hunt, Crazy Joe and Mercenaries: the times on a short timeline of their own (Roxanne, 28 Nov,
// mockup tools/render/mockups/alliance-times-timeline.py). Each day's row (BEAR HUNT; CRAZY JOE ATTACK on
// Tuesday and Thursday; SUMMON CAPTAINS) with its times under it; a row may carry its own time (the
// Mercenaries' start). With no end the line stops at the last time and Add and Follow sit under it
// (Roxanne: "there's no end point"); an event that runs for days keeps its end.
export interface TimesTimelineRow {
  dayText: string;
  timeText?: string;
  label: string;
  // The day whose times go under this row; none for a row without times.
  day?: number;
}

export function allianceTimesTimeline(options: AllianceTimesRowsOptions, rows: TimesTimelineRow[],
  end: { dayText: string; timeText: string } | null, color: string): string {
  const maker = rowMaker(color, color);
  const line = (extra: string, inner: string) =>
    `<span class="tree-line${extra}" style="--line-above:${color};--line-below:${color}">${inner}</span>`;
  let body = '';
  rows.forEach((one, index) => {
    body += `<div class="tree-row main"><span class="tree-when"><b>${escapeForPage(one.dayText)}</b>` +
      `${one.timeText ? timeShown(one.timeText, options) : ''}</span>` +
      line(index === 0 ? ' first' : '', `<span class="tree-dot" style="background:${color}"></span>`) +
      `<span class="tree-label main stage">${escapeForPage(one.label)}</span><span></span></div>`;
    if (one.day !== undefined) body += entryRows(options, options.entries.filter(entry => entry.day === one.day), maker);
  });
  body += addingRows(options, maker);
  if (!end) {
    // The line stops with the last row drawn.
    const at = body.lastIndexOf('class="tree-line');
    if (at >= 0) body = body.slice(0, at) + 'class="tree-line last' + body.slice(at + 'class="tree-line'.length);
  }
  body += actionRows(options, maker, !end, true);
  if (end) {
    body += `<div class="tree-row main"><span class="tree-when"><b>${escapeForPage(end.dayText)}</b>${timeShown(end.timeText, options)}</span>` +
      line(' last', `<span class="tree-cap" style="background:${color}"></span>`) + '<span class="tree-label side-row"></span><span></span></div>';
  }
  return `<div class="event-tree times-tree">${body}</div>`;
}

// Removing asks first, in the site's pop-up (Roxanne, 28 Nov: "I need the pop-up that confirms the
// deletion. That's how we did it everywhere").
export function allianceTimesAsk(options: AllianceTimesRowsOptions): string {
  const asking = options.entries.find(entry => entry.scheduleId === options.draft.asking);
  return asking ? removeTimeAsk(plainName(asking, options), asking.scheduleId) : '';
}

// The pop-up itself, for the alliance page's card too; attribute: what its buttons are read by.
export function removeTimeAsk(name: string, scheduleId: string, attribute = 'data-times'): string {
  return `<div class="leave-prompt" ${attribute}="ask-cancel"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">` +
    `<p class="leave-prompt-text">Are you sure you want to remove <span class="times-nowrap">${escapeForPage(name)}</span>?</p>` +
    `<div class="leave-prompt-actions"><button type="button" class="ghost-button" ${attribute}="ask-cancel">Cancel</button>` +
    `<button type="button" class="danger-button" ${attribute}="ask-remove|${escapeForPage(scheduleId)}">Remove</button></div></div></div>`;
}
