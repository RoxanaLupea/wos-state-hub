// SvS > Preparation: the title appointments of the preparation days (her, 23 Dec), from her old form ("SvS Appointments
// Form", saving to "1060_SVS Prep"). R4s set the day each buff is used (the gear); that gives the page its lists:
// Construction and Research may share a day, Training stays on its own.
// On a computer everything at once (her, 24 Dec 03:2x): the state buffs announced in a band across the top; under it, at
// the left, the player's application, a card per buff day, everything in it at once; then a list per title of each day,
// as the game's appointments: Apply on a spot, R4s open a spot and confirm one of those who applied, or add an
// appointment for anyone. Every card in SvS's colours, as the event panels.
// On a phone the same cards, a buff day at a time, picked with the tabs.
// Saved per preparation week (src/data/svs-prep.ts): the settings, each account's application, the confirmed spots.
import './svs-prep.css';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON } from './invite-row.ts';
import { imageUrl } from './event-icon.ts';
import { eventCardStyle } from './next-up.ts';
import { forgetPlayerSearch, playerSearchChoice, playerSearchField } from './player-search.ts';
import { savePrepApplication, savePrepConfirmed, savePrepSettings, type PrepApplicationRow, type PrepConfirmedRow, type PrepSettingsRow } from '../data/svs-prep.ts';

const ITEM = (name: string) => imageUrl(name.includes('/') ? name : 'items/' + name);

type Buff = 'construction' | 'research' | 'training';
type Day = 'mon' | 'tue' | 'thu';
type Title = 'vp' | 'moe';

const DAY_NAME: Record<Day, string> = { mon: 'Monday', tue: 'Tuesday', thu: 'Thursday' };
const DAY_OFFSET: Record<Day, number> = { mon: 0, tue: 1, thu: 3 };
const TITLE_NAME: Record<Title, string> = { vp: 'Vice President', moe: 'Minister of Education' };
// Her title pictures (23 Dec).
const TITLE_PICTURE: Record<Title, string> = { vp: 'titles/vice-president', moe: 'titles/minister-of-education' };
// The buffs are the President's skills, for all State Chiefs for 24 hours (her screenshot of President Skills, 23 Dec).
const SKILL: Record<Buff, { name: string; value: string; speed: string; picture: string }> = {
  construction: { name: 'Mercantilism', value: '+10%', speed: 'Construction speed', picture: 'president-skills/mercantilism' },
  research: { name: 'Research Advancement', value: '+10%', speed: 'Research speed', picture: 'president-skills/research-advancement' },
  training: { name: 'Mobilize', value: '+30%', speed: 'Training speed', picture: 'president-skills/mobilize' }
};
const TITLE_BUFFS: Record<Title, [string, string][]> = {
  vp: [['Construction', '+10%'], ['Research', '+10%'], ['Training', '+10%']],
  moe: [['Training', '+50%'], ['Capacity', '+200']]
};

// Points per item on the preparation days, from the guides (Out of Games, 23 Dec): a minute of speedups 30, a Fire
// Crystal 2,000, a Refined Fire Crystal 30,000, a Fire Crystal Shard 1,000. Only how many of each they use counts (her,
// 24 Dec 03:28: the Normal / Helios / Exalted rules go).
const POINTS = { speedupMinute: 30, fireCrystal: 2000, refined: 30000, shard: 1000 };
// Training (her, 23 Dec): points per troop by tier, and the original seconds a troop takes (the same for infantry,
// lancers and marksmen), checked against her training screens at 296.20%.
const TROOP_POINTS: Record<number, number> = { 10: 60, 11: 75, 12: 94 };
const TROOP_SECONDS: Record<number, number> = { 1: 12, 2: 17, 3: 24, 4: 32, 5: 44, 6: 60, 7: 83, 8: 113, 9: 131, 10: 152, 11: 180, 12: 215 };
// The title's training buff: Minister of Education +50%, Vice President +10%.
const TITLE_TRAINING: Record<Title, number> = { moe: 0.5, vp: 0.1 };

interface Amounts { generalMon: number; generalTue: number; generalThu: number; constructionDays: number; researchDays: number; trainingDays: number;
  fireCrystals: number; refined: number; shards: number; trainingSpeed: number; toPromote: number; topTier: number }
interface Applicant { id: string; name: string; tag: string; amounts: Amounts; spots: Partial<Record<string, number[]>> }
// Who holds a spot.
interface Holder { id: string; name: string; tag: string }

// An amount asked: its picture inside the box, its name above, the unit after the number. line 1: speeds; line 2: items
// and troops (her, 24 Dec 03:33: "speed should be on one line, items on a second line").
interface Field { key: keyof Amounts; icon: string; name: string; full: string; unit?: string; speedup?: boolean; line: 1 | 2 }

// Each buff is a kind of thing with its own amounts and points; a section is a day's buffs together, so Construction and
// Research on one day share one card and one list.
abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The amounts this buff asks for: its speedups, then its items.
  abstract fields(): Field[];
  // The points those amounts make on its day, exact; only the total is rounded.
  abstract points(amounts: Amounts, title: Title): number;
  protected minutes(days: number): number { return days * 1440 * POINTS.speedupMinute; }
}
const FIRE_CRYSTALS: Field = { key: 'fireCrystals', icon: 'form/FC', name: 'Fire Crystals', full: 'Fire Crystals', line: 2 };
const REFINED: Field = { key: 'refined', icon: 'form/RFC', name: 'Refined Fire Crystals', full: 'Refined Fire Crystals', line: 2 };
const SHARDS: Field = { key: 'shards', icon: 'form/FCS', name: 'Fire Crystal Shards', full: 'Fire Crystal Shards', line: 2 };
class ConstructionBuff extends BuffKind {
  readonly id = 'construction' as const;
  readonly name = 'Construction';
  fields(): Field[] {
    return [{ key: 'constructionDays', icon: 'speedup-construction', name: 'Construction', full: 'Construction speedups', unit: 'days', speedup: true, line: 1 }, FIRE_CRYSTALS, REFINED];
  }
  points(a: Amounts): number { return this.minutes(a.constructionDays) + a.fireCrystals * POINTS.fireCrystal; }
}
class ResearchBuff extends BuffKind {
  readonly id = 'research' as const;
  readonly name = 'Research';
  fields(): Field[] {
    return [{ key: 'researchDays', icon: 'speedup-research', name: 'Research', full: 'Research speedups', unit: 'days', speedup: true, line: 1 }, REFINED, SHARDS];
  }
  points(a: Amounts): number { return this.minutes(a.researchDays) + a.shards * POINTS.shard; }
}
class TrainingBuff extends BuffKind {
  readonly id = 'training' as const;
  readonly name = 'Training';
  fields(): Field[] {
    return [{ key: 'trainingDays', icon: 'speedup-training', name: 'Training', full: 'Training speedups', unit: 'days', speedup: true, line: 1 },
      { key: 'trainingSpeed', icon: '', name: 'Training speed', full: 'Training speed, from Bonus Overview', unit: '%', line: 1 },
      { key: 'toPromote', icon: '', name: 'Troops to promote', full: 'Troops of the tier below that you will promote', line: 2 }];
  }
  // Troops, not speedups, make the points (her, 23 Dec). The time a troop takes is its original time divided by
  // 1 + training speed + the title's buff. The troops he gives to promote are promoted first, to his top tier (a
  // promotion scores, and takes, the difference between the two tiers); what is left of the speedups trains troops of
  // his top tier (her, 24 Dec 03:33: no Training / Promotion / Both). Not known (no tier read): NaN.
  split(a: Amounts, title: Title): { promotion: number; training: number } {
    const top = a.topTier;
    if (!a.trainingDays) return { promotion: 0, training: 0 };
    if (!TROOP_POINTS[top]) return { promotion: NaN, training: NaN };
    const speed = 1 + a.trainingSpeed / 100 + TITLE_TRAINING[title];
    const seconds = a.trainingDays * 86400;
    const trainTime = TROOP_SECONDS[top] / speed;
    const promotionTime = (TROOP_SECONDS[top] - (TROOP_SECONDS[top - 1] ?? 0)) / speed;
    const promoted = TROOP_POINTS[top - 1] ? Math.min(a.toPromote, seconds / promotionTime) : 0;
    const trained = (seconds - promoted * promotionTime) / trainTime;
    return { promotion: promoted * (TROOP_POINTS[top] - (TROOP_POINTS[top - 1] ?? 0)), training: trained * TROOP_POINTS[top] };
  }
  points(a: Amounts, title: Title): number { const split = this.split(a, title); return split.promotion + split.training; }
}
const BUFF_KINDS: Record<Buff, BuffKind> = { construction: new ConstructionBuff(), research: new ResearchBuff(), training: new TrainingBuff() };
const TRAINING = BUFF_KINDS.training as TrainingBuff;
// A Refined Fire Crystal scores once, however many buffs of the day it serves.
const refinedPoints = (a: Amounts) => a.refined * POINTS.refined;

// One buff day: its buffs, its card and the lists of its titles.
class Section {
  constructor(readonly day: Day, readonly buffs: BuffKind[]) {}
  get key(): string { return this.buffs.map(buff => buff.id).join('-'); }
  get name(): string { return this.buffs.map(buff => buff.name).join(' & '); }
  has(buff: Buff): boolean { return this.buffs.some(one => one.id === buff); }
  // Training has the Minister of Education, and the Vice President too only when the R4s turn him on in the settings
  // (her, 24 Dec: "it's gonna be an option in settings ... vice president for training day"); the other buffs have the
  // Vice President.
  get titles(): Title[] { return this.has('training') ? (prep.vpTraining ? ['moe', 'vp'] : ['moe']) : ['vp']; }
  get generalKey(): 'generalMon' | 'generalTue' | 'generalThu' {
    return this.day === 'mon' ? 'generalMon' : this.day === 'tue' ? 'generalTue' : 'generalThu';
  }
  // The amounts asked, each once: the speeds on the first line (the day's own speedups, its general speedups (her, 24 Dec:
  // "We also have general speeds"), Training's speed), the items on the second, in the same order every day.
  fields(): Field[] {
    const seen = new Set<keyof Amounts>();
    const all = this.buffs.flatMap(buff => buff.fields()).filter(field => !seen.has(field.key) && seen.add(field.key));
    const general: Field = { key: this.generalKey, icon: 'speedup-general', name: 'General', full: 'General speedups', unit: 'days', speedup: true, line: 1 };
    const speedups = all.filter(field => field.speedup);
    const items = [FIRE_CRYSTALS, REFINED, SHARDS].filter(item => seen.has(item.key));
    return [...speedups, general, ...all.filter(field => field.line === 1 && !field.speedup), ...items, ...all.filter(field => field.line === 2 && !items.includes(field))];
  }
  // General speedups score as the day's own: on Training day they train troops, on the others 30 points a minute.
  private withGeneral(amounts: Amounts): Amounts {
    return this.has('training') ? { ...amounts, trainingDays: amounts.trainingDays + amounts[this.generalKey] } : amounts;
  }
  points(amounts: Amounts, title: Title = this.titles[0]): number {
    const extra = this.has('training') ? 0 : amounts[this.generalKey] * 1440 * POINTS.speedupMinute + refinedPoints(amounts);
    return Math.round(this.buffs.reduce((sum, buff) => sum + buff.points(this.withGeneral(amounts), title), 0) + extra);
  }
  // Training day: the points of the promotions alone (her, 24 Dec 03:33: "estimate like strictly for promotion").
  promotionPoints(amounts: Amounts, title: Title = this.titles[0]): number { return TRAINING.split(this.withGeneral(amounts), title).promotion; }
  // A list's key, as saved: the day and the title.
  listKey(title: Title): string { return this.day + '|' + title; }
  spotsOf(applicant: Applicant, title: Title): number[] { return applicant.spots[this.listKey(title)] ?? []; }
  // The day's date: the preparation's first day is Monday.
  dayNumber(prepStart: number): number { return prepStart + DAY_OFFSET[this.day]; }
}

const BLANK: Amounts = { generalMon: 0, generalTue: 0, generalThu: 0, constructionDays: 0, researchDays: 0, trainingDays: 0, fireCrystals: 0, refined: 0, shards: 0,
  trainingSpeed: 0, toPromote: 0, topTier: 0 };

// What the page reads and saves, given by the site each time it draws: the preparation's Monday, the person's account
// that applies (null when he has none), the rows saved, and what to do after a save.
export interface PrepSource { prepDate: string; ready: boolean; me: Holder | null; settings: PrepSettingsRow | null; applications: PrepApplicationRow[];
  confirmed: PrepConfirmedRow[]; saved(): void }
let source: PrepSource | null = null;
const myId = () => source?.me?.id ?? 'me';
// The other accounts' applications, as saved.
function othersApplications(): Applicant[] {
  return (source?.applications ?? []).filter(row => String(row.player_id) !== myId()).map(row => ({ id: String(row.player_id),
    name: row.player_name || String(row.player_id), tag: row.alliance_tag || '', amounts: { ...BLANK, ...(row.amounts ?? {}) }, spots: row.spots ?? {} }));
}

// What the page keeps while it is open (nothing is saved yet).
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<section>|<title>|<spot>": the spot whose applications an R4 opened
  vpTraining: false,               // R4s' setting: the Vice President on Training day too, his list beside the Minister's
  phoneCard: '' as string,         // on a phone: which buff day shows
  confirmed: {} as Record<string, Holder>,  // "<day>|<title>|<spot>": who holds it
  saving: 0,                       // saves on their way; until they are back the page keeps its own copy
  loadedFor: '',                   // the preparation and account the player's application was read for
  // The player's application: what he will use (one set for all his days), his comments, his spots per list.
  mine: { amounts: { ...BLANK }, comments: {} as Record<string, string>, spots: {} as Record<string, number[]> },
  // Add appointment (R4s): open, the title and the list picked, a word when something is missing.
  adding: { open: false, title: '' as '' | Title, list: '', missing: '' },
  toast: null as null | { words: string; undo?: { key: string; was: Holder | null } }
};
const ADD_SEARCH = 'sp-add-appointment';

function sections(): Section[] {
  const byDay = new Map<Day, BuffKind[]>();
  (['construction', 'research', 'training'] as Buff[]).forEach(buff => {
    const day = prep.days[buff];
    byDay.set(day, [...(byDay.get(day) ?? []), BUFF_KINDS[buff]]);
  });
  return (['mon', 'tue', 'thu'] as Day[]).filter(day => byDay.has(day)).map(day => new Section(day, byDay.get(day) as BuffKind[]));
}
// Every list: a title of a buff day.
const allLists = () => sections().flatMap(section => section.titles.map(title => ({ section, title, key: section.listKey(title) })));

// The weekday written in full, in capitals (her, 23 Dec).
const FULL_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateOf = (day: number) => new Date(day * 86400000);
const shortPoints = (points: number) => !Number.isFinite(points) ? '—' : points <= 0 ? '0' : points >= 1e6 ? (points / 1e6).toFixed(points >= 1e8 ? 0 : 1) + 'M' : Math.round(points / 1000) + 'K';
const shortAmount = (value: number) => value >= 10000 ? (value / 1000).toFixed(value >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : value.toLocaleString('en-US');
const amountText = (field: Field, value: number) => field.speedup ? value + 'd' : field.unit === '%' ? value + '%' : shortAmount(value);
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// The weekday and the date are two things, drawn apart (her, 24 Dec: "Monday and 28 December are two different things. One
// will be one color, the other another. One will be bigger, one smaller"): the weekday small, in spaced capitals in the
// day's colour; the date bigger, white.
const dateText = (day: number) => { const date = dateOf(day);
  return `<span class="sp-date"><span class="sp-weekday">${FULL_WEEKDAYS[date.getUTCDay()]}</span><span class="sp-daymonth">${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}</span></span>`; };
// The buffs a title gives that count on its day: the Vice President's Construction and Research on a construction and
// research day, his Training on Thursday; the Minister of Education's Training and Capacity.
const titleBuffs = (title: Title, section: Section) =>
  TITLE_BUFFS[title].filter(([name]) => name === 'Capacity' || section.has(name.toLowerCase() as Buff));
// Every card in SvS's colours, as every event panel is (her, 24 Dec 03:57: the day colours did not work).
const dayStyle = (_section: Section) => eventCardStyle('svs');

// The state buffs announced (her, 24 Dec: "That's an announcement ... They have to look different"): one band across the
// top, "State buffs" at the left; the days centred in the rest with the same space between them, each day once, written in
// front of its skills (her, 24 Dec 03:28: "one day with 2 buffs and another day with 1 buff"; 03:55: the date stays in
// front, the band no taller than it needs). The weekday in the day's colour.
function announcement(prepStart: number, today: number): string {
  const days = sections().map(section => {
    const day = section.dayNumber(prepStart);
    const skills = section.buffs.map(buff => { const skill = SKILL[buff.id];
      return `<div class="sp-ann-skill"><img src="${ITEM(skill.picture)}" alt=""><span><b>${skill.name}</b><i><em>${skill.value}</em> ${skill.speed}</i></span></div>`; }).join('');
    return `<div class="sp-ann-day${day === today ? ' now' : ''}">${dateText(day)}<div class="sp-ann-skills">${skills}</div></div>`;
  }).join('');
  return `<section class="sp-announce" aria-label="State buffs"><div class="sp-ann-title"><b>State buffs</b><span>All State Chiefs · 24 h</span></div>` +
    `<div class="sp-ann-days">${days}</div></section>`;
}

// An amount: its name above; one box with the item's picture inside at the left, the number, the unit after it.
function amountBox(field: Field, value: number): string {
  return `<label class="sp-amount" title="${field.full}"><span class="sp-amount-name">${field.name}</span>` +
    `<span class="sp-box${field.icon ? ' pic' : ''}">${field.icon ? `<img src="${ITEM(field.icon)}" alt="">` : ''}` +
    `<input class="sp-box-in" inputmode="numeric" placeholder="0" data-amount="${field.key}" value="${value || ''}">` +
    `${field.unit ? `<i>${field.unit}</i>` : ''}</span></label>`;
}
// What only shows (Training's promotion points): its name above, the value where a box would be, not a box.
const readout = (name: string, value: string, live: string) =>
  `<div class="sp-amount"><span class="sp-amount-name">${name}</span><b class="sp-readout" data-live="${live}">${value}</b></div>`;

// The player's application for a buff day: everything at once (her, 24 Dec 03:28: no steps, no switch). The head as the
// lists' heads, in the day's colour: the weekday and date, the buffs, the estimated points at the right. Then the speeds on
// one line, the items on the next, three to a line; then his comment for the R4s.
function applicationCard(section: Section, index: number, prepStart: number): string {
  const a = prep.mine.amounts;
  const fields = section.fields();
  const line = (n: 1 | 2) => fields.filter(field => field.line === n).map(field => amountBox(field, a[field.key])).join('');
  const promotion = section.has('training') ? readout('Promotion points', shortPoints(section.promotionPoints(a)), 'promotion') : '';
  return `<section class="sp-mine${phoneShown(section)}" data-section="${section.key}" style="order:${index * 3 + 1}">` +
    `<div class="sp-mine-head">${dateText(section.dayNumber(prepStart))}<b>${section.name}</b>` +
    `<span class="sp-mine-pts"><small>Estimated</small><b data-live="points">${shortPoints(section.points(a))}</b></span></div>` +
    `<div class="sp-amounts">${line(1)}</div><div class="sp-amounts">${line(2)}${promotion}</div>` +
    `<input class="sp-box-in sp-comment" placeholder="Comment for the R4s" data-comment="${section.day}" value="${escapeForPage(prep.mine.comments[section.day] ?? '')}"></section>`;
}

// The player's spots, under his application: every spot he applied for or holds, its list, and whether it is confirmed.
function mySpotsPart(prepStart: number): string {
  const rows = allLists().flatMap(({ section, title, key }) => {
    const spots = new Set([...(prep.mine.spots[key] ?? []), ...Object.entries(prep.confirmed).filter(([spotKey, one]) => spotKey.startsWith(key + '|') && one.id === myId()).map(([spotKey]) => Number(spotKey.split('|')[2]))]);
    return Array.from(spots).sort((x, y) => x - y).map(spot => {
      const holder = prep.confirmed[`${key}|${spot}`];
      const state = holder?.id === myId() ? `<em class="sp-my-state ok">${TICK}Confirmed</em>` : holder ? '<em class="sp-my-state taken">Given to another</em>' : '<em class="sp-my-state">Applied</em>';
      return `<div class="sp-my-spot"><img src="${ITEM(TITLE_PICTURE[title])}" alt=""><span><b>${TITLE_NAME[title]}</b><small>${dateText(section.dayNumber(prepStart))}</small></span>` +
        `<span class="sp-time">${spotText(spot)}</span>${state}</div>`;
    });
  });
  return `<section class="sp-my-spots"><div class="sp-mine-head sp-my-head"><b>Your spots</b></div>${rows.join('') || '<p class="sp-my-none">No spots yet</p>'}</section>`;
}

// Who applied on a list: the made-up players, and the player once he has applied there (with nothing filled in, his
// amounts are 0; they follow what he types, her 24 Dec 03:28).
interface Entry { id: string; name: string; tag: string; amounts: Amounts; spots: number[] }
function entries(section: Section, title: Title): Entry[] {
  const list: Entry[] = othersApplications().map(one => ({ id: one.id, name: one.name, tag: one.tag, amounts: one.amounts, spots: section.spotsOf(one, title) })).filter(one => one.spots.length);
  const mine = prep.mine.spots[section.listKey(title)] ?? [];
  if (mine.length) list.push({ id: myId(), name: source?.me?.name ?? 'You', tag: source?.me?.tag ?? '', amounts: prep.mine.amounts, spots: mine });
  return list;
}

// One application, as an R4 sees it under an opened spot and as the player sees his own under the spot he applied for:
// the name and alliance (Best on the first of several), the estimated points, Confirm for R4s; under them what he has.
function applicationLine(section: Section, title: Title, one: Entry, points: number, extra: { best?: boolean; confirmKey?: string; confirmed?: boolean }): string {
  const has = section.fields().map(field => `<span>${field.icon ? `<img class="sp-has-pic" src="${ITEM(field.icon)}" alt="" title="${field.full}">` : `<small>${field.name}</small>`}` +
    `${amountText(field, one.amounts[field.key])}</span>`).join('');
  const confirm = extra.confirmKey === undefined ? '' :
    `<button type="button" class="sp-btn${extra.confirmed ? ' on' : ''}" data-prep="confirm|${extra.confirmKey}|${extra.confirmed ? '' : one.id}">${extra.confirmed ? TICK + 'Confirmed' : 'Confirm'}</button>`;
  return `<div class="sp-application${extra.confirmed ? ' confirmed' : ''}${one.id === myId() ? ' me' : ''}"${one.id === myId() ? ` data-mine="${section.listKey(title)}"` : ''}>` +
    `<span class="sp-app-name"><b>${escapeForPage(one.name)}</b><small>${one.tag}</small>${extra.best ? '<em class="sp-best">Best</em>' : ''}</span>` +
    `<span class="sp-points"><b data-live="${one.id === myId() ? 'list-points' : ''}">${shortPoints(points)}</b><small>est. points</small></span>${confirm}` +
    `<span class="sp-has">${has}</span></div>`;
}

// A list, as the game's appointments (her screenshots): the header, then the 48 half-hour spots. Everyone has Apply on a
// spot not confirmed (Applied once tapped, a tap again takes it back); his own application opens under the spot he applied
// for. R4s see how many applied as a circle at the right, faint once the spot is confirmed (her, 24 Dec 03:36); a tap
// opens a spot to those who applied, the best first, with Confirm.
function listCard(section: Section, title: Title, admin: boolean, index: number, prepStart: number): string {
  const listKey = section.listKey(title);
  const mine = prep.mine.spots[listKey] ?? [];
  const all = entries(section, title);
  const ranked = (spot: number) => all.filter(one => one.spots.includes(spot))
    .map(one => ({ one, points: section.points(one.amounts, title) })).sort((x, y) => y.points - x.points);
  const placed = Object.entries(prep.confirmed).filter(([spotKey]) => spotKey.startsWith(listKey + '|')).map(([, one]) => one.id);
  const people = new Set([...all.map(one => one.id), ...placed]);
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${listKey}|${spot}`;
    const applications = ranked(spot);
    const confirmed = prep.confirmed[key] ?? null;
    const isMine = mine.includes(spot);
    const open = admin && prep.opened === key;
    const who = confirmed ? `${TICK}<b>${escapeForPage(confirmed.name)}</b><small>${confirmed.tag}</small>` : '';
    const count = applications.length;
    const badge = admin && (confirmed ? count > 1 : count > 0)
      ? `<span class="sp-count${confirmed ? ' faint' : ''}" title="${count} applied">${count}</span>` : '';
    const apply = confirmed ? '' : `<button type="button" class="sp-btn sp-apply${isMine ? ' on' : ''}" data-prep="apply|${listKey}|${spot}">${isMine ? TICK + 'Applied' : 'Apply'}</button>`;
    const state = confirmed ? (confirmed.id === myId() ? ' taken mine' : ' taken') : isMine ? ' mine' : admin && count ? ' asked' : '';
    rows += `<div class="sp-spot${state}${open ? ' open' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}"${admin && (count || confirmed) ? '' : ' disabled'}>` +
      `<span class="sp-time">${spotText(spot)}</span><span class="sp-who">${who}</span>${badge}</button>${apply}`;
    if (open) {
      rows += `<div class="sp-applications">` + applications.map(({ one, points }, place) => applicationLine(section, title, one, points,
        { best: place === 0 && count > 1, confirmKey: key, confirmed: prep.confirmed[key]?.id === one.id })).join('') + `</div>`;
    } else if (isMine && !confirmed) {
      const me = all.find(one => one.id === myId()) as Entry;
      rows += `<div class="sp-applications">${applicationLine(section, title, me, section.points(me.amounts, title), {})}</div>`;
    }
    rows += '</div>';
  }
  // The header, three lines on every list (her, 24 Dec): the title's picture as tall as the three lines; its name and
  // under it its buffs, each on its line, or one buff and its value under it (her, 24 Dec 03:36: "we are gonna make them be
  // 3 lines"); at the right the weekday, the date and "1 of 7 confirmed".
  const buffs = titleBuffs(title, section);
  const lines = buffs.length === 1 ? [buffs[0][0], `<em>${buffs[0][1]}</em>`] : buffs.slice(0, 2).map(([name, value]) => `${name} <em>${value}</em>`);
  return `<div class="sp-card glass sp-day-card${phoneShown(section)}" style="${dayStyle(section)};order:${index * 3 + 2}">` +
    `<div class="sp-head"><img class="sp-head-pic" src="${ITEM(TITLE_PICTURE[title])}" alt="">` +
    `<div class="sp-head-title"><b>${TITLE_NAME[title]}</b>${lines.map(text => `<span>${text}</span>`).join('')}</div>` +
    `<div class="sp-head-day">${dateText(section.dayNumber(prepStart))}<span class="sp-head-count"><em>${placed.length}</em> of <em>${people.size}</em> confirmed</span></div></div>` +
    `<div class="sp-spots">${rows}</div></div>`;
}

// Add appointment (R4s, her 24 Dec 03:28: "not per spot, but per entire thing"): the site's Add panel. The player, found
// with the site's player search; the title; the day, when the title is on more than one day; the time, free ones only.
function addPanel(): string {
  if (!prep.adding.open) return '';
  const lists = allLists();
  const titles = Array.from(new Set(lists.map(list => list.title)));
  if (titles.length === 1) prep.adding.title = titles[0];
  const ofTitle = lists.filter(list => list.title === prep.adding.title);
  if (ofTitle.length === 1) prep.adding.list = ofTitle[0].key;
  if (!ofTitle.some(list => list.key === prep.adding.list)) prep.adding.list = '';
  const pick = (words: string, on: boolean, action: string) =>
    `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-prep="${action}">${words}</button>`;
  const free = prep.adding.list ? Array.from({ length: 48 }, (_, spot) => spot).filter(spot => !prep.confirmed[prep.adding.list + '|' + spot]) : [];
  return `<div class="add-panel sp-add-panel"><p class="add-label">Player</p>` +
    playerSearchField({ key: ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (titles.length > 1 ? `<p class="add-label">Title</p><span class="tr-group">${titles.map(title => pick(TITLE_NAME[title], prep.adding.title === title, 'addtitle|' + title)).join('')}</span>` : '') +
    (ofTitle.length > 1 ? `<p class="add-label">Day</p><span class="tr-group">${ofTitle.map(list => pick(DAY_NAME[list.section.day], prep.adding.list === list.key, 'addlist|' + list.key)).join('')}</span>` : '') +
    `<p class="add-label">Time</p><select class="text-input sp-add-time" data-add-time${prep.adding.list ? '' : ' disabled'}>` +
    `<option value="">${prep.adding.list ? 'Pick a time' : 'Pick the title first'}</option>${free.map(spot => `<option value="${spot}">${spotText(spot)}</option>`).join('')}</select>` +
    (prep.adding.missing ? `<p class="add-note">${prep.adding.missing}</p>` : '') +
    `<span class="add-actions"><button type="button" class="quiet-word" data-prep="addclose"><span class="words">Cancel</span></button>` +
    `<button type="button" class="edit-button" data-prep="addsave"><span><span class="words">Add</span></span></button></span></div>`;
}

// The R4s' settings: the day each buff is used. Construction and Research on the preparation's first two days, Training
// on Thursday (not a choice, so just said); the Vice President on Training day, on or off. Each row: the picture, the name
// (the Vice President's row says what it is for under it), the choice.
function settingsPopup(): string {
  if (!prep.settingsOpen) return '';
  const row = (picture: string, name: string, choice: string) => `<div class="sp-set-row"><img class="sp-set-pic" src="${ITEM(picture)}" alt="">${name}${choice}</div>`;
  const days = (buff: Buff, list: Day[]) => list.length > 1
    ? `<span class="tr-group">${list.map(day => `<button type="button" class="tr-pick${prep.days[buff] === day ? ' on' : ''}" aria-pressed="${prep.days[buff] === day}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('')}</span>`
    : `<span class="sp-set-fixed">${DAY_NAME[list[0]]}</span>`;
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Settings">` +
    `<div class="sp-settings-head"><b>Settings</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    (['construction', 'research'] as Buff[]).map(buff => row(SKILL[buff].picture, `<b>${SKILL[buff].name}</b>`, days(buff, ['mon', 'tue']))).join('') +
    row(SKILL.training.picture, `<b>${SKILL.training.name}</b>`, days('training', ['thu'])) +
    row(TITLE_PICTURE.vp, `<b class="sp-set-two">Training day<small>Vice President</small></b>`,
      `<button type="button" class="sp-switch${prep.vpTraining ? ' on' : ''}" role="switch" aria-checked="${prep.vpTraining}" data-prep="vptraining"><i></i>${prep.vpTraining ? 'On' : 'Off'}</button>`) + `</div>`;
}

// On a phone a buff day at a time: its application, its lists (her: the computer first, the phone follows).
const phoneShown = (section: Section) => prep.phoneCard === section.key ? ' shown' : '';

// The page's controls: on a phone the buff days' tabs, as SvS Battle's (her, 10 Dec); for R4s Add appointment and the gear.
export function prepControls(admin: boolean): string {
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">` + sections().map(section =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === section.key}" data-prep="card|${section.key}">${DAY_NAME[section.day]}</button>`).join('') + '</div>';
  const add = admin ? `<span class="sp-adds"><button type="button" class="edit-button" data-prep="add" aria-expanded="${prep.adding.open}">${ADD_ICON}` +
    `<span><span class="words">Add appointment</span></span></button>${addPanel()}</span>` : '';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${add}${gear}</div>`;
}

// Saving. A save runs in the background; while any is on its way the page keeps its own copy of the confirmed spots, then
// the site reads the tables again (source.saved) and draws. A failed save says so.
function saving(work: Promise<void>, failWords: string): void {
  prep.saving++;
  work.catch(error => { prep.toast = { words: `${failWords}: ${escapeForPage(String((error as Error).message ?? error))}` }; })
    .finally(() => { prep.saving--; source?.saved(); });
}
function saveMine(): void {
  if (!source?.me) return;
  saving(savePrepApplication({ prep_date: source.prepDate, player_id: source.me.id, player_name: source.me.name, alliance_tag: source.me.tag,
    amounts: { ...prep.mine.amounts } as unknown as Record<string, number>, comments: { ...prep.mine.comments }, spots: { ...prep.mine.spots } }),
    'Your application was not saved');
}
let typingTimer = 0;
// What the player types is saved a moment after he stops.
function saveMineSoon(): void {
  if (typeof window === 'undefined') return;
  window.clearTimeout(typingTimer);
  typingTimer = window.setTimeout(saveMine, 700);
}
function saveSettings(): void {
  if (!source) return;
  saving(savePrepSettings({ prep_date: source.prepDate, construction_day: prep.days.construction === 'tue' ? 'tue' : 'mon',
    research_day: prep.days.research === 'tue' ? 'tue' : 'mon', vp_training: prep.vpTraining }), 'The settings were not saved');
}
function saveSpot(key: string, holder: Holder | null): void {
  if (!source) return;
  const [day, title, spot] = key.split('|');
  if (holder) prep.confirmed[key] = holder; else delete prep.confirmed[key];
  saving(savePrepConfirmed(source.prepDate, day + '|' + title, Number(spot), holder), 'The spot was not saved');
}

// What was saved, taken into the page: the settings and the confirmed spots each time (unless a save is on its way), the
// player's own application once per preparation and account (after that, what he types is the page's).
function takeSaved(next: PrepSource): void {
  source = next;
  if (prep.saving) return;
  if (next.settings) {
    prep.days.construction = next.settings.construction_day;
    prep.days.research = next.settings.research_day;
    prep.vpTraining = next.settings.vp_training;
  }
  prep.confirmed = Object.fromEntries(next.confirmed.map(row => [`${row.list}|${row.spot}`,
    { id: String(row.player_id), name: row.player_name || String(row.player_id), tag: row.alliance_tag || '' }]));
  const loadKey = next.prepDate + '|' + (next.me?.id ?? '');
  // Read once the applications and the person's accounts have arrived.
  if (next.ready && prep.loadedFor !== loadKey) {
    prep.loadedFor = loadKey;
    const mine = next.applications.find(row => String(row.player_id) === next.me?.id);
    prep.mine = { amounts: { ...BLANK, ...(mine?.amounts ?? {}) }, comments: { ...(mine?.comments ?? {}) }, spots: { ...(mine?.spots ?? {}) } };
  }
}

// prepStart: the day number of the preparation's Monday; topTier: the person's highest troop tier, 0 until read.
export function prepPage(admin: boolean, prepStart: number, today: number, topTier: number, saved: PrepSource): string {
  takeSaved(saved);
  prep.mine.amounts.topTier = topTier;
  const list = sections();
  if (!list.some(section => section.key === prep.phoneCard)) prep.phoneCard = list[0].key;
  const lists = list.flatMap((section, index) => section.titles.map(title => ({ section, title, index })));
  return `<div class="sp-page lists-${lists.length}">${settingsPopup()}${announcement(prepStart, today)}` +
    `<div class="sp-card glass sp-forms shown" style="${eventCardStyle('svs')}"><div class="sp-forms-days">${list.map((section, index) => applicationCard(section, index, prepStart)).join('')}</div>${mySpotsPart(prepStart)}</div>` +
    lists.map(({ section, title, index }) => listCard(section, title, admin, index, prepStart)).join('') +
    (prep.toast ? `<div class="sp-toast" role="status">${TICK}<span>${prep.toast.words}</span>${prep.toast.undo ? '<button type="button" data-prep="undo">Undo</button>' : ''}</div>` : '') + `</div>`;
}

// What the player typed, kept before the page draws again.
function keepTyped(): void {
  if (typeof document === 'undefined') return;
  Array.from(document.querySelectorAll<HTMLInputElement>('.sp-page [data-amount]')).forEach(input => {
    const value = Number(input.value.replace(/[^\d.]/g, ''));
    (prep.mine.amounts as unknown as Record<string, number>)[input.dataset.amount as string] = Number.isFinite(value) ? value : 0;
  });
  Array.from(document.querySelectorAll<HTMLInputElement>('.sp-page [data-comment]')).forEach(input => {
    prep.mine.comments[input.dataset.comment as string] = input.value;
  });
}

// Typing: the same amount in the player's other cards, his points, and his applications in the lists follow at once,
// without drawing the page again; it is saved a moment after he stops.
if (typeof document !== 'undefined') document.addEventListener('input', event => {
  const input = event.target as HTMLInputElement;
  if (!input.closest('.sp-mine')) return;
  if (input.dataset.comment) { keepTyped(); saveMineSoon(); return; }
  if (!input.dataset.amount) return;
  Array.from(document.querySelectorAll<HTMLInputElement>(`.sp-page [data-amount="${input.dataset.amount}"]`)).forEach(other => { if (other !== input) other.value = input.value; });
  keepTyped();
  saveMineSoon();
  const a = prep.mine.amounts;
  sections().forEach(section => {
    const card = document.querySelector<HTMLElement>(`.sp-mine[data-section="${section.key}"]`);
    const set = (where: HTMLElement | null, words: string) => { if (where && where.textContent !== words) { where.textContent = words; where.classList.remove('bump'); void where.offsetWidth; where.classList.add('bump'); } };
    set(card?.querySelector('[data-live="points"]') ?? null, shortPoints(section.points(a)));
    set(card?.querySelector('[data-live="promotion"]') ?? null, shortPoints(section.promotionPoints(a)));
    section.titles.forEach(title => {
      Array.from(document.querySelectorAll<HTMLElement>(`[data-mine="${section.listKey(title)}"]`)).forEach(line => {
        const me = entries(section, title).find(one => one.id === myId());
        if (me) line.outerHTML = applicationLine(section, title, me, section.points(me.amounts, title), {});
      });
    });
  });
});

// Who an application or a confirmed spot names, by his in-game ID.
function holderOf(id: string): Holder | null {
  if (id === myId() && source?.me) return source.me;
  const one = othersApplications().find(other => other.id === id);
  return one ? { id: one.id, name: one.name, tag: one.tag } : null;
}

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button || button.tagName === 'SELECT') return false;
  keepTyped();
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  if (what !== 'undo') prep.toast = null;
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; saveSettings(); }
  else if (what === 'vptraining') { prep.vpTraining = !prep.vpTraining; prep.opened = ''; saveSettings(); }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];
  else if (what === 'apply') {
    // Apply takes the spot; a tap again takes it back. Saved at once.
    if (!source?.me) { prep.toast = { words: 'Add your game account on your profile to apply.' }; return true; }
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    prep.mine.spots[key] = list.includes(spot) ? list.filter(one => one !== spot) : [...list, spot].sort((x, y) => x - y);
    saveMine();
  } else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    const was = prep.confirmed[key] ?? null;
    const holder = rest[3] ? holderOf(rest[3]) : null;
    saveSpot(key, holder);
    prep.toast = holder ? { words: `${escapeForPage(holder.name)} confirmed for ${spotText(Number(rest[2]))}`, undo: { key, was } } : null;
  } else if (what === 'undo') {
    if (prep.toast?.undo) saveSpot(prep.toast.undo.key, prep.toast.undo.was);
    prep.toast = null;
  } else if (what === 'add') {
    prep.adding = { open: !prep.adding.open, title: '', list: '', missing: '' };
    forgetPlayerSearch(ADD_SEARCH);
  } else if (what === 'addclose') { prep.adding.open = false; forgetPlayerSearch(ADD_SEARCH); }
  else if (what === 'addtitle') { prep.adding.title = rest[0] as Title; prep.adding.list = ''; prep.adding.missing = ''; }
  else if (what === 'addlist') { prep.adding.list = rest.join('|'); prep.adding.missing = ''; }
  else if (what === 'addsave') {
    const player = playerSearchChoice(ADD_SEARCH);
    const time = (document.querySelector<HTMLSelectElement>('[data-add-time]')?.value ?? '');
    prep.adding.missing = !player ? 'Pick the player.' : !prep.adding.list ? 'Pick the title and the day.' : time === '' ? 'Pick the time.' : '';
    if (prep.adding.missing || !player) return true;
    const key = prep.adding.list + '|' + time;
    prep.toast = { words: `${escapeForPage(player.name)} added for ${spotText(Number(time))}`, undo: { key, was: prep.confirmed[key] ?? null } };
    saveSpot(key, { id: player.id, name: player.name, tag: player.alliance ?? '' });
    prep.adding.open = false;
    forgetPlayerSearch(ADD_SEARCH);
  } else return false;
  return true;
}
