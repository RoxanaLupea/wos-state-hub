// SvS > Plan (Roxanne, 3 Dec; the accepted mockup: screenshots branch
// svs/2026-12-03-plan-page-pc-mockup-accepted.png, then her changes the same day). The plan on the
// left, the battle setups (Attack, Defence: ratio, leads' heroes, joiners) on the right; on the
// phone two tabs, "Plan" and "Ratio & joiners". A section per time block, its times on top; one
// row per rally wave in landing order (Main with the Sunfire logo, Counter 1..n with the attack
// icon, Handover), the leads as plain text, the first the wave's main lead in bold, colour only
// for the alliance (main purple, counter blue). After each lead: a paw when they pop pets ("1h"
// when one hour is left), and the attack or defence mark for the setup they start with. Swaps,
// a lead going to another alliance, on one line at the top of their section; notes under it;
// reserves at the bottom. Only the current section has a background and a line on the left, a
// red dot by its time; past sections dimmed. Everything is set by the planners, each time.
import './battle-plan.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { playerSearchField } from './player-search.ts';
import { GRIP_ICON } from './invite-row.ts';
import { pictureOf } from './player-profile.ts';
import { heroById, leadHeroes, type HeroTroop } from '../data/hero-list.ts';
import type { DraftContent, BattlePart } from '../data/battle-drafts.ts';
import {
  type PartView, type PickChoice, contentOf, openDraftOf, draftsBar, richText, clock, newId, iconButton, addButton, textField,
  textArea, timeBox, pickMenu, pageTabs, typedPick, sunfireLogo, PAW, ATTACK_ICON, ATTACK_PICTURE, DEFENCE_PICTURE, HANDOVER_DRAWN, REMOVE_ICON, UP_ICON, DOWN_ICON
} from './battle-common.ts';

// The part being drawn: SvS's plan, or the Tyrant's instructions, which reuse it as it is (her, 12 Dec: "like SvS").
let PART: BattlePart = 'plan';

export type RallyKind = 'main' | 'counter' | 'handover';
// pets: 0 none, 1 pets, 2 pets with one hour left.
// stance: the setup the lead starts with (her, 3 Dec: "if they are gonna start with attack and defence").
export type Stance = 'attack' | 'defence';
export interface Lead { name: string; id?: string; avatar?: string; pets?: number; stance?: Stance }
// A swap: a lead going to another alliance at the section's start (her, 3 Dec).
export interface Swap { name: string; id?: string; avatar?: string; to: string }
interface Rally { key: string; section: string; order: number; kind: RallyKind; leads: Lead[] }
interface Section { key: string; start: number; end: number; swaps: Swap[]; notes: string; rallies: Rally[] }
export interface Joiner { hero: string; alt: string }
// A formation: 3 lead heroes, a ratio and the joiners. A setup (Attack, Defence) holds one or more, "or" between
// them (her, 3 Dec: "the leads that will use these 3 heroes will have this ratio and will have these 4 joiners.
// Others will use these other 3 leads with this other formation and these other 4 joiners").
export interface Formation { ratio: (number | null)[]; leads: string[]; joiners: Joiner[] }
interface Setup { key: string; order: number; title: string; formations: Formation[]; note: string }

const object = (value: unknown) => (value && typeof value === 'object' ? value : {}) as Record<string, any>;

function formationOf(value: Record<string, any>): Formation {
  return {
    ratio: [0, 1, 2].map(index => Array.isArray(value.ratio) && value.ratio[index] !== null && value.ratio[index] !== '' &&
      value.ratio[index] !== undefined ? Number(value.ratio[index]) : null),
    leads: Array.isArray(value.leads) ? value.leads.map(String) : [],
    joiners: Array.isArray(value.joiners) ? value.joiners.map(object).map(one => ({ hero: String(one.hero ?? ''), alt: String(one.alt ?? '') })) : []
  };
}

// A setup's formations; one saved before formations is its first.
function formationsOf(value: Record<string, any>): Formation[] {
  if (Array.isArray(value.formations) && value.formations.length) return value.formations.map(object).map(formationOf);
  return [formationOf(value)];
}

export function newFormation(): Formation {
  return { ratio: [null, null, null], leads: ['', '', ''], joiners: Array.from({ length: 4 }, () => ({ hero: '', alt: '' })) };
}

// A setup saved before formations, moved into them before one is changed.
export function withFormations(setup: Record<string, any>): Record<string, any> {
  if (!Array.isArray(setup.formations) || !setup.formations.length) setup.formations = formationsOf(setup);
  delete setup.ratio; delete setup.leads; delete setup.joiners;
  return setup;
}

function planOf(content: DraftContent): { sections: Section[]; setups: Setup[]; reserves: string } {
  const sections: Section[] = [];
  const rallies: Rally[] = [];
  const setups: Setup[] = [];
  for (const [key, raw] of Object.entries(content)) {
    if (raw === null || raw === undefined) continue;
    const value = object(raw);
    if (key.startsWith('section:')) {
      sections.push({ key, start: Number(value.start) || 720, end: Number(value.end) || 840,
        swaps: Array.isArray(value.swaps) ? value.swaps.map(object).map(one => ({ ...one, name: String(one.name ?? ''), to: String(one.to ?? '') }) as Swap) : [],
        notes: String(value.notes ?? ''), rallies: [] });
    } else if (key.startsWith('rally:')) {
      const kind = (['main', 'counter', 'handover'].includes(value.kind) ? value.kind : 'counter') as RallyKind;
      rallies.push({ key, section: String(value.section ?? ''), order: Number(value.order) || 0, kind,
        leads: Array.isArray(value.leads) ? value.leads.map(object).map(one => ({ ...one, name: String(one.name ?? '') }) as Lead) : [] });
    } else if (key.startsWith('setup:')) {
      setups.push({ key, order: Number(value.order) || 0, title: String(value.title ?? ''), formations: formationsOf(value),
        note: String(value.note ?? '') });
    }
  }
  sections.sort((left, right) => left.start - right.start || left.end - right.end);
  for (const rally of rallies.sort((left, right) => left.order - right.order)) {
    sections.find(one => one.key === rally.section)?.rallies.push(rally);
  }
  setups.sort((left, right) => left.order - right.order);
  return { sections, setups, reserves: String(content.reserves ?? '') };
}

// A new plan with nothing published before it: the castle's 5 hours as 2h, 1h, 2h, a Main
// rally in each, and an Attack and a Defence setup with 4 joiners.
export function firstPlanEntries(): [string, unknown][] {
  const entries: [string, unknown][] = [];
  for (const [start, end] of [[720, 840], [840, 900], [900, 1020]]) {
    const section = 'section:' + newId();
    entries.push([section, { start, end, swaps: [], notes: '' }]);
    entries.push(['rally:' + newId(), { section, order: 0, kind: 'main', leads: [] }]);
  }
  ['Attack', 'Defence'].forEach((title, order) => entries.push(['setup:' + newId(),
    { order, title, formations: [newFormation()], note: '' }]));
  return entries;
}

// The Tyrant instructions' first draft (her Discord post "FDT Instructions", her decisions 12 Dec 13:30, point by point):
// the rules' items, each point one line; Attack and Defence with her ratios, leads and joiners.
export function firstTyrantPlanEntries(): [string, unknown][] {
  const formation = (ratio: number[], leads: string[], joiners: [string, string][]) => ({ ratio, leads,
    joiners: [...joiners, ...Array.from({ length: 4 - joiners.length }, () => ['', ''])].map(([hero, alt]) => ({ hero, alt })) });
  return [
    // Her points, each its own item with an icon, a title and its points (her, 12 Dec 13:30 and 14:42: "it has an icon,
    // it has a title, and it has points"), in her post's words with her changes; Rally leads and Joiners are the cards.
    ['section:' + newId(), { order: 0, icon: 'location', title: 'Target', text: 'Health Spire, South' }],
    ['section:' + newId(), { order: 1, icon: 'global', title: 'Allies', text: '1016 | 1008 | 954 | 967' }],
    ['section:' + newId(), { order: 2, icon: 'defence', title: 'Securing spots, 11:00 to 12:00 UTC', text: [
      'Enter the battlefield as soon as possible.',
      'Teleporting starts at 11:05: aim for the first 3 rows.',
      'If you didn\'t get a spot there in the first seconds, immediately try to secure any close spot.',
      'Reinforce people around you, let us know if you are being attacked.',
      'Please be online, available either in voice call or chat.',
      'We will shuffle spots a lot, so our leads are as close to the spire as possible, with room for as many people as possible.'].join('\n') }],
    ['section:' + newId(), { order: 3, icon: 'battle', title: 'Battle, 12:00 UTC', text: [
      'Send full T12 with the highest kills to the rally lead that has pets active.',
      'Pet schedule: Twisty › Richie › TIF.'].join('\n') }],
    ['section:' + newId(), { order: 4, icon: 'attack', title: 'Goal', text: 'Secure a Spire.' }],
    ['section:' + newId(), { order: 5, icon: 'dragonite', title: 'Gathering & hunting', text: [
      'Extremely important.',
      'Use a gathering speed buff.',
      'At least 2 marches gathering: send your best marches.',
      'Not close enough to the spire to join rallies: prioritise gathering & hunting.'].join('\n') }],
    ['section:' + newId(), { order: 6, icon: 'escort', title: 'Dragonite tiles & Escorts', text: [
      'Announced in the alliance chat.',
      'The search button (magnifying glass) shows when the next round is available.'].join('\n') }],
    ['setup:' + newId(), { order: 0, title: 'Attack', note: 'Join with Norah if you can, otherwise one of the others. More than 1 Norah is OK, so if you have her send her. ' +
      'Rally leads: Magnus/Gregory | Mia | Hendrick/Blanchette.',
      formations: [formation([50, 1, 49], ['magnus', 'mia', 'hendrik'], [['norah', ''], ['seo-yoon', ''], ['jessie', ''], ['gwen', 'hendrik']])] }],
    ['setup:' + newId(), { order: 1, title: 'Defence', note: 'When a Spire is held and defended.',
      formations: [formation([60, 40, 0], ['', '', ''], [['renee', ''], ['patrick', '']])] }]
  ];
}

export function rallyEntry(content: DraftContent, sectionKey: string): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('rally:') && object(value).section === sectionKey)
    .map(([, value]) => Number(object(value).order) || 0);
  return ['rally:' + newId(), { section: sectionKey, order: orders.length ? Math.max(...orders) + 1 : 0, kind: 'counter', leads: [] }];
}

export function sectionEntry(content: DraftContent): [string, unknown] {
  const ends = Object.entries(content).filter(([key, value]) => key.startsWith('section:') && value).map(([, value]) => Number(object(value).end) || 720);
  const start = Math.min(ends.length ? Math.max(...ends) : 720, 1005);
  return ['section:' + newId(), { start, end: Math.min(start + 60, 1020), swaps: [], notes: '' }];
}

export function setupEntry(content: DraftContent): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('setup:') && value).map(([, value]) => Number(object(value).order) || 0);
  return ['setup:' + newId(), { order: orders.length ? Math.max(...orders) + 1 : 0, title: 'Setup', formations: [newFormation()], note: '' }];
}

// The rallies of a section in landing order, by key: to move one up or down.
export function ralliesOfSection(content: DraftContent, sectionKey: string): string[] {
  return Object.entries(content).filter(([key, value]) => key.startsWith('rally:') && object(value).section === sectionKey)
    .sort(([, left], [, right]) => (Number(object(left).order) || 0) - (Number(object(right).order) || 0)).map(([key]) => key);
}

const KIND_ICONS: Record<RallyKind, () => string> = { main: sunfireLogo, counter: () => ATTACK_ICON, handover: () => HANDOVER_DRAWN };
const KIND_WORDS: Record<RallyKind, string> = { main: 'Main', counter: 'Counter', handover: 'Handover' };
// Dragged to rearrange waves and sections (her, 3 Dec), as the Invites rows are.
const GRIP = `<i class="bt-grip" data-bt-grip title="Drag to move">${GRIP_ICON}</i>`;
const STANCE_ICONS: Record<Stance, string> = { attack: ATTACK_PICTURE, defence: DEFENCE_PICTURE };
const CHEVRON = '<svg class="bt-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" ' +
  'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function kindLabels(rallies: Rally[]): string[] {
  let counters = 0;
  return rallies.map(rally => rally.kind === 'counter' ? 'Counter ' + (++counters) : KIND_WORDS[rally.kind]);
}

// A lead: picture and in-game name (as Invites), the first of a wave its main lead in bold. On the
// picture, the paw when they pop pets ("1h" when one hour is left) and attack or defence (her, 3 Dec).
// A wave's leads all stand on one line: on a phone each is a picture over its name.
function leadPicture(lead: Lead): string {
  const pets = lead.pets ? `<i class="bt-badge bt-pets">${PAW}${lead.pets === 2 ? '<em>1h</em>' : ''}</i>` : '';
  const stance = lead.stance && STANCE_ICONS[lead.stance]
    ? `<i class="bt-badge bt-stance" title="${lead.stance === 'attack' ? 'Attack' : 'Defence'}">${STANCE_ICONS[lead.stance]}</i>` : '';
  return `<span class="bt-pic">${pictureOf(lead.avatar ?? null, lead.name)}${pets}${stance}</span>`;
}

function leadsShown(rally: Rally): string {
  return `<span class="bt-leads" style="--n: ${Math.max(rally.leads.length, 1)}">` + rally.leads.map((lead, index) =>
    `<span class="bt-lead${index === 0 ? ' first' : ''}">${leadPicture(lead)}<span class="bt-name">${escapeForPage(lead.name)}</span></span>`).join('') +
    '</span>';
}

// Editing a wave's leads in place, the same line: a tap on a name makes it the main lead; under it the
// paw (none, pets, 1h), the mark (none, attack, defence) and take off. A lead is added on the line under.
function leadsEdited(rally: Rally, refused: string): string {
  const cells = rally.leads.map((lead, index) => {
    const where = `plan|${rally.key}|${index}`;
    return `<span class="bt-lead editing${index === 0 ? ' first' : ''}">${leadPicture(lead)}` +
      `<button type="button" class="bt-name" data-bt="firstlead|${where}" title="Make the main lead">${escapeForPage(lead.name)}</button>` +
      '<span class="bt-lead-acts">' +
      `<button type="button" class="bt-pet-pick p${lead.pets ?? 0}" data-bt="pets|${where}" title="Pets: none, pets, 1h left">${PAW}</button>` +
      `<button type="button" class="bt-stance-pick${lead.stance ? ' on' : ''}" data-bt="stance|${where}" title="Starts with: none, attack, defence">` +
      `${lead.stance ? STANCE_ICONS[lead.stance] : ATTACK_PICTURE}</button>` +
      iconButton('unlead|' + where, REMOVE_ICON, 'Take off') + '</span></span>';
  }).join('');
  return `<span class="bt-leads" style="--n: ${Math.max(rally.leads.length, 1)}">${cells}</span>` +
    '<span class="bt-add-lead">' + playerSearchField({ key: 'btlead|' + rally.key, shown: null, placeholder: 'Add a lead', label: 'Add a lead',
      className: 'bt-search', fieldClass: 'svs-field' }) +
    (refused ? `<span class="bt-refused">${escapeForPage(refused)}</span>` : '') + '</span>';
}

export interface AllianceLook { tag: string; colour: string | null }

function allianceTag(tag: string, alliances: AllianceLook[]): string {
  const colour = alliances.find(one => one.tag === tag)?.colour;
  return `<b class="bt-ally"${colour ? ` style="color: ${escapeForPage(colour)}"` : ''}>${escapeForPage(tag || '?')}</b>`;
}

function swapsMarkup(section: Section, editing: boolean, alliances: AllianceLook[], openPick: string | null): string {
  if (!editing) {
    if (!section.swaps.length) return '';
    return `<p class="bt-swap"><i>At ${clock(section.start)}</i> ` + section.swaps.map(swap =>
      `<span class="bt-swap-one">${escapeForPage(swap.name)} to ${allianceTag(swap.to, alliances)}</span>`).join(', ') + '</p>';
  }
  const swaps = section.swaps.map((swap, index) => {
    const pick = `swapto:${section.key}:${index}`;
    const menu = openPick === pick ? pickMenu(PART, pick, alliances.map(one => ({ value: one.tag, label: one.tag, on: one.tag === swap.to }))) : '';
    return `<span class="bt-swap-one">${escapeForPage(swap.name)} to <span class="bt-pick-at"><button type="button" class="bt-kind-btn"` +
      ` data-bt="pick|${PART}|${pick}">${allianceTag(swap.to, alliances)}${CHEVRON}</button>${menu}</span>` +
      iconButton(`unswap|${PART}|${section.key}|${index}`, REMOVE_ICON, 'Take off') + '</span>';
  }).join('');
  return `<p class="bt-swap"><i>At ${clock(section.start)}</i> ${swaps}` +
    playerSearchField({ key: 'btswap|' + section.key, shown: null, placeholder: 'Add a swap', label: 'Add a swap', className: 'bt-search',
      fieldClass: 'svs-field' }) + '</p>';
}

function sectionMarkup(section: Section, editing: boolean, timing: string, openPick: string | null, alliances: AllianceLook[],
  refused: { rally: string; words: string } | null): string {
  const labels = kindLabels(section.rallies);
  let counters = 0;
  const rows = section.rallies.map((rally, index) => {
    const tone = rally.kind === 'counter' ? 'counter' : 'main';
    // Only the wave's icon on the left (her, 3 Dec: "We're wasting space on the left"); a counter carries its number.
    const number = rally.kind === 'counter' ? `<em>${++counters}</em>` : '';
    const icon = `${KIND_ICONS[rally.kind]()}${number}`;
    if (!editing) {
      return `<div class="bt-rally ${tone}"><span class="bt-kind" title="${labels[index]}">${icon}</span>${leadsShown(rally)}</div>`;
    }
    const pick = 'kind:' + rally.key;
    const menu = openPick === pick ? pickMenu(PART, pick, [
      ...(['main', 'counter', 'handover'] as RallyKind[]).map(kind => ({ value: kind, label: KIND_WORDS[kind], icon: KIND_ICONS[kind](), on: kind === rally.kind })),
      { value: 'up', label: 'Earlier', icon: UP_ICON }, { value: 'down', label: 'Later', icon: DOWN_ICON },
      { value: 'delete', label: 'Delete wave', icon: REMOVE_ICON, remove: true }]) : '';
    return `<div class="bt-rally ${tone} editing" data-bt-drag="rally|${rally.key}"><span class="bt-kind bt-pick-at">${GRIP}` +
      `<button type="button" class="bt-kind-btn" data-bt="pick|${PART}|${pick}" title="${labels[index]}">${icon}${CHEVRON}</button>${menu}</span>` +
      `<span class="bt-wave">${leadsEdited(rally, refused?.rally === rally.key ? refused.words : '')}</span></div>`;
  }).join('');
  if (!editing) {
    return `<section class="bt-sec${timing ? ' ' + timing : ''}"><h3 class="bt-time"><b>${clock(section.start)}</b><span>– ${clock(section.end)}</span></h3>` +
      swapsMarkup(section, false, alliances, openPick) + rows +
      (section.notes ? `<p class="bt-note">${richText(section.notes).replace(/\n/g, '<br>')}</p>` : '') + '</section>';
  }
  return `<section class="bt-sec editing" data-bt-drag="section|${section.key}" data-bt-section="${section.key}"><h3 class="bt-time">${GRIP}<b>${timeBox(PART, section.key, 'start', section.start, 'Starts')}</b>` +
    `<span>– ${timeBox(PART, section.key, 'end', section.end, 'Ends')}</span>` +
    `<button type="button" class="quiet-word remove" data-bt="unsection|${PART}|${section.key}"><span class="words">Delete section</span></button></h3>` +
    swapsMarkup(section, true, alliances, openPick) + rows + addButton(`rally|${PART}|` + section.key, 'Wave') +
    `<div class="bt-note">${textArea(PART, section.key, 'notes', section.notes, 'Notes')}</div></section>`;
}

function heroPicture(id: string): string {
  const hero = heroById(id);
  if (!hero) return '<span class="bt-hero-pic empty">+</span>';
  return `<span class="bt-hero-pic">${hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span>${escapeForPage(hero.name[0])}</span>`}</span>`;
}

// A lead slot's heroes as a pop-up pick: that class only, the state's generations, newest first.
function leadHeroMenu(pick: string, generation: number, troop: HeroTroop, chosen: string): string {
  const choices: PickChoice[] = leadHeroes(generation).filter(hero => hero.troop === troop).map(hero => ({ value: hero.id, label: hero.name,
    group: 'Gen ' + hero.generation, on: hero.id === chosen,
    icon: hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span class="bt-letter">${escapeForPage(hero.name[0])}</span>` }));
  if (chosen) choices.unshift({ value: '', label: 'None', remove: true });
  return pickMenu(PART, pick, choices, 'bt-hero-menu');
}

const TROOPS: [string, string][] = [['infantry', 'Infantry'], ['lancer', 'Lancer'], ['marksmen', 'Marksmen']];

function ratioMarkup(setup: Setup, formation: Formation, at: number, editing: boolean): string {
  return '<span class="bt-ratio">' + TROOPS.map(([kind, word], index) => {
    const mark = `<i class="bt-troop ${kind}" style="--mask: url('${imageUrl('troops/' + kind + '-class')}')" title="${word}"></i>`;
    const value = editing
      ? `<input type="number" inputmode="numeric" min="0" max="100" class="svs-field bt-field bt-percent" data-bt-field="${PART}|${setup.key}|formations.${at}.ratio.${index}"` +
        ` value="${formation.ratio[index] ?? ''}" aria-label="${word} %">`
      : `${formation.ratio[index] ?? '–'}`;
    return `<span class="bt-ratio-one ${kind}">${mark}<b>${value}%</b></span>`;
  }).join('') + '</span>';
}

const LEAD_TROOPS: HeroTroop[] = ['infantry', 'lancer', 'marksmen'];

// The lead heroes, one per class in the order infantry, lancer, marksman (her, 3 Dec: "3 heroes for the lead, one
// per each type and then the joiners, that's 2 rows"). Leads saved before the slots are put in their class's slot.
export function leadSlots(leads: string[]): string[] {
  return LEAD_TROOPS.map((troop, index) => {
    const placed = heroById(leads[index] ?? '');
    if (placed?.troop === troop) return placed.id;
    return leads.find(id => heroById(id)?.troop === troop) ?? '';
  });
}

// The first formation's ratio sits in the card's title row (her, 4 Dec: "attack and defense can be on the same row as
// the ratios ... in all cards"); an "or" formation after it keeps its own above its leads.
function formationMarkup(setup: Setup, formation: Formation, at: number, editing: boolean, openPick: string | null, generation: number): string {
  const slots = leadSlots(formation.leads);
  const leads = slots.map((id, index) => {
    const hero = heroById(id);
    const name = `<span class="bt-hero-name">${escapeForPage(hero?.name ?? '')}</span>`;
    if (!editing) return `<span class="bt-hero">${hero ? heroPicture(id) : ''}${name}</span>`;
    const pick = `hero:${setup.key}:formations.${at}.leads.${index}`;
    return `<span class="bt-hero bt-pick-at"><button type="button" class="bt-hero-btn" data-bt="pick|${PART}|${pick}" title="${LEAD_TROOPS[index]}">` +
      `${heroPicture(id)}${name}</button>${openPick === pick ? leadHeroMenu(pick, generation, LEAD_TROOPS[index], id) : ''}</span>`;
  }).join('');
  const joiners = formation.joiners.map((joiner, index) => {
    if (!editing) {
      if (!joiner.hero) return '';
      const names = [joiner.hero, joiner.alt].filter(Boolean).map(id => escapeForPage(heroById(id)?.name ?? id)).join(' / ');
      return `<span class="bt-hero">${heroPicture(joiner.hero)}<span class="bt-hero-name">${names}</span></span>`;
    }
    // Typed, there are too many to pick by picture (her, 3 Dec); the second box is the hero that can stand in.
    const path = `formations.${at}.joiners.${index}`;
    return `<span class="bt-hero editing">${heroPicture(joiner.hero)}` +
      typedPick(`hero|${setup.key}|${path}.hero`, heroById(joiner.hero)?.name ?? '', 'Hero') +
      typedPick(`hero|${setup.key}|${path}.alt`, heroById(joiner.alt)?.name ?? '', 'or…', 'bt-alt') +
      iconButton(`unjoiner|${PART}|${setup.key}|${at}.${index}`, REMOVE_ICON, 'Take off') + '</span>';
  }).join('');
  const acts = editing ? `<div class="bt-card-acts">${addButton(`joiner|${PART}|${setup.key}|${at}`, 'Joiner')}` +
    (setup.formations.length > 1 ? `<button type="button" class="quiet-word remove" data-bt="unformation|${PART}|${setup.key}|${at}"><span class="words">Delete formation</span></button>` : '') +
    '</div>' : '';
  // A second set and on: its own head where the card's title is, "Alternative" with its ratio (Roxanne, 10 Dec: "put the
  // attack then alternative where the attack is written").
  const alternativeHead = at > 0 ? `<div class="bt-card-head bt-alternative"><h3>Alternative</h3>${ratioMarkup(setup, formation, at, editing)}</div>` : '';
  return `<div class="bt-formation">${alternativeHead}` +
    `<div class="bt-heroes"><span class="bt-label">Leads</span><div class="bt-hero-row" style="--n: 3">${leads}</div></div>` +
    `<div class="bt-heroes"><span class="bt-label">Joiners</span><div class="bt-hero-row" style="--n: ${Math.max(formation.joiners.length, 1)}">${joiners}</div></div>` +
    acts + '</div>';
}

// Her pictures for the setups (4 Dec: "use them for attack and defense, where we set the ratios"): the crossed swords
// for Attack, the sun shield for Defence, picked by the card's title; another title has none.
function setupPicture(title: string): string {
  const word = title.trim().toLowerCase();
  const picture = word.startsWith('attack') ? ATTACK_PICTURE : word.startsWith('defen') ? DEFENCE_PICTURE : '';
  return picture ? `<span class="bt-setup-pic">${picture}</span>` : '';
}

function setupCard(setup: Setup, editing: boolean, openPick: string | null, generation: number): string {
  const formations = setup.formations.map((formation, at) => formationMarkup(setup, formation, at, editing, openPick, generation)).join('');
  const picture = setupPicture(setup.title);
  const title = editing ? textField(PART, setup.key, 'title', setup.title, 'Title', 'bt-title-field') : escapeForPage(setup.title);
  const firstRatio = setup.formations[0] ? ratioMarkup(setup, setup.formations[0], 0, editing) : '';
  const head = `<div class="bt-card-head"><h3>${picture}${title}</h3>${firstRatio}</div>`;
  return `<div class="bt-card${editing ? ' editing' : ''}">${head}${formations}` +
    (editing ? `<div class="bt-card-acts">${addButton(`formation|${PART}|` + setup.key, 'Formation')}` +
      `<button type="button" class="quiet-word remove" data-bt="unsetup|${PART}|${setup.key}"><span class="words">Delete ${escapeForPage(setup.title || 'setup')}</span></button></div>` +
      `<div class="bt-card-note">${textArea(PART, setup.key, 'note', setup.note, 'Note')}</div>`
      : setup.note ? `<p class="bt-card-note">${richText(setup.note).replace(/\n/g, '<br>')}</p>` : '') + '</div>';
}

export interface PlanPageOptions {
  view: PartView;
  // The phone's tab: the plan or the setups.
  tab: 'plan' | 'setup';
  // The battle day's 00:00 UTC and now, both in minutes: the current section lights up.
  dayStart: number;
  now: number;
  // The pop-up pick open, if any.
  openPick: string | null;
  // The state's hero generation: the heroes it has.
  generation: number;
  alliances: AllianceLook[];
  // A lead not added: already in a wave at that time (her, 3 Dec: "be in only one wave at one time").
  refused: { rally: string; words: string } | null;
  // The part drawn: SvS's plan unless told (the Tyrant's instructions).
  part?: BattlePart;
}

// The plan's pieces: its drafts bar, its sections (with their add button and the reserves) and its setups; the SvS page
// lays them out as plan and setups, the Tyrant Schedule puts the sections in the middle and the setups on the right.
export function planPieces(options: PlanPageOptions): { bar: string; left: string; right: string; editing: boolean; content: DraftContent | null } {
  PART = options.part ?? 'plan';
  const { view } = options;
  const bar = draftsBar(view, PART === 'plan' ? 'No plan yet.' : '');
  const content = contentOf(view);
  const editing = view.editing && Boolean(openDraftOf(view));
  if (!content) return { bar, left: '', right: '', editing, content };
  const plan = planOf(content);
  // Only on the battle day do the sections light up (Roxanne, 10 Dec: "all of the plan's cards in svs will be normal if
  // the thing is not even on the same day, after that we start with the first and change it as we go"): before the
  // first starts the first is lit, then the one being played, those played dimmed.
  const isBattleDay = options.now >= options.dayStart && options.now < options.dayStart + 1440;
  const firstStart = Math.min(...plan.sections.map(section => section.start));
  const sections = plan.sections.map(section => {
    const start = options.dayStart + section.start;
    const end = options.dayStart + section.end;
    const timing = !isBattleDay ? '' : options.now >= end ? 'past' : options.now >= start ? 'now'
      : options.now < options.dayStart + firstStart && section.start === firstStart ? 'now' : '';
    return sectionMarkup(section, editing, timing, options.openPick, options.alliances, options.refused);
  }).join('');
  const reserves = editing
    ? `<p class="bt-reserves">${textField(PART, 'reserves', '', plan.reserves, 'Reserves, e.g. Reserves, pets saved for a gap: **Boom**', 'bt-grow')}</p>`
    : plan.reserves ? `<p class="bt-reserves">${richText(plan.reserves)}</p>` : '';
  const left = `<div class="bt-plan-left">${sections}${editing ? addButton(`section|${PART}|`, 'Section') : ''}${reserves}</div>`;
  const right = `<div class="bt-plan-right">${plan.setups.map(setup => setupCard(setup, editing, options.openPick, options.generation)).join('')}` +
    `${editing ? addButton(`setup|${PART}|`, 'Setup') : ''}</div>`;
  return { bar, left, right, editing, content };
}

export function battlePlanPage(options: PlanPageOptions): string {
  const { bar, left, right, editing, content } = planPieces(options);
  if (!content) return `<div class="work-page bt-page bt-plan">${bar}</div>`;
  return `<div class="work-page bt-page bt-plan tab-${options.tab}${editing ? ' editing' : ''}">${bar}` +
    `<div class="bt-tabs">${pageTabs('bt-plan-tab', [['plan', 'Plan'], ['setup', 'Ratio & joiners']], options.tab)}</div>` +
    `<div class="bt-plan-grid">${left}${right}</div></div>`;
}
