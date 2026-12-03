// My alliance > Overview: the alliance's own page (Roxanne, 3 Dec: "a top banner with the alliance logo ... with the
// name of the alliance, alliance leader stars and moons ... a members list ... we should also see the times for
// events here"). The banner, the alliance's event times (the same lines as the State page), and its members as
// cards, two to a row on a phone and three on a computer ("I don't mean a list like a table").
//
// Members are in rank order (Leader, R4, R3, R2, R1), and inside a rank by real strength: troops and Labyrinth
// together ("not personal power, but actual strength, which would be labyrinth and troop types, kind of a mix of
// those"). A member who uses the site has the link mark after their name.
import './alliance-page.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { pictureOf } from './player-profile.ts';
import { fcOf, LINK_ICON, shortNumber, troopIcons } from './invite-row.ts';
import { allianceTimeLines } from './state-page.ts';
import { troopScore, type WorkContext } from './working-pages.ts';
import type { RosterEntry, TroopKind } from './player-profile.ts';
import type { Invite } from '../data/transfer-invites.ts';
import type { Schedule } from '../calendar/occurrences.ts';

const TROOP_KINDS: TroopKind[] = ['infantry', 'lancer', 'marksmen'];

// The game's ranks, highest first; the leader is R5.
const RANK_ORDER = ['Leader', 'R4', 'R3', 'R2', 'R1'];

// The most troop points a player can have: 11 for each of the three troop types.
const MOST_TROOP_POINTS = 33;

interface MemberCard {
  id: string;
  name: string;
  avatar: string | null;
  power: number | null;
  rank: number;
  fc: number | null;
  // The three troop types as the Invites rows draw them.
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
  const rankLabel = String(entry.member.alliance_rank_label ?? '');
  const rank = RANK_ORDER.indexOf(rankLabel);
  const name = String(entry.member.nick_name ?? '') || game?.name || id;
  return {
    id, name,
    avatar: entry.member.avatar_url ? String(entry.member.avatar_url) : game?.avatar ?? null,
    power: Number(entry.member.power) || game?.power || null,
    rank: rank < 0 ? RANK_ORDER.length : rank,
    fc: fcOf(game?.boards['Furnace Level']?.value ?? null),
    troops: { troops, skills },
    troopPoints,
    labyrinth: game?.boards['The Labyrinth']?.value ?? 0,
    onSite: onSiteIds.has(id)
  };
}

// Strength: the troops' share of the most points there are, plus the Labyrinth's share of the alliance's best.
function sortedByStrength(cards: MemberCard[]): MemberCard[] {
  const bestLabyrinth = Math.max(1, ...cards.map(card => card.labyrinth));
  const strength = (card: MemberCard) => card.troopPoints / MOST_TROOP_POINTS + card.labyrinth / bestLabyrinth;
  return cards.slice().sort((left, right) => left.rank - right.rank || strength(right) - strength(left));
}

// The name and the ID each copy on a tap.
function memberCard(card: MemberCard): string {
  const fcPicture = card.fc ? `<img src="${imageUrl('troops/fc' + card.fc)}" alt="FC${card.fc}">` : '';
  return '<div class="am-card">' +
    `<span class="am-pic">${pictureOf(card.avatar, card.name)}</span>` +
    '<span class="am-who">' +
      `<span class="am-name"><button type="button" class="am-copy" data-copy-text="${escapeForPage(card.name)}">` +
        `${escapeForPage(card.name)}</button>` +
        (card.onSite ? `<i class="on-site-name" title="On the site">${LINK_ICON}</i>` : '') + '</span>' +
      `<button type="button" class="am-copy am-id" data-copy-text="${escapeForPage(card.id)}">${escapeForPage(card.id)}</button>` +
    '</span>' +
    '<span class="am-stats">' +
      `<b class="am-power">${escapeForPage(shortNumber(card.power))}</b>` +
      `<span class="am-fc">${fcPicture}</span>` +
      `<span class="troops am-troops">${troopIcons(card.troops as Invite)}</span>` +
    '</span></div>';
}

// One fact of the banner: a small caption over its value.
function fact(caption: string, value: string): string {
  return `<span class="ab-fact"><i>${escapeForPage(caption)}</i><b>${value}</b></span>`;
}

export function allianceOverviewPage(context: WorkContext, schedules: Schedule[]): string {
  const wrap = (body: string) => '<div class="work-page alliance-page">' + body + '</div>';
  const allianceId = context.myAllianceId;
  const alliance = allianceId ? context.alliances.find(one => one.id === allianceId) : undefined;
  if (!alliance) {
    return wrap('<p class="work-empty">The character you are on is not in one of our alliances.</p>');
  }
  const members = context.membersOf(alliance.id);
  const gameAccounts = context.rowsOf('game_accounts');
  const records = context.rowsOf('alliance_records');
  const onSiteIds = new Set((gameAccounts ?? []).map(one => String(one.in_game_id ?? '')).filter(Boolean));
  const cards = members ? sortedByStrength(members.map(entry => cardOf(entry, context, onSiteIds))) : [];

  // The banner: the logo, the tag and name, the leader, and the alliance's ratings that are set.
  const colour = alliance.accentColor ?? alliance.baseColor ?? '';
  const logo = alliance.logoFile
    ? `<img src="${imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, ''))}" alt="">`
    : `<span>${escapeForPage(alliance.tag.slice(0, 1).toUpperCase())}</span>`;
  const leader = cards.find(card => card.rank === 0);
  const record = records?.find(one => one.alliance_id === alliance.id);
  const set = (value: unknown) => value !== null && value !== undefined && value !== '';
  const facts = [
    members ? fact('Members', String(cards.length)) : '',
    members ? fact('Power', escapeForPage(shortNumber(cards.reduce((total, card) => total + (card.power ?? 0), 0)))) : '',
    record && set(record.showdown_star_rating)
      ? fact('Showdown stars', escapeForPage(String(record.showdown_star_rating))) : '',
    record && set(record.championship_tier)
      ? fact('Championship', escapeForPage(String(record.championship_tier) +
          (set(record.championship_stars) ? ' · ' + String(record.championship_stars) + '★' : ''))) : '',
    record && set(record.winter_siege_tier)
      ? fact('Winter Siege', escapeForPage(String(record.winter_siege_tier))) : ''
  ].join('');
  const banner = `<section class="ab"${colour ? ` style="--ab: ${escapeForPage(colour)}"` : ''}>` +
    `<span class="ab-logo">${logo}</span>` +
    '<div class="ab-text">' +
      `<span class="ab-tag">${escapeForPage(alliance.tag)}</span>` +
      `<h1 class="ab-name">${escapeForPage(alliance.name)}</h1>` +
      (leader ? `<span class="ab-leader"><span class="ab-leader-pic">${pictureOf(leader.avatar, leader.name)}</span>` +
        `${escapeForPage(leader.name)}</span>` : '') +
    '</div>' +
    (facts ? `<div class="ab-facts">${facts}</div>` : '') + '</section>';

  const times = allianceTimeLines(alliance.id, schedules);
  const timesPart = '<section class="work-section"><div class="work-head"><h2>Event times</h2></div>' +
    (times || '<p class="work-empty">This alliance has no times of its own yet.</p>') + '</section>';

  const membersPart = '<section class="work-section"><div class="work-head"><h2>Members</h2></div>' +
    (!members ? '<p class="work-empty">Loading…</p>' :
      cards.length ? `<div class="inv am-grid">${cards.map(memberCard).join('')}</div>` :
      '<p class="work-empty">This alliance\'s roster has not been read yet.</p>') + '</section>';

  return wrap(banner + timesPart + membersPart);
}
