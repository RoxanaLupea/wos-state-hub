// SvS > Preparation: the title appointments of the preparation days (her, 23-24 Dec), from her old form ("SvS Appointments
// Form", saving to "1060_SVS Prep") and the game's own appointments. R4s set the day each buff is used (the gear); that
// gives the page its lists: Construction and Research may share a day, Training stays on its own.
// On a computer everything at once: the state buffs announced in a band across the top; under it, at the left, what the
// player has, a card per buff (Construction and Research stay apart even on one day, her 24 Dec 06:2x: "the planning is
// different"), each with a calculator he opens only if he wants it (13:11); then a list per title of each day, as the
// game's appointments: Apply on a spot; everyone sees who has a spot and who applied, with their estimate (06:2x: "everyone
// sees what we do ... They don't see our buttons"); R4s open a spot and confirm one of those who applied, or add an
// appointment for anyone. A player takes back his application or his confirmed spot himself, after a question (06:2x).
// On a phone the same cards, a buff day at a time, picked with the tabs.
// Saved per preparation week (src/data/svs-prep.ts): the settings, each account's application, the confirmed spots.
import './svs-prep.css';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON } from './invite-row.ts';
import { imageUrl } from './event-icon.ts';
import { playerPictureMarkup } from './broken-picture.ts';
import { forgetPlayerSearch, playerSearchChoice, playerSearchField } from './player-search.ts';
import { savePrepApplication, savePrepConfirmed, savePrepSettings, type PrepApplicationRow, type PrepConfirmedRow, type PrepSettingsRow } from '../data/svs-prep.ts';
import { BLANK_AMOUNTS, BUFF_ORDER, DAY_SECONDS, TROOP_TIERS, UPGRADES, blankPlans, newTroopRows, newUpgradeRow, outcomes, readAmounts, readPlans,
  type Amounts, type BuffOutcome, type Outcomes, type OwnShare, type PlainAmount, type Plans, type RowOutcome, type Used } from './svs-prep-plan.ts';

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
// The title's training buff: Minister of Education +50%, Vice President +10%.
const TITLE_TRAINING: Record<Title, number> = { moe: 0.5, vp: 0.1 };

// Who applied: his account, what he has and his calculators, his comment per buff, the spots he applied for per list.
interface Applicant { id: string; name: string; tag: string; amounts: Amounts; plans: Plans; comments: Record<string, string>; spots: Partial<Record<string, number[]>> }
// Who holds a spot.
interface Holder { id: string; name: string; tag: string }
// What an account is estimated to make on a day: points; Training not calculated has only its days of speedups.
interface Estimate { points: number; days: number }

const whole = (value: number) => Math.round(value).toLocaleString('en-US');
// Speedups as time: days and hours, or hours and minutes under a day.
function timeText(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes >= 1440) { const hours = Math.round(minutes / 60); return `${Math.floor(hours / 24)}d${hours % 24 ? ' ' + hours % 24 + 'h' : ''}`; }
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ' ' + minutes % 60 + 'm' : ''}` : `${minutes}m`;
}
const daysText = (days: number) => `${Math.round(days * 10) / 10} days`;
const CALCULATOR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

// A number as it is shown in a box: with its thousands, nothing for zero.
const typed = (value: number) => value ? value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '';
// What the player has: one box, the item's picture inside at the left, the number, the unit after it (her, 24 Dec: "I liked
// how we had the icons inside the input things and the days at the end").
function amountBox(icon: string, full: string, key: PlainAmount, a: Amounts, unit = ''): string {
  return `<label class="sp-box pic" title="${full}"><img src="${ITEM(icon)}" alt="">` +
    `<input class="sp-box-in" inputmode="decimal" placeholder="0" aria-label="${full}" data-amount="${key}" value="${typed(a[key])}">${unit ? `<i>${unit}</i>` : ''}</label>`;
}
// The general speedups or the Refined on a later card: left alone, the box says what the cards before it left, dashed; once
// he types, it is his own number for this card, a box as the others (her, 24 Dec 22:11-22:12).
function shareBox(icon: string, full: string, key: OwnShare, a: Amounts, left: string, leftUnit: string, unit: string): string {
  const own = a[key];
  return `<label class="sp-box pic${own === null ? ' left' : ''}" title="${full}${own === null ? ' left; type your own number to change it' : ''}"><img src="${ITEM(icon)}" alt="">` +
    `<input class="sp-box-in" inputmode="decimal" placeholder="${own === null ? left : '0'}" aria-label="${full}" data-amount="${key}" value="${own === null ? '' : own.toLocaleString('en-US', { maximumFractionDigits: 2 })}">` +
    `${(own === null ? leftUnit : unit) ? `<i>${own === null ? leftUnit : unit}</i>` : ''}</label>`;
}
function generalShareBox(key: OwnShare, a: Amounts, seconds: number): string {
  const days = seconds / DAY_SECONDS;
  const whole = Math.abs(days - Math.round(days)) < 0.001;
  return shareBox('speedup-general', 'General speedups', key, a, whole ? String(Math.round(days)) : timeText(seconds), whole ? 'days left' : 'left', 'days');
}
// An item and its amount, said in a line: its picture, the number.
const chip = (icon: string, full: string, words: string) => `<span title="${full}"><img src="${ITEM(icon)}" alt="">${words}</span>`;

// Each buff is a kind of thing with its own card: what the player has for it and a comment as on her old form; and its
// own part of the calculator under the cards. The cards are built the same way; the buffs differ in their boxes and in their calculator's rows.
abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The words of the button that adds a row to its calculator.
  abstract readonly addWords: string;
  // The boxes of what the player has for this buff; what the buffs before it left comes with its outcome.
  abstract have(a: Amounts, outcome: BuffOutcome): string;
  // A row of its calculator, and a new one.
  abstract row(index: number, plans: Plans, outcome: RowOutcome): string;
  abstract addRow(plans: Plans, topTier: number): void;
  get speedKey(): PlainAmount { return (this.id + 'Speed') as PlainAmount; }
  get speedup(): string { return 'speedup-' + this.id; }
  estimate(outcome: BuffOutcome): { words: string; value: string } { return { words: 'Estimated points', value: whole(outcome.points) }; }
  // What a row used, and what its next step still needs.
  protected items(used: Used): string {
    return (used.crystals ? chip('form/FC', 'Fire Crystals', whole(used.crystals)) : '') + (used.refined ? chip('form/RFC', 'Refined Fire Crystals', whole(used.refined)) : '') +
      (used.shards ? chip('form/FCS', 'Fire Crystal Shards', whole(used.shards)) : '') + (used.own >= 30 ? chip(this.speedup, this.name + ' speedups', timeText(used.own)) : '') +
      (used.general >= 30 ? chip('speedup-general', 'General speedups', timeText(used.general)) : '');
  }
  protected uses(used: Used): string { const items = this.items(used); return items ? `<span class="sp-soft">Uses</span>${items}` : ''; }
  // The card: only what the player has for this buff and his comment (her, 25 Dec 03:15: "cards for construction, research,
  // and training, only to put data in"); its estimate at the right of its name, in the size of the name.
  card(a: Amounts, all: Outcomes, comment: string, shown: string, order: number): string {
    const outcome = all[this.id];
    const estimate = this.estimate(outcome);
    return `<div class="sp-card glass sp-mine sp-buff${shown}" data-buff="${this.id}" style="order:${order}">` +
      `<div class="sp-buff-head"><b class="sp-buff-name">${this.name}</b><span class="sp-estimate"><span>${estimate.words}</span><b data-live="estimate-${this.id}">${estimate.value}</b></span></div>` +
      `<div class="sp-have">${this.have(a, outcome)}</div>` +
      `<input class="sp-comment" type="text" maxlength="200" placeholder="Comment" aria-label="${this.name} comment" data-comment="${this.id}" value="${escapeForPage(comment)}"></div>`;
  }
  // The buff's speed in the calculator, typed by the player from his Bonus Overview.
  speedBox(a: Amounts): string {
    return `<label class="sp-box speed" title="${this.name} speed, from Bonus Overview"><em>Speed</em>` +
      `<input class="sp-box-in" inputmode="decimal" placeholder="0" aria-label="${this.name} speed" data-amount="${this.speedKey}" value="${typed(a[this.speedKey])}"><i>%</i></label>`;
  }
  // The buff's part of the calculator: a row per upgrade or troops, then the button that adds one and the total.
  calculator(plans: Plans, all: Outcomes): string {
    const outcome = all[this.id];
    const estimate = this.estimate(outcome);
    return plans[this.id].rows.map((_, index) => outcome.rows[index] ? this.row(index, plans, outcome.rows[index]) : '').join('') +
      `<div class="sp-calc-foot"><button type="button" class="sp-btn sp-add-row" data-prep="addrow|${this.id}">${PLUS}${this.addWords}</button>` +
      `<span class="sp-estimate"><span>${estimate.words}</span><b>${estimate.value}</b></span></div>`;
  }
}
// Construction and Research: upgrades. A row: what, the level it starts from, the level it gets to, green once reached:
// as far as what he has goes, unless he picks where to stop (her, 24 Dec: "this is my starting point, this is what I
// have, and it should be able to tell you like how far you can go").
abstract class UpgradeKind extends BuffKind {
  abstract override readonly id: 'construction' | 'research';
  abstract readonly whatWords: string;
  addRow(plans: Plans): void { plans[this.id].rows.push(newUpgradeRow()); }
  row(index: number, plans: Plans, outcome: RowOutcome): string {
    const row = plans[this.id].rows[index];
    const thing = UPGRADES[this.id][row.what];
    const key = `${this.id}|${index}`;
    const option = (value: number, words: string, picked: boolean) => `<option value="${value}"${picked ? ' selected' : ''}>${words}</option>`;
    const auto = row.to < 0;
    const shown = auto ? outcome.reached : row.to;
    const to = (auto && outcome.reached === row.from ? option(-1, '—', true) : '') +
      thing.levels.map((name, at) => at <= row.from ? '' : option(auto && at === shown ? -1 : at, name, at === shown)).join('') +
      (auto ? '' : option(-1, 'As far as it goes', false));
    const got = outcome.reached > row.from && outcome.reached >= shown;
    const short = !auto && outcome.reached < row.to ? `<span class="sp-soft">Reaches</span><span>${thing.levels[outcome.reached]}</span>` : '';
    const needs = outcome.missing ? this.items(outcome.missing) : '';
    // What can be picked, under its group's name when it has one (research: the troop type and the tech).
    const groups = new Map<string, string[]>();
    UPGRADES[this.id].forEach((one, at) => { groups.set(one.group, [...(groups.get(one.group) ?? []), option(at, one.name, at === row.what)]); });
    const what = Array.from(groups.entries()).map(([group, options]) => group ? `<optgroup label="${group}">${options.join('')}</optgroup>` : options.join('')).join('');
    return `<div class="sp-row"><div class="sp-row-picks"><select class="sp-pick" aria-label="${this.whatWords}" data-plan="${key}|what">${what}</select>` +
      `<select class="sp-pick" aria-label="From level" data-plan="${key}|from">${thing.levels.slice(0, -1).map((name, at) => option(at, name, at === row.from)).join('')}</select>` +
      `<span class="sp-arrow">→</span><select class="sp-pick${got ? ' reach' : ''}" aria-label="To level" data-plan="${key}|to">${to}</select></div>` +
      `<b class="sp-row-points">+${whole(outcome.points)}</b><div class="sp-row-uses">${this.uses(outcome.used)}</div>` +
      `<button type="button" class="sp-row-remove" data-prep="delrow|${key}" aria-label="Remove" title="Remove">×</button>` +
      `<div class="sp-row-uses">${short}${needs ? `<span class="sp-soft">Next step needs</span>${needs}<span class="sp-soft">more</span>` : ''}</div></div>`;
  }
}
class ConstructionBuff extends UpgradeKind {
  readonly id = 'construction' as const;
  readonly name = 'Construction';
  readonly addWords = 'Add building';
  readonly whatWords = 'Building';
  have(a: Amounts): string {
    return amountBox(this.speedup, 'Construction speedups', 'constructionDays', a, 'days') + amountBox('speedup-general', 'General speedups', 'generalDays', a, 'days') +
      amountBox('form/FC', 'Fire Crystals', 'fireCrystals', a) + amountBox('form/RFC', 'Refined Fire Crystals', 'refined', a);
  }
}
class ResearchBuff extends UpgradeKind {
  readonly id = 'research' as const;
  readonly name = 'Research';
  readonly addWords = 'Add research';
  readonly whatWords = 'Research';
  have(a: Amounts, outcome: BuffOutcome): string {
    return amountBox(this.speedup, 'Research speedups', 'researchDays', a, 'days') + generalShareBox('researchGeneralDays', a, outcome.generalLeft) +
      amountBox('form/FCS', 'Fire Crystal Shards', 'shards', a) + shareBox('form/RFC', 'Refined Fire Crystals', 'researchRefined', a, whole(outcome.refinedLeft), 'left', '');
  }
}
// Training: troops promoted from a tier to another, so many of them, and troops trained with the speedups left: how many
// the calculator works out, green. Not calculated, it has no points to estimate, only its days of speedups (her, 24 Dec
// 13:20: "I want to show it when it's not calculated").
class TrainingBuff extends BuffKind {
  readonly id = 'training' as const;
  readonly name = 'Training';
  readonly addWords = 'Add troops';
  have(a: Amounts, outcome: BuffOutcome): string {
    return amountBox(this.speedup, 'Training speedups', 'trainingDays', a, 'days') + generalShareBox('trainingGeneralDays', a, outcome.generalLeft);
  }
  override estimate(outcome: BuffOutcome): { words: string; value: string } {
    return outcome.calculated ? super.estimate(outcome) : { words: 'Speedups', value: daysText(outcome.days) };
  }
  // The first rows: the promotion to his top tier and its training; after that, another promotion, before the training
  // (which takes all the speedups left).
  addRow(plans: Plans, topTier: number): void {
    const rows = plans.training.rows;
    const fresh = newTroopRows(topTier);
    if (!rows.length) { rows.push(...fresh); return; }
    const training = rows.findIndex(row => row.kind === 'train');
    rows.splice(training < 0 ? rows.length : training, 0, fresh[0]);
  }
  row(index: number, plans: Plans, outcome: RowOutcome): string {
    const row = plans.training.rows[index];
    const key = `training|${index}`;
    const tiers = (picked: number, list: number[]) => list.map(tier => `<option value="${tier}"${tier === picked ? ' selected' : ''}>T${tier}</option>`).join('');
    const kind = `<select class="sp-pick" aria-label="Promote or train" data-plan="${key}|kind"><option value="promote"${row.kind === 'promote' ? ' selected' : ''}>Promote</option>` +
      `<option value="train"${row.kind === 'train' ? ' selected' : ''}>Train</option></select>`;
    const picks = row.kind === 'promote'
      ? `<select class="sp-pick" aria-label="From tier" data-plan="${key}|from">${tiers(row.from, TROOP_TIERS.slice(0, -1))}</select><span class="sp-arrow">→</span>` +
        `<select class="sp-pick" aria-label="To tier" data-plan="${key}|to">${tiers(row.to, TROOP_TIERS.filter(tier => tier > row.from))}</select>` +
        `<label class="sp-box troops" title="Troops to promote"><input class="sp-box-in" inputmode="numeric" placeholder="0" aria-label="Troops to promote" data-plan="${key}|count" value="${typed(row.count)}"><i>troops</i></label>`
      : `<select class="sp-pick" aria-label="Tier" data-plan="${key}|to">${tiers(row.to, TROOP_TIERS)}</select>` +
        `<span class="sp-box troops left${outcome.reached ? ' reach' : ''}" title="Troops the speedups left can train"><b>${whole(outcome.reached)}</b><i>troops</i></span>`;
    const lacking = row.kind === 'promote' && outcome.missing
      ? `<span class="sp-soft">${whole(row.count - outcome.reached)} more need</span>${chip(this.speedup, 'Training speedups', timeText(outcome.missing.own))}` : '';
    return `<div class="sp-row"><div class="sp-row-picks">${kind}${picks}</div><b class="sp-row-points">+${whole(outcome.points)}</b>` +
      `<div class="sp-row-uses">${this.uses(outcome.used)}</div><button type="button" class="sp-row-remove" data-prep="delrow|${key}" aria-label="Remove" title="Remove">×</button>` +
      `<div class="sp-row-uses">${lacking}</div></div>`;
  }
}
const BUFF_KINDS: Record<Buff, BuffKind> = { construction: new ConstructionBuff(), research: new ResearchBuff(), training: new TrainingBuff() };

// One buff day: its buffs and the lists of its titles.
class Section {
  constructor(readonly day: Day, readonly buffs: BuffKind[]) {}
  get key(): string { return this.buffs.map(buff => buff.id).join('-'); }
  get name(): string { return this.buffs.map(buff => buff.name).join(' & '); }
  has(buff: Buff): boolean { return this.buffs.some(one => one.id === buff); }
  // Training has the Minister of Education, and the Vice President too only when the R4s turn him on in the settings
  // (her, 24 Dec: "it's gonna be an option in settings ... vice president for training day"); the other buffs have the
  // Vice President.
  get titles(): Title[] { return this.has('training') ? (prep.vpTraining ? ['moe', 'vp'] : ['moe']) : ['vp']; }
  // What an account is estimated to make on this day with a title: its buffs' points together (her, 24 Dec 06:55: "we add
  // up those points for Monday"), and the days of a Training not calculated.
  estimate(one: { amounts: Amounts; plans: Plans }, title: Title = this.titles[0]): Estimate {
    const all = outcomes(one.amounts, one.plans, TITLE_TRAINING[title]);
    return this.buffs.reduce((sum, buff) => ({ points: sum.points + all[buff.id].points, days: sum.days + all[buff.id].days }), { points: 0, days: 0 });
  }
  // A list's key, as saved: the day and the title.
  listKey(title: Title): string { return this.day + '|' + title; }
  spotsOf(applicant: Applicant, title: Title): number[] { return applicant.spots[this.listKey(title)] ?? []; }
  // The day's date: the preparation's first day is Monday.
  dayNumber(prepStart: number): number { return prepStart + DAY_OFFSET[this.day]; }
}
// An estimate in a list: the points, short; days when there are no points to tell.
const estimateText = (one: Estimate) => one.days && !one.points ? daysText(one.days) : shortPoints(one.points);
// The best first: by points, then by days.
const byEstimate = (x: Estimate, y: Estimate) => y.points - x.points || y.days - x.days;

// What the page reads and saves, given by the site each time it draws: the preparation's Monday, the person's account
// that applies (null when he has none), the rows saved, what to do after a save, a player's name, picture and alliance
// by his in-game ID (null while they are not read or he is not known), and all the person's accounts that can answer here
// (main, alts, farms), for the swap on the page.
export interface PrepSource { prepDate: string; ready: boolean; me: Holder | null; accounts: (Holder & { kind: string })[]; settings: PrepSettingsRow | null; applications: PrepApplicationRow[];
  confirmed: PrepConfirmedRow[]; saved(): void; known(id: string): { name: string; avatar: string | null; tag: string } | null }
let source: PrepSource | null = null;
// The account answered for: the one picked on this page, else the one the player is on in the site. The pick is the page's
// own (her, 25 Dec 03:10: "I need to swap accounts strictly for this page").
const meNow = (): Holder | null => source?.accounts.find(one => one.id === prep.account) ?? source?.me ?? null;
const myId = () => meNow()?.id ?? 'me';
// The other accounts' applications, as saved.
function othersApplications(): Applicant[] {
  return (source?.applications ?? []).filter(row => String(row.player_id) !== myId()).map(row => ({ id: String(row.player_id),
    name: row.player_name || String(row.player_id), tag: row.alliance_tag || '', amounts: readAmounts(row.amounts), plans: readPlans(row.plans), comments: row.comments ?? {}, spots: row.spots ?? {} }));
}

// What the page keeps while it is open.
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<day>|<title>|<spot>": the spot whose applications are open
  vpTraining: false,               // R4s' setting: the Vice President on Training day too, his list beside the Minister's
  phoneCard: '' as string,         // on a phone: which buff day shows
  confirmed: {} as Record<string, Holder>,  // "<day>|<title>|<spot>": who holds it
  saving: 0,                       // saves on their way; until they are back the page keeps its own copy
  loadedFor: '',                   // the preparation and account the player's application was read for
  account: '' as string,           // the account picked on the page to answer for ('' = the one he is on in the site)
  calculator: 'construction' as Buff,  // the buff the calculator shows
  prepStart: 0,                    // the day number of the preparation's Monday
  topTier: 0,                      // the person's highest troop tier, 0 until read
  // The player's application: what he has, his calculators, his comments, his spots per list.
  mine: { amounts: { ...BLANK_AMOUNTS }, plans: blankPlans(), comments: {} as Record<string, string>, spots: {} as Record<string, number[]> },
  // What the player is asked before it is done: taking back an application, or giving up a confirmed spot.
  asking: null as null | { what: 'withdraw' | 'giveup'; key: string },
  // Add appointment (R4s): open, the title and the list picked, a word when something is missing.
  adding: { open: false, title: '' as '' | Title, list: '', missing: '' },
  toast: null as null | { words: string }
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
const shortPoints = (points: number) => !Number.isFinite(points) ? '—' : points <= 0 ? '0' : points >= 1e6 ? (points / 1e6).toFixed(points >= 1e8 ? 0 : 1) + 'M' : points >= 1000 ? Math.round(points / 1000) + 'K' : String(Math.round(points));
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// The weekday and the date are two things, drawn apart (her, 24 Dec: "Monday and 28 December are two different things. One
// will be one color, the other another. One will be bigger, one smaller"): the weekday small, in spaced capitals in the
// day's colour; the date bigger, white.
const dateText = (day: number) => { const date = dateOf(day);
  return `<span class="sp-date"><span class="sp-weekday">${FULL_WEEKDAYS[date.getUTCDay()]}</span><span class="sp-daymonth">${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}</span></span>`; };
// The buffs a title gives on its day: the Vice President's Construction and Research on Monday and Tuesday, whichever buff
// the day has (her, 24 Dec 04:36: "Maybe someone will do construction on research day. The buff still works"), his Training
// on Thursday; the Minister of Education's Training and Capacity.
const titleBuffs = (title: Title, section: Section) =>
  TITLE_BUFFS[title].filter(([name]) => name === 'Capacity' || (section.has('training') ? name === 'Training' : name !== 'Training'));
// Every card in SvS's blue with only a hint of its red (her, 24 Dec 04:32: "at most ... one tiny little tint of red"):
// the card's own look in svs-prep.css.
const dayStyle = (_section: Section) => '';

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
  return `<section class="sp-announce" aria-label="Buff schedule"><div class="sp-ann-title"><b>Buff schedule</b><span>All State Chiefs · 24 h</span></div>` +
    `<div class="sp-ann-days">${days}</div></section>`;
}

// Who is answered for (her, 25 Dec 03:13: "I need to see for which account I'm answering for"), for a person with several
// accounts: his picture, what the account is over its name; beside it the photos of his other accounts, farms too: a tap on
// one swaps to it, as on the profile (notes/pages/player-page.md), for this page only.
const KIND_NAMES: Record<string, string> = { main: 'Main', alt: 'Alt', farm: 'Farm' };
function accountLine(): string {
  const all = source?.accounts ?? [];
  const me = meNow();
  if (all.length < 2 || !me) return '';
  const kind = (id: string) => KIND_NAMES[all.find(one => one.id === id)?.kind ?? ''] ?? '';
  const others = all.filter(one => one.id !== me.id).map(one => { const face = faceOf(one);
    return `<button type="button" class="sp-account-other" data-prep="as|${one.id}" title="${escapeForPage(face.name)}${kind(one.id) ? ' · ' + kind(one.id) : ''}" aria-label="Answer for ${escapeForPage(face.name)}">${face.picture}</button>`; }).join('');
  const face = faceOf(me);
  return `<div class="sp-account" style="order:0"><span class="sp-account-on">${face.picture}<span class="sp-account-text">` +
    `<small>Applying as${kind(me.id) ? ' · ' + kind(me.id) : ''}</small><b>${escapeForPage(face.name)}</b></span></span><span class="sp-account-others">${others}</span></div>`;
}

// The calculator, one under the cards, always there (her, 25 Dec 03:15: "the calculator will be under those cards, and we
// can swap between construction, research, and training"): its name and the speed of the buff shown, the switch between
// the three buffs, then that buff's rows, the button that adds one and the total. A buff without a row is estimated from
// the amounts alone.
function calculatorCard(all: Outcomes, list: Section[]): string {
  const kind = BUFF_KINDS[prep.calculator];
  const tabs = BUFF_ORDER.map(id => `<button type="button" role="tab" class="sp-tab${id === prep.calculator ? ' on' : ''}" aria-selected="${id === prep.calculator}" data-prep="calctab|${id}">${BUFF_KINDS[id].name}</button>`).join('');
  const order = Math.max(0, list.findIndex(one => one.key === prep.phoneCard)) * 3 + 1;
  return `<div class="sp-card glass sp-mine sp-calculator shown" style="order:${order}"><div class="sp-calc-head"><b class="sp-calc-name">${CALCULATOR}Calculator</b>${kind.speedBox(prep.mine.amounts)}</div>` +
    `<div class="sp-tabs" role="tablist">${tabs}</div>${kind.calculator(prep.mine.plans, all)}</div>`;
}

// The left side: who is answered for, a card per buff for what he has, then the calculator.
function formsMarkup(): string {
  const all = outcomes(prep.mine.amounts, prep.mine.plans);
  const list = sections();
  return accountLine() + BUFF_ORDER.map(id => {
    const section = list.find(one => one.has(id)) as Section;
    return BUFF_KINDS[id].card(prep.mine.amounts, all, prep.mine.comments[id] ?? '', phoneShown(section), list.indexOf(section) * 3 + 1);
  }).join('') + calculatorCard(all, list);
}

// Everyone who applied anywhere, the player with what is on the page now: by in-game ID.
function applicants(): Map<string, Applicant> {
  const all = new Map(othersApplications().map(one => [one.id, one] as [string, Applicant]));
  const me = meNow();
  if (me) all.set(me.id, { ...me, amounts: prep.mine.amounts, plans: prep.mine.plans, comments: prep.mine.comments, spots: prep.mine.spots });
  return all;
}

// What an account has for a day, said short: pictures and numbers, only what is not zero.
function hasLine(section: Section, a: Amounts): string {
  const days = (icon: string, full: string, value: number) => value ? chip(icon, full, value + 'd') : '';
  return (section.has('construction') ? days('speedup-construction', 'Construction speedups', a.constructionDays) : '') +
    (section.has('research') ? days('speedup-research', 'Research speedups', a.researchDays) : '') +
    (section.has('training') ? days('speedup-training', 'Training speedups', a.trainingDays) : '') +
    days('speedup-general', 'General speedups', (section.has('training') ? a.trainingGeneralDays : section.has('construction') ? null : a.researchGeneralDays) ?? a.generalDays) +
    (section.has('construction') && a.fireCrystals ? chip('form/FC', 'Fire Crystals', whole(a.fireCrystals)) : '') +
    (!section.has('training') && (a.refined || a.researchRefined) ? chip('form/RFC', 'Refined Fire Crystals', whole(section.has('construction') ? a.refined : a.researchRefined ?? a.refined)) : '') +
    (section.has('research') && a.shards ? chip('form/FCS', 'Fire Crystal Shards', whole(a.shards)) : '');
}

// A player as he is shown: his name and picture from the state's rosters (her, 24 Dec 22:47: "It should be my picture and
// my name, not my ID"); the name saved with his application until the rosters are read; his ID only when nothing else is known.
function faceOf(one: Holder): { name: string; picture: string; tag: string } {
  const known = source?.known(one.id) ?? null;
  const name = known?.name || one.name || one.id;
  const hue = Array.from(name).reduce((sum, letter) => sum + letter.charCodeAt(0) * 7, 0) % 360;
  const picture = known?.avatar ? `<span class="sp-face">${playerPictureMarkup(known.avatar)}</span>`
    : `<i class="sp-initial" style="background:hsl(${hue} 45% 42%)">${escapeForPage(name.trim().charAt(0).toUpperCase())}</i>`;
  return { name, picture, tag: one.tag || known?.tag || '' };
}

// Someone in a list's row: his picture (the first letter of his name on his colour when he has none), his name, his
// estimate; a tick once the spot is his.
function person(one: Holder, estimate: string, listKey: string, held: boolean): string {
  const face = faceOf(one);
  const me = one.id === myId();
  return `<span class="sp-person${held ? ' held' : ''}${me ? ' me' : ''}">${face.picture}` +
    `<b>${escapeForPage(face.name)}</b>${estimate ? `<em${me ? ` data-live="list-${listKey}"` : ''}>${estimate}</em>` : ''}${held ? TICK : ''}</span>`;
}

// One application under an opened spot: the name and alliance (Best on the first of several), the estimate, Confirm for
// R4s; under them what he has and his comments for the day's buffs.
function applicationLine(section: Section, one: Applicant | Holder, estimate: string, extra: { listKey: string; best?: boolean; confirmKey?: string; confirmed?: boolean }): string {
  // R4s: Confirm; on the one who has the spot it is Remove (her, 24 Dec 22:49: "The second button should turn into remove").
  const confirm = extra.confirmKey === undefined ? '' :
    `<button type="button" class="sp-btn" data-prep="confirm|${extra.confirmKey}|${extra.confirmed ? '' : one.id}">${extra.confirmed ? 'Remove' : 'Confirm'}</button>`;
  const face = faceOf(one);
  return `<div class="sp-application${extra.confirmed ? ' confirmed' : ''}${one.id === myId() ? ' me' : ''}">` +
    `<span class="sp-app-name">${face.picture}<b>${escapeForPage(face.name)}</b><small>${escapeForPage(face.tag)}</small>${extra.best ? '<em class="sp-best">Best</em>' : ''}</span>` +
    `<span class="sp-points"><b${one.id === myId() ? ` data-live="list-${extra.listKey}"` : ''}>${estimate || '—'}</b><small>estimate</small></span>${confirm}` +
    `<span class="sp-has">${'amounts' in one ? hasLine(section, one.amounts) : ''}</span>` +
    ('comments' in one ? section.buffs.map(buff => (one.comments[buff.id] ?? '').trim()).filter(Boolean).map(words => `<span class="sp-app-comment">${escapeForPage(words)}</span>`).join('') : '') + `</div>`;
}

// A list, as the game's appointments (her screenshots): the header, then the 48 half-hour spots. A row: the time; who has
// the spot, with a tick; who applied, the best first, as many as fit, then how many more; Apply. His own application says
// Applied, his own spot Confirmed: a tap on either asks before taking it back. A tap on a row with people opens it:
// everyone who applied, with what they have; R4s have Confirm there. wide: two lists only, with room for more names
// (two columns of times were tried and dropped; her, 25 Dec 03:15: "we display nothing").
function listCard(section: Section, title: Title, admin: boolean, index: number, prepStart: number, wide: boolean): string {
  const listKey = section.listKey(title);
  const mine = prep.mine.spots[listKey] ?? [];
  const everyone = applicants();
  const estimates = new Map(Array.from(everyone.values()).map(one => [one.id, section.estimate(one, title)] as [string, Estimate]));
  const all = Array.from(everyone.values()).filter(one => section.spotsOf(one, title).length);
  const words = (id: string) => estimates.has(id) ? estimateText(estimates.get(id) as Estimate) : '';
  const ranked = (spot: number) => all.filter(one => section.spotsOf(one, title).includes(spot))
    .sort((x, y) => byEstimate(estimates.get(x.id) as Estimate, estimates.get(y.id) as Estimate));
  const placed = Object.entries(prep.confirmed).filter(([spotKey]) => spotKey.startsWith(listKey + '|')).map(([, one]) => one.id);
  const people = new Set([...all.map(one => one.id), ...placed]);
  // As many names as the row has room for, counted in letters (on a phone they have their own line under the time); the rest is "+2 more".
  const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 999px)').matches;
  const room = narrow ? 28 : wide ? 35 : 17;
  const letters = (one: Holder) => faceOf(one).name.length + words(one.id).length + 5;
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${listKey}|${spot}`;
    const applications = ranked(spot);
    const confirmed = prep.confirmed[key] ?? null;
    const isMine = mine.includes(spot);
    const open = prep.opened === key;
    const others = applications.filter(one => one.id !== confirmed?.id);
    let used = confirmed ? letters(confirmed) : 0;
    const fit: Applicant[] = [];
    for (const one of others) {
      const rest = others.length - fit.length - 1;
      if (used + letters(one) + (rest ? 7 : 0) > room && (fit.length || confirmed)) break;
      fit.push(one);
      used += letters(one);
    }
    const who = (confirmed ? person(confirmed, words(confirmed.id), listKey, true) : '') + fit.map(one => person(one, words(one.id), listKey, false)).join('') +
      (others.length > fit.length ? `<span class="sp-more">+${others.length - fit.length} more</span>` : '');
    const button = confirmed?.id === myId() ? `<button type="button" class="sp-btn on" data-prep="ask|giveup|${key}">${TICK}Confirmed</button>`
      : isMine ? `<button type="button" class="sp-btn on" data-prep="ask|withdraw|${key}">${TICK}Applied</button>`
      : `<button type="button" class="sp-btn sp-apply" data-prep="apply|${listKey}|${spot}">Apply</button>`;
    const state = (confirmed ? ' taken' : '') + (confirmed?.id === myId() || isMine ? ' mine' : '');
    rows += `<div class="sp-spot${state}${open ? ' open' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}"${applications.length || confirmed ? '' : ' disabled'}>` +
      `<span class="sp-time">${spotText(spot)}</span><span class="sp-who">${who}</span></button>${button}`;
    if (open) {
      const holder = confirmed && !applications.some(one => one.id === confirmed.id) ? [everyone.get(confirmed.id) ?? confirmed] : [];
      const lines = [...holder, ...applications].map((one, place) => applicationLine(section, one, words(one.id),
        { listKey, best: place === 0 && !holder.length && applications.length > 1, confirmKey: admin ? key : undefined, confirmed: confirmed?.id === one.id })).join('');
      rows += `<div class="sp-applications">${lines}</div>`;
    }
    rows += '</div>';
  }
  // The header, three lines on every list, both sides and the picture the same height (her, 24 Dec 07:25): the title's
  // name, a little bigger, and under it its buffs, each on its line, or one buff and its value under it; at the right the
  // weekday, the date and "1 of 7 confirmed".
  const buffs = titleBuffs(title, section);
  const lines = buffs.length === 1 ? [buffs[0][0], `<em>${buffs[0][1]}</em>`] : buffs.slice(0, 2).map(([name, value]) => `${name} <em>${value}</em>`);
  return `<div class="sp-card glass sp-day-card${phoneShown(section)}" style="${dayStyle(section)};order:${index * 3 + 2}">` +
    `<div class="sp-head"><img class="sp-head-pic" src="${ITEM(TITLE_PICTURE[title])}" alt="">` +
    `<div class="sp-head-title"><b>${TITLE_NAME[title]}</b>${lines.map(text => `<span>${text}</span>`).join('')}</div>` +
    `<div class="sp-head-day">${dateText(section.dayNumber(prepStart))}<span class="sp-head-count"><em>${placed.length}</em> of <em>${people.size}</em> confirmed</span></div></div>` +
    `<div class="sp-spots">${rows}</div></div>`;
}

// The question before a player takes back his application or gives up his confirmed spot (her, 24 Dec: "make sure that is
// confirmed, so they don't do it by mistake"): which title, day and time, then the two answers.
function askPopup(): string {
  if (!prep.asking) return '';
  const [day, title, spot] = prep.asking.key.split('|');
  const section = sections().find(one => one.day === day);
  if (!section) return '';
  const words = prep.asking.what === 'withdraw' ? ['Withdraw application', 'Withdraw'] : ['Cancel appointment', 'Cancel appointment'];
  return `<div class="sp-backdrop" data-prep="askno"></div><div class="sp-settings sp-ask" role="alertdialog" aria-label="${words[0]}">` +
    `<div class="sp-settings-head"><b>${words[0]}</b><button type="button" class="sp-close" data-prep="askno" aria-label="Close">×</button></div>` +
    `<p class="sp-ask-what"><b>${TITLE_NAME[title as Title]}</b>${dateText(section.dayNumber(prep.prepStart))}<span>${spotText(Number(spot))}</span></p>` +
    `<span class="sp-ask-answers"><button type="button" class="sp-btn" data-prep="askno">Keep it</button>` +
    `<button type="button" class="sp-btn stop" data-prep="askyes">${words[1]}</button></span></div>`;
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
  const me = meNow();
  if (!source || !me) return;
  saving(savePrepApplication({ prep_date: source.prepDate, player_id: me.id, player_name: me.name, alliance_tag: me.tag,
    amounts: { ...prep.mine.amounts } as unknown as Record<string, number>, plans: JSON.parse(JSON.stringify(prep.mine.plans)) as Record<string, unknown>,
    comments: { ...prep.mine.comments }, spots: { ...prep.mine.spots } }), 'Your application was not saved');
}
let typingTimer = 0;
// What the player types is saved a moment after he stops.
function saveMineSoon(): void {
  if (typeof window === 'undefined') return;
  window.clearTimeout(typingTimer);
  typingTimer = window.setTimeout(() => { typingTimer = 0; saveMine(); }, 700);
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
  // Another account: what was just typed for the one before is saved first.
  if (typingTimer && source && next.me?.id !== source.me?.id) { window.clearTimeout(typingTimer); typingTimer = 0; saveMine(); }
  source = next;
  if (prep.saving) return;
  if (next.settings) {
    prep.days.construction = next.settings.construction_day;
    prep.days.research = next.settings.research_day;
    prep.vpTraining = next.settings.vp_training;
  }
  prep.confirmed = Object.fromEntries(next.confirmed.map(row => [`${row.list}|${row.spot}`,
    { id: String(row.player_id), name: row.player_name || String(row.player_id), tag: row.alliance_tag || '' }]));
  if (prep.account && !next.accounts.some(one => one.id === prep.account)) prep.account = '';
  const loadKey = next.prepDate + '|' + (meNow()?.id ?? '');
  // Read once the applications and the person's accounts have arrived, and again when another account is picked.
  if (next.ready && prep.loadedFor !== loadKey) {
    prep.loadedFor = loadKey;
    const mine = next.applications.find(row => String(row.player_id) === meNow()?.id);
    prep.mine = { amounts: readAmounts(mine?.amounts), plans: readPlans(mine?.plans), comments: { ...(mine?.comments ?? {}) }, spots: { ...(mine?.spots ?? {}) } };
  }
}

// prepStart: the day number of the preparation's Monday; topTier: the person's highest troop tier, 0 until read.
export function prepPage(admin: boolean, prepStart: number, today: number, topTier: number, saved: PrepSource): string {
  takeSaved(saved);
  prep.prepStart = prepStart;
  prep.topTier = topTier;
  const list = sections();
  if (!list.some(section => section.key === prep.phoneCard)) prep.phoneCard = list[0].key;
  const lists = list.flatMap((section, index) => section.titles.map(title => ({ section, title, index })));
  return `<div class="sp-page lists-${lists.length}">${settingsPopup()}${askPopup()}${announcement(prepStart, today)}` +
    `<div class="sp-forms">${formsMarkup()}</div>` +
    lists.map(({ section, title, index }) => listCard(section, title, admin, index, prepStart, lists.length <= 2)).join('') +
    (prep.toast ? `<div class="sp-toast" role="status">${TICK}<span>${prep.toast.words}</span></div>` : '') + `</div>`;
}

// A number typed in a box, with or without its thousands.
function typedNumber(text: string): number { const value = Number(text.replace(/[^\d.]/g, '')); return Number.isFinite(value) ? value : 0; }

// A number typed in one of the player's boxes. The general speedups and the Refined of a later card, emptied, go back to
// what the cards before left.
function setAmount(key: keyof Amounts, text: string): void {
  if (key === 'researchGeneralDays' || key === 'trainingGeneralDays' || key === 'researchRefined') prep.mine.amounts[key] = text.trim() === '' ? null : typedNumber(text);
  else prep.mine.amounts[key] = typedNumber(text);
}

// A pick or a number of a calculator's row, "<buff>|<row>|<what>", taken into the plan; what no longer fits follows.
function setPlan(path: string, value: string): void {
  const [buff, at, field] = path.split('|');
  if (buff === 'training') {
    const row = prep.mine.plans.training.rows[Number(at)];
    if (!row) return;
    if (field === 'count') row.count = typedNumber(value);
    else if (field === 'kind') {
      row.kind = value === 'train' ? 'train' : 'promote';
      if (row.kind === 'promote') { row.to = Math.max(row.to, TROOP_TIERS[1]); row.from = row.to - 1; }
    } else if (field === 'from') { row.from = Number(value); if (row.to <= row.from) row.to = row.from + 1; }
    else if (field === 'to') { row.to = Number(value); if (row.kind === 'promote' && row.from >= row.to) row.from = row.to - 1; }
    return;
  }
  const row = prep.mine.plans[buff as 'construction' | 'research'].rows[Number(at)];
  if (!row) return;
  if (field === 'what') { row.what = Number(value); row.from = 0; row.to = -1; }
  else if (field === 'from') { row.from = Number(value); if (row.to >= 0 && row.to <= row.from) row.to = -1; }
  else if (field === 'to') row.to = Number(value);
}

// The player's cards drawn again in place after he types or picks, the box he is in kept as he left it; his estimate in
// the lists follows. Nothing else on the page is drawn again.
function redrawMine(): void {
  const forms = document.querySelector<HTMLElement>('.sp-page .sp-forms');
  if (!forms) return;
  const active = document.activeElement as HTMLInputElement | null;
  const place = active && forms.contains(active) ? (active.dataset.amount ? `[data-amount="${active.dataset.amount}"]` : active.dataset.plan ? `[data-plan="${active.dataset.plan}"]` : '') : '';
  const text = active?.value ?? '', caret = active?.tagName === 'INPUT' ? active.selectionStart : null;
  forms.innerHTML = formsMarkup();
  const again = place ? forms.querySelector<HTMLInputElement>(place) : null;
  if (again) {
    again.focus();
    if (again.tagName === 'INPUT') { again.value = text; if (caret !== null) again.setSelectionRange(caret, caret); }
  }
  sections().forEach(section => section.titles.forEach(title => {
    const words = estimateText(section.estimate(prep.mine, title));
    Array.from(document.querySelectorAll<HTMLElement>(`.sp-page [data-live="list-${section.listKey(title)}"]`)).forEach(where => { where.textContent = words; });
  }));
}

// The lists drawn again a moment after the player leaves a box, never in the middle of a press: drawing the page between
// the press and the release of a button would lose that tap.
let pressing = false;
let listsTimer = 0;
function listsSoon(): void {
  window.clearTimeout(listsTimer);
  listsTimer = window.setTimeout(() => {
    if (pressing) { listsSoon(); return; }
    source?.saved();
  }, 250);
}

// Typing and picking in the player's cards: taken at once, saved a moment after he stops.
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => { pressing = true; }, true);
  document.addEventListener('pointerup', () => { pressing = false; }, true);
  document.addEventListener('pointercancel', () => { pressing = false; }, true);
  document.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    if (input.tagName !== 'INPUT' || !input.closest('.sp-forms')) return;
    if (input.dataset.comment) { prep.mine.comments[input.dataset.comment] = input.value; saveMineSoon(); return; }
    if (input.dataset.amount) setAmount(input.dataset.amount as keyof Amounts, input.value);
    else if (input.dataset.plan) setPlan(input.dataset.plan, input.value);
    else return;
    redrawMine();
    saveMineSoon();
  });
  document.addEventListener('change', event => {
    const select = event.target as HTMLSelectElement;
    // Done with a box: the lists are drawn again with what he typed (their order, the opened spot).
    if (select.tagName === 'INPUT' && select.closest('.sp-forms')) { listsSoon(); return; }
    if (select.tagName !== 'SELECT' || !select.dataset.plan || !select.closest('.sp-forms')) return;
    setPlan(select.dataset.plan, select.value);
    redrawMine();
    saveMineSoon();
  });
}

// Who an application or a confirmed spot names, by his in-game ID.
function holderOf(id: string): Holder | null {
  const one = applicants().get(id);
  return one ? { id: one.id, name: faceOf(one).name, tag: faceOf(one).tag } : null;
}

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button || button.tagName === 'SELECT') return false;
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  prep.toast = null;
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; saveSettings(); }
  else if (what === 'vptraining') { prep.vpTraining = !prep.vpTraining; prep.opened = ''; saveSettings(); }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];

  else if (what === 'calctab') prep.calculator = rest[0] as Buff;
  else if (what === 'as') {
    // Another account: what was typed for this one is saved first; the page then reads the other's application.
    if (typingTimer) { window.clearTimeout(typingTimer); typingTimer = 0; saveMine(); }
    prep.account = rest[0];
    prep.opened = '';
  } else if (what === 'addrow') { BUFF_KINDS[rest[0] as Buff].addRow(prep.mine.plans, prep.topTier); saveMineSoon(); }
  else if (what === 'delrow') { prep.mine.plans[rest[0] as Buff].rows.splice(Number(rest[1]), 1); saveMineSoon(); }
  else if (what === 'apply') {
    // Apply takes the spot, saved at once. Taking it back is asked first (ask).
    if (!meNow()) { prep.toast = { words: 'Add your game account on your profile to apply.' }; return true; }
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    if (!list.includes(spot)) prep.mine.spots[key] = [...list, spot].sort((x, y) => x - y);
    saveMine();
  } else if (what === 'ask') prep.asking = { what: rest[0] === 'giveup' ? 'giveup' : 'withdraw', key: rest.slice(1).join('|') };
  else if (what === 'askno') prep.asking = null;
  else if (what === 'askyes') {
    // Yes: the application for that spot goes; a confirmed spot is given up too.
    const asked = prep.asking;
    prep.asking = null;
    if (!asked || !meNow()) return true;
    const [day, title, spot] = asked.key.split('|');
    const listKey = day + '|' + title;
    prep.mine.spots[listKey] = (prep.mine.spots[listKey] ?? []).filter(one => one !== Number(spot));
    saveMine();
    if (asked.what === 'giveup') saveSpot(asked.key, null);
    prep.toast = { words: `${asked.what === 'giveup' ? 'Appointment cancelled' : 'Application withdrawn'}: ${spotText(Number(spot))}` };
  } else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    const was = prep.confirmed[key] ?? null;
    const holder = rest[3] ? holderOf(rest[3]) : null;
    saveSpot(key, holder);
    prep.toast = holder ? { words: `${escapeForPage(holder.name)} confirmed for ${spotText(Number(rest[2]))}` }
      : was ? { words: `${escapeForPage(faceOf(was).name)} removed from ${spotText(Number(rest[2]))}` } : null;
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
    prep.toast = { words: `${escapeForPage(player.name)} added for ${spotText(Number(time))}` };
    saveSpot(key, { id: player.id, name: player.name, tag: player.alliance ?? '' });
    prep.adding.open = false;
    forgetPlayerSearch(ADD_SEARCH);
  } else return false;
  return true;
}
