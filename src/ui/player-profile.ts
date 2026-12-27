// The player's own page (settled 23-24 Nov, mockup version 34 in tools/mockups/player-page-v2):
// one game account as the game shows it. The header with the picture, name, rank, ID,
// power and the alliance's badge; the photos of the person's other accounts; the troops;
// the Arena team; the leaderboards the account is ranked on. The player only sets the
// skill levels of Exalted troops and adds their other accounts.
// The game's data is read by the database (supabase/game-refresh.sql, fresh-reads.sql); a
// refresh can be asked once the game was last read over an hour ago.
import { EDIT_ICON } from './edit-forms.ts';
import { skillBadge } from './invite-row.ts';

// The edit icon while something is out of date, red into white. Its colour has a name of
// its own: an icon's colour is set by the first icon of that name on the page, so the
// red one would otherwise colour every edit icon after it.
const DUE_EDIT_ICON = EDIT_ICON.replace(/edit-icon-colour/g, 'edit-icon-due').replace(/var\(--edit-colour\)/, 'var(--notice-red)');

// Add, in the edit icon's look: a plus in one stroke from the colour into white.
const ADD_ICON = '<svg class="edit-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="add-icon-colour" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" style="stop-color: var(--edit-colour)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>' +
  '<path d="M12 4.5v15M4.5 12h15" fill="none" stroke="url(#add-icon-colour)" stroke-width="2.2" stroke-linecap="round"/></svg>';
import './player-profile.css';
import { playerPictureMarkup } from './broken-picture.ts';
import { escapeForPage } from './escape.ts';
import { connectLogin } from './connect-login.ts';
import { linkRequest } from './login-help.ts';
import { imageUrl } from './event-icon.ts';
import type { Alliance } from '../data/alliances.ts';
import type { Row } from '../data/records.ts';
import { GEAR } from './shell.ts';
import { clockText } from '../calendar/time-mode.ts';

export type TroopKind = 'infantry' | 'lancer' | 'marksmen';
export const TROOP_KINDS: [TroopKind, string][] = [['infantry', 'Infantry'], ['lancer', 'Lancer'], ['marksmen', 'Marksmen']];

// ---------------------------------------------------------------------------
// Typed values
// ---------------------------------------------------------------------------

// Foundry power is written in full with its thousands marked.
export function filterFoundryPower(raw: string): string {
  return raw.replace(/[^0-9]/g, '').slice(0, 9);
}

export function foundryText(value: unknown): string {
  return value ? Math.round(Number(value)).toLocaleString('en-US') : '';
}

// IDs grow as accounts are made (the oldest have 8 digits, new ones start with any
// digit), so the field keeps only digits, 10 at most, and does not judge the number
// itself: whether it is a real account is checked in the game (owner, 24 Nov).
export function filterId(raw: string): string {
  return raw.replace(/[^0-9]/g, '').slice(0, 10);
}

// Long enough to be an ID, so it is looked up in the game.
export function idProblem(id: string): string {
  return /^[0-9]{8,10}$/.test(id) ? '' : 'Please enter a valid ID.';
}

// ---------------------------------------------------------------------------
// What the game says
// ---------------------------------------------------------------------------

// One troop type as the game has it: its tier (1 to 10, Helios 11, Exalted 12) and its
// FC level (0 before the first one).
export interface GameTroop { tier: number; fc: number }

// A hero's gear piece as the game has it: the tile colour of its quality (red for an empowered piece), the +N the game
// writes on it (an empowered piece counts again from 100), and its refine level (0 when not refined).
export interface GearPiece { colour: string; plus: number; refine: number }

// A hero of the Arena team: its number, name, its class (from its gear), level, stars (0
// to 30, six steps to a star), widget level and the widget's name, and its gear in the game's
// places (goggles, gloves, belt, boots), null where nothing is worn.
export interface GameHero {
  id: number; name: string; troopClass: string; level: number; star: number; widget: number; widgetName: string;
  gear: (GearPiece | null)[];
}

// A leaderboard the account is on: its value, the value as the game writes it (a
// Labyrinth area's "57-4"), and its rank in the state.
export interface BoardEntry { value: number; label: string | null; rank: number | null }

// An account as the game shows it, read by the database from the Whiteout Stats API.
export interface GameRead {
  name: string;
  avatar: string | null;
  power: number | null;
  powerRank: number | null;
  // The furnace level (30 before the Fire Crystal levels).
  furnace?: number | null;
  state: number | null;
  allianceTag: string | null;
  // The rank in the alliance, as the game writes it ("R4").
  allianceRank: string | null;
  troops: Partial<Record<TroopKind, GameTroop>>;
  heroes: GameHero[];
  boards: Record<string, BoardEntry>;
  // When the game was last read for the player on their own (what Refresh goes by), and
  // when the game was read for anything shown, the alliance's roster included. Both are
  // the game's read time (game_read_at), not when the site asked the API.
  readAt: string | null;
  shownAt: string | null;
  asked: boolean;
}

// The game's troop types are infantry, lancer and marksman; the site's are the camps.
const GAME_TROOP_KINDS: Record<string, TroopKind> = { infantry: 'infantry', lancer: 'lancer', marksman: 'marksmen', marksmen: 'marksmen' };

// The game's gear places in the order the card draws them, with the name the game data
// gives each and the name of its picture (public/images/gear/<troop>-<place>.png).
const GEAR_SLOTS = [{ game: 'Helmet', picture: 'goggles' }, { game: 'Gloves', picture: 'gloves' },
  { game: 'Armor', picture: 'belt' }, { game: 'Boots', picture: 'boots' }];
// The tile colour of each gear quality, the site's reward tile colours; an empowered
// ("red") piece has a red tile, as the game draws it.
const GEAR_COLOURS: Record<string, string> = { common: 'grey', uncommon: 'green', rare: 'blue', epic: 'purple', mythic: 'orange', legendary: 'orange' };

function gearPieceOf(piece: any): GearPiece | null {
  if (!piece) return null;
  const red = piece.red === true;
  const enhancement = Number(piece.enhancement_level) || 0;
  return {
    colour: red ? 'red' : GEAR_COLOURS[String(piece.quality_key)] ?? 'grey',
    plus: red ? Math.max(0, enhancement - 100) : enhancement,
    refine: Number(piece.refine_level) || 0
  };
}

const numberOrNull = (value: unknown) => value === null || value === undefined || value === '' || Number.isNaN(Number(value)) ? null : Number(value);

// When the game was read for a row's copy; rows kept before game_read_at existed fall
// back to when the site asked.
function gameReadTime(row: Row): string | null {
  const time = row.game_read_at ?? row.read_at;
  return time ? String(time) : null;
}

export function gameReadOf(row: Row | null | undefined): GameRead | null {
  const data = row?.data as Record<string, any> | undefined;
  const player = data?.player as Record<string, any> | undefined;
  if (!row || !player?.nick_name) return null;
  const troops: Partial<Record<TroopKind, GameTroop>> = {};
  for (const troop of Array.isArray(data?.troops) ? data.troops : []) {
    const kind = GAME_TROOP_KINDS[String(troop?.type)];
    if (kind && Number(troop.tier) > 0) troops[kind] = { tier: Number(troop.tier), fc: Number(troop.fire_crystal_level) || 0 };
  }
  const heroes: GameHero[] = (Array.isArray(data?.heroes) ? data.heroes : [])
    .slice().sort((left: any, right: any) => Number(left?.position ?? 0) - Number(right?.position ?? 0))
    .map((hero: any) => ({
      id: Number(hero?.id),
      troopClass: String((Array.isArray(hero?.gear) ? hero.gear : []).find((piece: any) => piece?.troop_label)?.troop_label ?? ''),
      name: String(hero?.name ?? ''),
      level: Number(hero?.level) || 0,
      star: Number(hero?.star) || 0,
      widget: Number(hero?.exclusive_gear_level) || 0,
      widgetName: String(hero?.exclusive_gear?.name ?? ''),
      gear: GEAR_SLOTS.map(slot => gearPieceOf((Array.isArray(hero?.gear) ? hero.gear : []).find((piece: any) => piece?.slot === slot.game)))
    }));
  const boards: Record<string, BoardEntry> = {};
  for (const board of Array.isArray(data?.ranks?.leaderboards) ? data.ranks.leaderboards : []) {
    if (!board?.name) continue;
    boards[String(board.name)] = { value: Number(board.value) || 0, label: board.value_label ? String(board.value_label) : null, rank: numberOrNull(board.state_rank) };
  }
  return {
    name: String(player.nick_name),
    avatar: player.avatar_url ? String(player.avatar_url) : null,
    power: player.power ? Number(player.power) : null,
    furnace: numberOrNull(player.furnace_level),
    powerRank: numberOrNull(data?.ranks?.power_rank) ?? boards['Personal Power']?.rank ?? null,
    state: player.kid ? Number(player.kid) : row.state_number ? Number(row.state_number) : null,
    allianceTag: player.alliance?.abbr ? String(player.alliance.abbr) : null,
    allianceRank: player.alliance?.rank_label ? String(player.alliance.rank_label) : null,
    troops,
    heroes,
    boards,
    readAt: gameReadTime(row),
    shownAt: gameReadTime(row),
    asked: stillUpdating(row.refresh_asked_at)
  };
}

// "Updating" shows only while the site is still asking again every minute: the first 10 minutes after a refresh was
// asked (supabase/fresh-reads.sql). After that the database asks once an hour until fresh data comes, and the button
// goes back to the last update, so nothing stays on "Updating" (Roxanne, 10 Dec: "Nothing should be stuck on update").
export const UPDATING_MINUTES = 10;

export function stillUpdating(askedAt: unknown): boolean {
  if (!askedAt) return false;
  const asked = Date.parse(String(askedAt));
  return Number.isFinite(asked) && Date.now() - asked < UPDATING_MINUTES * 60 * 1000;
}

// A member as an alliance's roster shows them, and when the roster was read.
export interface RosterEntry { member: Record<string, any>; state: number; tag: string; readAt: string }

// Every member of the rosters read, by in-game ID; the newest roster wins when a player
// shows up on two (they moved between reads).
export function rosterEntriesOf(rows: Row[]): Map<string, RosterEntry> {
  const byChief = new Map<string, RosterEntry>();
  for (const row of rows) {
    const members = (row.data as Record<string, any> | undefined)?.members;
    const readAt = gameReadTime(row) ?? '';
    for (const member of Array.isArray(members) ? members : []) {
      if (!member?.chief_id || !readAt) continue;
      const id = String(member.chief_id);
      const known = byChief.get(id);
      if (known && Date.parse(known.readAt) >= Date.parse(readAt)) continue;
      byChief.set(id, { member, state: Number(row.state_number), tag: String(row.tag), readAt });
    }
  }
  return byChief;
}

// The player as shown: troops, heroes and boards from their own read; name, picture,
// power, alliance and rank from whichever is newer, their own read or their alliance's
// roster (read every hour for the main alliances).
export function withRoster(game: GameRead | null, roster: RosterEntry | undefined): GameRead | null {
  if (!roster) return game;
  const member = roster.member;
  if (game?.readAt && Date.parse(game.readAt) >= Date.parse(roster.readAt)) return game;
  return {
    name: member.nick_name ? String(member.nick_name) : game?.name ?? '',
    avatar: member.avatar_url ? String(member.avatar_url) : game?.avatar ?? null,
    power: member.power ? Number(member.power) : game?.power ?? null,
    powerRank: game?.powerRank ?? null,
    // The roster has no Furnace level: the player's own read keeps it. Left out, every account under a newer roster counted
    // as a small account (27 Dec: Mr Boombastic was sent from Admin to the calendar).
    furnace: game?.furnace ?? null,
    state: roster.state,
    allianceTag: roster.tag,
    allianceRank: member.alliance_rank_label ? String(member.alliance_rank_label) : game?.allianceRank ?? null,
    troops: game?.troops ?? {},
    heroes: game?.heroes ?? [],
    boards: game?.boards ?? {},
    readAt: game?.readAt ?? null,
    shownAt: roster.readAt,
    asked: game?.asked ?? false
  };
}

// The state's top-100 boards, by chief: for each in-game ID, the boards they are on.
export function stateBoardsOf(rows: Row[]): Map<string, Record<string, BoardEntry>> {
  const byChief = new Map<string, Record<string, BoardEntry>>();
  for (const row of rows) {
    if (!row.player_id || !row.board) continue;
    const id = String(row.player_id);
    const chief = byChief.get(id) ?? {};
    chief[String(row.board)] = { value: Number(row.score) || 0, label: row.label ? String(row.label) : null, rank: numberOrNull(row.rank) };
    byChief.set(id, chief);
  }
  return byChief;
}

// The site's alliance for a game tag: one of ours only in our own state, matched as the
// game writes it (DVL and dvl are two alliances).
function siteAllianceOf(game: GameRead | null, alliances: Alliance[], homeState: number): Alliance | undefined {
  if (!game?.allianceTag || game.state !== homeState) return undefined;
  return alliances.find(one => one.tag === game.allianceTag);
}

// The alliance's colour on the page: its accent, or its base colour when it has none; an
// academy takes its main alliance's, lighter.
function allianceColour(alliance: Alliance | undefined, alliances: Alliance[]): string | null {
  if (!alliance) return null;
  const main = alliance.mainAllianceId ? alliances.find(one => one.id === alliance.mainAllianceId) : undefined;
  const own = (main ?? alliance).accentColor ?? (main ?? alliance).baseColor;
  if (!own) return null;
  return main ? `color-mix(in srgb, ${own} 62%, white)` : own;
}

// An account's alliance colour: the alliance it counts in; none when it is in none of ours.
export function accountColour(alliance: Alliance | undefined, alliances: Alliance[]): string | null {
  return allianceColour(alliance, alliances);
}

// How long ago the game was last read, the way the game itself words it.
export function readAgo(readAt: string | null, now: number): string {
  if (!readAt) return '';
  const minutes = Math.max(0, Math.round((now - Date.parse(readAt)) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}

// The API reads an account from the game at most once an hour, so a refresh is offered
// only once the last read is an hour old.
export function canRefresh(game: GameRead | null, now: number): boolean {
  return Boolean(game?.readAt) && !game?.asked && now - Date.parse(String(game?.readAt)) >= 3600000;
}

// What a typed ID turned out to be in the game, while an account is being added.
export type LookUpState =
  | { kind: 'none' }
  | { kind: 'looking' }
  | { kind: 'missing' }
  | { kind: 'taken' }
  | { kind: 'found'; game: GameRead };

// ---------------------------------------------------------------------------
// Pieces of the page
// ---------------------------------------------------------------------------

export const REFRESH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" fill="none" ' +
  'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" ' +
  'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The heroes' picture names by hero number: the cut picture the Arena team shows
// (public/images/heroes) and the game's hero card (public/images/heroes/cards). Wu Ming, Edith,
// Gregory, Blanchette, Eleonora and Rufus come from the state's Hero Power board. From
// Gen 8 on the numbers follow the generations, three to a generation in the order
// infantry, lancer, marksman (the game data's classes agree, and Gen 12's are held only
// in Gen 12 states); 50037 is not one of them. A hero whose number has no card yet keeps
// a drawn card.
const HERO_CARDS: Record<number, string> = {
  50019: 'wuming', 50032: 'edith',
  50034: 'gatot', 50035: 'sonya', 50036: 'hendrik',
  50038: 'magnus', 50039: 'fred', 50040: 'xura',
  50041: 'gregory', 50042: 'freya', 50043: 'blanchette',
  50044: 'eleonora', 50045: 'lloyd', 50046: 'rufus',
  50047: 'hervor', 50048: 'karol', 50049: 'ligeia'
};

// The game's class icons, cut from the camp tabs.
const CLASS_FILES: Record<string, string> = { Infantry: 'infantry', Lancer: 'lancer', Marksman: 'marksmen' };

// A number as the game shortens it: 3.21B, 53.5M, 451K.
function short(value: number): string {
  for (const [size, unit] of [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']] as [number, string][]) {
    if (value >= size) {
      const shown = value / size;
      return (shown < 10 ? shown.toFixed(2) : shown < 100 ? shown.toFixed(1) : shown.toFixed(0)) + unit;
    }
  }
  return value.toLocaleString('en-US');
}

// The first letter or digit of a name, not the decoration many names start with.
function firstLetter(name: string): string {
  return (Array.from(name).find(letter => /[\p{L}\p{N}]/u.test(letter)) ?? '?').toUpperCase();
}

// An account's picture from the game; before the game has one, the name's first letter.
// A picture that fails to load shows the game's logo marked as not loaded (broken-picture.ts).
// A player's picture or name that opens their profile, as Invites does (Roxanne, 10 Dec: "I want to be able to see
// their profiles if I tap on them"). The button carries what the page already knows of them, shown until the game is read.
export interface ProfilePlayer {
  playerId: string; name: string; avatar: string | null; power: number | null; state: number | null;
  troops: Partial<Record<TroopKind, { tier: number; fc: number }>>;
}

export function profileOpener(player: ProfilePlayer, inner: string, className: string): string {
  const carried = { playerId: player.playerId, name: player.name, avatar: player.avatar, power: player.power,
    state: player.state, troops: player.troops };
  return `<button type="button" class="opens-profile ${className}" data-open-profile="${escapeForPage(JSON.stringify(carried))}"` +
    ` aria-label="${escapeForPage(player.name || player.playerId)}">${inner}</button>`;
}

export function pictureOf(avatar: string | null, name: string): string {
  return avatar ? playerPictureMarkup(avatar) : `<span>${escapeForPage(firstLetter(name))}</span>`;
}

// A hero's stars as the game draws them: five six-petal stars, one petal per step, lit
// from the top petal counter-clockwise; six steps make a star.
function starsOf(steps: number): string {
  let stars = '';
  for (let star = 0; star < 5; star++) {
    const lit = Math.max(0, Math.min(6, steps - 6 * star));
    let petals = '';
    for (let petal = 0; petal < 6; petal++) {
      petals += `<path class="${petal < lit ? 'on' : 'off'}" transform="rotate(${-60 * petal})" d="M0 -1.2 L2.3 -5.4 L0 -10 L-2.3 -5.4 Z"/>`;
    }
    stars += `<svg viewBox="-11 -11 22 22" aria-hidden="true">${petals}</svg>`;
  }
  const whole = Math.floor(steps / 6);
  return `<span class="stars" title="${whole}-Star${steps % 6 ? ` (${steps % 6} of 6)` : ''}">${stars}</span>`;
}

// When the game was last read, and Refresh: lit once it can be used, otherwise the time
// it can be used again. While a fresh read is on its way, it says so.
function freshLine(game: GameRead | null, id: string, now: number, where: 'top' | 'end', after = ''): string {
  if (!game) return `<p class="fresh ${where}">Reading from the game${after}</p>`;
  const when = `Updated ${escapeForPage(readAgo(game.shownAt ?? game.readAt, now))}`;
  let button: string;
  if (game.asked) button = `<button type="button" class="refresh waiting" disabled>${REFRESH_ICON}Updating</button>`;
  else if (canRefresh(game, now)) button = `<button type="button" class="refresh on" data-game-refresh="${escapeForPage(id)}">${REFRESH_ICON}Refresh</button>`;
  else {
    const at = game.readAt ? clockText(Math.floor((Date.parse(game.readAt) + 3600000) / 60000)) : '';
    button = `<button type="button" class="refresh" disabled>${REFRESH_ICON}Refresh${at ? ' at ' + at : ''}</button>`;
  }
  return `<p class="fresh ${where}">${when}${button}${after}</p>`;
}

// The skill levels of Exalted troops are the one thing typed here.
export type SkillLevels = Partial<Record<TroopKind, number | null>>;

// The edit icon is shared with every page (edit-forms.ts).

// Cancel (a cross) and Save (a tick) in the edit icon's style: a rounded line running from
// the button's tint into white (the tint is set by .quiet.cancel and .quiet.confirm).
function lineIcon(id: string, path: string): string {
  return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" style="stop-color: var(--quiet-tint)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
    `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const CANCEL_ICON = lineIcon('cancel-icon-colour', 'M6 6l12 12M18 6L6 18');
const SAVE_ICON = lineIcon('save-icon-colour', 'M4.5 12.5l5 5L19.5 6.5');
// Cancel where Remove is the red choice beside it: grey. Its colour has its own name, so the
// red Cancel elsewhere on the page keeps its own (an icon's colour is set by the first icon
// of that name).
const NEUTRAL_CANCEL_ICON = lineIcon('cancel-neutral-colour', 'M6 6l12 12M18 6L6 18');
const BIN_ICON = lineIcon('bin-icon-colour', 'M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 11v5M13.8 11v5');

// Troops: the three troop types centred in their columns, each type's name above the game's tier picture (the tier is
// in its Roman numerals), the FC badge on one corner and the skill hexagon on the other, the same as in every list
// (Roxanne, 9 Dec: the row under the pictures goes, "we're gonna include that in the logo"). "Update skill level"
// beside the title sets the levels the way an account's kind is set: tap an Exalted troop, then pick its level on
// the line under the pictures (Roxanne, 9 Dec: "let me pick the troop skill like I'm picking the farm alt whatever
// thing ... Just one type of selection"), with a quiet Cancel and Save on the title line.
function troopsSection(options: ProfileOptions, game: GameRead | null): string {
  const kinds = TROOP_KINDS.filter(([kind]) => game?.troops[kind]);
  if (!game || kinds.length === 0) {
    return `<section class="troops${closedClass(options, 'troops')}"><h2>${foldTitle('troops', 'Troops')}</h2><p class="nodata">The game data has no troops for this chief.</p></section>`;
  }
  const exalted = kinds.filter(([kind]) => (game.troops[kind]?.tier ?? 0) >= 12);
  const editing = options.editingTroops;
  // While editing, the troop being set: the one tapped, else the first Exalted troop.
  const picked = editing ? (exalted.find(([kind]) => kind === options.pickedTroop) ?? exalted[0]) : undefined;
  const items = kinds.map(([kind, label]) => {
    const troop = game.troops[kind] as GameTroop;
    const file = troop.tier >= 12 ? 'exalted' : troop.tier === 11 ? 'helios' : 't' + troop.tier;
    const level = editing ? options.skillDraft[kind] : options.skills[kind];
    const art = `<div class="art troop"><img class="p" src="${imageUrl('troops/' + kind + '-' + file)}" alt="">` +
      (troop.fc ? `<img class="fc" src="${imageUrl('troops/fc' + troop.fc)}" alt="FC${troop.fc}">` : '') +
      skillBadge(troop.tier >= 12 ? level : null) + '</div>';
    const name = `<span class="tname">${label}</span>`;
    if (!editing) return `<div class="item">${name}${art}</div>`;
    // While editing an Exalted troop is a choice, the picked one in full; the others cannot be set and stay faint.
    if (troop.tier < 12) return `<div class="item fixed">${name}${art}</div>`;
    const isPicked = picked?.[0] === kind;
    return `<button type="button" class="item choice${isPicked ? ' picked' : ''}" data-troop-select="${kind}" aria-pressed="${isPicked}">${name}${art}</button>`;
  }).join('');
  if (editing) {
    // Cancel and Save drawn like "Update skill level": a line icon running from its tint
    // into white, with a soft glow, then the word.
    const actions = `<span class="edit-actions"><button type="button" class="quiet cancel" data-cancel-part="troops">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
      `<button type="button" class="quiet confirm" data-player-save="troops"${options.troopsChanged ? '' : ' disabled'}>${SAVE_ICON}<span class="words">Save</span></button></span>`;
    // The line under the pictures: the picked troop's name and its levels, drawn as the account kind's line.
    let line = '';
    if (picked) {
      const [kind, label] = picked;
      const level = options.skillDraft[kind] ?? null;
      const picks = [0, 1, 2, 3].map(value =>
        `<button type="button" class="kind-pick${level === value ? ' on' : ''}" role="radio" data-troop-pick="${kind}|skill|${value}"` +
        ` aria-checked="${level === value}"><span class="mark"></span>Lvl. ${value}</button>`).join('');
      line = `<div class="kind-line"><span class="kind-name">${label}</span><div class="kind-picks" role="radiogroup" aria-label="${label}">${picks}</div></div>`;
    }
    return `<section class="troops editing"><h2>Troops${actions}</h2><div class="items three">${items}</div>${line}` +
      '<small class="player-note" data-note-for="troops"></small></section>';
  }
  // Only the skill levels of Exalted troops are set here, so "Update skill level" shows
  // only with them, and only on the person's own main or alt. It turns red with a red dot
  // while the levels are out of date (see skillsDue); otherwise it is just the button.
  const canUpdate = exalted.length > 0 && options.ownAccount;
  // The edit icon (owner's example, 24 Nov): a rounded square open at the top right with a
  // pencil across it, drawn in one stroke that runs from a colour into white (see .remind).
  const update = canUpdate ? `<button type="button" class="remind${options.skillsDue ? ' due' : ''}" data-player-edit="troops">` +
    `${options.skillsDue ? DUE_EDIT_ICON : EDIT_ICON}<span><span class="words">Update skill level</span></span></button>` : '';
  return `<section class="troops${closedClass(options, 'troops')}"><h2>${foldTitle('troops', 'Troops')}${update}</h2><div class="items three">${items}</div></section>`;
}

// The one-word widget names in the game data, split into their two parts for the card's two lines.
const WIDGET_SPLITS: Record<string, string> = { Blazebearer: 'Blaze Bearer', Dragonbane: 'Dragon Bane', Dragonslayer: 'Dragon Slayer',
  Fateweaver: 'Fate Weaver', Solarsword: 'Solar Sword' };
// The widgets' pictures (WOS Wiki, 10 Dec: guide pictures, public/images/heroes/widgets/<hero>.png), by the hero's
// name as the game data writes it, in small letters with hyphens ("wu-ming"). A hero not here keeps the plain star.
const WIDGET_PICTURES = new Set(['ahmose', 'aiden', 'aisling', 'alonso', 'bertha', 'blanchette', 'bradley', 'cara', 'dominic', 'edith', 'eleanor', 'eleonora', 'elif', 'estrella', 'flint', 'flora', 'fred', 'freya', 'gatot', 'gisela', 'gordon', 'greg', 'gregory', 'gwen', 'hank', 'hector', 'hendrik', 'hervor', 'jeronimo', 'karol', 'ligeia', 'lloyd', 'logan', 'lynn', 'magnus', 'mia', 'molly', 'natalia', 'norah', 'philly', 'reina', 'renee', 'rufus', 'seigel', 'sonya', 'ursar', 'viveca', 'vulcanus', 'wayne', 'wu-ming', 'xura', 'zinman']);
const heroSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// The widget's picture until the game's widget pictures are in the site: a plain star.
const WIDGET_PLACEHOLDER = '<svg class="drawn-picture widget-placeholder" viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg>';
// The colour of a gear piece's +N mark, by how high it is.
const plusColour = (plus: number) => plus >= 100 ? 'red' : plus >= 80 ? 'orange' : plus >= 60 ? 'purple' : plus >= 40 ? 'blue' : 'green';

// A gear piece in the site's own reward tile (event-panel.ts): the quality's colour, the piece's picture, the +N mark in
// the top corner and the refine level where the tile writes its amount; an empty place where nothing is worn.
function gearTile(piece: GearPiece | null, place: string, troop: string): string {
  if (!piece) return `<span class="reward-tile tile-none empty ${place}"></span>`;
  return `<span class="reward-tile tile-${piece.colour} ${place}"><img src="${imageUrl('gear/' + troop + '-' + place)}" alt="">` +
    (piece.plus > 0 ? `<b class="plus ${plusColour(piece.plus)}">+${piece.plus}</b>` : '') +
    (piece.refine > 0 ? `<span class="tile-qty">Lv.${piece.refine}</span>` : '') + '</span>';
}

// One hero of the Arena team as one card in its troop's colour (Roxanne, 10 Dec): on the left the name, the level, the
// stars and the widget with its name; on the right the hero's picture on the game's orange with its gear on both sides,
// goggles and belt on the left, gloves and boots on the right, as the game places them.
function heroCard(hero: GameHero | null): string {
  if (!hero) return '<div class="hero-card empty"><span class="hero-picture"></span>' +
    GEAR_SLOTS.map(slot => `<span class="reward-tile tile-none empty ${slot.picture}"></span>`).join('') + '</div>';
  const troop = CLASS_FILES[hero.troopClass] ?? 'infantry';
  const slug = HERO_CARDS[hero.id];
  const picture = slug ? `<img class="hero-picture" src="${imageUrl('heroes/' + slug)}" alt="">` : '<span class="hero-picture"></span>';
  const widget = hero.widget > 0
    ? `<span class="reward-tile tile-orange widget">${WIDGET_PICTURES.has(heroSlug(hero.name))
      ? `<img src="${imageUrl('heroes/widgets/' + heroSlug(hero.name))}" alt="">` : WIDGET_PLACEHOLDER}</span>`
    : '<span class="reward-tile tile-none empty widget"></span>';
  // The widget's name on two lines, broken at the space nearest its middle ("Blood Moon / Scythe"); a one-word name split
  // into its two parts (Roxanne, 10 Dec: "Dragon / Slayer", "Blaze / Bearer").
  const words = WIDGET_SPLITS[hero.widgetName] ?? hero.widgetName;
  const spaces = Array.from(words).map((letter, index) => letter === ' ' ? index : -1).filter(index => index >= 0);
  const middle = spaces.length ? spaces.reduce((best, index) => Math.abs(index - words.length / 2) < Math.abs(best - words.length / 2) ? index : best) : -1;
  const widgetName = middle < 0 ? escapeForPage(words) : escapeForPage(words.slice(0, middle)) + '<br>' + escapeForPage(words.slice(middle + 1));
  const facts = `<div class="hero-facts"><b class="hero-name">${escapeForPage(hero.name)}</b>` +
    `<span class="hero-level"><i>Lv.</i>${hero.level}</span>${starsOf(hero.star)}` +
    `<span class="hero-widget">${widget}<span class="widget-name">${widgetName}` +
    (hero.widget > 0 ? `<span class="widget-level">Lv. ${hero.widget}</span>` : '') + '</span></span></div>';
  return `<div class="hero-card ${troop}">${facts}${picture}` +
    hero.gear.map((piece, index) => gearTile(piece, GEAR_SLOTS[index].picture, troop)).join('') + '</div>';
}

// The player's own details (Roxanne, 10 Dec): time zone, birthday and languages in three columns, then the hours they
// prefer to play, on weekdays and at the weekend: the hours they can play as the wide band over 24 hours in their own
// time, their ideal hours inside it. Read from the account (time_zone, birthday, languages, preferred_times); the
// section shows only once something is set.
interface PlayTimes { can: [number, number]; ideal: [number, number] }
const INFO_ICONS = {
  zone: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7.5v4.75l3.25 2',
  birthday: 'M4 20.5h16M5.5 20.5v-6.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v6.5M5.5 16.25c1.6 1 3.2 1 4.8 0s3.2-1 4.8 0 2.4.6 3.4.2M12 12V8.75M12 6.25c.9-.85.9-1.75 0-2.75-.9 1-.9 1.9 0 2.75z',
  languages: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3.5 9h17M3.5 15h17M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9M12 3c-2.4 2.5-3.6 5.5-3.6 9s1.2 6.5 3.6 9'
};
// Each icon in the site's style, as Edit and Add: one round stroke running from the page's colour into white.
function infoItem(label: string, value: string, icon: string): string {
  const id = 'info-' + label.toLowerCase().replace(/\W+/g, '-');
  return `<div class="info-item"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" style="stop-color: var(--ally)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
    `<path d="${icon}" fill="none" stroke="url(#${id})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
    `<span><i>${label}</i><b>${escapeForPage(value)}</b></span></div>`;
}
function timesBand(label: string, times: PlayTimes | undefined): string {
  if (!times) return '';
  const span = (range: [number, number]) => `left:${range[0] / 24 * 100}%;width:${(range[1] - range[0]) / 24 * 100}%`;
  return `<div class="pt-row"><span class="pt-label">${label}</span><div class="pt-track"><i class="can" style="${span(times.can)}"></i>` +
    `<i class="ideal" style="${span(times.ideal)}"></i></div><span class="pt-hours">${halfHourText(times.ideal[0])} – ${halfHourText(times.ideal[1])}</span></div>`;
}
// The details as the account holds them, or as the form has them while editing.
export interface PersonDetails { time_zone: string | null; birthday: string | null; languages: string[] | null; preferred_times: { weekdays?: PlayTimes; weekend?: PlayTimes } | null }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// A birthday kept as 'MM-DD', shown as "14 March".
export const birthdayText = (value: string | null) => {
  const match = /^(\d\d)-(\d\d)$/.exec(value ?? '');
  return match ? `${Number(match[2])} ${MONTHS[Number(match[1]) - 1] ?? ''}`.trim() : '';
};
// The time zones as offsets from UTC, as the device gives them (Roxanne's decision: an offset only).
const ZONES = Array.from({ length: 27 }, (_, index) => index - 12).map(hours => 'UTC' + (hours === 0 ? '' : (hours > 0 ? '+' : '') + hours));
export function deviceZone(): string {
  const hours = -new Date().getTimezoneOffset() / 60;
  return 'UTC' + (hours === 0 ? '' : (hours > 0 ? '+' : '') + hours);
}
// The languages to pick from (Roxanne, 10 Dec: picked, not typed), as each language writes itself.
export const LANGUAGES = ['English', 'Română', 'Deutsch', 'Français', 'Español', 'Português', 'Italiano', 'Nederlands', 'Polski',
  'Čeština', 'Magyar', 'Ελληνικά', 'Svenska', 'Suomi', 'Dansk', 'Norsk', 'Türkçe', 'Русский', 'Українська', 'العربية',
  'हिन्दी', 'Bahasa Indonesia', 'Bahasa Melayu', 'Tiếng Việt', 'ไทย', 'Filipino', '中文', '日本語', '한국어'];
// A clock time from hours with halves: 19.5 is "19:30".
export const halfHourText = (hours: number) => `${Math.floor(hours)}:${hours % 1 ? '30' : '00'}`;

// The site's pop-up pick (as the battle planning's and the Invites' status): a button showing what is picked, and, while
// open, the list under it with a tick on what is picked. Choosing writes data-person-choose="field|value".
function sitePick(field: string, shown: string, open: boolean, choices: [string, string, boolean][], label: string, many = false): string {
  const list = open ? `<div class="bt-pick person-pick-list" role="menu">` + choices.map(([value, text, on]) =>
    `<button type="button" class="bt-opt${on ? ' on' : ''}" role="menuitem" data-person-choose="${escapeForPage(field + '|' + value)}">` +
    `<span class="bt-ow"><span>${escapeForPage(text)}</span></span>${on ? PICK_TICK : ''}</button>`).join('') + '</div>' : '';
  return `<span class="bt-pick-at person-pick${many ? ' many' : ''}"><button type="button" class="svs-field person-pick-button" data-person-pick="${field}"` +
    ` aria-label="${escapeForPage(label)}" aria-expanded="${open}">${escapeForPage(shown)}${PICK_ARROW}</button>${list}</span>`;
}
const PICK_TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PICK_ARROW = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// A range of hours as two of the site's picks, from and until, in half hours (Roxanne, 10 Dec: "I don't want to drag.
// The previous thing looked better").
const HALF_HOURS = Array.from({ length: 49 }, (_, index) => index / 2);
function hoursPicks(key: string, label: string, range: [number, number], open: string | null): string {
  const pick = (side: 0 | 1) => sitePick(`${key}.${side}`, halfHourText(range[side]), open === `${key}.${side}`,
    HALF_HOURS.map(hour => [String(hour), halfHourText(hour), hour === range[side]]), label + (side ? ' until' : ' from'));
  return `<span class="person-range"><i>${label}</i>${pick(0)}–${pick(1)}</span>`;
}

function personSection(account: Row, options: ProfileOptions): string {
  const own = options.ownAccount;
  // Edit in the title's row, with its word; while editing, Cancel and Save there in its place, as Troops does
  // (Roxanne, 10 Dec: "write cancel and save ... on the same line with edit").
  const actions = options.personEditing
    ? `<span class="edit-actions"><button type="button" class="quiet cancel" data-cancel-part="person">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
      `<button type="button" class="quiet confirm" data-player-save="person"${options.personEditing.changed ? '' : ' disabled'}>${SAVE_ICON}<span class="words">Save</span></button></span>`
    : `<button type="button" class="remind" data-player-edit="person">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`;
  // While editing, the title is plain, without the arrow, as Troops' is: a part is not folded away mid-edit.
  const title = `<h2>${own && options.personEditing ? 'Player' : foldTitle('person', 'Player')}${own ? actions : ''}</h2>`;
  if (own && options.personEditing) {
    const details = options.personEditing.values;
    const open = options.personEditing.openPick;
    const birthday = /^(\d\d)?-(\d\d)?$/.exec(details.birthday ?? options.personEditing.birthdayPart ?? '');
    const [month, day] = [birthday?.[1] ?? '', birthday?.[2] ?? ''];
    const languages = details.languages ?? [];
    const times = details.preferred_times ?? {};
    const zone = details.time_zone ?? deviceZone();
    const block = (kind: 'weekdays' | 'weekend', label: string) => `<div class="person-times"><span class="pt-label">${label}</span>` +
      hoursPicks(kind + '.can', 'Can play', times[kind]?.can ?? [18, 23], open) + hoursPicks(kind + '.ideal', 'Best', times[kind]?.ideal ?? [19, 22], open) + '</div>';
    return `<section class="person editing${closedClass(options, 'person')}">${title}<div class="person-form">` +
      `<div class="person-row"><i>Time zone</i>${sitePick('time_zone', zone, open === 'time_zone', ZONES.map(one => [one, one, one === zone]), 'Time zone')}</div>` +
      `<div class="person-row"><i>Birthday</i>` +
      sitePick('birthday.day', day ? String(Number(day)) : 'Day', open === 'birthday.day',
        Array.from({ length: 31 }, (_, index) => { const value = String(index + 1).padStart(2, '0'); return [value, String(index + 1), value === day]; }), 'Birthday day') +
      sitePick('birthday.month', month ? MONTHS[Number(month) - 1] : 'Month', open === 'birthday.month',
        MONTHS.map((name, index) => { const value = String(index + 1).padStart(2, '0'); return [value, name, value === month]; }), 'Birthday month') + '</div>' +
      `<div class="person-row"><i>Languages</i>${sitePick('languages', languages.length ? languages.join(', ') : 'Pick', open === 'languages',
        LANGUAGES.map(one => [one, one, languages.includes(one)]), 'Languages', true)}</div>` +
      `<h3>Preferred times</h3>${block('weekdays', 'Weekdays')}${block('weekend', 'Weekend')}` +
      '<small class="player-note" data-note-for="person"></small></div></section>';
  }
  const zone = account.time_zone ? String(account.time_zone) : '';
  const birthday = birthdayText(account.birthday ? String(account.birthday) : null);
  const languages = Array.isArray(account.languages) ? (account.languages as unknown[]).map(String).join(', ') : '';
  const times = (account.preferred_times ?? {}) as { weekdays?: PlayTimes; weekend?: PlayTimes };
  const empty = !zone && !birthday && !languages && !times.weekdays && !times.weekend;
  // Someone else's empty details are not shown; on their own character an empty section asks for them.
  if (empty && !own) return '';
  // Empty on their own character: the one button that adds the details, not Edit beside it too.
  if (empty) return `<section class="person${closedClass(options, 'person')}"><h2>${foldTitle('person', 'Player')}</h2><button type="button" class="remind" data-player-edit="person">` +
    `${ADD_ICON}<span><span class="words">Add your time zone, birthday, languages and play times</span></span></button></section>`;
  const info = (zone ? infoItem('Time zone', zone, INFO_ICONS.zone) : '') + (birthday ? infoItem('Birthday', birthday, INFO_ICONS.birthday) : '') +
    (languages ? infoItem('Languages', languages, INFO_ICONS.languages) : '');
  const bands = timesBand('Weekdays', times.weekdays) + timesBand('Weekend', times.weekend);
  return `<section class="person${closedClass(options, 'person')}">${title}<div class="info">${info}</div>` +
    (bands ? `<h3>Preferred times</h3>${bands}<div class="pt-scale"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>` : '') +
    '</section>';
}

// On a phone every part of the profile opens and closes from its title (Roxanne, 10 Dec), with the Arena team's arrow;
// on a computer the titles are plain.
function foldTitle(part: string, title: string): string {
  return `<button type="button" class="fold-title" data-profile-fold="${part}">${title}${CHEVRON}</button>`;
}
function closedClass(options: ProfileOptions, part: string): string {
  return options.closedParts.includes(part) ? ' closed' : '';
}

// The Arena team: a card per hero, one under another, the five places always shown. On a
// phone it opens and closes like the Labyrinth's stages (closed at first; open is null until
// the player taps it); on a computer it is always open, in the side column.
function arenaSection(game: GameRead | null, open: boolean | null): string {
  // Open until the player closes it (her, 13 Dec: "I also need to have the arena team expanded").
  const state = open === false ? ' closed' : ' open';
  const title = `<h2><button type="button" class="arena-title" data-arena-team>Arena team${CHEVRON}</button></h2>`;
  if (!game || game.heroes.length === 0) return `<section class="arena${state}">${title}<p class="nodata">The game data has no heroes for this chief.</p></section>`;
  const places: (GameHero | null)[] = [...game.heroes.slice(0, 5)];
  while (places.length < 5) places.push(null);
  return `<section class="arena${state}">${title}<div class="hero-cards">${places.map(heroCard).join('')}</div></section>`;
}

// The boards in the order of their groups (owner, 25 Nov): Research, Chief Gear and
// Charms; then Hero, Pet and Expert power (the other hero and troop boards with them);
// then Exploration, Island and the Labyrinth. Kill Count, Furnace Level and Migrant Score
// are not on the profile, and Personal Power is the header's power.
const BOARD_ORDER = ['Research Power', 'Chief Gear Power', 'Chief Charm Power', 'Hero Power', 'Hero Equip Power', 'Total Pet Power',
  'Total Expert Power', "Hero's Total Power", 'Troop Power', 'Building Power', 'Exploration Stage', 'Island Prosperity', 'The Labyrinth'];
// With more than nine boards ranked, these nine (Hero Equip Power stands in for Hero Power
// when Hero Power has no rank).
const NINE = ['Research Power', 'Chief Gear Power', 'Chief Charm Power', 'Hero Power', 'Total Pet Power', 'Total Expert Power',
  'Exploration Stage', 'Island Prosperity', 'The Labyrinth'];
const SHORT_NAMES: Record<string, string> = {
  'Total Pet Power': 'Pet Power', 'Total Expert Power': 'Expert Power', 'The Labyrinth': 'Labyrinth',
  'Exploration Stage': 'Exploration', 'Island Prosperity': 'Island'
};
const LABYRINTH_AREAS = ['Land of Heroes', 'Cave of Monsters', 'Charm Mine', 'Research Center', 'Gear Forge', 'Gaia Heart'];

// A board: its name, the place big with the value beside it, and a line that fills by how
// high the place is in the state's top 100 (Roxanne, 10 Dec, the trial's boards).
function board(name: string, value: string, rank: number | null, className = 'board'): string {
  const fill = rank ? Math.max(0.03, (101 - Math.min(rank, 100)) / 100) : 0;
  return `<div class="${className}"><span class="cap">${escapeForPage(SHORT_NAMES[name] ?? name)}</span>` +
    `<span class="line">${rank ? `<b class="place">#${rank}</b>` : ''}<span class="value">${escapeForPage(value)}</span></span>` +
    `<i class="bar" style="--fill: ${fill}"></i></div>`;
}

function boardValue(name: string, entry: BoardEntry): string {
  if (entry.label) return entry.label;
  return name.endsWith('Power') ? short(entry.value) : entry.value.toLocaleString('en-US');
}

// The Labyrinth's stages are a part of their own under the boards (owner, 25 Nov): their
// title in capitals, a little smaller than Leaderboards, with an arrow that opens and
// closes them; closed at first on a phone, open at first on a computer (open is null
// until the player taps it, and the screen decides).
function boardsSection(boards: Record<string, BoardEntry>, open: boolean | null, options: ProfileOptions): string {
  const ranked = BOARD_ORDER.filter(name => boards[name]?.rank);
  let shown: string[];
  if (ranked.length > 9) {
    const hero = ranked.includes('Hero Power') ? 'Hero Power' : 'Hero Equip Power';
    shown = NINE.map(name => name === 'Hero Power' ? hero : name).filter(name => ranked.includes(name));
  } else shown = ranked;
  const areas = LABYRINTH_AREAS.filter(name => boards[name])
    .map(name => board(name, boardValue(name, boards[name]), boards[name].rank, 'board area')).join('');
  if (shown.length === 0 && !areas) return '';
  const cells = shown.map(name => board(name, boardValue(name, boards[name]), boards[name].rank)).join('');
  const state = open === null ? '' : open ? ' open' : ' closed';
  const stages = areas ? `<section class="stages${state}"><button type="button" class="stages-title" data-labyrinth-stages>` +
    `Labyrinth stages${CHEVRON}</button><div class="areas">${areas}</div></section>` : '';
  return `<section class="boards${closedClass(options, 'boards')}"><h2>${foldTitle('boards', 'Leaderboards')}</h2>${cells ? `<div class="grid">${cells}</div>` : ''}</section>${stages}`;
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

// Another account of the person's on the photo bar: its picture, and what tapping it does
// (a main or an alt becomes the account they are on; a farm opens on its own).
export interface BarAccount { row: Row; avatar: string | null; name: string; colour: string | null }

// A move under way: the game shows the account in another alliance, and the site still
// counts it in its own until 24 hours pass or the move is confirmed. Each side is the
// game's tag (no tag for no alliance) and its state.
export interface AllianceMove { from: { tag: string | null; state: number | null }; to: { tag: string | null; state: number | null } }

export interface ProfileOptions {
  account: Row;
  game: GameRead | null;
  // The alliance the site counts the account in (a move counts after 24 hours, or once
  // confirmed); null until the site has one, when the game's alliance is shown.
  countedIn: AllianceMove['from'] | null;
  move: AllianceMove | null;
  // The state's boards for this account's ID, laid under what the game says of it.
  stateBoards: Record<string, BoardEntry>;
  alliances: Alliance[];
  homeState: number;
  now: number;
  // The person's other accounts, never the one shown.
  others: BarAccount[];
  // Another player's characters, those of the same person (her, 13 Dec: "I need to know which accounts are connected"):
  // each opens its own profile.
  linked?: { player: ProfilePlayer; kind: string }[];
  // The profile in a card (opened from a list): its own head, below.
  card?: boolean;
  // While "Edit accounts" is open: every account (the one shown too), what each is in
  // the draft, and whether anything changed.
  kindsEditing: { accounts: BarAccount[]; kinds: Record<string, string>; changed: boolean; picked: string | null; removing: string | null } | null;
  // Whether this is the person's main or an alt (a farm cannot set skill levels).
  ownAccount: boolean;
  // The foundry power on the person's own character (owner, 25 Nov): being edited (with
  // what is typed), and whether it is out of date.
  foundryEditing: { typed: string; changed: boolean } | null;
  foundryDue: boolean;
  // The Labyrinth's stages opened or closed by the player; null until they tap it.
  labyrinthOpen: boolean | null;
  // The Arena team opened or closed on a phone; null until they tap it.
  arenaOpen: boolean | null;
  // The profile's parts the player closed on a phone (Player, Troops, Leaderboards); open at first.
  closedParts: string[];
  // The Player section being edited on the person's own character: the details as the form has them, and whether
  // they differ from what is saved.
  personEditing: { values: PersonDetails; changed: boolean; openPick: string | null; birthdayPart: string | null } | null;
  skills: SkillLevels;
  skillDraft: SkillLevels;
  editingTroops: boolean;
  // While setting the skill levels, the Exalted troop tapped last (the first one until then).
  pickedTroop: TroopKind | null;
  troopsChanged: boolean;
  // Whether the skill levels are out of date: never set or not changed for over a month,
  // with one under Lvl. 3. "Update skill level" then carries a red dot.
  skillsDue: boolean;
}

export function playerProfile(options: ProfileOptions): string {
  const { account, game } = options;
  const id = String(account.in_game_id ?? '');
  const name = game?.name ?? '';
  // The alliance the account counts in; before the site has one, the game's.
  const counted = options.countedIn;
  const alliance = counted
    ? (counted.state === options.homeState ? options.alliances.find(one => one.tag === counted.tag) : undefined)
    : siteAllianceOf(game, options.alliances, options.homeState);
  const colour = allianceColour(alliance, options.alliances);
  // The tag above the logo. While a move is under way: the alliance the account counts
  // in, dimmed, an arrow, the one the game shows now, and Confirm under them.
  // The alliance's badge in the corner, its tag above its logo (her, 13 Dec: "I need ... an alliance badge ... I cannot
  // see where these people are coming from"); a transfer's move between alliances shows instead while it is under way.
  const shownTag = counted ? counted.tag ?? '' : game?.allianceTag ?? '';
  const badge = options.move ? moveBadge(options.move, id, options) : shownTag ? allianceBadge(shownTag, alliance, '') : '';
  const rank = game?.allianceRank ? `<span class="rank">${escapeForPage(game.allianceRank)}</span>` : '';
  const power = game?.power ?? null;
  // The player's power with the fist, her picture (13 Dec: "also for player's power").
  const powerLine = power ? `<div class="power"><img class="power-icon" src="${imageUrl('results/siege-power')}" alt=""><b>${short(power)}</b>${game?.powerRank ? `<span class="pr">#${game.powerRank}</span>` : ''}</div>` : '';
  const foundry = foundryLine(account, options);
  // Another state's chief is marked with the state: our alliances are only ours here.
  const elsewhere = game?.state && game.state !== options.homeState ? ` · #${game.state}` : '';
  const header = '<header class="chief">' +
    `<div class="pic">${pictureOf(game?.avatar ?? null, name)}</div>` +
    `<div class="who"><div class="name">${escapeForPage(name)}${rank}</div>` +
    `<div class="id"><span class="k">ID</span> ${escapeForPage(id)}${elsewhere}</div>${powerLine}${foundry}</div>` +
    `<div class="side">${badge}${freshLine(game, id, options.now, 'top')}</div></header>`;
  // The person's other characters, with no title (owner, 25 Nov): Edit and Add under them
  // on a phone, after the last one on a computer; with no other character, only Add.
  // Tapping a picture swaps to it. Edit opens them in place, Cancel and Save where Edit
  // and Add were.
  const addCharacter = `<button type="button" class="remind" data-add-account aria-label="Add character" title="Add character">${ADD_ICON}<span><span class="words">Add</span></span></button>`;
  const editCharacters = options.others.length ? `<button type="button" class="remind" data-edit-accounts aria-label="Edit characters" title="Edit characters">` +
    `${EDIT_ICON}<span><span class="words">Edit</span></span></button>` : '';
  const photos = options.others.length === 0 ? '' : '<nav class="accbar" aria-label="Your other characters">' + options.others.map(other => {
    const attribute = other.row.kind === 'farm' ? 'data-listed-account' : 'data-game-account';
    return `<button type="button" class="ph" ${attribute}="${escapeForPage(String(other.row.id))}" aria-label="${escapeForPage(other.name)}"` +
      ` title="${escapeForPage(other.name)}">${pictureOf(other.avatar, other.name)}</button>`;
  }).join('') + '</nav>';
  const kindWords: Record<string, string> = { main: 'Main', alt: 'Alt', farm: 'Farm' };
  const linked = options.linked?.length ? '<section class="characters linked"><div class="accgrid">' + options.linked.map(one =>
    `<div class="acc">${profileOpener(one.player, pictureOf(one.player.avatar, one.player.name || one.player.playerId), 'ph')}` +
    `<span class="acc-name" title="${escapeForPage(one.player.name)}">${escapeForPage(one.player.name || one.player.playerId)}</span>` +
    `<span class="acc-kind">${escapeForPage(kindWords[one.kind] ?? one.kind)}</span></div>`).join('') + '</div></section>' : '';
  const bar = options.kindsEditing ? accountsEditor(options.kindsEditing) : linked ? linked :
    options.ownAccount ? `<section class="characters"><div class="char-row">${photos}<div class="char-actions">${editCharacters}${addCharacter}${connectLogin()}</div></div></section>` :
    photos ? `<section class="characters">${photos}</section>` : '';
  const boards = { ...options.stateBoards, ...(game?.boards ?? {}) };
  // The body in two halves of the main columns on a computer, troops on the left, leaderboards and the Labyrinth's
  // stages on the right, and the Arena team in the side column; on a phone one under another, the Arena team after
  // the troops (Roxanne, 10 Dec).
  // In a card (her, 13 Dec 03:16): the name; under it the ID, the power and its place, and the alliance with the rank in it
  // ("DVL R4"); the alliance's logo beside those three lines, as tall as they are. No foundry power (only Hellfire
  // needs it) and no rank beside the name.
  // The person's own page gets the card's head too (her, 13 Dec 18:37); foundry power is out of the head (18:39).
  if (options.card || (options.ownAccount && !options.move)) {
    const tag = alliance?.tag ?? game?.allianceTag ?? '';
    const allyLine = tag || game?.allianceRank ? `<div class="ally-line">${tag ? `<b>${escapeForPage(tag)}</b>` : ''}${rank}</div>` : '';
    const logo = !tag ? '' : alliance?.logoFile ? `<img class="ally-logo" src="${imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, ''))}" alt="">`
      : `<span class="ally-logo none">${escapeForPage(firstLetter(tag))}</span>`;
    const cardHeader = '<header class="chief card-head">' +
      `<div class="pic">${pictureOf(game?.avatar ?? null, name)}</div>` +
      `<div class="who"><div class="name">${escapeForPage(name)}</div><div class="who-rest"><div class="who-lines">` +
      `<div class="id"><span class="k">ID</span> ${escapeForPage(id)}${elsewhere}</div>${powerLine}${allyLine}</div>${logo}</div></div></header>`;
    return cardBody(cardHeader);
  }
  return cardBody(header);
  // Foundry power out of the head (her, 13 Dec 18:39), at the end of Player on the person's own page: its own title with the
  // Foundry logo after it, the number under it with the sword, as the other values: white, close under its title (18:46, 18:49). A card has none.
  function personWithFoundry(): string {
    const person = personSection(account, options);
    if (options.card || !options.ownAccount || options.move || !person) return person;
    const block = `<h3 class="foundry-head">Foundry power<img src="${imageUrl('events/foundry')}" alt=""></h3>${foundryLine(account, options)}`;
    return person.replace(/<\/section>$/, block + '</section>');
  }
  function cardBody(head: string): string {
    return `<div class="pp"${colour ? ` style="--ally: ${escapeForPage(colour)}"` : ''}>${head}${bar}<div class="body">` +
      `<div class="half left">${personWithFoundry()}${troopsSection(options, game)}</div>${arenaSection(game, options.arenaOpen)}` +
      `<div class="half right">${boardsSection(boards, options.labyrinthOpen, options)}</div>` +
      `</div>${freshLine(game, id, options.now, 'end', options.ownAccount && !options.card ? connectLogin() : '')}</div>`;
  }
}

// Editing the characters (owner, 25 Nov: "see all characters and select which one we're
// editing"): every character's picture with its name under it; the picked
// one is ringed, and the line under them sets it: Main, Alt, Farm, or Remove, which asks
// in a pop-up first ("Are you sure you want to remove x?") and then takes the character off at once. There is always one Main:
// picking Main on another character makes the old one an Alt, and the Main itself can
// be neither changed nor removed (another character becomes the Main first). The title
// Cancel and Save for the kinds go under the line that sets them (owner, 25 Nov).
const ACCOUNT_KIND_WORDS: [string, string][] = [['main', 'Main'], ['alt', 'Alt'], ['farm', 'Farm']];

function accountsEditor(editing: NonNullable<ProfileOptions['kindsEditing']>): string {
  const kindOf = (account: BarAccount) => editing.kinds[String(account.row.id)] ?? String(account.row.kind);
  const picked = editing.accounts.find(account => String(account.row.id) === editing.picked) ?? editing.accounts[0];
  const items = editing.accounts.map(account => {
    const id = String(account.row.id);
    const isPicked = account === picked;
    return `<div class="acc${isPicked ? ' picked' : ''}"><button type="button" class="ph" data-pick-character="${escapeForPage(id)}"` +
      ` aria-pressed="${isPicked}" aria-label="${escapeForPage(account.name)}">${pictureOf(account.avatar, account.name)}</button>` +
      `<span class="acc-name" title="${escapeForPage(account.name)}">${escapeForPage(account.name)}</span></div>`;
  }).join('');
  let line = '';
  let remove = '';
  if (picked) {
    const id = String(picked.row.id);
    const kind = kindOf(picked);
    const locked = kind === 'main';
    // Main, Alt and Farm as choices, each with a round mark that fills for the picked one.
    const words = ACCOUNT_KIND_WORDS.map(([value, word]) =>
      `<button type="button" class="kind-pick${kind === value ? ' on' : ''}" role="radio" data-account-kind="${escapeForPage(id)}|${value}"` +
      ` aria-checked="${kind === value}"${locked && value !== 'main' ? ' disabled' : ''}><span class="mark"></span>${word}</button>`).join('');
    // Remove drawn like Cancel and Save, with a bin (owner, 25 Nov), on their line.
    remove = `<button type="button" class="quiet cancel remove" data-account-kind="${escapeForPage(id)}|remove"${locked ? ' disabled' : ''}>` +
      `${BIN_ICON}<span class="words">Remove</span></button>`;
    line = `<div class="kind-line"><span class="kind-name">${escapeForPage(picked.name)}</span>` +
      `<div class="kind-picks" role="radiogroup" aria-label="${escapeForPage(picked.name)}">${words}</div></div>`;
  }
  const removing = editing.accounts.find(account => String(account.row.id) === editing.removing);
  const ask = removing ? '<div class="leave-prompt" data-remove-answer="cancel"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    `<p class="leave-prompt-text">Are you sure you want to remove ${escapeForPage(removing.name)}?</p>` +
    '<div class="leave-prompt-actions"><button type="button" class="ghost-button" data-remove-answer="cancel">Cancel</button>' +
    '<button type="button" class="danger-button" data-remove-answer="remove">Remove</button></div></div></div>' : '';
  // Cancel, Remove and Save on one line under the choice (owner, 25 Nov), Cancel the
  // neutral one, since Remove is the red one here.
  const actions = `<div class="char-actions"><button type="button" class="quiet neutral" data-cancel-part="kinds">${NEUTRAL_CANCEL_ICON}<span class="words">Cancel</span></button>` +
    `${remove}<button type="button" class="quiet confirm" data-player-save="kinds"${editing.changed ? '' : ' disabled'}>${SAVE_ICON}<span class="words">Save</span></button></div>`;
  return `<section class="characters editing"><div class="accgrid">${items}</div>${line}${actions}` +
    `<small class="player-note" data-note-for="kinds"></small></section>${ask}`;
}

// The foundry power under the power, its logo first (owner, 25 Nov). On the person's own
// character: with none yet, the edit icon and "Add foundry power"; once it is there, the
// edit icon alone after it, red with a dot while it is out of date, as "Update skill
// level" is. Editing is in place: a small box where the number is, then Cancel and Save
// as icons.
function foundryLine(account: Row, options: ProfileOptions, withLogo = true): string {
  // Foundry power's own picture, the sword on the banner (her, 13 Dec).
  const logo = withLogo ? `<img src="${imageUrl('results/foundry-power')}" alt="Foundry power">` : '';
  const value = account.foundry_power ? foundryText(account.foundry_power) : '';
  if (options.ownAccount && options.foundryEditing) {
    const editing = options.foundryEditing;
    return `<div class="foundry editing">${logo}<input class="svs-field foundry-field" id="player-foundry_power" data-player-field="foundry_power"` +
      ` inputmode="numeric" autocomplete="off" aria-label="Foundry power" placeholder="Foundry power" value="${escapeForPage(editing.typed)}">` +
      `<button type="button" class="quiet cancel" data-cancel-part="foundry" aria-label="Cancel">${CANCEL_ICON}</button>` +
      `<button type="button" class="quiet confirm" data-player-save="foundry" aria-label="Save"${editing.changed ? '' : ' disabled'}>${SAVE_ICON}</button>` +
      '<small class="player-note" data-note-for="foundry_power"></small></div>';
  }
  if (options.ownAccount) {
    if (!value) return `<div class="foundry">${logo}<button type="button" class="remind add-foundry" data-player-edit="foundry">` +
      `${EDIT_ICON}<span><span class="words">Add foundry power</span></span></button></div>`;
    return `<div class="foundry">${logo}<span>${escapeForPage(value)}</span><button type="button" class="remind icon-only${options.foundryDue ? ' due' : ''}"` +
      ` data-player-edit="foundry" aria-label="Update foundry power">${options.foundryDue ? DUE_EDIT_ICON : EDIT_ICON}<span></span></button></div>`;
  }
  return value ? `<div class="foundry">${logo}<span>${escapeForPage(value)}</span></div>` : '';
}

// One alliance as a badge: its tag above its logo (or its first letter where it has none).
function allianceBadge(tag: string, alliance: Alliance | undefined, extraClass: string): string {
  if (!tag) return `<div class="badge${extraClass}"></div>`;
  const logo = alliance?.logoFile ? `<img class="logo" src="${imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, ''))}" alt="">`
    : `<span class="logo none">${escapeForPage(firstLetter(tag))}</span>`;
  return `<div class="badge${extraClass}"><span class="tag">${escapeForPage(tag)}</span>${logo}</div>`;
}

const MOVE_ARROW = '<svg class="move-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" ' +
  'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CONFIRM_MOVE_ICON = lineIcon('move-confirm-colour', 'M4.5 12.5l5 5L19.5 6.5');
const DISMISS_MOVE_ICON = lineIcon('move-dismiss-colour', 'M6 6l12 12M18 6L6 18');

// "X > Y" with Dismiss and Confirm under it: the alliance the account counts in, dimmed,
// then the one the game shows now. A side with no alliance shows a dash where its badge
// would be. Dismiss and Confirm are drawn like the troops' Cancel and Save, one under the
// other so the whole move keeps to the corner.
function moveBadge(move: AllianceMove, id: string, options: ProfileOptions): string {
  const side = (one: AllianceMove['from'], extraClass: string) => {
    const ours = one.state === options.homeState ? options.alliances.find(alliance => alliance.tag === one.tag) : undefined;
    return one.tag ? allianceBadge(one.tag, ours, extraClass) : `<div class="badge${extraClass}"><span class="logo none">–</span></div>`;
  };
  return '<div class="move">' +
    `<div class="move-pair">${side(move.from, ' was')}${MOVE_ARROW}${side(move.to, '')}</div>` +
    '<div class="move-actions">' +
    `<button type="button" class="quiet cancel" data-settle-move="dismiss|${escapeForPage(id)}">${DISMISS_MOVE_ICON}<span class="words">Dismiss</span></button>` +
    `<button type="button" class="quiet confirm" data-settle-move="confirm|${escapeForPage(id)}">${CONFIRM_MOVE_ICON}<span class="words">Confirm</span></button></div>` +
    '<small class="player-note" data-note-for="move"></small></div>';
}

// Adding an account, from "Add account" in the menu under the name (or as the page itself
// before the first one): the ID typed in the site's glass field; once it is a whole ID,
// the chief it belongs to appears under it, so the player sees it is the right one. Then
// Main, Alt or Farm, and Save.
export interface AddOptions {
  draft: Row;
  lookUp: LookUpState;
  alliances: Alliance[];
  homeState: number;
  // The very first account is the main, so it has no choice and nothing to cancel to.
  first: boolean;
  changed: boolean;
}

const ACCOUNT_KINDS: [string, string][] = [['main', 'Main'], ['alt', 'Alt'], ['farm', 'Farm']];

export function addAccountPage(options: AddOptions): string {
  const { draft, lookUp } = options;
  const id = String(draft.in_game_id ?? '');
  const found = lookUp.kind === 'found' ? lookUp.game : null;
  let answer = '';
  if (found) {
    const alliance = siteAllianceOf(found, options.alliances, options.homeState);
    const colour = allianceColour(alliance, options.alliances);
    const tag = found.allianceTag ?? '';
    answer = `<div class="found"${colour ? ` style="--ally: ${escapeForPage(colour)}"` : ''}><div class="pic">${pictureOf(found.avatar, found.name)}</div>` +
      `<div class="who"><div class="name">${escapeForPage(found.name)}</div>` +
      `<div class="id">${escapeForPage(tag)}${found.state && found.state !== options.homeState ? ` · #${found.state}` : ''}</div>` +
      (found.power ? `<div class="power"><b>${short(found.power)}</b></div>` : '') + '</div></div>';
  } else if (lookUp.kind === 'looking') answer = '<p class="add-answer">Looking for this ID in the game.</p>';
  else if (lookUp.kind === 'missing') answer = '<p class="add-answer problem">The game has no player with this ID.</p>';
  else if (lookUp.kind === 'taken') answer = '<p class="add-answer problem">This ID is already one of your characters.</p>';
  const chosen = String(draft.kind ?? 'alt');
  const kinds = found && !options.first && !linkRequest.isFor(id) ? '<div class="kind-words" role="group" aria-label="Character">' + ACCOUNT_KINDS.map(([kind, label]) =>
    `<button type="button" class="kind-word${chosen === kind ? ' selected' : ''}" data-kind-pick="${kind}" aria-pressed="${chosen === kind}">${label}</button>`).join('') + '</div>' : '';
  return '<div class="pp adding"><section class="add"><h2>Add character</h2>' +
    '<div class="add-id"><input class="info-field id-entry" id="player-in_game_id" data-player-field="in_game_id" inputmode="numeric"' +
    ` autocomplete="off" placeholder="In-game ID" aria-label="In-game ID" value="${escapeForPage(id)}">` +
    '<small class="player-note" data-note-for="in_game_id"></small></div>' + answer + kinds +
    (linkRequest.isFor(id) ? linkRequest.html(found?.name ?? '') : '') +
    '<div class="saverow">' + (options.first ? '' : '<button type="button" class="ghost-button" data-cancel-part="listed">Cancel</button>') +
    (linkRequest.isFor(id) ? '' : `<button type="button" class="primary-button save" data-player-save="listed"${found && options.changed ? '' : ' disabled'}>Save</button>`) + '</div>' +
    '</section></div>';
}

const PROFILE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/>' +
  '<path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>';
const SIGN_OUT_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>' +
  '<path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>';

const ACCOUNT_KIND_NAMES: Record<string, string> = { main: 'Main', alt: 'Alt' };

// The menu under the player's name in the top bar: their main and alts, each with its
// picture and name, the one they are on lit; Add account; their profile; for admins, the
// admin pages; and signing out.
// The menu under the name (24 Nov): no list of characters, since the photos on the profile
// swap between them, and no Edit or Add, which sit beside the characters on the profile
// (owner, 25 Nov). In her order: Admin for admins, the profile, signing out.
// Submissions (Roxanne, 27 Nov): results members sent for their R4s to approve; a red dot
// while one waits for this person.
const SUBMISSIONS_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>' +
  '<path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/></svg>';

// Install app (Roxanne, 3 Dec): between Profile and Sign out, only where the site can be installed and is not yet.
const INSTALL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/>' +
  '<path d="M12 7v7"/><path d="M9 11.5l3 3 3-3"/><path d="M10.5 18.5h3"/></svg>';

// SvS availability (Roxanne, 3 Dec): while an SvS is under way, the answer of the account the player is on, which
// opens the question to change it; a red dot while an account has not answered.
const CLOCK_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

const INBOX_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
export function accountMenu(isAdmin: boolean, submissionsDot = false, installOffered = false,
  availability: { word: string; answer: string; dot: boolean } | null = null, inboxNew = 0): string {
  const item = (attributes: string, icon: string, label: string, extra = '') =>
    `<button type="button" class="account-menu-item${extra}" role="menuitem" ${attributes}>` +
    `<span class="account-menu-plus">${icon}</span>${label}</button>`;
  return '<div class="account-menu glass" role="menu">' +
    (isAdmin ? item('data-page="admin"', GEAR, 'Admin') : '') +
    (availability ? item('data-svs-availability', CLOCK_ICON, '<span class="menu-two-lines">' + escapeForPage(availability.word) + ' availability' +
      `<small>${escapeForPage(availability.answer)}</small></span>` + (availability.dot ? '<i class="menu-dot" aria-label="Waiting"></i>' : '')) : '') +
    // The inbox: notices for the person's accounts (Roxanne, 25 Dec: "each user will have like an inbox"; "My profile is at the top").
    item('data-prep="inbox|open"', INBOX_ICON, 'Inbox' + (inboxNew ? '<i class="menu-dot" aria-label="New"></i>' : '')) +
    item('data-page="submissions"', SUBMISSIONS_ICON, 'Submissions' + (submissionsDot ? '<i class="menu-dot" aria-label="Waiting"></i>' : '')) +
    item('data-page="player"', PROFILE_ICON, 'Profile') +
    (installOffered ? item('data-install-app', INSTALL_ICON, 'Install app') : '') +
    item('data-sign-out', SIGN_OUT_ICON, 'Sign out', ' danger') + '</div>';
}

// "Save for which accounts?" (24 Nov): asked when an event's answer is saved by a player
// with alts, listing the main and the alts (farms do not answer). Each one is ticked on
// its own, so the answer can go to one account or several at once; nothing is ticked at
// first, so no account is answered for by accident, and Save stays dimmed until one is.
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor"' +
  ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function accountQuestion(accounts: BarAccount[]): string {
  const choices = accounts.map(account =>
    // Drawn as the menu drew its accounts: picture, then Main or Alt over the name.
    `<button type="button" class="account-choice" data-save-for="${escapeForPage(String(account.row.id))}" aria-pressed="false">` +
    `<span class="choice-pic">${pictureOf(account.avatar, account.name)}</span>` +
    `<span class="account-choice-text"><span class="account-choice-kind">${ACCOUNT_KIND_NAMES[String(account.row.kind)] ?? ''}</span>` +
    `<span class="account-choice-name">${escapeForPage(account.name)}</span></span><span class="save-for-tick">${TICK}</span></button>`).join('');
  return '<div class="leave-prompt" data-save-for="cancel"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    '<p class="leave-prompt-text">Save for which characters?</p>' +
    `<div class="save-for-list">${choices}</div>` +
    '<div class="leave-prompt-actions"><button type="button" class="ghost-button" data-save-for="cancel">Cancel</button>' +
    '<button type="button" class="primary-button" data-save-for="save" disabled>Save</button></div></div></div>';
}

// The sizes the page sets once it is drawn: the leaderboard names and the lines under the heroes each at
// one size small enough to fit their columns; a long name smaller until it fits.
export function fitPlayerPage(root: ParentNode = document): void {
  for (const name of Array.from(root.querySelectorAll<HTMLElement>('.pp .who .name'))) {
    name.style.fontSize = '';
    let size = parseFloat(getComputedStyle(name).fontSize);
    while (name.scrollWidth > name.clientWidth + 0.5 && size > 9) { size -= 0.25; name.style.fontSize = size + 'px'; }
  }
  // On a phone a hero's name shares its row with the stars: a long one steps down in size until it fits, never cut.
  for (const name of Array.from(root.querySelectorAll<HTMLElement>('.pp .hero-card .hero-name'))) {
    name.style.fontSize = '';
    if (window.innerWidth >= 1000 && !name.closest('.in-card')) continue;
    let size = parseFloat(getComputedStyle(name).fontSize);
    while (name.scrollWidth > name.clientWidth + 0.5 && size > 11) { size -= 0.5; name.style.fontSize = size + 'px'; }
  }
  // A board's name takes two lines where it needs them, never shrunk (Roxanne, 10 Dec: "I would just write it on 2
  // lines"); the names of a row share their lines (player-profile.css, subgrid), so nothing moves.
  for (const one of Array.from(root.querySelectorAll<HTMLElement>('.pp .grid .board .cap'))) one.style.fontSize = '';
  // On a phone the lines beside the badge keep clear of it by its own width and a gap,
  // and "Add foundry power" steps down in size until it fits its line, never cut.
  if (window.innerWidth < 1000) {
    for (const page of Array.from(root.querySelectorAll<HTMLElement>('.pp'))) {
      const side = page.querySelector<HTMLElement>('.chief .side');
      if (side && !page.querySelector('.move')) page.style.setProperty('--badge-room', Math.ceil(side.getBoundingClientRect().width + 12) + 'px');
      else page.style.removeProperty('--badge-room');
      const line = page.querySelector<HTMLElement>('.chief .foundry');
      const words = line?.querySelector<HTMLElement>('.add-foundry');
      if (line && words) {
        words.style.fontSize = '';
        let size = parseFloat(getComputedStyle(words).fontSize);
        while (line.scrollWidth > line.clientWidth + 0.5 && size > 10) { size -= 0.25; words.style.fontSize = size + 'px'; }
      }
    }
  }
  // On a phone the alliance badge sits with its foot on the foundry line (owner, 25 Nov):
  // the text is centred on the picture, so the badge is raised by the space under the text.
  for (const page of Array.from(root.querySelectorAll<HTMLElement>('.pp'))) {
    const who = page.querySelector<HTMLElement>('.chief .who');
    if (who) page.style.setProperty('--who-height', who.offsetHeight + 'px');
  }
}
