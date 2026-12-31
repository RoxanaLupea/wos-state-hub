// An event's own page: what opens when a bar is tapped.
//
// The head says what it is and when. Under it the whole run is drawn as one timeline,
// and beside that an info view with the notes, the rules, the points and the rewards.
// The button in the head swaps between the two.

import { festivePattern } from './festive-patterns.ts';
import './event-panel.css';
import festivalData from '../../data/catalog/festival.json';
import christmasData from '../../data/catalog/christmas.json';
import valentinesData from '../../data/catalog/valentines.json';
import lunarNewYearData from '../../data/catalog/lunar-new-year.json';
import {
  allianceRequirement, eventNotes, eventOtherName, eventTypeById, partsOf, eventTypeColor, eventTypeColorEnd, eventTypeName, hasLogoColors, logoColors,
  alsoStandaloneEventTypeIds, eventTypeLabel, festivalGame, festivalPacks, festivalPackSpan, festivalPartKind, itemChances, itemChoices, itemImageFile, itemLabel, itemName, phaseName, playerRequirement,
  pointSourceDayName, pointSourceTask, pointSourcesForDay, pointSourcesInList, pointsNote,
  pointsTitle, rewardsOf, type ItemChoice, type PointSource, type RewardRow
, listTitle, seasonOf, buildingsOf, buildingName, buildingDescription, buildingBonusName, membersRewardsTitle,
  dayNameOf
} from '../data/catalog.ts';
import { clockText, nowMinute, shownDayOf } from '../calendar/time-mode.ts';
import { spanDaysText, spanText } from '../calendar/spans.ts';
import { shortDayText } from './day-names.ts';
import { escapeForPage } from './escape.ts';
import { rewardAmount } from './reward-amount.ts';
import { eventBadge, eventIcon, imageUrl } from './event-icon.ts';
import { MINUTES_PER_DAY } from '../calendar/days.ts';
import { eventsHeroOnDay, luckyWheelHeroOnDay } from '../data/heroes.ts';
import { barFadeColors } from './bar.ts';
import {
  EXPERT_CHEST_HOSTS, NUMBERED_REWARD_LISTS, RANKED_REWARD_LISTS, rewardBandName, rewardListName,
  rewardListsOf, rewardSectionName, rewardSideName
} from './reward-names.ts';
import { colorWithAlpha, hexToHsl, hslToHex, mixColors, darkerFirst } from './colors.ts';
import { eventCardStyle, tintedPanelStyle } from './next-up.ts';
import type { FestivalPack, ShopLook } from '../data/catalog.ts';
import { PIN_ICON } from './edit-forms.ts';
import type { EventTree } from '../calendar/event-tree.ts';
import type { Occurrence } from '../calendar/occurrences.ts';

const BACK_ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
  ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M15 18l-6-6 6-6"/></svg>';

// The way out of an event's page. On a phone, Back closes the panel (a computer has no
// Back: the panel is always there). When the event was opened from a day's timeline, a
// quiet link goes back to that day, on both.
export function backLinks(backToDay: number | null): string {
  const close = `<button type="button" class="day-back" data-close-day>${BACK_ARROW}Back</button>`;
  const toDay = backToDay === null ? '' :
    `<button type="button" class="back-to-day" data-back-to-day>${BACK_ARROW}` +
    `${escapeForPage(shortDayText(backToDay))}</button>`;
  return `<div class="panel-backs">${close}${toDay}</div>`;
}

// A colour taken from somewhere along a bar's fade, used to paint the timeline so it
// matches the bar the player tapped.
function fadeColorAt(eventTypeId: string, position: number): string {
  const at = Math.min(1, Math.max(0, position));
  // An event with its logo's colours runs from dark to light down the timeline, the
  // same way as its bar runs left to right.
  if (hasLogoColors(eventTypeId)) {
    const [darker, lighter] = darkerFirst(logoColors(eventTypeId).light, logoColors(eventTypeId).dark);
    return mixColors(darker, lighter, at);
  }
  const fade = barFadeColors(eventTypeId);
  const from = at <= 0.4 ? fade.dark : fade.middle;
  const to = at <= 0.4 ? fade.middle : fade.light;
  const share = at <= 0.4 ? at / 0.4 : (at - 0.4) / 0.6;
  return mixColors(from, to, share);
}

// A timeline's line in tones as soft as State of Power's (owner, 25 Nov: the line was
// "too intense, follow the svs example"): never more saturated than those, never darker
// or brighter.
function softLineColor(hex: string): string {
  const { hue, saturation, lightness } = hexToHsl(hex);
  return hslToHex(hue, Math.min(saturation, 0.55), Math.min(0.7, Math.max(0.58, lightness)));
}

function fadePiece(eventTypeId: string, from: number, to: number): string {
  return `linear-gradient(${fadeColorAt(eventTypeId, from)},${fadeColorAt(eventTypeId, to)})`;
}

// A note written as "Title: body", or as several lines, each of which may be labelled.
function noteRow(written: string, imageFile: string): string {
  const titled = written.match(/^([^:\n]{1,40}):\s*([\s\S]*)$/);
  const title = titled ? titled[1] : '';
  const body = titled ? titled[2] : written;
  const lines = body.split('\n').filter(line => line.trim());

  const bodyHtml = lines.map(line => {
    const labelled = lines.length > 1 && line.match(/^(Disabled|Enabled):\s*(.*)$/);
    if (labelled) {
      return `<span class="note-line note-${labelled[1].toLowerCase()}">` +
        `<b>${escapeForPage(labelled[1])}</b><span>${escapeForPage(labelled[2])}</span></span>`;
    }
    const requirement = lines.length > 1 && line.match(/^(Alliance|Player):\s*(.*)$/);
    if (requirement) {
      return `<span class="note-line"><b>${escapeForPage(requirement[1])}:</b> ` +
        `${escapeForPage(requirement[2])}</span>`;
    }
    return `<span class="note-line">${escapeForPage(line)}</span>`;
  }).join('');

  const url = imageFile ? imageUrl(imageFile.replace(/\.png$/, '')) : '';
  const picture = url
    ? `<img class="note-picture" src="${escapeForPage(url)}" alt="" loading="lazy">` : '';

  if (!title) {
    return `<p class="points-note${picture ? ' with-picture' : ''}">${picture}${bodyHtml}</p>`;
  }
  // A row with a picture always keeps its title on its own line, like the others beside it.
  const isShort = !picture && lines.length <= 1 && body.length <= 40;
  return `<p class="points-note${isShort ? '' : ' titled'}${picture ? ' with-picture' : ''}">` +
    `${picture}<b class="note-title">${escapeForPage(title)}${isShort ? ':' : ''}</b>` +
    `${isShort ? ' ' : ''}${bodyHtml}</p>`;
}

function pointRows(eventTypeId: string, sources: PointSource[]): string {
  return (pointsNote(eventTypeId, heroDay)
    ? `<p class="points-note">${escapeForPage(pointsNote(eventTypeId, heroDay))}</p>` : '') +
    sources.map(source => {
      const task = pointSourceTask(source.id, heroDay);
      if (!source.points) return noteRow(task, source.imageFile);
      return `<div class="points-row"><span>${escapeForPage(task)}</span>` +
        `<span class="points-value">${escapeForPage(source.points)}</span></div>`;
    }).join('');
}

function pointsList(eventTypeId: string, sources: PointSource[], isOpen: boolean): string {
  if (!sources.length && !pointsNote(eventTypeId, heroDay)) return '';
  const scoringRows = sources.filter(source => source.points).length;
  const title = pointsTitle(eventTypeId) || ('Points' + (scoringRows ? ` (${scoringRows})` : ''));
  return `<details class="points-list"${isOpen ? ' open' : ''}>` +
    `<summary>${escapeForPage(title)}</summary>${pointRows(eventTypeId, sources)}</details>`;
}

// A fold of plain notes from one named list.
function notesFold(eventTypeId: string, list: string, title: string, hidesTitle = false): string {
  // A rewards note written for one list or band shows with that list, under its
  // buttons, as in the game; only the notes for all the rewards stay on top.
  const notes = pointSourcesInList(eventTypeId, list)
    .filter(source => list !== 'rewards' || !pointSourceDayName(source.id));
  if (!notes.length) return '';
  // A tab that already names the list draws its fold without the title (Fishing).
  return `<details class="points-list${hidesTitle ? ' no-title' : ''}" open><summary>${escapeForPage(title)}</summary>` +
    notes.map(source => noteRow(pointSourceTask(source.id, heroDay), source.imageFile)).join('') +
    '</details>';
}

const TILE_COLORS = ['grey', 'green', 'blue', 'purple', 'orange'];

// Items the game shows without a picture of their own, drawn here instead.
const DRAWN_ITEM_PICTURES: Record<string, string> = {
  // The game's empty pick slot in a custom chest: a glowing "+".
  'pick-slot': '<svg class="drawn-picture" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M26 12h12v14h14v12H38v14H26V38H12V26h14z" fill="#FFE98A" stroke="#C9971E" stroke-width="2"/></svg>'
};

// The number a row is sorted by in a ladder list, taken from the first number in its
// item's name ("300,000 points" sorts before "1,000,000 points").
function firstNumberIn(written: string): number {
  const match = String(written ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

// Shards of a hero that changes with the state's generation, as that day's hero: the events hero (Hero's Mission) and
// the Lucky Wheel's hero. Without a known generation the row keeps its general name.
function withGenerationHero(row: RewardRow): RewardRow {
  const hero = row.itemId === 'events-hero-shard' ? eventsHeroOnDay(heroDay)
    : row.itemId === 'lucky-wheel-hero-shard' ? luckyWheelHeroOnDay(heroDay) : null;
  const shards = hero ? hero.toLowerCase() + '-shards' : '';
  return shards && itemImageFile(shards) ? { ...row, itemId: shards } : row;
}
// One tile for every reward on the site; what it may carry: its picture, the label on top ("1 hr(s)"), the shield of a
// Secured item, its amount, and the swap mark of a pick in a custom chest (parts.swap).
function plainRewardTile(row: RewardRow, parts: { swap?: boolean } = {}): string {
  row = withGenerationHero(row);
  const file = itemImageFile(row.itemId);
  const url = file ? imageUrl(file.replace(/\.png$/, '')) : '';
  const drawn = !url ? DRAWN_ITEM_PICTURES[row.itemId] ?? '' : '';
  const tile = TILE_COLORS.includes(row.tile) ? row.tile : 'none';
  const label = itemLabel(row.itemId);
  const name = itemName(row.itemId);
  const title = name + (row.quantity ? ' ×' + row.quantity : '');
  return `<span class="reward-tile tile-${tile}${url || drawn ? '' : ' no-picture'}"` +
    ` title="${escapeForPage(title)}">` +
    (url ? `<img src="${escapeForPage(url)}" alt="" loading="lazy">` : drawn) +
    (label ? `<span class="tile-top">${escapeForPage(label)}</span>` : '') +
    // Secured items carry the shield in the corner, as they do in the game.
    (/Secured/.test(name)
      ? `<img class="tile-secured" src="${escapeForPage(imageUrl('items/secured'))}" alt="">` : '') +
    (row.quantity ? `<span class="tile-qty">${escapeForPage(rewardAmount(row.quantity))}</span>` : '') +
    (parts.swap ? SWAP_MARK : '') +
    '</span>';
}

// A reward tile anywhere on the site: a chest opens what is inside it (Roxanne, 2 Dec: "Tapping on the custom skin chest in this event should show the 4 skins and the general shards").
function rewardTile(row: RewardRow): string {
  const inside = (one: ItemChoice): RewardRow => ({ ...row, itemId: one.itemId, quantity: one.quantity, tile: one.tile ?? row.tile, rowLabel: one.chance ?? '' });
  // What the player picks from, what the chest can pay, or what its event says it can pay. Always the custom packs' own pop-up:
  // the items as tiles, on the spot, never the sheet from the bottom, which is the "i"'s alone, with the chances (Roxanne,
  // 31 Dec: "Is that how we display items when we tap on things?", "Why did you just send me an image with the bottom thing again?").
  const own = itemChoices(row.itemId).concat(itemChances(row.itemId)).map(inside);
  const contents = own.length ? own : rewardsOf(row.eventTypeId, 'rates').filter(one => one.section === row.itemId);
  return contents.length ? chestButton(row) + pickBox(itemName(row.itemId), contents.map(one => plainRewardTile(one))) : plainRewardTile(row);
}

// A chest's tile as a button; what it opens follows it (main.ts).
function chestButton(row: RewardRow): string {
  return `<button type="button" class="chest-open" data-chest-open aria-label="${escapeForPage(itemName(row.itemId))}">${plainRewardTile(row)}</button>`;
}

// The small pop-up of tiles, up to four on a line: a custom pack's choices, or what is inside a chest.
function pickBox(name: string, tiles: string[]): string {
  const few = tiles.length < 4;
  return `<dialog class="pick-box" aria-label="${escapeForPage(name)}"${few ? ' style="width:fit-content"' : ''}>` +
    `<div class="pick-grid"${few ? ` style="grid-template-columns:repeat(${tiles.length},3.25rem)"` : ''}>${tiles.join('')}</div></dialog>`;
}

// An event's daily chests in its Rewards tab, a tab per day (Roxanne, 29 Nov: "they shouldn't be in the timeline, we
// have a separate rewards tabs"; of the options shown, "B but the days are tabs"): the day's name, then each chest as a
// row with the points that unlock it, then the extra chests its expert adds (Showdown's Baldur).
function dailyChests(eventTypeId: string, band: string, rows: RewardRow[]): string {
  const points = (row: RewardRow) => Number(row.rowLabel.replace(/,/g, '')) || 0;
  const name = dayNameOf(eventTypeId, Number(band));
  let html = (name ? `<div class="reward-sub">${escapeForPage(name)}</div>` : '') +
    rewardLines(rows.slice().sort((first, second) => points(first) - points(second)));
  html += expertChests(eventTypeId, '');
  return html;
}

// The extra chests an event's expert adds (Showdown's Baldur, Alliance Mobilization's Baldur's Acclaim), under the
// expert's picture and name. Chests kept for one band (a League Tier) show only under that band.
function expertChests(eventTypeId: string, band: string): string {
  const extra = rewardsOf(eventTypeId, 'expert').filter(row => !row.band || row.band === band);
  if (!extra.length) return '';
  const host = EXPERT_CHEST_HOSTS[eventTypeId];
  const url = host ? imageUrl(host.imageFile) : '';
  return '<div class="reward-sub with-picture">' +
    (url ? `<img src="${escapeForPage(url)}" alt="">` : '') +
    `${escapeForPage(host ? host.name : 'Expert')}</div>` + rewardLines(extra);
}

// The missions of an event and what each pays, with a tab per kind when it has more
// than one.
function missionsFold(eventTypeId: string, state: RewardViewState): string {
  const notes = pointSourcesInList(eventTypeId, 'missions');
  const rows = rewardsOf(eventTypeId, 'missions');
  if (!notes.length && !rows.length) return '';

  const bands: string[] = [];
  for (const row of rows) if (!bands.includes(row.band)) bands.push(row.band);
  const chosen = state.openBand.get(eventTypeId + '|missions');
  const band = chosen && bands.includes(chosen) ? chosen : bands[0] ?? '';

  let html = '<details class="points-list rewards-fold" open><summary>Missions</summary>' +
    notes.map(source => noteRow(pointSourceTask(source.id, heroDay), source.imageFile)).join('');

  if (bands.length > 1) {
    html += `<div class="info-tabs rank-tabs" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor(eventTypeId))}">` +
      bands.map(one =>
        `<button type="button" class="info-tab" role="tab" aria-selected="${one === band}"` +
        ` data-reward-band="${escapeForPage(eventTypeId + '|missions|' + one)}">` +
        `${escapeForPage(rewardBandName(one))}</button>`).join('') + '</div>';
  }

  const shown = band ? rows.filter(row => row.band === band) : rows;
  if (shown.every(row => row.rowLabel)) {
    const order: string[] = [];
    const byMission = new Map<string, RewardRow[]>();
    for (const row of shown) {
      if (!byMission.has(row.rowLabel)) { byMission.set(row.rowLabel, []); order.push(row.rowLabel); }
      byMission.get(row.rowLabel)?.push(row);
    }
    html += '<div class="mission-list">' + order.map(name =>
      `<div class="mission-row"><span class="mission-name">${escapeForPage(name)}</span>` +
      `<span class="reward-items">${(byMission.get(name) ?? []).map(rewardTile).join('')}</span></div>`).join('') +
      '</div>';
  } else {
    html += `<div class="reward-flat">${shown.map(rewardTile).join('')}</div>`;
  }
  return html + '</details>';
}

// Rewards, grouped the way the catalog holds them: one tab per list, one band of a
// list at a time, and inside that a row of tiles per section.
export interface RewardViewState {
  // Which list is open, by event type.
  openList: Map<string, string>;
  // Which band is open, by event type and list.
  openBand: Map<string, string>;
  // The player's own alliance's band, by event type and list (its Showdown Star
  // Rating, its Winter Siege and Championship tiers), shown first.
  ownBand: Map<string, string>;
}

// Rewards that share their left words (a rank, a points target, a stronghold) make one
// row of tiles, with those words on the left and the first reward's note small under
// them, each part of the note on its own line.
const STAR_PICTURE = '<svg class="note-star" viewBox="0 0 24 24" aria-label="star">' +
  '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>';

// Tundra Arms League's combatant rewards (Roxanne, 27 Nov: "Legion members / WIN / LOSS", "do the
// win loss thing i said"): the legion's members get one line for a win and one for a loss; the
// combatants' rewards by points ranges sit under Win and Loss tabs.
function combatantRewards(shown: RewardRow[], side: string, sideButtons: string): string {
  const members = shown.filter(row => row.section === 'win' || row.section === 'lose')
    .map(row => ({ ...row, rowLabel: row.section === 'win' ? 'W' : 'L' }));
  const ranges = shown.filter(row => row.section === (side ? 'personal-' + side : 'personal-win'));
  const ownTitle = membersRewardsTitle(shown[0]?.eventTypeId ?? '');
  return (members.length
    ? (ownTitle ? `<div class="reward-sub">${escapeForPage(ownTitle)}</div>` : sectionHeading('combatant', 'win')) +
      withRankBadges(`<div class="range-lines">${rewardLines(members)}</div>`) : '') +
    (ranges.length
      ? sectionHeading('combatant', 'personal-win') + sideButtons +
        withRankBadges(`<div class="range-lines combatant-ranges">${rewardLines(ranges)}</div>`) : '');
}

// Every ranking list (Roxanne, 27 Nov: "see how the rankings are centered in game ... And I like
// the 1, 2, 3 badges"; yes to every event's ranking lists): ranks 1, 2 and 3 drawn as the game's
// badges, every rank centred in its column.
function withRankBadges(body: string, extraClass = '', medals = true): string {
  // A medal never stands alone (Roxanne, 27 Nov: "it doesn't make sense to use it alone if 2-3 are
  // numbers"): when rank 2 has no row of its own, the ranks stay numbers.
  const rankTwoAlone = /<span class="reward-label">2(?=<small|<\/span>)/.test(body);
  const drawn = !medals || !rankTwoAlone ? body : body.replace(/<span class="reward-label">([123])(?=<small|<\/span>)/g, (_whole, rank: string) =>
    `<span class="reward-label"><img class="rank-badge" src="${escapeForPage(imageUrl('ranks/rank-' + rank))}" alt="${rank}">`);
  return `<div class="ranking-badges${extraClass ? ' ' + extraClass : ''}">${drawn}</div>`;
}

function rewardLines(rows: RewardRow[]): string {
  const order: string[] = [];
  const byLabel = new Map<string, RewardRow[]>();
  for (const row of rows) {
    if (!byLabel.has(row.rowLabel)) { byLabel.set(row.rowLabel, []); order.push(row.rowLabel); }
    byLabel.get(row.rowLabel)?.push(row);
  }
  // The rewards every rank gets, which come after a rank's own (Roxanne, 27 Nov: "first row the skins and mithril and
  // the rest on the 2nd row").
  const everyRank = Array.from(new Set(rows.map(row => row.itemId)))
    .filter(itemId => order.every(label => (byLabel.get(label) ?? []).some(row => row.itemId === itemId)));
  // Only in a list where a row is longer than the six in view, as when those rows took a second line.
  const extrasFirst = order.length > 1 && everyRank.length > 1 && order.some(label => (byLabel.get(label) ?? []).length > 6);
  return order.map(label => {
    const inRow = byLabel.get(label) ?? [];
    // Every row on one line, as in the game, six in view and the rest a sideways scroll away (Roxanne, 29 Nov: "we
    // should display the rewards on one row, like in game, and be able to scroll the rows, still show 6, but keep each
    // on one row"); replaces the second lines of 27 and 28 Nov. A rank's own rewards still come before the ones every
    // rank gets.
    const extras = inRow.filter(row => !everyRank.includes(row.itemId));
    const shared = inRow.filter(row => everyRank.includes(row.itemId));
    const tiles = (extrasFirst ? extras.concat(shared) : inRow).map(rewardTile).join('');
    const note = inRow[0]?.note ?? '';
    // A star in a note ("+2 ★", Alliance Championship's Star Rating) is drawn as the
    // game's star (Roxanne, 27 Nov: "we're gonna put 1 star there and be done with it").
    const noteHtml = note
      ? note.split(' · ').map(part => `<small>${escapeForPage(part).replace(' ★', STAR_PICTURE)}</small>`).join('') : '';
    // Points written short like the amounts (Roxanne, 27 Nov: "numbers can be written smarter",
    // "000 and 999 give us no value", "bigger or equal with 20K, smaller than 42 ... one on one row,
    // the other one on the next"): "20,000–41,999" reads "≥20K" over "<42K", "180,000+" reads
    // "≥180K". Ranks, written without commas, stay as they are.
    const points = (text: string) => {
      const value = Number(text.replace(/,/g, ''));
      return rewardAmount((value + 1) % 1000 === 0 ? value + 1 : value);
    };
    // A chapter is written short (Roxanne, 29 Nov: "chapter 1 is Ch. 1").
    label = label.replace(/^Chapter\s+(?=\d)/, 'Ch. ');
    // No words on the left, only short forms (Roxanne, 29 Nov: "We are not gonna write sentences or full words on the
    // left", then "Yeah, they're okay" to: Own 10 as ×10, Defeat as L, Win as W, Loss as L, Loss or draw as L/D,
    // Win Streak as WS, and a tier change as its number alone).
    label = label.replace(/^Own\s+(?=\d)/, '×').replace(/^Defeat$/, 'L');
    const range = label.match(/^(\d{1,3}(?:,\d{3})+)[–-](\d{1,3}(?:,\d{3})+)$/);
    const from = label.match(/^(\d{1,3}(?:,\d{3})+)\+$/);
    const labelHtml = range ? escapeForPage('≥' + points(range[1])) + '<br>' + escapeForPage('<' + points(range[2]))
      : from ? escapeForPage('≥' + points(from[1]))
      // A rank range stays on one line: no break after its dash ("17–32", not "17–" over "32").
      // A word and its number stay together ("Own 10", "Chapter 10"), like the ranks: a list whose
      // labels then do not fit is written smaller as a whole (fitRewardLabels).
      : escapeForPage(label.replace(/\d{1,3}(?:,\d{3})+/g, points).replace(/–/g, '–\u2060').replace(/ (?=\d)/g, '\u00a0'));
    return `<div class="reward-row"><span class="reward-label">${labelHtml}${noteHtml}</span>` +
      `<span class="reward-items">${tiles}</span></div>`;
  }).join('');
}

// A Prestige reward: a big square in the game's own tile colour with its name under it
// (Roxanne, 27 Nov: "2x2, even if that means they're much bigger"). How long it lasts
// ("(14d)", "(14-Day)") is a label on the reward, not part of its name.
function prestigeReward(row: RewardRow): string {
  const full = itemName(row.itemId);
  const days = full.match(/\s*\((\d+)(?:d|-Day)\)\s*$/i);
  const name = days ? full.slice(0, days.index) : full;
  const tile = rewardTile(row);
  const labelled = days
    ? tile.replace(/<\/span>$/, `<span class="tile-top">${days[1]} days</span></span>`) : tile;
  return `<div class="prestige-reward">${labelled}` +
    `<span class="prestige-name">${escapeForPage(name)}</span></div>`;
}

// A Champion's Glory reward as the game draws it: the picture and its name inside a tall ice
// frame, the champion's frame with a castle top, the top 4's with a rounded one (Roxanne, 27 Nov:
// "They will be the tall ... backgrounds for those rewards, and try to use them as they are in
// game"; the frames are hers, public/images/frames).
const GLORY_FRAMES: Record<string, string> = {
  champion: 'frames/tal-champion-alliance-glory', top4: 'frames/tal-top-4-alliance-glory'
};
function gloryCard(row: RewardRow, section: string): string {
  const file = itemImageFile(row.itemId);
  const picture = file ? imageUrl(file.replace(/\.png$/, '')) : '';
  const frame = imageUrl(GLORY_FRAMES[section] ?? GLORY_FRAMES.top4);
  return `<div class="glory-card ${escapeForPage(section)}" style="background-image:url('${escapeForPage(frame)}')">` +
    (picture ? `<img src="${escapeForPage(picture)}" alt="" loading="lazy">` : '') +
    `<span class="glory-card-name">${escapeForPage(itemName(row.itemId))}</span></div>`;
}

function sectionsOf(rows: RewardRow[]): string[] {
  const sections: string[] = [];
  for (const row of rows) if (!sections.includes(row.section)) sections.push(row.section);
  return sections;
}

function sectionHeading(list: string, section: string): string {
  const heading = rewardSectionName(list, section);
  return heading ? `<div class="reward-sub">${escapeForPage(heading)}</div>` : '';
}

// Lists that always show their name, even alone on their page.
const TITLED_LISTS = ['reapers', 'coins'];

// What an event's shop is paid with.
const SHOP_CURRENCIES: Record<string, string> = {
  'winter-siege': 'winter-badge', 'flame-and-fang': 'crystallite-core',
  'emporium-of-enigma': 'thorn-of-enigma', 'wander-theater': 'wonderstar-coin', 'wild-brawl': 'pioneer-badge',
  svs: 'sunfire-token', 'trading-station': 'trade-voucher', 'kasias-wish-house': 'dream-mark', 'penguin-shop': 'penguin-coin',
  'silver-shell': 'silver-shell', 'sweet-dreams-shop': 'sweetheart-rose', 'gilded-jade-kasia': 'dream-mark',
  'dragonborn-truck': 'scaled-crystal', 'tyrant-prediction': 'dragon-mark'
};
// Chances are not rewards: every event's chances open from an "i" in the event's head, in a pop-up drawn like the game's
// Reward Rates (Roxanne, 30 Nov: "The rewards from [Kasia's] are not rewards, it's the chance of getting each one, that
// can be in a "i" for information, try to mimic the ui there", then "rates are always in an i"). A "rates" list paid in
// a currency (Tundra Trading Station's trades) is a price list, not chances, and stays in the event's tabs.
const ratesInInfo = (eventTypeId: string) => !RATE_CURRENCIES[eventTypeId];

// The "i" in the head and its pop-up: each section on a bar with "Chances of Rewards" on the right, then a line per
// reward (its picture, its name and count, its chance), as the game draws them.
function ratesInfo(eventTypeId: string): string {
  if (!ratesInInfo(eventTypeId)) return '';
  const rows = rewardsOf(eventTypeId, 'rates');
  if (!rows.length) return '';
  return '<button type="button" class="rates-i" data-rates-open title="Reward Rates" aria-label="Reward Rates">i</button>' +
    ratesSheet('Reward Rates', '', ratesSections(rows));
}

// Rates drawn as the game's Reward Rates: a bar per section with "Chances of Rewards" on its right, a line per reward.
function ratesSections(rows: RewardRow[]): string {
  return sectionsOf(rows).map(section =>
    '<div class="rates-section"><div class="rates-bar">' +
    `<span>${escapeForPage(rewardSectionName('rates', section) || 'Rewards')}</span><small>Chances of Rewards</small></div>` +
    rows.filter(row => row.section === section).map(withGenerationHero).map(row =>
      `<div class="rates-row">${rewardTile(row)}` +
      `<span class="rates-name">${escapeForPage(itemName(row.itemId) + ' ×' + row.quantity.toLocaleString('en-US'))}</span>` +
      `<span class="rates-chance">${escapeForPage(row.rowLabel)}</span></div>`).join('') + '</div>').join('');
}

// A sheet that comes up from the bottom on a phone and takes the event card's place on a computer (main.ts opens it from
// the button just before it). A dialog, so it opens over the whole page even in the calendar's side panel.
function ratesSheet(title: string, intro: string, body: string): string {
  return `<dialog class="rates-box" aria-label="${escapeForPage(title)}"><div class="rates-grab" aria-hidden="true"></div>` +
    `<div class="rates-head"><h3>${escapeForPage(title)}</h3>` +
    '<button type="button" class="rates-close" data-rates-close aria-label="Close">&times;</button></div>' +
    `<div class="rates-scroll">${intro}${body}</div></dialog>`;
}

// Milestones on one line, each its reward over the count that unlocks it, with what is counted: Kasia's wishes, a
// festival shop's points (the Silverfrost Shop's New Year Points).
function milestoneLine(milestones: RewardRow[], countedItem: string): string {
  return milestones.length ? '<div class="wish-milestones">' + milestones.map(row =>
    `<div class="wish-milestone">${rewardTile(row)}<span class="wish-count">${itemPicture(countedItem, 'wish-count-icon')}${escapeForPage(Number(row.rowLabel.replace(/,/g, '')) ? rewardAmount(Number(row.rowLabel.replace(/,/g, ''))) : row.rowLabel)}</span></div>`).join('') +
    '</div>' : '';
}

// Kasia's Wish House as the game lays it out (Roxanne, 30 Nov: "The Cassia page is still missing"): the wish milestones on
// a line, the 12 rewards around the Sincere Wish in the middle, the four rare ones in the corners, and what a wish costs.
function wishHousePage(eventTypeId: string): string {
  const board = rewardsOf(eventTypeId, 'wish-board');
  if (board.length !== 12) return '';
  const milestones = rewardsOf(eventTypeId, 'wish-milestones');
  const voucherFile = itemImageFile('wish-voucher');
  const voucher = voucherFile ? `<img src="${escapeForPage(imageUrl(voucherFile.replace(/\.png$/, '')))}" alt="">` : '';
  const cell = (row: RewardRow, corner: boolean) =>
    `<div class="wish-cell${corner ? ' rare' : ''}" title="${escapeForPage(itemName(row.itemId) + ' ×' + row.quantity.toLocaleString('en-US'))}">` +
    `${rewardTile({ ...row, quantity: 0 })}<span class="wish-qty">×${escapeForPage(row.quantity.toLocaleString('en-US'))}</span></div>`;
  // The game's board, row by row: 4 on top, 2 on each side of the middle, 4 at the bottom.
  const corners = [0, 3, 8, 11];
  const cells = board.map((row, index) => cell(row, corners.includes(index)));
  // The middle shows the gift alone; tapping it opens the Sincere Wish, the game's words and its chances (Roxanne, 30 Nov:
  // "That text that you put in the middle, that will not be visible. We will show that as a pop-up when we tap on the middle").
  const sincere = rewardsOf(eventTypeId, 'rates').filter(row => row.section === 'kasia-sincere');
  const middle = '<button type="button" class="wish-middle" data-rates-open aria-label="Sincere Wish">' + SHOP_CAP +
    `<img src="${escapeForPage(imageUrl('items/kasia-wish-gift'))}" alt=""></button>` +
    ratesSheet('Sincere Wish', '<p class="rates-intro">For every 100 wishes made, you can make a Sincere Wish once. ' +
      'A Sincere Wish spends 100 Wish Points and gives one of the Rare Rewards in the four corners.</p>',
      sincere.length ? ratesSections(sincere) : '');
  const grid = '<div class="wish-board">' + SHOP_CAP + cells.slice(0, 4).join('') + cells[4] + middle + cells[5] +
    cells[6] + cells[7] + cells.slice(8).join('') + '</div>';
  const line = milestoneLine(milestones, 'wish-voucher');
  const style = `--shop-a:${eventTypeColor(eventTypeId)};--shop-b:${eventTypeColorEnd(eventTypeId)}`;
  return `<div class="wish-house" style="${escapeForPage(style)}">` +
    line + grid +
    `<div class="wish-cost">Make a Wish <span>${voucher}×1</span></div></div>`;
}

// The game's Lucky Wheel (Roxanne, 30 Nov: "Game wheel", then "Try to match it better"), on Roxanne's own picture of
// the wheel (boards/lucky-wheel, sent 30 Nov): 10 coloured circles round the snowflake, each with its pill towards
// the middle. Each reward sits on its circle, its count in its pill, turned along the ring as in the game. The rewards go
// round clockwise from the top in the game's order: the hero's 5 shards on the top gold circle, its 1 shard on the bottom
// one. The chances stay in the "i". Sized from the card's width, so it is the same picture on every screen.
const LUCKY_WHEEL_ORDER = [0, 5, 8, 9, 3, 1, 4, 6, 7, 2];
// The middle of each circle on her picture, in % of its width and height, clockwise from the top (measured, 30 Nov).
const LUCKY_WHEEL_SPOTS = [[49.8, 16.4], [69.9, 22.8], [81.6, 39.2], [81.6, 60.0], [69.6, 76.7],
  [49.9, 83.1], [30.0, 76.9], [17.7, 60.4], [17.5, 39.2], [30.2, 22.9]];
function luckyWheelPage(eventTypeId: string): string {
  if (eventTypeId !== 'lucky-wheel') return '';
  const rows = rewardsOf(eventTypeId, 'rates');
  if (rows.length !== LUCKY_WHEEL_ORDER.length) return '';
  const slots = LUCKY_WHEEL_ORDER.map((index, place) => {
    const row = withGenerationHero(rows[index]);
    const turn = place * 36;
    // Each item and its count turn all the way with the slot, as in the game: upside down in the bottom half (Roxanne,
    // 30 Nov: "Place the quantities like in game", "the items ... should be at the same angle as the text").
    const textTurn = turn;
    const [left, top] = LUCKY_WHEEL_SPOTS[place];
    return `<div class="wheel-slot" style="left:${left}%;top:${top}%;--turn:${turn}deg" title="${escapeForPage(itemName(row.itemId) + ' ×' + row.quantity.toLocaleString('en-US'))}">` +
      `${rewardTile({ ...row, quantity: 0, tile: 'none' })}</div>` +
      `<span class="wheel-qty" style="--turn:${turn}deg;--text-turn:${textTurn}deg">${escapeForPage(rewardAmount(row.quantity))}</span>`;
  }).join('');
  return `<div class="lucky-wheel"><div class="wheel-ring">` +
    `<img class="wheel-art" src="${escapeForPage(imageUrl('boards/lucky-wheel'))}" alt="">` + slots + '</div></div>';
}

// What an event's trades are paid in, written beside each trade (Tundra Trading Station).
const RATE_CURRENCIES: Record<string, string> = { 'trading-station': 'trade-voucher' };
// Shops of one event paid with different currencies (Tundra Arms League: Match Stakes in the
// Ordinary Shop, Champion Stakes in the Champion Shop).
const SHOP_BAND_CURRENCIES: Record<string, string> = {
  'hellfire|Ordinary Shop': 'match-stake', 'hellfire|Champion Shop': 'champion-stake'
};

// The list itself, laid out the way the game lays out that kind of list, as the old
// app did.
function rewardListHtml(list: string, band: string, bandCount: number, shown: RewardRow[],
    eventTypeId: string, listNoteHtml = '', tierTabsHtml = ''): string {
  if (list === 'chests') return dailyChests(eventTypeId, band, shown);
  if (list === 'glory') {
    // The big rewards under the game's own name for who wins them, centred (Roxanne, 27 Nov: "the
    // 1 and 2-4 are too vague and should stand at the top with the rewards centered", "why are you
    // cutting out the names they have already?").
    return '<div class="glory-ranks">' + sectionsOf(shown).map(section =>
      `<div class="glory-rank"><span class="glory-rank-name">${escapeForPage(rewardSectionName(list, section))}</span>` +
      `<div class="glory-grid">${shown.filter(row => row.section === section).map(row => gloryCard(row, section)).join('')}</div></div>`)
      .join('') + '</div>';
  }
  if (list === 'combatant') {
    return combatantRewards(shown, '', '');
  }
  if (list === 'targets' || list === 'medals' || list === 'ko') {
    // A row per points target, medal count, chapter, level or KO round; medal counts in number order (×2 before ×10).
    if (list === 'medals') {
      const count = (row: RewardRow) => Number((row.rowLabel.match(/\d+/) ?? ['0'])[0]);
      shown = shown.slice().sort((first, second) => count(first) - count(second));
    }
    const hasNotes = shown.some(row => row.note);
    return (list === 'targets' && band && bandCount === 1
      ? `<div class="reward-sub">${escapeForPage(band)}</div>` : '') +
      (list === 'ko'
        // KO1, KO2 and Defeat centred like the ranks above them (Roxanne, 27 Nov: "do the same for KO1").
        ? withRankBadges(`<div class="range-lines${hasNotes ? ' with-notes' : ''} group-ranking">${rewardLines(shown)}</div>`)
        : `<div class="range-lines${hasNotes ? ' with-notes' : ''}">${rewardLines(shown)}</div>`);
  }
  if (list === 'group') {
    // Alliance Championship (Roxanne, 27 Nov): the tiers are tabs, the alliance's own open
    // first; under the open tier its Prestige Rewards when it has them (big squares, a quiet
    // note) and its group ranks, each with the stars it gains or loses and its rewards.
    const prestige = shown.filter(row => row.section === 'prestige');
    return (tierTabsHtml ?? '') +
      (prestige.length
        ? '<div class="reward-sub">Prestige Rewards</div>' +
          (listNoteHtml ? listNoteHtml : '') +
          '<div class="prestige-grid">' + prestige.map(prestigeReward).join('') + '</div>' +
          '<div class="reward-sub">Group Ranking</div>'
        : '') +
      withRankBadges('<div class="range-lines with-notes group-ranking">' +
        rewardLines(shown.filter(row => row.section !== 'prestige')) + '</div>');
  }
  if (list === 'club') {
    // Fishing's Ice Fishing Club (mockup, Roxanne 27 Nov): drawn like the game, three
    // tracks side by side, each in its own band under its medal: free, then silver (one
    // pack), then gold (the second pack, two rewards a level). No lines between levels.
    // Gourmet Rally is drawn the same, under its own medals (Roxanne, 1 Dec: "the 3 levels with the 2 we can buy, we
    // already have that defined for fishing").
    // Ice Bomb Frenzy is drawn the same, under its three penguins; Holiday Greetings has two tracks, free and Heartfelt
    // Wish, written where there is no picture yet. A row's column is its section (free, silver, gold) when it has one.
    const clubType = eventTypeById(eventTypeId);
    const medals = clubType?.clubMedals ?? [];
    const names = clubType?.clubNames ?? [];
    const columns = names.length === 2 ? ['free', 'gold'] : ['free', 'silver', 'gold'];
    const medal = (name: string) => {
      const index = columns.indexOf(name);
      if (names[index] && !medals[index]) return `<span class="club-name">${escapeForPage(names[index])}</span>`;
      const file = medals[['bronze', 'silver', 'gold'].indexOf(name === 'free' ? 'bronze' : name)] ?? 'items/fishing-mockup/medal-' + (name === 'free' ? 'bronze' : name);
      return `<img src="${escapeForPage(imageUrl(file))}" alt="">`;
    };
    const bySection = shown.some(row => columns.includes(row.section));
    const levels: string[] = [];
    const byLevel = new Map<string, RewardRow[]>();
    for (const row of shown) {
      if (!byLevel.has(row.rowLabel)) { byLevel.set(row.rowLabel, []); levels.push(row.rowLabel); }
      byLevel.get(row.rowLabel)?.push(row);
    }
    // The widest row of each column, for the tiles' size (event-panel.css): only a track not of four tiles writes it.
    const widest = columns.map((column, index) => Math.max(0, ...levels.map(level => {
      const rows = byLevel.get(level) ?? [];
      return bySection ? rows.filter(row => row.section === column).length
        : index < 2 ? Math.min(1, Math.max(0, rows.length - index)) : Math.max(0, rows.length - 2);
    })));
    const tileCount = widest.reduce((sum, count) => sum + count, 0);
    const tileGaps = widest.reduce((sum, count) => sum + Math.max(0, count - 1), 0);
    const sizes = tileCount === 4 && tileGaps === 1 && columns.length === 3 ? ''
      : ` style="--club-tiles:${tileCount};--club-tile-gaps:${tileGaps};--club-columns:${columns.length}"`;
    return `<div class="club-grid${columns.length === 2 ? ' two' : ''}"${sizes}>` +
      '<span class="club-level"></span>' +
      columns.map(column => `<span class="club-cell ${column} head">${medal(column)}</span>`).join('') +
      levels.map(level => {
        const rows = byLevel.get(level) ?? [];
        const tiles = rows.map(rewardTile);
        const cell = (column: string, index: number) => bySection
          ? rows.filter(row => row.section === column).map(rewardTile).join('')
          : index < 2 ? tiles[index] ?? '' : tiles.slice(2).join('');
        return `<span class="club-level">${escapeForPage(level)}</span>` +
          columns.map((column, index) => `<span class="club-cell ${column}">${cell(column, index)}</span>`).join('');
      }).join('') + '</div>';
  }
  if (list === 'rates') {
    // Lucky Wheel and Kasia's Wish House: a row per reward, its chance, then the item with its name, in the game's
    // sections (Wish Rewards, Sincere Wish Rewards). Tundra Trading Station: what each item trades for in the event's
    // currency, then the item and its limit.
    const currency = RATE_CURRENCIES[eventTypeId] ?? '';
    const currencyFile = currency ? itemImageFile(currency) : '';
    const currencyUrl = currencyFile ? imageUrl(currencyFile.replace(/\.png$/, '')) : '';
    const rateLine = (row: RewardRow) =>
      `<div class="reward-row"><span class="reward-label${currencyUrl ? ' with-currency' : ''}">` +
      (currencyUrl ? `<img src="${escapeForPage(currencyUrl)}" alt="${escapeForPage(itemName(currency))}">` : '') +
      `${escapeForPage(row.rowLabel)}</span>` +
      `<span class="reward-items">${rewardTile(row)}<span class="rate-name">` +
      `${escapeForPage(itemName(row.itemId) + (row.quantity ? ' ×' + row.quantity.toLocaleString('en-US') : ''))}` +
      (row.note ? `<span class="rate-limit">${escapeForPage(row.note.replace(/^Limit\s*/, 'Limit: '))}</span>` : '') +
      '</span></span></div>';
    return sectionsOf(shown).map(section => sectionHeading(list, section) +
      '<div class="rate-lines">' + shown.filter(row => row.section === section).map(rateLine).join('') + '</div>').join('');
  }
  if (RANKED_REWARD_LISTS.includes(list)) {
    // Ranks of three digits ("101–150") get a wider column, so they stay on one line.
    const hasWideLabels = shown.some(row => /\d{3}/.test(row.rowLabel));
    const body = sectionsOf(shown).map(section =>
      sectionHeading(list, section) + rewardLines(shown.filter(row => row.section === section))).join('');
    // Winter Siege's strongholds are numbered, not ranked: no medals there.
    return withRankBadges(body, hasWideLabels ? 'wide-labels' : '', list !== 'conquest');
  }
  if (list === 'star' || list === 'daily') {
    // Win and Loss or draw on the left, like a rank (Roxanne, 27 Nov).
    const sided = shown.filter(row => row.section === 'win' || row.section === 'lose')
      .map(row => ({ ...row, rowLabel: row.section === 'win' ? 'W' : 'L/D' }));
    const others = shown.filter(row => row.section !== 'win' && row.section !== 'lose');
    return (sided.length ? withRankBadges(`<div class="range-lines">${rewardLines(sided)}</div>`, '', false) : '') +
      (others.length ? `<div class="reward-flat">${others.map(rewardTile).join('')}</div>` : '');
  }
  if (list === 'tier') {
    // Win Streak, Victory and Loss, each with how the tier changes.
    return '<div class="tier-rows">' + ['streak', 'win', 'lose'].map(section => {
      const inSection = shown.filter(row => row.section === section);
      if (!inSection.length) return '';
      const short: Record<string, string> = { streak: 'WS', win: 'W', lose: 'L' };
      return `<div class="reward-row"><span class="reward-label">${escapeForPage(short[section] ?? rewardSectionName(list, section))}` +
        `<small>${escapeForPage(inSection[0].rowLabel.replace('-', '−'))}</small></span>` +
        `<span class="reward-items">${inSection.map(rewardTile).join('')}</span></div>`;
    }).join('') + '</div>';
  }
  if (list === 'merchant' || list === 'shop') {
    // Each offer: the item, its price in the shop's currency and how many can be bought.
    const currency = list === 'merchant' ? 'winter-badge'
      : SHOP_BAND_CURRENCIES[eventTypeId + '|' + band] ?? SHOP_CURRENCIES[eventTypeId] ?? '';
    const currencyFile = currency ? itemImageFile(currency) : '';
    const currencyUrl = currencyFile ? imageUrl(currencyFile.replace(/\.png$/, '')) : '';
    // Each offer is a card drawn like the game's shop cards, in the event's colours: the item,
    // its limit, and the price on a light bar at the bottom (Roxanne, 27 Nov: "we'll use these
    // to design the shops to keep the familiarity ... a graphical element that is drawn based
    // on event").
    const eventStyle = `--shop-a:${eventTypeColor(eventTypeId)};--shop-b:${eventTypeColorEnd(eventTypeId)}`;
    const ownColors = SHOP_COLORS[eventTypeId];
    const look = eventTypeById(eventTypeId)?.shopLook;
    const shopStyle = (ownColors ? `--shop-a:${ownColors[0]};--shop-b:${ownColors[1]}` : eventStyle) + (look ? ';' + shopLookStyle(eventTypeId, look) : '');
    const daily = (row: RewardRow) => look && /^Daily Limit/.test(row.note ?? '') ? ' daily' : '';
    // Items only the winner may buy sit first in a gold card with a crown, as the game draws them (Roxanne, 29 Nov:
    // "Merge winner and everyone shop, keep the special format for the winner items").
    const exclusiveFirst = shown.filter(row => row.section === 'exclusive').concat(shown.filter(row => row.section !== 'exclusive'));
    return `<div class="shop-grid${look ? ' own-look' : ''}" style="${escapeForPage(shopStyle)}">` + exclusiveFirst.map(row =>
      (row.section === 'exclusive'
        ? `<div class="shop-card exclusive" title="${escapeForPage(SHOP_EXCLUSIVE_TEXT[eventTypeId] ?? 'Exclusive item')}">` + SHOP_CROWN
        // A hero's extra item keeps the event's own colours, so it stands out from the blue cards (Roxanne, 29 Nov:
        // "The normal ones are blue. We have to much red tint, we'll keep that for valeria's").
        : row.section === 'valeria'
          ? `<div class="shop-card hero-item" style="${escapeForPage(eventStyle)}"` +
            ` title="${escapeForPage(`Valeria's Radiant Honor adds this item to the shop from Lv. ${VALERIA_SHOP_LEVELS[row.itemId] ?? 1}`)}">` + SHOP_CAP
          : `<div class="shop-card${daily(row)}">` + (look?.snow ? SHOP_SNOW : SHOP_CAP)) +
      `<span class="shop-item">${rewardTile(row)}</span>` +
      (row.note ? `<span class="shop-limit">${escapeForPage(row.note.replace(/^(Daily Limit|Limit|Stock)\s*/, '$1: '))}</span>` : '') +
      '<span class="shop-price">' +
      (currencyUrl ? `<img src="${escapeForPage(currencyUrl)}" alt="${escapeForPage(itemName(currency))}">` : '') +
      // A price not seen in the game yet shows as "?" (Valeria's Lv. 6 and Lv. 10 items, from a guide).
      `${escapeForPage(row.rowLabel || '?')}</span></div>`).join('') +
      '</div>';
  }
  // Any other list: a row per left words where the rewards have them, else one grid.
  return sectionsOf(shown).map(section => {
    const inSection = shown.filter(row => row.section === section);
    return sectionHeading(list, section) + (inSection.some(row => row.rowLabel)
      ? rewardLines(inSection) : `<div class="reward-flat">${inSection.map(rewardTile).join('')}</div>`);
  }).join('') + (list === 'milestones' && band ? expertChests(eventTypeId, band) : '');
}

// A shop's own colours as the style its cards read (event-panel.css, .own-look), with the festive pattern of its event.
function shopLookStyle(eventTypeId: string, look: ShopLook): string {
  const fade = (colours: string[]) => `linear-gradient(to bottom, ${colours.join(', ')})`;
  const event = eventTypeById(eventTypeId);
  const pattern = festivePattern(event?.barPattern ?? eventTypeById(event?.partOf ?? '')?.barPattern);
  const squares = Object.entries(look.squares ?? {}).map(([grade, [top, middle, low, border]]) =>
    `--${grade}-top:${top};--${grade}-middle:${middle};--${grade}-low:${low};--${grade}-border:${border}`);
  return [`--card-fade:${fade(look.card)}`, `--daily-fade:${fade(look.daily)}`, `--price-bar:${look.price}`, `--daily-price-bar:${look.dailyPrice}`,
    `--price-ink:${look.ink}`, `--daily-price-ink:${look.dailyInk ?? look.ink}`, `--milestone-line:${look.line}`,
    `--snow:${look.snow?.[0] ?? '#f4fbff'}`, `--daily-snow:${look.snow?.[1] ?? '#f4fbff'}`, `--card-pattern:${pattern?.card ?? 'none'}`, `--daily-pattern:${pattern?.dailyCard ?? pattern?.card ?? 'none'}`, ...squares].join(';');
}

// A pack on a card like the shop cards (Roxanne, 30 Nov: "try to mimic the visuals in game like you did for the
// shops", then "I like your card, it's cleaner"): its name when the event has several packs, the rewards, how many can
// be bought and the price. Prices are the bubble amounts (Roxanne, 29 Nov); no value badge (Roxanne, 30 Nov: "we don't
// need the %").
// The colour of a pack's card by its grade's word, from the game's Mark of Valor packs (Common green, Uncommon blue,
// Rare purple, Epic and Mythic gold). Artisan's Trove's Classic, Exquisite and Sublime are versions of a pack, not
// grades, so they colour nothing (Roxanne, 2 Dec).
const PACK_RARITY_COLORS: [string, string][] = [['Common', 'green'], ['Uncommon', 'blue'], ['Rare', 'purple'],
  ['Epic', 'orange'], ['Mythic', 'orange']];

// Only some of an event's packs, as one kind among others (Harvests and Feasts' Packs): their bands, the kind's place in
// the picker, a colour per grade word, the Extra Course table before the rewards, and the cards alone.
interface PackChoice { bands?: (band: string) => boolean; grade?: number; colours?: Record<string, string>; table?: boolean; cardsOnly?: boolean }

// The three pick slots of a custom chest and its small pop-up: each choice as its tile alone, picture and amount; one tap
// puts it in the slot that opened the pop-up, and the same item can fill more than one slot (Roxanne, 2 Dec: "The
// choice is for each item, we can select 3 of the same type per pack, it would be easier if the popup was smaller, only
// had the items logo and quantities without the checkboxes and text, one click selects it"). main.ts opens and fills.
const SWAP_MARK = '<svg class="pick-swap" viewBox="2.5 4.5 19 15" aria-hidden="true"><path d="M4 9h12l-3-3M20 15H8l3 3" ' +
  'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// One button on the title line clears the picks of every card of the pack, shown once there is a pick (Roxanne, 2 Dec:
// "one per the entire pack, on the title line, aligned right with the cards").
// Drawn as the head's other buttons are (Add results): a line icon in the event's colour fading to the text's, its word
// under it (Roxanne, 2 Dec: "It doesn't really fit the style of icons we used in the project, like edit or add results").
const PICK_RESET = '<button type="button" class="add-results-top pick-reset" data-pick-reset aria-label="Clear the picks">' +
  '<svg class="add-results-icon" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="pick-reset-colour" x1="0" y1="0" ' +
  'x2="1" y2="1"><stop offset="0" style="stop-color: var(--event-color)"/><stop offset="1" style="stop-color: var(--text)"/>' +
  '</linearGradient></defs><g fill="none" stroke="url(#pick-reset-colour)" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round"><path d="M7.5 16a8.5 8.5 0 1 0 2.5-6"/><path d="M8.5 4.5v5.5h5.5"/></g></svg><span>Reset</span></button>';
function hasPickPacks(eventTypeId: string): boolean {
  return rewardsOf(eventTypeId, 'pack').some(row => row.section === 'choice');
}
// The slots go in the card; the pop-up right after the card, outside it, so nothing of the card's layout reaches it.
const PICK_SHEET_SPLIT = '<!--pick-sheet-->';
function pickSlots(choices: RewardRow[]): string {
  const slot = plainRewardTile({ ...choices[0], itemId: 'pick-slot', tile: 'none', quantity: 0 });
  const tiles = choices.map(choice => `<button type="button" class="pick-choice" data-pick-choice ` +
    `aria-label="${escapeForPage(itemName(choice.itemId) + ' ×' + choice.quantity.toLocaleString('en-US'))}">${plainRewardTile(choice, { swap: true })}</button>`);
  return `<span class="pack-line pick-slots" data-pick-slots data-empty-slot="${escapeForPage(slot)}">` +
    [0, 1, 2].map(index => `<button type="button" class="pick-open" data-pick-open="${index}" aria-label="Select an item">${slot}</button>`).join('') +
    '</span>' + PICK_SHEET_SPLIT +
    pickBox('Select an item', tiles);
}

function packsFold(eventTypeId: string, only: PackChoice = {}): string {
  const rows = rewardsOf(eventTypeId, 'pack').filter(row => !only.bands || only.bands(row.band));
  if (!rows.length) return '';
  const style = `--shop-a:${eventTypeColor(eventTypeId)};--shop-b:${eventTypeColorEnd(eventTypeId)}`;
  const bands: string[] = [];
  for (const row of rows) if (!bands.includes(row.band)) bands.push(row.band);
  const pointsFile = itemImageFile('top-up-points');
  const pointsUrl = pointsFile ? imageUrl(pointsFile.replace(/\.png$/, '')) : '';
  const gemsFile = itemImageFile('gems');
  const gemsUrl = gemsFile ? imageUrl(gemsFile.replace(/\.png$/, '')) : '';
  // Resources (meat, wood, coal, iron, steel) come after the other items (Roxanne, 30 Nov: "keep resources together cause
  // it makes sense").
  const isResource = (itemId: string) => /^(meat|wood|coal|iron|steel)-/.test(itemId);
  // Packs that come in versions (Dawn Market, Dawn of Wisdom, Artisan's Trove): each pack has its own small choice of
  // versions above its card, because in the game one version of each pack can be bought (Roxanne, 2 Dec: "put the
  // versions small in front of every pack, so each pack has its own choice"). Each version is the pack's crate (grey,
  // silver, gold, red, then the blue icy one) with the version's item in its corner; all in full colour, the picked one
  // with a glow that follows its shape, the first picked at first (Roxanne, 2 Dec: "the selected one gets the glow, do
  // not dim the rest").
  // A band is its version alone ("Classic"), or its version and its pack ("Fire Crystal · Gleam of Hope").
  const eventType = eventTypeById(eventTypeId);
  const isByVersion = Boolean(eventType?.packsByVersion) && only.grade === undefined;
  const versionOf = (band: string) => band.split(' · ')[0];
  const packOf = (band: string) => band.split(' · ')[1] ?? '';
  const versions: string[] = [];
  const packNames: string[] = [];
  if (isByVersion) for (const band of bands) {
    if (!versions.includes(versionOf(band))) versions.push(versionOf(band));
    if (!packNames.includes(packOf(band))) packNames.push(packOf(band));
  }
  const versionPicture = (version: string, packIndex: number): string => {
    const crate = eventType?.packTierPictures?.[packIndex];
    if (crate) return imageUrl(crate);
    // "{pack}" in the name is the pack's number, for packs whose chests differ (Artisan's Trove Charms: iron, silver,
    // gold, red, blue; Roxanne, 2 Dec: "The game is the truth").
    const prefix = eventType?.packVersionPictures?.replace('{pack}', String(packIndex + 1));
    return prefix ? imageUrl(prefix + version.toLowerCase().replace(/ /g, '-')) : '';
  };
  const versionItem = (version: string): string => {
    const itemId = eventType?.packVersionItems?.[version];
    const file = itemId ? itemImageFile(itemId) : '';
    return file ? imageUrl(file.replace(/\.png$/, '')) : '';
  };
  const versionChoice = (packIndex: number): string => '<div class="pack-versions">' + versions.map((version, index) => {
    const picture = versionPicture(version, packIndex);
    const item = versionItem(version);
    return `<label class="pack-version" title="${escapeForPage(version)}"><input type="radio" ` +
      `name="pack-version-${escapeForPage(eventTypeId)}-${packIndex}" class="version-${index}"${index === 0 ? ' checked' : ''} ` +
      `aria-label="${escapeForPage(version)}">` +
      (picture ? `<img class="pack-version-crate" src="${escapeForPage(picture)}" alt="">` : `<span>${escapeForPage(version)}</span>`) +
      (item ? `<img class="pack-version-item" src="${escapeForPage(item)}" alt="">` : '') + '</label>';
  }).join('') + '</div>';
  // A free pack beside them has no grade and leaves theirs (the Silver Shell Packs).
  const allRated = bands.filter(band => !band.startsWith('Free ')).every(band => PACK_RARITY_COLORS.some(([word]) => new RegExp(`\\b${word}\\b`).test(band)));
  const cards = bands.map(band => {
    const inPack = rows.filter(row => row.band === band);
    const price = inPack.find(row => row.section === 'price');
    const gems = inPack.find(row => row.itemId === 'gems' && row.section !== 'price');
    // The rewards the player picks in a custom chest (section 'choice'), as the game's "+" slots: a "+" tile with how
    // many picks, then the options, on a line of their own above the fixed rewards.
    const choices = inPack.filter(row => row.section === 'choice');
    // The Extra Course table goes before the rewards, with its count, then "+" (Roxanne, 1 Dec 19:16-19:33: the game's
    // layout on the pack card we have, "we're adding a new type on the last one").
    const table = only.table ? inPack.find(row => row.itemId.startsWith('extra-course')) : undefined;
    const items = inPack.filter(row => row !== price && row !== gems && row !== table && row.section !== 'choice');
    const ordered = items.filter(row => !isResource(row.itemId)).concat(items.filter(row => isResource(row.itemId)));
    // The rewards laid out by how many the pack has, gems included (Roxanne, 30 Nov: "can we have 6 items use the 3 and
    // 3, then the 7&8 do 4 and 4, then 9-10 use 5&5"), with the limit and the price on the right ("I think all of them
    // can fit the remaining and cost on the right"). A pack of 9 with gems writes the gems on the right and lays out the
    // other 8 as 4 and 4 ("can we redo the packs with 9 items as 4x2 and the gems written on the right"); more than 10
    // do the same in lines of 4 ("Just show them on 3 lines, and for the one with 13 will be 4x3 and the gems will be on
    // the right"). Otherwise the gems are a tile like the other rewards, as in the game's Mark of Valor packs.
    const count = ordered.length + (gems ? 1 : 0);
    // Every odd pack with gems does as the pack of 9: the gems above the limit, the rest in even lines, 4 for a pack of 5,
    // 3 and 3 for 7, 4 and 4 for 9 (Roxanne, 29 Dec: "The same for all uneven packs").
    const isOdd = count > 1 && count % 2 === 1 && Boolean(gems) && !choices.length;
    const besideCount = isOdd ? count - 1 : count;
    const layout = count > 10 ? 'tall' : besideCount <= 6 && besideCount !== 4 ? 'side' : isOdd || count > 6 ? 'rows' : 'side';
    const gemsBeside = (isOdd || layout === 'tall') && Boolean(gems);
    const tiles = gemsBeside || !gems ? ordered : [gems].concat(ordered);
    // At most 4 on a line, so the limit and the price keep their room on the right of every card (Roxanne, 9 Dec, on
    // the 5x2 packs cut on the laptop: "do we need to make 4 the max and show 3 rows?", then "ok, do it"): a pack of 5 without gems
    // is 3 and 2 like the other small packs, a pack of 10 is 4, 4 and 2.
    let perLine = layout === 'side' ? 3 : 4;
    const lines: RewardRow[][] = [];
    // A custom chest, 3 by 2 as in the game: the three "+" slots on top, the fixed rewards under them. A slot opens the
    // choices in the site's pop-up; the picks fill the slots, each with the swap mark (Roxanne, 2 Dec: "3x2 and instead
    // the pop-up should match the site style and also let me pick which one i want and fill those 3 boxes with my picks
    // like it would in game with a swap icon").
    let picker = '';
    let pickSheet = '';
    if (choices.length) {
      perLine = 3;
      lines.push([], tiles);
      [picker, pickSheet] = pickSlots(choices).split(PICK_SHEET_SPLIT);
    } else for (let start = 0; start < tiles.length; start += perLine) lines.push(tiles.slice(start, start + perLine));
    const gemsText = gems ? `${gemsUrl ? `<img src="${escapeForPage(gemsUrl)}" alt="">` : ''}` +
      `${escapeForPage(gems.quantity.toLocaleString('en-US'))}` : '';
    const buy = (gemsBeside ? `<span class="pack-gems pack-gems-beside">${gemsText}</span>` : '') +
      (price?.note ? `<span class="shop-limit pack-limit">${escapeForPage(price.note).replace(/ (\S+ \S+)$/, ' <span class="pack-limit-words">$1</span>')}</span>` : '') +
      // A free pack (price 0) says "Free" on its button, as the game does (Kasia's Free Pack, her screenshot of 27 Nov).
      (price && price.quantity === 0 ? '<span class="shop-price pack-price">Free</span>' : '') +
      (price && price.quantity > 0 ? '<span class="shop-price pack-price">' +
        (pointsUrl ? `<img src="${escapeForPage(pointsUrl)}" alt="${escapeForPage(itemName('top-up-points'))}">` : '') +
        `${escapeForPage(price.quantity.toLocaleString('en-US'))}</span>` : '');
    const itemLines = lines.map(line => line.length ? `<span class="pack-line">${line.map(rewardTile).join('')}</span>` : picker).join('');
    const gradeClass = only.grade !== undefined ? ` grade-${only.grade}` : isByVersion ? ` version-${versions.indexOf(versionOf(band))}` : '';
    // No title on the cards; a pack's grade shows in its colour, green, blue, purple, then orange, as the game colours
    // its Common to Mythic packs (Roxanne, 30 Nov: "no titles for the cards, but also they will follow the colours,
    // green, blue, and so on").
    // Only when every pack of the event has a grade word, so one stray word (a custom chest's "Exquisite") colours nothing.
    const rarity = allRated ? PACK_RARITY_COLORS.find(([word]) => new RegExp(`\\b${word}\\b`).test(band)) : undefined;
    const ownColour = only.colours ? Object.keys(only.colours).find(word => new RegExp(`\\b${word}\\b`).test(band)) : undefined;
    const colorClass = ownColour && only.colours ? ` pack-colored tile-${only.colours[ownColour]}` : rarity ? ` pack-colored tile-${rarity[1]}` : '';
    const tableFile = table ? itemImageFile(table.itemId) : '';
    const tableHtml = table ? `<span class="pack-table">${tableFile ? `<img src="${escapeForPage(imageUrl(tableFile.replace(/\.png$/, '')))}" alt="">` : ''}` +
      `<b>×${table.quantity}</b></span><span class="pack-plus">+</span>` : '';
    return `<div class="pack-card pack-${layout} pack-per-${perLine}${gradeClass}${colorClass}${table ? ' pack-with-table' : ''}">` + SHOP_CAP +
      `<span class="pack-body"><span class="pack-items">${table ? tableHtml + `<span class="pack-table-items">${itemLines}</span>` : itemLines}</span>` +
      `<span class="pack-buy">${buy}</span></span></div>` + pickSheet;
  });
  if (only.cardsOnly) return cards.join('');
  const body = isByVersion ? packNames.map((packName, packIndex) => '<div class="pack-tier">' + versionChoice(packIndex) +
    cards.filter((_, index) => packOf(bands[index]) === packName).join('') + '</div>').join('') : cards.join('');
  const packCount = isByVersion ? packNames.length : bands.length;
  return `<details open><summary>${packCount > 1 ? 'Packs' : 'Pack'}</summary>` +
    `<div class="pack-grid" style="${escapeForPage(style)}">${body}</div></details>`;
}

// The snow on top of a shop card, as the game draws it: thicker at the corners, with a drip
// near each, thin in the middle.
// The game's snow on New Year's shop: a thin strip along the card's top that drips at its corners, more at the right.
const SHOP_SNOW = '<svg class="shop-cap thin" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">' +
  '<path d="M0 0H100V11.6C96.8 11.6 94.7 10 93.4 6.8C92.6 4.6 91 3.4 89 3.4C86.4 3.4 86.2 6.2 83.4 6.2C80.2 6.2 79 3.4 75 3.4H25C21 3.4 20 5.1 16.6 5.1C13.4 5.1 13 3.4 9.4 3.4C3.6 3.4 3.2 7.6 0 11Z"/></svg>';
const SHOP_CAP = '<svg class="shop-cap" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">' +
  '<path d="M0 0H100V7.5C97.5 7.5 97 11.5 94.5 11.5C92 11.5 92 6.2 88 5.4C72 4 28 4 12 5.4C8 6.2 8 11.5 5.5 11.5C3 11.5 2.5 7.5 0 7.5Z"/></svg>';

// The crown on top of an exclusive item's card, in place of the snow.
const SHOP_CROWN = '<svg class="shop-crown" viewBox="0 0 40 14" aria-hidden="true">' +
  '<path d="M4 13L2 3L11 8L20 1L29 8L38 3L36 13Z"/></svg><span class="shop-exclusive">Exclusive Item</span>';
// The Radiant Honor level at which Valeria adds each item to the State of Power Shop (a guide: Lv. 1 the Random Chief
// Charm Material Chest, Lv. 6 10 Books of Knowledge, Lv. 10 a Common Expert Sigil; the first seen in her screenshot).
const VALERIA_SHOP_LEVELS: Record<string, number> = {
  'svs-hero-chest': 1, 'book-of-knowledge': 6, 'common-expert-sigil': 10
};

// Shops whose cards are not in the event's colours: State of Power's are blue, as in the game.
const SHOP_COLORS: Record<string, [string, string]> = {
  svs: ['#5AACEB', '#2A66BE']
};
// The game's words for who may buy an exclusive item.
const SHOP_EXCLUSIVE_TEXT: Record<string, string> = {
  svs: 'Only the State of Power winner can purchase the exclusive items'
};

// An event's merchant or shop is a tab of its own, apart from its rewards (Roxanne, 27 Nov:
// "merchant has to be separate from rewards because many events have one").
const MERCHANT_LISTS = ['merchant', 'shop'];

function rewardsFold(eventTypeId: string, state: RewardViewState, merchant = false, onlyList = ''): string {
  const all = rewardsOf(eventTypeId).filter(row => !onlyList || row.list === onlyList);
  if (!all.length) return '';

  const present: string[] = [];
  for (const row of all) if (!present.includes(row.list)) present.push(row.list);
  // Missions have a fold of their own; an expert's extra chests show with the daily chests.
  // Showdown's Victory Points per day are what its results are counted with, not a reward (Roxanne, 28 Nov
  // night: "those are the results, aren't they?"): the Total score reads them; Rewards does not show them.
  const lists = rewardListsOf(eventTypeId, present.filter(one => one !== 'missions' && one !== 'expert' && one !== 'horns' && one !== 'pack' &&
    one !== 'wish-board' && one !== 'wish-milestones' &&
    !(one === 'rates' && ratesInInfo(eventTypeId)) && MERCHANT_LISTS.includes(one) === merchant));
  if (!lists.length) return '';
  const chosenList = state.openList.get(eventTypeId);
  const list = chosenList && lists.includes(chosenList) ? chosenList : lists[0];

  const rows = rewardsOf(eventTypeId, list);
  const bands: string[] = [];
  for (const row of rows) if (row.band && !bands.includes(row.band)) bands.push(row.band);
  const chosenBand = state.openBand.get(eventTypeId + '|' + list);
  const ownBand = state.ownBand.get(eventTypeId + '|' + list);
  const band = chosenBand && bands.includes(chosenBand) ? chosenBand
    : ownBand && bands.includes(ownBand) ? ownBand : bands[0] ?? '';
  let shown = band ? rows.filter(row => row.band === band) : rows;
  // A ladder (points targets, medal counts) runs from the smallest number in its left
  // words, as in the game.
  if (NUMBERED_REWARD_LISTS.includes(list)) {
    shown = shown.slice().sort((left, right) => firstNumberIn(left.rowLabel) - firstNumberIn(right.rowLabel));
  }

  let html = `<details class="points-list rewards-fold" open><summary>${merchant ? 'Shop' : 'Rewards'}</summary>`;
  // Every list one after another, each under its own heading, its tiers or bands as tabs
  // (Alliance Championship's look, for every event, Roxanne 27 Nov).
  if (lists.length) {
    // Tundra Arms League: each list on a tab of its own (Roxanne, 27 Nov: "championship glory
    // seems like something that could stand on it's own, so maybe more tabs inside rewards").
    const listTabs = Boolean(eventTypeById(eventTypeId)?.rewardListTabs) && lists.length > 1;
    if (listTabs) {
      html += `<div class="info-tabs rank-tabs list-tabs" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor(eventTypeId))}">` +
        lists.map(one =>
          `<button type="button" class="info-tab" role="tab" aria-selected="${one === list}"` +
          ` data-reward-list="${escapeForPage(eventTypeId + '|' + one)}">` +
          `${escapeForPage(rewardListName(eventTypeId, one))}</button>`).join('') + '</div>';
    }
    for (const one of listTabs ? [list] : lists) {
      const oneRows = rewardsOf(eventTypeId, one);
      const oneBands: string[] = [];
      for (const row of oneRows) if (row.band && !oneBands.includes(row.band)) oneBands.push(row.band);
      // The alliance's own tier opens first; the other tiers stay one tap away.
      const chosenOne = state.openBand.get(eventTypeId + '|' + one);
      const ownOne = state.ownBand.get(eventTypeId + '|' + one);
      const oneBand = chosenOne && oneBands.includes(chosenOne) ? chosenOne
        : ownOne && oneBands.includes(ownOne) ? ownOne : oneBands[0] ?? '';
      const oneShown = oneBand ? oneRows.filter(row => row.band === oneBand) : oneRows;
      // The tiers are tabs like the event's own tabs (Roxanne, 27 Nov).
      const bandButtons = oneBands.length > 1
        ? `<div class="info-tabs rank-tabs${listTabs ? ' sub-tabs' : ''}" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor(eventTypeId))}">` +
          oneBands.map(item =>
            `<button type="button" class="info-tab" role="tab" aria-selected="${item === oneBand}"` +
            ` data-reward-band="${escapeForPage(eventTypeId + '|' + one + '|' + item)}">` +
            `${escapeForPage(one === 'chests' ? 'Day ' + item : rewardBandName(item))}</button>`).join('') + '</div>'
        : '';
      // Rewards that depend on winning or losing are tabs, one or the other (Roxanne, 27 Nov:
      // "if we have rewards separated by if, if it's a win or a rank or a tier, we will show
      // them in tabs").
      const sideOf = (row: RewardRow) => row.section.replace(/^personal-/, '');
      // Every list split into winning and losing (Showdown's Daily, Star and Ranking, Tundra Arms
      // League's Combatant); Winter Siege's tiers stay rows, each a result of its own.
      // Lists without ranks (Showdown's Daily and Star) write Win and Loss on the left instead
      // (Roxanne, 27 Nov: "WIN and LOSS can be on the left for those cases").
      const sides = !['tier', 'star', 'daily'].includes(one)
        ? ['win', 'lose'].filter(side => oneShown.some(row => sideOf(row) === side)) : [];
      const chosenSide = state.openBand.get(eventTypeId + '|' + one + '-side');
      const side = sides.length > 1 ? (chosenSide && sides.includes(chosenSide) ? chosenSide : sides[0]) : '';
      const sideButtons = side
        ? `<div class="info-tabs rank-tabs sub-tabs" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor(eventTypeId))}">` +
          sides.map(item =>
            `<button type="button" class="info-tab" role="tab" aria-selected="${item === side}"` +
            ` data-reward-band="${escapeForPage(eventTypeId + '|' + one + '-side|' + item)}">` +
            `${escapeForPage(rewardSideName(one, item))}</button>`).join('') + '</div>'
        : '';
      // Under a side's tab its rows lose their heading: the tab already says it.
      const sideShown = side
        ? oneShown.filter(row => sideOf(row) === side).map(row => ({ ...row, section: '' })) : oneShown;
      const note = pointSourcesInList(eventTypeId, 'rewards').find(source => {
        const where = pointSourceDayName(source.id);
        return where === one + '|' + oneBand || (!oneBand && where === one);
      });
      const noteHtml = note
        ? `<p class="points-note reward-note">${escapeForPage(pointSourceTask(note.id, heroDay))}</p>` : '';
      html += one === 'group'
        ? `<div class="reward-sub">${escapeForPage(rewardListName(eventTypeId, one))}</div>` +
          rewardListHtml(one, oneBand, 1, oneShown, eventTypeId, noteHtml, bandButtons)
        // A list of one event says what its rows count when that is not obvious (Reapers Captured, Coins Collected).
        : ((lists.length > 1 && !listTabs) || TITLED_LISTS.includes(one) ? `<div class="reward-sub">${escapeForPage(rewardListName(eventTypeId, one))}</div>` : '') +
          bandButtons + noteHtml + (one === 'combatant'
            ? combatantRewards(oneShown, side, sideButtons)
            : sideButtons + rewardListHtml(one, oneBand, oneBands.length, sideShown, eventTypeId));
    }
    return html + '</details>';
  }
  if (lists.length > 1) {
    html += `<div class="reward-tabs" style="grid-template-columns:repeat(${lists.length},1fr)">` +
      lists.map(one =>
        `<button type="button" class="reward-tab${one === list ? ' on' : ''}"` +
        ` data-reward-list="${escapeForPage(eventTypeId + '|' + one)}">` +
        `${escapeForPage(rewardListName(eventTypeId, one))}</button>`).join('') +
      '</div>';
  }
  if (bands.length > 1) {
    const hasLongNames = bands.some(one => one.length > 8);
    html += `<div class="reward-bands${hasLongNames ? ' long-names' : ''}">` +
      bands.map(one =>
        `<button type="button" class="reward-band${one === band ? ' on' : ''}"` +
        ` data-reward-band="${escapeForPage(eventTypeId + '|' + list + '|' + one)}">` +
        `${escapeForPage(rewardBandName(one))}</button>`).join('') + '</div>';
  }

  // The note written for this list, and band, of this event's rewards.
  const listNote = pointSourcesInList(eventTypeId, 'rewards').find(source => {
    const where = pointSourceDayName(source.id);
    return where === list + '|' + band || (!band && where === list);
  });
  const listNoteHtml = listNote
    ? `<p class="points-note reward-note">${escapeForPage(pointSourceTask(listNote.id, heroDay))}</p>` : '';
  // Alliance Championship's tier list places its note under its Prestige Rewards heading.
  if (list !== 'group') html += listNoteHtml;

  html += rewardListHtml(list, band, bands.length, shown, eventTypeId, list === 'group' ? listNoteHtml : '');

  return html + '</details>';
}

// A plan's words (Flame and Fangs): as short as the alliance's own message, with the game's
// pictures in place of words and their details on hover (Roxanne, 27 Nov night: "this cannot be
// more wordy than the discord message, we are adding all the icons we need ... use the hover").
// {agnes} is Agnes, {core} a Crystallite Core, **x** a warning.
// The details show in the site's tip (the Invites one): on hover on a computer, on a tap on a phone.
const PLAN_PICTURES: Record<string, { file: string; title: string; tip?: [string, string] }> = {
  agnes: { file: 'experts/agnes', title: 'Agnes',
    tip: ['Efficient Recon', 'Execute All, and 8 extra Intel missions a day. Refreshes at 00:00 UTC.'] },
  core: { file: 'items/crystallite-core', title: 'Crystallite Core' }
};
function planWords(written: string): string {
  const picture = (name: string) => {
    const known = PLAN_PICTURES[name];
    if (!known) return '';
    const image = `<img class="plan-icon" src="${escapeForPage(imageUrl(known.file))}" alt="${escapeForPage(known.title)}">`;
    return known.tip
      ? `<span class="plan-tip" tabindex="0">${image}<span class="tip"><b>${escapeForPage(known.tip[0])}</b>` +
        `${escapeForPage(known.tip[1])}</span></span>`
      : image;
  };
  return escapeForPage(written)
    .replace(/\{(\w+)\}/g, (_all, name: string) => picture(name))
    // The warnings stand out in bold white (Don't claim; Don't use Agnes' skill before 08:00 on
    // Sunday); nothing else is bold (Roxanne, 27 Nov night: "we should add a don't touch agnes maybe
    // before 8utc in bold, then agnes at 8utc stays normal").
    .replace(/\*\*(.+?)\*\*/g, '<b class="plan-warning">$1</b>');
}

// The most a plan's phase brings, right after the phase's name (Roxanne, 27 Nov night: "after the
// preparation or event ... we put the 3 dots increasing in size, and then the core, and then the
// number"; "just 3 discrete dots"): three small growing dots in the event's colours, the game's
// picture, the amount; how it adds up on hover.
function planGainOf(eventTypeId: string, phaseLabel: string): string {
  const gain = phaseLabel ? eventTypeById(eventTypeId)?.planGains?.[phaseLabel] : undefined;
  if (!gain) return '';
  const core = PLAN_PICTURES.core;
  const colors = `--gain-from:${eventTypeColor(eventTypeId)};--gain-to:${eventTypeColorEnd(eventTypeId)}`;
  return `<span class="plan-gain" style="${escapeForPage(colors)}" title="${escapeForPage(gain[1])}">` +
    '<i class="small"></i><i class="bigger"></i><i class="biggest"></i>' +
    `<img class="plan-icon" src="${escapeForPage(imageUrl(core.file))}" alt="${escapeForPage(core.title)}">${gain[0]}</span>`;
}

// The whole run as one timeline.
// The rows whose points the player opened, so they stay open when the page is drawn
// again (a table arriving, a tab, another row picked).
let openPointRows = new Set<string>();
export function setOpenPointRows(rows: Set<string>): void {
  openPointRows = rows;
}

// The alliance's plan on the timeline's first row (Roxanne, 27 Nov): the R4s' button at
// the row's right, and the plan under the row's name as a banner.
export interface FirstRowPlan {
  button: string;
  banner: string;
  // What goes under the row's name without a banner (the SvS opponent on Matchmaking, svs-opponent.ts).
  after?: string;
}

// The alliances' own times under one of the timeline's rows (alliance-times-rows.ts): the row by its
// name, what goes after that name (Edit), and the rows, drawn in the line's colours at that row.
export interface TimesAtRow {
  label: string;
  head: string;
  rows: (line: string, dot: string) => string;
}

export function renderEventTree(tree: EventTree, firstRow?: FirstRowPlan, timesAt?: TimesAtRow): string {
  let rows = tree.rows;
  // A festival's packs on its timeline, where its parts' lines go, between the dates and the main line (Roxanne, 2 Dec:
  // "I want to see the packs in the main timeline", "on the page where the lines go"): each pack the Packs tab's line
  // as it is, its logo and a dot where it starts, a cap where it ends.
  // A festival's packs are not drawn on its timeline: their dates are on the Packs page, under the picker (Roxanne,
  // 5 Dec: "we are gonna remove the packs from the timeline representation, not the packs page").
  const packLines: Array<FestivalPack & { startMinute: number; endMinute: number }> = [];
  const side = tree.side;
  // A shop that stays open after the event (Flame and Fangs, Roxanne 27 Nov night: "the shop being
  // available for an extra day, we show that with a dotted line"): the event's end is a step with
  // no name, and a dotted line runs on to the shop's close.
  const shopDays = tree.shopDaysAfter || (eventTypeById(rows[0]?.eventTypeId ?? '')?.shopDaysAfter ?? 0);
  let dottedFrom = -1;
  const last = rows[rows.length - 1];
  if (shopDays && last?.isEndRow) {
    rows = rows.slice(0, -1).concat(
      { ...last, isEndRow: false, level: 1, label: '' },
      { ...last, minute: last.minute + shopDays * MINUTES_PER_DAY, key: (last.key ?? '') + '|shop' });
    dottedFrom = rows.length - 2;
  }
  // Where a plan's event starts after its preparation (Flame and Fangs); everything else starts with it.
  const planEventStart = rows.length && eventTypeById(rows[0].eventTypeId)?.instructionSteps
    ? rows[0].occurrence.startMinute : -Infinity;

  // Each part that opens and closes gets a narrow column of its own, always two wide
  // so the rows line up whether there is one part or two.
  const openingColumns = tree.openingSides.map(part => {
    const spans = (part.openings ?? []).map(opening => {
      // A ticket opening at the same moment as a row of the event starts on the first row at
      // that moment, where its time is written, so tickets that open together start level
      // (Roxanne, 27 Nov: "the match predictions and champion predictions start at the same
      // time ... only the end is different"; "the 0 is at elimination ... it has to start at
      // elimination").
      let from = rows.findIndex(row => !row.isSideRow && row.minute === opening.start);
      if (from === -1) {
        from = rows.findIndex(row =>
          row.openingPartKey === part.occurrence.key && row.openingStart === opening.start);
      }
      let to = rows.findIndex(row =>
        row.openingPartKey === part.occurrence.key && row.openingEnd === opening.end);
      if (to === -1) to = rows.findIndex(row => !row.isSideRow && row.minute === opening.end);
      if (to === -1) to = rows.findIndex((row, index) => index > from && row.minute >= opening.end);
      if (to === -1) to = rows.length - 1;
      return { from, to };
    }).filter(span => span.from !== -1);
    return { part, spans };
  });

  // A step whose row a ticket line starts on writes its line under the name (Match Predictions)
  // with a touch of the ticket's colour, so it reads as that line's (Roxanne, 27 Nov: "make the
  // purple a little more purple so we can tell it's for the purple line").
  const detailColorAt = new Map<number, string>();
  for (const column of openingColumns) {
    // A named ticket (Champion Prediction xN) has its own words; only the other one's are the step's.
    if (eventTypeById(column.part.occurrence.eventTypeId)?.windowMark === 'label') continue;
    for (const span of column.spans) {
      // The step written under a row at the moment the ticket opens (ROUND 1's Match Predictions).
      const minute = rows[span.from]?.minute;
      rows.forEach((row, index) => {
        if (index >= span.from && row.minute === minute && !row.isSideRow && row.detail) {
          const colors = logoColors(column.part.occurrence.eventTypeId);
          detailColorAt.set(index, `color-mix(in srgb, ${colors.light} 50%, ${colors.dark})`);
        }
      });
    }
  }

  // Left to right: Champion Prediction, Match Prediction, then the event's line (Roxanne,
  // 27 Nov: "the order should be championship tickets then elimination then the event line").
  // A single ticket line sits next to the event's line.
  const columnsLeftToRight = openingColumns.length === 1
    ? [undefined, openingColumns[0]] : openingColumns.slice().reverse();
  const openingCells = (index: number) => [0, 1].map(column => {
    const column0 = columnsLeftToRight[column];
    if (!column0) return '<span class="tree-side"></span>';
    const span = column0.spans.find(one => index >= one.from && index <= one.to);
    const state = !span ? '' : index === span.from ? 'start' : index === span.to ? 'end' : 'middle';
    if (!span) return '<span class="tree-side"></span>';
    // Predictions with no break between them are one line with one ticket at its top: where one closes and the next
    // opens at the same moment, the line runs on through its end mark (Roxanne, 8 Dec, on Icefire Warhymn League:
    // "It's enough to put one ticket at the top and then just go with a full line and put the end times").
    const runsOn = state === 'end' && column0.spans.some(other => other !== span && other.from === index);
    // The line fades from the ticket's darker colour where it opens, marked by a small
    // circle, to its lighter colour where it closes.
    const partTypeId = column0.part.occurrence.eventTypeId;
    const [darker, lighter] = darkerFirst(logoColors(partTypeId).light, logoColors(partTypeId).dark);
    const length = Math.max(1, span.to - span.from);
    const colorAt = (rowPlace: number) =>
      mixColors(darker, lighter, Math.min(1, Math.max(0, (rowPlace - span.from) / length)));
    const topHalf = `linear-gradient(${colorAt(index - 0.5)},${colorAt(index)})`;
    const bottomHalf = `linear-gradient(${colorAt(index)},${colorAt(index + 0.5)})`;
    return `<span class="tree-side ${runsOn ? 'middle' : state}" style="--side-top:${topHalf};--side-bottom:${bottomHalf}">` +
      (state === 'start'
        ? `<span class="tree-side-logo" title="${escapeForPage(eventTypeName(partTypeId))}">` +
          `${eventIcon(partTypeId)}</span>` +
          `<span class="tree-side-start" style="background:${darker}"></span>` : '') +
      (state === 'end' ? `<span class="tree-cap" style="background:${lighter}"></span>` : '') +
      '</span>';
  }).join('');

  const lastIndex = Math.max(1, rows.length - 1);
  // The line starts a little past the deepest shade, so the first dot still shows.
  const lineAt = (index: number) => 0.2 + 0.8 * Math.min(1, Math.max(0, index / lastIndex));

  const sideStartIndex = side ? rows.findIndex(row => row.minute >= side.occurrence.startMinute) : -1;
  // The side line ends on its own end row, or on the row at the same moment when it has none.
  const sideEndIndex = !side ? -1 : rows.some(row => row.isSideEnd)
    ? rows.findIndex(row => row.isSideEnd)
    : rows.findIndex(row => !row.isSideRow && row.minute >= side.occurrence.endMinute);
  const sideSpan = Math.max(1, sideEndIndex - sideStartIndex);
  const sideAt = (index: number) => (index - sideStartIndex) / sideSpan;
  const sideStepIndex = side ? rows.findIndex(row => row.isSideStep) : -1;
  const isDashedBelow = (index: number) => sideStepIndex !== -1 && index >= sideStepIndex;
  const sideStateAt = (index: number) => {
    if (!side || index < sideStartIndex || index > sideEndIndex) return '';
    return index === sideStartIndex ? 'start' : index === sideEndIndex ? 'end' : 'middle';
  };

  const mainEventTypeId = rows.length ? rows[0].eventTypeId : '';

  // A whole event whose parts have their own line colour (State of Power): each row
  // takes the colour of the part it is in, and the line blends from one part's colour
  // into the next between their rows. The other events fade along their bar's colours.
  const lineColorOf = (index: number): string => {
    for (let place = Math.min(index, rows.length - 1); place >= 0; place--) {
      const color = eventTypeById(rows[place].eventTypeId)?.lineColor;
      if (color) return color;
    }
    return '';
  };
  const hasPartColors = rows.some(row => Boolean(eventTypeById(row.eventTypeId)?.lineColor));
  const partColorAt = (place: number): string => {
    const at = Math.min(rows.length - 1, Math.max(0, place));
    const above = Math.floor(at), below = Math.ceil(at);
    return above === below ? lineColorOf(above) : mixColors(lineColorOf(above), lineColorOf(below), at - above);
  };
  // A plan's event (Flame and Fangs) is drawn in the event's own colours, the same as its calendar
  // (Roxanne, 27 Nov night: "the timeline is not in the event colors").
  const isPlan = Boolean(eventTypeById(mainEventTypeId)?.instructionSteps);
  const planStartIndex = isPlan ? Math.max(0, rows.findIndex(row => row.minute >= planEventStart)) : 0;
  const planColorAt = (place: number): string => mixColors(eventTypeColor(mainEventTypeId), eventTypeColorEnd(mainEventTypeId),
    Math.min(1, Math.max(0, (place - planStartIndex) / Math.max(1, lastIndex - planStartIndex))));
  const lineColorAt = (place: number): string =>
    hasPartColors ? partColorAt(place) : isPlan ? planColorAt(place)
      : softLineColor(fadeColorAt(mainEventTypeId, lineAt(place)));
  const linePiece = (from: number, to: number): string => `linear-gradient(${lineColorAt(from)},${lineColorAt(to)})`;

  // An event played at set times each day (Wild Brawl): the line is quiet, and lit in
  // the event's light colour from where a window opens to where it closes. Nothing here
  // is dimmed (dimming is only for the line in the day's panel); while the event runs,
  // the open window, or else the next one, stands out.
  const isPlayTimeline = rows.some(row => row.playOpensUntil !== undefined);
  const now = nowMinute();
  const playLight = isPlayTimeline ? logoColors(mainEventTypeId).light : '';
  const isRunning = rows.length > 0 && now >= rows[0].minute && now < rows[rows.length - 1].minute;
  const nowWindowStart = isRunning
    ? rows.find(row => row.playOpensUntil !== undefined && row.playOpensUntil > now)?.minute : undefined;
  // The window a row belongs to, by where it opens: its own row, or the row above a close.
  const windowOf = (index: number) => {
    const row = rows[index];
    if (!row) return null;
    if (row.playOpensUntil !== undefined) return { start: row.minute, end: row.playOpensUntil };
    const above = rows[index - 1];
    if (row.isPlayClose && above?.playOpensUntil !== undefined) return { start: above.minute, end: above.playOpensUntil };
    return null;
  };
  const playStateOf = (index: number) => {
    const window = windowOf(index);
    if (!window) return '';
    return window.start === nowWindowStart ? 'now' : 'open';
  };
  const quietLine = 'linear-gradient(rgba(255,255,255,0.14),rgba(255,255,255,0.14))';
  const litLine = () => `linear-gradient(${playLight},${playLight})`;

  const body = rows.map((row, index) => {
    // Lit between a window's opening row and its closing row.
    const isLitBelow = isPlayTimeline && row.playOpensUntil !== undefined;
    const isLitAbove = isPlayTimeline && Boolean(row.isPlayClose);
    const playState = playStateOf(index);
    // The shop's extra day and a plan's preparation have no line: dots run between their points
    // instead, laid out once the page is drawn (layOutTimelineDots). The preparation's grow, small,
    // bigger, then the big dot where something is done (Roxanne, 27 Nov night: "each of the big dots
    // should mark the point where we do something"); the shop's are even.
    const dotted = (_from: number) => 'transparent';
    const faded = () => 'transparent';
    const isPrepAbove = index > 0 && rows[index - 1].minute < planEventStart;
    const isPrepBelow = row.minute < planEventStart;
    const lineAbove = dottedFrom >= 0 && index > dottedFrom ? dotted(index - 0.5)
      : isPrepAbove ? faded()
      : !isPlayTimeline ? linePiece(index - 0.5, index)
      : isLitAbove ? litLine() : quietLine;
    const lineBelow = dottedFrom >= 0 && index >= dottedFrom ? dotted(index)
      : isPrepBelow ? faded()
      : !isPlayTimeline ? linePiece(index, index + 0.5)
      : isLitBelow ? litLine() : quietLine;
    const dotColor = row.minute < planEventStart ? eventTypeColorEnd(row.eventTypeId)
      : isPlayTimeline ? (playState ? playLight : 'rgba(255,255,255,0.35)')
      : row.isSideRow ? fadeColorAt(row.eventTypeId, lineAt(index)) : lineColorAt(index);
    const lineClass = (index === 0 ? ' first' : index === rows.length - 1 ? ' last' : '') +
      (isLitAbove ? ' lit-above' : '') + (isLitBelow ? ' lit-below' : '') +
      (playState === 'now' ? ' play-now' : '');

    // Each moment's time is written once (Roxanne, 27 Nov: "for all events the time showing only
    // once should be the standard practice"): a row at the same moment as the row above it has
    // no time and no dot of its own, and sits close under it.
    const repeatsTime = index > 0 && rows[index - 1].minute === row.minute && !row.isEndRow;
    // Christmas' timeline has white snowflakes for dots, as its bar has (Roxanne, 5 Dec: "snowflakes instead of round
    // dots", "white snowflakes").
    const festive = festivePattern(eventTypeById(mainEventTypeId)?.barPattern);
    const festiveDot = festive ? ' ' + festive.dotClass : '';
    const isGrowStop = isPlan && !repeatsTime && (row.minute < planEventStart || index === planStartIndex);
    const isEvenStop = dottedFrom >= 0 && index >= dottedFrom;
    const stop = isGrowStop ? ' data-dots="grow"' : isEvenStop ? ' data-dots="even"' : '';
    const mainLine = `<span class="tree-line${lineClass}"` +
      ` style="--line-above:${lineAbove};--line-below:${lineBelow}">` +
      (repeatsTime ? ''
        : row.isEndRow ? `<span class="tree-cap" style="background:${dotColor}"${stop}></span>`
        : row.level === 0 ? `<span class="tree-dot${festiveDot}" style="background:${festive ? festive.dotColour : dotColor}"${stop}></span>`
        : row.isSideRow ? ''
        : `<span class="tree-step-dot${festiveDot}" style="background:${festive ? festive.dotColour : dotColor}"${stop}></span>`) + '</span>';

    let sideCell = '';
    if (side) {
      const state = sideStateAt(index);
      const partTypeId = side.occurrence.eventTypeId;
      sideCell = `<span class="tree-side ${state}` +
        `${isDashedBelow(index - 1) ? ' dash-top' : ''}${isDashedBelow(index) ? ' dash-bottom' : ''}"` +
        ` style="--side-top:${fadePiece(partTypeId, sideAt(index - 0.5), sideAt(index))};` +
        `--side-bottom:${fadePiece(partTypeId, sideAt(index), sideAt(index + 0.5))}">` +
        // Its line starts with a circle under its logo, as the ticket lines do (Roxanne, 1 Dec 19:02: "Kasia's line
        // starts with a purple circle").
        (state === 'start'
          ? `<span class="tree-side-logo" title="${escapeForPage(eventTypeName(partTypeId))}">` +
            `${eventIcon(partTypeId)}</span>` +
            `<span class="tree-side-start" style="background:${fadeColorAt(partTypeId, sideAt(index))}"></span>` : '') +
        (row.isSideStep
          ? `<span class="tree-side-dot" style="background:${fadeColorAt(partTypeId, sideAt(index))}"></span>` : '') +
        (state === 'end'
          ? `<span class="tree-cap" style="background:${fadeColorAt(partTypeId, 1)}"></span>` : '') +
        '</span>';
    }

    const sideGoesOn = sideStateAt(index) === 'start' || sideStateAt(index) === 'middle';
    // The row the alliances' times hang under (Foundry's and Canyon's Battle).
    const isTimesRow = Boolean(timesAt) && row.level === 0 && !row.isEndRow && !row.isSideRow &&
      row.label.toLowerCase() === (timesAt?.label ?? '').toLowerCase();
    const timesRows = isTimesRow && timesAt ? timesAt.rows(lineBelow, dotColor) : '';
    const hasPoints = row.pointSourceIds.length > 0;
    const noteHtml = row.note ? `<p class="tree-instructions">${escapeForPage(row.note)}</p>` : '';

    // The date only where the day changes; the time on every row.
    const rowDay = shownDayOf(row.minute);
    const isNewDay = index === 0 || shownDayOf(rows[index - 1].minute) !== rowDay;

    // A pack starts on the first row at or after its start and ends on the first at or after its end (the last row when
    // it runs past the timeline: Extra Course).
    const packCell = (pack: typeof packLines[number]) => {
      const from = rows.findIndex(one => one.minute >= pack.startMinute);
      let to = rows.findIndex(one => one.minute >= pack.endMinute && !one.isSideRow);
      if (to === -1) to = rows.length - 1;
      const state = from === -1 || index < from || index > to ? '' : index === from ? 'start' : index === to ? 'end' : 'middle';
      return `<span class="pk-line${state ? ' ' + state : ''}" style="--c:${escapeForPage(pack.colour ?? '')}">` +
        (state === 'start' ? `<span class="pk-logo" title="${escapeForPage(pack.name)}">${pack.logo ? `<img src="${escapeForPage(imageUrl(pack.logo))}" alt="">` : ''}</span><span class="pk-dot"></span>` : '') +
        (state === 'end' ? '<span class="pk-cap"></span>' : '') + '</span>';
    };
    // Left to right (Roxanne, 2 Dec 01:43, on Harvests): the island building's pack (Hope's Villa); the side part (Kasia),
    // then the finale's pack (Extra Course) on the same line after it; the main game's pack (Fertile Blessing); then the
    // main line. Every festival's packs by their kind (special-events.md).
    const packOfKind = (kind: string) => packLines.find(pack => pack.kind === kind);
    const islandPack = packOfKind('island');
    const finalePack = packOfKind('finale');
    const gamePack = packOfKind('game');
    const packsBefore = islandPack ? packCell(islandPack) : '';
    const packsAfter = gamePack ? packCell(gamePack) : '';
    const finaleCell = finalePack ? packCell(finalePack) : '';
    const sharedCell = finaleCell && !sideStateAt(index) && !/pk-line"/.test(finaleCell) ? finaleCell : sideCell;

    const inside = `<span class="tree-when">` +
      (isNewDay && !repeatsTime ? `<b>${escapeForPage(shortDayText(rowDay))}</b>` : '') +
      (repeatsTime ? '' : `<span>${escapeForPage(clockText(row.minute))}</span>`) + '</span>' +
      packsBefore + (packLines.length ? sharedCell : sideCell) + packsAfter + (openingColumns.length ? openingCells(index) : '') + mainLine +
      `<span class="tree-label${row.level === 0 && !row.isEndRow ? ' main' : ''}${row.isStage ? ' stage' : ''}` +
      `${eventTypeById(row.eventTypeId)?.instructionSteps && row.level > 0 ? ' instructions' : row.detail ? ' heading' : ''}` +
      `${row.isSideRow || row.isEndRow ? ' side-row' : ''}"` +
      // A ticket's rows are written in the ticket's own colour, like its line; other
      // rows beside the event use the light end of their bar.
      (row.openingPartKey ? ` style="color:${logoColors(row.eventTypeId).light}"`
        : row.isSideRow ? ` style="color:${barFadeColors(row.eventTypeId).light}"` : '') + '>' +
      (row.isCurrent ? PIN_ICON : '') +
      (row.isCancelled ? '<span class="cancelled-mark" aria-label="Cancelled">&times;</span> ' : '') +
      (eventTypeById(row.eventTypeId)?.instructionSteps ? planWords(row.label) : escapeForPage(row.label)) +
      planGainOf(row.eventTypeId, row.level === 0 ? row.label : '') +
      (row.subLabel ? `<span class="tree-sub">${escapeForPage(row.subLabel)}</span>` : '') +
      (row.detail ? `<span class="tree-detail"${detailColorAt.has(index) ? ` style="color:${detailColorAt.get(index)}"` : ''}>` +
        `${eventTypeById(row.eventTypeId)?.instructionSteps ? planWords(row.detail) : escapeForPage(row.detail)}</span>` : '') +
      (isTimesRow ? timesAt?.head ?? '' : '') +
      '</span>' +
      (hasPoints || row.note
        ? `<span class="tree-arrow" style="--arrow-color:${eventTypeById(mainEventTypeId)?.arrowColor ?? dotColor}"></span>` : '<span></span>');

    const plan = index === 0 && firstRow && !hasPoints && !noteHtml ? firstRow : null;
    // The plan sits under the row's name, at least as wide as it, and the button where
    // a row's arrow would be.
    const rowInside = plan
      ? inside.replace(/(<span class="tree-label[^"]*"[^>]*>)([\s\S]*?)<\/span><span><\/span>$/, (_whole, open: string, name: string) =>
          `${open}${plan.banner || plan.after === undefined ? `<span class="plan-stack"><span class="plan-name">${name}</span>${plan.banner}</span>` : name}` +
          `${plan.after ?? ''}</span>${plan.button || '<span></span>'}`)
      : inside;
    const rowClass = 'tree-row' +
      (plan?.banner ? ' has-plan' : '') +
      (row.level === 0 ? ' main' : row.isSideRow ? ' side' : ' nested') +
      // A plan's step on more than one line keeps its time and dot level with its first line.
      (eventTypeById(row.eventTypeId)?.instructionSteps && row.level > 0
        ? (row.label.includes('\n') || row.detail ? ' plan-lines' : '')
        : row.detail ? ' has-detail' : '') +
      (repeatsTime ? ' same-time' : '') +
      (row.isCurrent ? ' current' : '') +
      (row.isPicked ? ' picked' : '') +
      (playState === 'now' ? ' play-now' : '');
    // The highlight's halo takes the row's own colour.
    const rowKey = ` data-row-key="${escapeForPage(row.key ?? '')}"` +
      (row.isPicked ? ` style="--current-color:${dotColor}"` : '');

    if (!hasPoints && !noteHtml) {
      return `<div class="${rowClass}${isTimesRow && timesAt?.head ? ' times-head-row' : ''}"${rowKey}>${rowInside}</div>` + timesRows;
    }
    const sources = pointSourcesForDay(row.eventTypeId, row.dayNumber ?? 1)
      .filter(source => row.pointSourceIds.includes(source.id));
    const pointsKey = row.key || 'row-' + index;
    return `<details class="tree-item" data-points-key="${escapeForPage(pointsKey)}"` +
      `${openPointRows.has(pointsKey) ? ' open' : ''}><summary class="${rowClass}"${rowKey}>` +
      `${inside}</summary>` +
      `<div class="tree-points${sideGoesOn ? ' with-side' : ''}` +
      `${sideGoesOn && isDashedBelow(index) ? ' dash-side' : ''}"` +
      ` style="--line-below:${lineBelow}` +
      (sideGoesOn && side
        ? `;--side-color:${fadeColorAt(side.occurrence.eventTypeId, sideAt(index + 0.5))}` : '') +
      `">${noteHtml}${pointRows(row.eventTypeId, sources)}</div></details>`;
  }).join('');

  const dotColors = isPlan || dottedFrom >= 0
    ? ` style="--dots-from:${eventTypeColor(mainEventTypeId)};--dots-to:${eventTypeColorEnd(mainEventTypeId)}"` : '';
  return `<div class="event-tree${side ? ' has-side' : ''}${packLines.length ? ' has-packs' : ''}` +
    `${openingColumns.length ? ' has-two-sides' : ''}${dotColors ? ' has-gap-dots' : ''}"${dotColors}>${body}</div>`;
}

// The dots between a timeline's marked points, placed once the page is drawn, since only then are
// the rows' heights known: between two "grow" points a small and a bigger dot, as on the calendar's
// preparation; between two "even" points (the shop's extra day) dots of one size. The gaps are
// even, from the edge of one point to the edge of the next.
export function layOutTimelineDots(root: ParentNode): void {
  for (const tree of Array.from(root.querySelectorAll<HTMLElement>('.event-tree'))) {
    for (const old of Array.from(tree.querySelectorAll('.tree-gap-dots'))) old.remove();
    if (!tree.offsetHeight) continue;
    const box = tree.getBoundingClientRect();
    for (const kind of ['grow', 'even']) {
      const stops = Array.from(tree.querySelectorAll<HTMLElement>(`[data-dots="${kind}"]`));
      for (let index = 1; index < stops.length; index++) {
        const above = stops[index - 1].getBoundingClientRect();
        const below = stops[index].getBoundingClientRect();
        const gap = document.createElement('span');
        gap.className = 'tree-gap-dots ' + kind;
        gap.style.left = (above.left + above.width / 2 - box.left) + 'px';
        gap.style.top = (above.bottom - box.top) + 'px';
        gap.style.height = Math.max(0, below.top - above.bottom) + 'px';
        // The shop's day is a dashed line touching the circle above and the end below (Roxanne, 27 Nov
        // night: "it's connected to the end, it's connected to the big circle in front of it").
        gap.innerHTML = kind === 'grow' ? '<i class="small"></i><i class="bigger"></i>'
          : '<i></i>'.repeat(Math.max(2, Math.round((below.top - above.bottom + 4) / 9)));
        tree.appendChild(gap);
      }
    }
  }
}

export interface EventPanelOptions {
  // The alliance's tier for this run, with its edit for R4s, under the event's name.
  tierLineHtml?: string;
  tree: EventTree;
  // The day the player was looking at when they opened it.
  day: number;
  dayOfEvent: number;
  allianceTags: string;
  // Other alliances' own times for this event in these days.
  allianceTimes: Occurrence[];
  allianceTagsOf: (occurrence: Occurrence) => string;
  rewardView: RewardViewState;
  changeNote: string;
  // The day the event was opened from, when it was opened from a day's timeline.
  backToDay: number | null;
  // The Fortress Battles event's battles of its phase (empty for every other event).
  fortBattlesHtml: string;
  // Alliance Showdown's total score (empty for every other event).
  scoreHtml: string;
  // How past runs went, and the form that records this one (empty without results).
  resultsHtml: string;
  // The player's own entry for this run: their time, rank and note.
  personalHtml: string;
  // The tab the player last opened (Timeline is the first); the first tab when it is not
  // one of this event's.
  openTab: string;
  // Pencils in the head, for those allowed to edit this event's dates or this date.
  headPencils: string;
  // The form a pencil opened, shown in place at the top of the event's page.
  editFormHtml: string;
  // What sits at the right of the tabs' line while a tab is open, by tab: its edit icon,
  // or Cancel and Save while it is being edited.
  tabActions?: Record<string, string>;
  // The alliance's plan on the timeline's first row, for the events that have one.
  firstRowPlan?: FirstRowPlan;
  // The alliances' own times under the event's row, and the pop-up that asks before removing one.
  timesAt?: TimesAtRow;
  timesAskHtml?: string;
  // A stage (State of Power's Matchmaking, Preparation, Battle, Field Triage) opens its
  // whole event: the head names the event and spans all of it.
  wholeEvent?: { eventTypeId: string; startMinute: number; endMinute: number };
}


// One tab of an event's info.
interface InfoTab {
  id: string;
  label: string;
  html: string;
  // Drawn in the tab instead of the label's words (King of the Meadows' days: the game's leaf with the day's number).
  labelHtml?: string;
}

// A piece written as an open fold ("<details ...><summary>Rules</summary>...</details>")
// becomes a tab: the fold's title names the tab and what is inside is the tab's page.

function tabFromFold(id: string, foldHtml: string): InfoTab {
  const head = /^<details[^>]*><summary>([\s\S]*?)<\/summary>/.exec(foldHtml);
  if (!head || !foldHtml.endsWith('</details>')) return { id, label: '', html: foldHtml };
  // A fold's title could carry a count ("Points (12)"); a tab's name does not.
  const label = head[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s*\(\d+\)$/, '');
  return { id, label, html: foldHtml.slice(head[0].length, -'</details>'.length) };
}

// Two folds that share one tab (the rewards notes and the reward tiles): the first
// one's title, both contents.
function joinFolds(first: string, second: string): string {
  if (!first) return second;
  if (!second) return first;
  const inner = tabFromFold('', second).html;
  return first.slice(0, -'</details>'.length) + inner + '</details>';
}

// The tabs of one part of a special event, under its tab: its rules, then everything it holds, as its own panel would
// show them.
function partTabs(partId: string, options: { dayOfEvent: number; rewardView: RewardViewState }): InfoTab[] {
  return [
    { id: 'rules', label: 'Rules', html: rulesPage(partId, '') },
    { id: 'wish', label: 'Wish House', html: wishHousePage(partId) },
    tabFromFold('points', pointsList(partId, pointSourcesForDay(partId, options.dayOfEvent), true)),
    tabFromFold('pack', packsFold(partId)),
    ...rewardTabsOf(partId, options.rewardView),
    tabFromFold('rewards', joinFolds(notesFold(partId, 'rewards', 'Rewards'), rewardsFold(partId, options.rewardView))),
    tabFromFold('missions', missionsFold(partId, options.rewardView)),
    tabFromFold('merchant', rewardsFold(partId, options.rewardView, true))
  ].filter(tab => tab.html);
}

// Harvests and Feasts' parts, as Roxanne decided them (1 Dec; notes/work.md, the mockups on the branch harvest-design):
// one page each where she said so ("None of these have to be rules, rewards, missions ... Everything should be in one
// screen"), drawn like the game, the rules last in smaller words ("this is how the event works"). The facts are in
// data/catalog/festival.json.
interface FestivalData {
  dishes: { item: string; name: string; ingredients: [string, number][] }[];
  symphonyMissions: { icon: string; words: string }[];
  tablePictures: string[];
  menuNotes: { dishes: string; alliance: string };
  dishPoints: number;
  favoredPoints: number;
  requests: { perDay: number; atATime: number; sendPoints: number };
  questSources: { picture: string; title: string; rate: string; limit: string }[];
  venues: { picture: string; rank: string; name: string; tables: number[] }[];
  tableKinds: string[];
  tableRewards: [string, number, number, string][][];
  packGradeColours: Record<string, string>;
}
const FESTIVAL = festivalData as unknown as FestivalData;

function itemPicture(itemId: string, className = ''): string {
  const file = itemImageFile(itemId);
  return file ? `<img${className ? ` class="${className}"` : ''} src="${escapeForPage(imageUrl(file.replace(/\.png$/, '')))}" alt="">` : '';
}

function tileFor(itemId: string, quantity: number, tile: string): string {
  return rewardTile({ id: 'festival-' + itemId, eventTypeId: '', list: '', band: '', section: '', itemId, tile, quantity,
    source: '', sortOrder: 0, rowLabel: '', note: '' });
}

// What one reward list holds, without its fold; a band picked when asked.
function listPage(partId: string, view: RewardViewState, list: string, band = ''): string {
  const state: RewardViewState = { ...view, openBand: new Map(view.openBand) };
  if (band) state.openBand.set(partId + '|' + list, band);
  const fold = rewardsFold(partId, state, false, list);
  return fold ? tabFromFold(list, fold).html : '';
}

// The same, without the band tabs (one band shown on its own).
function bandPage(partId: string, view: RewardViewState, list: string, band: string): string {
  return listPage(partId, view, list, band).replace(/<div class="info-tabs[^"]*"[^>]*>(?:(?!<\/div>)[\s\S])*<\/div>/g, '');
}

function partRules(partId: string): string {
  const rules = rulesPage(partId, '');
  return rules ? `<div class="part-rules">${rules}</div>` : '';
}

// One line of a part's rules, shown as the note at the bottom of its page: the parts show what the rules say, so only
// what the page can't draw stays, as a note (Roxanne, 1 Dec 20:16 and 20:48).
function partNote(partId: string, startsWith: string): string {
  const line = Array.from(partRules(partId).matchAll(/<span class="note-line">([^<]*)<\/span>/g))
    .map(match => match[1]).find(words => words.includes(startsWith));
  return line ? `<p class="points-note part-note">${line}</p>` : '';
}

function chefHats(points: number): string {
  return ['personal-dining-points', 'alliance-dining-points'].map(item =>
    `<span class="dish-points">${itemPicture(item)}${points}</span>`).join('');
}

// A reward list's rows grouped by their words on the left, in order.
function rowsByLabel(rows: RewardRow[]): [string, RewardRow[]][] {
  const groups: [string, RewardRow[]][] = [];
  for (const row of rows) {
    const group = groups.find(([label]) => label === row.rowLabel);
    if (group) group[1].push(row); else groups.push([row.rowLabel, [row]]);
  }
  return groups;
}

// A festival's Packs (Harvests and Feasts, Roxanne 1 Dec 19:17-19:39): the pack picker packs with types use, its logos
// on top (a pack with no logo yet shows its name alone), and the pack cards we have.
function festivalPacksPage(eventTypeId: string, runStartMinute: number): string {
  const packs = festivalPacks(eventTypeId);
  // The picked pack's dates, under the picker; picking another pack shows its own (Roxanne, 5 Dec).
  const dates = packs.map((pack, index) => {
    const span = festivalPackSpan(pack, runStartMinute);
    return span ? `<p class="pk-dates grade-${index}">${escapeForPage(spanText(span.startMinute, span.endMinute))}</p>` : '';
  }).join('');
  const logo = (path: string | undefined) => path ? `<img src="${escapeForPage(imageUrl(path))}" alt="">` : '';
  // One kind of pack leaves nothing to pick (New Year's Silver Shell packs).
  const picker = packs.length < 2 ? '' : '<div class="pack-grades pk-picker">' + packs.map((pack, index) =>
    `<label class="pack-grade"><input type="radio" name="pack-grade-${escapeForPage(eventTypeId)}" class="grade-${index}"${index === 0 ? ' checked' : ''}>` +
    `${logo(pack.logo)}<span>${escapeForPage(pack.name)}</span></label>`).join('') + '</div>';
  const cards = packs.map((pack, index) => packsFold(pack.eventTypeId, { bands: band => !pack.bandStarts || band.startsWith(pack.bandStarts),
    grade: index, colours: pack.table ? FESTIVAL.packGradeColours : undefined, table: Boolean(pack.table), cardsOnly: true })).join('');
  const style = `--shop-a:${eventTypeColor(eventTypeId)};--shop-b:${eventTypeColorEnd(eventTypeId)}`;
  // No timeline here: the packs' lines are on the event's own timeline (Roxanne, 2 Dec 02:12).
  return `<div class="pack-graded">${picker}${dates}<div class="pack-grid" style="${escapeForPage(style)}">${cards}</div></div>`;
}

// The game's guaranteed-prize banner, at the top of the ranking (Roxanne, 1 Dec 20:03: "That's how we tell people that
// they get a skin or a card guaranteed at a target point", "and it ... sits at the top").
// The game's golden band (a target that gives something guaranteed), in the site's glass: the game's orange filling it,
// the glass edge, light line, blur and a sheen across.
function bandStyle(orange = '#F0A63A', deepOrange = '#D9702A'): string {
  return 'background:linear-gradient(160deg,rgba(255,255,255,0.22),rgba(255,255,255,0) 45%),' +
    `linear-gradient(90deg,${colorWithAlpha(orange, 0.78)},${colorWithAlpha(deepOrange, 0.62)}),var(--glass);` +
    `box-shadow:inset 0 1px 0 rgba(255,255,255,0.4),inset 0 -0.1875rem 0 ${colorWithAlpha(deepOrange, 0.85)},0 0.625rem 1.625rem ${colorWithAlpha(orange, 0.18)};`;
}

function targetBanner(itemId: string, prize: string, target: number): string {
  return `<div class="target-banner glass" style="${bandStyle()}">${itemPicture(itemId, 'target-banner-picture') || '<span class="target-banner-picture no-picture">?</span>'}` +
    '<div class="target-banner-words">' +
    `<span>Reach target points requirements for guaranteed <em>Permanent</em> ${escapeForPage(prize)}</span>` +
    `<b>Target Points: ${target.toLocaleString('en-US')}</b></div></div>`;
}

// The King events of the festivals (King of the Meadows, King of the Frost): one page, built once (Roxanne, 4 Dec: King of
// the Frost works as King of the Meadows, stage n on day n). What differs: the day picture, the colour of the day tabs,
// the Name Card and its target, and which stage ranking each day shows.
// dayNumberShift: where the day's number sits on the day picture, moved from the middle (her, 6 Dec: on the socks, "a
// little to the left and lower to be on the red area").
interface KingPage { dayPicture: string; dayNumberShift?: [number, number]; colourOf: string; card: string; target: number;
  rankingBand: (day: string) => string }
const KING_PAGES: Record<string, KingPage> = {
  'king-of-the-meadows': { dayPicture: 'items/harvest-day-leaf', colourOf: 'harvest-festival', card: 'meadows-name-card',
    target: 40000000, rankingBand: day => day === '4' ? 'Stage IV' : 'Days 1–3, 5–7' },
  'king-of-the-frost': { dayPicture: 'items/frost-stocking', dayNumberShift: [-3, 3], colourOf: 'christmas', card: 'dream-express-name-card',
    target: 40000000, rankingBand: day => day === '4' ? 'Stage IV' : 'Days 1–3, 5–7' },
  'king-of-spring': { dayPicture: '', colourOf: 'lunar-new-year', card: 'cosmic-riches-name-card',
    target: 40000000, rankingBand: day => day === '4' ? 'Stage IV' : 'Days 1–3, 5–7' }
};

// A part's targets on one line, as Kasia's wish milestones: a gift at each target, its rewards shown when tapped or
// hovered, as the Fertile Symphony board shows its chests (Roxanne, 1 Dec 20:28). King of the Meadows' and King of the
// Frost's targets, Penguin Park's Fun Point milestones.
function targetLine(rows: RewardRow[]): string {
  const targets = rowsByLabel(rows);
  return targets.length ? `<div class="wish-house"><div class="wish-milestones target-line${targets.length > 7 ? ' many' : ''}">` +
    targets.map(([words, inTarget]) => `<button type="button" class="wish-milestone target-point">` +
      `<img class="target-gift" src="${escapeForPage(imageUrl('packs/gift'))}" alt="">` +
      `<span class="fs-pop"><span class="fs-pop-tiles">${inTarget.map(rewardTile).join('')}</span></span>` +
      `<span>${escapeForPage(Number(words.replace(/,/g, '')) ? rewardAmount(Number(words.replace(/,/g, ''))) : words)}</span></button>`)
      .join('') + '</div></div>' : '';
}

// One fact of a game, as a line of the points lists: its words, then its value (with its item's picture when it is paid in one).
function factLine(words: string, itemId: string, value: string): string {
  return `<div class="points-row"><span>${escapeForPage(words)}</span><span class="points-value fact-value">` +
    `${itemId ? itemPicture(itemId, 'fact-picture') : ''}${escapeForPage(value)}</span></div>`;
}

// Missions one on a line, as the points lists, each paying small icons and their counts (Kasia's Wish House, Roxanne
// 1 Dec 20:54); Penguin Park's, Lost Loot's and Ice Bomb Frenzy's daily missions the same.
function missionLines(partId: string, band = ''): string {
  return rowsByLabel(rewardsOf(partId, 'missions').filter(row => !band || row.band === band)).map(([name, rows]) =>
    `<div class="points-row"><span>${escapeForPage(name)}</span><span class="points-value mission-pay">` +
    // Each reward drawn as its item, the quantity in the square, at the icons' size for now (her, 7 Dec: "just put the
    // item there and the quantity in the square. Do it at this size for now"); an item with no picture yet is a "?" tile.
    rows.map(rewardTile).join('') +
    '</span></div>').join('');
}

// The Symphony board of the festivals (Fertile Symphony, Christmas Symphony), built once. Christmas: the missions stand in
// the order the video opened them (which card is which is not shown), each with Fertile Symphony's icon where the mission
// is the same; one gift's rewards were seen, not which gift, so every gift shows them (data/captures/christmas.md).
interface SymphonyPage { missions: { icon: string; words: string }[]; chest: string; treasurePicture: string; treasure: string;
  rowChest: string; leftChest: string; rightChest: string }
const SYMPHONY_PAGES: Record<string, SymphonyPage> = {
  'harvest-fertile-symphony': { missions: FESTIVAL.symphonyMissions, chest: 'items/fertile-symphony-chest',
    treasurePicture: 'events/fertile-symphony', treasure: 'Fertile Treasure', rowChest: "Each row's chest (5 rows)",
    leftChest: 'Left and middle column chests', rightChest: 'Right column chest' },
  'christmas-symphony': { missions: christmasData.symphonyMissions, chest: 'items/christmas-symphony-gift', treasurePicture: 'events/christmas-symphony',
    treasure: 'Christmas Treasure', rowChest: 'A row or column gift', leftChest: 'A row or column gift',
    rightChest: 'A row or column gift' },
  // Love Symphony's 15 missions are Christmas Symphony's, in the same places. Gilded Jade's are Fertile Symphony's, with
  // gems in the last place; its row and column chests were not opened in the video.
  'love-symphony': { missions: christmasData.symphonyMissions, chest: '', treasurePicture: '', treasure: 'Love Treasure',
    rowChest: 'A row or column chest', leftChest: 'A row or column chest', rightChest: 'A row or column chest' },
  'symphony-of-the-new-year': { missions: [...FESTIVAL.symphonyMissions.slice(0, 14), christmasData.symphonyMissions[0]], chest: '', treasurePicture: '',
    treasure: 'Verdant Reliquary', rowChest: '', leftChest: '', rightChest: '' }
};

// The notes under a festival's track (its points track or its login days), from its rules: only what the track can't
// draw (Roxanne, 1 Dec 20:48).
const TRACK_NOTES: Record<string, string[]> = {
  'harvest-gourmet-rally': ['After all the rewards have been claimed'],
  'ice-bomb-frenzy': ['After all the rewards have been claimed', 'Dance of Dreams'],
  'holiday-greetings': ['Heartfelt Wish'],
  'new-years-prelude': ['After all the rewards have been claimed'],
  'silver-shell': ['kept after the event'],
  'roses-and-love-poems': ['After all the rewards have been claimed', 'doubles the Daily Mission']
};
// What a festival shop's milestones count, for the shops that have them.
const SHOP_MILESTONE_POINTS: Record<string, string> = { 'silver-shell': 'new-year-points' };

// The special-event base (Roxanne, 5 Dec; notes/standards/special-events.md): every festival is built from the same
// kinds of part (catalog festivalPart), each drawn here once for every festival. A festival gives only its own values:
// KING_PAGES, SYMPHONY_PAGES, TRACK_NOTES, its data file. A main game and a mini game are drawn by their game (cooking,
// marble; wish, digging); a part with no drawing of its kind yet (the shop, Find the Santa) shows the shared tabs.
function festivalPartTabs(partId: string, options: { dayOfEvent: number; rewardView: RewardViewState }): InfoTab[] | null {
  const view = options.rewardView;
  const page = (kind: string, html: string) => `<div class="festival-page festival-${kind}">${html}</div>`;
  const kind = festivalPartKind(partId);
  const game = festivalGame(partId);
  if (!kind) return null;
  if (kind === 'main-game' && game === 'cooking') {
    // Two tabs (Roxanne, 1 Dec 18:13): Dishes, with the rules in it, and Rankings.
    const dishes = '<div class="dish-grid">' + FESTIVAL.dishes.map(dish =>
      `<div class="dish">${itemPicture(dish.item, 'dish-picture')}<b>${escapeForPage(dish.name)}</b>` +
      '<span class="dish-ingredients">' + dish.ingredients.map(([name, count]) =>
        `<span class="dish-ingredient" title="${escapeForPage(name)}">?${count > 1 ? `<i>×${count}</i>` : ''}</span>`).join('') +
      `</span><span class="dish-line">${chefHats(FESTIVAL.dishPoints)}</span></div>`).join('') + '</div>' +
      `<div class="dish-favored">Favored dish of the day ${chefHats(FESTIVAL.favoredPoints)}</div>`;
    const requests = '<div class="reward-sub">Ingredient Requests</div><div class="dish-grid">' +
      `<div class="dish"><b>Ask your alliance</b><small>Up to ${FESTIVAL.requests.perDay} ingredients a day, ` +
      `${FESTIVAL.requests.atATime} at a time</small></div>` +
      `<div class="dish"><b>Send to an ally</b><small>Each ingredient you send</small><span class="dish-line">` +
      `${chefHats(FESTIVAL.requests.sendPoints)}</span></div></div>`;
    // The daily target only: the 125,000 skin is the banner at the top of Rankings.
    const daily = rewardsOf(partId, 'targets').filter(row => row.itemId !== 'permanent-city-skin-harvest');
    const targets = daily.length ? '<div class="range-lines">' + rowsByLabel(daily).map(([words, rows]) =>
      `<div class="reward-row"><span class="reward-label">${escapeForPage(words.replace('2,500', '2.5K'))}</span>` +
      `<span class="reward-items">${rows.map(rewardTile).join('')}</span></div>`).join('') + '</div>' : '';
    // No rules here, only the note on what is left when the cooking ends (Roxanne, 1 Dec 20:16).
    // The notes go where the thing is decided (Roxanne, 1 Dec 22:29): the alliance link with the dishes, who may join
    // a feast with the alliance ranking.
    const rules = partNote(partId, 'When the cooking ends') + `<p class="points-note part-note">${escapeForPage(FESTIVAL.menuNotes.dishes)}</p>`;
    return [
      { id: 'dishes', label: 'Dishes', html: page('menu', dishes + requests +
        (targets ? `<div class="reward-sub">Target Points</div>${targets}` : '') + rules) },
      // The skin is a personal target: its banner sits under the Personal tab, with the Personal ranking only.
      { id: 'rankings', label: 'Rankings', html: view.openBand.get(partId + '|ranking') === 'Alliance'
        ? page('menu', listPage(partId, view, 'ranking') + `<p class="points-note part-note">${escapeForPage(FESTIVAL.menuNotes.alliance)}</p>`)
        : listPage(partId, view, 'ranking').replace(/(<div class="info-tabs[^"]*"[^>]*>(?:(?!<\/div>)[\s\S])*<\/div>)/,
          `$1${targetBanner('permanent-city-skin-harvest', 'City Skin', 125000)}`) }
    ].filter(tab => tab.html);
  }
  const king = KING_PAGES[partId];
  if (kind === 'king' && king) {
    // Two tabs, Points and Ranking (Roxanne, 1 Dec 20:38). Points: the days 1 to 7, centred, each its points and its
    // target line. Ranking: the days 1 to 7 and the Total, which gives the Name Card. The days are the game's leaves.
    // King of the Frost is King of the Meadows (Roxanne, 4 Dec): only the pictures, colours and prizes differ.
    const leaf = king.dayPicture ? `<img src="${escapeForPage(imageUrl(king.dayPicture))}" alt="">` : '';
    const numberShift = king.dayNumberShift
      ? ` style="transform:translate(${king.dayNumberShift[0] / 16}rem,${king.dayNumberShift[1] / 16}rem)"` : '';
    const chosenDay = view.openBand.get(partId + '|day') ?? '1';
    const dayRow = (items: string[], picked: string, centred: boolean) =>
      `<div class="info-tabs part-sections leaf-days${centred ? ' centred' : ''}" role="tablist" style="--tab-color:${escapeForPage(eventTypeColor(king.colourOf))}">` +
      items.map(item => `<button type="button" class="info-tab" role="tab" aria-selected="${item === picked}"` +
        ` aria-label="${item === 'Total' ? 'Total' : 'Day ' + item}" data-reward-band="${escapeForPage(partId + '|day|' + item)}">` +
        (item === 'Total' ? 'Total' : `<span class="leaf-day">${leaf}<b${numberShift}>${item}</b></span>`) + '</button>').join('') + '</div>';
    const dayNumbers = ['1', '2', '3', '4', '5', '6', '7'];

    const pointsDay = dayNumbers.includes(chosenDay) ? Number(chosenDay) : 1;
    const sources = pointSourcesForDay(partId, pointsDay);
    const name = dayNameOf(partId, pointsDay);
    const points = sources.length ? tabFromFold('points', pointsList(partId, sources, true)).html : '';
    // The day's targets on one line, as Kasia's wish milestones: a gift at each target, its rewards shown when
    // tapped or hovered, as the Fertile Symphony board shows its chests (Roxanne, 1 Dec 20:28).
    const targets = targetLine(rewardsOf(partId, 'targets').filter(row => row.band === 'Stage ' + pointsDay));
    const pointsHtml = dayRow(dayNumbers, String(pointsDay), true) +
      (name ? `<div class="reward-sub">${escapeForPage(name)}</div>` : '') + points +
      (targets ? `<div class="reward-sub">Target Points</div>${targets}` : '');

    // Only the days whose ranking we hold (King of the Frost: stage VII, from the video), then the Total.
    const rankingDays = [...dayNumbers.filter(day => king.rankingBand(day)), 'Total'];
    const rankingDay = rankingDays.includes(chosenDay) ? chosenDay : rankingDays[0];
    // The Name Card is the total's target: the game's banner at the top, then the total ranking (capture, 143941/946).
    const rankingHtml = dayRow(rankingDays, rankingDay, false) + (rankingDay === 'Total'
      ? targetBanner(king.card, 'Name Card', king.target) +
        // No note saying what the list shows (Roxanne, 1 Dec 20:44).
        bandPage(partId, view, 'ranking', 'Total').replace(/<p class="points-note reward-note">[^<]*<\/p>/, '')
      : bandPage(partId, view, 'ranking', king.rankingBand(rankingDay)) + partNote(partId, 'Stage Ranking Reward'));
    return [
      { id: 'points', label: 'Points', html: page('meadows', pointsHtml) },
      { id: 'ranking', label: 'Ranking', html: page('meadows', rankingHtml) }
    ];
  }

  if (kind === 'main-game' && game === 'marble') {
    // Drawn like the game's park, top to bottom (new element): the seven exits with what each pays and the chances of
    // each prize, the two Magic Rings with their rewards in the order they come, the Fun Point milestones on the target
    // line, then how the park works in small words. Its Daily Limited Missions in their own tab.
    const exits = rewardsOf(partId, 'exits');
    const coin = itemPicture('penguin-coin', 'pp-coin');
    const chanceOf = new Map(exits.map(row => [row.quantity, row.note]));
    const exitRow = '<div class="pp-exits">' + christmasData.parkExits.map(value =>
      `<span class="pp-exit${value === 500 ? ' pp-top' : ''}">${coin}<b>${escapeForPage(rewardAmount(value))}</b>` +
      `<small>${escapeForPage(chanceOf.get(value) ?? '')}</small></span>`).join('') + '</div>';
    const rings = rewardsOf(partId, 'rings');
    const ringBands = Array.from(new Set(rings.map(row => row.band)));
    const ringRows = ringBands.map(band => `<div class="reward-sub">${escapeForPage(band)}</div>` +
      `<div class="reward-flat pp-ring">${rings.filter(row => row.band === band).map(rewardTile).join('')}</div>`).join('');
    const milestones = targetLine(rewardsOf(partId, 'targets'));
    const park = '<div class="reward-sub">Exits</div>' + exitRow +
      `<p class="points-note part-note">Every 15 bounces on a Magic Ring gives its next reward, in this order, then the first again.</p>` +
      ringRows + (milestones ? `<div class="reward-sub">Fun Points</div>${milestones}` : '') + partRules(partId);
    return [
      { id: 'park', label: 'Penguin Park', html: page('park', park) },
      { id: 'missions', label: 'Daily Limited Mission', html: page('missions', missionLines(partId)) }
    ];
  }
  if (kind === 'main-game' && game === 'snap') {
    // The roses each number of snaps pays with its chance, as Penguin Park's exits; what gives Marvel Points; what the vouchers
    // used add up to, on the target line. The Sweetheart Chest's chances are in the head's "i".
    const snaps = '<div class="pp-exits snap-counts">' + rewardsOf(partId, 'exits').map(row =>
      `<span class="pp-exit${row.quantity === 850 ? ' pp-top' : ''}"><b class="snap-count">×${escapeForPage(row.rowLabel)}</b>${rewardTile(row)}` +
      `<small>${escapeForPage(row.note)}</small></span>`).join('') + '</div>';
    const marvel = valentinesData.marvelPoints.map(([words, points]) => factLine(String(words), '', '+' + points)).join('');
    return [
      { id: 'snaps', label: eventTypeName(partId), html: page('snap', '<div class="reward-sub">Snaps in a match</div>' + snaps +
        '<div class="reward-sub">Marvel Points</div>' + marvel +
        '<p class="points-note part-note">Every 50 Marvel Points open a Sweetheart Chest.</p>' +
        '<div class="reward-sub">Sweet Vouchers used</div>' + targetLine(rewardsOf(partId, 'targets'))) },
      { id: 'missions', label: 'Daily Limited Mission', html: page('missions', missionLines(partId)) }
    ];
  }
  if (kind === 'main-game' && game === 'boxing') {
    // The attacks in the game's own numbers, then the ranking under the City Skin's target (as Harvests' cooking). What each Nian
    // drops is in the head's "i".
    const facts = lunarNewYearData.nian.map(([words, itemId, value]) => factLine(words, itemId, value)).join('');
    return [
      { id: 'attack', label: 'Attack', html: page('boxing', facts + partNote(partId, 'Lucky Strike') + partNote(partId, 'Frostjade left')) },
      { id: 'ranking', label: 'Ranking', html: page('boxing', targetBanner('prosperity-city-skin', 'City Skin', 12500) + listPage(partId, view, 'ranking')) }
    ];
  }
  if (kind === 'mini-game' && game === 'pot') {
    const lines = (rows: string[][]) => rows.map(([words, points]) => factLine(words, '', '+' + points)).join('');
    const missionsOf = (band: string) => missionLines(partId, band);
    return [
      { id: 'pot', label: eventTypeName(partId), html: page('pot', '<div class="reward-sub">Points in a round</div>' + listPage(partId, view, 'targets') +
        '<div class="reward-sub">Throws</div>' + lines(lunarNewYearData.potThrows) +
        '<div class="reward-sub">Achievements</div>' + lines(lunarNewYearData.potAchievements) + partNote(partId, 'Leaving before')) },
      { id: 'missions', label: 'Missions', html: page('missions', '<div class="reward-sub">Daily</div>' + missionsOf('Daily Missions') +
        '<div class="reward-sub">Whole event</div>' + missionsOf('Seasonal Missions')) }
    ];
  }
  if (kind === 'mini-game' && game === 'digging') {
    // The stages, each with its four rewards, as the game's Stage Rewards Preview; then the shovels' daily missions.
    const stages = listPage(partId, view, 'targets');
    return [
      { id: 'stages', label: 'Stage Rewards', html: page('lost-loot', stages + partRules(partId)) },
      { id: 'missions', label: 'Daily Missions', html: page('missions', missionLines(partId)) }
    ].filter(one => one.html);
  }
  if (kind === 'pass' || kind === 'login') {
    // The festival's track (Gourmet Rally, Roxanne 1 Dec; drawn as Fishing's club): one page under the part's name, its
    // tracks under their medals (Ice Bomb Frenzy's penguins; Holiday Greetings' Free and Heartfelt Wish), then only the
    // notes the track can't draw. Its daily missions, when it has them, one on a line in their own tab.
    const rewards = tabFromFold('rewards', joinFolds(notesFold(partId, 'rewards', 'Rewards'), rewardsFold(partId, view, false, 'club')));
    const notes = (TRACK_NOTES[partId] ?? []).map(words => partNote(partId, words)).join('');
    const missions = missionLines(partId);
    return rewards.html ? [
      { id: 'rally', label: eventTypeName(partId), html: page('rally', rewards.html + notes) },
      ...(missions ? [{ id: 'missions', label: 'Daily Missions', html: page('missions', missions) }] : [])
    ] : null;
  }

  const defaults = partTabs(partId, options);
  if (kind === 'shop' && SHOP_MILESTONE_POINTS[partId]) {
    // A shop with milestones (the Silverfrost Shop): its milestones on a line over the cards, as the game shows them, then
    // its notes; its packs in their own tab after it, as Kasia's Wish House.
    const look = eventTypeById(partId)?.shopLook;
    const milestones = milestoneLine(rewardsOf(partId, 'wish-milestones'), SHOP_MILESTONE_POINTS[partId]);
    const notes = (TRACK_NOTES[partId] ?? []).map(words => partNote(partId, words)).join('');
    const shop = defaults.find(one => one.id === 'merchant');
    return [
      ...(shop ? [{ ...shop, html: page('shop', `<div class="wish-house${look ? ' own-look' : ''}"${look ? ` style="${escapeForPage(shopLookStyle(partId, look))}"` : ''}>${milestones}</div>` + shop.html + notes) }] : []),
      ...defaults.filter(one => one.id === 'pack')
    ];
  }
  if (kind === 'mini-game' && game === 'wish') {
    // Wish House first: the milestones and the Make a Wish board, then only the two notes the page can't draw, no rules
    // (Roxanne, 1 Dec 20:54). Missions one on a line, as the points lists, each paying a small icon and its count: they
    // only pay Wish Vouchers and Dream Marks.
    return defaults.filter(one => one.id !== 'rules').map(one =>
      one.id === 'wish' ? { ...one, html: page('kasia', one.html + partNote(partId, 'every 100 Wish Points left') +
        partNote(partId, 'do not expire')) }
        : one.id === 'missions' ? { ...one, html: page('missions', missionLines(partId)) } : one);
  }
  const symphony = SYMPHONY_PAGES[partId];
  if (kind === 'board' && symphony) {
    // The game's board (Roxanne, 1 Dec 21:23): 5 rows of 3 missions, each drawn with the game's own icon and its words,
    // a little wider than tall; a pouch at each row's end and under each column; the Fertile Treasure (the turkey in
    // the hat) in the corner. Tapping or hovering any of them shows what it gives, as the game's list: picture, name,
    // count. Nothing under the board: no totals, no rules. The missions stand in the order of her recording, row by
    // row, as their icons show (1 Dec 01:36).
    const missions = rowsByLabel(rewardsOf(partId, 'missions'));
    const chests = new Map(rowsByLabel(rewardsOf(partId, 'targets')));
    const treasure = chests.get(symphony.treasure) ?? [];
    const rowChest = chests.get(symphony.rowChest) ?? [];
    const leftChest = chests.get(symphony.leftChest) ?? [];
    const rightChest = chests.get(symphony.rightChest) ?? [];
    if (missions.length !== 15) return null;
    // Each mission's icon and its words written short, in the board's order (Roxanne, 1 Dec 21:40: two lines at most).
    const shortMissions = symphony.missions;
    const look = eventTypeById(partId)?.boardLook;
    // On a board with its own colours the icon takes the words' colour: the drawing is a mask, not a brown picture.
    const picture = (file: string, className: string) => !file ? ''
      : look && className === 'fs-icon' ? `<span class="fs-icon tinted" style="--icon:url('${escapeForPage(imageUrl(file))}')"></span>`
        : `<img class="${className}" src="${escapeForPage(imageUrl(file))}" alt="">`;
    const pop = (rows: RewardRow[]) => '<span class="fs-pop">' + rows.map(row =>
      `<span class="fs-pop-row">${itemPicture(row.itemId, 'fs-pop-picture')}<span>${escapeForPage(itemName(row.itemId))}</span>` +
      `<b>${escapeForPage(rewardAmount(row.quantity))}</b></span>`).join('') + '</span>';
    // Each in its own place on the grid: the frame spans the 15 missions behind them.
    const place = (row: number, column: number) => ` style="grid-area:${row} / ${column}"`;
    const cell = ([words, rows]: [string, RewardRow[]], index: number) =>
      `<button type="button" class="fs-cell"${place(Math.floor(index / 3) + 1, index % 3 + 1)} aria-label="${escapeForPage(words)}">` +
      `${picture(shortMissions[index].icon ? 'festival/missions/' + shortMissions[index].icon + '.svg' : '', 'fs-icon')}` +
      `<span class="fs-words">${escapeForPage(shortMissions[index].words)}</span>${pop(rows)}</button>`;
    const chest = (rows: RewardRow[], kind: string, row: number, column: number, file = symphony.chest) =>
      `<button type="button" class="fs-chest ${kind}"${place(row, column)}>${picture(file, 'fs-pouch') || '<span class="fs-pouch no-picture">?</span>'}${rows.length ? pop(rows) : ''}</button>`;
    let board = '';
    for (let row = 0; row < 5; row++) {
      board += missions.slice(row * 3, row * 3 + 3).map((one, column) => cell(one, row * 3 + column)).join('') +
        chest(rowChest, 'fs-row-chest', row + 1, 4);
    }
    board += chest(leftChest, 'fs-column-chest', 6, 1) + chest(leftChest, 'fs-column-chest', 6, 2) +
      chest(rightChest, 'fs-column-chest', 6, 3) + chest(treasure, 'fs-treasure', 6, 4, symphony.treasurePicture);
    // Under the board, the game's golden band: what completing every mission gives (Roxanne, 1 Dec 21:38).
    const band = treasure.length ? `<div class="target-banner glass fs-band" style="${look ? bandStyle(...look.band) : bandStyle()}">` +
      `<span class="fs-band-words">Complete all missions to obtain <em>${escapeForPage(symphony.treasure)}</em></span>` +
      `<span class="fs-band-tiles">${treasure.map(rewardTile).join('')}</span></div>` : '';
    return [{ id: 'board', label: eventTypeName(partId), html: page('symphony', `<div class="fs-board"${look ? ` style="--board-frame:${look.frame};--cell-top:${look.cell[0]};--cell-low:${look.cell[1]};--cell-line:${look.line};--cell-ink:${look.ink}"` : ''}><span class="fs-frame"></span>${board}</div>` + band) }];
  }
  if (kind === 'top-up') {
    // The game's track: each step says how much to top up in all and what it gives; the last one stands out.
    const steps = rowsByLabel(rewardsOf(partId, 'targets'));
    const pointsPicture = itemPicture('top-up-points', 'tu-points');
    const track = steps.map(([words, rows], index) =>
      `<div class="tu-step${index === steps.length - 1 ? ' tu-top' : ''}"><div class="tu-node">${pointsPicture}<b>${escapeForPage(words)}</b></div>` +
      `<div class="tu-card"><div class="tu-head">Top up ${escapeForPage(words)} points in total to get</div>` +
      `<div class="tu-tiles">${rows.map(rewardTile).join('')}</div></div></div>`).join('');
    return steps.length ? [{ id: 'track', label: 'Top-up Benefits', html: page('top-up', `<div class="tu-track">${track}</div>` +
      // No rules: its one line is a small note (Roxanne, 1 Dec 21:46).
      partNote(partId, 'Top-up Points')) }] : null;
  }
  if (kind === 'currency') {
    // The four ways to get Gourmet Bags, drawn like the game, each with how many bags it gives.
    const bag = itemPicture('gourmet-bag', 'gq-bag');
    const cards = FESTIVAL.questSources.map(source =>
      `<div class="gq-card glass" style="${tintedPanelStyle('#F2C894', '#E8A96A')}"><img class="gq-icon" src="${escapeForPage(imageUrl(source.picture))}" alt=""><div class="gq-text">` +
      `<b>${escapeForPage(source.title)}</b><span class="gq-rate">${bag}${escapeForPage(source.rate)}</span>` +
      (source.limit ? `<small>${escapeForPage(source.limit)}</small>` : '') + '</div></div>').join('');
    // The rules are what the cards say: each card holds its rate, and its chance and limit as a small note; no rules
    // under them (Roxanne, 1 Dec 22:04). The limit, never what one chief obtained.
    return [{ id: 'quest', label: 'Gourmet Quest', html: page('quest', `<div class="gq-list">${cards}</div>`) }];
  }
  if (kind === 'finale') {
    // The venues placed as the game's map (Roxanne, 1 Dec 22:16): No. 1 at the top across the page, No. 2-3 on the left
    // and No. 4-10 on the right under it. Each is her picture with its name written in the picture's awning and its
    // rank under it (22:19), then the tables it sets, each drawn as its table with the count.
    const table = (kind: number, className: string) =>
      `<img class="${className}" src="${escapeForPage(imageUrl(FESTIVAL.tablePictures[kind]))}" alt="${escapeForPage(FESTIVAL.tableKinds[kind])}" title="${escapeForPage(FESTIVAL.tableKinds[kind])}">`;
    const venues = FESTIVAL.venues.map((venue, index) =>
      `<div class="fe-venue${index === 0 ? ' fe-first' : ''}"><div class="fe-card"><img src="${escapeForPage(imageUrl(venue.picture))}" alt="">` +
      `<span class="fe-name">${escapeForPage(venue.name)}</span></div><span class="fe-rank">${escapeForPage(venue.rank)}</span>` +
      '<span class="fe-tables">' + venue.tables.map((count, kind) =>
        `<span>${table(kind, 'fe-table-picture')}<b>${count}</b></span>`).join('') + '</span></div>').join('');
    const tables = FESTIVAL.tableRewards.map((rewards, index) =>
      `<div class="fe-table">${table(index, 'fe-table-label')}<div class="fe-rewards">` + rewards.map(([item, count, rate, tile]) =>
        `<span class="fe-reward">${tileFor(item, count, tile)}<small>${rate}%</small></span>`).join('') + '</div></div>').join('');
    return [{ id: 'feast', label: 'Harvest Festival', html: page('feast', `<div class="fe-venues">${venues}</div>` +
      `<div class="reward-sub">What a table gives</div>${tables}`) }];
  }
  return null;
}

// A part's fold, titled with the part's name, for the whole event's tab.
function titledFold(fold: string, title: string): string {
  return fold.replace(/^(<details[^>]*><summary>)[\s\S]*?(<\/summary>)/, `$1${escapeForPage(title)}$2`);
}

// A tab of a whole event built from parts (Roxanne, 1 Dec: "this is just one event ... we need to build them as a
// whole"): the whole event's own fold, then each part's under the part's name. With nothing from the parts, the tab is
// drawn as before.
function tabWithParts(id: string, label: string, ownFold: string, partIds: string[], foldOf: (partId: string) => string): InfoTab {
  const partFolds = partIds.map(partId => {
    const fold = foldOf(partId);
    return fold ? titledFold(fold, eventTypeName(partId)) : '';
  }).join('');
  return partFolds ? { id, label, html: ownFold + partFolds } : tabFromFold(id, ownFold);
}

// The Rules tab: the requirements, the rules and the predictions, each under its own
// heading, as one page.
// An event's buildings (Foundry Battle, Roxanne 28 Nov night: "crop each of the buildings and recreate all
// the information they put there in a tab, including with the bonuses and the hover"): one line each, the
// game's picture, name and text, Alliance and Personal Arsenal Points at first control and per minute, and
// its bonuses with the game's tooltip on hover or tap.
function buildingsPage(eventTypeId: string): string {
  const buildings = buildingsOf(eventTypeId);
  if (!buildings.length) return '';
  const alliance = escapeForPage(imageUrl('foundry/points-alliance'));
  const personal = escapeForPage(imageUrl('foundry/points-personal'));
  const first = (picture: string, value: number) =>
    `<span><img src="${picture}" alt="">${escapeForPage(value.toLocaleString('en-US'))}</span>`;
  const perMinute = (picture: string, value: number) =>
    `<span><img src="${picture}" alt="">+${escapeForPage(value.toLocaleString('en-US'))}<small>/m</small></span>`;
  return '<div class="building-list"><div class="building-columns"><span></span><span>First control</span><span>Ongoing</span></div>' +
    buildings.map(building => '<div class="building">' +
      `<span class="building-picture"><img src="${escapeForPage(imageUrl(building.imageFile.replace(/\.png$/, '')))}" alt=""></span><div>` +
      `<div class="building-name">${escapeForPage(buildingName(building.id))}</div>` +
      `<div class="building-text">${escapeForPage(buildingDescription(building.id))}</div>` +
      '<div class="building-points"><em>Alliance</em>' + first(alliance, building.alliancePoints[0]) + perMinute(alliance, building.alliancePoints[1]) +
      '<em>Personal</em>' + first(personal, building.personalPoints[0]) + perMinute(personal, building.personalPoints[1]) + '</div>' +
      (building.bonuses.length ? '<div class="building-bonus"><em>Bonus</em>' + building.bonuses.map(bonus =>
        `<span class="plan-tip" tabindex="0"><img src="${escapeForPage(imageUrl(bonus.imageFile.replace(/\.png$/, '')))}" alt="">` +
        `<b>${escapeForPage(bonus.value)}</b><span class="tip">${escapeForPage(buildingBonusName(bonus.id) + ': ' + bonus.value)}</span></span>`).join('') + '</div>' : '') +
      '</div></div>').join('') + '</div>';
}

// An event's rewards as tabs of their own (Fishing): each tab only its rewards, with no text above them and no
// Rewards heading (Roxanne, 29 Nov: "The text on the top and the word rewards is not necessarily, in the ice fishing
// club is the same").
// A tab with no rewards saved yet (Sunken Treasure Hunt, Collection) keeps its text, so the tab still shows.
function rewardTabsOf(eventTypeId: string, rewardView: RewardViewState): InfoTab[] {
  return (eventTypeById(eventTypeId)?.rewardTabs ?? []).map(tab => {
    const rewards = rewardsFold(eventTypeId, rewardView, false, tab.list);
    if (rewards) {
      return { id: 'reward-' + tab.id, label: tab.label,
        html: rewards.replace('<details class="points-list rewards-fold"', '<details class="points-list rewards-fold no-title"') };
    }
    const written = pointSourceTask(tab.note, heroDay).replace(/^[^:\n]{1,40}:\s*/, '');
    return { id: 'reward-' + tab.id, label: tab.label,
      html: written ? `<details class="points-list no-title" open><summary>${escapeForPage(tab.label)}</summary>${noteRow(written, '')}</details>` : '' };
  });
}

function rulesPage(eventTypeId: string, requirements: string): string {
  const parts = [
    requirements,
    notesFold(eventTypeId, 'rules', listTitle(eventTypeId, 'rules', 'Rules')),
    notesFold(eventTypeId, 'predictions', 'Predictions')
  ].filter(Boolean);
  return parts.join('');
}

// The first day of the event being drawn. Hero names in its texts are those of the
// state's generation on that day, as in the old app.
let heroDay = NaN;

export function eventPanel(occurrence: Occurrence, options: EventPanelOptions): string {
  const eventTypeId = occurrence.eventTypeId;
  heroDay = occurrence.startDay;
  // A part shown as its whole event wears the whole event's colour.
  const color = eventTypeColor(options.wholeEvent?.eventTypeId ?? eventTypeId);

  // What players need to know about this particular run.
  const facts: string[] = [];
  const typeLabel = eventTypeLabel(eventTypeId);
  if (typeLabel) facts.push(typeLabel);
  // The run's season, beside its kind (Fishing's Summer, Roxanne 27 Nov).
  const season = seasonOf(eventTypeId, occurrence.startDay);
  if (season) facts.push(season);
  if (occurrence.wasCancelled) facts.push('Cancelled');
  if (occurrence.wasChanged) facts.push('Date or time changed');

  const notes: string[] = [];
  const otherName = eventOtherName(eventTypeId);
  if (otherName) notes.push(`<p class="event-other-name">${escapeForPage(otherName)}</p>`);
  const written = eventNotes(eventTypeId, heroDay);
  if (written) notes.push(`<p class="event-info-line">${escapeForPage(written)}</p>`);
  if (options.changeNote) {
    notes.push(`<p class="event-info-line">${escapeForPage(options.changeNote)}</p>`);
  }

  const requirements = allianceRequirement(eventTypeId) || playerRequirement(eventTypeId)
    ? '<details class="points-list event-requirements" open><summary>Requirements</summary>' +
      (allianceRequirement(eventTypeId)
        ? `<p><b>Alliance:</b> ${escapeForPage(allianceRequirement(eventTypeId))}</p>` : '') +
      (playerRequirement(eventTypeId)
        ? `<p><b>Player:</b> ${escapeForPage(playerRequirement(eventTypeId))}</p>` : '') +
      '</details>'
    : '';

  const timelineHtml = options.tree.rows.length ? renderEventTree(options.tree, options.firstRowPlan, options.timesAt) : '';
  // The event's own scoring list, unless the timeline already shows points per day.
  const ownPoints = options.tree.hasPoints
    ? '' : pointsList(eventTypeId, pointSourcesForDay(eventTypeId, options.dayOfEvent), true);

  const allianceTimesHtml = options.allianceTimes.length
    ? '<div class="event-alliance-times">' +
      options.allianceTimes.map(other =>
        `<button type="button" class="schedule-row" data-open-event="${escapeForPage(other.key)}">` +
        `<span>${escapeForPage(options.allianceTagsOf(other))}</span>` +
        `<span class="schedule-when">${escapeForPage(shortDayText(shownDayOf(other.startMinute)) +
          (other.startTimeUtc ? ' · ' + clockText(other.startMinute) : ''))}</span></button>`).join('') +
      '</div>'
    : '';

  // The same tabs, in the same order, on every event; an event shows only the ones it
  // has. Timeline first; Rules holds the requirements, the rules and the predictions;
  // the tabs only one kind of event needs come after Rewards.
  const splitRules = pointSourcesInList(eventTypeId, 'how-to').length > 0 && !requirements;
  // A whole event built from parts shows the parts' lists in its own tabs. State of Power, opened whole from any part,
  // keeps its own way (options.wholeEvent).
  // A special event (Harvests and Feasts) shows each part under its own tab instead (parts, below).
  const isSpecialWhole = !options.wholeEvent && eventTypeById(eventTypeId)?.category === 'special' &&
    partsOf(eventTypeId).length > 0;
  const partIds = options.wholeEvent || isSpecialWhole ? [] : partsOf(eventTypeId);
  const tabs: InfoTab[] = [
    { id: 'timeline', label: 'Timeline', html: timelineHtml },
    // An event whose rules are split into tabs (Fishing: Guide and Rewards,
    // Roxanne 27 Nov) writes no heading inside them: the tab already names its page.
    // A part of a bigger event (SvS's Battle) shows the whole event's rules, as it shows its rewards.
    { id: 'rules', label: 'Rules', html: (rulesPage(eventTypeId, requirements) ||
      (options.wholeEvent ? rulesPage(options.wholeEvent.eventTypeId, '') : '')) +
      partIds.map(partId => titledFold(notesFold(partId, 'rules', 'Rules'), eventTypeName(partId))).join('') },
    { id: 'buildings', label: 'Buildings', html: buildingsPage(eventTypeId) },
    { id: 'wish', label: 'Wish House', html: [eventTypeId, ...partIds].map(wishHousePage).join('') },
    { id: 'how-to', label: listTitle(eventTypeId, 'how-to', 'How to play'),
      html: notesFold(eventTypeId, 'how-to', listTitle(eventTypeId, 'how-to', 'How to play'), true) },
    // Fishing's chances are saved (list 'chances') but not shown for now (Roxanne, 27 Nov:
    // "save them but don't display them for now").
    tabWithParts('points', 'Points', ownPoints, partIds,
      partId => pointsList(partId, pointSourcesForDay(partId, options.dayOfEvent), true)),
    tabWithParts('pack', 'Packs', packsFold(eventTypeId), partIds, packsFold),
    ...rewardTabsOf(eventTypeId, options.rewardView),
    rewardTabsOf(eventTypeId, options.rewardView).length ? { id: 'rewards', label: 'Rewards', html: '' } : splitRules
      ? { id: 'rewards', label: 'Rewards', html: joinFolds(
        notesFold(eventTypeId, 'rewards', 'Rewards', true), rewardsFold(eventTypeId, options.rewardView)) }
      : tabWithParts('rewards', 'Rewards', joinFolds(
        notesFold(eventTypeId, 'rewards', 'Rewards'), rewardsFold(eventTypeId, options.rewardView) ||
        // A part of a bigger event (SvS's Battle) shows the whole event's rewards.
        (options.wholeEvent ? rewardsFold(options.wholeEvent.eventTypeId, options.rewardView) : '')), partIds,
        partId => joinFolds(notesFold(partId, 'rewards', 'Rewards'), rewardsFold(partId, options.rewardView))),
    { id: 'battles', label: 'Battles', html: options.fortBattlesHtml },
    { id: 'score', label: 'Total score', html: options.scoreHtml },
    { id: 'alliance-times', label: 'Alliance times', html: eventTypeById(eventTypeId)?.noAllianceTimesTab ? '' : allianceTimesHtml },
    tabWithParts('missions', 'Missions', missionsFold(eventTypeId, options.rewardView), partIds,
      partId => missionsFold(partId, options.rewardView)),
    // The shop always comes after Missions (Roxanne, 27 Nov night: "shop is always after missions").
    tabWithParts('merchant', 'Shop', rewardsFold(eventTypeId, options.rewardView, true) ||
      // A part of a bigger event (SvS's Battle) shows the whole event's shop, as it shows its rewards.
      (options.wholeEvent ? rewardsFold(options.wholeEvent.eventTypeId, options.rewardView, true) : ''), partIds,
      partId => rewardsFold(partId, options.rewardView, true)),
    { id: 'results', label: 'Results', html: options.resultsHtml },
    { id: 'mine', label: 'Mine', html: options.personalHtml }
  ].filter(tab => tab.html);
  // A festival part that also runs on its own looks the same on its own as inside the festival (Roxanne, 2 Dec: "We
  // already fixed the panels inside kasia in the harvest event, that's how kasia should look like on her own too").
  const asInFestival = alsoStandaloneEventTypeIds.has(eventTypeId) ? festivalPartTabs(eventTypeId, options) : null;
  if (asInFestival) tabs.splice(0, tabs.length, ...tabs.filter(tab => tab.id === 'timeline'), ...asInFestival);
  // The Lucky Wheel's wheel, as the game draws it, on top of its Rewards tab, the spin chests under it.
  const wheel = luckyWheelPage(eventTypeId);
  const rewardsTab = tabs.find(tab => tab.id === 'rewards');
  if (wheel && rewardsTab) rewardsTab.html = wheel + rewardsTab.html;
  // A timeline that says no more than the head (the event's own start and end, nothing
  // inside) is left out when the event has other tabs: the date and time are at the top.
  const saysMoreThanHead = options.tree.rows.filter(row => !row.isEndRow).length > 1 ||
    options.tree.rows.some(row => row.pointSourceIds.length > 0) || Boolean(options.tree.side) ||
    options.tree.openingSides.length > 0;
  if (!saysMoreThanHead && tabs.length > 1 && tabs[0].id === 'timeline') tabs.shift();

  // A special event (Roxanne, 1 Dec: "for special events we want the event tabs at the top with rules and all the rest
  // underneath", Harvests and Feasts first, which "sets the tone for the rest"). The festival itself is the panel
  // ("Harvest and Feast is the actual festival. It shouldn't be in the tabs"); its timeline and packs are the first
  // icons of the top row. Its parts are the tabs, in the game's order, each one its logo alone and the open one
  // its logo and name ("logo without the text at the top, and only the selected one has the text"). Under the open
  // part, only what we hold for it. The open tab is kept as "part:<part>|<tab>".
  const parts = isSpecialWhole
    ? partsOf(eventTypeId).map(partId => ({ id: partId, tabs: festivalPartTabs(partId, options) ?? partTabs(partId, options) }))
      // Packs shown on the festival's own Packs page are not shown again under their part.
      .map(part => festivalPacks(eventTypeId).some(pack => pack.eventTypeId === part.id)
        ? { ...part, tabs: part.tabs.filter(tab => tab.id !== 'pack') } : part)
      .filter(part => part.tabs.length)
    : [];
  // The festival's own Timeline and Packs come first in the parts' row, as icons, the open one with its name
  // (Roxanne, 1 Dec: "The panel's top row is all icons: Timeline, Packs ..., then the parts' logos, with the open one
  // showing its name"). The panel opens on Timeline.
  const festivalTabs = isSpecialWhole ? [
    // The Timeline tab shows the Calendar's own picture, as it is a timeline (her, 7 Dec: "better than having
    // different styles").
    { id: 'timeline', label: 'Timeline', icon: `<img class="event-icon" src="${escapeForPage(imageUrl('calendar'))}" alt="">`, html: timelineHtml },
    { id: 'pack', label: 'Packs', icon: `<img class="event-icon" src="${escapeForPage(imageUrl('packs/gift'))}" alt="">`,
      html: festivalPacks(eventTypeId).length ? festivalPacksPage(eventTypeId, options.tree.rows[0]?.occurrence.startMinute ?? 0) : tabFromFold('pack', packsFold(eventTypeId)).html }
  ].filter(tab => tab.html) : [];
  const pickedMatch = /^part:([^|]+)(?:\|(.*))?$/.exec(options.openTab);
  const pickedFestivalTab = pickedMatch ? undefined
    : festivalTabs.find(tab => tab.id === options.openTab) ?? festivalTabs[0];
  const pickedPart = pickedFestivalTab ? undefined
    : parts.find(part => part.id === pickedMatch?.[1]) ?? parts[0];
  const shownTabs = pickedFestivalTab ? [] : pickedPart ? pickedPart.tabs : tabs;
  const openTabId = pickedPart ? pickedMatch?.[2] ?? '' : options.openTab;
  const tabKey = (id: string) => pickedPart ? `part:${pickedPart.id}|${id}` : id;
  const iconTab = (key: string, label: string, icon: string, picked: boolean) =>
    `<button type="button" class="info-tab part-tab" role="tab" data-info-tab="${escapeForPage(key)}"` +
    ` aria-selected="${picked}" aria-label="${escapeForPage(label)}">${icon}</button>`;
  // A special event with its own band colours draws its tabs on that band (main.ts, drawTabBands).
  const tabBand = eventTypeById(eventTypeId)?.tabBand;
  const bandMarkup = tabBand ? ` band-tabs" data-band="${escapeForPage(JSON.stringify(tabBand))}` : '';
  const partTabsHtml = parts.length || festivalTabs.length
    ? `<div class="info-tabs part-tabs${bandMarkup}" role="tablist" style="--tab-color:${escapeForPage(color)}">` +
      festivalTabs.filter(tab => tab.id !== 'pack').map(tab => iconTab(tab.id, tab.label, tab.icon, tab === pickedFestivalTab)).join('') +
      parts.map(part => iconTab(`part:${part.id}`, eventTypeName(part.id), eventIcon(part.id), part === pickedPart)).join('') +
      festivalTabs.filter(tab => tab.id === 'pack').map(tab => iconTab(tab.id, tab.label, tab.icon, tab === pickedFestivalTab)).join('') +
      '</div>' +
      // Icons only on top; the open one's name under them (Roxanne, 1 Dec 20:17).
      (pickedPart || pickedFestivalTab
        ? `<h3 class="panel-title part-name">${escapeForPage(pickedPart ? eventTypeName(pickedPart.id) : pickedFestivalTab!.label)}</h3>` : '')
    : '';

  const openTab = pickedFestivalTab ?? shownTabs.find(tab => tab.id === openTabId) ?? shownTabs[0];
  const tabActions = openTab ? options.tabActions?.[openTab.id] ?? '' : '';
  // A timeline alone draws no tab line; any other tab names itself on the tab line, as
  // it does beside other tabs (and its edit button sits there).
  // A pack's only page is its packs: no tab line or heading over them (Roxanne, 2 Dec: "they don't need the packs tab,
  // because they are packs").
  const packsOnly = shownTabs.length === 1 && shownTabs[0].id === 'pack' && eventTypeById(eventTypeId)?.category === 'packs';
  const showsTabLine = pickedPart ? shownTabs.length > 1 : shownTabs.length > 1 || Boolean(tabActions) ||
    (shownTabs.length === 1 && shownTabs[0].id !== 'timeline' && !packsOnly);
  const tabRow = showsTabLine
    ? `<div class="info-tabs${pickedPart ? ' part-sections' : ''}" role="tablist" style="--tab-color:${escapeForPage(color)}">` + shownTabs.map(tab =>
        `<button type="button" class="info-tab" role="tab" data-info-tab="${escapeForPage(tabKey(tab.id))}"` +
        ` aria-selected="${tab === openTab}"${tab.labelHtml ? ` aria-label="${escapeForPage(tab.label)}"` : ''}>${tab.labelHtml ?? escapeForPage(tab.label)}</button>`).join('') + '</div>'
    : '';
  const tabsHtml = tabActions
    ? `<div class="info-tab-line">${tabRow}<span class="tab-actions">${tabActions}</span></div>`
    : tabRow;
  const openHtml = !openTab ? ''
    : openTab.id === 'timeline' ? timelineHtml
      : `<div class="event-folds" style="--fold-color:${escapeForPage(color)}">` +
        `<div class="points-list tab-page ${openTab.id}-tab">` +
        (showsTabLine || pickedFestivalTab || pickedPart || packsOnly ? '' : `<h3 class="tab-page-title">${escapeForPage(openTab.label)}</h3>`) +
        `${openTab.html}</div></div>`;

  const factsHtml = facts.length
    ? '<div class="event-facts">' +
      facts.map(fact => `<span class="event-fact">${escapeForPage(fact)}</span>`).join('') + '</div>'
    : '';
  // An event can show its facts (Mini-game, Summer) in its head, with its name, rather
  // than in a tab (Fishing, Roxanne 27 Nov: "add it to the tournament, not to the rules").
  const factsInHead = Boolean(eventTypeById(eventTypeId)?.factsInHead);
  const headEventTypeId = options.wholeEvent?.eventTypeId ?? eventTypeId;
  const plainPanel = Boolean(eventTypeById(headEventTypeId)?.plainPanel);
  const headStart = options.wholeEvent?.startMinute ?? occurrence.startMinute;
  const headEnd = options.wholeEvent?.endMinute ?? occurrence.endMinute;
  let html = backLinks(options.backToDay) +
    `<section class="day-section glass event-page${plainPanel ? ' plain-panel' : ''}" data-event-type="${escapeForPage(headEventTypeId)}" style="${plainPanel ? '' : eventCardStyle(options.wholeEvent?.eventTypeId ?? eventTypeId)}--event-color:${escapeForPage(color)};">` +
    `<div class="event-page-head">${eventBadge(headEventTypeId, 'large')}` +
    '<div class="event-page-title"><h2>' +
    (occurrence.wasCancelled ? '<span class="cancelled-mark" aria-label="Cancelled">&times;</span> ' : '') +
    escapeForPage(eventTypeName(headEventTypeId) + options.allianceTags) + '</h2>' +
    `<span class="event-note">${escapeForPage(spanDaysText(headStart, headEnd))}</span>` +
    // The alliance's tier under the name, in capitals, with a tiny edit for R4s (Roxanne,
    // 27 Nov: "we are not gonna write tier").
    (options.tierLineHtml ?? '') +
    (factsInHead ? factsHtml : '') +
    `</div><div class="row-buttons">${hasPickPacks(headEventTypeId) ? PICK_RESET : ''}${ratesInfo(headEventTypeId) ||
      [pickedPart?.id ?? '', ...partIds].filter(Boolean).map(ratesInfo).find(Boolean) || ''}` +
    `${options.headPencils}</div></div>` +
    // The other name, the event's note and this date's note go with the name, not in a tab.
    (notes.length ? `<div class="event-notes">${notes.join('')}</div>` : '') +
    // The tabs scroll with what is under them, on every panel (Roxanne, 29 Nov: "I want the tab, meaning the tab on
    // the top is gonna scroll along with the content", "every panel, not just this one").
    '<div class="event-page-body">' + partTabsHtml + tabsHtml;

  if (!factsInHead) html += factsHtml;

  html += options.editFormHtml;
  html += openHtml;
  return html + '</div></section>' + (options.timesAskHtml ?? '');
}

// The panel behind a gathered bar ("Bear Hunt x16"): every alliance's time of that
// event on that day. Ticking a time follows it, and then only the followed ones show
// in the calendar, as the logo at their time.
export interface GroupPanelOptions {
  eventTypeId: string;
  day: number;
  backToDay: number | null;
  times: Occurrence[];
  nameOfTime: (occurrence: Occurrence) => string;
  followedScheduleIds: Set<string>;
  // A pencil beside a time its alliance's leaders may change, and its form when open.
  pencilFor: (occurrence: Occurrence) => string;
  formFor: (occurrence: Occurrence) => string;
}

export function groupPanel(options: GroupPanelOptions): string {
  const color = eventTypeColor(options.eventTypeId);
  return backLinks(options.backToDay) +
    `<section class="day-section glass event-page" style="${eventCardStyle(options.eventTypeId)}--event-color:${escapeForPage(color)};">` +
    `<div class="event-page-head">${eventBadge(options.eventTypeId, 'large')}` +
    `<div class="event-page-title"><h2>${escapeForPage(eventTypeName(options.eventTypeId))}</h2>` +
    `<span class="event-note">${escapeForPage(shortDayText(options.day))}</span></div></div>` +
    '<div class="event-page-body"><p class="event-info-line">Tick the times you follow. Only those show in your calendar, at their time.</p>' +
    '<div class="time-list">' + options.times.map(one => {
      const isFollowed = options.followedScheduleIds.has(one.scheduleId);
      return `<div class="time-row${isFollowed ? ' followed' : ''}">` +
        `<button type="button" class="time-follow" data-follow-time="${escapeForPage(one.scheduleId)}"` +
        ` aria-pressed="${isFollowed}">` +
        `<span class="filter-box${isFollowed ? ' on' : ''}" aria-hidden="true">${isFollowed ? '&#10003;' : ''}</span>` +
        `<span class="time-name">${escapeForPage(options.nameOfTime(one))}</span></button>` +
        `<span class="time-value">${escapeForPage(clockText(one.startMinute))}</span>${options.pencilFor(one)}</div>` +
        options.formFor(one);
    }).join('') + '</div></div></section>';
}

// Bear Hunt, Crazy Joe and Mercenaries: the event's head (its Edit at the top right, in Add results'
// place) over the alliances' times on a short timeline (alliance-times-rows.ts).
export interface TimesPanelOptions {
  eventTypeId: string;
  note: string;
  backToDay: number | null;
  headButtons: string;
  bodyHtml: string;
  askHtml: string;
}

export function timesPanel(options: TimesPanelOptions): string {
  const color = eventTypeColor(options.eventTypeId);
  return backLinks(options.backToDay) +
    `<section class="day-section glass event-page" data-event-type="${escapeForPage(options.eventTypeId)}" style="${eventCardStyle(options.eventTypeId)}--event-color:${escapeForPage(color)};">` +
    `<div class="event-page-head">${eventBadge(options.eventTypeId, 'large')}` +
    `<div class="event-page-title"><h2>${escapeForPage(eventTypeName(options.eventTypeId))}</h2>` +
    `<span class="event-note">${escapeForPage(options.note)}</span></div>` +
    `<div class="row-buttons">${options.headButtons}</div></div>` +
    `<div class="event-page-body">${options.bodyHtml}</div></section>` + options.askHtml;
}

// Kept so the colour helpers have one home, used by the panel and by anything that
// paints something to match a bar.
export { fadeColorAt, colorWithAlpha, phaseName };
