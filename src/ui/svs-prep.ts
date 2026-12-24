// SvS > Preparation (her, 24 Dec 05:01: "It has to be easy to access, easy to change, easy to check"): when the state buffs
// are; what an account has and the points it makes; the times of each title, to apply for and, for R4s, to confirm.
// On a computer everything at once: the buff schedule across the top; at the left (columns 1-4) the account's own panel;
// at the right (columns 5-16) a list per title of each day, the whole day in it without scrolling. On a phone the same
// cards one at a time, picked with the tabs. The numbers: svs-prep-plan.ts. What is kept: svs-prep-book.ts.
import './svs-prep.css';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON } from './invite-row.ts';
import { imageUrl } from './event-icon.ts';
import { pictureOf } from './player-profile.ts';
import { forgetPlayerSearch, playerSearchChoice, playerSearchField } from './player-search.ts';
import { TROOPS } from '../data/prep-costs.ts';
import { UPGRADES, generalKey, refinedKey, type AmountKey, type BuffId, type Day, type DayOutcome, type Missing, type PlannedUpgrade } from './svs-prep-plan.ts';
import { sampleBook, type Character, type PrepBook, type Section, type Title } from './svs-prep-book.ts';

const PICTURE = (name: string) => imageUrl(name.includes('/') ? name : 'items/' + name);
const DAY_NAME: Record<Day, string> = { mon: 'Monday', tue: 'Tuesday', thu: 'Thursday' };
const DAY_OFFSET: Record<Day, number> = { mon: 0, tue: 1, thu: 3 };
const TITLE_NAME: Record<Title, string> = { vp: 'Vice President', moe: 'Minister of Education' };
// Her title pictures (23 Dec).
const TITLE_PICTURE: Record<Title, string> = { vp: 'titles/vice-president', moe: 'titles/minister-of-education' };
// The buffs are the President's skills, for all State Chiefs for 24 hours (her screenshot of President Skills, 23 Dec).
const SKILL: Record<BuffId, { name: string; value: string; speed: string; picture: string; work: string }> = {
  construction: { name: 'Mercantilism', value: '+10%', speed: 'Construction speed', picture: 'president-skills/mercantilism', work: 'Construction' },
  research: { name: 'Research Advancement', value: '+10%', speed: 'Research speed', picture: 'president-skills/research-advancement', work: 'Research' },
  training: { name: 'Mobilize', value: '+30%', speed: 'Training speed', picture: 'president-skills/mobilize', work: 'Training' }
};
const TITLE_BUFFS: Record<Title, [string, string][]> = {
  vp: [['Construction', '+10%'], ['Research', '+10%'], ['Training', '+10%']],
  moe: [['Training', '+50%'], ['Capacity', '+200']]
};

// What the site gives the page each time it draws: the person's accounts, main first.
export interface PrepSource { characters: Character[] }

// What the page keeps while it is open.
const book: PrepBook = sampleBook();
const NOBODY: Character = { id: 'me', name: 'You', tag: '', avatar: null, kindWord: 'Main', topTier: 0 };
interface Toast { words: string; undo?: () => void; more?: { words: string; run: () => void } }
const page = {
  characters: [NOBODY] as Character[],
  current: '' as string,           // the account the panel is filled in for and Apply applies with
  opened: '' as string,            // "<list>|<spot>": the time whose pop-up is open
  phoneCard: 'mine' as string,     // on a phone: the panel, or a buff day
  settingsOpen: false,
  adding: { open: false, title: '' as '' | Title, list: '', missing: '' },
  toast: null as Toast | null
};
const ADD_SEARCH = 'sp-add-appointment';
const me = (): Character => page.characters.find(one => one.id === page.current) ?? page.characters[0];
const characterOf = (id: string) => page.characters.find(one => one.id === id) ?? null;
const allLists = () => book.sections().flatMap(section => section.titles.map(title => ({ section, title, key: section.listKey(title) })));

const FULL_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const number = (value: number) => Math.round(value).toLocaleString('en-US');
const shortNumber = (value: number) => value >= 1e6 ? (value / 1e6).toFixed(value >= 1e8 ? 0 : 1).replace(/\.0$/, '') + 'M' : value >= 1e4 ? (value / 1000).toFixed(value >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K' : number(value);
const clock = (spot: number) => String(Math.floor(spot / 2) % 24).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const timeText = (seconds: number) => { const hours = Math.ceil(seconds / 3600); return hours >= 24 ? `${Math.floor(hours / 24)}d${hours % 24 ? ` ${hours % 24}h` : ''}` : hours + 'h'; };
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
// The weekday and the date are two things, drawn apart (her, 24 Dec).
const dateText = (day: number) => { const date = new Date(day * 86400000);
  return `<span class="sp-date"><span class="sp-weekday">${FULL_WEEKDAYS[date.getUTCDay()]}</span><span class="sp-daymonth">${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}</span></span>`; };
const dayNumber = (section: Section, prepStart: number) => prepStart + DAY_OFFSET[section.day];
// The buffs a title gives on its day: the Vice President's Construction and Research on Monday and Tuesday, whichever buff
// the day has (her, 24 Dec 04:36), his Training on Thursday; the Minister of Education's Training and Capacity.
const titleBuffs = (title: Title, section: Section) =>
  TITLE_BUFFS[title].filter(([name]) => name === 'Capacity' || (section.has('training') ? name === 'Training' : name !== 'Training'));

// The state buffs announced: "Buff schedule" at the left; the days centred, each once, in front of its skills.
function announcement(prepStart: number, today: number): string {
  const days = book.sections().map(section => {
    const day = dayNumber(section, prepStart);
    const skills = section.buffs.map(buff => { const skill = SKILL[buff];
      return `<div class="sp-ann-skill"><img src="${PICTURE(skill.picture)}" alt=""><span><b>${skill.name}</b><i><em>${skill.value}</em> ${skill.speed}</i></span></div>`; }).join('');
    return `<div class="sp-ann-day${day === today ? ' now' : ''}">${dateText(day)}<div class="sp-ann-skills">${skills}</div></div>`;
  }).join('');
  return `<section class="sp-announce" aria-label="Buff schedule"><div class="sp-ann-title"><b>Buff schedule</b><span>All State Chiefs · 24 h</span></div>` +
    `<div class="sp-ann-days">${days}</div></section>`;
}

// ---- The account's own panel ----

// A box to type in: its name above, the item's picture inside at the left, the number, the unit after it.
interface Field { key: AmountKey; name: string; full: string; icon?: string; unit?: string }
function box(field: Field): string {
  const value = book.applicationOf(me().id).amounts[field.key];
  return `<label class="sp-amount" title="${field.full}"><span class="sp-amount-name">${field.name}</span>` +
    `<span class="sp-box${field.icon ? ' pic' : ''}">${field.icon ? `<img src="${PICTURE(field.icon)}" alt="">` : ''}` +
    `<input class="sp-box-in" id="sp-${field.key}" inputmode="decimal" autocomplete="off" placeholder="0" data-amount="${field.key}" value="${value || ''}">` +
    `${field.unit ? `<i>${field.unit}</i>` : ''}</span></label>`;
}
const generalField = (day: Day): Field => ({ key: generalKey(day), name: 'General', full: 'General speedups for this day', icon: 'speedup-general', unit: 'days' });

// What a buff asks on the panel, its plans and what they come to. Each buff's part is one of these.
abstract class BuffPart {
  constructor(readonly id: BuffId) {}
  abstract fields(day: Day): Field[];
  // What stands in the grid after the boxes, and under it.
  abstract extra(): string;
  abstract below(outcome: DayOutcome): string;
}
class UpgradePart extends BuffPart {
  constructor(id: BuffId, private readonly own: Field, private readonly items: (day: Day) => Field[], private readonly speed: Field, private readonly addWords: string) { super(id); }
  fields(day: Day): Field[] { return [this.own, ...this.items(day)]; }
  extra(): string {
    // The speed is asked only once something is planned: only then does it change the points.
    const planned = book.applicationOf(me().id).plans.some(plan => plan.buff === this.id);
    return (planned ? box(this.speed) : '') + `<button type="button" class="sp-btn sp-add-plan" data-prep="plan|${this.id}">${PLUS}${planned ? 'Another' : this.addWords}</button>`;
  }
  below(outcome: DayOutcome): string {
    const plans = book.applicationOf(me().id).plans;
    const mine = plans.map((plan, index) => ({ plan, index })).filter(one => one.plan.buff === this.id);
    if (!mine.length) return '';
    const things = UPGRADES[this.id];
    const pick = (index: number, what: string, options: [number, string][], value: number, label: string) =>
      `<select class="text-input sp-pick" id="sp-plan-${what}-${index}" data-plan="${index}|${what}" aria-label="${label}">` +
      options.map(([key, words]) => `<option value="${key}"${key === value ? ' selected' : ''}>${escapeForPage(words)}</option>`).join('') + '</select>';
    return `<div class="sp-plans">${mine.map(({ plan, index }) => {
      const levels = things[plan.what].levels.map((words, level): [number, string] => [level, words]);
      return `<div class="sp-plan"><div class="sp-plan-line">${pick(index, 'what', things.map((one, key): [number, string] => [key, one.name]), plan.what, 'What')}` +
        `${pick(index, 'from', levels.slice(0, -1), plan.from, 'From')}<span class="sp-to">to</span>${pick(index, 'to', levels.slice(plan.from + 1), plan.to, 'To')}` +
        `<button type="button" class="sp-x" data-prep="unplan|${index}" aria-label="Remove">${CROSS}</button></div>` +
        `<div class="sp-plan-result" data-live="plan-${index}">${planResult(outcome, plan)}</div></div>`;
    }).join('')}</div>`;
  }
}
class TrainingPart extends BuffPart {
  fields(): Field[] {
    return [{ key: 'trainingDays', name: 'Training', full: 'Training speedups', icon: 'speedup-training', unit: 'days' },
      { key: 'trainingSpeed', name: 'Training speed', full: 'Training speed, from Bonus Overview', unit: '%' },
      ];
  }
  extra(): string {
    const tier = book.applicationOf(me().id).amounts.tier;
    return `<label class="sp-amount" title="The tier trained and promoted to"><span class="sp-amount-name">Troops</span>` +
      `<select class="text-input sp-pick" id="sp-tier" data-tier>${Object.keys(TROOPS).map(Number).reverse().map(one => `<option value="${one}"${one === tier ? ' selected' : ''}>T${one}</option>`).join('')}</select></label>` +
      box({ key: 'promote', name: 'Troops to promote', full: 'Troops of the tier below to promote' }).replace('sp-amount"', 'sp-amount wide"');
  }
  below(outcome: DayOutcome): string { return `<div class="sp-troops" data-live="troops">${troopsResult(outcome)}</div>`; }
}
const PARTS: Record<BuffId, BuffPart> = {
  construction: new UpgradePart('construction', { key: 'constructionDays', name: 'Construction', full: 'Construction speedups', icon: 'speedup-construction', unit: 'days' },
    day => [{ key: 'crystals', name: 'Fire Crystals', full: 'Fire Crystals', icon: 'form/FC' }, { key: refinedKey(day), name: 'Refined', full: 'Refined Fire Crystals for this day', icon: 'form/RFC' }],
    { key: 'constructionSpeed', name: 'Build speed', full: 'Construction speed, from Bonus Overview', unit: '%' }, 'Plan an upgrade'),
  research: new UpgradePart('research', { key: 'researchDays', name: 'Research', full: 'Research speedups', icon: 'speedup-research', unit: 'days' },
    day => [{ key: 'shards', name: 'Shards', full: 'Fire Crystal Shards', icon: 'form/FCS' }, { key: refinedKey(day), name: 'Refined', full: 'Refined Fire Crystals for this day', icon: 'form/RFC' }],
    { key: 'researchSpeed', name: 'Research speed', full: 'Research speed, from Bonus Overview', unit: '%' }, 'Plan a research'),
  training: new TrainingPart('training')
};

// What a planned upgrade comes to: done, or how far it gets and what is missing.
function planResult(outcome: DayOutcome, plan: PlannedUpgrade): string {
  const result = outcome.upgrades.get(plan);
  if (!result) return '';
  if (result.done === result.steps) return `<span class="sp-good">${TICK}You can finish it</span>`;
  const lacks = (missing: Missing) => [[missing.crystals, 'form/FC', 'Fire Crystals'], [missing.refined, 'form/RFC', 'Refined Fire Crystals'], [missing.shards, 'form/FCS', 'Fire Crystal Shards']]
    .filter(([amount]) => amount).map(([amount, picture, name]) => `<span class="sp-lack"><img src="${PICTURE(picture as string)}" alt="${name}" title="${name}">${number(amount as number)}</span>`).join('') +
    (missing.seconds >= 60 ? `<span class="sp-lack"><img src="${PICTURE('speedup-general')}" alt="Speedups" title="Speedups">${timeText(missing.seconds)}</span>` : '');
  return `<span class="sp-part">${result.done} of ${result.steps} ${result.steps === 1 ? 'step' : 'steps'}</span><span class="sp-need">Missing ${lacks(result.missing)}</span>`;
}
function troopsResult(outcome: DayOutcome): string {
  const troops = outcome.troops;
  if (!troops || !(troops.promoted || troops.trained)) return '';
  const one = (words: string, count: number, points: number) => count ? `<span><i>${words}</i><b>${number(count)}</b><em>${shortNumber(points)} points</em></span>` : '';
  return one('Promoted', troops.promoted, troops.promotedPoints) + one('Trained', troops.trained, troops.trainedPoints);
}
// The account's times on a day: a tap opens the time in its list.
function myTimes(section: Section): string {
  const id = me().id;
  return section.titles.map(title => {
    const list = section.listKey(title);
    const held = book.held(id, list);
    return Array.from(new Set([...held, ...(book.applicationOf(id).spots[list] ?? [])])).sort((x, y) => x - y).map(spot => held.includes(spot)
      ? `<span class="sp-chip on">${TICK}${clock(spot)}</span>` : `<span class="sp-chip">${clock(spot)}</span>`).join('');
  }).join('');
}
// One buff day on the panel: the buffs, the day and the times applied for, the points; the boxes; the plans.
function myDay(section: Section): string {
  const application = book.applicationOf(me().id);
  const outcome = section.outcome(application);
  const seen = new Set<AmountKey>();
  const fields = section.buffs.flatMap(buff => PARTS[buff].fields(section.day)).concat(generalField(section.day)).filter(field => !seen.has(field.key) && seen.add(field.key));
  // The speedups first, then the rest.
  fields.sort((left, right) => Number(right.unit === 'days') - Number(left.unit === 'days'));
  const times = myTimes(section);
  return `<section class="sp-mine-day"><header class="sp-mine-title">${section.buffs.map(buff => `<img src="${PICTURE(SKILL[buff].picture)}" alt="">`).join('')}` +
    `<div class="sp-mine-name"><b>${section.buffs.map(buff => SKILL[buff].work).join(' & ')}</b><span><i>${DAY_NAME[section.day]}</i>${times}</span></div>` +
    `<div class="sp-mine-pts"><b data-live="points-${section.day}">${number(outcome.points)}</b><small>points</small></div></header>` +
    `<div class="sp-amounts">${fields.map(box).join('')}<div class="sp-extras${section.has('training') ? ' troops' : fields.length % 3 ? '' : ' row'}">${section.buffs.map(buff => PARTS[buff].extra()).join('')}</div></div>` +
    section.buffs.map(buff => PARTS[buff].below(outcome)).join('') + '</section>';
}
function minePanel(): string {
  const application = book.applicationOf(me().id);
  const accounts = page.characters.map(one => `<button type="button" class="sp-account${one.id === me().id ? ' picked' : ''}" data-prep="account|${escapeForPage(one.id)}" aria-pressed="${one.id === me().id}">` +
    `<span class="sp-pic">${pictureOf(one.avatar, one.name)}</span><span class="sp-acc-name">${escapeForPage(one.name)}</span><span class="sp-acc-kind">${one.kindWord}</span></button>`).join('');
  return `<div class="sp-card glass sp-mine${page.phoneCard === 'mine' ? ' shown' : ''}"><div class="sp-accounts">${accounts}</div>` +
    `<div class="sp-mine-days">${book.sections().map(myDay).join('')}` +
    `<input class="sp-box-in sp-comment" id="sp-comment" placeholder="Comment" data-comment value="${escapeForPage(application.comment)}"></div></div>`;
}

// ---- The times ----

// Who applied for a time, the most points first.
function ranked(section: Section, list: string, spot: number): { id: string; points: number }[] {
  return book.applicants(list, spot).map(id => ({ id, points: section.outcome(book.applicationOf(id)).points })).sort((x, y) => y.points - x.points);
}
// What an applicant has, as pictures and numbers.
function hasText(section: Section, id: string): string {
  const amounts = book.applicationOf(id).amounts;
  const fields = section.buffs.flatMap(buff => PARTS[buff].fields(section.day)).concat(generalField(section.day));
  const said = fields.filter(field => field.icon && amounts[field.key]).map(field =>
    `<span title="${field.full}"><img src="${PICTURE(field.icon as string)}" alt="${field.full}">${number(amounts[field.key] as number)}${field.unit === 'days' ? 'd' : ''}</span>`);
  if (section.has('training') && amounts.tier) said.push(`<span>T${amounts.tier}</span>`);
  if (section.has('training') && amounts.promote) said.push(`<span>${shortNumber(amounts.promote)} to promote</span>`);
  return said.join('');
}
// A time's pop-up: for the player whose time it is, taking it back or moving it to another of his accounts; for R4s, who
// applied, the most points first, each with Confirm.
function spotPopup(section: Section, list: string, spot: number, admin: boolean): string {
  const holder = book.holder(list, spot);
  const people = ranked(section, list, spot);
  const own = page.characters.find(one => holder?.id === one.id || people.some(other => other.id === one.id));
  const key = `${list}|${spot}`;
  let inner = `<div class="sp-pop-head"><b>${spotText(spot)}</b><button type="button" class="sp-x" data-prep="shut" aria-label="Close">${CROSS}</button></div>`;
  if (admin) {
    const rows = holder && !people.some(one => one.id === holder.id) ? [{ id: holder.id, points: section.outcome(book.applicationOf(holder.id)).points }, ...people] : people;
    inner += rows.map(({ id, points }) => {
      const person = book.person(id);
      const on = holder?.id === id;
      const elsewhere = book.held(id, list).filter(one => one !== spot);
      const comment = book.applicationOf(id).comment;
      return person ? `<div class="sp-app${on ? ' on' : ''}"><span class="sp-pic">${pictureOf(person.avatar, person.name)}</span><span class="sp-app-who"><b>${escapeForPage(person.name)}</b><small>${escapeForPage(person.tag)}</small></span>` +
        `<span class="sp-app-pts">${points ? shortNumber(points) : ''}</span>` +
        `<button type="button" class="sp-btn${on ? ' on' : ' strong'}" data-prep="${on ? 'release' : 'confirm'}|${key}|${escapeForPage(id)}">${on ? TICK + 'Confirmed' : 'Confirm'}</button>` +
        `<span class="sp-app-has">${hasText(section, id)}${elsewhere.length ? `<span class="sp-good">${TICK}${elsewhere.map(clock).join(', ')}</span>` : ''}${comment ? `<span class="sp-said">${escapeForPage(comment)}</span>` : ''}</span></div>` : '';
    }).join('');
  }
  if (own) {
    const others = page.characters.filter(one => one.id !== own.id);
    inner += `<div class="sp-own"><span class="sp-own-who"><span class="sp-pic">${pictureOf(own.avatar, own.name)}</span><b>${escapeForPage(own.name)}</b></span>` +
      `<button type="button" class="sp-btn danger" data-prep="withdraw|${key}|${escapeForPage(own.id)}">Cancel</button>` +
      (others.length ? `<div class="sp-move"><span>Move to</span>${others.map(one => `<button type="button" class="sp-btn" data-prep="move|${key}|${escapeForPage(own.id)}|${escapeForPage(one.id)}">${escapeForPage(one.name)}</button>`).join('')}</div>` : '') + '</div>';
  }
  return `<div class="sp-pop" role="dialog" aria-label="${spotText(spot)}">${inner}</div>`;
}
// One time: free, asked for by the player, his other account's, or someone's.
function spotRow(section: Section, list: string, spot: number, admin: boolean, place: string): string {
  const key = `${list}|${spot}`;
  const holder = book.holder(list, spot);
  const applied = book.applicants(list, spot);
  const mine = applied.includes(me().id);
  const other = page.characters.find(one => one.id !== me().id && applied.includes(one.id)) ?? null;
  const own = holder ? characterOf(holder.id) : null;
  const opens = holder ? admin || !!own : mine || !!other || (admin && applied.length > 0);
  const state = holder ? (own ? 'held own' : 'held') : mine ? 'mine' : other ? 'other' : 'free';
  const who = holder ? `${own ? TICK : ''}<b>${escapeForPage(holder.name)}</b>` : '';
  const others = applied.filter(id => id !== holder?.id).length;
  const count = admin && (holder ? others : applied.length) ? `<span class="sp-count${holder ? ' faint' : ''}">${holder ? others : applied.length}</span>` : '';
  const open = page.opened === key;
  const line = `<span class="sp-time">${clock(spot)}</span><span class="sp-who">${who}</span>${count}`;
  const action = holder ? '' : other && !mine ? `<button type="button" class="sp-btn theirs" data-prep="open|${key}"><span>${escapeForPage(other.name)}</span></button>` : mine ? `<button type="button" class="sp-btn on" data-prep="open|${key}">${TICK}Applied</button>`
    : `<button type="button" class="sp-btn" data-prep="apply|${key}" aria-label="Apply for ${spotText(spot)}">Apply</button>`;
  return `<div class="sp-spot ${state}${open ? ' open' : ''} ${place}">` +
    (opens ? `<button type="button" class="sp-line" data-prep="open|${key}" aria-expanded="${open}">${line}</button>` : `<div class="sp-line">${line}</div>`) +
    action + (open ? spotPopup(section, list, spot, admin) : '') + '</div>';
}
// A list: the header of three lines, then the day's 48 half hours in columns of the same width whatever the number of days
// (two lists: three columns each; three lists: two; four lists: one, which scrolls; a phone: two).
function listCard(section: Section, title: Title, admin: boolean, prepStart: number, listCount: number): string {
  const list = section.listKey(title);
  const onPhone = typeof window !== 'undefined' && window.innerWidth < 1000;
  const columns = onPhone ? 2 : listCount <= 2 ? 3 : listCount === 3 ? 2 : 1;
  const each = 48 / columns;
  const counts = book.counts(list);
  const buffs = titleBuffs(title, section);
  const lines = buffs.length === 1 ? [buffs[0][0], `<em>${buffs[0][1]}</em>`] : buffs.slice(0, 2).map(([name, value]) => `${name} <em>${value}</em>`);
  const spots = Array.from({ length: columns }, (_, column) => `<div class="sp-col">${Array.from({ length: each }, (__, row) =>
    spotRow(section, list, column * each + row, admin, `${row >= each / 2 ? 'low' : ''}${column === columns - 1 && columns > 1 ? ' last' : ''}`)).join('')}</div>`).join('');
  return `<div class="sp-card glass sp-day-card${page.phoneCard === section.day ? ' shown' : ''}">` +
    `<div class="sp-head"><img class="sp-head-pic" src="${PICTURE(TITLE_PICTURE[title])}" alt="">` +
    `<div class="sp-head-title"><b>${TITLE_NAME[title]}</b>${lines.map(text => `<span>${text}</span>`).join('')}</div>` +
    `<div class="sp-head-day">${dateText(dayNumber(section, prepStart))}<span class="sp-head-count"><em>${counts.confirmed}</em> of <em>${counts.people}</em> confirmed</span></div></div>` +
    `<div class="sp-spots">${spots}</div></div>`;
}

// Add appointment (R4s, her 24 Dec 03:28: "not per spot, but per entire thing"): the site's Add panel. The player, found
// with the site's player search; the title; the day, when the title is on more than one day; the time, free ones only.
function addPanel(): string {
  if (!page.adding.open) return '';
  const lists = allLists();
  const titles = Array.from(new Set(lists.map(list => list.title)));
  if (titles.length === 1) page.adding.title = titles[0];
  const ofTitle = lists.filter(list => list.title === page.adding.title);
  if (ofTitle.length === 1) page.adding.list = ofTitle[0].key;
  if (!ofTitle.some(list => list.key === page.adding.list)) page.adding.list = '';
  const pick = (words: string, on: boolean, action: string) =>
    `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-prep="${action}">${words}</button>`;
  const free = page.adding.list ? Array.from({ length: 48 }, (_, spot) => spot).filter(spot => !book.holder(page.adding.list, spot)) : [];
  return `<div class="add-panel sp-add-panel"><p class="add-label">Player</p>` +
    playerSearchField({ key: ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (titles.length > 1 ? `<p class="add-label">Title</p><span class="tr-group">${titles.map(title => pick(TITLE_NAME[title], page.adding.title === title, 'addtitle|' + title)).join('')}</span>` : '') +
    (ofTitle.length > 1 ? `<p class="add-label">Day</p><span class="tr-group">${ofTitle.map(list => pick(DAY_NAME[list.section.day], page.adding.list === list.key, 'addlist|' + list.key)).join('')}</span>` : '') +
    `<p class="add-label">Time</p><select class="text-input sp-add-time" data-add-time${page.adding.list ? '' : ' disabled'}>` +
    `<option value="">${page.adding.list ? 'Pick a time' : 'Pick the title first'}</option>${free.map(spot => `<option value="${spot}">${spotText(spot)}</option>`).join('')}</select>` +
    (page.adding.missing ? `<p class="add-note">${page.adding.missing}</p>` : '') +
    `<span class="add-actions"><button type="button" class="quiet-word" data-prep="addclose"><span class="words">Cancel</span></button>` +
    `<button type="button" class="edit-button" data-prep="addsave"><span><span class="words">Add</span></span></button></span></div>`;
}

// The R4s' settings: the day each buff is used. Construction and Research on the preparation's first two days, Training
// on Thursday (not a choice, so just said); the Vice President on Training day, on or off. Each row: the picture, the name
// (the Vice President's row says what it is for under it), the choice.
function settingsPopup(): string {
  if (!page.settingsOpen) return '';
  const row = (picture: string, name: string, choice: string) => `<div class="sp-set-row"><img class="sp-set-pic" src="${PICTURE(picture)}" alt="">${name}${choice}</div>`;
  const days = (buff: BuffId, list: Day[]) => list.length > 1
    ? `<span class="tr-group">${list.map(day => `<button type="button" class="tr-pick${book.days[buff] === day ? ' on' : ''}" aria-pressed="${book.days[buff] === day}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('')}</span>`
    : `<span class="sp-set-fixed">${DAY_NAME[list[0]]}</span>`;
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Settings">` +
    `<div class="sp-settings-head"><b>Settings</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    (['construction', 'research'] as BuffId[]).map(buff => row(SKILL[buff].picture, `<b>${SKILL[buff].name}</b>`, days(buff, ['mon', 'tue']))).join('') +
    row(SKILL.training.picture, `<b>${SKILL.training.name}</b>`, days('training', ['thu'])) +
    row(TITLE_PICTURE.vp, `<b class="sp-set-two">Training day<small>Vice President</small></b>`,
      `<button type="button" class="sp-switch${book.vpTraining ? ' on' : ''}" role="switch" aria-checked="${book.vpTraining}" data-prep="vptraining"><i></i>${book.vpTraining ? 'On' : 'Off'}</button>`) + `</div>`;
}

// The page's controls: on a phone the panel's and the buff days' tabs; for R4s Add appointment and the gear.
export function prepControls(admin: boolean): string {
  const tab = (key: string, words: string) => `<button type="button" class="info-tab" role="tab" aria-selected="${page.phoneCard === key}" data-prep="card|${key}">${words}</button>`;
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">${tab('mine', 'My points')}${book.sections().map(section => tab(section.day, DAY_NAME[section.day])).join('')}</div>`;
  const add = admin ? `<span class="sp-adds"><button type="button" class="edit-button" data-prep="add" aria-label="Add appointment" aria-expanded="${page.adding.open}">${ADD_ICON}` +
    `<span><span class="words">Add appointment</span></span></button>${addPanel()}</span>` : '';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${add}${gear}</div>`;
}

// The message leaves by itself after a while, without drawing the page again.
let shownToast: Toast | null = null;
function leaveSoon(toast: Toast): void {
  shownToast = toast;
  if (typeof window === 'undefined') return;
  window.setTimeout(() => {
    if (page.toast !== toast) return;
    page.toast = null;
    document.querySelector('.sp-toast')?.remove();
  }, 9000);
}

// prepStart: the day number of the preparation's Monday.
export function prepPage(admin: boolean, prepStart: number, today: number, source: PrepSource): string {
  page.characters = source.characters.length ? source.characters : [NOBODY];
  if (!page.characters.some(one => one.id === page.current)) page.current = page.characters[0].id;
  for (const one of page.characters) {
    book.meet(one);
    const amounts = book.applicationOf(one.id).amounts;
    if (!amounts.tier) amounts.tier = one.topTier || 10;
  }
  const lists = allLists();
  if (page.phoneCard !== 'mine' && !book.sections().some(section => section.day === page.phoneCard)) page.phoneCard = 'mine';
  const toast = page.toast;
  if (toast && toast !== shownToast) leaveSoon(toast);
  return `<div class="sp-page lists-${lists.length}">${settingsPopup()}${announcement(prepStart, today)}${minePanel()}` +
    lists.map(({ section, title }) => listCard(section, title, admin, prepStart, lists.length)).join('') +
    (toast ? `<div class="sp-toast" role="status">${TICK}<span>${toast.words}</span>${toast.undo ? '<button type="button" data-prep="undo">Undo</button>' : ''}` +
      `${toast.more ? `<button type="button" data-prep="more">${toast.more.words}</button>` : ''}</div>` : '') + '</div>';
}

// ---- What the player does ----

const typedNumber = (text: string) => { const value = Number(text.replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(value) ? value : 0; };
// The points and the plans follow what is typed or picked, without drawing the page again.
function followAmounts(): void {
  const application = book.applicationOf(me().id);
  const set = (key: string, words: string) => {
    const where = document.querySelector<HTMLElement>(`.sp-mine [data-live="${key}"]`);
    if (where && where.innerHTML !== words) { where.innerHTML = words; where.classList.remove('bump'); void where.offsetWidth; where.classList.add('bump'); }
  };
  for (const section of book.sections()) {
    const outcome = section.outcome(application);
    set('points-' + section.day, number(outcome.points));
    application.plans.forEach((plan, index) => { if (outcome.upgrades.has(plan)) set('plan-' + index, planResult(outcome, plan)); });
    if (outcome.troops) set('troops', troopsResult(outcome));
  }
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    if (!input.closest?.('.sp-mine')) return;
    const application = book.applicationOf(me().id);
    if (input.dataset.comment !== undefined) { application.comment = input.value; return; }
    if (input.dataset.tier !== undefined) application.amounts.tier = Number(input.value);
    else if (input.dataset.amount) application.amounts[input.dataset.amount as AmountKey] = typedNumber(input.value);
    else return;
    followAmounts();
  });
}
// A plan's thing or level picked; true when the page draws again (the levels to pick from change).
export function prepChange(target: HTMLElement): boolean {
  const pick = target.closest<HTMLSelectElement>('select[data-plan]');
  if (!pick) return false;
  const [index, what] = (pick.dataset.plan as string).split('|');
  const plan = book.applicationOf(me().id).plans[Number(index)];
  const value = Number(pick.value);
  if (what === 'what') { plan.what = value; plan.from = 0; plan.to = UPGRADES[plan.buff][value].nextFrom(0); }
  else if (what === 'from') { plan.from = value; if (plan.to <= value) plan.to = UPGRADES[plan.buff][plan.what].nextFrom(value); }
  else plan.to = value;
  return true;
}

// A time just opened: once drawn, its pop-up is brought into view.
function showOpened(): void {
  if (typeof window !== 'undefined') window.setTimeout(() => document.querySelector('.sp-pop')?.scrollIntoView({ block: 'nearest' }), 30);
}

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button) {
    // A click beside an open time closes it.
    if (page.opened && !target.closest('.sp-pop')) { page.opened = ''; return !!target.closest('.sp-page') && !target.closest('input, select, label'); }
    return false;
  }
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  const list = rest[0] + '|' + rest[1], spot = Number(rest[2]);
  const toast = page.toast;
  page.toast = null;
  if (what !== 'open') page.opened = '';
  const name = (id: string) => escapeForPage(book.person(id)?.name ?? '');
  switch (what) {
    case 'undo': toast?.undo?.(); break;
    case 'more': toast?.more?.run(); break;
    case 'settings': page.settingsOpen = true; break;
    case 'close': page.settingsOpen = false; break;
    case 'day': book.days[rest[0] as BuffId] = rest[1] as Day; break;
    case 'vptraining': book.vpTraining = !book.vpTraining; break;
    case 'card': page.phoneCard = rest[0]; break;
    case 'account': page.current = rest[0]; break;
    case 'open': { const key = rest.join('|'); page.opened = page.opened === key ? '' : key; showOpened(); break; }
    case 'shut': break;
    case 'plan': {
      const buff = rest[0] as BuffId;
      book.applicationOf(me().id).plans.push({ buff, what: 0, from: 0, to: UPGRADES[buff][0].nextFrom(0) });
      break;
    }
    case 'unplan': book.applicationOf(me().id).plans.splice(Number(rest[0]), 1); break;
    case 'apply': {
      const undo = book.snapshot();
      book.apply(me().id, list, spot);
      page.toast = { words: `${name(me().id)} applied for ${spotText(spot)}`, undo };
      break;
    }
    case 'withdraw': {
      const undo = book.snapshot();
      book.withdraw(rest[3], list, spot);
      page.toast = { words: `${name(rest[3])} no longer applies for ${spotText(spot)}`, undo };
      break;
    }
    case 'move': {
      const [from, to] = [rest[3], rest[4]];
      const undo = book.snapshot();
      book.withdraw(from, list, spot);
      book.apply(to, list, spot);
      page.current = to;
      // What was filled in may belong to the other account too; it is said when that would replace something.
      const more = book.hasAmounts(from) ? { words: book.hasAmounts(to) ? `Replace what ${name(to)} has too` : 'Move what I filled in too',
        run: () => { book.moveAmounts(from, to); page.toast = { words: `Moved to ${name(to)}`, undo }; } } : undefined;
      page.toast = { words: `${spotText(spot)} moved to ${name(to)}`, undo, more };
      break;
    }
    case 'confirm': {
      const undo = book.snapshot();
      book.confirm(rest[3], list, spot);
      page.toast = { words: `${name(rest[3])} confirmed for ${spotText(spot)}`, undo };
      break;
    }
    case 'release': {
      const undo = book.snapshot();
      book.release(list, spot);
      page.toast = { words: `${spotText(spot)} is free again`, undo };
      break;
    }
    case 'add': page.adding = { open: !page.adding.open, title: '', list: '', missing: '' }; forgetPlayerSearch(ADD_SEARCH); break;
    case 'addclose': page.adding.open = false; forgetPlayerSearch(ADD_SEARCH); break;
    case 'addtitle': page.adding.title = rest[0] as Title; page.adding.list = ''; page.adding.missing = ''; break;
    case 'addlist': page.adding.list = rest.join('|'); page.adding.missing = ''; break;
    case 'addsave': {
      const player = playerSearchChoice(ADD_SEARCH);
      const time = document.querySelector<HTMLSelectElement>('[data-add-time]')?.value ?? '';
      page.adding.missing = !player ? 'Pick the player.' : !page.adding.list ? 'Pick the title and the day.' : time === '' ? 'Pick the time.' : '';
      if (page.adding.missing || !player) break;
      const undo = book.snapshot();
      if (!characterOf(player.id)) book.meet({ id: player.id, name: player.name, tag: player.alliance ?? '', avatar: player.avatar });
      book.confirm(player.id, page.adding.list, Number(time));
      page.toast = { words: `${escapeForPage(player.name)} added for ${spotText(Number(time))}`, undo };
      page.adding.open = false;
      forgetPlayerSearch(ADD_SEARCH);
      break;
    }
    default: return false;
  }
  return true;
}
