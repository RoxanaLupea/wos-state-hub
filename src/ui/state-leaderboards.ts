// The State page's Leaderboards tab (Roxanne, 29 Nov, Jira WSH-50): the state's top-100 boards from the game, and
// during SvS, once the opponent is set on the Matchmaking line, theirs beside ours: "1458 aligned to the left, opponent
// to the right, it's gonna mirror 1458, the rank doesn't need to be displayed twice". Every board is a card, one line per
// rank: the rank at the far left, then our picture, name and number, then their number, name and picture, so the two
// numbers sit together in the middle. How many ranks show (10 to 100) is one choice for every board. The boards are
// put in order, and on a computer shown or hidden, in a priority list built like the calendar's filters; the
// Labyrinth's six stages keep their own part at the bottom. On a phone one board shows at a time, picked from that
// same list by tapping the board's title. The accepted mockup: tools/render/mockups/state-leaderboards.py.
import './state-leaderboards.css';
import { escapeForPage } from './escape.ts';
import { pictureOf } from './player-profile.ts';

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
  // The SvS opponent while an SvS runs and it is set, with its boards once they are read.
  opponentState: number | null;
  ours: Board[] | null;
  theirs: Board[] | null;
  order: string[];
  hidden: Set<string>;
  count: number;
  // The board a phone shows.
  picked: string;
  sheetOpen: boolean;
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

// The page's own controls on the tabs' line: how many ranks, and on a computer the Filters button that opens the list.
export function leaderboardsControls(count: number, sheetOpen: boolean, funnelIcon: string): string {
  const counts = LEADERBOARD_COUNTS.map(one =>
    `<button type="button" class="pick-word${one === count ? ' on' : ''}" data-lb-count="${one}" aria-pressed="${one === count}">${one}</button>`).join('');
  return `<span class="lb-controls"><span class="lb-top"><span class="lb-top-word">Top</span>${counts}</span>` +
    `<button type="button" class="quiet-button filters-button lb-filters${sheetOpen ? ' open' : ''}" data-filters-open` +
    ` aria-expanded="${sheetOpen}" aria-label="Filters">${funnelIcon}<span class="phone-hidden">Filters</span></button></span>`;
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
  return `<section class="lb-board glass${board.key === options.picked ? ' picked' : ''}" data-board="${escapeForPage(board.key)}">` +
    `<button type="button" class="lb-title" data-filters-open>${escapeForPage(board.name)}${CHEVRON_DOWN}</button>` +
    (isAlone ? '' : `<div class="lb-board-sides"><b class="us">${options.ourState}</b><b class="them">${options.opponentState}</b></div>`) +
    `<div class="lb-list">${rows}</div></section>`;
}

// The priority list: every board with its arrows; on a computer a name shows or hides its board, on a phone it opens
// that board. Built like the calendar's "Show on the calendar".
function prioritySheet(boards: Board[], options: LeaderboardsOptions): string {
  const { main, stages } = orderedBoardKeys(boards, options.order);
  const nameOf = (key: string) => boards.find(board => board.key === key)?.name ?? key;
  const part = (title: string, keys: string[]) => {
    const shown = keys.filter(key => !options.hidden.has(key)).length;
    const rows = keys.map((key, index) => `<div class="lb-order-row${options.hidden.has(key) ? ' off' : ''}` +
      `${key === options.picked ? ' current' : ''}">` +
      `<button type="button" class="lb-order-name" data-lb-board="${escapeForPage(key)}">${escapeForPage(nameOf(key))}</button>` +
      `<button type="button" class="lb-order-move" data-lb-move="${escapeForPage(key)}|up"${index === 0 ? ' disabled' : ''}` +
      ` aria-label="Move ${escapeForPage(nameOf(key))} up">${CHEVRON_UP}</button>` +
      `<button type="button" class="lb-order-move" data-lb-move="${escapeForPage(key)}|down"${index === keys.length - 1 ? ' disabled' : ''}` +
      ` aria-label="Move ${escapeForPage(nameOf(key))} down">${CHEVRON_DOWN}</button></div>`).join('');
    return `<section class="filter-category"><div class="filter-category-head"><span class="filter-category-name">${title}` +
      `<small class="lb-count">${shown} of ${keys.length}</small></span></div><div class="lb-order-list">${rows}</div></section>`;
  };
  return '<div class="filters-shade" data-filters-close></div>' +
    '<div class="filters-sheet lb-sheet" role="dialog" aria-label="Leaderboards">' +
    '<div class="filters-grab" aria-hidden="true"></div>' +
    '<div class="filters-head"><h2>Leaderboards</h2><button type="button" class="filters-done" data-filters-close>Done</button></div>' +
    part('Leaderboards', main) + (stages.length ? part('Labyrinth stages', stages) : '') + '</div>';
}

export function leaderboardsPage(options: LeaderboardsOptions): string {
  if (!options.ours) return '<div class="work-page lb-page"><p class="work-empty">Loading…</p></div>';
  const ours = options.ours;
  // With the opponent set but its boards not read yet, our boards show alone until they arrive.
  const isAlone = !options.opponentState || !options.theirs || options.theirs.length === 0;
  const { main, stages } = orderedBoardKeys(ours, options.order);
  const byKey = new Map(ours.map(board => [board.key, board]));
  const theirsByKey = new Map((options.theirs ?? []).map(board => [board.key, board]));
  const cards = main.concat(stages).filter(key => !options.hidden.has(key) || key === options.picked)
    .map(key => {
      const board = byKey.get(key) as Board;
      // A board hidden on the computer still opens on the phone when it is the one picked there.
      const card = boardCard(board, theirsByKey.get(key), options, isAlone);
      return options.hidden.has(key) ? card.replace('class="lb-board glass', 'class="lb-board glass hidden-here') : card;
    }).join('');
  return `<div class="work-page lb-page${isAlone ? ' alone' : ''}">` +
    (isAlone ? '' : `<div class="lb-sides"><b class="us">${options.ourState}</b><b class="them">${options.opponentState}</b></div>`) +
    `<div class="lb-boards">${cards}</div></div>` +
    (options.sheetOpen ? prioritySheet(ours, options) : '');
}

// The boards as the database keeps them (game_states' data->boards), our alliances' logos put where their badges go.
export function boardsFrom(value: unknown, logoOf: (tag: string) => string): Board[] {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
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
