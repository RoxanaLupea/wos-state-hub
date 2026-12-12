// What the SvS Plan and Battle map pages share (Roxanne, 3 Dec): the drafts bar the battle
// roles work from, the small icons, and text where the planners bold what they want.
import './battle-common.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { eventTypeColor } from '../data/catalog.ts';
import { EDIT_ICON } from './edit-icon.ts';
import { lineIcon, TICK } from './invite-row.ts';
import { timeField } from './time-field.ts';
import type { BattleDraft, BattlePart, DraftContent, PublishedPart } from '../data/battle-drafts.ts';

// One part of a battle as a page shows it: what is published, the drafts the person sees,
// and which one is open (null: what is published).
export interface PartView {
  part: BattlePart;
  canEdit: boolean;
  drafts: BattleDraft[];
  published: PublishedPart | null;
  openDraftId: number | null;
  workStarted: boolean;
  userId: string;
  // Still being read from the database.
  loading: boolean;
  // Delete was tapped once on the open draft: the next tap deletes it.
  deleteAsked?: boolean;
  // The open draft is being edited in place (the site's Edit, then Save).
  editing: boolean;
  // The pop-up pick open on the page (the drafts' list is "drafts-<part>").
  openPick?: string | null;
}

export function openDraftOf(view: PartView): BattleDraft | null {
  return view.canEdit && view.openDraftId !== null ? view.drafts.find(one => one.id === view.openDraftId) ?? null : null;
}

// What the page draws: the open draft, or what is published.
export function contentOf(view: PartView): DraftContent | null {
  const draft = openDraftOf(view);
  return draft ? draft.content : view.published?.content ?? null;
}

// Text as the planners write it: one line per line, **words** in bold.
export function richText(text: string): string {
  return escapeForPage(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

// A minute of the day as 14:00.
export function clock(minuteOfDay: number): string {
  const minute = ((minuteOfDay % 1440) + 1440) % 1440;
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

// The castle's times in 15-minute steps, for the selects.
export function timeOptions(chosen: number, from: number, to: number): string {
  let options = '';
  for (let minute = from; minute <= to; minute += 15) {
    options += `<option value="${minute}"${minute === chosen ? ' selected' : ''}>${clock(minute)}</option>`;
  }
  return options;
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const icon = (path: string, extra = '') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"${extra}><path d="${path}" fill="none" stroke="currentColor" stroke-width="2"` +
  ' stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Icons drawn as the site's buttons are: one stroke from a colour into white (lineIcon). Each has its own
// gradient name, so each keeps its own colour.
function drawn(id: string, path: string, tint: string): string {
  return `<svg class="line-icon bt-drawn" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" style="stop-color: ${tint}"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
    `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
export const BATTLE_ICON = drawn('bt-battle-colour', 'M4 4l11 11M4 4h3.6M4 4v3.6M20 4L9 15M20 4h-3.6M20 4v3.6M6.5 16l3.5 3.5M17.5 16L14 19.5M4.5 19.5l2-2M19.5 19.5l-2-2', '#E07A7F');
export const PIN_DRAWN = drawn('bt-pin-colour', 'M12 21.3c-.6-.5-7-6.2-7-11.4a7 7 0 0 1 14 0c0 5.2-6.4 10.9-7 11.4zM12 7.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 0 0 0-5.2z', '#E07A7F');
export const GLOBE_DRAWN = drawn('bt-globe-colour', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3.4 9h17.2M3.4 15h17.2M12 3c2.6 2.6 3.4 5.6 3.4 9s-.8 6.4-3.4 9M12 3c-2.6 2.6-3.4 5.6-3.4 9s.8 6.4 3.4 9', '#8FB5F4');
// Her pictures for the rallies (4 Dec: "For defence rally, attack rally, and the bow for the handoff rally"): the
// sword for the attack rally (the Counter waves), the bow for the Handover; the shield waits for a defence rally. They
// take the drawn icons' sizes wherever those sat (bt-drawn) and the logo's fit (bt-logo).
function rallyPicture(file: string, name: string): string {
  return `<img class="bt-drawn bt-logo" src="${imageUrl('battle/' + file)}" alt="" title="${name}">`;
}
export const ATTACK_ICON = rallyPicture('attack-rally', 'Attack');
export const DEFENCE_ICON = rallyPicture('defence-rally', 'Defence');
export const HANDOVER_DRAWN = rallyPicture('handover-rally', 'Handover');
// The site's attack and defence (her, 4 Dec: "whenever we are gonna use these concepts, we are gonna use those two
// icons"): the crossed swords and the sun shield, on the Attack and Defence cards, the leads' attack and defence
// marks, and the Rules' icons.
export const ATTACK_PICTURE = rallyPicture('setup-attack', 'Attack');
export const DEFENCE_PICTURE = rallyPicture('setup-defence', 'Defence');
// The Sunfire Castle's logo, the event's own picture.
export function sunfireLogo(): string {
  return `<img class="bt-logo" src="${imageUrl('castle-battle')}" alt="">`;
}

export const PAW = '<svg class="bt-paw" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/>' +
  '<circle cx="5.6" cy="10.4" r="2.3"/><circle cx="9.6" cy="6.2" r="2.3"/><circle cx="14.4" cy="6.2" r="2.3"/><circle cx="18.4" cy="10.4" r="2.3"/></svg>';
export const MAIN_ICON = icon('M4.5 20V9.5h3v2.5h3V9.5h3v2.5h3V9.5h3V20zM10 20v-4.5h4V20');
export const COUNTER_ICON = icon('M5 4l15 15M19 4L4 19M4.5 15.5l4 4M19.5 15.5l-4 4');
export const HANDOVER_ICON = icon('M6 21V4M6 4.5h11l-2.5 4 2.5 4H6');
export const REMOVE_ICON = icon('M7 7l10 10M17 7L7 17');
export const UP_ICON = icon('M12 18V6M7 11l5-5 5 5');
export const DOWN_ICON = icon('M12 6v12M7 13l5 5 5-5');
export const LOCK_ICON = icon('M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z');

export function iconButton(action: string, svg: string, label: string): string {
  return `<button type="button" class="bt-icon-btn" data-bt="${escapeForPage(action)}" aria-label="${escapeForPage(label)}" title="${escapeForPage(label)}">${svg}</button>`;
}

export function addButton(action: string, label: string): string {
  return `<button type="button" class="bt-add" data-bt="${escapeForPage(action)}">+ ${escapeForPage(label)}</button>`;
}

// A text field saved when it is left; prop names the value in the entry ("swap", "ratio.0").
export function textField(part: BattlePart, key: string, prop: string, value: string, placeholder: string, className = ''): string {
  return `<input class="svs-field bt-field ${className}" data-bt-field="${escapeForPage(part + '|' + key + '|' + prop)}"` +
    ` value="${escapeForPage(value)}" placeholder="${escapeForPage(placeholder)}" autocomplete="off" spellcheck="false">`;
}

export function textArea(part: BattlePart, key: string, prop: string, value: string, placeholder: string, rows = 1): string {
  return `<textarea class="svs-field bt-field bt-area" rows="${rows}" data-bt-field="${escapeForPage(part + '|' + key + '|' + prop)}"` +
    ` placeholder="${escapeForPage(placeholder)}" spellcheck="false">${escapeForPage(value)}</textarea>`;
}

// A time of the castle, typed in place with the site's time box (digits only, colons kept).
export function timeBox(part: BattlePart, key: string, prop: string, minute: number, label: string): string {
  return timeField({ value: clock(minute), className: 'svs-field bt-time-box', label,
    extra: ` data-bt-field="${escapeForPage(part + '|' + key + '|' + prop)}"` });
}

// The site's pop-up pick (as the Invites status): what is picked has the tick; a choice can be
// drawn as a removal. Each choice carries data-bt="choose|part|pick|value".
// group: a small heading over the choices that start it (a hero generation).
export interface PickChoice { value: string; label: string; icon?: string; on?: boolean; remove?: boolean; group?: string }
export function pickChoices(part: BattlePart, pick: string, choices: PickChoice[]): string {
  let group = '';
  return choices.map(choice => {
    const heading = choice.group && choice.group !== group ? `<span class="bt-pick-group">${escapeForPage(choice.group)}</span>` : '';
    group = choice.group ?? group;
    return heading + `<button type="button" class="bt-opt${choice.on ? ' on' : ''}${choice.remove ? ' remove' : ''}" role="menuitem"` +
      ` data-bt="${escapeForPage(`choose|${part}|${pick}|${choice.value}`)}"><span class="bt-ow">${choice.icon ?? ''}` +
      `<span>${escapeForPage(choice.label)}</span></span>${choice.on ? TICK : ''}</button>`;
  }).join('');
}
export function pickMenu(part: BattlePart, pick: string, choices: PickChoice[], className = ''): string {
  return `<div class="bt-pick ${className}" role="menu">${pickChoices(part, pick, choices)}</div>`;
}

// A name typed, its matches in the pop-up under it (a joiner's hero, an area's alliance). The list
// is filled as it is typed (battle-planning.ts), so typing never redraws the page.
export function typedPick(search: string, value: string, placeholder: string, className = ''): string {
  return `<span class="bt-pick-at bt-typed ${className}"><input class="svs-field bt-typed-field" data-bt-search="${escapeForPage(search)}"` +
    ` value="${escapeForPage(value)}" placeholder="${escapeForPage(placeholder)}" autocomplete="off" spellcheck="false">` +
    '<div class="bt-pick" role="menu" hidden></div></span>';
}

export const SAVE_ICON = lineIcon('bt-save-colour', 'M4.5 12.5l5 5L19.5 6.5');
export const CANCEL_ICON = lineIcon('bt-cancel-colour', 'M6 6l12 12M18 6L6 18');

// The site's question before a delete (as main.ts removeAskMarkup): Cancel, or Delete.
export function askMarkup(question: string, yes: string): string {
  return `<div class="leave-prompt bt-ask" data-bt="askno|plan|"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">` +
    `<p class="leave-prompt-text">${escapeForPage(question)}</p>` +
    '<div class="leave-prompt-actions"><button type="button" class="ghost-button" data-bt="askno|plan|">Cancel</button>' +
    `<button type="button" class="danger-button" data-bt="askyes|plan|">${escapeForPage(yes)}</button></div></div></div>`;
}

// The drafts bar: for the battle roles, what is published and the drafts to pick from, a new
// draft, and on an open draft sharing (its maker only), publishing and deleting. For everyone
// else, nothing until something is published, then nothing at all: they only see the result.
// Whether a draft is private, as a choice that is on or off with the lock, on every drafts row (SvS parts and Fortress
// plans; Roxanne, 11 Dec: "find something else for make private"). attribute: what tapping it does.
export function privateChoice(isShared: boolean, attribute: string): string {
  return `<button type="button" class="work-choice bt-private${isShared ? '' : ' on'}" ${attribute} aria-pressed="${!isShared}">` +
    `<span>${LOCK_ICON}Private</span></button>`;
}

// A part's drafts row, as Fortress's (Roxanne, 9 and 11 Dec): the open draft's name in a pick whose list holds the
// published part, every draft and + New draft; while editing the name is typed in place ("I want to be able to name my
// drafts, and I mean all of them"); the open draft's actions at the row's end, where the site puts them ("if we edit
// or change something in one way throughout the site, then players know where to find it"). Private is a choice that
// is on or off, with the lock (her: "find something else for make private").
export function draftsBar(view: PartView, nothingWord: string): string {
  if (view.loading) return '<p class="work-empty">Loading…</p>';
  if (!view.canEdit) {
    if (view.published) return '';
    // A map says nothing above itself when nothing is drawn yet (her, 12 Dec: "remove that garbage that says no map yet").
    if (!view.workStarted && !nothingWord) return '';
    return `<p class="work-empty bt-wip">${view.workStarted ? 'Work in progress.' : escapeForPage(nothingWord)}</p>`;
  }
  const part = view.part;
  const drafts = view.drafts.filter(one => one.part === part);
  const open = openDraftOf(view);
  // No draft yet: Edit, which makes the first draft and opens it for editing (her, 12 Dec: "It should be an edit button,
  // and an edit button creates the first draft").
  const editNew = `<button type="button" class="edit-button" data-bt="new|${part}|">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`;
  if (!open && !view.published && drafts.length === 0) {
    return `<div class="bt-drafts"><div class="bt-draft-acts">${editNew}</div></div>`;
  }
  const listKey = 'drafts-' + part;
  const listOpen = view.openPick === listKey;
  const lock = (isShared: boolean) => isShared ? '' : `<i class="bt-lock" title="Private">${LOCK_ICON}</i>`;
  const name = open ? open.title || 'Draft' : 'Published';
  const pick = open && view.editing
    ? '<span class="text-input opens-list fp-draft-pick naming">' +
      `<input class="fp-draft-name" type="text" value="${escapeForPage(name)}" size="${Math.max(3, name.length)}" maxlength="40"` +
      ` data-bt-draft-name="${open.id}" autocomplete="off" spellcheck="false" aria-label="Draft name">` +
      `<button type="button" class="fp-draft-arrow" data-bt="pick|${part}|${listKey}" aria-haspopup="menu" aria-expanded="${listOpen}" aria-label="Drafts"></button></span>`
    : `<button type="button" class="text-input opens-list fp-draft-pick" data-bt="pick|${part}|${listKey}" aria-haspopup="menu"` +
      ` aria-expanded="${listOpen}" aria-label="Draft">${escapeForPage(name)}${open ? lock(open.isShared) : ''}</button>`;
  const choice = (action: string, words: string, picked: boolean, extra = '') =>
    `<button type="button" class="bt-opt${picked ? ' on' : ''}" role="menuitemradio" aria-checked="${picked}" data-bt="${action}">` +
    `<span class="bt-ow"><span>${escapeForPage(words)}</span>${extra}</span></button>`;
  const list = listOpen ? '<div class="bt-pick" role="menu">' +
    (view.published ? choice(`open|${part}|`, 'Published', view.openDraftId === null) : '') +
    drafts.map(draft => choice(`open|${part}|${draft.id}`, draft.title || 'Draft', view.openDraftId === draft.id, lock(draft.isShared))).join('') +
    choice(`new|${part}|`, '+ New draft', false) + '</div>' : '';
  const actions: string[] = [];
  if (open && view.editing) {
    // Cancel puts the draft back as it was when Edit was pressed (her, 3 Dec: "I should be able to cancel all my changes").
    actions.push(`<button type="button" class="quiet-word cancel" data-bt="cancel|${part}|">${CANCEL_ICON}<span class="words">Cancel</span></button>`);
    actions.push(`<button type="button" class="quiet-word confirm" data-bt="save|${part}|">${SAVE_ICON}<span class="words">Save</span></button>`);
  } else if (!open && drafts.length === 0) {
    // Only what is published: Edit makes the first draft from it.
    actions.push(editNew);
  } else if (open) {
    actions.push(`<button type="button" class="edit-button" data-bt="edit|${part}|">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`);
    if (open.createdBy === view.userId) {
      actions.push(privateChoice(open.isShared, `data-bt="share|${part}|${open.id}"`));
    }
    actions.push(`<button type="button" class="row-word" data-bt="publish|${part}|${open.id}">Publish</button>`);
    if (open.createdBy === view.userId) actions.push(`<button type="button" class="row-word" data-bt="delete|${part}|${open.id}">Delete</button>`);
  }
  // One draft and nothing published: no draft name shown (her, 12 Dec: "we don't display the draft unless we add it");
  // New draft beside the actions adds a second one, and from then on the drafts' pick shows.
  if (drafts.length === 1 && open && !view.published && !view.editing) {
    actions.unshift(`<button type="button" class="row-word" data-bt="new|${part}|">New draft</button>`);
    return `<div class="bt-drafts bt-one-draft"><div class="bt-draft-acts">${actions.join('')}</div></div>`;
  }
  return `<div class="bt-drafts"><span class="bt-pick-at fp-draft-pick-at">${pick}${list}</span>` +
    (actions.length ? `<div class="bt-draft-acts">${actions.join('')}</div>` : '') + '</div>';
}

// A page's own tabs (Plan / Ratio & joiners, Players / Areas), drawn as the event panels' tabs in SvS's colour so they
// read as tabs (her, 3 Dec: "those need to be more clear because they get lost"). The pick is kept as the site's
// choices are (data-work-choice, main.ts).
export function pageTabs(name: string, choices: [string, string][], chosen: string): string {
  return `<div class="info-tabs bt-page-tabs" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor('svs'))}">` +
    choices.map(([value, label]) => `<button type="button" class="info-tab" role="tab" aria-selected="${value === chosen}"` +
      ` data-work-choice="${escapeForPage(name + '|' + value)}">${escapeForPage(label)}</button>`).join('') + '</div>';
}
