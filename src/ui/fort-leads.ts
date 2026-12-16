// Fortress › Leads (her, 16 Dec): which leads of each main alliance move for the buffs, each a lead (castle, takes 2)
// or a junior lead (turret, takes 1). Seen only by R4s (and admins); each alliance's R4s keep their own list.
// Built as the site adds people (her, 16 Dec 22:02: "consistent with how we add things, like people in the tyrant
// event"): Add lead over the cards opens the Add panel (player, alliance, role, Cancel / Add); each alliance is a card as
// the Tyrant line-up's, its leads and junior leads as parts, one small row per player.
import './tyrant-roster.css';
import type { Alliance } from '../data/alliances.ts';
import type { RallyLead } from '../data/forts.ts';
import { allianceGroups, inAllianceOrder } from '../data/alliances.ts';
import { pictureOf } from './player-profile.ts';
import { playerSearchField, type FoundPlayer } from './player-search.ts';
import { escapeForPage } from './escape.ts';
import { rowButton } from './data-table.ts';
import { ADD_ICON } from './invite-row.ts';

export const LEADS_ADD_SEARCH = 'leadsadd';

export interface FortLeadsOptions {
  // Every alliance; the page shows the main alliances only (her, 16 Dec: "only main alliances").
  alliances: Alliance[];
  leads: RallyLead[];
  // The alliances this viewer keeps the leads of.
  canEdit: (allianceId: string) => boolean;
  // The state's players, for each lead's picture; null until read.
  players: FoundPlayer[] | null;
  // The Add panel: open or not, the alliance and role picked, and a note when Add could not add.
  adding: boolean;
  addAllianceId: string;
  addRole: string;
  addNote: string;
}

const ROLE_WORDS: Record<string, string> = { castle: 'Lead', turret: 'Junior lead' };

// One alliance's card: its tag, then its leads and its junior leads.
class AllianceLeadsCard {
  constructor(private alliance: Alliance, private leads: RallyLead[], private editable: boolean,
    private pictureOf: (id: string) => string | null) {}

  private row(lead: RallyLead): string {
    const remove = this.editable ? rowButton('remove|rally_leads|' + lead.id, 'Remove') : '';
    // Moves for the buffs or not: the site's on/off switch; only the alliance's R4s change it.
    const moves = `<button type="button" class="filter-switch${lead.movesForBuffs ? ' on' : ''}"` +
      (this.editable ? ` data-lead-moves="${lead.id}"` : ' disabled') +
      ` aria-pressed="${lead.movesForBuffs}" aria-label="Moves for buffs"></button>`;
    return '<div class="tr-row fl-row">' +
      `<span class="tr-pic">${pictureOf(this.pictureOf(lead.inGameId), lead.inGameName)}</span>` +
      `<span class="tr-who"><b>${escapeForPage(lead.inGameName)}</b></span>${moves}${remove}</div>`;
  }

  private part(title: string, tier: string): string {
    const people = this.leads.filter(lead => (lead.tier === 'castle') === (tier === 'castle'));
    const rows = people.length ? people.map(lead => this.row(lead)).join('') : '<p class="tr-empty">No one yet.</p>';
    // The part's count is how many of its leads move for the buffs, of how many it has.
    const moving = people.filter(lead => lead.movesForBuffs).length;
    return `<h4 class="tr-part">${title}<span>${people.length ? `Moves ${moving}/${people.length}` : ''}</span></h4>` +
      `<div class="tr-list">${rows}</div>`;
  }

  markup(): string {
    return `<section class="tr-card glass fl-card"><h3 class="tr-title">${escapeForPage(this.alliance.tag)}</h3>` +
      this.part('Leads', 'castle') + this.part('Junior leads', 'turret') + '</section>';
  }
}

// Add lead and its panel, as the Tyrant line-up's Add player.
function addLead(options: FortLeadsOptions, editable: Alliance[]): string {
  if (!editable.length) return '';
  const button = `<button type="button" class="edit-button" data-leads="add">${ADD_ICON}<span><span class="words">Add lead</span></span></button>`;
  if (!options.adding) return `<div class="tr-controls"><span class="tr-adds">${button}</span></div>`;
  const allianceId = editable.some(one => one.id === options.addAllianceId) ? options.addAllianceId : editable[0].id;
  const role = options.addRole === 'castle' ? 'castle' : 'turret';
  const pick = (words: string, on: boolean, action: string) =>
    `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-leads="${escapeForPage(action)}">${escapeForPage(words)}</button>`;
  const panel = '<div class="add-panel"><p class="add-label">Player</p>' +
    playerSearchField({ key: LEADS_ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (editable.length > 1 ? '<p class="add-label">Alliance</p><span class="tr-group">' +
      editable.map(one => pick(one.tag, one.id === allianceId, 'ally|' + one.id)).join('') + '</span>' : '') +
    `<p class="add-label">Role</p><span class="tr-group">${pick(ROLE_WORDS.castle, role === 'castle', 'role|castle')}` +
    `${pick(ROLE_WORDS.turret, role === 'turret', 'role|turret')}</span>` +
    (options.addNote ? `<p class="add-note">${escapeForPage(options.addNote)}</p>` : '') +
    '<span class="add-actions"><button type="button" class="quiet-word" data-leads="add"><span class="words">Cancel</span></button>' +
    `<button type="button" class="edit-button" data-leads="${escapeForPage('confirm|' + allianceId + '|' + role)}"><span><span class="words">Add</span></span></button></span></div>`;
  return `<div class="tr-controls"><span class="tr-adds">${button}${panel}</span></div>`;
}

export function fortLeadsPage(options: FortLeadsOptions): string {
  const pictureById = new Map((options.players ?? []).map(player => [player.id, player.avatar]));
  const [, mains] = allianceGroups(inAllianceOrder(options.alliances.filter(one => !one.leftOn)), true);
  const editable = mains.filter(one => options.canEdit(one.id));
  const shown = mains.filter(one => options.canEdit(one.id) || options.leads.some(lead => lead.allianceId === one.id));
  const cards = shown.map(alliance => new AllianceLeadsCard(alliance,
    options.leads.filter(lead => lead.allianceId === alliance.id).sort((one, other) => one.sortOrder - other.sortOrder),
    options.canEdit(alliance.id), id => pictureById.get(id) ?? null).markup());
  return `<div class="fl-page">${addLead(options, editable)}<div class="fl-cards">${cards.join('')}</div></div>`;
}
