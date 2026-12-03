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
  type PartView, contentOf, openDraftOf, draftsBar, richText, clock, timeOptions, newId, iconButton, addButton, textField,
  textArea, PAW, MAIN_ICON, COUNTER_ICON, HANDOVER_ICON, REMOVE_ICON, UP_ICON, DOWN_ICON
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

function kindLabels(rallies: Rally[]): string[] {
  let counters = 0;
  return rallies.map(rally => rally.kind === 'main' ? 'Main' : rally.kind === 'handover' ? 'Handover' : 'Counter ' + (++counters));
}

function petsMark(pets: number | undefined): string {
  if (!pets) return '';
  return `<i class="bt-pets">${PAW}${pets === 2 ? '<em>1h</em>' : ''}</i>`;
}

function leadsShown(rally: Rally): string {
  return rally.leads.map((lead, index) =>
    `<span class="bt-lead${index === 0 ? ' first' : ''}">${escapeForPage(lead.name)}${petsMark(lead.pets)}</span>`).join('');
}

function leadsEdited(rally: Rally): string {
  const chips = rally.leads.map((lead, index) => {
    const where = `plan|${rally.key}|${index}`;
    return `<span class="bt-lead-edit">` +
      `<button type="button" class="bt-lead${index === 0 ? ' first' : ''}" data-bt="firstlead|${where}" title="Make the main lead">${escapeForPage(lead.name)}</button>` +
      `<button type="button" class="bt-pet-pick p${lead.pets ?? 0}" data-bt="pets|${where}" title="Pets: none, pets, 1h left">${PAW}<em>1h</em></button>` +
      iconButton('unlead|' + where, REMOVE_ICON, 'Take off') + '</span>';
  }).join('');
  return chips + playerSearchField({ key: 'btlead|' + rally.key, shown: null, placeholder: 'Add a lead', label: 'Add a lead',
    className: 'bt-search' });
}

function sectionMarkup(section: Section, editing: boolean, timing: string): string {
  const labels = kindLabels(section.rallies);
  const rows = section.rallies.map((rally, index) => {
    const tone = rally.kind === 'counter' ? 'counter' : 'main';
    const label = `<span class="bt-kind">${KIND_ICONS[rally.kind]}<span>${labels[index]}</span></span>`;
    if (!editing) return `<div class="bt-rally ${tone}">${label}<span class="bt-leads">${leadsShown(rally)}</span></div>`;
    const kind = `<select class="info-field bt-field bt-kind-pick" data-bt-field="plan|${rally.key}|kind" aria-label="Rally">` +
      (['main', 'counter', 'handover'] as RallyKind[]).map(one =>
        `<option value="${one}"${one === rally.kind ? ' selected' : ''}>${one === 'main' ? 'Main' : one === 'counter' ? 'Counter' : 'Handover'}</option>`).join('') + '</select>';
    return `<div class="bt-rally ${tone} editing"><span class="bt-kind">${KIND_ICONS[rally.kind]}${kind}</span>` +
      `<span class="bt-leads">${leadsEdited(rally)}</span><span class="bt-row-acts">` +
      iconButton('rallyup|plan|' + rally.key, UP_ICON, 'Earlier') + iconButton('rallydown|plan|' + rally.key, DOWN_ICON, 'Later') +
      iconButton('unrally|plan|' + rally.key, REMOVE_ICON, 'Delete the rally') + '</span></div>';
  }).join('');
  if (!editing) {
    return `<section class="bt-sec${timing ? ' ' + timing : ''}"><div class="bt-time"><b>${clock(section.start)}</b><span>${clock(section.end)}</span></div>` +
      '<div class="bt-body">' +
      (section.swap ? `<p class="bt-swap"><i>At ${clock(section.start)}</i> ${richText(section.swap)}</p>` : '') + rows +
      (section.notes ? `<p class="bt-note">${richText(section.notes).replace(/\n/g, '<br>')}</p>` : '') + '</div></section>';
  }
  return `<section class="bt-sec editing"><div class="bt-time">` +
    `<select class="info-field bt-field" data-bt-field="plan|${section.key}|start" aria-label="Starts">${timeOptions(section.start, 720, 1005)}</select>` +
    `<select class="info-field bt-field" data-bt-field="plan|${section.key}|end" aria-label="Ends">${timeOptions(section.end, 735, 1020)}</select>` +
    iconButton('unsection|plan|' + section.key, REMOVE_ICON, 'Delete the section') + '</div>' +
    '<div class="bt-body">' +
    `<p class="bt-swap"><i>At ${clock(section.start)}</i> ${textField('plan', section.key, 'swap', section.swap, 'Swaps, e.g. Woody to counter, Lordy to main', 'bt-wide')}</p>` +
    rows + addButton('rally|plan|' + section.key, 'Rally') +
    textArea('plan', section.key, 'notes', section.notes, 'Notes for this section') + '</div></section>';
}

function heroPicture(id: string): string {
  const hero = heroById(id);
  if (!hero) return '<span class="bt-hero-pic"></span>';
  return `<span class="bt-hero-pic">${hero.hasPicture ? `<img src="${imageUrl('heroes/' + hero.id)}" alt="">` : `<span>${escapeForPage(hero.name[0])}</span>`}</span>`;
}

function heroOptions(chosen: string, empty: string): string {
  return `<option value="">${escapeForPage(empty)}</option>` +
    HEROES.map(hero => `<option value="${hero.id}"${hero.id === chosen ? ' selected' : ''}>${escapeForPage(hero.name)}</option>`).join('');
}

const TROOPS: [string, string][] = [['infantry', 'Infantry'], ['lancer', 'Lancer'], ['marksmen', 'Marksmen']];

function ratioMarkup(setup: Setup, editing: boolean): string {
  return '<span class="bt-ratio">' + TROOPS.map(([kind, word], index) => {
    const mark = `<i class="bt-troop ${kind}" style="--mask: url('${imageUrl('troops/' + kind + '-class')}')" title="${word}"></i>`;
    if (editing) {
      return `<span class="bt-ratio-one ${kind}">${mark}<input type="number" min="0" max="100" class="info-field bt-field bt-percent"` +
        ` data-bt-field="plan|${setup.key}|ratio.${index}" value="${setup.ratio[index] ?? ''}" aria-label="${word} %">%</span>`;
    }
    return `<span class="bt-ratio-one ${kind}">${mark}<b>${setup.ratio[index] ?? '–'}%</b></span>`;
  }).join('') + '</span>';
}

function setupCard(setup: Setup, editing: boolean): string {
  const leads = setup.leads.map((id, index) => `<span class="bt-hero">${heroPicture(id)}<span class="bt-hero-name">` +
    `${escapeForPage(heroById(id)?.name ?? id)}</span>${editing ? iconButton(`unhero|plan|${setup.key}|${index}`, REMOVE_ICON, 'Take off') : ''}</span>`).join('');
  const joiners = setup.joiners.map((joiner, index) => {
    if (editing) {
      return `<span class="bt-hero editing">${heroPicture(joiner.hero)}` +
        `<select class="info-field bt-field" data-bt-field="plan|${setup.key}|joiners.${index}.hero" aria-label="Joiner">${heroOptions(joiner.hero, 'Hero')}</select>` +
        `<select class="info-field bt-field" data-bt-field="plan|${setup.key}|joiners.${index}.alt" aria-label="Or">${heroOptions(joiner.alt, 'Or…')}</select>` +
        iconButton(`unjoiner|plan|${setup.key}|${index}`, REMOVE_ICON, 'Take off') + '</span>';
    }
    if (!joiner.hero) return '';
    const names = [joiner.hero, joiner.alt].filter(Boolean).map(id => escapeForPage(heroById(id)?.name ?? id)).join(' / ');
    return `<span class="bt-hero">${heroPicture(joiner.hero)}<span class="bt-hero-name">${names}</span></span>`;
  }).join('');
  const head = editing
    ? `<div class="bt-card-head">${textField('plan', setup.key, 'title', setup.title, 'Attack, Defence…', 'bt-title-field')}` +
      iconButton('unsetup|plan|' + setup.key, REMOVE_ICON, 'Delete the setup') + `</div>${ratioMarkup(setup, true)}`
    : `<div class="bt-card-head"><h3>${escapeForPage(setup.title)}</h3>${ratioMarkup(setup, false)}</div>`;
  const addLead = editing
    ? `<select class="info-field bt-field bt-hero-add" data-bt-add="plan|${setup.key}|leads" aria-label="Add a lead hero">${heroOptions('', '+ Hero')}</select>` : '';
  return `<div class="bt-card${editing ? ' editing' : ''}">${head}` +
    `<div class="bt-heroes"><span class="bt-label">Leads</span><div class="bt-hero-row">${leads}${addLead}</div></div>` +
    `<div class="bt-heroes"><span class="bt-label">Joiners</span><div class="bt-hero-row">${joiners}` +
    (editing ? addButton('joiner|plan|' + setup.key, 'Joiner') : '') + '</div></div>' +
    (editing ? textArea('plan', setup.key, 'note', setup.note, 'Note, e.g. weaker leads can use Mia instead of Karol')
      : setup.note ? `<p class="bt-card-note">${richText(setup.note).replace(/\n/g, '<br>')}</p>` : '') + '</div>';
}

export interface PlanPageOptions {
  view: PartView;
  // The phone's tab: the plan or the setups.
  tab: 'plan' | 'setup';
  // The battle day's 00:00 UTC and now, both in minutes: the current section lights up.
  dayStart: number;
  now: number;
}

export function battlePlanPage(options: PlanPageOptions): string {
  const { view } = options;
  const bar = draftsBar(view, 'No plan yet.');
  const content = contentOf(view);
  const editing = Boolean(openDraftOf(view));
  if (!content) return `<div class="work-page bt-page bt-plan">${bar}</div>`;
  const plan = planOf(content);
  const sections = plan.sections.map(section => {
    const start = options.dayStart + section.start;
    const end = options.dayStart + section.end;
    const timing = options.now >= end ? 'past' : options.now >= start ? 'now' : '';
    return sectionMarkup(section, editing, timing);
  }).join('');
  const reserves = editing
    ? `<p class="bt-reserves">${textField('plan', 'reserves', '', plan.reserves, 'Reserves, e.g. Reserves, pets saved for a gap: **Boom**', 'bt-wide')}</p>`
    : plan.reserves ? `<p class="bt-reserves">${richText(plan.reserves)}</p>` : '';
  const left = `<div class="bt-plan-left">${sections}${editing ? addButton('section|plan|', 'Section') : ''}${reserves}</div>`;
  const right = `<div class="bt-plan-right">${plan.setups.map(setup => setupCard(setup, editing)).join('')}` +
    `${editing ? addButton('setup|plan|', 'Setup') : ''}</div>`;
  return `<div class="work-page bt-page bt-plan tab-${options.tab}${editing ? ' editing' : ''}">${bar}` +
    `<div class="bt-tabs">${choiceRow('bt-plan-tab', [['plan', 'Plan'], ['setup', 'Ratio & joiners']], options.tab)}</div>` +
    `<div class="bt-plan-grid">${left}${right}</div></div>`;
}
