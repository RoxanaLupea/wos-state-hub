// Admin › Skills (Roxanne, 18 Dec 21:34 and 22:37): each category, what is confirmed, the confirmed heroes with
// their skill, then those suspected to be in it from their skill's description. A plain page for admins, built
// from the shared working-page parts; the tables are in supabase/hero-skills.sql.
import './skills-page.css';
import { workSection } from './data-table.ts';
import { escapeForPage } from './escape.ts';
import type { Row } from '../data/records.ts';

const SKILL_TABLES = ['heroes', 'hero_skills', 'skill_groups', 'skill_effects'];

// One label of one skill, with the hero and skill it belongs to.
class SkillEffect {
  constructor(readonly effect: Row, readonly skill: Row, readonly hero: Row) {}

  get isConfirmed(): boolean { return this.effect.in_group === 'confirmed'; }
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
  get isConfirmed(): boolean { return this.effects.some(effect => effect.isConfirmed); }

  // Each skill once, by hero then skill number.
  private listOf(isConfirmed: boolean): SkillEffect[] {
    const seen = new Set<string>();
    return this.effects
      .filter(one => one.isConfirmed === isConfirmed)
      .sort((left, right) => String(left.hero.name).localeCompare(String(right.hero.name)) || left.skillNumber - right.skillNumber)
      .filter(one => !seen.has(String(one.skill.id)) && Boolean(seen.add(String(one.skill.id))));
  }

  // The category: its name, what is confirmed, the confirmed heroes, then the suspected ones (her, 18 Dec 22:37).
  markup(): string {
    const entry = (one: SkillEffect) =>
      `<li><span class="skill-hero">${escapeForPage(String(one.hero.name))}</span> ${one.skillNumber}. ${escapeForPage(String(one.skill.name))}</li>`;
    const list = (title: string, effects: SkillEffect[], emptyText: string) =>
      `<div class="skill-list"><h3>${title}</h3>` +
      (effects.length ? `<ul>${effects.map(entry).join('')}</ul>` : `<p class="work-line">${emptyText}</p>`) + '</div>';
    const explanation = this.note ?? 'No test yet: the skills below are suspected to stack together from their description.';
    return workSection(this.name, `<p class="work-line">${escapeForPage(explanation)}</p>` +
      list('Confirmed', this.listOf(true), 'None yet.') + list('Suspected', this.listOf(false), 'None.'));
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
  }

  markup(): string {
    const confirmed = this.groups.filter(group => group.isConfirmed);
    const untested = this.groups.filter(group => !group.isConfirmed);
    return '<div class="work-page skills-page"><div class="skill-groups">' +
      confirmed.concat(untested).map(group => group.markup()).join('') + '</div></div>';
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
