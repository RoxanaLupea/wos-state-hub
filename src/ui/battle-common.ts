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
import { LOCK_ICON } from './lock-icon.ts';

// One part of a battle as a page shows it: what is published, and the version its editors work on (null: none started,
// or the person only looks).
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
  // The open draft is being edited in place (the site's Edit, then Save).
  editing: boolean;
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
export { LOCK_ICON };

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

// The site's question before something is done (as main.ts removeAskMarkup): Cancel, or the word for doing it.
export interface AskedQuestion {
  question: string; yes: string;
  // What will happen, under the question.
  more?: string;
  // Takes something away: the button is red.
  isDanger: boolean;
  // Publishing: whether the players are told in their inbox; undefined where there is nothing to tell.
  notify?: boolean;
}
export function askMarkup(asked: AskedQuestion): string {
  return `<div class="leave-prompt bt-ask" data-bt="askno|plan|"><div class="leave-prompt-box glass" role="dialog" aria-modal="true" data-bt="askstay|plan|">` +
    `<p class="leave-prompt-text">${escapeForPage(asked.question)}</p>${asked.more ? `<p class="bt-ask-more">${escapeForPage(asked.more)}</p>` : ''}` +
    (asked.notify === undefined ? '' : `<button type="button" class="bt-notify" role="checkbox" aria-checked="${asked.notify}" data-bt="asknotify|plan|">` +
      '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>Notify players</button>') +
    '<div class="leave-prompt-actions"><button type="button" class="ghost-button" data-bt="askno|plan|">Cancel</button>' +
    `<button type="button" class="${asked.isDanger ? 'danger-button' : 'primary-button'}" data-bt="askyes|plan|">${escapeForPage(asked.yes)}</button></div></div></div>`;
}

// Whether a draft is private, as a choice that is on or off with the lock, on every drafts row (SvS parts and Fortress
// plans; Roxanne, 11 Dec: "find something else for make private"). attribute: what tapping it does.
export function privateChoice(isShared: boolean, attribute: string): string {
  return `<button type="button" class="work-choice bt-private${isShared ? '' : ' on'}" ${attribute} aria-pressed="${!isShared}">` +
    `<span>${LOCK_ICON}Private</span></button>`;
}

// Drawn icons share their colours by name, and a colour inside something hidden paints nothing: each bar's icons carry
// names of their own, so a bar that is out of sight never empties another's icons (28 Dec).
export function ownColours(markup: string, place: string): string {
  return markup.replace(/( id="|url\(#)([\w-]+)/g, `$1$2-${place}`);
}

// The same values in both, whatever order their keys come in (the database keeps its own order).
function isSame(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  const one = left as Record<string, unknown>;
  const other = right as Record<string, unknown>;
  // A value left out and one written as undefined are the same: the database drops the second.
  const keys = Array.from(new Set([...Object.keys(one), ...Object.keys(other)]));
  return keys.every(key => isSame(one[key], other[key]));
}

// Where a part stands for the players: not published, published, or published with changes they do not see yet.
export function hasUnpublishedChanges(view: PartView): boolean {
  const draft = openDraftOf(view);
  return Boolean(draft && view.published && !isSame(draft.content, view.published.content));
}

export function publishButton(part: BattlePart): string {
  return `<button type="button" class="row-word edit-bar-publish" data-bt="publish|${part}|">Publish</button>`;
}

// Whether the players see it: a solid eye, struck through while they do not (the style of her picture, 29 Dec 02:21): the
// bar runs on the eye's one side and leaves a gap on the other.
const EYE_SHAPE = 'M.4 12C4 6.6 7.9 4 12 4s8 2.6 11.6 8C20 17.4 16.1 20 12 20S4 17.4.4 12zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 9.1a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8z';
const seenIcon = (isSeen: boolean) => isSeen
  ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${EYE_SHAPE}"/></svg>`
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><mask id="bt-eye-gap" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path fill="#fff" d="M0 0h24v24H0z"/>' +
    `<path fill="none" stroke="#000" stroke-width="4.2" d="M5.2 21.6L22 4.8"/></mask><path fill-rule="evenodd" mask="url(#bt-eye-gap)" d="${EYE_SHAPE}"/>` +
    '<path class="strike" d="M3.9 20.3L20.3 3.9"/></svg>';

// The one way every plan page is edited (her, 28 Dec: "It should be easy to figure out for any R4 without having to like
// guess what it is"): one line above the card or map, at its right end. Looking: where the part stands, then Edit.
// Pressed, where it stands asks to publish it, or to unpublish what is published as it is (her, 29 Dec 02:17: "Publishing
// shouldn't be hidden in edit, tapping on not published should give us the confirmation thing").
// Editing: Cancel, Save, Publish in the same place; what is published as it is shows Unpublish there instead. One
// version of each part, shared by everyone who may edit it. Players see only what is published.
export function editBar(view: PartView, nothingWord: string): string {
  if (view.loading) return '<p class="work-empty">Loading…</p>';
  if (!view.canEdit) {
    if (view.published) return '';
    // A map says nothing above itself when nothing is drawn yet (her, 12 Dec: "remove that garbage that says no map yet").
    if (!view.workStarted && !nothingWord) return '';
    return `<p class="work-empty bt-wip">${view.workStarted ? 'Work in progress.' : escapeForPage(nothingWord)}</p>`;
  }
  const { part, published } = view;
  const isChanged = hasUnpublishedChanges(view);
  let words: string;
  if (view.editing) {
    // Cancel puts everything back as it was when Edit was pressed (her, 3 Dec: "I should be able to cancel all my changes").
    words = `<button type="button" class="quiet-word cancel" data-bt="cancel|${part}|">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
      `<button type="button" class="quiet-word confirm" data-bt="save|${part}|">${SAVE_ICON}<span class="words">Save</span></button>` +
      (published && !isChanged ? `<button type="button" class="row-word edit-bar-publish" data-bt="unpublish|${part}|">Unpublish</button>` : publishButton(part));
  } else {
    const isStarted = Boolean(published || openDraftOf(view));
    const state = !published ? 'Not published' : isChanged ? 'Changes not published' : 'Published';
    const isSeen = Boolean(published && !isChanged);
    // Whoever made a version not published yet can keep it to themselves, and share it again (her, 29 Dec 10:15: "If I want
    // it I should be able to do it myself").
    const draft = openDraftOf(view);
    const isTheirs = Boolean(draft && !published && draft.createdBy === view.userId);
    words = (isTheirs ? privateChoice(draft!.isShared, `data-bt="private|${part}|"`) : '') +
      (isStarted ? `<button type="button" class="edit-bar-state${isSeen ? ' published' : published ? ' changed' : ''}" data-bt="${isSeen ? 'unpublish' : 'publish'}|${part}|">${seenIcon(isSeen)}${state}</button>` : '') +
      `<button type="button" class="edit-button" data-bt="edit|${part}|">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`;
  }
  return ownColours(`<div class="edit-bar">${words}</div>`, part);
}

// A page's own tabs (Plan / Ratio & joiners, Players / Areas), drawn as the event panels' tabs in SvS's colour so they
// read as tabs (her, 3 Dec: "those need to be more clear because they get lost"). The pick is kept as the site's
// choices are (data-work-choice, main.ts).
export function pageTabs(name: string, choices: [string, string][], chosen: string): string {
  return `<div class="info-tabs bt-page-tabs" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor('svs'))}">` +
    choices.map(([value, label]) => `<button type="button" class="info-tab" role="tab" aria-selected="${value === chosen}"` +
      ` data-work-choice="${escapeForPage(name + '|' + value)}">${escapeForPage(label)}</button>`).join('') + '</div>';
}
