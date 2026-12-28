// The person's inbox (her mockups, 28 Dec 19:30-19:48): the notices of their own game accounts, newest first, opened from
// the menu under their name. A page of its own on a phone, a small window on a computer, the same cards in both: what the
// notice is about and when it came, a title with its state coloured, one line, and who did it with their picture. A blue
// edge marks the new ones; opening the inbox marks them read.
import './inbox.css';
import { escapeForPage } from './escape.ts';
import { eventBadge, imageUrl } from './event-icon.ts';
import { eventTypeName } from '../data/catalog.ts';
import { dayFromText } from '../calendar/days.ts';
import { longDayText, shortDayText } from './day-names.ts';
import { pictureOf } from './player-profile.ts';
import { helpNotice } from './login-help.ts';
import { ITEM, TITLE_NAME, TITLE_PICTURE, spotText } from './svs-prep.ts';
import { markNoticesRead, type NoticeRow } from '../data/svs-prep.ts';

export interface InboxContext {
  rows: NoticeRow[];
  // The in-game name of one of the person's own accounts.
  nameOf: (playerId: string) => string;
  // The state an SvS is against, from its battle day; null while it is not known.
  opponentOf: (battleDate: string) => number | null;
  // Reads the inbox again after its notices are marked read.
  reread: () => void;
}

// "THURSDAY 31 Dec": the weekday in the page's colour, the date white.
function dayMarkup(day: number): string {
  return `<i>${escapeForPage(longDayText(day).split(/[ ,]/)[0])}</i> <b>${escapeForPage(shortDayText(day).replace(/^\S+ /, ''))}</b>`;
}
// The hour of today's notices, the date of older ones.
function cameText(written: string): string {
  const at = new Date(written);
  return at.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10) ? at.toISOString().slice(11, 16)
    : shortDayText(Math.floor(at.getTime() / 86400000)).replace(/^\S+ /, '');
}
const good = (word: string) => `<em>${word}</em>`;
const bad = (word: string) => `<em class="no">${word}</em>`;

// One notice. Each kind says what it is about, its title and its line; the card is built the same way for all.
abstract class Notice {
  constructor(protected row: NoticeRow, protected context: InboxContext) {}
  protected get details(): NoticeRow['details'] { return this.row.details; }
  protected abstract about(): string;
  protected abstract title(): string;
  protected abstract line(): string;
  // What was done, before the person's name: "Published by".
  protected done(): string { return ''; }
  protected extra(): string { return ''; }
  // What pressing the card does, as an attribute; '' when there is nothing to open.
  protected press(): string { return ''; }
  private by(): string {
    const by = this.details.by, word = this.done();
    if (!by?.name || !word) return '';
    return `<div class="in-by"><span class="in-face">${pictureOf(by.avatar ?? null, by.name)}` +
      `${by.president ? `<img class="in-mark" src="${imageUrl('events/president')}" alt="President">` : ''}</span>` +
      `<span><small>${word}</small>${escapeForPage(by.name)}</span></div>`;
  }
  html(isNew: boolean): string {
    const press = this.press(), line = this.line();
    return `<div class="in-card${isNew ? ' new' : ''}"${press ? ` ${press} role="button" tabindex="0"` : ''}>` +
      `<div class="in-about">${this.about()}<time>${cameText(this.row.created_at)}</time></div><h4>${this.title()}</h4>` +
      (line ? `<p>${line}</p>` : '') + (this.details.words ? `<q>${escapeForPage(this.details.words)}</q>` : '') + this.extra() + this.by() + '</div>';
  }
}

// A minister appointment of the SvS preparation: confirmed, moved, removed, turned down, or cancelled by the player.
const DAY_AFTER: Record<string, number> = { mon: 0, tue: 1, thu: 3 };
class AppointmentNotice extends Notice {
  private get list(): string[] { return String(this.details.list ?? '').split('|'); }
  protected about(): string {
    const title = this.list[1] as keyof typeof TITLE_NAME;
    return title in TITLE_NAME ? `<img src="${ITEM(TITLE_PICTURE[title])}" alt="">${TITLE_NAME[title]}` : '';
  }
  protected title(): string {
    return 'Appointment ' + ({ 'prep-confirmed': good('confirmed'), 'prep-moved': good('time changed'), 'prep-removed': bad('removed'),
      'prep-rejected': bad('rejected'), 'prep-cancelled': bad('cancelled') }[this.row.kind] ?? '');
  }
  protected line(): string {
    const who = this.row.kind === 'prep-cancelled' ? String(this.details.name ?? '') : this.context.nameOf(String(this.row.player_id));
    const start = dayFromText(String(this.details.prep_date ?? '')), after = DAY_AFTER[this.list[0]];
    const { spot, from } = this.details;
    return [who ? escapeForPage(who) + ',' : '', Number.isFinite(start) && after !== undefined ? dayMarkup(start + after) : '',
      spot === undefined ? '' : `<u>${spotText(spot)} UTC</u>`, from === undefined ? '' : `<u>(was ${spotText(from)})</u>`].filter(Boolean).join(' ');
  }
  protected override done(): string {
    return { 'prep-confirmed': 'Confirmed by', 'prep-moved': 'Changed by', 'prep-removed': 'Removed by', 'prep-rejected': 'Rejected by',
      'prep-cancelled': 'Cancelled by' }[this.row.kind] ?? '';
  }
}

// A battle's rules, map or plan published for the players. The map and the plan share one notice.
class PublishedNotice extends Notice {
  private get isTyrant(): boolean { return this.details.together === 'tyrant'; }
  private get parts(): string[] { return this.details.parts ?? []; }
  private has(what: string): boolean { return this.parts.some(part => part.endsWith(what)); }
  protected about(): string {
    const eventTypeId = this.isTyrant ? 'tyrant' : 'svs';
    return eventBadge(eventTypeId, 'small') + escapeForPage(eventTypeName(eventTypeId));
  }
  protected title(): string {
    const what = this.has('rules') ? 'SvS rules' : this.has('map') && this.has('plan') ? 'Battle map and plan' : this.has('map') ? 'Battle map' : 'Battle plan';
    return `${what} ${good('published')}`;
  }
  protected line(): string {
    const date = String(this.details.battle_date ?? ''), day = dayFromText(date);
    const against = this.isTyrant ? null : this.context.opponentOf(date);
    return (against ? `Against ${against}, ` : '') + (Number.isFinite(day) ? dayMarkup(day) : '');
  }
  protected override extra(): string {
    return this.has('map') && !this.isTyrant ? `<img class="in-map" src="${imageUrl('inbox/battle-map')}" alt="">` : '';
  }
  protected override done(): string { return 'Published by'; }
  protected override press(): string { return `data-inbox="go|${escapeForPage(String(this.details.last ?? this.parts[0] ?? ''))}"`; }
}

// About a bug report of the person's own: an admin wrote in its thread, or it is fixed. Pressed, it opens the report.
class BugNotice extends Notice {
  protected about(): string {
    return `<img src="${import.meta.env?.BASE_URL ?? '/'}images/site/report-a-bug.png" alt="">${escapeForPage(String(this.details.page ?? ''))}`;
  }
  protected title(): string { return this.row.kind === 'bug-fixed' ? `Your bug report is ${good('fixed')}` : 'An answer on your bug report'; }
  protected line(): string { return ''; }
  protected override done(): string { return this.row.kind === 'bug-fixed' ? 'Fixed by' : 'Answered by'; }
  protected override press(): string { return `data-bug="thread|${Number(this.details.report) || 0}"`; }
}

// A player who cannot sign in asks an admin: the admin makes a code here and sends it in the game (login-help.ts).
class LoginNotice extends Notice {
  protected about(): string { return `ID ${escapeForPage(String(this.details.player ?? ''))}`; }
  protected title(): string { return escapeForPage(String(this.details.name ?? this.details.player ?? '')); }
  protected line(): string { return this.details.about === 'link' ? 'Wants this ID on another login' : 'Forgot the password'; }
  protected override extra(): string { return helpNotice(this.details); }
  protected override done(): string { return this.details.made ? 'Code made by' : ''; }
}

function noticeOf(row: NoticeRow, context: InboxContext): Notice {
  if (row.kind === 'published') return new PublishedNotice(row, context);
  if (row.kind === 'login-help') return new LoginNotice(row, context);
  if (row.kind === 'bug-fixed' || row.kind === 'bug-reply') return new BugNotice(row, context);
  return new AppointmentNotice(row, context);
}

// Whether the window is open (a computer), and the notices that were new when the inbox was opened: they keep their blue
// edge until it is closed.
let isOpen = false;
let shownAsNew = new Set<number>();
export function closeInbox(): void { isOpen = false; shownAsNew = new Set(); }
export function openInboxWindow(): void { isOpen = true; }

function markShownRead(context: InboxContext): void {
  const unread = context.rows.filter(one => !one.read_at && !shownAsNew.has(one.id)).map(one => one.id);
  if (!unread.length) return;
  for (const id of unread) shownAsNew.add(id);
  if (typeof window !== 'undefined') void markNoticesRead(unread).then(context.reread).catch(() => undefined);
}

function cards(context: InboxContext): string {
  const rows = context.rows.slice().sort((left, right) => String(right.created_at).localeCompare(String(left.created_at)));
  markShownRead(context);
  return `<div class="in-list">${rows.map(row => noticeOf(row, context).html(shownAsNew.has(row.id))).join('') ||
    '<p class="in-none">Nothing yet.</p>'}</div>`;
}

export function inboxPage(context: InboxContext): string {
  return `<div class="work-page inbox-page">${cards(context)}</div>`;
}

const CLOSE_MARK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export function inboxWindow(context: InboxContext): string {
  if (!isOpen) return '';
  return `<div class="sp-pop" data-inbox="close"><div class="sp-pop-card in-window" data-inbox="stay"><div class="sp-pop-head"><b>Inbox</b>` +
    `<button type="button" class="sp-pop-x" data-inbox="close" aria-label="Close">${CLOSE_MARK}</button></div>${cards(context)}</div></div>`;
}
