// What SvS > Preparation keeps: the R4s' settings, each account's application (what it has, its plans, the times it
// applied for) and who holds each time. It lives in the page for now, with made-up players (her, 24 Dec 05:26: no database
// yet); a saved book takes its place later without the page changing.
import { dayOutcome, type Amounts, type BuffId, type Day, type PlannedUpgrade } from './svs-prep-plan.ts';

export type Title = 'vp' | 'moe';
export interface Person { id: string; name: string; tag: string; avatar: string | null }
export interface Character extends Person { kindWord: string; topTier: number }
export interface Application { amounts: Amounts; plans: PlannedUpgrade[]; spots: Record<string, number[]>; comment: string }
export const blankApplication = (): Application => ({ amounts: {}, plans: [], spots: {}, comment: '' });

// One buff day: its buffs and its titles. Construction and Research may share a day; then they are one section.
export class Section {
  constructor(readonly day: Day, readonly buffs: BuffId[], readonly titles: Title[]) {}
  has(buff: BuffId): boolean { return this.buffs.includes(buff); }
  listKey(title: Title): string { return this.day + '|' + title; }
  outcome(application: Application) { return dayOutcome(this.day, this.buffs, application.amounts, application.plans); }
}

export class PrepBook {
  days: Record<BuffId, Day> = { construction: 'mon', research: 'tue', training: 'thu' };
  vpTraining = false;
  private readonly people = new Map<string, Person>();
  private applications = new Map<string, Application>();
  private confirmed: Record<string, string> = {};   // "<day>|<title>|<spot>": the account's id

  sections(): Section[] {
    return (['mon', 'tue', 'thu'] as Day[]).map(day => {
      const buffs = (['construction', 'research', 'training'] as BuffId[]).filter(buff => this.days[buff] === day);
      return new Section(day, buffs, buffs.includes('training') ? (this.vpTraining ? ['moe', 'vp'] : ['moe']) : ['vp']);
    }).filter(section => section.buffs.length);
  }
  meet(person: Person): void { this.people.set(person.id, person); }
  person(id: string): Person | null { return this.people.get(id) ?? null; }
  applicationOf(id: string): Application {
    const known = this.applications.get(id);
    if (known) return known;
    const fresh = blankApplication();
    this.applications.set(id, fresh);
    return fresh;
  }
  hasAmounts(id: string): boolean {
    const application = this.applicationOf(id);
    return application.plans.length > 0 || Object.entries(application.amounts).some(([key, value]) => key !== 'tier' && !!value);
  }
  holder(list: string, spot: number): Person | null { return this.person(this.confirmed[`${list}|${spot}`] ?? ''); }
  // The times an account holds on a list.
  held(id: string, list: string): number[] {
    return Object.entries(this.confirmed).filter(([key, holder]) => holder === id && key.startsWith(list + '|')).map(([key]) => Number(key.split('|')[2])).sort((x, y) => x - y);
  }
  // Everyone who applied for a time.
  applicants(list: string, spot: number): string[] {
    return Array.from(this.applications.entries()).filter(([, one]) => one.spots[list]?.includes(spot)).map(([id]) => id);
  }
  counts(list: string): { confirmed: number; people: number } {
    const holders = Object.entries(this.confirmed).filter(([key]) => key.startsWith(list + '|')).map(([, id]) => id);
    const applied = Array.from(this.applications.entries()).filter(([, one]) => one.spots[list]?.length).map(([id]) => id);
    return { confirmed: holders.length, people: new Set([...holders, ...applied]).size };
  }

  apply(id: string, list: string, spot: number): void {
    const spots = this.applicationOf(id).spots;
    spots[list] = Array.from(new Set([...(spots[list] ?? []), spot])).sort((x, y) => x - y);
  }
  // Taken back, the time is free again: a confirmation goes with it.
  withdraw(id: string, list: string, spot: number): void {
    const spots = this.applicationOf(id).spots;
    spots[list] = (spots[list] ?? []).filter(one => one !== spot);
    if (this.confirmed[`${list}|${spot}`] === id) delete this.confirmed[`${list}|${spot}`];
  }
  confirm(id: string, list: string, spot: number): void { this.confirmed[`${list}|${spot}`] = id; }
  release(list: string, spot: number): void { delete this.confirmed[`${list}|${spot}`]; }
  // What was filled in for one account belongs to another: it goes there, and the first is empty again.
  moveAmounts(from: string, to: string): void {
    const source = this.applicationOf(from), target = this.applicationOf(to);
    target.amounts = { ...source.amounts, tier: target.amounts.tier ?? source.amounts.tier };
    target.plans = source.plans; target.comment = source.comment;
    source.amounts = { tier: source.amounts.tier }; source.plans = []; source.comment = '';
  }
  // For Undo: how it was, and back to it.
  snapshot(): () => void {
    const applications = JSON.stringify(Array.from(this.applications.entries()));
    const confirmed = { ...this.confirmed };
    return () => { this.applications = new Map(JSON.parse(applications) as [string, Application][]); this.confirmed = confirmed; };
  }
}

// Made-up players, so the page can be tried with people on it.
const SAMPLE: [string, string, Amounts, Record<string, number[]>][] = [
  ['Frostbite', 'DVL', { constructionDays: 42, researchDays: 30, trainingDays: 55, generalMon: 12, crystals: 2100, refinedMon: 60, shards: 1800, trainingSpeed: 240, tier: 11, promote: 60000 },
    { 'mon|vp': [24, 25, 26], 'tue|vp': [24, 25], 'thu|moe': [28, 29] }],
  ['SnowTiger', 'DVL', { constructionDays: 60, researchDays: 12, trainingDays: 80, crystals: 3400, refinedMon: 110, shards: 700, trainingSpeed: 296, tier: 12 },
    { 'mon|vp': [24, 26], 'tue|vp': [27], 'thu|moe': [28, 30] }],
  ['Northwind', 'TOP', { constructionDays: 25, researchDays: 41, trainingDays: 20, crystals: 900, shards: 2600, refinedTue: 40, trainingSpeed: 180, tier: 10 },
    { 'mon|vp': [26, 38], 'tue|vp': [24, 38], 'thu|moe': [29] }],
  ['IceQueen88', 'SKY', { constructionDays: 18, trainingDays: 35, crystals: 1250, trainingSpeed: 205, tier: 11 }, { 'mon|vp': [2, 3], 'thu|moe': [2, 3] }],
  ['BearHunter', 'RUU', { constructionDays: 33, researchDays: 22, crystals: 1600, shards: 1100 }, { 'mon|vp': [36, 37], 'tue|vp': [36] }],
  ['Glacier', 'DVL', { trainingDays: 64, generalThu: 10, trainingSpeed: 260, tier: 11, promote: 90000 }, { 'thu|moe': [36, 37, 38] }],
  ['Farm of Zed', 'TOP', {}, { 'mon|vp': [14], 'tue|vp': [14] }],
  ['MrBoombastic1234', 'SKY', { constructionDays: 71, researchDays: 50, crystals: 4100, refinedMon: 150, shards: 3000 }, { 'mon|vp': [28], 'tue|vp': [28], 'thu|vp': [28] }],
  ['Polar', 'RUU', { constructionDays: 9, researchDays: 15, trainingDays: 12, crystals: 300, shards: 400, trainingSpeed: 150, tier: 10 }, { 'mon|vp': [40], 'tue|vp': [41], 'thu|moe': [40], 'thu|vp': [30] }]
];
export function sampleBook(): PrepBook {
  const book = new PrepBook();
  SAMPLE.forEach(([name, tag, amounts, spots], index) => {
    const id = 'made-up-' + index;
    book.meet({ id, name, tag, avatar: null });
    Object.assign(book.applicationOf(id), { amounts, spots });
  });
  book.confirm('made-up-7', 'mon|vp', 28);
  book.confirm('made-up-3', 'mon|vp', 2);
  book.confirm('made-up-7', 'tue|vp', 28);
  book.confirm('made-up-5', 'thu|moe', 36);
  return book;
}
