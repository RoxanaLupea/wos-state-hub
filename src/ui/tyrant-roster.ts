// Frostdragon Tyrant > Roster (Roxanne, 10 Dec): who answers, and who plays for which alliance. "we have to select 60
// people who will play, we also have room for 40 fillers ... they might be better on the same page"; "we also have to
// select 1 or 2 or more alliances that play ... when we select people to play we select them for 1 alliance, we also
// need a total power for those alliances shown because we qualify based on power and we need to remember what the
// power was for the last alliance that qualified in the last event". On a computer Attendance on 9 columns and a card per
// playing alliance on 3.5 (its Combatants, 60, over its Fillers, 40): centred with one alliance, all 16 columns with two.
import './tyrant-roster.css';
import { escapeForPage } from './escape.ts';
import { shortNumber } from './invite-row.ts';
import { pictureOf, profileOpener } from './player-profile.ts';

export const COMBATANT_PLACES = 60;
export const FILLER_PLACES = 40;

export interface RosterPerson {
  memberId: string;
  playerId: string;
  name: string;
  avatar: string | null;
  power: number | null;
}

export interface AllianceRoster {
  rosterId: string;
  allianceId: string;
  tag: string;
  combatants: RosterPerson[];
  fillers: RosterPerson[];
  // The alliance's power on the game's Alliance Battle Roster once sign-up closes (her, 16 Dec); shown in place of the
  // sum of its picked players' power.
  gamePower: number | null;
}

export interface TyrantRosterOptions {
  // The Attendance card's list, already drawn (attendance-page.ts).
  attendanceHtml: string;
  // The alliances that play, each with its list; Attendance takes the columns they leave.
  alliances: AllianceRoster[];
  mayEdit: boolean;
  // The alliances that can play (id, tag), for changing an alliance's tag; and the alliance whose list of tags is open.
  allianceChoices: [string, string][];
  openTagRosterId: string;
  // On the phone, the small tab open under Line-up: 'attendance' or 'lineup'.
  phoneTab?: string;
}

// One line per player, so as much of the list as can be is seen at once (Roxanne, 10 Dec: "the rows shouldn't be too
// tall"): a small picture, the name (the ID when hovered), the power.
function personRow(person: RosterPerson): string {
  const player = { playerId: person.playerId, name: person.name, avatar: person.avatar, power: person.power, state: null, troops: {} };
  return '<div class="tr-row">' +
    profileOpener(player, pictureOf(person.avatar, person.name || person.playerId), 'tr-pic') +
    profileOpener(player, `<b>${escapeForPage(person.name || person.playerId)}</b>`, 'tr-who') +
    `<span class="tr-power">${person.power !== null ? escapeForPage(shortNumber(person.power)) : '–'}</span>` +
    '</div>';
}

// One part of an alliance's list: Combatants on top, Fillers under them, each with its count of places.
function part(title: string, people: RosterPerson[], places: number): string {
  const rows = people.length ? people.map(person => personRow(person)).join('') : '<p class="tr-empty">No one yet.</p>';
  return `<h4 class="tr-part">${escapeForPage(title)}<span>${people.length}/${places}</span></h4><div class="tr-list">${rows}</div>`;
}

// An alliance's list (Roxanne, 11 Dec): its tag and its power (the sum of its picked players' power) in the event's
// colour, Combatants on top, Fillers under, each strongest first. Those who pick change the tag from the title, as a
// label only ("putting a name on it is just like a label ... Only the tag changes"), or remove the alliance there.
function allianceCard(alliance: AllianceRoster, options: TyrantRosterOptions): string {
  const strongestFirst = (people: RosterPerson[]) => people.slice().sort((left, right) => (right.power ?? 0) - (left.power ?? 0));
  const total = alliance.gamePower ?? alliance.combatants.concat(alliance.fillers).reduce((sum, one) => sum + (one.power ?? 0), 0);
  const isOpen = options.openTagRosterId === alliance.rosterId;
  const taken = new Set(options.alliances.filter(one => one.rosterId !== alliance.rosterId).map(one => one.allianceId));
  const list = isOpen ? '<div class="bt-pick" role="menu">' + options.allianceChoices.filter(([id]) => !taken.has(id)).map(([id, tag]) =>
      `<button type="button" class="bt-opt${id === alliance.allianceId ? ' on' : ''}" role="menuitemradio" aria-checked="${id === alliance.allianceId}"` +
      ` data-tyrant="${escapeForPage('retag|' + alliance.rosterId + '|' + id)}">${escapeForPage(tag)}</button>`).join('') +
      `<button type="button" class="bt-opt remove" role="menuitem" data-tyrant="${escapeForPage('unroster|' + alliance.rosterId)}">Remove alliance</button></div>` : '';
  const tag = options.mayEdit
    ? `<span class="bt-pick-at tr-tag-at"><button type="button" class="tr-tag" aria-haspopup="menu" aria-expanded="${isOpen}"` +
      ` data-tyrant="${escapeForPage('tagopen|' + alliance.rosterId)}">${escapeForPage(alliance.tag)}</button>${list}</span>`
    : `<span class="tr-tag-name">${escapeForPage(alliance.tag)}</span>`;
  return `<section class="tr-card tr-alliance glass${isOpen ? ' tr-open' : ''}"><h3 class="tr-title">${tag}<b>${escapeForPage(shortNumber(total))}</b></h3>` +
    '<div class="tr-scroll">' + part('Combatants', strongestFirst(alliance.combatants), COMBATANT_PLACES) +
    part('Fillers', strongestFirst(alliance.fillers), FILLER_PLACES) + '</div></section>';
}

// The run's qualifying power, in the row under the top bar: the last alliance that qualified the time before, and
// this time once it is known (typed by those who pick).
// The power to qualify, one number beside Add, never on the cards (her, 11 Dec 19:49-19:55): last time's until sign-up
// ends, then this time's, set by the battle managers. No "Last qualified" or "This time" words.
// The power to qualify, beside Add and lined up with the first alliance's card, never on the cards (her, 11 Dec 19:49-19:55;
// 12 Dec 18:36: no box, words before it): last time's until sign-up ends, then this time's, set by the battle managers,
// typed in place.
export function qualifyingFacts(lastQualified: number | null, thisQualified: number | null, mayEdit: boolean, signUpOver: boolean): string {
  // A threshold not known is not shown (her, 13 Dec 04:05: "I do not want that line").
  if (!signUpOver) {
    return lastQualified !== null ? `<span class="tr-fact">Last threshold<b>${escapeForPage(shortNumber(lastQualified))}</b></span>` : '';
  }
  if (mayEdit) {
    return `<label class="tr-fact">Threshold<input type="text" inputmode="numeric" class="tr-qualified" data-tyrant-qualified` +
      ` value="${thisQualified !== null ? escapeForPage(shortNumber(thisQualified)) : ''}"` +
      ` placeholder="${lastQualified !== null ? escapeForPage(shortNumber(lastQualified)) : '–'}"></label>`;
  }
  return thisQualified !== null ? `<span class="tr-fact">Threshold<b>${escapeForPage(shortNumber(thisQualified))}</b></span>` : '';
}

export function tyrantRosterPage(options: TyrantRosterOptions): string {
  const attendance = `<section class="tr-card tr-attendance glass">${options.attendanceHtml}</section>`;
  const lists = options.alliances.length ? options.alliances.map(one => allianceCard(one, options)).join('')
    : `<section class="tr-card glass"><p class="tr-empty">${options.mayEdit ? 'Add the alliances that play.' : 'No alliance is picked yet.'}</p></section>`;
  // One alliance takes the room of two, its lists on two halves (Roxanne, 11 Dec).
  const single = options.alliances.length === 1 ? ' tr-single' : options.alliances.length === 3 ? ' tr-three' : options.alliances.length === 4 ? ' tr-four' : '';
  // On the phone, Attendance and the line-up are small tabs under the page's tabs (her, 12 Dec 18:17).
  const phoneTab = options.phoneTab === 'lineup' ? 'lineup' : 'attendance';
  const tab = (id: string, words: string) => `<button type="button" class="info-tab" role="tab" aria-selected="${id === phoneTab}"` +
    ` data-work-choice="ts-phone-lineup|${id}">${words}</button>`;
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs" role="tablist">${tab('attendance', 'Attendance')}${tab('lineup', 'Line-up')}</div>`;
  return tabs + `<div class="tyrant-roster${single}" data-phone-tab="${phoneTab}" style="--alliances: ${Math.max(1, options.alliances.length)}">${attendance}${lists}</div>`;
}

// A row of Attendance for those who pick (Roxanne, 10 Dec): an Alliance column and a Role column. "we have an alliance
// and then only one combatant and filler row, and we select both of them". The alliance lit is the one the player is
// in, else the one chosen on this row, else ICE ("By default it's ice all the time ... but it can be changed"). Tapping
// another alliance moves someone already picked there; the role picks them for the lit alliance, the lit role takes
// them off. A full list's role can't be tapped.
export const PICK_HEADS = '<span class="tr-head">Alliance</span><span class="tr-head">Role</span>';

export function pickButtons(playerId: string, alliances: { rosterId: string; tag: string; full: { joiner: boolean; filler: boolean } }[],
  held: { rosterId: string; role: string; memberId: string } | null, chosenRosterId: string, chosenRole = ''): string {
  const litId = held?.rosterId ?? (alliances.some(one => one.rosterId === chosenRosterId) ? chosenRosterId : alliances[0]?.rosterId);
  const lit = alliances.find(one => one.rosterId === litId) ?? alliances[0];
  const allianceButtons = alliances.map(alliance => {
    // Lit only once the player is sent there; before that, the alliance a role would send them to is only outlined
    // (Roxanne, 10 Dec: "we have to know where we're sending them").
    const isOn = held?.rosterId === alliance.rosterId;
    const isChosen = !held && alliance.rosterId === lit?.rosterId;
    return `<button type="button" class="tr-pick${isOn ? ' on' : isChosen ? ' chosen' : ''}" aria-pressed="${isOn}"` +
      ` data-tyrant="${escapeForPage('ally|' + playerId + '|' + alliance.rosterId)}">${escapeForPage(alliance.tag)}</button>`;
  }).join('');
  const roleButton = (role: 'joiner' | 'filler', word: string) => {
    if (!lit) return '';
    const isOn = held?.rosterId === lit.rosterId && held.role === role;
    const action = isOn && held ? 'remove|' + held.memberId : 'pick|' + role + '|' + playerId + '|' + lit.rosterId;
    const isFull = !isOn && lit.full[role];
    // The role a tap would most likely use is outlined, as the alliance is: the one picked last, the same as Add player's
    // (her, 16 Dec 13:44: "the alliance and role has to be synced").
    const isChosen = !held && role === chosenRole;
    return `<button type="button" class="tr-pick${isOn ? ' on' : isChosen ? ' chosen' : ''}" aria-pressed="${isOn}"${isFull ? ' disabled' : ''}` +
      ` data-tyrant="${escapeForPage(action)}">${word}</button>`;
  };
  return `<span class="tr-group">${allianceButtons}</span><span class="tr-group">${roleButton('joiner', 'Combatant')}${roleButton('filler', 'Filler')}</span>`;
}
