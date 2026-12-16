// Fortress › Leads (her, 16 Dec): each alliance's leads, a lead (castle, takes 2) or a junior lead (turret, takes 1).
// Seen only by R4s (and admins); each alliance's R4s keep their own list.
// As she described it (16 Dec 22:14): one list per alliance, each lead its picture, its name and its role under it; the
// role changed by tapping it; Add on each alliance's card (no alliance to pick); Add alliance over the cards, as the
// Tyrant line-up's.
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
  alliances: Alliance[];
  leads: RallyLead[];
  // The alliances this viewer keeps the leads of, and whether they may add an alliance's card.
  canEdit: (allianceId: string) => boolean;
  canAddAlliance: boolean;
  // The state's players, for each lead's picture; null until read.
  players: FoundPlayer[] | null;
  // Alliances added to the page with Add alliance, before they have a lead.
  addedAllianceIds: string[];
  // Add alliance's list open; the alliance whose Add panel is open, its role, and a note when Add could not add.
  addingAlliance: boolean;
  addingTo: string;
  addRole: string;
  addNote: string;
}

const ROLE_WORDS: Record<string, string> = { castle: 'Lead', turret: 'Junior lead' };

// One alliance's card: its tag and Add, then its leads, leads first.
class AllianceLeadsCard {
  constructor(private alliance: Alliance, private leads: RallyLead[], private editable: boolean,
    private pictureOf: (id: string) => string | null, private options: FortLeadsOptions) {}

  private row(lead: RallyLead): string {
    const role = ROLE_WORDS[lead.tier] ?? ROLE_WORDS.turret;
    // The role under the name; tapping it makes a lead a junior lead and back.
    const roleMarkup = this.editable
      ? `<button type="button" class="fl-role" data-leads="${escapeForPage('switch|' + lead.id)}" title="Tap to make ${lead.tier === 'castle' ? 'Junior lead' : 'Lead'}">${role}</button>`
      : `<i>${role}</i>`;
    const remove = this.editable ? rowButton('remove|rally_leads|' + lead.id, 'Remove') : '';
    return '<div class="tr-row fl-row">' +
      `<span class="tr-pic">${pictureOf(this.pictureOf(lead.inGameId), lead.inGameName)}</span>` +
      `<span class="tr-who"><b>${escapeForPage(lead.inGameName)}</b>${roleMarkup}</span>${remove}</div>`;
  }

  // Add, as the Tyrant line-up's Add player, for this alliance only: the player, the role, Cancel / Add.
  private addPanel(): string {
    if (this.options.addingTo !== this.alliance.id) return '';
    const role = this.options.addRole === 'castle' ? 'castle' : 'turret';
    const pick = (words: string, on: boolean, action: string) =>
      `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-leads="${escapeForPage(action)}">${escapeForPage(words)}</button>`;
    return '<div class="add-panel"><p class="add-label">Player</p>' +
      playerSearchField({ key: LEADS_ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
      `<p class="add-label">Role</p><span class="tr-group">${pick(ROLE_WORDS.castle, role === 'castle', 'role|castle')}` +
      `${pick(ROLE_WORDS.turret, role === 'turret', 'role|turret')}</span>` +
      (this.options.addNote ? `<p class="add-note">${escapeForPage(this.options.addNote)}</p>` : '') +
      `<span class="add-actions"><button type="button" class="quiet-word" data-leads="${escapeForPage('add|' + this.alliance.id)}"><span class="words">Cancel</span></button>` +
      `<button type="button" class="edit-button" data-leads="${escapeForPage('confirm|' + this.alliance.id + '|' + role)}"><span><span class="words">Add</span></span></button></span></div>`;
  }

  markup(): string {
    const add = this.editable
      ? `<span class="tr-adds"><button type="button" class="edit-button" data-leads="${escapeForPage('add|' + this.alliance.id)}">${ADD_ICON}` +
        `<span><span class="words">Add</span></span></button>${this.addPanel()}</span>` : '';
    const sorted = this.leads.slice().sort((one, other) =>
      Number(other.tier === 'castle') - Number(one.tier === 'castle') || one.sortOrder - other.sortOrder);
    const rows = sorted.length ? sorted.map(lead => this.row(lead)).join('') : '<p class="tr-empty">No one yet.</p>';
    return `<section class="tr-card glass fl-card"><h3 class="tr-title">${escapeForPage(this.alliance.tag)}${add}</h3>` +
      `<div class="tr-list">${rows}</div></section>`;
  }
}

export function fortLeadsPage(options: FortLeadsOptions): string {
  const pictureById = new Map((options.players ?? []).map(player => [player.id, player.avatar]));
  const here = inAllianceOrder(options.alliances.filter(one => !one.leftOn));
  const [, mains] = allianceGroups(here, true);
  // The main alliances, those with leads and those added with Add alliance.
  const shown = here.filter(one => mains.includes(one) || options.addedAllianceIds.includes(one.id) ||
    options.leads.some(lead => lead.allianceId === one.id))
    .filter(one => options.canEdit(one.id) || options.leads.some(lead => lead.allianceId === one.id));
  const cards = shown.map(alliance => new AllianceLeadsCard(alliance, options.leads.filter(lead => lead.allianceId === alliance.id),
    options.canEdit(alliance.id), id => pictureById.get(id) ?? null, options).markup());
  // Add alliance (her, 16 Dec 22:18: "just let me type the alliance and you match it with what we have"): a box where the
  // tag is typed; the alliances it matches show under it as it is typed, and Enter or the tick adds the one it matches.
  const free = here.filter(one => !shown.includes(one));
  const addAlliance = !options.canAddAlliance || !free.length ? '' : options.addingAlliance
    ? '<div class="tr-controls fl-add-alliance"><span class="tr-adds">' +
      `<input type="text" class="text-input fl-alliance-box" data-leads-alliance-box placeholder="Alliance tag" aria-label="Alliance tag" autocomplete="off" spellcheck="false">` +
      '<span class="fl-alliance-matches" data-leads-alliance-matches></span>' +
      '<button type="button" class="quiet-word" data-leads="alliance"><span class="words">Cancel</span></button>' +
      '<button type="button" class="edit-button" data-leads="alliance-add"><span><span class="words">Add</span></span></button></span></div>'
    : `<div class="tr-controls"><span class="tr-adds"><button type="button" class="edit-button" data-leads="alliance">${ADD_ICON}` +
      '<span><span class="words">Add alliance</span></span></button></span></div>';
  return `<div class="fl-page">${addAlliance}<div class="fl-cards">${cards.join('')}</div></div>`;
}
