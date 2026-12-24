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

// Points per item on the preparation days, from the guides (Out of Games, 23 Dec): a minute of speedups 30, a Fire
// Crystal 2,000, a Refined Fire Crystal 30,000, a Fire Crystal Shard 1,000.
const POINTS = { speedupMinute: 30, fireCrystal: 2000, refined: 30000, shard: 1000 };
// Training (her, 23 Dec): points per troop by tier, and the original seconds a troop takes (the same for infantry,
// lancers and marksmen), checked against her training screens at 296.20%.
const TROOP_POINTS: Record<number, number> = { 10: 60, 11: 75, 12: 94 };
const TROOP_SECONDS: Record<number, number> = { 1: 12, 2: 17, 3: 24, 4: 32, 5: 44, 6: 60, 7: 83, 8: 113, 9: 131, 10: 152, 11: 180, 12: 215 };
// The title's training buff: Minister of Education +50%, Vice President +10%.
const TITLE_TRAINING: Record<Title, number> = { moe: 0.5, vp: 0.1 };
// What the player does with his speedups on Training day (her, 23 Dec: "we only need to know if it's training or
// promotion or both"); his troops' tier comes from his account's game read, not from him.
const TRAINING_KINDS = ['Training', 'Promotion', 'Both'];

interface Amounts { constructionDays: number; researchDays: number; trainingDays: number; fireCrystals: number; refined: number;
  shards: number; trainingSpeed: number; toPromote: number; topTier: number; researchType: string; trainingType: string }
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
    return [{ key: 'constructionDays', icon: 'speedup-construction', name: 'Construction speedups', unit: 'days', speedup: true },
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
    return [{ key: 'researchDays', icon: 'speedup-research', name: 'Research speedups', unit: 'days', speedup: true },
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
    return [{ key: 'trainingDays', icon: 'speedup-training', name: 'Training speedups', unit: 'days', speedup: true },
      { key: 'trainingSpeed', icon: '', name: 'Training speed', unit: '%' },
      { key: 'toPromote', icon: '', name: 'Troops to promote' }];
  }
  // Troops, not speedups, make the points (her, 23 Dec). The time a troop takes is its original time divided by
  // 1 + training speed + the title's buff. Training: all the speedups train troops of his top tier. Promotion: troops of
  // the tier under it promoted to it, as many as he has to promote (a promotion scores, and takes, the difference between
  // the two tiers). Both: the promotions first, the rest of the speedups train. Not known (no tier read, or a tier without
  // points): NaN.
  points(a: Amounts, title: Title): number {
    const top = a.topTier;
    if (!TROOP_POINTS[top]) return NaN;
    const speed = 1 + a.trainingSpeed / 100 + TITLE_TRAINING[title];
    const seconds = a.trainingDays * 86400;
    const trainTime = TROOP_SECONDS[top] / speed;
    if (a.trainingType === 'Training') return seconds / trainTime * TROOP_POINTS[top];
    if (!TROOP_POINTS[top - 1]) return NaN;
    const promotionTime = (TROOP_SECONDS[top] - TROOP_SECONDS[top - 1]) / speed;
    const promoted = Math.min(a.toPromote, seconds / promotionTime);
    const trained = a.trainingType === 'Both' ? (seconds - promoted * promotionTime) / trainTime : 0;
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
      !(field.key === 'toPromote' && amounts.trainingType === 'Training'));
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
  ['JumpMstr', '177097599', 'DVL', 210, 120, 260, 31000, 420, 2400, 'Helios', 'Both', [24, 25], [], [28, 29]],
  ['BosS_Tiger', '147921859', 'DVL', 160, 140, 180, 22000, 300, 2100, 'Normal', 'Training', [24, 26], [27], [30]],
  ['Zike', '217734859', 'DVL', 95, 60, 340, 12000, 150, 900, 'Exalted', 'Both', [26], [26], [28, 29, 30]],
  ['HabibiTokemi', '219292764', 'TOP', 300, 220, 410, 45000, 610, 3900, 'Helios', 'Promotion', [29, 30], [31], [33]],
  ['Jazz', '214966717', 'TOP', 75, 40, 120, 8000, 90, 600, 'Normal', 'Training', [2], [], [2, 3]],
  ['Lordy', '171969415', 'DVL', 60, 30, 210, 6000, 70, 300, 'Normal', 'Both', [], [], [40, 41]],
  ['Durzo', '179187861', 'DVL', 45, 50, 90, 9000, 110, 700, 'Exalted', 'Training', [33, 34], [34], []],
  ['St¡tch', '274240133', 'DVL', 110, 80, 0, 14000, 160, 1200, 'Normal', 'Training', [29], [29], []]
].map(([name, playerId, tag, c, r, t, fc, rfc, fcs, rtype, ttype, cs, rs, ts], index) => ({
  id: 'p' + index, name: name as string, playerId: playerId as string, tag: tag as string,
  amounts: { constructionDays: c as number, researchDays: r as number, trainingDays: t as number, fireCrystals: fc as number,
    refined: rfc as number, shards: fcs as number, trainingSpeed: 180 + index * 15, toPromote: 150000 + index * 20000, topTier: index % 3 ? 11 : 12,
    researchType: rtype as string, trainingType: ttype as string },
  spots: { construction: cs as number[], research: rs as number[], training: ts as number[] }
}));


const BLANK: Amounts = { constructionDays: 0, researchDays: 0, trainingDays: 0, fireCrystals: 0, refined: 0, shards: 0, trainingSpeed: 0,
  toPromote: 0, topTier: 0, researchType: 'Helios', trainingType: 'Training' };

// What the page keeps while it is open (nothing is saved yet).
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<section>|<title>|<spot>": the spot whose applications are shown
  thursdayTitle: 'moe' as Title,   // Training's title shown: Minister of Education, or Vice President for the overflow
  phoneCard: '' as string,         // on a phone: which buff day shows
  confirmed: { 'construction-research|vp|2': 'p4' } as Record<string, string>,
  // The player's application.
  mine: { amounts: { ...BLANK }, comments: {} as Record<string, string>, spots: {} as Record<string, number[]>,
    saved: {} as Record<string, boolean> },
  // The guided path per buff day (her, 24 Dec: "guide you so you feel it out without having to find things"): 1 what you
  // will use, 2 your times, 3 check and send; sent: the application is with the R4s.
  step: {} as Record<string, number>,
  sent: {} as Record<string, boolean>,
  picked: '' as string,            // the spot just picked, drawn landing in the tray
  toast: null as null | { words: string; undo?: { key: string; was: string } },
  me: { name: 'You', tag: 'DVL' }
};
const stepOf = (key: string) => prep.step[key] ?? 1;

function sections(): Section[] {
  const byDay = new Map<Day, BuffKind[]>();
  (['construction', 'research', 'training'] as Buff[]).forEach(buff => {
    const day = prep.days[buff];
    byDay.set(day, [...(byDay.get(day) ?? []), BUFF_KINDS[buff]]);
  });
  return (['mon', 'tue', 'thu'] as Day[]).filter(day => byDay.has(day)).map(day => new Section(day, byDay.get(day) as BuffKind[]));
}

// The weekday written in full, in capitals (her, 23 Dec).
const FULL_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateOf = (day: number) => new Date(day * 86400000);
const shortPoints = (points: number) => !Number.isFinite(points) ? '—' : points >= 1e6 ? (points / 1e6).toFixed(points >= 1e8 ? 0 : 1) + 'M' : Math.round(points / 1000) + 'K';
const shortAmount = (value: number) => value >= 10000 ? (value / 1000).toFixed(value >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : value.toLocaleString('en-US');
const amountText = (field: Field, value: number) => field.speedup ? value + 'd' : field.unit === '%' ? value + '%' : shortAmount(value);
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const itemPic = (field: Field, kind: string) => field.icon ? `<img class="${kind}" src="${ITEM(field.icon)}" alt="${field.name}" title="${field.name}">` : '';
const ARROW = (way: 'left' | 'right') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${way === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// A card's head as a Tyrant column's: the name in spaced caps, a muted word after it, its action at the right.
const head = (name: string, action = '') => `<h2 class="ts-colhead"><span>${name}</span>${action}</h2>`;
const dateText = (day: number) => { const date = dateOf(day); return `${FULL_WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`.toUpperCase(); };
// The buffs a title gives that count on its day: the Vice President's Construction and Research on a construction and
// research day, his Training on Thursday; the Minister of Education's Training and Capacity.
const titleBuffs = (title: Title, section: Section) =>
  TITLE_BUFFS[title].filter(([name]) => name === 'Capacity' || section.has(name.toLowerCase() as Buff));

// A buff day's state buffs (her, 23 Dec: "let's keep the state buffs for the state buffs and the minister position to the
// minister positions"): the date, the most important, as the card's head; then the President's skills used that day (all
// State Chiefs, 24 hours), each with what it gives. Drawn as the page's other cards. The cards (2 or 3, one per buff
// day) stand side by side at the top of the first column, sharing its width.
function buffCard(section: Section, prepStart: number, today: number, index: number): string {
  const day = section.dayNumber(prepStart);
  // With three cards, narrower, Research Advancement is written Research (her, 23 Dec).
  const short = sections().length > 2;
  const skills = section.buffs.map(buff => SKILL[buff.id]).map(skill => `<div class="sp-skill"><img src="${ITEM(skill.picture)}" alt="">` +
    `<span><b>${short && skill.name === 'Research Advancement' ? 'Research' : skill.name}</b><i><em>${skill.value}</em> ${skill.speed}</i></span></div>`).join('');
  return `<section class="sp-card glass sp-buff${day === today ? ' now' : ''}${phoneShown(section)}" style="order:${index * 3}">` +
    head(dateText(day)) + `<div class="sp-skills">${skills}</div></section>`;
}

// The player's application for a buff day, a guided path (her, 24 Dec: "guide you so you feel it out without having to
// find things and look for them"; "It's poor design when you look at a thing and you wonder, do I have to do anything?").
// The steps show at the top, done ones ticked; each step says what to do, has one filled button to go on and an outlined
// one to go back. 1: the amounts (her form's fields, each saying what it means), the points counting live. 2: the times,
// picked on the list, which opens up for it; the picks land in a tray. 3: everything to check, the comment, Send. Once sent,
// the card is the player's status: waiting with his rank on each spot, or confirmed with the countdown.
const HELP: Partial<Record<keyof Amounts, string>> = {
  constructionDays: 'Days of construction speedups you will use', researchDays: 'Days of research speedups you will use',
  fireCrystals: 'Fire Crystals you will spend on buildings', refined: 'Refined Fire Crystals you will spend',
  shards: 'Shards for Helios or Exalted research', trainingDays: 'Days of training speedups you will use',
  trainingSpeed: 'Your training speed, from Bonus Overview', toPromote: 'Troops of the tier below that you can promote'
};
const STEP_NAMES = ['What you will use', 'Your times', 'Check and send'];
function mySpots(section: Section): number[] {
  return section.titles.flatMap(title => prep.mine.spots[section.key + '|' + title] ?? []).sort((x, y) => x - y);
}
// The player's rank on a spot: 1 + those who applied there with more points.
function myRank(section: Section, spot: number): number {
  const mine = section.points(prep.mine.amounts);
  return 1 + section.applicants().filter(one => section.spotsOf(one).includes(spot) && section.points(one.amounts) > mine).length;
}
const pointsText = (points: number) => Number.isFinite(points) && points > 0 ? points.toLocaleString('en-US') : '0';
function applicationCard(section: Section, index: number, prepStart: number): string {
  const a = prep.mine.amounts;
  const key = section.key;
  const step = stepOf(key);
  const spots = mySpots(section);
  const points = section.points(a);
  const card = (inner: string) => `<div class="sp-card glass sp-mine${phoneShown(section)}" data-section="${key}" style="order:${index * 3 + 1}">` +
    `<h3 class="sp-ttl">${DAY_NAME[section.day]} – ${section.name}</h3><p class="sp-role">${section.titles.map(title => TITLE_NAME[title]).join(' / ')}</p>${inner}</div>`;
  if (prep.sent[key]) {
    const mineConfirmed = Object.entries(prep.confirmed).find(([spotKey, id]) => spotKey.startsWith(key + '|') && id === 'me');
    if (mineConfirmed) {
      const spot = Number(mineConfirmed[0].split('|')[2]);
      const startsIn = (section.dayNumber(prepStart) * 1440 + spot * 30) - Math.floor(Date.now() / 60000);
      const wait = startsIn > 0 ? `in ${Math.floor(startsIn / 1440)} days ${Math.floor(startsIn % 1440 / 60)} h` : 'now';
      return card(`<div class="sp-state conf">${TICK}<div><small>Your spot is confirmed</small><b>${DAY_NAME[section.day]} ${spotText(spot)} UTC</b><span>Starts ${wait}. Be online with your speedups ready.</span></div></div>` +
        `<button type="button" class="sp-btn sp-wide" data-prep="edit|${key}">Change my application</button>`);
    }
    return card(`<div class="sp-state wait"><div><small>Sent · waiting for the R4s</small><b>${pointsText(points)} points</b>` +
      `<span>The R4s give each spot to the most points. Where you stand now:</span></div></div>` +
      `<div class="sp-ranks">${spots.map(spot => `<div><span>${spotText(spot)}</span><b>#${myRank(section, spot)}</b></div>`).join('')}</div>` +
      `<button type="button" class="sp-btn sp-wide" data-prep="edit|${key}">Change my application</button>`);
  }
  const bar = `<ol class="sp-steps">${STEP_NAMES.map((name, i) => `<li class="${i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''}"><i>${i + 1 < step ? TICK : i + 1}</i><span>${name}</span></li>`).join('')}</ol>`;
  const live = `<p class="sp-live">Estimated points <b>${pointsText(points)}</b></p>`;
  let body = '';
  if (step === 1) {
    const pills = (kind: 'researchType' | 'trainingType', label: string, words: string[], help: string) => `<div class="sp-f wide"><span class="sp-l">${label}</span>` +
      `<div class="sp-seg" role="radiogroup">${words.map(word => `<button type="button" role="radio" aria-checked="${a[kind] === word}" class="sp-seg-btn${a[kind] === word ? ' on' : ''}" data-prep="type|${kind}|${word}">${word}</button>`).join('')}</div>` +
      `<span class="sp-help">${help}</span></div>`;
    const fields = section.shownFields(a);
    const amounts = fields.map((field, i) => `<label class="sp-f${fields.length % 2 && i === fields.length - 1 ? ' wide' : ''}"><span class="sp-l">${field.name}</span>` +
      `<span class="sp-row">${itemPic(field, 'sp-pic-item')}<span class="sp-group-in${field.unit ? ' unit' : ''}"><input class="text-input" inputmode="numeric" placeholder="0" data-amount="${field.key}" value="${a[field.key] || ''}">` +
      `${field.unit ? `<span class="sp-addon">${field.unit}</span>` : ''}</span></span><span class="sp-help">${HELP[field.key] ?? ''}</span></label>`).join('');
    const tier = a.topTier ? `Your troops: <b>T${a.topTier}</b>, from your account` : 'Your troops’ tier comes from your account once it is read';
    body = `<p class="sp-note">How much will you use on ${DAY_NAME[section.day]}? The R4s give spots to the most points first.</p><div class="sp-grid">` +
      (section.has('research') ? pills('researchType', 'Research type', ['Normal', 'Helios', 'Exalted'], 'Helios and Exalted also use Shards; Exalted uses Refined') : '') +
      (section.has('training') ? pills('trainingType', 'Speedups for', TRAINING_KINDS, tier) : '') + amounts + `</div>` + live +
      `<div class="sp-nav"><span></span><button type="button" class="sp-save" data-prep="next|${key}">Next: pick your times ${ARROW('right')}</button></div>`;
  } else if (step === 2) {
    body = `<p class="sp-note">Tap <b>Apply</b> on the spots you can be online for in the ${DAY_NAME[section.day]} list. Pick 2 or 3, so you have a backup if one goes to someone with more points.</p>` +
      `<div class="sp-tray${spots.length ? '' : ' empty'}">${spots.length ? spots.map(spot => `<button type="button" class="sp-chip${prep.picked === key + '|' + spot ? ' land' : ''}" data-prep="unpick|${key}|${spot}">${spotText(spot)}<i>×</i></button>`).join('') : '<em>No spots yet: use Apply in the list</em>'}</div>` + live +
      `<div class="sp-nav"><button type="button" class="sp-btn" data-prep="back|${key}">${ARROW('left')}Back</button>` +
      `<button type="button" class="sp-save" data-prep="next|${key}"${spots.length ? '' : ' disabled'}>Next: check and send ${ARROW('right')}</button></div>`;
  } else {
    // Only what he filled in; nothing at 0.
    const has = section.shownFields(a).filter(field => (a[field.key] as number) > 0).map(field => `<span class="sp-value">${itemPic(field, 'sp-value-pic')}<b>${amountText(field, a[field.key] as number)}</b>${field.icon ? '' : `<i>${field.name}</i>`}</span>`).join('');
    const types = [section.has('research') ? a.researchType + ' research' : '', section.has('training') ? a.trainingType : ''].filter(Boolean).join(' · ');
    body = `<div class="sp-review"><div><span class="sp-l">You will use</span>${types ? `<p class="sp-type">${types}</p>` : ''}<div class="sp-values">${has}</div></div>` +
      `<div><span class="sp-l">Your spots</span><div class="sp-tray">${spots.map(spot => `<span class="sp-chip">${spotText(spot)}</span>`).join('')}</div></div>` +
      `<div class="sp-big-points"><span>Estimated points</span><b>${pointsText(points)}</b></div>` +
      `<label class="sp-f wide"><span class="sp-l">Comment for the R4s <small>(optional)</small></span><input class="text-input" data-comment="${key}" value="${escapeForPage(prep.mine.comments[key] ?? '')}"></label></div>` +
      `<div class="sp-nav"><button type="button" class="sp-btn" data-prep="back|${key}">${ARROW('left')}Back</button>` +
      `<button type="button" class="sp-save" data-prep="send|${key}">${TICK}Send application</button></div>`;
  }
  return card(bar + `<div class="sp-step-body" data-step="${step}">${body}</div>`);
}

// Who applied on a buff day, the player too once he has sent his application.
interface Entry { id: string; name: string; tag: string; amounts: Amounts; spots: number[] }
function entries(section: Section, title: Title): Entry[] {
  const list: Entry[] = section.applicants().map(one => ({ id: one.id, name: one.name, tag: one.tag, amounts: one.amounts, spots: section.spotsOf(one) }));
  if (prep.sent[section.key]) list.push({ id: 'me', name: prep.me.name, tag: prep.me.tag, amounts: prep.mine.amounts, spots: prep.mine.spots[section.key + '|' + title] ?? [] });
  return list;
}

// A buff day's list, as the game's appointments (her screenshots): one header with the title, its buffs that day, the day,
// applied and confirmed; then its 48 half-hour spots. Under the header a line says what to do now: fill in step 1 first,
// or Apply on 2 or 3 spots (only then do the Apply buttons show, with where the player would rank), or that it is sent.
// For R4s, a queue instead: how many are placed, the best player not placed yet with the times he asked for; a tap on one
// confirms him there, with Undo. A spot with applicants opens to them, the best first, with Confirm for R4s.
function listCard(section: Section, admin: boolean, index: number, prepStart: number): string {
  const title: Title = section.has('training') ? prep.thursdayTitle : 'vp';
  const step = (way: 'left' | 'right') => section.titles.length > 1
    ? `<button type="button" class="sp-title-step" data-prep="title" aria-label="${TITLE_NAME[title === 'moe' ? 'vp' : 'moe']}">${ARROW(way)}</button>` : '';
  const mineKey = section.key + '|' + title;
  const mine = prep.mine.spots[mineKey] ?? [];
  const picking = stepOf(section.key) === 2 && !prep.sent[section.key];
  const all = entries(section, title);
  const overflow = title === 'vp' && section.has('training');
  const ranked = (spot: number) => overflow ? [] : all.filter(one => one.spots.includes(spot))
    .map(one => ({ one, points: section.points(one.amounts, title) })).sort((x, y) => y.points - x.points);
  const placedIds = new Set(Object.entries(prep.confirmed).filter(([spotKey]) => spotKey.startsWith(section.key + '|')).map(([, id]) => id));
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${section.key}|${title}|${spot}`;
    const applications = ranked(spot);
    const confirmed = all.find(one => one.id === prep.confirmed[key]);
    const isMine = mine.includes(spot);
    const open = prep.opened === key;
    const state = confirmed ? ' taken' : applications.length ? ' asked' : '';
    const who = confirmed ? `${TICK}<b>${escapeForPage(confirmed.name)}</b><small>${confirmed.tag}</small>` : '';
    const badge = applications.length ? `<span class="sp-badge">${applications.length} applied</span>` : '';
    const opens = applications.length || confirmed;
    // Picking: Apply on each free spot, with where the player would rank there; otherwise only his own spots are marked.
    // Where the player would stand, only where others applied (an empty spot would be his).
    const rank = picking && !confirmed && !isMine && applications.length ? `<span class="sp-rank">you’d be #${myRank(section, spot)} of ${applications.length + 1}</span>` : '';
    const action = picking && !confirmed
      ? `<button type="button" class="sp-btn${isMine ? ' on' : ''}" data-prep="apply|${mineKey}|${spot}">${isMine ? TICK + 'Applied' : 'Apply'}</button>`
      : isMine ? `<span class="sp-mark">${TICK}Yours</span>` : '<span></span>';
    rows += `<div class="sp-spot${state}${isMine ? ' mine' : ''}${open ? ' open' : ''}${prep.picked === section.key + '|' + spot ? ' land' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}"${opens ? '' : ' disabled'}>` +
      `<span class="sp-time">${spotText(spot)}</span><span class="sp-who">${who}${rank}</span>${badge}${opens ? `<span class="sp-chev">${ARROW('right')}</span>` : '<span></span>'}</button>` + action;
    if (open) {
      rows += `<div class="sp-applications">` + applications.map(({ one, points }, place) => {
        const isConfirmed = prep.confirmed[key] === one.id;
        const has = section.shownFields(one.amounts).map(field => `<span>${itemPic(field, 'sp-has-pic')}${amountText(field, one.amounts[field.key] as number)}</span>`).join('');
        return `<div class="sp-application${isConfirmed ? ' confirmed' : ''}${one.id === 'me' ? ' me' : ''}">` +
          `<span class="sp-app-name"><b>${escapeForPage(one.name)}</b><small>${one.tag}</small>${place === 0 && applications.length > 1 ? '<em class="sp-best">Best</em>' : ''}</span>` +
          `<span class="sp-points">${shortPoints(points)}<small>points</small></span>` +
          (admin ? `<button type="button" class="sp-btn${isConfirmed ? ' on' : ''}" data-prep="confirm|${key}|${isConfirmed ? '' : one.id}">${isConfirmed ? TICK + 'Confirmed' : 'Confirm'}</button>` : '') +
          `<span class="sp-has">${has}</span></div>`;
      }).join('') +
        (admin ? `<button type="button" class="edit-button sp-add">${ADD_ICON}<span><span class="words">Add a player</span></span></button>` : '') + `</div>`;
    }
    rows += '</div>';
  }
  // What to do now, under the header.
  let guide = '';
  if (admin && !overflow) {
    const waiting = all.filter(one => !placedIds.has(one.id)).map(one => ({ one, points: section.points(one.amounts, title) })).sort((x, y) => y.points - x.points);
    const total = all.length, placed = total - waiting.length;
    const next = waiting[0];
    guide = `<div class="sp-queue"><div class="sp-progress"><span><b>${placed}</b> of ${total} placed</span><i style="--done:${total ? placed / total * 100 : 0}%"></i></div>` +
      (next ? `<div class="sp-next"><small>Next to place · best not placed</small><div><b>${escapeForPage(next.one.name)}</b> <span>${next.one.tag}</span><strong>${shortPoints(next.points)}</strong></div>` +
        `<div class="sp-next-times">${next.one.spots.map(spot => {
          const taken = prep.confirmed[`${section.key}|${title}|${spot}`];
          return `<button type="button" class="sp-btn${taken ? ' gone' : ''}" data-prep="confirm|${section.key}|${title}|${spot}|${next.one.id}"${taken ? ' disabled' : ''}>${spotText(spot)}</button>`;
        }).join('')}<span class="sp-help">Tap a time to confirm ${escapeForPage(next.one.name)} there</span></div></div>` : '<div class="sp-next done">Everyone who applied is placed.</div>') + '</div>';
  } else if (!prep.sent[section.key]) {
    guide = picking
      ? `<div class="sp-guide go"><b>Step 2</b> Tap <b>Apply</b> on 2 or 3 spots you can be online for.</div>`
      : `<div class="sp-guide"><b>Step 1 first</b> Fill in what you will use, then you can apply for spots here.</div>`;
  }
  return `<div class="sp-card glass sp-day-card${phoneShown(section)}${picking ? ' picking' : ''}" style="order:${index * 3 + 2}">` +
    `<div class="sp-head${section.titles.length > 1 ? ' steps' : ''}">${step('left')}<img class="sp-head-pic" src="${ITEM(TITLE_PICTURE[title])}" alt="">` +
    `<div class="sp-head-title"><b>${TITLE_NAME[title]}</b><span>${titleBuffs(title, section).map(([name, value]) => `<span>${name} <em>${value}</em></span>`).join(' <i>·</i> ')}</span></div>` +
    `<div class="sp-head-day"><b>${dateText(section.dayNumber(prepStart))}</b><span><em>${all.length}</em> applied · <em>${placedIds.size}</em> confirmed</span></div>${step('right')}</div>` +
    guide + `<div class="sp-spots">${rows}</div></div>`;
}

// The R4s' settings: the day each buff is used. Construction and Research on the preparation's first two days, Training
// on Thursday (not a choice, so just said).
function settingsPopup(): string {
  if (!prep.settingsOpen) return '';
  const row = (buff: Buff, days: Day[]) => `<div class="sp-set-row"><img class="sp-pic-item" src="${ITEM(SKILL[buff].picture)}" alt=""><b>${SKILL[buff].name}</b>` +
    (days.length > 1 ? `<div class="pick-words">` + days.map(day => `<button type="button" class="pick-word${prep.days[buff] === day ? ' on' : ''}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('') + '</div>'
      : `<span class="sp-set-fixed">${DAY_NAME[days[0]]}</span>`) + '</div>';
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Settings">` +
    `<div class="sp-settings-head"><b>Settings</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    row('construction', ['mon', 'tue']) + row('research', ['mon', 'tue']) + row('training', ['thu']) + '</div>';
}

// On a phone a buff day at a time: its buffs, the player's application, its list (her: phone first).
const phoneShown = (section: Section) => prep.phoneCard === section.key ? ' shown' : '';

// The page's controls: on a phone the buff days' tabs, as SvS Battle's (her, 10 Dec); for R4s the gear.
export function prepControls(admin: boolean): string {
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">` + sections().map(section =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === section.key}" data-prep="card|${section.key}">${DAY_NAME[section.day]}</button>`).join('') + '</div>';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${gear}</div>`;
}

// prepStart: the day number of the preparation's Monday; topTier: the person's highest troop tier, 0 until read.
// On a computer the first column holds the buff days' cards side by side and the application under them (her, 23 Dec);
// then a list per buff day. On a phone the same cards, a buff day at a time.
export function prepPage(admin: boolean, prepStart: number, today: number, topTier = 0): string {
  prep.mine.amounts.topTier = topTier;
  const list = sections();
  if (!list.some(section => section.key === prep.phoneCard)) prep.phoneCard = list[0].key;
  return `<div class="sp-page lists-${list.length}">${settingsPopup()}` +
    `<div class="sp-first"><div class="sp-buff-row">${list.map((section, index) => buffCard(section, prepStart, today, index)).join('')}</div>` +
    `<div class="sp-forms">${list.map((section, index) => applicationCard(section, index, prepStart)).join('')}</div></div>` +
    list.map((section, index) => listCard(section, admin, index, prepStart)).join('') +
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

// Typing an amount: the points count live, without drawing the page again.
if (typeof document !== 'undefined') document.addEventListener('input', event => {
  const card = (event.target as HTMLElement).closest<HTMLElement>('.sp-mine');
  if (!card) return;
  keepTyped();
  const section = sections().find(one => one.key === card.dataset.section);
  const out = card.querySelector<HTMLElement>('.sp-live b');
  if (!section || !out) return;
  out.textContent = pointsText(section.points(prep.mine.amounts));
  out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump');
});

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button) return false;
  keepTyped();
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  prep.picked = '';
  if (what !== 'undo') prep.toast = null;
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; }
  else if (what === 'type') {
    prep.mine.amounts[rest[0] as 'researchType' | 'trainingType'] = rest[1];
    sections().filter(section => section.has(rest[0] === 'researchType' ? 'research' : 'training')).forEach(section => { prep.mine.saved[section.key] = false; });
  }
  else if (what === 'title') { prep.thursdayTitle = prep.thursdayTitle === 'moe' ? 'vp' : 'moe'; prep.opened = ''; }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];
  else if (what === 'apply') {
    // Apply picks the spot (again: takes it back); it lands in the step's tray.
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    const adding = !list.includes(spot);
    prep.mine.spots[key] = adding ? [...list, spot] : list.filter(one => one !== spot);
    if (adding) prep.picked = rest[0] + '|' + spot;
  } else if (what === 'unpick') {
    Object.keys(prep.mine.spots).filter(key => key.startsWith(rest[0] + '|')).forEach(key => { prep.mine.spots[key] = prep.mine.spots[key].filter(one => one !== Number(rest[1])); });
  } else if (what === 'next') prep.step[rest[0]] = stepOf(rest[0]) + 1;
  else if (what === 'back') prep.step[rest[0]] = Math.max(1, stepOf(rest[0]) - 1);
  else if (what === 'send') { prep.sent[rest[0]] = true; prep.toast = { words: 'Application sent. The R4s will confirm your spot.' }; }
  else if (what === 'edit') { prep.sent[rest[0]] = false; prep.step[rest[0]] = 1; }
  else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    const was = prep.confirmed[key] ?? '';
    if (rest[3]) prep.confirmed[key] = rest[3]; else delete prep.confirmed[key];
    const name = rest[3] === 'me' ? prep.me.name : SAMPLE.find(one => one.id === rest[3])?.name;
    prep.toast = rest[3] ? { words: `${escapeForPage(name ?? '')} confirmed for ${spotText(Number(rest[2]))}`, undo: { key, was } } : null;
  } else if (what === 'undo') {
    if (prep.toast?.undo) { if (prep.toast.undo.was) prep.confirmed[prep.toast.undo.key] = prep.toast.undo.was; else delete prep.confirmed[prep.toast.undo.key]; }
    prep.toast = null;
  } else return false;
  return true;
}
