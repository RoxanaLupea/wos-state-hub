// The SvS availability question (Roxanne, 3 Dec): a pop-up over any page from the first day
// of preparation until the fight, asking each account when it arrives at the castle and when
// it leaves. One slider over the castle's 5 hours in 15-minute steps, an Arrive and a Leave
// handle starting at the two ends; each time in UTC and in the player's own time. Arrive reads
// "there by", Leave "still there until". The handles never cross (Leave at least 15 minutes
// after Arrive); a tap on the track moves the nearest handle. Then Can't attend, Later, Save.
// A player with alts answers per account: the accounts sit at the top, one picked.
import './availability-ask.css';
import { escapeForPage } from './escape.ts';
import { pictureOf } from './player-profile.ts';
import { playerSearchField } from './player-search.ts';
import { CASTLE_STEP_MINUTES, castleClock, type BattleAnswer, type BattleWindowLook } from '../data/battle-availability.ts';

export interface AskAccount { playerId: string; name: string; avatar: string | null; kindWord: string; answer: BattleAnswer | null }

export interface AskState {
  // The event asked about: its window and its words (SvS's castle, Frostdragon Tyrant's battlefield).
  look: BattleWindowLook;
  battleDate: string;
  // The castle's day as the page writes it: "Saturday, 5 Dec".
  dayText: string;
  accounts: AskAccount[];
  index: number;
  arrive: number;
  leave: number;
  // The player's own time: minutes east of UTC, and its name ("your time").
  offset: number;
  // A leader answering for a player who answered in the game (her, 15 Dec): the player is shown, and Cancel in place of Later.
  forPlayer?: boolean;
  // Answering for a player (her, 16 Dec: "opening the pop-up directly and let me type where the name is"): the player is
  // found in a box in the pop-up's account place; what went wrong with the one picked is written under it.
  searchKey?: string;
  note?: string;
}

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor"' +
  ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The times an account starts from: its answer, or the whole battle.
export function startTimes(account: AskAccount | undefined, length: number): { arrive: number; leave: number } {
  const answer = account?.answer;
  return answer && !answer.cannotAttend && answer.arrive !== null && answer.leave !== null
    ? { arrive: answer.arrive, leave: answer.leave } : { arrive: 0, leave: length };
}

function timeBlock(which: 'arrive' | 'leave', minute: number, offset: number, startUtc: number): string {
  return `<div class="av-time ${which}"><span class="av-word">${which === 'arrive' ? 'Arrive' : 'Leave'}</span>` +
    `<span class="av-sub">${which === 'arrive' ? 'there by' : 'still there until'}</span>` +
    `<b class="av-utc" data-av-utc="${which}">${castleClock(minute, 0, startUtc)} UTC</b>` +
    `<span class="av-local" data-av-local="${which}">${castleClock(minute, offset, startUtc)} your time</span></div>`;
}

export function availabilityAsk(state: AskState): string {
  const percent = (minute: number) => (minute / state.look.length) * 100;
  const picked = state.accounts[state.index];
  const finder = state.forPlayer && state.searchKey ? '<div class="av-find">' +
    playerSearchField({ key: state.searchKey, shown: picked ? { id: picked.playerId, name: picked.name, avatar: picked.avatar, alliance: null } : null,
      placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (state.note ? `<p class="add-note">${escapeForPage(state.note)}</p>` : '') + '</div>' : '';
  const accounts = finder ? finder : state.accounts.length > 1 || state.forPlayer ? '<div class="av-accounts">' + state.accounts.map((account, index) =>
    `<button type="button" class="av-account${index === state.index ? ' picked' : ''}" data-av-account="${index}" aria-pressed="${index === state.index}">` +
    `<span class="av-pic">${pictureOf(account.avatar, account.name)}${account.answer ? `<i class="av-done">${TICK}</i>` : ''}</span>` +
    `<span class="av-kind">${escapeForPage(account.kindWord)}</span><span class="av-name">${escapeForPage(account.name)}</span></button>`).join('') + '</div>' : '';
  const hours = Array.from({ length: state.look.length / 60 + 1 }, (_, hour) =>
    `<span class="av-hour" style="left: ${percent(hour * 60)}%">${castleClock(hour * 60, 0, state.look.startUtc)}</span>`).join('');
  const handle = (which: 'arrive' | 'leave', minute: number) =>
    `<span class="av-handle ${which}" role="slider" tabindex="0" data-av-handle="${which}" style="left: ${percent(minute)}%"` +
    ` aria-label="${which === 'arrive' ? 'Arrive' : 'Leave'}" aria-valuemin="0" aria-valuemax="${state.look.length}"` +
    ` aria-valuenow="${minute}" aria-valuetext="${castleClock(minute, 0, state.look.startUtc)} UTC"></span>`;
  return `<div class="leave-prompt av-ask" data-av="later"><div class="leave-prompt-box glass av-box" role="dialog" aria-modal="true" data-event="${escapeForPage(state.look.eventTypeId)}">` +
    `<p class="leave-prompt-text">${escapeForPage(state.look.question)}</p><p class="av-day">${escapeForPage(state.look.eventWord)}, ${escapeForPage(state.dayText)}</p>` +
    accounts +
    `<div class="av-times">${timeBlock('arrive', state.arrive, state.offset, state.look.startUtc)}${timeBlock('leave', state.leave, state.offset, state.look.startUtc)}</div>` +
    '<div class="av-slider"><div class="av-track" data-av-track>' +
    `<span class="av-fill" style="left: ${percent(state.arrive)}%; width: ${percent(state.leave - state.arrive)}%"></span>` +
    handle('arrive', state.arrive) + handle('leave', state.leave) + `</div><div class="av-hours">${hours}</div></div>` +
    `<div class="leave-prompt-actions av-actions"><button type="button" class="ghost-button danger" data-av="cant"${picked ? '' : ' disabled'}>Can't attend</button>` +
    `<button type="button" class="ghost-button" data-av="later">${state.forPlayer ? 'Cancel' : 'Later'}</button>` +
    `<button type="button" class="primary-button" data-av="save"${picked ? '' : ' disabled'}>Save</button></div></div></div>`;
}

// The handles' moves: drawn at once, with the times under them.
function placeHandles(root: HTMLElement, state: AskState): void {
  const percent = (minute: number) => (minute / state.look.length) * 100;
  for (const which of ['arrive', 'leave'] as const) {
    const minute = state[which];
    const handle = root.querySelector<HTMLElement>(`[data-av-handle="${which}"]`);
    if (handle) {
      handle.style.left = percent(minute) + '%';
      handle.setAttribute('aria-valuenow', String(minute));
      handle.setAttribute('aria-valuetext', castleClock(minute, 0, state.look.startUtc) + ' UTC');
    }
    const utc = root.querySelector(`[data-av-utc="${which}"]`);
    if (utc) utc.textContent = castleClock(minute, 0, state.look.startUtc) + ' UTC';
    const local = root.querySelector(`[data-av-local="${which}"]`);
    if (local) local.textContent = castleClock(minute, state.offset, state.look.startUtc) + ' your time';
  }
  const fill = root.querySelector<HTMLElement>('.av-fill');
  if (fill) { fill.style.left = percent(state.arrive) + '%'; fill.style.width = percent(state.leave - state.arrive) + '%'; }
}

// A handle goes to a minute, in steps of 15, never past the other handle.
function moveHandle(state: AskState, which: 'arrive' | 'leave', minute: number): void {
  const step = Math.round(minute / CASTLE_STEP_MINUTES) * CASTLE_STEP_MINUTES;
  if (which === 'arrive') state.arrive = Math.max(0, Math.min(step, state.leave - CASTLE_STEP_MINUTES));
  else state.leave = Math.min(state.look.length, Math.max(step, state.arrive + CASTLE_STEP_MINUTES));
}

// The slider follows a finger or the mouse; arrow keys move a handle by 15 minutes.
export function watchAvailabilitySlider(root: HTMLElement, state: AskState): void {
  const track = root.querySelector<HTMLElement>('[data-av-track]');
  if (!track) return;
  const minuteAt = (x: number) => {
    const box = track.getBoundingClientRect();
    return Math.max(0, Math.min(1, (x - box.left) / box.width)) * state.look.length;
  };
  let dragging: 'arrive' | 'leave' | null = null;
  track.addEventListener('pointerdown', event => {
    const minute = minuteAt(event.clientX);
    const onHandle = (event.target as HTMLElement).closest<HTMLElement>('[data-av-handle]')?.dataset.avHandle as 'arrive' | 'leave' | undefined;
    // A tap on the track moves the nearest handle; when both sit together, the side tapped decides.
    dragging = onHandle ?? (Math.abs(minute - state.arrive) < Math.abs(minute - state.leave) ? 'arrive'
      : Math.abs(minute - state.arrive) > Math.abs(minute - state.leave) ? 'leave' : minute < state.arrive ? 'arrive' : 'leave');
    track.setPointerCapture(event.pointerId);
    moveHandle(state, dragging, minute);
    placeHandles(root, state);
    event.preventDefault();
  });
  track.addEventListener('pointermove', event => {
    if (!dragging) return;
    moveHandle(state, dragging, minuteAt(event.clientX));
    placeHandles(root, state);
  });
  const stop = () => { dragging = null; };
  track.addEventListener('pointerup', stop);
  track.addEventListener('pointercancel', stop);
  for (const handle of Array.from(root.querySelectorAll<HTMLElement>('[data-av-handle]'))) {
    handle.addEventListener('keydown', event => {
      const which = handle.dataset.avHandle as 'arrive' | 'leave';
      const change = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -CASTLE_STEP_MINUTES
        : event.key === 'ArrowRight' || event.key === 'ArrowUp' ? CASTLE_STEP_MINUTES : 0;
      if (!change) return;
      moveHandle(state, which, state[which] + change);
      placeHandles(root, state);
      event.preventDefault();
    });
  }
}
