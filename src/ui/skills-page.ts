// Admin › Skills (Roxanne, 18 Dec 21:34 and 22:37): each category, what is confirmed, the confirmed heroes with
// their skill, then those suspected to be in it from their skill's description. A plain page for admins, built
// from the shared working-page parts; the tables are in supabase/hero-skills.sql.
import './skills-page.css';
import { workSection } from './data-table.ts';
import { escapeForPage } from './escape.ts';
import type { Row } from '../data/records.ts';

const SKILL_TABLES = ['heroes', 'hero_skills', 'skill_groups', 'skill_effects'];

// Heroes whose 2nd and 3rd skills count: the rally leads, generations 11 and 12 (her, 19 Dec 02:24). Their 2nd and 3rd
// skills sit apart from the categories, which hold first skills only.
function isRallyLead(hero: Row): boolean {
  const generation = Number(hero.generation);
  return generation === 11 || generation === 12;
}

// The level-5 value of each level series in a skill's text ('5%/10%/15%/20%/25%' gives '25%'), in the order they appear.
function levelFiveValues(wording: string): string[] {
  const series = /\d+(?:\.\d+)?\s*%?(?:\s*\/\s*\d+(?:\.\d+)?\s*%?){4}/g;
  return Array.from(wording.match(series) ?? []).map(found => found.split('/').pop()!.replace(/\s/g, '').replace(/%?$/, '%'));
}

// One label of one skill, with the hero and skill it belongs to.
class SkillEffect {
  constructor(readonly effect: Row, readonly skill: Row, readonly hero: Row) {}

  get isFirstSkill(): boolean { return this.skillNumber === 1; }
  get isLeadSkill(): boolean { return !this.isFirstSkill && isRallyLead(this.hero); }
  // What the skill does: its level-5 value and what the wording says it does.
  get whatItDoes(): string {
    const value = levelFiveValues(this.wording)[Number(this.effect.position) - 1];
    return (value ? value + ' · ' : '') + String(this.effect.wording_kind) + this.whenItWorks;
  }
  // When it works, where the text says: a chance, or every so many turns or attacks.
  get whenItWorks(): string {
    const chance = this.wording.match(/(\d+)%\s*chance/i);
    const every = this.wording.match(/every\s+(\d+|two|other)\s*(\w+)?\s*(turns?|attacks?|strikes?|rounds?)/i);
    return (chance ? ` · ${chance[1]}% chance` : '') + (every ? ` · ${every[0].toLowerCase()}` : '');
  }

  get isTested(): boolean { return this.effect.in_group === 'confirmed'; }
  // Set by its category: tested, or says exactly what a tested skill says.
  isConfirmed = false;
  get hasCondition(): boolean { return this.whenItWorks !== ''; }
  get skillNumber(): number { return Number(this.skill.slot); }
  // The skill's own text: the game's where it was read and differs, else the wiki's.
  get wording(): string { return String(this.skill.game_text ?? this.skill.wiki_text); }
}

// A group: the skills whose bonuses add up with each other, confirmed ones first.
class SkillGroup {
  readonly effects: SkillEffect[] = [];
  constructor(readonly group: Row) {}

  get name(): string { return String(this.group.name); }
  get note(): string | null { return this.group.note ? String(this.group.note) : null; }
  get isConfirmed(): boolean { return this.effects.some(effect => effect.isTested); }

  // Every skill that says the same thing as a tested one is confirmed too; the rest stay suspected.
  settle(): void {
    const testedWordings = new Set(this.effects.filter(one => one.isTested).map(one => String(one.effect.wording_kind)));
    for (const one of this.effects) {
      one.isConfirmed = one.isTested || (testedWordings.has(String(one.effect.wording_kind)) && !one.hasCondition);
    }
  }
  // A category with no joiner skill and no leader's skill in it has nothing to show.
  get hasSkills(): boolean { return this.effects.some(effect => effect.isFirstSkill); }

  // Each skill once, by hero then skill number.
  private listOf(isConfirmed: boolean): SkillEffect[] {
    const seen = new Set<string>();
    return this.effects
      .filter(one => one.isConfirmed === isConfirmed && one.isFirstSkill)
      .sort((left, right) => String(left.hero.name).localeCompare(String(right.hero.name)) || left.skillNumber - right.skillNumber)
      .filter(one => !seen.has(String(one.skill.id)) && Boolean(seen.add(String(one.skill.id))));
  }

  // The category: its name, what is confirmed, the confirmed heroes, then the suspected ones (her, 18 Dec 22:37).
  markup(): string {
    const entry = (one: SkillEffect) =>
      `<li><span class="skill-hero">${escapeForPage(String(one.hero.name))}</span> ${escapeForPage(one.whatItDoes)}</li>`;
    const list = (title: string, effects: SkillEffect[]) => effects.length
      ? `<div class="skill-list"><h3>${title}</h3><ul>${effects.map(entry).join('')}</ul></div>` : '';
    // An untested category shows only its suspected skills: no Confirmed list, no explanation.
    const explanation = this.note ? `<p class="work-line">${escapeForPage(this.note)}</p>` : '';
    return workSection(this.name, explanation + list('Confirmed', this.listOf(true)) + list('Suspected', this.listOf(false)));
  }
}

// The whole page, built once the tables are read.
export class SkillsPage {
  private readonly groups: SkillGroup[];

  constructor(rows: Record<string, Row[]>) {
    const heroesById = new Map(rows.heroes.map(hero => [String(hero.id), hero]));
    const skillsById = new Map(rows.hero_skills.map(skill => [String(skill.id), skill]));
    const groupsById = new Map(rows.skill_groups
      .slice().sort((left, right) => Number(left.sort_order) - Number(right.sort_order))
      .map(group => [String(group.id), new SkillGroup(group)]));
    for (const effect of rows.skill_effects) {
      const skill = skillsById.get(String(effect.skill_id));
      const hero = skill ? heroesById.get(String(skill.hero_id)) : undefined;
      const group = groupsById.get(String(effect.group_id));
      if (skill && hero && group) group.effects.push(new SkillEffect(effect, skill, hero));
    }
    this.groups = Array.from(groupsById.values());
    for (const group of this.groups) group.settle();
  }

  markup(): string {
    const confirmed = this.groups.filter(group => group.isConfirmed);
    const untested = this.groups.filter(group => !group.isConfirmed && group.hasSkills);
    return '<div class="work-page skills-page"><div class="skill-groups">' +
      confirmed.concat(untested).map(group => group.markup()).join('') + '</div>' + this.leadSkillsMarkup() + '</div>';
  }

  // The rally leads' 2nd and 3rd skills, apart from the categories: each hero, then each skill once, with every
  // category its labels fall into.
  private leadSkillsMarkup(): string {
    const skills = new Map<string, { hero: Row; number: number; parts: string[] }>();
    const entries = this.groups.flatMap(group => group.effects.filter(one => one.isLeadSkill).map(one => ({ group, one })))
      .sort((left, right) => Number(left.one.effect.position) - Number(right.one.effect.position));
    for (const { group, one } of entries) {
      const skill = skills.get(String(one.skill.id)) ?? { hero: one.hero, number: one.skillNumber, parts: [] };
      skill.parts.push(`<span class="skill-hero">${escapeForPage(group.name)}</span> ${escapeForPage(one.whatItDoes)}`);
      skills.set(String(one.skill.id), skill);
    }
    const byHero = new Map<string, { hero: Row; lines: string[] }>();
    const ordered = Array.from(skills.values()).sort((left, right) =>
      Number(right.hero.generation) - Number(left.hero.generation) ||
      String(left.hero.name).localeCompare(String(right.hero.name)) || left.number - right.number);
    for (const skill of ordered) {
      const hero = byHero.get(String(skill.hero.id)) ?? { hero: skill.hero, lines: [] };
      hero.lines.push(`<li>Skill ${skill.number} · ${skill.parts.join(' + ')}</li>`);
      byHero.set(String(skill.hero.id), hero);
    }
    const heroes = Array.from(byHero.values()).map(({ hero, lines }) =>
      `<div class="skill-list"><h3>${escapeForPage(String(hero.name))} · generation ${escapeForPage(String(hero.generation))}</h3>` +
      `<ul>${lines.join('')}</ul></div>`).join('');
    return `<div class="skill-leads">${workSection('Rally lead skills', `<div class="skill-lead-heroes">${heroes}</div>`)}</div>`;
  }
}

// The page from the table reader the working pages use; "Loading…" until every table has arrived.
export function skillsPage(rowsOf: (table: string) => Row[] | null): string {
  const rows: Record<string, Row[]> = {};
  for (const table of SKILL_TABLES) {
    const read = rowsOf(table);
    if (!read) return '<div class="work-page">' + workSection('Skills', '<p class="work-empty">Loading…</p>') + '</div>';
    rows[table] = read;
  }
  return new SkillsPage(rows).markup();
}
