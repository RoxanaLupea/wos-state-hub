// The fortress board, one phase at a time, and the season's reward matrices,
// alliances down and reward items across.
import './fortress.css';
import './pages.css';
import { fortRewardOf, isBuffItem, itemLabel, itemName, itemShortName } from '../data/catalog.ts';
import { PIN_ICON } from './edit-forms.ts';
import { CANCEL_ICON } from './data-table.ts';
import { ADD_ICON } from './invite-row.ts';
import type { FortReward } from '../data/catalog.ts';
import { allianceById, allianceGroups, inAllianceOrder } from '../data/alliances.ts';
import {
  FORT_NAMES, FORT_PHASES, SHARED_WITH_STATE, battleDayOf, creditedAllianceId,
  isStronghold
} from '../calendar/fort-season.ts';
import { shortDayText } from './day-names.ts';
import { escapeForPage } from './escape.ts';
import { rewardAmount } from './reward-amount.ts';
import { imageUrl, itemImageUrl } from './event-icon.ts';
import { gameName, type FoundPlayer } from './player-search.ts';
import { pictureOf } from './player-profile.ts';
import { colorWithAlpha, hexToRgb } from './colors.ts';
import type { FortAssignment, RallyLead } from '../data/forts.ts';
import type { Alliance } from '../data/alliances.ts';

// An academy flies a paler version of its main alliance's colours, so the two read as
// one family without being mistaken for each other.
function mixWithWhite(hex: string, amount: number): string {
  const rgb = hexToRgb(hex);
  const blend = (channel: number) => Math.round(channel + (255 - channel) * amount);
  return '#' + [blend(rgb.red), blend(rgb.green), blend(rgb.blue)]
    .map(channel => channel.toString(16).padStart(2, '0')).join('');
}

// A colour taken a share of the way to the panels' dark, so it reads fainter on them.
function mixWithDark(hex: string, amount: number): string {
  const rgb = hexToRgb(hex), dark = hexToRgb('#232637');
  const blend = (channel: number, to: number) => Math.round(channel + (to - channel) * amount);
  return '#' + [blend(rgb.red, dark.red), blend(rgb.green, dark.green), blend(rgb.blue, dark.blue)]
    .map(channel => channel.toString(16).padStart(2, '0')).join('');
}

export function bannerStyle(alliance: Alliance): string {
  // A place (1ST, 1st, EX1 ...) is drawn in its own colour, the one its lines have (placeColour).
  const main = alliance.mainAllianceId && !alliance.id.startsWith('@') ? allianceById(alliance.mainAllianceId) : undefined;
  const owner = main ?? alliance;
  const base = main
    ? mixWithWhite(owner.baseColor ?? '#6F9BE6', 0.4)
    : owner.baseColor ?? '#6F9BE6';
  // A place's tag in its line's colour exactly, solid, not the faded fill of an alliance's tag (her, 17 Dec 00:00:
  // "why ... are they using the colors of the lowercase ... instead of using the bright color from the uppercase").
  if (alliance.id.startsWith('@')) return `--banner-base:${base};--banner-fill:${base};--banner-edge:${base}`;
  return bannerStyleOf(base);
}

// The colour a holder's tag is drawn in: a place's own colour, an academy its main's made lighter, else its own.
export function tagColour(alliance: Alliance): string {
  const main = alliance.mainAllianceId && !alliance.id.startsWith('@') ? allianceById(alliance.mainAllianceId) : undefined;
  return main ? mixWithWhite(main.baseColor ?? '#6F9BE6', 0.4) : alliance.baseColor ?? '#6F9BE6';
}

function bannerStyleOf(base: string): string {
  return `--banner-base:${base};` +
    `--banner-fill:linear-gradient(90deg,${colorWithAlpha(base, 0.8)} 0%,` +
    `${colorWithAlpha(mixWithWhite(base, 0.18), 0.68)} 40%,` +
    `${colorWithAlpha(mixWithWhite(base, 0.34), 0.58)} 100%);` +
    `--banner-edge:${colorWithAlpha(mixWithWhite(base, 0.18), 0.55)}`;
}

const TILE_COLORS = ['grey', 'green', 'blue', 'purple', 'orange'];

// A fort reward's picture with its name, which comes up under the picture on hover or a tap (fortress.css).
function namedReward(reward: FortReward, nameClass: string): string {
  return `<span class="fort-reward">${drawnReward(reward)}` +
    `<span class="${nameClass}">${escapeForPage(itemName(reward.itemId))}</span></span>`;
}

// A reward in its coloured tile with its picture and amount, as in the game.
export function drawnReward(reward: FortReward): string {
  const tile = TILE_COLORS.includes(reward.tile) ? reward.tile : 'none';
  const label = itemLabel(reward.itemId);
  return `<span class="reward-tile tile-${tile}" title="${escapeForPage(itemName(reward.itemId))}">` +
    `<img src="${escapeForPage(itemImageUrl(reward.itemId))}" alt="" loading="lazy">` +
    (label ? `<span class="tile-top">${escapeForPage(label)}</span>` : '') +
    `<span class="tile-qty">${escapeForPage(rewardAmount(reward.quantity))}</span></span>`;
}

// The lookup the crediting rule needs: which alliance an academy belongs to, or the one an alliance taking forts
// is linked to (her, 16 Dec: COW and KOT for TOP, GAL and FG1 for DVL).
function mainAllianceIdOf(allianceId: string): string | null {
  const alliance = allianceById(allianceId);
  return alliance ? alliance.mainAllianceId ?? alliance.connectedToId ?? alliance.id : null;
}

export interface FortressBoardOptions {
  season: number;
  phase: number;
  battleDay: number;
  // This phase's holders only.
  assignments: FortAssignment[];
  // The phase before's holders, to show which buildings changed hands; empty when
  // there is no phase before to compare with.
  previousAssignments: FortAssignment[];
  // False for a guest: the rewards only, with no alliance slot under them (Roxanne, 7 Dec).
  showsAlliances: boolean;
  // The phase being played: the pin marks its card, at the left end of the line under the title (Roxanne, 7 Dec: "we
  // will have the pin only on the current card, not a button").
  isPlayedPhase: boolean;
  // Its days, from registration to the battle: "Tue 1 – Fri 4 Dec".
  weekText: string;
  // A phase beside the one picked (a computer shows three): smaller and quieter, and its title opens it.
  isSide: boolean;
  // Who holds each fort is put in on the card itself (her, 26 Dec: "Give me the edit"), or null to look only.
  editing: InPlaceEditing | null;
  // Edit, or Cancel and Save, at the ends of the card's head; '' for those who cannot edit and on the side cards.
  actions: string;
}

const STEP_LEFT = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
const STEP_RIGHT = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

// In place, for state managers with the pencil on. Two ways are drawn so the owner can
// pick one: 'paint' puts the alliances above the cards as a palette, one is picked and
// every card tapped takes it; 'chips' opens the alliances on the tapped card itself.
// Who a reward counts for (the holder, the state, or another alliance) is picked the
// same way, as a second, smaller row of choices.
export interface InPlaceEditing {
  season: number;
  // Every alliance, those that left too: she decides who holds what (her, 16 Dec).
  alliances: Alliance[];
  // The season's first battle day, for the phases' days.
  seasonStart: number;
  style: 'paint' | 'chips';
  // Paint: the choice picked in the palette, as "holder|<alliance id or empty>" or
  // "credit|<'' for the holder, 'shared', or an alliance id>".
  brush: string;
  // Chips: the card whose choices are open, as "<season>|<phase>|<fort>".
  openPlace: string;
  // Admins: Add alliance under the tags, for one the site does not know yet (her, 26 Dec: "an alliance i haven't heard of
  // is holding a fort"); 'typing' while its tag is typed.
  addAlliance?: 'closed' | 'typing';
}

// One choice, drawn as the alliance's own label so the choices look like the result.
export function choiceChip(choice: string, label: string, alliance: Alliance | undefined, isOn: boolean, attribute: string): string {
  return `<button type="button" class="fort-choice${alliance ? ' held' : ''}${isOn ? ' on' : ''}" ${attribute}="${escapeForPage(choice)}"` +
    (alliance ? ` style="${bannerStyle(alliance)}"` : '') + `>${escapeForPage(label)}</button>`;
}

// Add alliance in a fort's choices, as Leads has it: the button, then in its place a box for the tag with Cancel and Add.
// The alliances written the same but for their capitals show beside the box as it is typed, so one is not added twice.
function addAllianceRow(editing: InPlaceEditing): string {
  if (!editing.addAlliance) return '';
  if (editing.addAlliance === 'closed') {
    return `<div class="fort-add-alliance"><button type="button" class="edit-button" data-fort-add="open">${ADD_ICON}` +
      '<span><span class="words">Add alliance</span></span></button></div>';
  }
  return '<div class="fort-add-alliance typing">' +
    '<input type="text" class="text-input fort-add-tag" maxlength="4" placeholder="Alliance tag" aria-label="Alliance tag" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<span class="fort-add-matches"></span>' +
    `<button type="button" class="quiet-word cancel" data-fort-add="cancel">${CANCEL_ICON}<span class="words">Cancel</span></button>` +
    `<button type="button" class="edit-button" data-fort-add="add" disabled>${ADD_ICON}<span><span class="words">Add</span></span></button></div>`;
}

function choiceRows(editing: InPlaceEditing, attribute: string, isOn: (choice: string) => boolean): string {
  const sorted = inAllianceOrder(editing.alliances);
  // The site's alliance order (11 Dec), a row per group (allianceGroups); "—" (nobody) closes the last row.
  const chips = (list: Alliance[]) => list.map(alliance =>
    choiceChip('holder|' + alliance.id, alliance.tag, alliance, isOn('holder|' + alliance.id), attribute)).join('');
  // Two rows (her, 16 Dec): the main four, with the state alliance as this is a battle event, then their academies
  // and "—" (nobody). Every other alliance (linked ones, those that left) waits under More, with a search.
  const [states, mains, academies, others, extras] = allianceGroups(sorted, true);
  const picked = others.find(alliance => isOn('holder|' + alliance.id));
  const more = others.length
    ? `<details class="fort-more"${picked ? ' open' : ''}><summary class="fort-choice">More</summary>` +
      `<div class="fort-more-list"><input type="search" class="fort-more-search" placeholder="Search" aria-label="Search alliances">` +
      `<div class="fort-choices-row">${chips(others)}</div></div></details>` : '';
  const holders = `<div class="fort-choices-row">${chips([...states, ...mains])}</div>` +
    `<div class="fort-choices-row">${chips(academies)}${choiceChip('holder|', '—', undefined, isOn('holder|'), attribute)}</div>` +
    (extras.length ? `<div class="fort-choices-row">${chips(extras)}</div>` : '') + more;
  // A reward counts for the holder unless it is given to someone else, so only the
  // others are offered; giving it to the same one again gives it back to the holder.
  const credits = choiceChip('credit|' + SHARED_WITH_STATE, 'state', undefined, isOn('credit|' + SHARED_WITH_STATE), attribute) +
    sorted.filter(alliance => !alliance.mainAllianceId && !alliance.connectedToId && !alliance.id.startsWith('@EXTRA'))
      .map(alliance => choiceChip('credit|' + alliance.id, alliance.tag, undefined, isOn('credit|' + alliance.id), attribute)).join('');
  return `<div class="fort-choices holders">${holders}</div>` + addAllianceRow(editing) +
    `<div class="fort-choices credits"><span>Reward for</span>${credits}</div>`;
}

// The palette above the cards, for painting.
function paintPalette(editing: InPlaceEditing | null): string {
  if (!editing || editing.style !== 'paint') return '';
  return `<div class="fort-palette">${choiceRows(editing, 'data-fort-brush', choice => choice === editing.brush)}</div>`;
}

// A card or cell while planning: tapping it paints the picked choice on it, or opens
// its choices on it.
function editingAttributes(editing: InPlaceEditing | null, phase: number, fort: string): string {
  if (!editing) return '';
  return ` data-fort-tap="${escapeForPage(editing.season + '|' + phase + '|' + fort)}" role="button" tabindex="0"`;
}

function openChoices(editing: InPlaceEditing | null, phase: number, fort: string, one: FortAssignment | undefined): string {
  if (!editing || editing.style !== 'chips' || editing.openPlace !== editing.season + '|' + phase + '|' + fort) return '';
  return `<div class="fort-card-choices">${choiceRows(editing, 'data-fort-choose', choice =>
    choice === 'holder|' + (one?.allianceId ?? '') || (Boolean(one) && choice === 'credit|' + (one?.creditedTo ?? '')))}</div>`;
}

// The season and phase on screen in the middle, the arrows to the other phases at the
// edges. Board and Planning share it, so both stay on the same phase.
export function phaseHead(
  season: number, phase: number, battleDay: number, isPlayedPhase: boolean, pencil: string
): string {
  return '<div class="fort-board-head">' +
    `<button type="button" class="icon-button fort-step" data-fortress-step="-1" aria-label="Previous phase">${STEP_LEFT}</button>` +
    `<div class="fort-board-title${isPlayedPhase ? ' now' : ''}">` +
    `<strong>Season ${season} · Phase ${phase}${pencil}</strong>` +
    `<span>${escapeForPage(shortDayText(battleDay))}</span></div>` +
    `<button type="button" class="icon-button fort-step" data-fortress-step="1" aria-label="Next phase">${STEP_RIGHT}</button>` +
    '</div>';
}

// The phase being played; Edit puts in who holds each fort (her, 26 Dec), planning a season is on Season:
// "Season N • Phase N" under the tabs, over every fortress, four to a line, and the
// strongholds on a line of their own. A building shows
// the game's name for the fort, its reward in its tile with the amount and the reward's
// name on two lines, and the alliance that holds it, an academy as itself (Roxanne, 9 Dec:
// "main is 1ST and academy is 1st").
export function fortressBoard(options: FortressBoardOptions): string {
  const mainHolderOf = (assignments: FortAssignment[]) => {
    const holders = new Map<string, Alliance>();
    for (const one of assignments) {
      const holder = allianceById(one.allianceId);
      if (holder) holders.set(one.fort, holder);
    }
    return holders;
  };
  const holders = mainHolderOf(options.assignments);
  const showsAlliances = options.showsAlliances || Boolean(options.editing);
  const previousHolders = mainHolderOf(options.previousAssignments);
  const comparing = options.previousAssignments.length > 0;

  // A building: its short name above ("Fort 1", "SH 1"), its reward in the game's own
  // tile, and the alliance that takes it under. When the building changed hands since
  // the phase before, the alliance that held it then sits before the one now.
  const spot = (fort: string) => {
    const main = holders.get(fort);
    const before = previousHolders.get(fort);
    // A fort not filled in yet, in this phase or the one before, is not a change of hands (her, 26 Dec: the season is
    // put in after each battle).
    const changed = comparing && Boolean(before && main) && before?.id !== main?.id;
    const reward = fortRewardOf(fort, options.phase, options.battleDay);
    const shortName = (isStronghold(fort) ? 'SH ' : 'Fort ') + fort.replace(/^\D+/, '');
    const tag = `<span class="fort-spot-tag${main ? ' held' : ''}"` +
      (main ? ` style="${bannerStyle(main)}"` : '') + `>${escapeForPage(main ? main.tag : '—')}</span>`;
    const was = `<span class="fort-spot-tag was${before ? ' held' : ''}"` +
      (before ? ` style="${bannerStyle(before)}"` : '') + `>${escapeForPage(before ? before.tag : '—')}</span>`;
    return `<article class="fort-spot${changed ? ' changed' : ''}${showsAlliances ? '' : ' no-alliance'}${options.editing ? ' editable' : ''}"` +
      `${editingAttributes(options.editing, options.phase, fort)}>` +
      `<span class="fort-spot-name">${escapeForPage(shortName)}</span>` +
      (reward ? namedReward(reward, 'fort-spot-reward') : '') +
      (!showsAlliances ? ''
        : changed ? `<span class="fort-spot-holders">${was}<span class="fort-spot-arrow">›</span>${tag}</span>` : tag) +
      openChoices(options.editing, options.phase, fort, options.assignments.find(one => one.fort === fort)) +
      '</article>';
  };

  const forts = FORT_NAMES.filter(fort => !isStronghold(fort)).map(spot).join('');
  const strongholds = FORT_NAMES.filter(isStronghold).map(spot).join('');

  // Season and phase inside the card, the phase in the section's colour, its days under them (Roxanne, 7 Dec).
  const title = `<span class="fort-phase-text"><span>Season ${options.season} · <span class="fort-phase-word">` +
    `Phase ${options.phase}</span></span><small>${escapeForPage(options.weekText)}</small></span>`;
  return '<section class="fort-board">' +
    '<h2 class="fort-phase-title">' + (options.isPlayedPhase && !options.editing ? `<span class="fort-phase-pin">${PIN_ICON}</span>` : '') +
    (options.isSide ? `<button type="button" class="fort-phase-open" data-fortress-phase-day="${options.battleDay}">${title}</button>`
      : title) + options.actions + '</h2>' +
    '<hr class="fort-spots-line">' +
    `<div class="fort-spots">${forts}</div>` +
    '<hr class="fort-spots-line">' +
    `<div class="fort-spots strongholds">${strongholds}</div>` +
    '</section>';
}

export interface SeasonTableOptions {
  // While planning, over both sides: the drafts and a plan's places (planPlaces), so the Season panels and the totals
  // drop together (Roxanne, 8 Dec: "I need the totals to also be lower, like the whole thing to drop lower").
  // While planning with a draft open: the places' pickers, shown under the totals (her, 16 Dec 22:21).
  places?: string;
  // The order of the alliances in the Fort and SH totals, set with the arrows while a draft is open (her, 16 Dec 22:21:
  // "let me order the alliances in the fort/sh list"); the site's order for those not in it.
  totalsOrder?: string[];
  ordersTotals?: boolean;
  // Under the totals: the season's SvS preparation ranking of the 4 main alliances (her, 16 Dec 23:31).
  prepRanking?: string;
  // The season as lines (SeasonLines) beside it: first while planning, last otherwise.
  showsLines?: boolean;
  linesFirst?: boolean;
  // The season table drawn as the lines instead of each cell's reward and alliance (her, 17 Dec 02:59: a switch "between
  // the alliance and rewards to the bar view", when not editing).
  asBars?: boolean;
  // Not editing, a planner's side (her, 17 Dec 03:06): the ranking, the Fort and SH totals, then the forts per phase.
  rankingFirst?: boolean;
  seasonNumber: number;
  seasonStart: number;
  // This season's holders only.
  assignments: FortAssignment[];
  // The phase being played, when it is in this season; marked so the eye lands on it.
  playedPhase: number | null;
  pencil: string;
  editing: InPlaceEditing | null;
  // False for a guest: the rewards only, with no alliance slot under them (Roxanne, 7 Dec).
  showsAlliances: boolean;
  // The way back to the season being played, on a phone (wayBackTab), or ''.
  wayBack?: string;
}

// The whole season at once, laid out the way the sheet is: every fort down the side,
// every phase across the top, and in each cell the reward and the alliance it counts
// for. This is where a season is planned: with the pencil on, a state manager picks in
// each cell who takes that fort in that phase.
// "Fri 30 Oct" with the weekday apart, so a phone can leave it out of a narrow column.
function weekdayAndDate(dayText: string): string {
  const space = dayText.indexOf(' ');
  return `<i>${escapeForPage(dayText.slice(0, space + 1))}</i>${escapeForPage(dayText.slice(space + 1))}`;
}

// Who holds each building in each phase, by "fort|phase".
function holdersOf(assignments: FortAssignment[]): Map<string, FortAssignment> {
  const held = new Map<string, FortAssignment>();
  for (const one of assignments) held.set(one.fort + '|' + one.phase, one);
  return held;
}

// One building in one phase, drawn as on the Phase page: its reward tile, the reward's name on a computer, and the
// alliance under it, nothing else (Roxanne, 7 Dec: the "for the state" label was made up). The same cell on the phone's
// Season and the computer's Season and Rewards page.
function seasonCell(options: SeasonTableOptions, held: Map<string, FortAssignment>, fort: string, phase: number): string {
  const isNow = phase === options.playedPhase;
  const one = held.get(fort + '|' + phase);
  const holder = one ? allianceById(one.allianceId) : undefined;
  // A building reads as whoever holds it, an academy as itself (1st, dvl), never as its main alliance (Roxanne, 9 Dec:
  // "didn't we say main is 1ST and academy is 1st?"); only the totals count an academy for its main.
  const main = holder;
  const reward = fortRewardOf(fort, phase, battleDayOf(options.seasonStart, phase));
  return `<td class="${isNow ? 'now' : ''}">` +
    `<div class="fort-spot${options.editing ? ' editable' : ''}"` + editingAttributes(options.editing, phase, fort) + '>' +
    (reward ? namedReward(reward, 'fort-spot-reward') : '') +
    (options.showsAlliances ? `<span class="fort-spot-tag${main ? ' held' : ''}"` +
      (main ? ` style="${bannerStyle(main)}"` : '') + `>${escapeForPage(main ? main.tag : '—')}</span>` : '') +
    openChoices(options.editing, phase, fort, one) +
    '</div></td>';
}

export function seasonTable(options: SeasonTableOptions): string {
  const held = holdersOf(options.assignments);
  const phases = Array.from({ length: FORT_PHASES }, (_, index) => index + 1);
  const isNow = (phase: number) => phase === options.playedPhase;

  // Each phase opens on the Phase page when tapped.
  const headings = phases.map(phase =>
    `<th class="${isNow(phase) ? 'now' : ''}">` +
    `<button type="button" class="fort-phase-open" data-fortress-phase-day="${battleDayOf(options.seasonStart, phase)}">` +
    `<span>Phase</span> ${phase}` +
    `<small>${weekdayAndDate(shortDayText(battleDayOf(options.seasonStart, phase)))}</small></button></th>`).join('');

  const cell = (fort: string, phase: number) => seasonCell(options, held, fort, phase);
  const bars = options.asBars ? new SeasonLines(options.assignments) : null;
  const row = (fort: string) =>
    `<tr><th class="fort-row-name">${escapeForPage((isStronghold(fort) ? 'SH ' : 'Fort ') + fort.replace(/^\D+/, ''))}</th>` +
    (bars ? bars.cellsOf(fort) : phases.map(phase => cell(fort, phase)).join('')) + '</tr>';
  // The purple line of the Phase page, across the whole table.
  const line = `<tr class="fort-grid-line"><td colspan="${FORT_PHASES + 1}"><hr class="fort-spots-line"></td></tr>`;

  const lastBattleDay = battleDayOf(options.seasonStart, FORT_PHASES);
  return `<section class="fort-board fort-season${bars ? ' as-bars' : ''}">` +
    // The Season tab names the season, so no title row: the dates and Edit, and a swipe changes the season, as on
    // Phase (Roxanne, 10 Dec: "We're displaying the season at the top, so no need for the season thingy").
    '<div class="fort-season-head">' +
    `<span class="fort-season-days">${escapeForPage(shortDayText(options.seasonStart) + ' – ' + shortDayText(lastBattleDay))}</span>` +
    options.pencil +
    '</div>' + (options.wayBack ?? '') + paintPalette(options.editing) +
    '<table class="fort-grid">' +
    `<thead><tr><th></th>${headings}</tr></thead>` +
    '<tbody>' + line + FORT_NAMES.filter(fort => !isStronghold(fort)).map(row).join('') +
    line + FORT_NAMES.filter(isStronghold).map(row).join('') + '</tbody></table></section>';
}

// How many of each reward item an alliance wins across the season. Academies count
// toward their main alliance.
interface MatrixRow {
  alliance: Alliance;
  counts: Map<string, number>;
}

interface Matrix {
  items: string[];
  // Each item as a fort pays it, for its tile and amount.
  rewards: Map<string, FortReward>;
  rows: MatrixRow[];
}

function buildMatrix(
  assignments: FortAssignment[],
  seasonStart: number,
  wantsStrongholds: boolean
): Matrix {
  const items: string[] = [];
  const rewards = new Map<string, FortReward>();
  const byAlliance = new Map<string, MatrixRow>();

  for (const one of assignments) {
    if (isStronghold(one.fort) !== wantsStrongholds) continue;
    if (!allianceById(one.allianceId)) continue;
    // The reward counts for whoever it is credited to, which is the holder's main
    // alliance unless the plan says otherwise. A shell credits it elsewhere, and a
    // shared fort gives it to the whole state.
    const creditedId = creditedAllianceId(one, mainAllianceIdOf);
    const credited = creditedId === SHARED_WITH_STATE
      ? { id: SHARED_WITH_STATE, name: 'Shared with the state', tag: 'State',
          mainAllianceId: null, baseColor: null, secondColor: null, accentColor: null, logoFile: null, sortOrder: 999 } as Alliance
      : allianceById(creditedId);
    if (!credited) continue;

    let row = byAlliance.get(credited.id);
    if (!row) {
      row = { alliance: credited, counts: new Map() };
      byAlliance.set(credited.id, row);
    }

    const reward = fortRewardOf(one.fort, one.phase, battleDayOf(seasonStart, one.phase));
    if (!reward) continue;
    if (!items.includes(reward.itemId)) items.push(reward.itemId);
    rewards.set(reward.itemId, reward);
    row.counts.set(reward.itemId, (row.counts.get(reward.itemId) ?? 0) + 1);
  }

  const rows = inAllianceOrder([...byAlliance.values()], row => row.alliance);
  return { items, rewards, rows };
}

// The column heads (each reward in its tile, with the amount one fort pays) and the rows (each alliance's count of
// each reward) of one season matrix.
const ORDER_UP = '<svg viewBox="0 0 14 9" aria-hidden="true"><path d="M1.5 7.5L7 2l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ORDER_DOWN = '<svg viewBox="0 0 14 9" aria-hidden="true"><path d="M1.5 1.5L7 7l5.5-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function matrixParts(built: Matrix, ordering = false): { headings: string; rows: string } {
  const headings = built.items.map(itemId => {
    const reward = built.rewards.get(itemId);
    return '<th>' +
      (reward ? namedReward(reward, 'reward-name') : '') + '</th>';
  }).join('');

  const rows = built.rows.map(row => {
    const cells = built.items.map(itemId => {
      const count = row.counts.get(itemId) ?? 0;
      return `<td class="${count ? '' : 'zero'}">${count}</td>`;
    }).join('');
    // While a draft is open, arrows move the alliance up or down (as the Championship's ranking rows).
    const arrows = ordering
      ? `<span class="fp-order"><button type="button" data-fort-order="${escapeForPage(row.alliance.id + '|-1')}" aria-label="Move up">${ORDER_UP}</button>` +
        `<button type="button" data-fort-order="${escapeForPage(row.alliance.id + '|1')}" aria-label="Move down">${ORDER_DOWN}</button></span>` : '';
    return `<tr data-order-alliance="${escapeForPage(row.alliance.id)}"><td class="alliance-name">${arrows}${escapeForPage(row.alliance.tag)}</td>` +
      `${cells}</tr>`;
  }).join('');
  return { headings, rows };
}

function matrixTable(title: string, what: string, built: Matrix): string {
  if (!built.rows.length) {
    return `<section class="admin-section"><h2>${escapeForPage(title)}</h2>` +
      `<span class="admin-item-meta">No ${what} are assigned for this season yet.</span></section>`;
  }
  const { headings, rows } = matrixParts(built);
  return `<section class="admin-section"><h2>${escapeForPage(title)}</h2>` +
    '<div class="reward-matrix-wrap"><table class="reward-matrix">' +
    `<thead><tr><th class="alliance-column">Alliance</th>${headings}</tr></thead>` +
    `<tbody>${rows}</tbody></table></div></section>`;
}

// One season total as a panel (Fort in purple, SH in gold): the alliances down the side, a column per reward, in the
// plan's order.
function totalsPanelOf(kind: string, corner: string, built: Matrix, order: string[], ordering: boolean): string {
  if (!built.rows.length) return '';
  const placeOf = (id: string) => order.includes(id) ? order.indexOf(id) : order.length;
  built.rows.sort((one, other) => placeOf(one.alliance.id) - placeOf(other.alliance.id));
  const { headings: rewardHeads, rows } = matrixParts(built, ordering);
  return `<section class="fp ${kind}"><table class="reward-matrix"><colgroup><col class="fp-tag-column">` +
    '<col>'.repeat(built.items.length) + '</colgroup>' +
    `<thead><tr><th class="alliance-column">${corner}</th>${rewardHeads}</tr></thead><tbody>${rows}</tbody></table></section>`;
}

// On a phone, under the season, the same panels as beside it on a computer (her, 17 Dec 00:30: "I need to see these on
// the phone too ... the phone is just like stuck in the version we had 1 million years ago"): the Fort and SH totals,
// the SvS prep points and the lines.
export function phoneSeasonPanels(assignments: FortAssignment[], seasonStart: number, prepRanking: string, linesFirst: boolean,
  showsLines = true, rankingFirst = false, order: string[] = []): string {
  const seasonLines = new SeasonLines(assignments);
  // A planner's lines only while editing; not editing, the switch draws the season itself as lines (her, 17 Dec 02:59).
  const lines = showsLines ? seasonLines.markup() + seasonLines.countsMarkup(order) : '';
  const totals = totalsPanelOf('purple', 'Fort', buildMatrix(assignments, seasonStart, false), order, false) +
    totalsPanelOf('gold', 'SH', buildMatrix(assignments, seasonStart, true), order, false);
  // Not editing, a planner's: the ranking, the totals, the forts per phase (her, 17 Dec 03:06), as on a computer.
  if (rankingFirst) return '<div class="fp-side totals phone-totals">' + prepRanking + totals + seasonLines.countsMarkup(order) + '</div>';
  // While planning the lines come first, as beside the season on a computer.
  return '<div class="fp-side totals phone-totals">' + (linesFirst ? lines : '') + totals +
    prepRanking + (linesFirst ? '' : lines) + '</div>';
}

// The season's reward totals as tables, under the season on a phone (Roxanne, 7 Dec: Season and Rewards are one tab,
// "displayed one and then the other").
export function seasonTotalsTables(assignments: FortAssignment[], seasonStart: number, prepRanking = ''): string {
  return '<div class="fort-totals">' +
    matrixTable('Fortress rewards', 'fortresses', buildMatrix(assignments, seasonStart, false)) +
    matrixTable('Stronghold rewards', 'strongholds', buildMatrix(assignments, seasonStart, true)) +
    (prepRanking ? `<section class="admin-section"><h2>SvS preparation</h2>${prepRanking}</section>` : '') + '</div>';
}


// Fortress Season and Rewards as one page on a computer (Roxanne, 7 Dec; notes/standards/layout.md "Page templates",
// notes/pages/fortress.md): a planning tool. Over columns 1 to 7 the reward distribution, a Fortresses panel in purple
// and a Strongholds panel in gold, the buildings down the side ("F1", "SH1") and the phases across, each cell as on the
// Season page; over the other 4 the alliances' totals for the season in the same two panels. No season title, no
// arrows, no other text ("absolutely unnecessary"); each phase's date small under it, to find her way (her, 16 Dec).
// A guest sees the distribution alone, with no alliances.
export function seasonPlanPage(options: SeasonTableOptions): string {
  const held = holdersOf(options.assignments);
  const phases = Array.from({ length: FORT_PHASES }, (_, index) => index + 1);
  // Each phase still opens on the Phase page when tapped.
  const headings = phases.map(phase =>
    `<th class="${phase === options.playedPhase ? 'now' : ''}">` +
    `<button type="button" class="fort-phase-open" data-fortress-phase-day="${battleDayOf(options.seasonStart, phase)}">` +
    `Phase ${phase}<small>${weekdayAndDate(shortDayText(battleDayOf(options.seasonStart, phase)))}</small></button></th>`).join('');
  // One simple table for the whole season, as the planning spreadsheet was: the 12 forts, then the 4 strongholds
  // under a line, with a plain row of phases above (Roxanne, 9 Dec: "forts and strongholds in the same table without
  // the solid header, just a simple table"; "we need to be able to plan for the entire season, and having all the
  // forts in the same table and seeing all of them is important").
  const bars = options.asBars ? new SeasonLines(options.assignments) : null;
  const rowsOf = (buildings: string[]) => buildings.map(fort =>
    `<tr><th class="fort-row-name">${(isStronghold(fort) ? 'SH' : 'F') + fort.replace(/^\D+/, '')}</th>` +
    (bars ? bars.cellsOf(fort) : phases.map(phase => seasonCell(options, held, fort, phase)).join('')) + '</tr>').join('');
  const distribution = '<div class="fp-side distribution">' + paintPalette(options.editing) +
    `<section class="fp season-whole${bars ? ' as-bars' : ''}"><table class="fort-grid"><colgroup><col class="fp-name-column">` +
    '<col>'.repeat(FORT_PHASES) + `</colgroup><thead><tr><th class="fp-corner"></th>${headings}</tr></thead>` +
    `<tbody>${rowsOf(FORT_NAMES.filter(fort => !isStronghold(fort)))}</tbody>` +
    `<tbody class="fp-strongholds">${rowsOf(FORT_NAMES.filter(isStronghold))}</tbody></table></section></div>`;

  // The totals: the alliance tags down the side, under "Fort" or "SH", one column per reward, the tile only.
  const order = options.totalsOrder ?? [];
  const totalsPanel = (kind: string, corner: string, built: Matrix) => totalsPanelOf(kind, corner, built, order, Boolean(options.ordersTotals));
  // The side panel: while planning with a draft open the places' pickers come first, above the totals, so the table
  // is never pushed down (Roxanne, 9 Dec).
  const panels = options.showsAlliances
    ? totalsPanel('purple', 'Fort', buildMatrix(options.assignments, options.seasonStart, false)) +
      totalsPanel('gold', 'SH', buildMatrix(options.assignments, options.seasonStart, true))
    : '';
  const ranking = panels ? options.prepRanking ?? '' : '';
  // While planning (her, 16 Dec 23:49): the lines on top, then the Fort and SH totals, the places, and the SvS ranking
  // last; otherwise the totals, the ranking and the lines (her, 16 Dec 23:57).
  const seasonLines = new SeasonLines(options.assignments);
  const lines = panels && options.showsLines ? seasonLines.markup() + seasonLines.countsMarkup(order) : '';
  const side = options.linesFirst ? `${lines}${panels}${options.places ?? ''}${ranking}`
    : options.rankingFirst ? `${ranking}${panels}${options.places ?? ''}${panels ? seasonLines.countsMarkup(order) : ''}`
      : `${panels}${ranking}${options.places ?? ''}${lines}`;
  const totals = options.places || panels
    ? `<div class="fp-side totals${options.linesFirst && lines ? ' lines-first' : ''}">${side}</div>` : '';

  // Without totals (nothing published, or a guest) the Season panel sits in the middle (Roxanne, 8 Dec).
  return `<div class="season-merge${totals ? '' : ' alone'}">` +
    `<div class="fp-head distribution"><span class="fp-title">Reward distribution</span>${options.pencil}</div>` +
    (totals ? '<div class="fp-head totals"><span class="fp-title">Alliance season totals</span></div>' : '') +
    distribution + totals + '</div>';
}

// A generic plan's places while it is edited (Roxanne, 8 Dec): each main place and each extra with the site's dropdown
// of our alliances, starting in the site's order. The academies start as their main place's academy and can be picked too (her, 16 Dec 22:21). The
// switch between seeing places and tags sits in the title row (main.ts fortPlansBar).
export function planPlaces(places: Record<string, string>, names: string[], alliances: Alliance[]): string {
  // A panel as the totals are (her, 16 Dec 23:49: "make that one a panel too").
  return `<section class="fp fp-places">${names.map(name => placePick(name, places, alliances)).join('')}</section>`;
}

// One place's name and the dropdown of our alliances standing at it. The extras read EX1 to EX4 here too, as on their
// pills.
export function placePick(name: string, places: Record<string, string>, alliances: Alliance[]): string {
  return `<label class="fp-place"><span>${escapeForPage(name.replace('EXTRA ', 'EX'))}</span>` +
    `<select class="text-input" data-fort-place="${escapeForPage(name)}"><option value="">—</option>` +
    alliances.map(alliance => `<option value="${escapeForPage(alliance.id)}"${places[name] === alliance.id ? ' selected' : ''}>` +
      `${escapeForPage(alliance.tag)}</option>`).join('') + '</select></label>';
}

// The season as lines while it is planned (her, 16 Dec 23:36, from her sheet "State - Fortress Battle Rewards", the
// table at the right of Alliance Assignment): one row per fort, each run of phases with the same holder one long bar,
// a line where the holder changes, and 4 distinct colours, one for each place's family (1ST, 1st and EX1 are one), "I
// need to know what I'm planning for". A holder of no place is grey. The colours are her sheet's. The academy (1st) and
// the extra (EX1) take their family's colour slightly fainter (her, 16 Dec 23:38: "lowercase and x can be just slightly
// fainter, but still the same color").
export const LINE_COLOURS = ['#4fb0d8', '#e8553f', '#f2a35a', '#9b70cf'];

// A place family's colour, fainter for the academy (1) and fainter still for the extra (2). The places' tags take the
// same colours, so a tag in the season reads as its line (her, 16 Dec 23:57: "the tags for first and all of that will
// match those colors").
export function placeColour(family: number, faint: number): string {
  return faint ? mixWithDark(LINE_COLOURS[family], faint === 1 ? 0.3 : 0.5) : LINE_COLOURS[family];
}

class FortLine {
  constructor(readonly fort: string, readonly holders: (string | null)[]) {}

  // Each run of the same holder: who, from which phase, for how many.
  runs(): { holder: string | null; span: number }[] {
    const runs: { holder: string | null; span: number }[] = [];
    for (const holder of this.holders) {
      const last = runs[runs.length - 1];
      if (last && last.holder === holder) last.span += 1;
      else runs.push({ holder, span: 1 });
    }
    return runs;
  }
}

export class SeasonLines {
  private readonly lines: FortLine[];
  // How many fortresses each alliance has in each phase (her, 17 Dec 01:31: "I need to know how many forts each
  // alliance has per phase"), counted for whom they count as the totals do (an academy or extra for its main).
  private readonly counts: { alliance: Alliance; perPhase: number[]; strongholds: number[] }[];

  // Each bar in the colour of its holder's tag in the season (tagColour), so a tag and its line read as one: while
  // planning with places the places' colours, otherwise the alliances' own.
  constructor(assignments: FortAssignment[]) {
    const held = holdersOf(assignments);
    this.lines = FORT_NAMES.map(fort => new FortLine(fort, Array.from({ length: FORT_PHASES }, (_, index) =>
      held.get(fort + '|' + (index + 1))?.allianceId || null)));
    const counted = new Map<string, { perPhase: number[]; strongholds: number[] }>();
    const empty = () => Array.from({ length: FORT_PHASES }, () => 0);
    for (const one of assignments) {
      if (!allianceById(one.allianceId)) continue;
      const credited = creditedAllianceId(one, mainAllianceIdOf);
      if (credited === SHARED_WITH_STATE || !allianceById(credited)) continue;
      const count = counted.get(credited) ?? { perPhase: empty(), strongholds: empty() };
      (isStronghold(one.fort) ? count.strongholds : count.perPhase)[one.phase - 1] += 1;
      counted.set(credited, count);
    }
    this.counts = Array.from(counted.entries())
      .map(([id, count]) => ({ alliance: allianceById(id) as Alliance, ...count }))
      .sort((one, other) => (one.alliance.sortOrder ?? 0) - (other.alliance.sortOrder ?? 0));
  }

  private bar(holder: string | null): string {
    if (!holder) return '<span class="sl-bar empty"></span>';
    const alliance = allianceById(holder);
    const colour = alliance ? ` style="--line-colour:${tagColour(alliance)}"` : '';
    return `<span class="sl-bar${alliance ? '' : ' other'}"${colour}>${escapeForPage(alliance?.tag ?? holder)}</span>`;
  }

  // One building's cells: a cell for each run of phases one holder keeps, as wide as the run.
  cellsOf(fort: string): string {
    const line = this.lines.find(one => one.fort === fort);
    return line ? line.runs().map(run => `<td colspan="${run.span}">${this.bar(run.holder)}</td>`).join('') : '';
  }

  markup(): string {
    const head = Array.from({ length: FORT_PHASES }, (_, index) => `<th>${index + 1}</th>`).join('');
    const row = (line: FortLine) => `<tr${isStronghold(line.fort) ? ' class="sl-sh"' : ''}>` +
      `<th class="sl-name">${(isStronghold(line.fort) ? 'SH' : 'F') + line.fort.replace(/^\D+/, '')}</th>` +
      this.cellsOf(line.fort) + '</tr>';
    return '<section class="fp season-lines"><table class="sl-table"><colgroup><col class="sl-name-column">' +
      '<col>'.repeat(FORT_PHASES) + `</colgroup><thead><tr><th class="sl-name"></th>${head}</tr></thead>` +
      `<tbody>${this.lines.map(row).join('')}</tbody></table></section>`;
  }

  // How many fortresses, and strongholds, each alliance has in each phase, as a table like the totals (her, 17 Dec
  // 03:09): the phases on the first line, the alliances down the side in the given order (the ranking's), one row each,
  // the others after them; each cell the alliance's fortresses in that phase.
  countsMarkup(order: string[] = []): string {
    if (!this.counts.length) return '';
    const placeOf = (id: string) => order.includes(id) ? order.indexOf(id) : order.length;
    const rows = [...this.counts].sort((one, other) => placeOf(one.alliance.id) - placeOf(other.alliance.id));
    // The fortresses only (her, 17 Dec 03:12: "write just the fortresses").
    const cell = (forts: number) => `<td class="${forts ? '' : 'zero'}">${forts}</td>`;
    const head = Array.from({ length: FORT_PHASES }, (_, index) => `<th>${index + 1}</th>`).join('');
    const body = rows.map(row => `<tr><td class="alliance-name">${escapeForPage(row.alliance.tag)}</td>` +
      row.perPhase.map(cell).join('') + '</tr>').join('');
    return '<section class="fp season-counts"><table class="reward-matrix"><colgroup><col class="fp-tag-column">' +
      '<col>'.repeat(FORT_PHASES) + `</colgroup><thead><tr><th class="alliance-column">Phase</th>${head}</tr></thead>` +
      `<tbody>${body}</tbody></table></section>`;
  }
}

// The leads' buffs for one phase (Roxanne, 8 Dec): every lead collects the buff of each buff fort another alliance
// holds, by joining that alliance and coming back; their own alliance's comes on its own. A main (castle) lead takes 2,
// a junior (turret) lead 1. One block per buff fort: its buff, the alliance to join, the time left, and the leads who
// go there. Empty when no lead has to move, and the phase then sits in the middle on its own.
// Each block (Roxanne, 8 Dec): the holding alliance's logo, three lines beside it (its name, the fort, the buff's
// short name), the time left and the buff's small tile on the right; under it the leads as the Foundry's members'
// row (picture, [TAG]Name, and how many buffs they take where the members have their points), two beside each other
// on a computer.
export interface LeadBuffsOptions {
  phase: number;
  battleDay: number;
  assignments: FortAssignment[];
  leads: RallyLead[];
  // The state's players from the game rosters, for each lead's picture; null until they are read.
  players: FoundPlayer[] | null;
  now: number;
}

// A fort's buff runs for 24 hours, counted from 35 minutes after its battle (Roxanne, 9 Dec: "then 35 min").
const BUFF_STARTS_AFTER_MINUTES = 35;
const BUFF_LASTS_MINUTES = 24 * 60;

function timeLeftText(battleDay: number, battleTimeUtc: string | null, now: number): string {
  if (!battleTimeUtc) return '';
  const [hours, minutes] = battleTimeUtc.split(':').map(Number);
  if (Number.isNaN(hours)) return '';
  const battle = battleDay * 86400000 + (hours * 60 + (minutes || 0)) * 60000;
  // The timer shows from 35 minutes after the battle and counts down 24 hours (Roxanne, 9 Dec: "We won't display a
  // timer before", "we only display it after 30 minutes from the battle with a 24h countdown", then "35 min").
  const starts = battle + BUFF_STARTS_AFTER_MINUTES * 60000;
  if (now < starts) return '';
  const expires = starts + BUFF_LASTS_MINUTES * 60000;
  const left = Math.floor((expires - now) / 60000);
  if (left <= 0) return '<span class="lb-time">Expired</span>';
  const days = Math.floor(left / 1440);
  const text = days ? `${days}d ${Math.floor(left % 1440 / 60)}h` : `${Math.floor(left / 60)}h ${String(left % 60).padStart(2, '0')}m`;
  return `<span class="lb-time">${text}<small>left</small></span>`;
}

export function leadBuffsCard(options: LeadBuffsOptions): string {
  const pictureById = new Map((options.players ?? []).map(player => [player.id, player.avatar]));
  const blocks = FORT_NAMES.filter(fort => !isStronghold(fort)).map(fort => {
    const reward = fortRewardOf(fort, options.phase, options.battleDay);
    const held = options.assignments.find(one => one.fort === fort);
    const holder = held ? allianceById(held.allianceId) : undefined;
    if (!reward || !isBuffItem(reward.itemId) || !held || !holder) return '';
    // Main leads first, each kind in the order the state managers keep.
    const going = options.leads.filter(lead => lead.allianceId !== holder.id)
      .sort((one, other) => Number(other.tier === 'castle') - Number(one.tier === 'castle') || one.sortOrder - other.sortOrder);
    if (!going.length) return '';
    const leadRows = going.map(lead => {
      const home = allianceById(lead.allianceId);
      return '<span class="lb-lead">' +
        `<span class="pic">${pictureOf(pictureById.get(lead.inGameId) ?? null, lead.inGameName)}</span>` +
        `<span class="name">${gameName({ name: lead.inGameName, alliance: home?.tag ?? null })}</span>` +
        `<b>×${lead.tier === 'castle' ? 2 : 1}</b></span>`;
    }).join('');
    // The alliance's logo, or its tag in the logo's place until it has one (as on My alliance).
    const logo = holder.logoFile
      ? `<img src="${imageUrl('alliances/' + holder.logoFile.replace(/\.png$/, ''))}" alt="">`
      : `<span style="${bannerStyle(holder)}">${escapeForPage(holder.tag)}</span>`;
    return `<div class="lb-group"><div class="lb-head"><span class="lb-logo">${logo}</span>` +
      `<div class="lb-what"><span class="lb-alliance">${escapeForPage(holder.name)}</span>` +
      `<span class="lb-item">Fort ${fort.replace(/^\D+/, '')}</span>` +
      `<span class="lb-item">${escapeForPage(itemShortName(reward.itemId))}</span></div>` +
      timeLeftText(options.battleDay, held.battleTimeUtc, options.now) + drawnReward(reward) + '</div>' +
      `<div class="lb-leads">${leadRows}</div></div>`;
  }).join('');
  if (!blocks) return '';
  return '<div class="fort-phase-card glass lead-buffs"><h2 class="fort-phase-title"><span class="fort-phase-text">' +
    '<span>Buffs to collect from</span></span></h2>' +
    `<div class="lb-body">${blocks}</div></div>`;
}

// A rank as one pill in its colour, its place and the alliance standing there; tapped, it opens the picks of its
// academy and extra under its row (her, 17 Dec 00:30).
export function rankPill(rank: number, place: string, main: Alliance, isOpen: boolean): string {
  return `<button type="button" class="rank-pill${isOpen ? ' open' : ''}" data-rank-open="${rank}" aria-expanded="${isOpen}"` +
    ` style="--line-colour:${placeColour(rank, 0)}"><b>${escapeForPage(place)}</b><span>${escapeForPage(main.tag)}</span></button>`;
}

// The pop-up of a rank's pill: its academy's and extra's places, each a pill in the rank's fainter colours with who
// stands there.
export function rankMore(rank: number, names: [string, string], places: Record<string, string>, alliances: Alliance[]): string {
  const part = (name: string, faint: number) =>
    `<label class="trio-part" style="--line-colour:${placeColour(rank, faint)}"><b>${escapeForPage(name.replace('EXTRA ', 'EX'))}</b>` +
    `<select class="trio-pick" data-fort-place="${escapeForPage(name)}"><option value="">—</option>` +
    alliances.map(alliance => `<option value="${escapeForPage(alliance.id)}"${places[name] === alliance.id ? ' selected' : ''}>` +
      `${escapeForPage(alliance.tag)}</option>`).join('') + '</select></label>';
  return `<div class="rank-pop">${part(names[0], 1)}${part(names[1], 2)}</div>`;
}
