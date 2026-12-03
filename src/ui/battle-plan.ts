// SvS > Plan (Roxanne, 3 Dec; the accepted mockup: screenshots branch
// svs/2026-12-03-plan-page-pc-mockup-accepted.png). The plan on the left, the battle setups
// (Attack, Defence: ratio, leads' heroes, joiners) on the right; on the phone two tabs, "Plan"
// and "Ratio & joiners". A section per time block, its start big and its end under it; one row
// per rally in landing order (Main, Counter 1..n, Handover), the leads as plain text, the first
// the rally's main lead in bold, colour only for the alliance (main purple, counter blue); a paw
// after each lead popping pets, "1h" when one hour is left. The swap on one line at the top of
// its section, notes under it, reserves on one line at the bottom. Only the current section has
// a background and a line on the left with a red dot by its time; past sections dimmed.
// Everything is set by the planners, each time; nothing is fixed.
import './battle-plan.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { choiceRow } from './data-table.ts';
import { playerSearchField } from './player-search.ts';
import { HEROES, heroById } from '../data/hero-list.ts';
import type { DraftContent } from '../data/battle-drafts.ts';
import {
  type PartView, type PickChoice, contentOf, openDraftOf, draftsBar, richText, clock, newId, iconButton, addButton, textField,
  textArea, timeBox, pickMenu, PAW, MAIN_ICON, COUNTER_ICON, HANDOVER_ICON, REMOVE_ICON, UP_ICON, DOWN_ICON
} from './battle-common.ts';

export type RallyKind = 'main' | 'counter' | 'handover';
// pets: 0 none, 1 pets, 2 pets with one hour left.
export interface Lead { name: string; id?: string; avatar?: string; pets?: number }
interface Rally { key: string; section: string; order: number; kind: RallyKind; leads: Lead[] }
interface Section { key: string; start: number; end: number; swap: string; notes: string; rallies: Rally[] }
export interface Joiner { hero: string; alt: string }
interface Setup { key: string; order: number; title: string; ratio: (number | null)[]; leads: string[]; joiners: Joiner[]; note: string }

const object = (value: unknown) => (value && typeof value === 'object' ? value : {}) as Record<string, any>;

function planOf(content: DraftContent): { sections: Section[]; setups: Setup[]; reserves: string } {
  const sections: Section[] = [];
  const rallies: Rally[] = [];
  const setups: Setup[] = [];
  for (const [key, raw] of Object.entries(content)) {
    if (raw === null || raw === undefined) continue;
    const value = object(raw);
    if (key.startsWith('section:')) {
      sections.push({ key, start: Number(value.start) || 720, end: Number(value.end) || 840, swap: String(value.swap ?? ''),
        notes: String(value.notes ?? ''), rallies: [] });
    } else if (key.startsWith('rally:')) {
      const kind = (['main', 'counter', 'handover'].includes(value.kind) ? value.kind : 'counter') as RallyKind;
      rallies.push({ key, section: String(value.section ?? ''), order: Number(value.order) || 0, kind,
        leads: Array.isArray(value.leads) ? value.leads.map(object).map(one => ({ ...one, name: String(one.name ?? '') }) as Lead) : [] });
    } else if (key.startsWith('setup:')) {
      setups.push({ key, order: Number(value.order) || 0, title: String(value.title ?? ''),
        ratio: [0, 1, 2].map(index => Array.isArray(value.ratio) && value.ratio[index] !== null && value.ratio[index] !== '' &&
          value.ratio[index] !== undefined ? Number(value.ratio[index]) : null),
        leads: Array.isArray(value.leads) ? value.leads.map(String) : [],
        joiners: Array.isArray(value.joiners) ? value.joiners.map(object).map(one => ({ hero: String(one.hero ?? ''), alt: String(one.alt ?? '') })) : [],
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
    entries.push([section, { start, end, swap: '', notes: '' }]);
    entries.push(['rally:' + newId(), { section, order: 0, kind: 'main', leads: [] }]);
  }
  ['Attack', 'Defence'].forEach((title, order) => entries.push(['setup:' + newId(),
    { order, title, ratio: [null, null, null], leads: [], joiners: Array.from({ length: 4 }, () => ({ hero: '', alt: '' })), note: '' }]));
  return entries;
}

export function rallyEntry(content: DraftContent, sectionKey: string): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('rally:') && object(value).section === sectionKey)
    .map(([, value]) => Number(object(value).order) || 0);
  return ['rally:' + newId(), { section: sectionKey, order: orders.length ? Math.max(...orders) + 1 : 0, kind: 'counter', leads: [] }];
}

export function sectionEntry(content: DraftContent): [string, unknown] {
  const ends = Object.entries(content).filter(([key, value]) => key.startsWith('section:') && value).map(([, value]) => Number(object(value).end) || 720);
  const start = Math.min(ends.length ? Math.max(...ends) : 720, 1005);
  return ['section:' + newId(), { start, end: Math.min(start + 60, 1020), swap: '', notes: '' }];
}

export function setupEntry(content: DraftContent): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('setup:') && value).map(([, value]) => Number(object(value).order) || 0);
  return ['setup:' + newId(), { order: orders.length ? Math.max(...orders) + 1 : 0, title: 'Setup', ratio: [null, null, null], leads: [],
    joiners: Array.from({ length: 4 }, () => ({ hero: '', alt: '' })), note: '' }];
}

// The rallies of a section in landing order, by key: to move one up or down.
export function ralliesOfSection(content: DraftContent, sectionKey: string): string[] {
  return Object.entries(content).filter(([key, value]) => key.startsWith('rally:') && object(value).section === sectionKey)
    .sort(([, left], [, right]) => (Number(object(left).order) || 0) - (Number(object(right).order) || 0)).map(([key]) => key);
}

const KIND_ICONS: Record<RallyKind, string> = { main: MAIN_ICON, counter: COUNTER_ICON, handover: HANDOVER_ICON };
const KIND_WORDS: Record<RallyKind, string> = { main: 'Main', counter: 'Counter', handover: 'Handover' };
const CHEVRON = '<svg class="bt-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" ' +
  'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function kindLabels(rallies: Rally[]): string[] {
  let counters = 0;
  return rallies.map(rally => rally.kind === 'counter' ? 'Counter ' + (++counters) : KIND_WORDS[rally.kind]);
}

function petsMark(pets: number | undefined): string {
  if (!pets) return '';
  return `<i class="bt-pets">${PAW}${pets === 2 ? '<em>1h</em>' : ''}</i>`;
}

function leadsShown(rally: Rally): string {
  return rally.leads.map((lead, index) =>
    `<span class="bt-lead${index === 0 ? ' first' : ''}">${escapeForPage(lead.name)}${petsMark(lead.pets)}</span>`).join('');
}

// Editing a wave's leads in place: a tap on a name makes it the main lead, the paw goes none, pets, 1h.
function leadsEdited(rally: Rally): string {
  const chips = rally.leads.map((lead, index) => {
    const where = `plan|${rally.key}|${index}`;
    return '<span class="bt-lead-edit">' +
      `<button type="button" class="bt-lead${index === 0 ? ' first' : ''}" data-bt="firstlead|${where}" title="Make the main lead">${escapeForPage(lead.name)}</button>` +
      `<button type="button" class="bt-pet-pick p${lead.pets ?? 0}" data-bt="pets|${where}" title="Pets: none, pets, 1h left">${PAW}<em>1h</em></button>` +
      iconButton('unlead|' + where, REMOVE_ICON, 'Take off') + '</span>';
  }).join('');
  return chips + playerSearchField({ key: 'btlead|' + rally.key, shown: null, placeholder: 'Add a lead', label: 'Add a lead',
    className: 'bt-search', fieldClass: 'svs-field' });
}

function sectionMarkup(section: Section, editing: boolean, timing: string, openPick: string | null): string {
  const labels = kindLabels(section.rallies);
  const rows = section.rallies.map((rally, index) => {
    const tone = rally.kind === 'counter' ? 'counter' : 'main';
    if (!editing) {
      return `<div class="bt-rally ${tone}"><span class="bt-kind">${KIND_ICONS[rally.kind]}<span>${labels[index]}</span></span>` +
        `<span class="bt-leads">${leadsShown(rally)}</span></div>`;
    }
    const pick = 'kind:' + rally.key;
    const menu = openPick === pick ? pickMenu('plan', pick, [
      ...(['main', 'counter', 'handover'] as RallyKind[]).map(kind => ({ value: kind, label: KIND_WORDS[kind], icon: KIND_ICONS[kind], on: kind === rally.kind })),
      { value: 'up', label: 'Earlier', icon: UP_ICON }, { value: 'down', label: 'Later', icon: DOWN_ICON },
      { value: 'delete', label: 'Delete wave', icon: REMOVE_ICON, remove: true }]) : '';
    return `<div class="bt-rally ${tone} editing"><span class="bt-kind bt-pick-at">` +
      `<button type="button" class="bt-kind-btn" data-bt="pick|plan|${pick}">${KIND_ICONS[rally.kind]}<span>${labels[index]}</span>${CHEVRON}</button>${menu}</span>` +
      `<span class="bt-leads">${leadsEdited(rally)}</span></div>`;
  }).join('');
  if (!editing) {
    return `<section class="bt-sec${timing ? ' ' + timing : ''}"><div class="bt-time"><b>${clock(section.start)}</b><span>${clock(section.end)}</span></div>` +
      '<div class="bt-body">' +
      (section.swap ? `<p class="bt-swap"><i>At ${clock(section.start)}</i> ${richText(section.swap)}</p>` : '') + rows +
      (section.notes ? `<p class="bt-note">${richText(section.notes).replace(/\n/g, '<br>')}</p>` : '') + '</div></section>';
  }
  return `<section class="bt-sec editing"><div class="bt-time"><b>${timeBox('plan', section.key, 'start', section.start, 'Starts')}</b>` +
    `<span>${timeBox('plan', section.key, 'end', section.end, 'Ends')}</span></div><div class="bt-body">` +
    `<p class="bt-swap"><i>At ${clock(section.start)}</i> ${textField('plan', section.key, 'swap', section.swap, 'Swaps', 'bt-grow')}</p>` +
    rows + `<div class="bt-sec-acts">${addButton('rally|plan|' + section.key, 'Wave')}` +
    `<button type="button" class="quiet-word remove" data-bt="unsection|plan|${section.key}"><span class="words">Delete section</span></button></div>` +
    `<div class="bt-note">${textArea('plan', section.key, 'notes', section.notes, 'Notes')}</div></div></section>`;
}

function heroPicture(id: string): string {
  const hero = heroById(id);
  if (!hero) return '<span class="bt-hero-pic empty">+</span>';
  return `<span class="bt-hero-pic">${hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span>${escapeForPage(hero.name[0])}</span>`}</span>`;
}

// The heroes as a pop-up pick, each with its picture.
function heroMenu(pick: string, chosen: string, withNone: string): string {
  const choices: PickChoice[] = HEROES.map(hero => ({ value: hero.id, label: hero.name, on: hero.id === chosen,
    icon: hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span class="bt-letter">${escapeForPage(hero.name[0])}</span>` }));
  if (withNone) choices.unshift({ value: '', label: withNone, remove: true });
  return pickMenu('plan', pick, choices, 'bt-hero-menu');
}

const TROOPS: [string, string][] = [['infantry', 'Infantry'], ['lancer', 'Lancer'], ['marksmen', 'Marksmen']];

function ratioMarkup(setup: Setup, editing: boolean): string {
  return '<span class="bt-ratio">' + TROOPS.map(([kind, word], index) => {
    const mark = `<i class="bt-troop ${kind}" style="--mask: url('${imageUrl('troops/' + kind + '-class')}')" title="${word}"></i>`;
    const value = editing
      ? `<input type="number" inputmode="numeric" min="0" max="100" class="svs-field bt-field bt-percent" data-bt-field="plan|${setup.key}|ratio.${index}"` +
        ` value="${setup.ratio[index] ?? ''}" aria-label="${word} %">`
      : `${setup.ratio[index] ?? '–'}`;
    return `<span class="bt-ratio-one ${kind}">${mark}<b>${value}%</b></span>`;
  }).join('') + '</span>';
}

function setupCard(setup: Setup, editing: boolean, openPick: string | null): string {
  const leads = setup.leads.map((id, index) => `<span class="bt-hero">${heroPicture(id)}<span class="bt-hero-name">` +
    `${escapeForPage(heroById(id)?.name ?? id)}</span>${editing ? iconButton(`unhero|plan|${setup.key}|${index}`, REMOVE_ICON, 'Take off') : ''}</span>`).join('');
  const addPick = `hero:${setup.key}:leads+`;
  const addLead = editing
    ? `<span class="bt-hero bt-pick-at"><button type="button" class="bt-hero-btn" data-bt="pick|plan|${addPick}">${heroPicture('')}` +
      `<span class="bt-hero-name">Hero</span></button>${openPick === addPick ? heroMenu(addPick, '', '') : ''}</span>` : '';
  const joiners = setup.joiners.map((joiner, index) => {
    if (!editing) {
      if (!joiner.hero) return '';
      const names = [joiner.hero, joiner.alt].filter(Boolean).map(id => escapeForPage(heroById(id)?.name ?? id)).join(' / ');
      return `<span class="bt-hero">${heroPicture(joiner.hero)}<span class="bt-hero-name">${names}</span></span>`;
    }
    const heroPick = `hero:${setup.key}:joiners.${index}.hero`;
    const altPick = `hero:${setup.key}:joiners.${index}.alt`;
    return `<span class="bt-hero bt-pick-at"><button type="button" class="bt-hero-btn" data-bt="pick|plan|${heroPick}">${heroPicture(joiner.hero)}</button>` +
      '<span class="bt-hero-name">' +
      `<button type="button" class="bt-name-btn" data-bt="pick|plan|${heroPick}">${escapeForPage(heroById(joiner.hero)?.name ?? 'Hero')}</button> / ` +
      `<button type="button" class="bt-name-btn alt" data-bt="pick|plan|${altPick}">${escapeForPage(heroById(joiner.alt)?.name ?? 'or…')}</button></span>` +
      iconButton(`unjoiner|plan|${setup.key}|${index}`, REMOVE_ICON, 'Take off') +
      (openPick === heroPick ? heroMenu(heroPick, joiner.hero, '') : openPick === altPick ? heroMenu(altPick, joiner.alt, joiner.alt ? 'No alternative' : '') : '') +
      '</span>';
  }).join('');
  const head = editing
    ? `<div class="bt-card-head"><h3>${textField('plan', setup.key, 'title', setup.title, 'Title', 'bt-title-field')}</h3>${ratioMarkup(setup, true)}</div>`
    : `<div class="bt-card-head"><h3>${escapeForPage(setup.title)}</h3>${ratioMarkup(setup, false)}</div>`;
  return `<div class="bt-card${editing ? ' editing' : ''}">${head}` +
    `<div class="bt-heroes"><span class="bt-label">Leads</span><div class="bt-hero-row">${leads}${addLead}</div></div>` +
    `<div class="bt-heroes"><span class="bt-label">Joiners</span><div class="bt-hero-row">${joiners}` +
    (editing ? addButton('joiner|plan|' + setup.key, 'Joiner') : '') + '</div></div>' +
    (editing ? `<div class="bt-card-note">${textArea('plan', setup.key, 'note', setup.note, 'Note')}</div>` +
      `<button type="button" class="quiet-word remove" data-bt="unsetup|plan|${setup.key}"><span class="words">Delete ${escapeForPage(setup.title || 'setup')}</span></button>`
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
}

export function battlePlanPage(options: PlanPageOptions): string {
  const { view } = options;
  const bar = draftsBar(view, 'No plan yet.');
  const content = contentOf(view);
  const editing = view.editing && Boolean(openDraftOf(view));
  if (!content) return `<div class="work-page bt-page bt-plan">${bar}</div>`;
  const plan = planOf(content);
  const sections = plan.sections.map(section => {
    const start = options.dayStart + section.start;
    const end = options.dayStart + section.end;
    const timing = options.now >= end ? 'past' : options.now >= start ? 'now' : '';
    return sectionMarkup(section, editing, timing, options.openPick);
  }).join('');
  const reserves = editing
    ? `<p class="bt-reserves">${textField('plan', 'reserves', '', plan.reserves, 'Reserves, e.g. Reserves, pets saved for a gap: **Boom**', 'bt-grow')}</p>`
    : plan.reserves ? `<p class="bt-reserves">${richText(plan.reserves)}</p>` : '';
  const left = `<div class="bt-plan-left">${sections}${editing ? addButton('section|plan|', 'Section') : ''}${reserves}</div>`;
  const right = `<div class="bt-plan-right">${plan.setups.map(setup => setupCard(setup, editing, options.openPick)).join('')}` +
    `${editing ? addButton('setup|plan|', 'Setup') : ''}</div>`;
  return `<div class="work-page bt-page bt-plan tab-${options.tab}${editing ? ' editing' : ''}">${bar}` +
    `<div class="bt-tabs">${choiceRow('bt-plan-tab', [['plan', 'Plan'], ['setup', 'Ratio & joiners']], options.tab)}</div>` +
    `<div class="bt-plan-grid">${left}${right}</div></div>`;
}
