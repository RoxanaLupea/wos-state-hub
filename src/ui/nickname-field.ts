// A player's nickname where it can be set: on their profile under the ID, and on the castle map next to the player on
// the spot picked (Roxanne, 11 Dec: "I should be able to add one on the map ... selecting Mr. Bombastic, I could just
// add the nickname as Boom, and then that gets saved"). One element used in both places: the nickname with its edit
// icon, or "Add nickname"; editing in place, a small box, then Cancel and Save as icons; an empty box clears it.
// Battle planners set nicknames (supabase/player-nicknames.sql).
import { nicknameOf, saveNickname } from '../data/nicknames.ts';
import { escapeForPage } from './escape.ts';
import { CANCEL_ICON, SAVE_ICON } from './battle-common.ts';
import { EDIT_ICON } from './edit-icon.ts';

// The nickname being edited: whose, and what is typed.
let editing: { playerId: string; typed: string } | null = null;
let redraw: () => void = () => undefined;

export function setNicknameRedraw(draw: () => void): void {
  redraw = draw;
}

// The nickname line for a player. label: whether "Nickname" is written before it (the profile writes it as the ID).
export function nicknameMarkup(playerId: string, canEdit: boolean, className: string, label: boolean): string {
  if (!playerId) return '';
  const value = nicknameOf(playerId) ?? '';
  const id = escapeForPage(playerId);
  const word = label ? '<span class="k">Nickname</span>' : '';
  if (canEdit && editing?.playerId === playerId) {
    const changed = editing.typed.trim() !== value;
    const tag = label ? 'div' : 'span';
    return `<${tag} class="${className} nickname editing">${word}<input class="svs-field nickname-field" data-nickname-field` +
      ` maxlength="24" autocomplete="off" aria-label="Nickname" placeholder="Nickname" value="${escapeForPage(editing.typed)}">` +
      `<button type="button" class="quiet cancel" data-nickname-cancel aria-label="Cancel">${CANCEL_ICON}</button>` +
      `<button type="button" class="quiet confirm" data-nickname-save aria-label="Save"${changed ? '' : ' disabled'}>${SAVE_ICON}</button></${tag}>`;
  }
  // On the map the nickname's button is written as the spot's other buttons are (Lead, Empty).
  if (!label) {
    if (!canEdit) return value ? `<span class="${className} nickname"><span class="nick">${escapeForPage(value)}</span></span>` : '';
    return `<span class="${className} nickname">${value ? `<span class="nick">${escapeForPage(value)}</span>` : ''}` +
      `<button type="button" class="row-word" data-nickname-edit="${id}">${value ? 'Change nickname' : 'Add nickname'}</button></span>`;
  }
  if (!value) {
    return canEdit ? `<div class="${className} nickname"><button type="button" class="remind" data-nickname-edit="${id}">` +
      `${EDIT_ICON}<span><span class="words">Add nickname</span></span></button></div>` : '';
  }
  const edit = canEdit ? `<button type="button" class="remind icon-only" data-nickname-edit="${id}" aria-label="Change nickname">${EDIT_ICON}<span></span></button>` : '';
  return `<div class="${className} nickname">${word}${label ? ' ' : ''}<span class="nick">${escapeForPage(value)}</span>${edit}</div>`;
}

// Taps on a nickname: Add or the edit icon opens the box, Cancel closes it, Save sets it.
export function nicknameClick(target: HTMLElement): boolean {
  const playerId = target.closest<HTMLElement>('[data-nickname-edit]')?.dataset.nicknameEdit ?? '';
  if (playerId) {
    editing = { playerId, typed: nicknameOf(playerId) ?? '' };
    redraw();
    document.querySelector<HTMLInputElement>('[data-nickname-field]')?.focus();
    return true;
  }
  if (target.closest('[data-nickname-cancel]')) { editing = null; redraw(); return true; }
  const save = target.closest<HTMLButtonElement>('[data-nickname-save]');
  if (save && editing) {
    const saving = editing;
    save.disabled = true;
    void saveNickname(saving.playerId, saving.typed).then(() => { editing = null; redraw(); })
      .catch(() => { save.disabled = false; });
    return true;
  }
  return false;
}

// Typing a nickname keeps what is typed and lights Save, without drawing the box again.
export function nicknameTyping(target: EventTarget | null): void {
  if (!(target instanceof HTMLInputElement) || !target.matches('[data-nickname-field]') || !editing) return;
  editing.typed = target.value;
  const save = target.parentElement?.querySelector<HTMLButtonElement>('[data-nickname-save]');
  if (save) save.disabled = target.value.trim() === (nicknameOf(editing.playerId) ?? '');
}

// Enter saves, Escape cancels.
export function nicknameKey(event: KeyboardEvent): void {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.matches('[data-nickname-field]')) return;
  if (event.key === 'Enter') target.parentElement?.querySelector<HTMLButtonElement>('[data-nickname-save]:not(:disabled)')?.click();
  if (event.key === 'Escape') target.parentElement?.querySelector<HTMLButtonElement>('[data-nickname-cancel]')?.click();
}
