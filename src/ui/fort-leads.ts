// Fortress › Leads (her, 16 Dec): which leads of each main alliance move for the buffs, each a lead (castle, takes 2)
// or a junior lead (turret, takes 1). Seen only by R4s (and admins); each alliance's R4s keep their own list.
import type { Alliance } from '../data/alliances.ts';
import type { RallyLead } from '../data/forts.ts';
import { allianceGroups, inAllianceOrder } from '../data/alliances.ts';
import { bannerStyle } from './fortress.ts';
import { pictureOf } from './player-profile.ts';
import { gameName, playerSearchField, type FoundPlayer } from './player-search.ts';
import { escapeForPage } from './escape.ts';
import { REMOVE_ICON } from './data-table.ts';
import { SAVE_ICON } from './battle-common.ts';

export interface FortLeadsOptions {
  // Every alliance; the page shows the main alliances only (her, 16 Dec: "only main alliances").
  alliances: Alliance[];
  leads: RallyLead[];
  // The alliances this viewer keeps the leads of.
  canEdit: (allianceId: string) => boolean;
  // The state's players, for each lead's picture; null until read.
  players: FoundPlayer[] | null;
}

// The player box's key for one alliance's Add.
export const leadSearchKey = (allianceId: string) => 'lead-' + allianceId;

// One alliance's card: its tag, its leads, and (for its R4s) a box to add one.
class AllianceLeadsCard {
  constructor(private alliance: Alliance, private leads: RallyLead[], private editable: boolean,
    private pictureOf: (id: string) => string | null) {}

  // Lead or junior lead, as words: the picked one lit; an R4 changes it with a tap.
  private tierWords(lead: RallyLead): string {
    const word = (tier: string, label: string) => this.editable
      ? `<button type="button" class="pick-word${lead.tier === tier ? ' on' : ''}" data-lead-tier="${lead.id}|${tier}"` +
        ` aria-pressed="${lead.tier === tier}">${label}</button>`
      : lead.tier === tier ? `<span class="pick-word on">${label}</span>` : '';
    return `<span class="pick-words fl-tier">${word('castle', 'Lead')}${word('turret', 'Junior lead')}</span>`;
  }

  private leadRow(lead: RallyLead): string {
    const remove = this.editable
      ? `<button type="button" class="quiet-word remove" data-lead-remove="${lead.id}" aria-label="Remove">${REMOVE_ICON}</button>` : '';
    return `<li class="fl-lead"><span class="pic">${pictureOf(this.pictureOf(lead.inGameId), lead.inGameName)}</span>` +
      `<span class="name">${gameName({ name: lead.inGameName, alliance: this.alliance.tag })}</span>${this.tierWords(lead)}${remove}</li>`;
  }

  private addRow(): string {
    if (!this.editable) return '';
    return `<form class="fl-add" data-form="rally-lead" data-key="${escapeForPage(this.alliance.id)}">` +
      `<input type="hidden" name="alliance_id" value="${escapeForPage(this.alliance.id)}">` +
      playerSearchField({ key: leadSearchKey(this.alliance.id), shown: null, placeholder: 'Name or in-game ID', label: 'Lead',
        picture: true, formNames: { text: 'in_game_name', id: 'in_game_id', avatar: 'avatar' } }) +
      `<span class="work-field fl-tier-pick"><input type="hidden" name="tier" value="" data-required="Lead or junior lead">` +
      `<span class="pick-words fl-tier" role="group"><button type="button" class="pick-word" data-pick="castle" aria-pressed="false">Lead</button>` +
      `<button type="button" class="pick-word" data-pick="turret" aria-pressed="false">Junior lead</button></span></span>` +
      `<button type="submit" class="quiet-word confirm" aria-label="Add">${SAVE_ICON}</button>` +
      '<p class="form-message" data-form-message></p></form>';
  }

  markup(): string {
    return `<section class="fl-card glass"><h2><span class="fl-tag" style="${bannerStyle(this.alliance)}">` +
      `${escapeForPage(this.alliance.tag)}</span></h2>` +
      `<ul class="fl-leads">${this.leads.map(lead => this.leadRow(lead)).join('')}</ul>${this.addRow()}</section>`;
  }
}

export function fortLeadsPage(options: FortLeadsOptions): string {
  const pictureById = new Map((options.players ?? []).map(player => [player.id, player.avatar]));
  const [, mains] = allianceGroups(inAllianceOrder(options.alliances.filter(one => !one.leftOn)), true);
  const shown = mains.filter(one => options.canEdit(one.id) || options.leads.some(lead => lead.allianceId === one.id));
  const cards = shown.map(alliance => new AllianceLeadsCard(alliance,
    options.leads.filter(lead => lead.allianceId === alliance.id).sort((one, other) => Number(other.tier === 'castle') - Number(one.tier === 'castle') || one.sortOrder - other.sortOrder),
    options.canEdit(alliance.id), id => pictureById.get(id) ?? null).markup());
  return `<div class="fl-page">${cards.join('')}</div>`;
}
