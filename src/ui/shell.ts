// The frame every page sits in: the state name, the big sections, the game clock and
// sign in, plus the toolbar above the calendar.
import './shell.css';
import { currentTimeMode, gameClockText, nowMinute } from '../calendar/time-mode.ts';
import { playerPictureMarkup } from './broken-picture.ts';
import { escapeForPage } from './escape.ts';
import { logoSvg } from './logo.ts';
import { eventIcon, imageUrl, siteImageUrl } from './event-icon.ts';
import { eventTypeName } from '../data/catalog.ts';

export interface SubPage {
  id: string;
  label: string;
  // A page that belongs to one event only: shown in the event section while it is about that event.
  onlyFor?: string;
  // Hidden for this event (SvS has Attendance in place of Availability and Roster).
  notFor?: string | string[];
  // A page only admins see (the Admin section's own pages, apart from Compare).
  adminOnly?: boolean;
  // Admins see it always; players from when the SvS attendance question is sent until the castle ends (her, 28 Dec 04:16:
  // "make the battle and rules visible when we send the pop-up for svs attendance").
  withAttendance?: boolean;
  // Not released yet: on the preview only, never on the live site (25 Dec: Preparation was released; the Map, the Hive
  // and Skills were not, and stay on the preview until she releases them).
  previewOnly?: boolean;
  // A page only R4s (alliance managers) and admins see (Fortress › Leads; her, 16 Dec).
  leadersOnly?: boolean;
  // A tab only on the phone: on a computer its content is on the page beside the others (Tyrant's Crystal Skills, Map).
  phoneOnly?: boolean;
  // A page a guest (not signed in) sees too.
  forGuests?: boolean;
  // A page a player of the state sees without seeing the planning (under 100M power or furnace 30; her, 13 Dec).
  forLimited?: boolean;
}
export interface Page {
  id: string;
  label: string;
  // Set when the whole section is about one event, so the section can carry that
  // event's logo and name.
  eventTypeId?: string;
  // The pages inside this section, shown in the row under the top bar.
  pages: SubPage[];
  // A section a guest (not signed in) sees too, with only its pages marked forGuests.
  forGuests?: boolean;
  // A section a player who does not see the planning sees, with only its pages marked forGuests or forLimited.
  forLimited?: boolean;
}

// The big sections, in the order they sit in the top bar. The event section is named
// after whatever is running, so its label is filled in when the page is drawn.
// A guest (not signed in) sees only what is marked forGuests (Roxanne, 7 Dec: "the site is public"): the calendar
// with the events' own info and packs, the Fortress week and season rewards with no alliance attached, the transfers
// timeline, the State without leaderboards. No current event, My alliance or Map.
export const PAGES: Page[] = [
  { id: 'calendar', label: 'Calendar', pages: [], forGuests: true },
  {
    id: 'fortress', label: 'Fortress', eventTypeId: 'fortress-battles', forGuests: true, pages: [
      { id: 'phase', label: 'Phase', forGuests: true },
      { id: 'season', label: 'Season', forGuests: true },
      { id: 'leads', label: 'Leads', leadersOnly: true }
    ]
  },
  {
    id: 'transfers', label: 'Transfers', eventTypeId: 'transfer', forGuests: true, pages: [
      { id: 'timeline', label: 'Timeline', forGuests: true },
      { id: 'invites', label: 'Invites' },
      { id: 'records', label: 'Records' }
    ]
  },
  {
    // Without the planning (her, 13 Dec 04:01): Frostdragon Tyrant's timeline and Info, and the SvS Rules.
    id: 'event', label: 'Event', forLimited: true, pages: [
      // The title appointments of the preparation days (her, 23 Dec: "a mock-up of that form turned into a page under SvS"),
      // SvS's first page (25 Dec 18:41: "preparation is gonna be the first tab").
      // Every signed-in player sees Preparation; Side by side once the opponent is set, Battle and Rules while the
      // attendance is asked (her, 27 and 28 Dec).
      { id: 'preparation', label: 'Preparation', onlyFor: 'svs', forLimited: true },
      // The two states' leaderboards side by side (Roxanne, 29 Nov: "I want a page under svs tab called side by side").
      { id: 'side-by-side', label: 'Side by side', onlyFor: 'svs' },
      // SvS's pages (Roxanne, 3 Dec): Side by side, Attendance, Plan, Battle map; its availability is the question
      // over every page, so Availability is not a page for it.
      // SvS's Battle: Attendance, the Plan and its formations in one sliding row (Roxanne, 10 Dec: "i don't want 4 pages").
      { id: 'battle', label: 'Battle', onlyFor: 'svs', withAttendance: true },
      // Frostdragon Tyrant's Schedule, its first page (her, 11 Dec: the whole event on one timeline).
      { id: 'schedule', label: 'Overview', onlyFor: 'tyrant', forLimited: true },
      { id: 'availability', label: 'Availability', notFor: ['svs', 'tyrant'] },
      { id: 'roster', label: 'Line-up', notFor: 'svs' },
      // Frostdragon Tyrant's facts: chests, levels, trivia, Crystal Skills, the battlefield (her, 12 Dec).
      { id: 'tyrant-info', label: 'Info', onlyFor: 'tyrant', forLimited: true },
      // Not for Frostdragon Tyrant (her, 12 Dec: they have nothing to do with it).
      { id: 'plan', label: 'Plan', notFor: ['svs', 'tyrant'] },
      // The SvS rules and the castle map, named Rules (her, 3 Dec: "you moved rules away from the battle map when I
      // only said that should be named differently ... Let's make it at rules, and the location is there too for now").
      // Only SvS has a Rules page built; for the others it would be empty (her, 12 Dec: no pages without content).
      { id: 'battle-map', label: 'Rules', onlyFor: 'svs', forLimited: true, withAttendance: true }
    ]
  },
  // The state at a glance, and its leaderboards (Roxanne, 29 Nov).
  { id: 'state', label: 'State', forGuests: true,
    pages: [{ id: 'overview', label: 'Alliances', forGuests: true }, { id: 'results', label: 'Results', forLimited: true },
      { id: 'leaderboards', label: 'Leaderboards' },
      // The map as it is, the same for everyone; each alliance plans on its own Hive (her, 18 Dec 23:16).
      { id: 'map', label: 'Map', previewOnly: true }] },
  {
    // The alliance's own pages (Roxanne, 3 Dec): Times is its card (logo, name, leader, event times), Members its
    // members as cards. Academies and Opponents are hidden for now, not deleted ("just hide it for now ... Ask me
    // about both later").
    // Without the planning: Times and Members (her, 13 Dec 04:01).
    id: 'alliance', label: 'My alliance', forLimited: true, pages: [
      { id: 'times', label: 'Times', forLimited: true },
      { id: 'members', label: 'Members', forLimited: true },
      // The Hive map: the whole state, opening on the alliance's area (her, 15 Dec 13:15-13:43).
      { id: 'hive', label: 'Hive', previewOnly: true },
      // { id: 'academies', label: 'Academies' },
      { id: 'results', label: 'Results' }
      // { id: 'opponents', label: 'Opponents' }
    ]
  }
  // Map is hidden until it has content (her, 12 Dec: "we shouldn't show pages with no content yet"); the Hive map
  // brings it back.
  // {
  //   id: 'map', label: 'Map', pages: [
  //     { id: 'territory', label: 'Territory' },
  //     { id: 'facilities', label: 'Facilities' }
  //   ]
  // }
];

// Behind the gear for admins, and the Admin tab at the end of the top bar for admins, R4s and those let compare states
// (Roxanne, 29 Nov: "I want a page that does a comparison between 2 states that I input, this will be a feature that only
// admins can use or see, add it in an Admin tab at the end and let Tif see it", Tif "Just this").
export const ADMIN_PAGE: Page = {
  id: 'admin', label: 'Admin', pages: [
    { id: 'compare', label: 'Compare' },
    // Settings, Roles and Alliance requests on one page, a card each (her, 12 Dec).
    { id: 'settings', label: 'Settings', adminOnly: true },
    // Every hero skill sorted into its group, what is confirmed and what only by label (her, 18 Dec 21:34; admins only).
    { id: 'skills', label: 'Skills', adminOnly: true, previewOnly: true }
  ]
};

// The pages a section shows now: a page that belongs to one event only shows while the section is about it, an admin's
// page only to admins, and to a guest only the pages marked forGuests.
// The preview copy of the site (its address ends in /preview/) says so in its top bar, so it is never mistaken for
// the live site (Roxanne, 8 Dec). The live site never shows the mark.
export const isPreview = (import.meta.env?.BASE_URL ?? '/') !== '/';

// Whether the viewer is an R4 or an admin, set by the page before it draws its tabs.
let viewerLeads = false;
export function setViewerLeads(leads: boolean): void { viewerLeads = leads; }

// Whether the SvS attendance is asked now: the page says how to tell, once, as it starts.
let attendanceIsAsked: () => boolean = () => false;
export function setAttendanceIsAsked(asked: () => boolean): void { attendanceIsAsked = asked; }

// Pages kept out of the tabs for now, set by the page before it draws them (SvS's, by where its week is).
let hiddenSubPages = new Set<string>();
export function setHiddenSubPages(ids: Iterable<string>): void { hiddenSubPages = new Set(ids); }
const UNRELEASED = (): Set<string> => new Set(isPreview ? [] : PAGES.flatMap(page => page.pages.filter(sub => sub.previewOnly).map(sub => sub.id)));
export function isHiddenSubPage(id: string): boolean { return hiddenSubPages.has(id) || UNRELEASED().has(id); }

export function shownSubPages(page: Page, eventTypeId: string | null, isAdmin = true, isGuest = false, isLimited = false): SubPage[] {
  return page.pages.filter(sub => !hiddenSubPages.has(sub.id) && (!sub.previewOnly || isPreview) && (!sub.onlyFor || sub.onlyFor === eventTypeId) && (!sub.notFor || ![sub.notFor].flat().includes(eventTypeId ?? '')) &&
    (!sub.adminOnly || isAdmin) && (!sub.withAttendance || isAdmin || attendanceIsAsked()) && (!sub.leadersOnly || viewerLeads) && (!isGuest || Boolean(sub.forGuests)) && (!isLimited || Boolean(sub.forGuests || sub.forLimited)));
}

// The sections in the top bar: a guest gets only those marked forGuests.
// A player who does not see the planning (under 100M power or furnace 30; her, 13 Dec) gets the sections marked
// forGuests or forLimited.
export function shownSections(isGuest: boolean, isLimited = false): Page[] {
  return isGuest ? PAGES.filter(page => page.forGuests) : isLimited ? PAGES.filter(page => page.forGuests || page.forLimited) : PAGES;
}

// Whether a guest may open this section and page (an empty page id is the section's first page).
export function guestMayOpen(pageId: string, subPageId: string): boolean {
  if (pageId === 'player' || pageId === 'inbox') return true;
  const page = PAGES.find(one => one.id === pageId);
  if (!page?.forGuests) return false;
  return !subPageId || page.pages.length === 0 || page.pages.some(sub => sub.id === subPageId && sub.forGuests);
}

// The same for a player who does not see the planning.
export function limitedMayOpen(pageId: string, subPageId: string): boolean {
  if (pageId === 'player' || pageId === 'inbox') return true;
  const page = PAGES.find(one => one.id === pageId);
  if (!page?.forGuests && !page?.forLimited) return false;
  return !subPageId || page.pages.length === 0 || page.pages.some(sub => sub.id === subPageId && (sub.forGuests || sub.forLimited));
}

// The pages opened from the menu under the person's name (her, 28 Dec): no section is open, the name is. On a phone the
// name takes the open tab's cutout, the sections make way for the page's title, and the State Hub logo goes back to
// where the person was. The profile needs no title.
export const ACCOUNT_PAGES: Record<string, string> = { inbox: 'Inbox', submissions: 'Submissions', player: '' };

export function pageById(id: string): Page | undefined {
  return id === ADMIN_PAGE.id ? ADMIN_PAGE : PAGES.find(page => page.id === id);
}

// The gear: the cue for the admin pages, in the menu under an admin's name.
export const GEAR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06' +
  'a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33' +
  'l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09' +
  'A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6' +
  'a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06' +
  'a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09' +
  'a1.65 1.65 0 0 0-1.51 1z"/></svg>';

export interface TopBarOptions {
  stateNumber: string;
  openPage: string;
  // The name of the event running now, used for the event section.
  eventLabel: string;
  // The player's in-game name once they have signed in (the name of the game account
  // they are on), and the menu their name opens.
  playerName: string | null;
  // The picture of the game account they are on, from the game; null before the game has one.
  playerPicture?: string | null;
  accountMenu: string | null;
  // A red dot on the name: something in the menu waits for this person.
  menuDot?: boolean;
  // A mark on Report a bug: a report waits on the admins, or the person's own report was answered.
  bugDot?: boolean;
  // The event the event section is about, so the open section can show its logo and name.
  eventTypeId: string | null;
  // For those who switch events: every planned event as its own tab, in the order they come; isCurrent is the one
  // running now or next, the others are a little dim.
  eventChoices?: { eventTypeId: string; label: string; isCurrent: boolean }[];
  // The Admin tab at the end, for admins, R4s and those let compare states.
  adminTab?: boolean;
  // Not signed in: only the sections a guest sees.
  isGuest?: boolean;
  // A player who does not see the planning.
  isLimited?: boolean;
  // The logo of the alliance My alliance shows, a picture's address, or null when it has none.
  allianceLogo?: string | null;
}

// The Calendar's own logo; the other sections borrow their event's.
const CALENDAR_LOGO_FILE = 'calendar';
// The game's logo, the frozen globe: the State's and the Map's logo for now (Roxanne, 8 Dec: "the whiteout survival
// logo with the globe").
const GAME_LOGO_FILE = 'wos-logo';
// A section's full name when it is open, in two words (Roxanne, 8 Dec: "a better name for calendar made out of 2 words
// so it can use white and blue, lowercase and uppercase"; "Event CALENDAR it is"; "My ALLIANCE"; "State MAP"; "1458
// state with the globe").
function fullNameOf(page: Page, options: TopBarOptions): string | null {
  if (page.id === 'calendar') return 'Event Calendar';
  if (page.id === 'state') return `${options.stateNumber} State`;
  if (page.id === 'map') return 'State Map';
  if (page.id === 'alliance') return 'My Alliance';
  return null;
}

// The open section is marked by its logo and its full name in its own colour, with the
// line under it on the band's edge. A section with no logo of its own shows its name only.
// A section's logo: the Calendar's own, or its event's; none for a section without one.
function sectionLogo(page: Page, options: TopBarOptions): string {
  const eventTypeId = page.id === 'event' ? options.eventTypeId : page.eventTypeId ?? null;
  const picture = page.id === 'calendar' ? imageUrl(CALENDAR_LOGO_FILE)
    : page.id === 'state' || page.id === 'map' ? siteImageUrl(GAME_LOGO_FILE)
    : page.id === 'alliance' ? options.allianceLogo ?? '' : '';
  return picture ? `<img class="event-icon" src="${escapeForPage(picture)}" alt="">` : eventTypeId ? eventIcon(eventTypeId) : '';
}

// A section that is not open: on a computer only its logo (Roxanne, 8 Dec: "just logos and the selected one gets the
// full names"), on the phone its name as before. A section without a logo shows its name everywhere.
function closedTab(page: Page, label: string, options: TopBarOptions): string {
  const logo = sectionLogo(page, options);
  return (logo ? `<span class="nav-logo">${logo}</span>` : '') + `<span class="nav-name">${escapeForPage(label)}</span>`;
}

function openTab(page: Page, options: TopBarOptions): string {
  const eventTypeId = page.id === 'event' ? options.eventTypeId : page.eventTypeId ?? null;
  const logo = sectionLogo(page, options);
  const fullName = fullNameOf(page, options);
  const name = eventTypeId ? eventTypeName(eventTypeId) : fullName ?? page.label;
  // Some sections write their name in two parts (Roxanne, 24 Nov): the first word as it is in the second colour, the
  // last in capitals in the first colour. "State TRANSFER", "Frostdragon TYRANT", "Event CALENDAR" and, the same way
  // from 8 Dec ("let's do the same for fortress battles"; it was "FORTRESS Battles"), "Fortress BATTLES".
  // Every event too (Roxanne, 10 Dec: "state of power and TAL don't follow the name pattern"): all but the last word as
  // written in the second colour, the last word in capitals ("State of POWER").
  const lastSpace = name.lastIndexOf(' ');
  const inTwoParts = page.id === 'transfers' || page.id === 'fortress' || eventTypeId !== null || fullName !== null;
  if (lastSpace > 0 && inTwoParts) {
    const first = name.slice(0, lastSpace);
    const rest = name.slice(lastSpace + 1);
    return `${logo}<span><span class="nav-second-word">${escapeForPage(first)}</span> ${escapeForPage(rest.toUpperCase())}</span>`;
  }
  return `${logo}<span>${escapeForPage(name)}</span>`;
}

export function topBar(options: TopBarOptions): string {
  const sections = shownSections(Boolean(options.isGuest), Boolean(options.isLimited));
  const tabs = (options.adminTab ? sections.concat(ADMIN_PAGE) : sections).map(page => {
    if (page.id === 'event' && options.eventChoices?.length) {
      return options.eventChoices.map(choice => {
        const isOpen = options.openPage === 'event' && choice.eventTypeId === options.eventTypeId;
        const own = { ...options, eventTypeId: choice.eventTypeId };
        return `<button type="button" class="nav-tab${choice.isCurrent ? '' : ' not-current'}" data-page="event"` +
          ` data-event-pick="${choice.isCurrent ? '' : escapeForPage(choice.eventTypeId)}" aria-label="${escapeForPage(choice.label)}"` +
          `${isOpen ? ' aria-current="page"' : ''}>${isOpen ? openTab(page, own) : closedTab(page, choice.label, own)}</button>`;
      }).join('');
    }
    const isOpen = page.id === options.openPage;
    const label = page.id === 'event' ? options.eventLabel : page.label;
    return `<button type="button" class="nav-tab" data-page="${page.id}" aria-label="${escapeForPage(label)}"` +
      `${isOpen ? ' aria-current="page"' : ''}>${isOpen ? openTab(page, options) : closedTab(page, label, options)}</button>`;
  }).join('');

  const onAccountPage = Boolean(options.playerName) && options.openPage in ACCOUNT_PAGES;
  const accountTitle = onAccountPage ? ACCOUNT_PAGES[options.openPage] : '';
  return `<header class="top-bar${onAccountPage ? ' account-open' : ''}">${isPreview ? '<span class="preview-mark">Preview</span>' : ''}
    ${onAccountPage ? `<button type="button" class="brand" data-go-back aria-label="Back">${logoSvg(options.stateNumber, 34)}</button>`
      : `<div class="brand">${logoSvg(options.stateNumber, 34)}</div>`}
    <nav class="main-nav" aria-label="Main">${tabs}</nav>
    <div class="clock" title="Game time">
      <span class="clock-zone">UTC</span>
      <span class="clock-time" id="clockTime" aria-live="off">${gameClockText(nowMinute())}</span>
    </div>
    ${options.playerName ? `<button type="button" class="ghost-button bug-button" data-bug="open" aria-label="Report a bug" title="Report a bug">` +
      `<img src="${import.meta.env?.BASE_URL ?? '/'}images/site/report-a-bug.png" alt="">${options.bugDot ? '<i class="menu-dot" aria-label="Waiting"></i>' : ''}</button>` : ''}
    <span class="top-divider" aria-hidden="true"></span>
    ${options.playerName
      ? `<div class="account-menu-wrap"><button type="button" class="ghost-button me-button" data-account-menu` +
        ` aria-haspopup="menu" aria-expanded="false" aria-label="${escapeForPage(options.playerName)}">` +
        `<span class="me-pic" aria-hidden="true">${options.playerPicture ? playerPictureMarkup(options.playerPicture)
          : escapeForPage((Array.from(options.playerName).find(letter => /[\p{L}\p{N}]/u.test(letter)) ?? '').toUpperCase())}</span>` +
        `<span class="me-name">${escapeForPage(options.playerName)}</span>` +
        // The arrow to the menu, drawn as the site's icons are (computer only).
        '<svg class="me-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
        ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
        (options.menuDot ? '<i class="menu-dot" aria-hidden="true"></i>' : '') +
        `</button>${options.accountMenu ?? ''}</div>`
      : '<button type="button" class="ghost-button" data-page="player">Sign in</button>'}
  </header>${accountTitle ? `<h1 class="account-title">${accountTitle}</h1>` : ''}`;
}

// The row under the top bar: the pages inside the open section, and the page's own
// controls. A section with only one page has no row. The section's name and logo are in
// the band above, so the row does not repeat them.
// A tab can carry what it shows in its label (Fortress: "Phase 6", "Season 16"), passed by the page's id.
export function sectionNav(pageId: string, openSubPage: string, controls = '', eventTypeId: string | null = null,
  isAdmin = true, isGuest = false, labels: Record<string, string> = {}, isLimited = false): string {
  const page = pageById(pageId);
  if (!page || page.pages.length === 0) return '';
  const pages = shownSubPages(page, eventTypeId, isAdmin, isGuest, isLimited);
  if (pages.length === 0) return '';
  // With no page named, the first one is the open one.
  const openId = openSubPage || pages[0].id;
  const tabs = pages.map(sub =>
    `<button type="button" class="section-tab${sub.phoneOnly ? ' phone-only' : ''}" data-sub-page="${sub.id}"` +
    `${sub.id === openId ? ' aria-current="page"' : ''}>${escapeForPage(labels[sub.id] ?? sub.label)}</button>`).join('');

  return `<nav class="section-nav" aria-label="${escapeForPage(page.label)}">` +
    `<div class="section-side"><div class="section-tabs">${tabs}</div>${controls}</div></nav>`;
}

export type CalendarView = 'week' | 'month' | 'year';

// An arrow curling back round to a dot: Today takes you back to now.
// The calendar's line icons drawn as the site's other icons are (the edit icon, the pin):
// one stroke running from the page's colour into white, with a soft glow (owner, 25 Nov).
// Each has its own colour name, since an icon's colour is set by the first of that name.
function lineIcon(id: string, body: string, strokeWidth = 2.2): string {
  return `<svg class="line-icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    '<stop offset="0" style="stop-color: var(--section)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>' +
    `<g fill="none" stroke="url(#${id})" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}
// The arrows that step a month or a week, in the same icon style and shape as the
// Invites page's arrows (Roxanne, 26 Nov: "the same format here too").
export const ARROW_LEFT = lineIcon('step-left-colour', '<path d="M14.5 6l-6 6 6 6"/>');
export const ARROW_RIGHT = lineIcon('step-right-colour', '<path d="M9.5 6l6 6-6 6"/>');
// Today: the pin that marks where we are in an event's timeline.
const TODAY_ICON = lineIcon('today-icon-colour',
  '<path d="M12 21.6c-.6-.5-7-6.3-7-11.6a7 7 0 0 1 14 0c0 5.3-6.4 11.1-7 11.6z"/><circle cx="12" cy="10" r="2.8"/>');
// Two curved arrows going round: UTC swaps to your own time and back.
const SWAP_ICON = lineIcon('swap-icon-colour',
  '<path d="M4 12.5V11a5 5 0 0 1 5-5h10.5"/><path d="M16 2.5L19.5 6 16 9.5"/>' +
  '<path d="M20 11.5V13a5 5 0 0 1-5 5H4.5"/><path d="M8 21.5L4.5 18 8 14.5"/>');
// A funnel with what it sorts falling in.
export const FUNNEL_ICON = lineIcon('funnel-icon-colour',
  '<rect x="3.5" y="8" width="17" height="3.2" rx="1.6"/><path d="M5 11.2l5.2 6V22l3.6-2.2v-2.6l5.2-6"/>' +
  '<circle cx="9" cy="4.2" r="1.5" fill="url(#funnel-icon-colour)" stroke="none" opacity=".8"/>' +
  '<circle cx="14.6" cy="3" r="1.9" fill="url(#funnel-icon-colour)" stroke="none" opacity=".8"/>', 2);

// The three views as calendar pages: Week one row of days, Month two, Year a stack of pages.
// Drawn in the site's icon style (owner, 25 Nov), one stroke from the page's colour into
// white, each with its own colour name.
function calendarPage(id: string, body: string): string {
  return `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    '<stop offset="0" style="stop-color: var(--section)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>' +
    `<g fill="none" stroke="url(#${id})" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
    body.replace(/DOT_FILL/g, `url(#${id})`) + '</g></svg>';
}
const dayDot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="1.05" fill="DOT_FILL" stroke="none"/>`;
const PAGE_OUTLINE = '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>';
const VIEW_ICONS: Record<CalendarView, string> = {
  week: calendarPage('view-week-colour', PAGE_OUTLINE + [7, 10.3, 13.7, 17].map(x => dayDot(x, 15.2)).join('')),
  month: calendarPage('view-month-colour', PAGE_OUTLINE + [13.2, 16.7].map(y => [7, 10.3, 13.7, 17].map(x => dayDot(x, y)).join('')).join('')),
  year: calendarPage('view-year-colour', '<rect x="2.5" y="8" width="13.5" height="13" rx="2.2"/><path d="M6 6.5v3M12.5 6.5v3M2.5 12h13.5"/>' +
    '<path d="M6.5 5.5V5a2 2 0 0 1 2-2H19a2.5 2.5 0 0 1 2.5 2.5V14a2 2 0 0 1-2 2h-.5"/>' + dayDot(6, 16) + dayDot(9.2, 16) + dayDot(12.5, 16))
};
// The year view is set aside for now (owner, 25 Nov: "we can keep only week and month …
// don't delete it yet, just disable it"); its code stays, and this brings it back.
export const YEAR_VIEW_SHOWN = false;
const VIEW_NAMES: Record<CalendarView, string> = { week: 'Week', month: 'Month', year: 'Year' };

export interface ToolbarOptions {
  title: string;
  view: CalendarView;
  // Today shows only while today is out of sight.
  todayInView: boolean;
  // The side today lies on when it is out of view: the way back hangs under that arrow.
  todaySide?: 'on-left' | 'on-right' | null;
  // The year view has its own events, so Filters is not offered there.
  showFilters: boolean;
  filtersOpen: boolean;
}

// The calendar's controls. On a phone, one line (owner, 25 Nov): the date, the three
// views, Filters and UTC, with Today's pin after the date only when today is out of
// sight; Today and Filters are their icons alone, and a week's title has no year. On a
// computer: the month, the pin and the arrows after it on the left, the views, UTC and
// The time swap: the word says which time is shown (UTC or Mine); tapping it swaps to the other. The other word sits
// unseen in the same place, so the button is as wide as the wider of the two and nothing moves when the time is
// swapped (owner, 25 Nov). One button for every page that shows times: the calendar and the alliance's Times.
export function timeSwapButton(): string {
  const mode = currentTimeMode();
  const timeWord = mode === 'game' ? 'UTC' : 'Mine';
  const otherWord = mode === 'game' ? 'Mine' : 'UTC';
  return `<button type="button" class="quiet-button time-word" data-time-mode="${mode === 'game' ? 'local' : 'game'}"` +
    ` title="${mode === 'game' ? 'Game time (UTC). Tap for your own time.' : 'Your own time. Tap for game time (UTC).'}">${SWAP_ICON}` +
    `<span class="time-word-box"><span class="shown">${timeWord}</span><span aria-hidden="true">${otherWord}</span></span></button>`;
}

// Filters on the right. Nothing is boxed: the open view is bright with a line under it.
// The head of a page that steps through dates (the calendar's month or week, a transfer on Invites, a fortress
// phase): the arrows first, so they never move, then the pin back to now only while now is out of sight, then the
// date (Roxanne, 7 Dec: "buttons first, the arrows, and then the pin where it's needed after them"). One element for
// every such page; its sizes follow the page it sits on. A phone swipes instead of the arrows, so it has the pin alone.
export interface StepHeadOptions {
  // The date or name being shown, ready for the page.
  titleHtml: string;
  // The arrows' attribute: the left arrow carries -1, the right one 1.
  stepAttribute: string;
  // The pin's attribute with its value, or null while now is in sight.
  nowAttribute: string | null;
  nowLabel: string;
  previousLabel: string;
  nextLabel: string;
  // An arrow that leads nowhere (no past transfers before the current one) is gone, keeping its place so the other
  // arrow does not move (Roxanne, 7 Dec: "we can't go to past transfers so one of the arrows would disappear").
  previousGone?: boolean;
  nextGone?: boolean;
  // The way back's side and its word, on a computer.
  nowSide?: 'on-left' | 'on-right' | null;
  nowTab?: string;
}

// The pin back to now, the same everywhere it is offered.
export function backToNowButton(attribute: string, label: string): string {
  return `<button type="button" class="quiet-button today-button" ${attribute} aria-label="${escapeForPage(label)}"` +
    ` title="${escapeForPage(label)}">${TODAY_ICON}</button>`;
}

export function stepHead(options: StepHeadOptions): string {
  const arrow = (step: number, label: string, icon: string, gone = false) =>
    `<button type="button" class="step-arrow${gone ? ' gone' : ''}" ${options.stepAttribute}="${step}"` +
    ` aria-label="${escapeForPage(label)}">${icon}</button>`;
  return '<div class="step-head">' +
    `<span class="step-controls">${arrow(-1, options.previousLabel, ARROW_LEFT, options.previousGone)}` +
    `${arrow(1, options.nextLabel, ARROW_RIGHT, options.nextGone)}</span>` +
    (options.nowAttribute ? backToNowButton(options.nowAttribute, options.nowLabel) : '') +
    `<h1 class="period-title">${options.titleHtml}</h1>` +
    // On a computer the way back hangs under the arrow on its side, the same tab the Transfers Timeline and Fortress
    // have (Roxanne, 8 Dec: "Make one single consistent fix for arrows on state transfer, Fortress Battle, and event
    // calendar"). The pin by the title stays for the phone.
    (options.nowAttribute && options.nowSide
      ? `<button type="button" class="next-transfer-tab step-way-back ${options.nowSide}" ${options.nowAttribute}>` +
        `<span class="tab-arrow" aria-hidden="true"></span>${escapeForPage(options.nowTab ?? options.nowLabel)}</button>` : '') + '</div>';
}

export function calendarToolbar(options: ToolbarOptions): string {
  const viewButton = (id: CalendarView) =>
    `<button type="button" class="view-icon" data-view="${id}" aria-pressed="${options.view === id}"` +
    ` aria-label="${VIEW_NAMES[id]}" title="${VIEW_NAMES[id]}">${VIEW_ICONS[id]}</button>`;
  // A week's year is left out on a phone, so the line fits (owner, 25 Nov); a month keeps it.
  const year = options.view === 'week' ? / \d{4}$/.exec(options.title)?.[0] ?? '' : '';
  const title = year ? `<span class="title-long">${escapeForPage(options.title)}</span>` +
    `<span class="title-short">${escapeForPage(options.title.slice(0, options.title.length - year.length))}</span>` : escapeForPage(options.title);

  return `<div class="toolbar" data-view="${options.view}">
    <div class="toolbar-month">
      ${stepHead({ titleHtml: title, stepAttribute: 'data-step', nowAttribute: options.todayInView ? null : 'data-step="0"', nowSide: options.todaySide ?? null, nowTab: 'Today',
        nowLabel: 'Back to today', previousLabel: 'Previous', nextLabel: 'Next' })}
      ${timeSwapButton()}
    </div>
    <div class="toolbar-views">
      <div class="view-icons" role="group" aria-label="Calendar view">${viewButton('week')}${viewButton('month')}${YEAR_VIEW_SHOWN ? viewButton('year') : ''}</div>
      <span class="control-divider" aria-hidden="true"></span>
      ${options.showFilters ? `<button type="button" class="quiet-button filters-button${options.filtersOpen ? ' open' : ''}"` +
        ` data-filters-open aria-expanded="${options.filtersOpen}" aria-label="Filters">${FUNNEL_ICON}<span class="phone-hidden">Filters</span></button>` : ''}
    </div>
  </div>`;
}
