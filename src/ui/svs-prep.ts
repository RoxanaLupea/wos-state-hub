// SvS > Preparation: the title appointments of the preparation days (her, 23 Dec), from her old form ("SvS Appointments
// Form", saving to "1060_SVS Prep"). R4s set the day each buff is used (the gear); that gives the page its lists:
// Construction and Research may share a day, Training stays on its own.
// On a computer everything at once, no switch (her, 23 Dec: "There's enough space to display everything"): the buff days
// announced on a timeline as Tyrant's Overview, the player's application (her form's design, Save; once saved its values
// with Edit), then a list per buff day. A list is the title's spots as the game shows them: the time, the player once an
// R4 confirms him, the applications (a tap opens them with what each has and his points, the best first), Apply.
// On a phone the same cards one at a time, picked with the tabs.
// First build on the preview with made-up applications; nothing is saved yet.
import './svs-prep.css';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON } from './invite-row.ts';
import { imageUrl } from './event-icon.ts';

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
// Her form's notes, by section.
const NOTE_SPOTS = 'Pick one Preferred Time. Spots go to the highest amounts first, so also list a few Backup Times in case yours is taken.';
const NOTE_TRAINING = 'Pick one Preferred Time. Priority is given to high speedup amounts and those promoting a troop tier, so also list a ' +
  'few Backup Times in case yours is taken. If you don’t qualify for Minister of Education, Vice President is the backup - say so in the ' +
  'comment if you’d rather not be considered for it.';

// Points per item on the preparation days, from the guides (Out of Games, 23 Dec): a minute of speedups 30, a Fire
// Crystal 2,000, a Refined Fire Crystal 30,000, a Fire Crystal Shard 1,000.
const POINTS = { speedupMinute: 30, fireCrystal: 2000, refined: 30000, shard: 1000 };
// Training (her, 23 Dec): points per troop by tier, and the original seconds a troop takes (the same for infantry,
// lancers and marksmen), checked against her training screens at 296.20%.
const TROOP_POINTS: Record<number, number> = { 10: 60, 11: 75, 12: 94 };
const TROOP_SECONDS: Record<number, number> = { 1: 12, 2: 17, 3: 24, 4: 32, 5: 44, 6: 60, 7: 83, 8: 113, 9: 131, 10: 152, 11: 180, 12: 215 };
// The title's training buff: Minister of Education +50%, Vice President +10%.
const TITLE_TRAINING: Record<Title, number> = { moe: 0.5, vp: 0.1 };
// Normal training's tier until the player's top tier comes from his account.
const NORMAL_TIER = 11;

interface Amounts { constructionDays: number; researchDays: number; trainingDays: number; fireCrystals: number; refined: number;
  shards: number; trainingSpeed: number; toPromote: number; researchType: string; trainingType: string }
interface Applicant { id: string; name: string; playerId: string; tag: string; amounts: Amounts; spots: Partial<Record<Buff, number[]>> }

// Each buff is a kind of thing with its own amounts and points; a section is a day's buffs together, so Construction and
// Research on one day share one form part and one list (their Refined Fire Crystals asked once).
interface Field { key: keyof Amounts; icon: string; name: string; unit?: string; speedup?: boolean }
abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The amounts this buff asks for, in her form's order.
  abstract fields(): Field[];
  // The points those amounts make on its day, exact; only the total is rounded.
  abstract points(amounts: Amounts, title: Title): number;
  protected minutes(days: number): number { return days * 1440 * POINTS.speedupMinute; }
}
class ConstructionBuff extends BuffKind {
  readonly id = 'construction' as const;
  readonly name = 'Construction';
  fields(): Field[] {
    return [{ key: 'constructionDays', icon: 'form/speeds', name: 'Construction speedups', unit: 'days', speedup: true },
      { key: 'fireCrystals', icon: 'form/FC', name: 'Fire Crystals' },
      { key: 'refined', icon: 'form/RFC', name: 'Refined Fire Crystals' }];
  }
  // Refined counts each time it is used (her, 23 Dec): on a shared day it counts for Construction and for Research.
  points(a: Amounts): number {
    return this.minutes(a.constructionDays) + a.fireCrystals * POINTS.fireCrystal + a.refined * POINTS.refined;
  }
}
class ResearchBuff extends BuffKind {
  readonly id = 'research' as const;
  readonly name = 'Research';
  fields(): Field[] {
    return [{ key: 'researchDays', icon: 'form/speeds', name: 'Research speedups', unit: 'days', speedup: true },
      { key: 'shards', icon: 'form/FCS', name: 'Fire Crystal Shards' },
      { key: 'refined', icon: 'form/RFC', name: 'Refined Fire Crystals' }];
  }
  // Her form's rule: Shards with Helios or Exalted research, Refined for research only with Exalted.
  points(a: Amounts): number {
    return this.minutes(a.researchDays) + (a.researchType === 'Normal' ? 0 : a.shards * POINTS.shard) +
      (a.researchType === 'Exalted' ? a.refined * POINTS.refined : 0);
  }
}
class TrainingBuff extends BuffKind {
  readonly id = 'training' as const;
  readonly name = 'Training';
  fields(): Field[] {
    return [{ key: 'trainingDays', icon: 'form/speeds', name: 'Training speedups', unit: 'days', speedup: true },
      { key: 'trainingSpeed', icon: '', name: 'Training speed', unit: '%' },
      { key: 'toPromote', icon: '', name: 'Troops to promote' }];
  }
  // Troops, not speedups, make the points (her, 23 Dec). The time a troop takes is its original time divided by
  // 1 + training speed + the title's buff; promotions first, as many as the player has to promote, the rest of the
  // speedups train at the top tier. A promotion scores, and takes, the difference between the two tiers.
  points(a: Amounts, title: Title): number {
    const speed = 1 + a.trainingSpeed / 100 + TITLE_TRAINING[title];
    const seconds = a.trainingDays * 86400;
    const promote = a.trainingType.startsWith('Promote');
    const top = promote ? Number(a.trainingType.slice(-2)) : NORMAL_TIER;
    if (!promote) return seconds / (TROOP_SECONDS[top] / speed) * TROOP_POINTS[top];
    const promotionTime = (TROOP_SECONDS[top] - TROOP_SECONDS[top - 1]) / speed;
    const promoted = Math.min(a.toPromote, seconds / promotionTime);
    const trained = (seconds - promoted * promotionTime) / (TROOP_SECONDS[top] / speed);
    return promoted * (TROOP_POINTS[top] - TROOP_POINTS[top - 1]) + trained * TROOP_POINTS[top];
  }
}
const BUFF_KINDS: Record<Buff, BuffKind> = { construction: new ConstructionBuff(), research: new ResearchBuff(), training: new TrainingBuff() };

// One buff day: its buffs, the form part and the list they make.
class Section {
  constructor(readonly day: Day, readonly buffs: BuffKind[]) {}
  get key(): string { return this.buffs.map(buff => buff.id).join('-'); }
  get name(): string { return this.buffs.map(buff => buff.name).join(' & '); }
  has(buff: Buff): boolean { return this.buffs.some(one => one.id === buff); }
  // Training has its own title, with the Vice President for the overflow; the other buffs have the Vice President.
  get titles(): Title[] { return this.has('training') ? ['moe', 'vp'] : ['vp']; }
  get note(): string { return this.has('training') ? NOTE_TRAINING : NOTE_SPOTS; }
  // The amounts asked, each once, the speedups first.
  fields(): Field[] {
    const seen = new Set<keyof Amounts>();
    const all = this.buffs.flatMap(buff => buff.fields()).filter(field => !seen.has(field.key) && seen.add(field.key));
    return all.filter(field => field.speedup).concat(all.filter(field => !field.speedup));
  }
  points(amounts: Amounts, title: Title = this.titles[0]): number {
    return Math.round(this.buffs.reduce((sum, buff) => sum + buff.points(amounts, title), 0));
  }
  // The amounts her form asks for with the types picked: Shards with Helios or Exalted, Refined for research with Exalted
  // (Construction always uses it), troops to promote only when promoting.
  shownFields(amounts: Amounts): Field[] {
    return this.fields().filter(field => !(field.key === 'shards' && amounts.researchType === 'Normal') &&
      !(field.key === 'refined' && !this.has('construction') && amounts.researchType !== 'Exalted') &&
      !(field.key === 'toPromote' && !amounts.trainingType.startsWith('Promote')));
  }
  spotsOf(applicant: Applicant): number[] {
    return Array.from(new Set(this.buffs.flatMap(buff => applicant.spots[buff.id] ?? []))).sort((x, y) => x - y);
  }
  applicants(): Applicant[] { return SAMPLE.filter(one => this.spotsOf(one).length); }
  // The day's date: the preparation's first day is Monday.
  dayNumber(prepStart: number): number { return prepStart + DAY_OFFSET[this.day]; }
}

// Made-up applications, to see the page with people in it.
const SAMPLE: Applicant[] = [
  ['JumpMstr', '177097599', 'DVL', 210, 120, 260, 31000, 420, 2400, 'Helios', 'Promote T12', [24, 25], [], [28, 29]],
  ['BosS_Tiger', '147921859', 'DVL', 160, 140, 180, 22000, 300, 2100, 'Normal', 'Normal', [24, 26], [27], [30]],
  ['Zike', '217734859', 'DVL', 95, 60, 340, 12000, 150, 900, 'Exalted', 'Promote T12', [26], [26], [28, 29, 30]],
  ['HabibiTokemi', '219292764', 'TOP', 300, 220, 410, 45000, 610, 3900, 'Helios', 'Promote T11', [29, 30], [31], [33]],
  ['Jazz', '214966717', 'TOP', 75, 40, 120, 8000, 90, 600, 'Normal', 'Normal', [2], [], [2, 3]],
  ['Lordy', '171969415', 'DVL', 60, 30, 210, 6000, 70, 300, 'Normal', 'Promote T11', [], [], [40, 41]],
  ['Durzo', '179187861', 'DVL', 45, 50, 90, 9000, 110, 700, 'Exalted', 'Normal', [33, 34], [34], []],
  ['St¡tch', '274240133', 'DVL', 110, 80, 0, 14000, 160, 1200, 'Normal', 'Normal', [29], [29], []]
].map(([name, playerId, tag, c, r, t, fc, rfc, fcs, rtype, ttype, cs, rs, ts], index) => ({
  id: 'p' + index, name: name as string, playerId: playerId as string, tag: tag as string,
  amounts: { constructionDays: c as number, researchDays: r as number, trainingDays: t as number, fireCrystals: fc as number,
    refined: rfc as number, shards: fcs as number, trainingSpeed: 180 + index * 15, toPromote: 150000 + index * 20000,
    researchType: rtype as string, trainingType: ttype as string },
  spots: { construction: cs as number[], research: rs as number[], training: ts as number[] }
}));


const BLANK: Amounts = { constructionDays: 0, researchDays: 0, trainingDays: 0, fireCrystals: 0, refined: 0, shards: 0, trainingSpeed: 0,
  toPromote: 0, researchType: 'Helios', trainingType: 'Promote T12' };

// What the page keeps while it is open (nothing is saved yet).
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<section>|<title>|<spot>": the spot whose applications are shown
  thursdayTitle: 'moe' as Title,   // Training's title shown: Minister of Education, or Vice President for the overflow
  phoneCard: 'application' as string, // on a phone: which card shows
  confirmed: { 'construction-research|vp|2': 'p4' } as Record<string, string>,
  // The player's application: the form until he saves it, then its values with Edit (editing.md).
  mine: { amounts: { ...BLANK }, comments: {} as Record<string, string>, spots: {} as Record<string, number[]>, saved: false, editing: false }
};

function sections(): Section[] {
  const byDay = new Map<Day, BuffKind[]>();
  (['construction', 'research', 'training'] as Buff[]).forEach(buff => {
    const day = prep.days[buff];
    byDay.set(day, [...(byDay.get(day) ?? []), BUFF_KINDS[buff]]);
  });
  return (['mon', 'tue', 'thu'] as Day[]).filter(day => byDay.has(day)).map(day => new Section(day, byDay.get(day) as BuffKind[]));
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateOf = (day: number) => new Date(day * 86400000);
const shortPoints = (points: number) => points >= 1e6 ? (points / 1e6).toFixed(points >= 1e8 ? 0 : 1) + 'M' : Math.round(points / 1000) + 'K';
const shortAmount = (value: number) => value >= 10000 ? (value / 1000).toFixed(value >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : value.toLocaleString('en-US');
const amountText = (field: Field, value: number) => field.speedup ? value + 'd' : field.unit === '%' ? value + '%' : shortAmount(value);
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const itemPic = (field: Field, kind: string) => field.icon ? `<img class="${kind}" src="${ITEM(field.icon)}" alt="${field.name}" title="${field.name}">` : '';
const PERSON = '<svg class="sp-person" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5Z"/></svg>';
const ARROW = (way: 'left' | 'right') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${way === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';
// A card's head as a Tyrant column's: the name in spaced caps, its action at the right.
const head = (name: string, action = '') => `<h2 class="ts-colhead"><span>${name}</span>${action}</h2>`;

// A buff day announced, the timeline's card as she approved it (her, 23 Dec: "like this!"): the President's skills used
// that day (the state buffs, all State Chiefs, 24 hours), the title appointed and who applied. The cards (2 or 3, one per
// buff day) stand side by side at the top of the first column: no timeline, the date at the top of the card.
function buffCard(section: Section, prepStart: number, today: number): string {
  const day = section.dayNumber(prepStart);
  const date = dateOf(day);
  const title = section.titles[0];
  const skills = section.buffs.map(buff => SKILL[buff.id]).map(skill => `<div class="sp-skill"><img src="${ITEM(skill.picture)}" alt="">` +
    `<span><b>${skill.name}</b><i><em>${skill.value}</em> ${skill.speed}</i></span></div>`).join('');
  const boosts = TITLE_BUFFS[title].filter(([name]) => name === 'Capacity' || section.has(name.toLowerCase() as Buff));
  const confirmed = Object.keys(prep.confirmed).filter(key => key.startsWith(section.key + '|')).length;
  // The date first, the most important (her, 23 Dec: "with the date at the top, cause that's the most important").
  return `<div class="sp-buff-line"><section class="ts-phase${day === today ? ' ts-now' : ''}">` +
    `<div class="sp-buff-date"><b>${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}</b><span>24 h</span></div>` +
    `<h3>${section.name}</h3><div class="sp-skills">${skills}</div>` +
    `<div class="sp-skill sp-title-line"><img src="${ITEM(TITLE_PICTURE[title])}" alt=""><span><b>${TITLE_NAME[title]}</b>` +
    `<i>${boosts.map(([name, value]) => `<em>${value}</em> ${name}`).join(' · ')}</i></span></div>` +
    (section.has('training') ? `<div class="ts-sub">Vice President <b>+10%</b> Training for the overflow.</div>` : '') +
    `<div class="ts-sub"><b>${section.applicants().length}</b> applied · <b>${confirmed}</b> confirmed</div></section></div>`;
}

// The player's application, her form's layout (her, 23 Dec: "Everything was grouped together. The images for things were
// placed in a certain spot. The numbers were in a certain spot. I designed that on purpose"): a group per buff day with
// its title, the title's name and her note; the type first; each amount with its name above and its picture, the number
// and its unit on one line, side by side; the comment; the spots picked. Shown before applying, with Save; once saved,
// the same groups as values with Edit.
function applicationCard(): string {
  const a = prep.mine.amounts;
  const editing = !prep.mine.saved || prep.mine.editing;
  const action = editing
    ? `<button type="button" class="ts-action sp-save" data-prep="save">${TICK}Save</button>`
    : `<button type="button" class="ts-action" data-prep="edit">${PENCIL}Edit</button>`;
  const groups = sections().map(section => {
    const mine = section.titles.flatMap(title => prep.mine.spots[section.key + '|' + title] ?? []).sort((x, y) => x - y);
    const top = `<section class="sp-group"><h3 class="sp-group-title">${DAY_NAME[section.day]} · ${section.name}</h3>` +
      `<p class="sp-group-role">${section.titles.map(title => TITLE_NAME[title]).join(' / ')}</p>`;
    const spots = `<p class="sp-group-spots${mine.length ? ' has' : ''}">${mine.length ? mine.map(spotText).join(' · ') : 'No spot picked yet: Apply on a spot in the list.'}</p>`;
    const estimate = `<p class="sp-estimate">Estimated points <b>${section.points(a).toLocaleString('en-US')}</b></p>`;
    const comment = prep.mine.comments[section.key] ?? '';
    if (!editing) {
      const types = [section.has('research') ? a.researchType + ' research' : '', section.has('training') ? a.trainingType : ''].filter(Boolean).join(' · ');
      return top + (types ? `<p class="sp-type">${types}</p>` : '') +
        `<div class="sp-values">${section.shownFields(a).map(field => `<span class="sp-value">${itemPic(field, 'sp-value-pic')}` +
          `<b>${amountText(field, a[field.key] as number)}</b>${field.icon ? '' : `<i>${field.name}</i>`}</span>`).join('')}</div>` +
        (comment ? `<p class="sp-comment">${escapeForPage(comment)}</p>` : '') + estimate + spots + '</section>';
    }
    const picks = (kind: 'researchType' | 'trainingType', words: string[]) => `<div class="sp-field wide"><span class="sp-label">${kind === 'researchType' ? 'Research type' : 'Training type'}</span>` +
      `<div class="pick-words">${words.map(word => `<button type="button" class="pick-word${a[kind] === word ? ' on' : ''}" data-prep="type|${kind}|${word}">${word}</button>`).join('')}</div></div>`;
    const amounts = section.shownFields(a).map(field => `<label class="sp-field"><span class="sp-label">${field.name}</span>` +
      `<span class="sp-row">${itemPic(field, 'sp-pic-item')}<input class="text-input" inputmode="numeric" data-amount="${field.key}" value="${a[field.key] || ''}">` +
      `${field.unit ? `<i>${field.unit}</i>` : ''}</span></label>`).join('');
    return top + `<p class="sp-group-note">${section.note}</p>` +
      (section.has('research') ? picks('researchType', ['Normal', 'Helios', 'Exalted']) : '') +
      (section.has('training') ? picks('trainingType', ['Promote T11', 'Promote T12', 'Normal']) : '') +
      `<div class="sp-fields">${amounts}</div>` +
      `<label class="sp-field wide"><span class="sp-label">Comment</span><input class="text-input sp-comment-input" data-comment="${section.key}" value="${escapeForPage(comment)}"></label>` +
      estimate + spots + '</section>';
  }).join('');
  return head('Your application', action) + `<div class="sp-form">${groups}</div>`;
}

// A buff day's list: the day, the title as the game shows it, then its spots. A spot opens to who applied for it, what
// each has and his points, the best first as the recommendation; R4s confirm one, or add a player.
function listCard(section: Section, admin: boolean): string {
  const title: Title = section.has('training') ? prep.thursdayTitle : 'vp';
  const step = (way: 'left' | 'right') => section.titles.length > 1
    ? `<button type="button" class="sp-title-step" data-prep="title" aria-label="${TITLE_NAME[title === 'moe' ? 'vp' : 'moe']}">${ARROW(way)}</button>` : '<span></span>';
  const mineKey = section.key + '|' + title;
  const mine = prep.mine.spots[mineKey] ?? [];
  const ranked = (spot: number) => section.applicants().filter(one => section.spotsOf(one).includes(spot))
    .map(one => ({ one, points: section.points(one.amounts, title) })).sort((x, y) => y.points - x.points);
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${section.key}|${title}|${spot}`;
    // Training's overflow title takes no applications of its own: R4s move people there.
    const applications = title === 'vp' && section.has('training') ? [] : ranked(spot);
    const confirmed = SAMPLE.find(one => one.id === prep.confirmed[key]);
    const isMine = mine.includes(spot);
    const open = prep.opened === key;
    rows += `<div class="sp-spot${isMine ? ' mine' : ''}${open ? ' open' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}"><span class="sp-time">${spotText(spot)}</span>` +
      `<span class="sp-who">${confirmed ? `<b>${escapeForPage(confirmed.name)}</b>` : '<span class="sp-none">None</span>'}</span>` +
      `<span class="sp-count">${PERSON}${applications.length}</span></button>` +
      `<button type="button" class="${isMine ? 'sp-applied' : 'sp-apply'}" data-prep="apply|${mineKey}|${spot}">${isMine ? 'Applied' : 'Apply'}</button>`;
    if (open) {
      rows += `<div class="sp-applications">` + (applications.length ? applications.map(({ one, points }, index) => {
        const isConfirmed = prep.confirmed[key] === one.id;
        const has = section.shownFields(one.amounts).map(field => `<span>${itemPic(field, 'sp-has-pic')}${amountText(field, one.amounts[field.key] as number)}</span>`).join('');
        return `<div class="sp-application${isConfirmed ? ' confirmed' : ''}${index === 0 ? ' best' : ''}">` +
          `<span class="sp-app-name"><b>${escapeForPage(one.name)}</b><small class="sp-has">${has}</small></span>` +
          `<span class="sp-points"><b>${shortPoints(points)}</b>${index === 0 ? '<small>Recommended</small>' : ''}</span>` +
          (admin ? `<button type="button" class="sp-confirm${isConfirmed ? ' on' : ''}" data-prep="confirm|${key}|${isConfirmed ? '' : one.id}">${isConfirmed ? 'Confirmed' : 'Confirm'}</button>` : '') + '</div>';
      }).join('') : '<p class="sp-empty">No applications.</p>') +
        (admin ? `<button type="button" class="edit-button sp-add">${ADD_ICON}<span><span class="words">Add a player</span></span></button>` : '') + `</div>`;
    }
    rows += '</div>';
  }
  const confirmed = Object.keys(prep.confirmed).filter(one => one.startsWith(section.key + '|')).length;
  return head(DAY_NAME[section.day], `<span class="sp-count-line"><b>${section.applicants().length}</b> applied · <b>${confirmed}</b> confirmed</span>`) +
    `<div class="sp-title">${step('left')}<div class="sp-title-mid"><img class="sp-title-pic" src="${ITEM(TITLE_PICTURE[title])}" alt=""><div><b>${TITLE_NAME[title]}</b>` +
    `<span>${TITLE_BUFFS[title].map(([name, value]) => `${name} <em>${value}</em>`).join('<i>·</i>')}</span></div></div>${step('right')}</div>` +
    `<div class="sp-spots">${rows}</div>`;
}

// The R4s' settings: the day each buff is used. Construction and Research on the preparation's first two days,
// Training on Thursday.
function settingsPopup(): string {
  if (!prep.settingsOpen) return '';
  const row = (buff: Buff, days: Day[]) => `<div class="sp-set-row"><img class="sp-pic-item" src="${ITEM(SKILL[buff].picture)}" alt=""><b>${SKILL[buff].name}</b><div class="pick-words">` +
    days.map(day => `<button type="button" class="pick-word${prep.days[buff] === day ? ' on' : ''}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('') + '</div></div>';
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Settings">` +
    `<div class="sp-settings-head"><b>Settings</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    row('construction', ['mon', 'tue']) + row('research', ['mon', 'tue']) + row('training', ['thu']) + '</div>';
}

// The page's controls: on a phone the cards one at a time, as SvS Battle's (her, 10 Dec); for R4s the gear.
export function prepControls(admin: boolean): string {
  const cards = [['application', 'Application'], ...sections().map(section => [section.key, DAY_NAME[section.day]])];
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">` + cards.map(([key, word]) =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === key}" data-prep="card|${key}">${word}</button>`).join('') + '</div>';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${gear}</div>`;
}

// prepStart: the day number of the preparation's Monday. On a computer the first column holds the buff days' cards side by
// side at the top and the application under them (her, 23 Dec: "put the fucking cards at the top of the first column and
// the applications under them"); then a list per buff day.
export function prepPage(admin: boolean, prepStart: number, today: number): string {
  const list = sections();
  if (prep.phoneCard !== 'application' && !list.some(section => section.key === prep.phoneCard)) prep.phoneCard = 'application';
  const shown = (key: string) => prep.phoneCard === key ? ' shown' : '';
  return `<div class="sp-page lists-${list.length}">${settingsPopup()}` +
    `<div class="sp-first${shown('application')}"><div class="sp-buff-row">${list.map(section => buffCard(section, prepStart, today)).join('')}</div>` +
    `<div class="sp-card glass sp-mine">${applicationCard()}</div></div>` +
    list.map(section => `<div class="sp-card glass sp-day-card${shown(section.key)}">${listCard(section, admin)}</div>`).join('') + `</div>`;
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

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button) return false;
  keepTyped();
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; }
  else if (what === 'type') prep.mine.amounts[rest[0] as 'researchType' | 'trainingType'] = rest[1];
  else if (what === 'title') { prep.thursdayTitle = prep.thursdayTitle === 'moe' ? 'vp' : 'moe'; prep.opened = ''; }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];
  else if (what === 'apply') {
    // Apply picks the spot (again: takes it back); the amounts are in the application.
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    prep.mine.spots[key] = list.includes(spot) ? list.filter(one => one !== spot) : [...list, spot];
  } else if (what === 'save') { prep.mine.saved = true; prep.mine.editing = false; }
  else if (what === 'edit') prep.mine.editing = true;
  else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    if (rest[3]) prep.confirmed[key] = rest[3]; else delete prep.confirmed[key];
  } else return false;
  return true;
}
