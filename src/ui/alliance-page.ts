// The alliance's own pages (Roxanne, 3 Dec): "It's like a presentation page for the alliance".
//
// Times: one card per alliance of the family, the academies under the main one, made like a poster: the logo on the
// left and the alliance on the right (tag, name, leader, members and power), then its event times, one row per event
// with its slots side by side ("a card with the alliance, the leader of the alliance, all these events written
// nicely"). The State page will show the same card for every alliance.
//
// Members: the main alliance's members as cards in its colours with a little snow, in rows by rank (the R5 alone on
// a card the size of two, then the R4s, the R3s and so on), and inside a rank by troops, then the Labyrinth ("from the highest power to the
// lowest power based by troops, and then when they have the same troops ... based on a labyrinth rank"). A card holds
// the picture, the name and the ID (each copies on a tap), the link mark for those using the site, the three troop
// types on the left and the power, small, on the right. A wider screen draws the cards bigger and fits more to a row;
// it never stretches them.
import './alliance-page.css';
import { logoColors, eventTypeName, eventTypeShortName } from '../data/catalog.ts';
import { clockText, gameClockText, shiftAt, showsLocalTime } from '../calendar/time-mode.ts';
import { MINUTES_PER_DAY, minutesFromTime, todayNumber } from '../calendar/days.ts';
import { escapeForPage } from './escape.ts';
import { eventIcon, imageUrl } from './event-icon.ts';
import { BIN, CROSS, TICK, lineIcon, removeTimeAsk, wordButton } from './alliance-times-rows.ts';
import { EDIT_ICON } from './edit-forms.ts';
import { timeField } from './time-field.ts';
import { pictureOf, profileOpener } from './player-profile.ts';
import { LINK_ICON, shortNumber, troopIcons } from './invite-row.ts';
import { troopScore, type WorkContext } from './working-pages.ts';
import type { RosterEntry, TroopKind } from './player-profile.ts';
import type { Alliance } from '../data/alliances.ts';
import type { Invite } from '../data/transfer-invites.ts';
import type { Schedule } from '../calendar/occurrences.ts';

const TROOP_KINDS: TroopKind[] = ['infantry', 'lancer', 'marksmen'];

// The game's ranks, highest first, as the site writes them: the game calls the R5 "Leader".
const RANKS: [string, string][] = [['Leader', 'R5'], ['R4', 'R4'], ['R3', 'R3'], ['R2', 'R2'], ['R1', 'R1']];

const SNOWFLAKE = '<svg class="flake" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" ' +
  'stroke-width="1.3" stroke-linecap="round"><path d="M12 1.5v21M2.9 6.75l18.2 10.5M2.9 17.25l18.2-10.5"/>' +
  '<path d="M9.6 3.4 12 5.6l2.4-2.2M9.6 20.6 12 18.4l2.4 2.2M4 10.2l3.1 1-0.7 3.1M20 10.2l-3.1 1 0.7 3.1' +
  'M4 13.8l3.1-1-0.7-3.1M20 13.8l-3.1-1 0.7-3.1"/></g></svg>';

interface MemberCard {
  id: string;
  name: string;
  avatar: string | null;
  power: number | null;
  rankLabel: string;
  troops: Pick<Invite, 'troops' | 'skills'>;
  troopPoints: number;
  labyrinth: number;
  onSite: boolean;
}

function cardOf(entry: RosterEntry, context: WorkContext, onSiteIds: Set<string>): MemberCard {
  const id = String(entry.member.chief_id ?? '');
  const game = context.gameOf(id);
  const levels = context.troopsOf(id);
  const troops: Invite['troops'] = {};
  const skills: Invite['skills'] = {};
  let troopPoints = 0;
  for (const kind of TROOP_KINDS) {
    const troop = game?.troops[kind];
    if (troop) troops[kind] = { tier: troop.tier, fc: troop.fc };
    skills[kind] = levels?.[kind]?.skill ?? null;
    troopPoints += troopScore(levels?.[kind]?.tier, levels?.[kind]?.skill) ?? 0;
  }
  return {
    id,
    name: String(entry.member.nick_name ?? '') || game?.name || id,
    avatar: entry.member.avatar_url ? String(entry.member.avatar_url) : game?.avatar ?? null,
    power: Number(entry.member.power) || game?.power || null,
    rankLabel: String(entry.member.alliance_rank_label ?? ''),
    troops: { troops, skills },
    troopPoints,
    labyrinth: game?.boards['The Labyrinth']?.value ?? 0,
    onSite: onSiteIds.has(id)
  };
}

// An alliance's own colours on its cards: its two banner colours and its accent. An academy wears its main
// alliance's colours, lighter (notes/standards/visual-language.md: "An academy uses its main alliance's colour,
// lighter").
function colourStyle(alliance: Alliance, alliances: Alliance[]): string {
  const main = alliance.mainAllianceId ? alliances.find(one => one.id === alliance.mainAllianceId) : undefined;
  const own = main ?? alliance;
  const lighter = (colour: string) => main && colour ? `color-mix(in srgb, ${colour} 55%, #FFFFFF)` : colour;
  const base = lighter(own.baseColor ?? '');
  const second = lighter(own.secondColor ?? own.baseColor ?? '');
  const accent = lighter(own.accentColor ?? own.baseColor ?? '');
  const parts = [base && `--c1: ${base}`, second && `--c2: ${second}`, accent && `--ca: ${accent}`].filter(Boolean);
  return parts.length ? ` style="${escapeForPage(parts.join('; '))}"` : '';
}

function logoOf(alliance: Alliance): string {
  return alliance.logoFile
    ? `<img src="${imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, ''))}" alt="">`
    : `<span>${escapeForPage(alliance.tag)}</span>`;
}

function onSiteIdsOf(context: WorkContext): Set<string> {
  return new Set((context.rowsOf('game_accounts') ?? []).map(one => String(one.in_game_id ?? '')).filter(Boolean));
}

// ---------------------------------------------------------------------------
// Members

function memberCard(card: MemberCard, lead = false): string {
  // The picture and the name open the player's profile; the ID still copies.
  const player = { playerId: card.id, name: card.name, avatar: card.avatar, power: card.power, state: null, troops: card.troops.troops };
  return `<div class="am-card${lead ? ' lead' : ''}">` + SNOWFLAKE +
    profileOpener(player, pictureOf(card.avatar, card.name), 'am-pic') +
    '<span class="am-who">' +
      `<span class="am-name">${profileOpener(player, escapeForPage(card.name), 'am-copy')}` +
        (card.onSite ? `<i class="on-site-name" title="On the site">${LINK_ICON}</i>` : '') + '</span>' +
      `<button type="button" class="am-copy am-id" data-copy-text="${escapeForPage(card.id)}">${escapeForPage(card.id)}</button>` +
    '</span>' +
    `<span class="troops am-troops">${troopIcons(card.troops as Invite)}</span>` +
    `<span class="am-power">${escapeForPage(shortNumber(card.power))}</span></div>`;
}

export function allianceMembersPage(context: WorkContext, familyIds: string[]): string {
  const alliance = context.alliances.find(one => one.id === familyIds[0]);
  const wrap = (body: string) => '<div class="work-page alliance-page">' + body + '</div>';
  if (!alliance) return wrap('<p class="work-empty">The character you are on is not in one of our alliances.</p>');
  const members = context.membersOf(alliance.id);
  if (!members || !context.rowsOf('game_accounts')) return wrap('<p class="work-empty">Loading…</p>');
  if (!members.length) return wrap('<p class="work-empty">This alliance\'s roster has not been read yet.</p>');
  const onSiteIds = onSiteIdsOf(context);
  const cards = members.map(entry => cardOf(entry, context, onSiteIds));
  const byStrength = (left: MemberCard, right: MemberCard) =>
    right.troopPoints - left.troopPoints || right.labyrinth - left.labyrinth;
  const known = new Set(RANKS.map(([game]) => game));
  const groups = [...RANKS, ['', 'Members'] as [string, string]].map(([game, shown]) => {
    const inRank = cards.filter(card => game ? card.rankLabel === game : !known.has(card.rankLabel)).sort(byStrength);
    return inRank.length ? `<div class="am-rank"><h3>${escapeForPage(shown)}</h3><div class="am-grid">` +
      inRank.map(card => memberCard(card, game === 'Leader')).join('') + '</div></div>' : '';
  }).join('');
  return wrap(`<div class="am-colours"${colourStyle(alliance, context.alliances)}><div class="inv am-ranks">${groups}</div></div>`);
}

// ---------------------------------------------------------------------------
// Overview

// The alliance's events in her order (Roxanne, 3 Dec: "Bear, then Foundry, then Canyon ... then Crazy Joe, then
// Mercenaries"), any other after them, with her names: "Bear hunt is the event. The traps are called BT1, BT2";
// Foundry and Canyon by their short names, their legions "Legion 1 and Legion 2"; Crazy Joe's by its day ("Just put
// Tuesday and Thursday").
const EVENT_ORDER = ['bear', 'foundry', 'canyon', 'crazy-joe', 'mercenaries'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Bear Hunt and Crazy Joe by their names (her, 3 Dec: "Kuju is not Kuju. Kuju is Crazy Joe" — no CJ), the others
// by their short names.
function eventWords(eventTypeId: string): string {
  return eventTypeId === 'bear' || eventTypeId === 'crazy-joe' ? eventTypeName(eventTypeId)
    : eventTypeShortName(eventTypeId) || eventTypeName(eventTypeId);
}

function slotWords(schedule: Schedule): string {
  if (schedule.eventTypeId === 'bear') return 'BT' + (schedule.groupNumber ?? 1);
  if (schedule.eventTypeId === 'crazy-joe') return WEEKDAYS[new Date(schedule.firstDate + 'T00:00:00Z').getUTCDay()];
  return schedule.groupNumber ? 'Legion ' + schedule.groupNumber : '';
}

// The times a main alliance has, in her order and names: its card shows each one, set or not (Roxanne, 9 Dec: "For
// the times we're missing for the main alliances we're gonna display dashes where we have no times set and r4s will
// set them").
const MAIN_SLOTS: Record<string, string[]> = {
  'bear': ['BT1', 'BT2'], 'foundry': ['Legion 1', 'Legion 2'], 'canyon': ['Legion 1', 'Legion 2'],
  'crazy-joe': ['Tuesday', 'Thursday'], 'mercenaries': ['']
};

// Editing the times on an alliance's card, in place (Roxanne, 27 Dec: "we need to be able to edit the times in the
// alliance page and those should be the same in the calendar"): both save the same schedules.
export interface CardTimesEditing {
  mayEdit: (allianceId: string) => boolean;
  // The alliance whose card is being edited; one at a time.
  editingId: string | null;
  // The typed times in UTC, by "event|slot|saved time's id"; '' while a box is empty.
  typed: Map<string, string>;
  // The saved time whose removal is being asked about.
  asking: string | null;
}

// An hour saved in UTC as the page shows it (UTC or Mine), with today's distance between the two; '' for none.
function shownHour(timeUtc: string | null | undefined): string {
  return timeUtc ? clockText(todayNumber() * MINUTES_PER_DAY + minutesFromTime(timeUtc)) : '';
}

// An hour typed as the page shows it, in UTC.
export function utcFromShownHour(shown: string): string {
  if (!shown) return '';
  const minute = todayNumber() * MINUTES_PER_DAY + minutesFromTime(shown);
  return gameClockText(minute - shiftAt(minute));
}

// Which of an event's slots the words are: BT2 and Thursday are the second; none for an event with one slot.
export function groupOfSlot(eventTypeId: string, words: string): number | null {
  const slots = MAIN_SLOTS[eventTypeId] ?? [];
  if (slots.length <= 1) return null;
  const at = slots.indexOf(words);
  return at < 0 ? null : at + 1;
}

// A slot while editing: its hour becomes the box where it stood, in the time the page shows (UTC or Mine), and the
// bin stands where the small UTC was.
function slotBox(eventTypeId: string, words: string, saved: Schedule | undefined, editing: CardTimesEditing): string {
  const key = [eventTypeId, words, saved?.id ?? ''].join('|');
  const label = `${eventWords(eventTypeId)}${words ? ' ' + words : ''}`;
  const value = shownHour(editing.typed.get(key) ?? saved?.startTimeUtc);
  const bin = saved ? `<button type="button" class="quiet-word remove ap-remove" data-card-times="remove|${escapeForPage(saved.id)}"` +
    ` aria-label="Remove ${escapeForPage(label)}">${lineIcon(BIN)}</button>` : '';
  return `<span class="ap-slot editing">${words ? `<i>${escapeForPage(words)}</i>` : ''}<b>` +
    timeField({ value, className: 'ap-time-box', label, extra: ` data-card-time="${escapeForPage(key)}"` }) +
    `${bin}</b></span>`;
}

// One slot of an event: its words small, its hour under them; "--:--" while no hour is set (Roxanne, 9 Dec).
function slot(words: string, startTimeUtc: string | null | undefined): string {
  const hour = shownHour(startTimeUtc) || '--:--';
  // In game time the hour says so, small and in capitals after it (notes/standards/alliance-times.md).
  const utc = startTimeUtc && !showsLocalTime() ? '<small>UTC</small>' : '';
  return `<span class="ap-slot">${words ? `<i>${escapeForPage(words)}</i>` : ''}<b>${escapeForPage(hour)}${utc}</b></span>`;
}

// One row per event: its logo and name, then its slots side by side, each with its hour, in the event's colours.
// everySlot: a main alliance's card, with every event and slot of MAIN_SLOTS, a dash where none is set.
function eventRows(allianceId: string, schedules: Schedule[], everySlot: boolean, editing: CardTimesEditing | null = null): string {
  const own = schedules.filter(one => (one.allianceIds ?? '').split(',').map(id => id.trim()).includes(allianceId));
  const rank = (id: string) => { const at = EVENT_ORDER.indexOf(id); return at < 0 ? EVENT_ORDER.length : at; };
  const eventIds = Array.from(new Set([...(everySlot ? EVENT_ORDER : []), ...own.map(one => one.eventTypeId)]))
    .sort((left, right) => rank(left) - rank(right));
  if (!eventIds.length) return '';
  return '<div class="ap-times">' + eventIds.map(eventTypeId => {
    const colours = logoColors(eventTypeId);
    const set = own.filter(one => one.eventTypeId === eventTypeId)
      .sort((left, right) => (left.groupNumber ?? 0) - (right.groupNumber ?? 0));
    const expected = everySlot ? MAIN_SLOTS[eventTypeId] ?? [] : [];
    const draw = (words: string, saved: Schedule | undefined) =>
      editing ? slotBox(eventTypeId, words, saved, editing) : slot(words, saved?.startTimeUtc);
    const slots = expected.map(words => draw(words, set.find(one => slotWords(one) === words))).join('') +
      set.filter(one => !expected.includes(slotWords(one))).map(one => draw(slotWords(one), one)).join('');
    return `<div class="ap-event" style="--e1: ${escapeForPage(colours.dark)}; --e2: ${escapeForPage(colours.light)}">` +
      `<span class="ap-event-head"><span class="ap-event-icon">${eventIcon(eventTypeId)}</span>` +
      `<span class="ap-event-name">${escapeForPage(eventWords(eventTypeId))}</span></span>` +
      `<span class="ap-slots">${slots}</span></div>`;
  }).join('') + '</div>';
}

// One fact of the card: a small caption over its value.
function fact(caption: string, value: string): string {
  return `<span class="ap-fact"><i>${escapeForPage(caption)}</i><b>${escapeForPage(value)}</b></span>`;
}

// The alliance's card: the poster of the alliance, made to be shown on the State page too.
export function allianceCard(context: WorkContext, alliance: Alliance, schedules: Schedule[], times: CardTimesEditing | null = null): string {
  const members = context.membersOf(alliance.id) ?? [];
  const leader = members.find(entry => String(entry.member.alliance_rank_label ?? '') === 'Leader');
  const leaderName = leader ? String(leader.member.nick_name ?? '') : '';
  const power = members.reduce((total, entry) => total + (Number(entry.member.power) || 0), 0);
  const facts = [
    members.length ? fact('Members', String(members.length)) : '',
    power ? fact('Power', shortNumber(power)) : ''
  ].join('');

  const isEditing = times?.editingId === alliance.id;
  // While editing every slot shows, so a missing time can be added on an academy's card too.
  const rows = eventRows(alliance.id, schedules, alliance.isMain || isEditing, isEditing ? times : null);
  // Edit sits at the card's top right; Cancel and Save take its place (notes/standards/editing.md).
  const actions = !times?.mayEdit(alliance.id) ? '' : `<span class="ap-actions">${isEditing
    ? wordButton('cancel', 'var(--notice-red)', CROSS, 'Cancel', 'cancel', false, 'data-card-times') +
      wordButton('confirm', 'var(--save-green)', TICK, 'Save', 'save', !times.typed.size, 'data-card-times')
    : `<button type="button" class="edit-button" data-card-times="edit|${escapeForPage(alliance.id)}">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`}</span>`;
  const leaderPicture = leader ? pictureOf(leader.member.avatar_url ? String(leader.member.avatar_url) : null, leaderName) : '';
  return `<section class="ap-card"${colourStyle(alliance, context.alliances)}>` +
    `<span class="ap-snow">${SNOWFLAKE}${SNOWFLAKE}${SNOWFLAKE}</span>` + actions +
    '<div class="ap-head">' +
      `<span class="ap-logo">${logoOf(alliance)}</span>` +
      '<div class="ap-title">' +
        `<span class="ap-tag">${escapeForPage(alliance.tag)}</span>` +
        `<h2 class="ap-name">${escapeForPage(alliance.name)}</h2>` +
        (leader ? `<span class="ap-leader"><span class="ap-leader-pic">${leaderPicture}</span>` +
          `<span><i>R5</i>${escapeForPage(leaderName)}</span></span>` : '') +
        (facts ? `<div class="ap-facts">${facts}</div>` : '') +
      '</div>' +
    '</div>' +
    (rows || '<p class="ap-none">No event times of its own yet.</p>') +
    '</section>';
}

export function allianceOverviewPage(context: WorkContext, familyIds: string[], schedules: Schedule[],
  times: CardTimesEditing | null = null): string {
  const family = familyIds.map(id => context.alliances.find(one => one.id === id)).filter((one): one is Alliance => !!one);
  if (!family.length) {
    return '<div class="work-page"><p class="work-empty">The character you are on is not in one of our alliances.</p></div>';
  }
  // The same cards as on the State page, at the same size (Roxanne, 10 Dec: the cards were stretched and cut).
  const asked = times?.asking ? schedules.find(one => one.id === times.asking) : undefined;
  const askedAlliance = asked && context.alliances.find(one => one.id === (asked.allianceIds ?? '').trim());
  const ask = asked ? removeTimeAsk([askedAlliance?.tag ?? '', eventWords(asked.eventTypeId), slotWords(asked)].filter(Boolean).join(' '),
    asked.id, 'data-card-times') : '';
  return '<div class="work-page alliance-page alliance-cards alliance-times">' +
    family.map(alliance => allianceCard(context, alliance, schedules, times)).join('') + '</div>' + ask;
}
