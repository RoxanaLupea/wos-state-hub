// Admin › Skills (Roxanne, 18 Dec 21:34): every expedition skill sorted into the groups its game label puts it in,
// what is confirmed by a test and what only by its label, and the tests themselves. A plain page for admins, built
// from the shared working-page parts; the tables are in supabase/hero-skills.sql.
import { dataTable, text, workSection, type Column } from './data-table.ts';
import { escapeForPage } from './escape.ts';
import type { Row } from '../data/records.ts';

const SKILL_TABLES = ['heroes', 'hero_skills', 'skill_groups', 'skill_effects', 'skill_tests', 'skill_test_skills'];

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

  sorted(): SkillEffect[] {
    return this.effects.slice().sort((left, right) =>
      Number(right.isConfirmed) - Number(left.isConfirmed) ||
      String(left.hero.name).localeCompare(String(right.hero.name)) || left.skillNumber - right.skillNumber);
  }

  markup(): string {
    const columns: Column<SkillEffect>[] = [
      { label: 'Hero', cell: one => text(one.hero.name) },
      { label: 'Skill', cell: one => `${one.skillNumber}. ${text(one.skill.name)}` +
        (one.skillNumber === 1 ? ' · joiner skill' : '') + `<small>${text(one.wording)}</small>`, isLong: true },
      { label: 'Label', cell: one => (one.isConfirmed ? 'Confirmed' : 'By label') +
        `<small>${text(one.effect.label)}, ${one.effect.label_from === 'game' ? 'read in the game' : 'from the wording'}</small>`, isLong: true }
    ];
    const note = this.note ? `<p class="work-line">${escapeForPage(this.note)}</p>`
      : '<p class="work-line">Not tested yet: the skills are here by their label only.</p>';
    return workSection(this.name, note + dataTable(columns, this.sorted(), 'No skill has this label.'));
  }
}

// The whole page, built once the tables are read.
export class SkillsPage {
  private readonly groups: SkillGroup[];
  private readonly tests: Row[];
  // Each test's skills, as 'Hero 1'.
  private readonly skillsByTest = new Map<string, string[]>();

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
    this.tests = rows.skill_tests.slice().sort((left, right) => Number(left.id) - Number(right.id));
    for (const link of rows.skill_test_skills) {
      const skill = skillsById.get(String(link.skill_id));
      const hero = skill ? heroesById.get(String(skill.hero_id)) : undefined;
      if (!skill || !hero) continue;
      const names = this.skillsByTest.get(String(link.test_id)) ?? [];
      names.push(`${hero.name} ${skill.slot}`);
      this.skillsByTest.set(String(link.test_id), names);
    }
  }

  markup(): string {
    const confirmed = this.groups.filter(group => group.isConfirmed);
    const untested = this.groups.filter(group => !group.isConfirmed);
    const testColumns: Column[] = [
      { label: 'Test', cell: test => text(test.title) + `<small>${text(test.source)}</small>` },
      { label: 'Numbers', cell: test => text(test.numbers) +
        `<small>${text((this.skillsByTest.get(String(test.id)) ?? []).join(', '))}. ${text(test.setup)}</small>`, isLong: true },
      { label: 'Conclusion', cell: test => text(test.conclusion), isLong: true }
    ];
    return '<div class="work-page">' + confirmed.concat(untested).map(group => group.markup()).join('') +
      workSection('Tests', dataTable(testColumns, this.tests, 'No test is stored.')) + '</div>';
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
