// The alliance's own pages (Roxanne, 3 Dec): "It's like a presentation page for the alliance".
//
// Overview: one card per alliance of the family, made like a poster: its logo, tag and name, its leader, its facts,
// and its event times as tiles in each event's own colours ("a card with the alliance, the leader of the alliance,
// all these events written nicely"). The State page will show the same card for every alliance.
//
// Members: the members as cards in the alliance's colours with a little snow, in rows by rank (the R5 alone, then
// the R4s, the R3s and so on), and inside a rank by troops, then the Labyrinth ("from the highest power to the
// lowest power based by troops, and then when they have the same troops ... based on a labyrinth rank"). A card holds
// the picture, the name and the ID (each copies on a tap), the link mark for those using the site, the three troop
// types on the left and the power, small, on the right. A wider screen draws the cards bigger and fits more to a row;
// it never stretches them.
import './alliance-page.css';
import { logoColors, eventTypeName } from '../data/catalog.ts';
import { clockText } from '../calendar/time-mode.ts';
import { minutesFromTime } from '../calendar/days.ts';
import { escapeForPage } from './escape.ts';
import { eventIcon, imageUrl } from './event-icon.ts';
import { pictureOf } from './player-profile.ts';
import { LINK_ICON, shortNumber, troopIcons } from './invite-row.ts';
import { slotName, timesOf } from './state-page.ts';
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

// An alliance's own colours on its cards: its two banner colours and its accent. An academy without colours of its
// own takes its main alliance's.
function colourStyle(alliance: Alliance, alliances: Alliance[]): string {
  const main = alliance.mainAllianceId ? alliances.find(one => one.id === alliance.mainAllianceId) : undefined;
  const base = alliance.baseColor ?? main?.baseColor ?? '';
  const second = alliance.secondColor ?? main?.secondColor ?? base;
  const accent = alliance.accentColor ?? base;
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

function memberCard(card: MemberCard): string {
  return '<div class="am-card">' + SNOWFLAKE +
    `<span class="am-pic">${pictureOf(card.avatar, card.name)}</span>` +
    '<span class="am-who">' +
      `<span class="am-name"><button type="button" class="am-copy" data-copy-text="${escapeForPage(card.name)}">` +
        `${escapeForPage(card.name)}</button>` +
        (card.onSite ? `<i class="on-site-name" title="On the site">${LINK_ICON}</i>` : '') + '</span>' +
      `<button type="button" class="am-copy am-id" data-copy-text="${escapeForPage(card.id)}">${escapeForPage(card.id)}</button>` +
    '</span>' +
    `<span class="troops am-troops">${troopIcons(card.troops as Invite)}</span>` +
    `<span class="am-power">${escapeForPage(shortNumber(card.power))}</span></div>`;
}

function membersOfAlliance(context: WorkContext, alliance: Alliance): string {
  const members = context.membersOf(alliance.id);
  const head = `<div class="am-head"><span class="am-logo">${logoOf(alliance)}</span>` +
    `<span class="am-title"><b>${escapeForPage(alliance.name)}</b><i>${escapeForPage(alliance.tag)}</i></span></div>`;
  if (!members || !context.rowsOf('game_accounts')) return `<section class="am-alliance">${head}<p class="work-empty">Loading…</p></section>`;
  if (!members.length) {
    return `<section class="am-alliance">${head}<p class="work-empty">This alliance's roster has not been read yet.</p></section>`;
  }
  const onSiteIds = onSiteIdsOf(context);
  const cards = members.map(entry => cardOf(entry, context, onSiteIds));
  const byStrength = (left: MemberCard, right: MemberCard) =>
    right.troopPoints - left.troopPoints || right.labyrinth - left.labyrinth;
  const known = new Set(RANKS.map(([game]) => game));
  const groups = [...RANKS, ['', 'Members'] as [string, string]].map(([game, shown]) => {
    const inRank = cards.filter(card => game ? card.rankLabel === game : !known.has(card.rankLabel)).sort(byStrength);
    return inRank.length
      ? `<div class="am-rank"><h3>${escapeForPage(shown)}</h3><div class="am-grid">${inRank.map(memberCard).join('')}</div></div>` : '';
  }).join('');
  return `<section class="am-alliance">${head}<div class="inv am-ranks">${groups}</div></section>`;
}

export function allianceMembersPage(context: WorkContext, familyIds: string[]): string {
  const family = familyIds.map(id => context.alliances.find(one => one.id === id)).filter((one): one is Alliance => !!one);
  if (!family.length) {
    return '<div class="work-page"><p class="work-empty">The character you are on is not in one of our alliances.</p></div>';
  }
  return '<div class="work-page alliance-page">' + family.map(alliance =>
    `<div class="am-colours"${colourStyle(alliance, context.alliances)}>${membersOfAlliance(context, alliance)}</div>`).join('') + '</div>';
}

// ---------------------------------------------------------------------------
// Overview

// One fact of the card: a small caption over its value.
function fact(caption: string, value: string): string {
  return `<span class="ap-fact"><i>${escapeForPage(caption)}</i><b>${escapeForPage(value)}</b></span>`;
}

// The alliance's card: the poster of the alliance, made to be shown on the State page too.
export function allianceCard(context: WorkContext, alliance: Alliance, schedules: Schedule[]): string {
  const members = context.membersOf(alliance.id) ?? [];
  const leader = members.find(entry => String(entry.member.alliance_rank_label ?? '') === 'Leader');
  const leaderName = leader ? String(leader.member.nick_name ?? '') : '';
  const record = context.rowsOf('alliance_records')?.find(one => one.alliance_id === alliance.id);
  const set = (value: unknown) => value !== null && value !== undefined && value !== '';
  const power = members.reduce((total, entry) => total + (Number(entry.member.power) || 0), 0);
  const facts = [
    members.length ? fact('Members', String(members.length)) : '',
    power ? fact('Power', shortNumber(power)) : '',
    record && set(record.showdown_star_rating) ? fact('Showdown', String(record.showdown_star_rating) + '★') : '',
    record && set(record.championship_tier)
      ? fact('Championship', String(record.championship_tier) + (set(record.championship_stars) ? ' ' + String(record.championship_stars) + '★' : '')) : '',
    record && set(record.winter_siege_tier) ? fact('Winter Siege', String(record.winter_siege_tier)) : ''
  ].join('');

  // Each event a tile in its own logo's colours, dark to light: its logo, its name and slot, and the hour, big.
  const tiles = timesOf(alliance.id, schedules).map(time => {
    const colours = logoColors(time.eventTypeId);
    const hour = time.startTimeUtc ? clockText(minutesFromTime(time.startTimeUtc)) : '—';
    const slot = slotName(time).trim();
    return `<div class="ap-event" style="--e1: ${escapeForPage(colours.dark)}; --e2: ${escapeForPage(colours.light)}">` +
      `<span class="ap-event-icon">${eventIcon(time.eventTypeId)}</span>` +
      `<span class="ap-event-name">${escapeForPage(eventTypeName(time.eventTypeId))}` +
        `${slot ? `<i>${escapeForPage(slot)}</i>` : ''}</span>` +
      `<b class="ap-event-hour">${escapeForPage(hour)}</b></div>`;
  }).join('');

  const leaderPicture = leader ? pictureOf(leader.member.avatar_url ? String(leader.member.avatar_url) : null, leaderName) : '';
  return `<section class="ap-card"${colourStyle(alliance, context.alliances)}>` +
    `<span class="ap-snow">${SNOWFLAKE}${SNOWFLAKE}${SNOWFLAKE}</span>` +
    '<div class="ap-head">' +
      `<span class="ap-logo">${logoOf(alliance)}</span>` +
      '<div class="ap-title">' +
        `<span class="ap-tag">${escapeForPage(alliance.tag)}</span>` +
        `<h2 class="ap-name">${escapeForPage(alliance.name)}</h2>` +
        (leader ? `<span class="ap-leader"><span class="ap-leader-pic">${leaderPicture}</span>` +
          `<span><i>R5</i>${escapeForPage(leaderName)}</span></span>` : '') +
      '</div>' +
    '</div>' +
    (facts ? `<div class="ap-facts">${facts}</div>` : '') +
    (tiles ? `<div class="ap-events">${tiles}</div>` : '<p class="ap-none">No event times of its own yet.</p>') +
    '</section>';
}

export function allianceOverviewPage(context: WorkContext, familyIds: string[], schedules: Schedule[]): string {
  const family = familyIds.map(id => context.alliances.find(one => one.id === id)).filter((one): one is Alliance => !!one);
  if (!family.length) {
    return '<div class="work-page"><p class="work-empty">The character you are on is not in one of our alliances.</p></div>';
  }
  return '<div class="work-page alliance-page">' + family.map(alliance => allianceCard(context, alliance, schedules)).join('') + '</div>';
}
