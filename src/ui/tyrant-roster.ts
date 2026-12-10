// Frostdragon Tyrant > Roster (Roxanne, 10 Dec): who answers, and who plays for which alliance. "we have to select 60
// people who will play, we also have room for 40 fillers ... they might be better on the same page"; "we also have to
// select 1 or 2 or more alliances that play ... when we select people to play we select them for 1 alliance, we also
// need a total power for those alliances shown because we qualify based on power and we need to remember what the
// power was for the last alliance that qualified in the last event". On a computer three cards side by side like SvS's
// Battle (5 | 6 | 5): Attendance, the alliance's Combatants (60), its Fillers (40). The alliance shown is picked in the
// row under the top bar.
import './tyrant-roster.css';
import { escapeForPage } from './escape.ts';
import { shortNumber } from './invite-row.ts';
import { pictureOf } from './player-profile.ts';

export const COMBATANT_PLACES = 60;
export const FILLER_PLACES = 40;

export interface RosterPerson {
  memberId: string;
  playerId: string;
  name: string;
  avatar: string | null;
  power: number | null;
}

export interface TyrantRosterOptions {
  // The Attendance card's list, already drawn (attendance-page.ts).
  attendanceHtml: string;
  // The alliance shown; null while no alliance is picked for this run.
  allianceTag: string | null;
  combatants: RosterPerson[];
  fillers: RosterPerson[];
  // The power of the last alliance that qualified in the run before, and in this one once it is known.
  lastQualified: number | null;
  thisQualified: number | null;
  mayEdit: boolean;
}

function personRow(person: RosterPerson, mayEdit: boolean): string {
  return '<div class="tr-row">' +
    `<span class="tr-pic">${pictureOf(person.avatar, person.name || person.playerId)}</span>` +
    `<span class="tr-who"><b>${escapeForPage(person.name || person.playerId)}</b><i>${escapeForPage(person.playerId)}</i></span>` +
    `<span class="tr-power">${person.power !== null ? escapeForPage(shortNumber(person.power)) : '–'}</span>` +
    (mayEdit ? `<button type="button" class="tr-remove" data-tyrant="remove|${escapeForPage(person.memberId)}" aria-label="Take off the roster">×</button>` : '') +
    '</div>';
}

function listCard(title: string, people: RosterPerson[], places: number, mayEdit: boolean, head: string): string {
  const rows = people.length ? people.map(person => personRow(person, mayEdit)).join('')
    : `<p class="tr-empty">${mayEdit ? 'Pick them from Attendance.' : 'No one yet.'}</p>`;
  return `<section class="tr-card glass"><h3 class="tr-title">${escapeForPage(title)}<span>${people.length}/${places}</span></h3>${head}` +
    `<div class="tr-list">${rows}</div></section>`;
}

export function tyrantRosterPage(options: TyrantRosterOptions): string {
  const attendance = `<section class="tr-card tr-attendance glass">${options.attendanceHtml}</section>`;
  if (!options.allianceTag) {
    return `<div class="tyrant-roster">${attendance}<section class="tr-card tr-wide glass"><p class="tr-empty">` +
      `${options.mayEdit ? 'Add the alliances that play with + Alliance.' : 'No alliance is picked yet.'}</p></section></div>`;
  }
  const everyone = options.combatants.concat(options.fillers);
  const total = everyone.reduce((sum, one) => sum + (one.power ?? 0), 0);
  const qualifiedField = options.mayEdit
    ? `<label class="tr-fact">This time<input type="text" inputmode="numeric" class="svs-field tr-qualified" data-tyrant-qualified` +
      ` value="${options.thisQualified ?? ''}" placeholder="Last to qualify"></label>`
    : options.thisQualified !== null ? `<span class="tr-fact">This time<b>${escapeForPage(shortNumber(options.thisQualified))}</b></span>` : '';
  const facts = '<div class="tr-facts">' +
    `<span class="tr-fact">${escapeForPage(options.allianceTag)} power<b>${escapeForPage(shortNumber(total))}</b></span>` +
    `<span class="tr-fact">Last qualified<b>${options.lastQualified !== null ? escapeForPage(shortNumber(options.lastQualified)) : '–'}</b></span>` +
    qualifiedField + '</div>';
  return '<div class="tyrant-roster">' + attendance +
    listCard('Combatants', options.combatants, COMBATANT_PLACES, options.mayEdit, facts) +
    listCard('Fillers', options.fillers, FILLER_PLACES, options.mayEdit, '') + '</div>';
}

// A row of Attendance for those who pick: Combatant and Filler for the alliance shown, the one held lit; someone held
// by another alliance shows its tag instead (one alliance each).
export function pickButtons(playerId: string, held: { role: string; allianceTag: string; here: boolean; memberId: string } | null): string {
  if (held && !held.here) return `<span class="tr-held">${escapeForPage(held.allianceTag)}</span>`;
  const button = (role: 'joiner' | 'filler', word: string) => {
    const isOn = held?.role === role;
    return `<button type="button" class="tr-pick${isOn ? ' on' : ''}" aria-pressed="${isOn}" data-tyrant="${escapeForPage(isOn && held ? 'remove|' + held.memberId : 'pick|' + role + '|' + playerId)}"` +
      ` title="${word}">${word[0]}</button>`;
  };
  return `<span class="tr-picks">${button('joiner', 'Combatant')}${button('filler', 'Filler')}</span>`;
}
