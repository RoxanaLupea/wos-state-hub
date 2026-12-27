// The State page's Leaderboards tab (Roxanne, 29 Nov, Jira WSH-50): the state's top-100 boards from the game, and
// during SvS, once the opponent is set on the Matchmaking line, theirs beside ours: "1458 aligned to the left, opponent
// to the right, it's gonna mirror 1458, the rank doesn't need to be displayed twice". Every board is a card, one line per
// rank: the rank at the far left, then our picture, name and number, then their number, name and picture, so the two
// numbers sit together in the middle. How many ranks show (10 to 100) is one choice for every board. The boards are
// put in order, by their arrows or by dragging, and shown or hidden in a priority list built like the calendar's
// filters; the Labyrinth's six stages keep their own part at the bottom. The list is one filter for the phone and the
// computer alike (Roxanne, 29 Nov: "i want it to be a filter and if i filter something on the pc it will be mirrored on
// the phone"). Since 29 Nov our boards alone are on the State page, and the two states' side by side on SvS > Side by
// side, under one title, "1458 vs 1453" in blue and red. The accepted mockup: tools/render/mockups/state-leaderboards.py.
import './state-leaderboards.css';
import { escapeForPage } from './escape.ts';
import { REFRESH_ICON, pictureOf, readAgo } from './player-profile.ts';
import { GRIP_ICON } from './invite-row.ts';

export interface BoardRow {
  rank: number;
  score: number;
  // What the game writes instead of the number (a Labyrinth stage's "57-4").
  shown: string;
  name: string;
  avatar: string | null;
  // An alliance's own logo, for the alliances of our state that have one.
  logo: string;
}

export interface Board {
  key: string;
  name: string;
  rows: BoardRow[];
}

export interface LeaderboardsOptions {
  ourState: number;
  // SvS > Side by side: the opponent's boards beside ours. The State page shows ours alone (Roxanne, 29 Nov: "the
  // leaderboards under state will show only 1458 leaderboards").
  sideBySide: boolean;
  // The SvS opponent while an SvS runs and it is set, with its boards once they are read.
  opponentState: number | null;
  ours: Board[] | null;
  theirs: Board[] | null;
  order: string[];
  hidden: Set<string>;
  count: number;
  sheetOpen: boolean;
  // Admin > Compare: the pair typed in last (by anyone), when it was read and whether a read is on its way; a state the
  // game does not have shows as missing.
  compare?: { left: number | null; right: number | null; readAt: string | null; asked: boolean; loaded: boolean };
  missing?: number[];
}

export const LEADERBOARD_COUNTS = [10, 20, 50, 75, 100];

// "20-25 are labyrinth stages and we will display them separately at the bottom" (Roxanne, 29 Nov).
export const LABYRINTH_STAGES = ['land_of_heroes', 'cave_of_monsters', 'charm_mine', 'research_center', 'gear_forge', 'gaia_heart'];

// How each board writes its numbers (Roxanne, 29 Nov): "Personal power and alliance power can be written with b"; the
// boards that run from billions to thousands use "the k, m and b"; every other board, and every board when our state is
// shown alone ("we can probably show full numbers when it's just 1 state"), in full.
const IN_BILLIONS = ['personal_power', 'alliance_power'];
const IN_UNITS = ['troop_power', 'kills', 'alliance_kills', 'migrant_score', 'island_prosperity'];

function inBillions(value: number): string {
  if (value >= 1e8) return (value / 1e9).toFixed(2) + 'B';
  if (value >= 1e6) return (value / 1e6).toFixed(1) + 'M';
  return value.toLocaleString('en-US');
}

function inUnits(value: number): string {
  if (value >= 1e9) return (value / 1e9).toFixed(2) + 'B';
  if (value >= 1e6) return (value / 1e6).toFixed(1) + 'M';
  if (value >= 1e3) return (value / 1e3).toFixed(1) + 'K';
  return String(value);
}

function numberText(key: string, row: BoardRow, isAlone: boolean): string {
  if (row.shown) return row.shown;
  if (isAlone) return row.score.toLocaleString('en-US');
  if (IN_BILLIONS.includes(key)) return inBillions(row.score);
  if (IN_UNITS.includes(key)) return inUnits(row.score);
  return row.score.toLocaleString('en-US');
}

// Every board in the order picked: the boards the list knows, then any the game added since, in the game's order.
export function orderedBoardKeys(boards: Board[], order: string[]): { main: string[]; stages: string[] } {
  const known = boards.map(board => board.key);
  const all = order.filter(key => known.includes(key)).concat(known.filter(key => !order.includes(key)));
  return { main: all.filter(key => !LABYRINTH_STAGES.includes(key)), stages: all.filter(key => LABYRINTH_STAGES.includes(key)) };
}

const CHEVRON_UP = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 10l4.5-4.5 4.5 4.5" fill="none" ' +
  'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON_DOWN = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 6l4.5 4.5 4.5-4.5" fill="none" ' +
  'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The page's own controls on the tabs' line: how many ranks, and the Filters button that opens the list. On Side by side
// a phone has the two states at the left of that line and the filters at its right, the line staying put while the boards
// scroll under it (Roxanne, 29 Nov: "On the phone the states can be on the left and filter on the right ... The filter
// line will not scroll down, only the list under will on the phone"); a computer keeps the title bigger and centred over
// the boards ("the states on the left was for mobile, on pc they were fine bigger and centered").
export function leaderboardsControls(count: number, sheetOpen: boolean, funnelIcon: string, versus = ''): string {
  const counts = LEADERBOARD_COUNTS.map(one =>
    `<button type="button" class="pick-word${one === count ? ' on' : ''}" data-lb-count="${one}" aria-pressed="${one === count}">${one}</button>`).join('');
  return `<span class="lb-controls">${versus ? `<span class="lb-versus lb-versus-line">${versus}</span>` : ''}` +
    `<span class="lb-top"><span class="lb-top-word">Top</span>${counts}</span>` +
    `<button type="button" class="quiet-button filters-button lb-filters${sheetOpen ? ' open' : ''}" data-filters-open` +
    ` aria-expanded="${sheetOpen}" aria-label="Filters">${funnelIcon}<span class="phone-hidden">Filters</span></button></span>`;
}

// Admin > Compare: the title's two states typed in, each in a small box that fits the space the number takes, in the same
// blue and red (Roxanne, 29 Nov: "a comparison between 2 states that I input").
export function compareBoxesMarkup(left: number | null, right: number | null): string {
  const box = (index: number, value: number | null, side: string, label: string) =>
    `<input class="lb-state-box ${side}" type="text" inputmode="numeric" maxlength="4" autocomplete="off" spellcheck="false"` +
    ` data-compare-state="${index}" value="${value ?? ''}" placeholder="State" aria-label="${label}">`;
  return box(0, left, 'us', 'First state') + '<span>vs</span>' + box(1, right, 'them', 'Second state');
}

// Compare's boards are read only when asked (Roxanne, 29 Nov: "we manually refresh them"): when they were read, and
// Refresh, as on the player's profile.
function compareFreshLine(compare: NonNullable<LeaderboardsOptions['compare']>): string {
  if (compare.left === null && compare.right === null) return '';
  const button = compare.asked ? `<button type="button" class="refresh waiting" disabled>${REFRESH_ICON}Updating</button>`
    : `<button type="button" class="refresh on" data-compare-refresh>${REFRESH_ICON}Refresh</button>`;
  const when = compare.readAt && !compare.asked ? `Updated ${escapeForPage(readAgo(compare.readAt, Date.now()))}` : '';
  return `<p class="lb-fresh">${when}${button}</p>`;
}

// "1458 vs 1453": our state in blue, theirs in red.
export function versusMarkup(ourState: number, opponentState: number): string {
  return `<b class="us">${ourState}</b><span>vs</span><b class="them">${opponentState}</b>`;
}

function side(row: BoardRow | undefined, which: 'us' | 'them', key: string, isAlone: boolean): string {
  if (!row) return `<div class="lb-side ${which}"></div>`;
  const picture = row.logo ? `<img src="${escapeForPage(row.logo)}" alt="">` : pictureOf(row.avatar, row.name);
  return `<div class="lb-side ${which}"><span class="av">${picture}</span>` +
    `<span class="nm">${escapeForPage(row.name)}</span><span class="pw">${escapeForPage(numberText(key, row, isAlone))}</span></div>`;
}

function boardCard(board: Board, theirs: Board | undefined, options: LeaderboardsOptions, isAlone: boolean): string {
  const length = Math.min(options.count, Math.max(board.rows.length, theirs?.rows.length ?? 0));
  let rows = '';
  for (let index = 0; index < length; index++) {
    rows += `<div class="lb-row${index < 3 ? ' top3' : ''}"><span class="rank">${index + 1}</span>` +
      side(board.rows[index], 'us', board.key, isAlone) + (isAlone ? '' : side(theirs?.rows[index], 'them', board.key, isAlone)) + '</div>';
  }
  return `<section class="lb-board glass" data-board="${escapeForPage(board.key)}">` +
    `<h3 class="lb-title">${escapeForPage(board.name)}</h3><div class="lb-list">${rows}</div></section>`;
}

// The priority list: every board with its arrows; a name shows or hides its board, grey when hidden as in the
// calendar's filters (Roxanne, 29 Nov: "The colours don't change in the filters when I deselect a leaderboard"). A
// board is dragged by its three lines on a computer, by a long press on a phone, as on the Invites lists (Roxanne,
// 29 Nov: "I want to be able to drag leaderboards up and down too on top of moving them with arrows").
function prioritySheet(boards: Board[], options: LeaderboardsOptions): string {
  const { main, stages } = orderedBoardKeys(boards, options.order);
  const nameOf = (key: string) => boards.find(board => board.key === key)?.name ?? key;
  const part = (title: string, keys: string[]) => {
    const shown = keys.filter(key => !options.hidden.has(key)).length;
    const rows = keys.map((key, index) => `<div class="lb-order-row${options.hidden.has(key) ? ' off' : ''}" data-lb-row="${escapeForPage(key)}">` +
      `<i class="lb-grip" data-lb-grip title="Drag to move">${GRIP_ICON}</i>` +
      `<button type="button" class="lb-order-name" data-lb-board="${escapeForPage(key)}">${escapeForPage(nameOf(key))}</button>` +
      `<button type="button" class="lb-order-move" data-lb-move="${escapeForPage(key)}|up"${index === 0 ? ' disabled' : ''}` +
      ` aria-label="Move ${escapeForPage(nameOf(key))} up">${CHEVRON_UP}</button>` +
      `<button type="button" class="lb-order-move" data-lb-move="${escapeForPage(key)}|down"${index === keys.length - 1 ? ' disabled' : ''}` +
      ` aria-label="Move ${escapeForPage(nameOf(key))} down">${CHEVRON_DOWN}</button></div>`).join('');
    return `<section class="filter-category"><div class="filter-category-head"><span class="filter-category-name">${title}` +
      `<small class="lb-count">${shown} of ${keys.length}</small></span></div><div class="lb-order-list" data-lb-part="${title}">${rows}</div></section>`;
  };
  return '<div class="filters-shade" data-filters-close></div>' +
    '<div class="filters-sheet lb-sheet" role="dialog" aria-label="Leaderboards"><div class="filters-scroll">' +
    '<div class="filters-grab" aria-hidden="true"></div>' +
    '<div class="filters-head"><h2>Leaderboards</h2><button type="button" class="filters-done" data-filters-close>Done</button></div>' +
    part('Leaderboards', main) + (stages.length ? part('Labyrinth stages', stages) : '') + '</div></div>';
}

export function leaderboardsPage(options: LeaderboardsOptions): string {
  const sheet = options.sheetOpen && options.ours && options.ours.length ? prioritySheet(options.ours, options) : '';
  // Admin > Compare has its two boxes in the title on a computer (the phone has them on the filter line).
  const compare = options.compare;
  const compareTitle = compare
    ? `<h2 class="lb-versus lb-versus-page">${compareBoxesMarkup(compare.left, compare.right)}</h2>${compareFreshLine(compare)}` : '';
  const empty = (text: string) => `<div class="work-page lb-page">${compareTitle}${text ? `<p class="work-empty">${text}</p>` : ''}</div>` + sheet;
  if (compare && !compare.loaded) return empty('Loading…');
  if (compare && compare.left === null && compare.right === null) return empty('');
  if (options.missing && options.missing.length) return empty(`No leaderboards for state ${options.missing.join(' or ')}.`);
  if (!compare && options.sideBySide && !options.opponentState) return empty('No opponent yet.');
  if (!options.ours || !options.ours.length || (options.sideBySide && (!options.theirs || !options.theirs.length))) return empty('Loading…');
  const ours = options.ours;
  const isAlone = !options.sideBySide;
  const { main, stages } = orderedBoardKeys(ours, options.order);
  const byKey = new Map(ours.map(board => [board.key, board]));
  const theirsByKey = new Map((options.theirs ?? []).map(board => [board.key, board]));
  const cards = main.concat(stages).filter(key => !options.hidden.has(key))
    .map(key => boardCard(byKey.get(key) as Board, theirsByKey.get(key), options, isAlone)).join('');
  // A computer has the title centred over the boards; a phone has it on the filter line (leaderboardsControls).
  const title = options.compare ? compareTitle
    : isAlone ? '' : `<h2 class="lb-versus lb-versus-page">${versusMarkup(options.ourState, options.opponentState as number)}</h2>`;
  return `<div class="work-page lb-page${isAlone ? ' alone' : ''}">${title}<div class="lb-boards">${cards}</div></div>` + sheet;
}

// Dragging a board in the list: it lifts and follows, a line shows where it lands, and it lands only inside its own part
// (the boards, or the Labyrinth's stages). Built as the Invites lists' dragging is (invites-page.ts).
const LONG_PRESS = 450;
let pressTimer = 0;
let carried: { key: string; row: HTMLElement; list: HTMLElement; ghost: HTMLElement; startY: number; before: string | null } | null = null;
let dragEndedAt = 0;

export function boardDragActive(): boolean {
  return carried !== null || Date.now() - dragEndedAt < 400;
}

export function startBoardDrag(event: PointerEvent): void {
  const target = event.target as HTMLElement;
  const row = target.closest<HTMLElement>('[data-lb-row]');
  if (!row || target.closest('[data-lb-move]')) return;
  const grip = target.closest('[data-lb-grip]');
  const begin = () => {
    const list = row.closest<HTMLElement>('.lb-order-list');
    if (!list) return;
    const box = row.getBoundingClientRect();
    const ghost = document.createElement('div');
    ghost.className = 'lb-order-ghost';
    ghost.style.cssText = `left: ${box.left}px; top: ${box.top}px; width: ${box.width}px;`;
    ghost.appendChild(row.cloneNode(true));
    document.body.appendChild(ghost);
    row.classList.add('carried');
    list.classList.add('dragging');
    carried = { key: row.dataset.lbRow as string, row, list, ghost, startY: event.clientY - box.top, before: null };
  };
  if (grip && event.pointerType !== 'touch') { event.preventDefault(); begin(); return; }
  if (event.pointerType === 'touch') {
    const startX = event.clientX, startY = event.clientY;
    window.clearTimeout(pressTimer);
    pressTimer = window.setTimeout(() => { navigator.vibrate?.(15); begin(); }, LONG_PRESS);
    const cancel = (move: PointerEvent) => {
      if (!carried && Math.hypot(move.clientX - startX, move.clientY - startY) > 8) {
        window.clearTimeout(pressTimer);
        window.removeEventListener('pointermove', cancel);
      }
    };
    window.addEventListener('pointermove', cancel);
    window.addEventListener('pointerup', () => { window.clearTimeout(pressTimer); window.removeEventListener('pointermove', cancel); }, { once: true });
  }
}

export function moveBoardDrag(event: PointerEvent): void {
  if (!carried) return;
  event.preventDefault();
  carried.ghost.style.top = (event.clientY - carried.startY) + 'px';
  // Near the list's top or bottom edge the list scrolls on.
  const sheet = carried.list.closest<HTMLElement>('.filters-scroll');
  if (sheet) {
    const edge = sheet.getBoundingClientRect();
    if (event.clientY < edge.top + 48) sheet.scrollTop -= 12;
    else if (event.clientY > edge.bottom - 48) sheet.scrollTop += 12;
  }
  for (const line of Array.from(document.querySelectorAll('.lb-land'))) line.remove();
  const rows = Array.from(carried.list.querySelectorAll<HTMLElement>('[data-lb-row]')).filter(row => row !== carried?.row);
  const before = rows.find(row => { const box = row.getBoundingClientRect(); return event.clientY < box.top + box.height / 2; });
  carried.before = before ? before.dataset.lbRow as string : null;
  const line = document.createElement('div');
  line.className = 'lb-land';
  if (before) before.before(line); else carried.list.appendChild(line);
}

// Where it was dropped: the part's new order, or null when nothing was carried.
export function endBoardDrag(): string[] | null {
  window.clearTimeout(pressTimer);
  if (!carried) return null;
  dragEndedAt = Date.now();
  const { key, list, ghost, before } = carried;
  ghost.remove();
  for (const line of Array.from(document.querySelectorAll('.lb-land'))) line.remove();
  carried = null;
  const keys = Array.from(list.querySelectorAll<HTMLElement>('[data-lb-row]')).map(row => row.dataset.lbRow as string)
    .filter(one => one !== key);
  const index = before === null ? keys.length : keys.indexOf(before);
  keys.splice(index < 0 ? keys.length : index, 0, key);
  return keys;
}

// The boards as the database keeps them (game_states' data->boards), our alliances' logos put where their badges go.
// The game's boards the site shows on no leaderboard: State, SvS > Side by side and Admin > Compare all read their
// boards here (her, 27 Dec 02:43: "Hero power without equipment and hero equipment power make no sense in leaderboards
// and i want them removed from all of them").
const BOARDS_NOT_SHOWN = new Set(['hero_no_equip', 'hero_equip']);

export function boardsFrom(value: unknown, logoOf: (tag: string) => string): Board[] {
  if (!Array.isArray(value)) return [];
  return value.filter(item => !BOARDS_NOT_SHOWN.has(String((item as Record<string, unknown>)?.key ?? ''))).map(item => {
    const board = item as Record<string, unknown>;
    const isAlliance = board.kind === 'alliance';
    const rows = (Array.isArray(board.rows) ? board.rows : []).map(one => {
      const row = one as Record<string, unknown>;
      const name = String((isAlliance ? row.name : row.nick_name) ?? '');
      return {
        rank: Number(row.rank) || 0, score: Number(row.score) || 0, shown: String(row.score_label ?? ''),
        name, avatar: isAlliance ? null : (row.avatar_url ? String(row.avatar_url) : null),
        logo: isAlliance ? logoOf(String(row.abbr ?? '')) : ''
      };
    }).sort((left, right) => left.rank - right.rank);
    return { key: String(board.key ?? ''), name: String(board.name ?? ''), rows };
  }).filter(board => board.key);
}
