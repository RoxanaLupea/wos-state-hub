// SvS > Preparation: the title appointments of the preparation days (her, 23 Dec), from her old form ("SvS Appointments
// Form", saving to "1060_SVS Prep"). R4s set the day each buff is used (the gear); that gives the page its lists:
// Construction and Research may share a day, Training stays on its own.
// On a computer, as SvS Battle sits on the grid: who applied and what they have on the left (6 columns), then a list
// per buff day (5 columns each), each a card that scrolls on its own. A list is the title's spots as the game shows
// them: the time, the player once an R4 confirms him, the applications (a tap opens them), Apply. Apply opens the form
// (her form's design) on the left, with Cancel and Save; the lists stay on the right.
// First build on the preview with made-up applications; nothing is saved yet.
import './svs-prep.css';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON } from './invite-row.ts';
import { imageUrl } from './event-icon.ts';

const ITEM = (name: string) => imageUrl('items/' + name);

type Buff = 'construction' | 'research' | 'training';
type Day = 'mon' | 'tue' | 'thu';
type Title = 'vp' | 'moe';

const DAY_NAME: Record<Day, string> = { mon: 'Monday', tue: 'Tuesday', thu: 'Thursday' };
const TITLE_NAME: Record<Title, string> = { vp: 'Vice President', moe: 'Minister of Education' };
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

interface Amounts { constructionDays: number; researchDays: number; trainingDays: number; fireCrystals: number; refined: number;
  shards: number; researchType: string; trainingType: string }
interface Applicant { id: string; name: string; playerId: string; tag: string; amounts: Amounts; spots: Partial<Record<Buff, number[]>> }

// Each buff is a kind of thing with its own amounts and points; a section is a day's buffs together, so Construction and
// Research on one day share one form part and one list (their Refined Fire Crystals asked once).
interface Field { key: keyof Amounts; icon: string; colour: string; name: string; unit?: string; short: string }
abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The amounts this buff asks for, in her form's order.
  abstract fields(): Field[];
  // The points those amounts make on its day; an amount another buff of the day already counted is not counted again.
  abstract points(amounts: Amounts, counted: Set<keyof Amounts>): number;
  protected minutes(days: number): number { return days * 1440 * POINTS.speedupMinute; }
  protected once(counted: Set<keyof Amounts>, key: keyof Amounts, value: number): number {
    if (counted.has(key)) return 0;
    counted.add(key);
    return value;
  }
}
class ConstructionBuff extends BuffKind {
  readonly id = 'construction' as const;
  readonly name = 'Construction';
  fields(): Field[] {
    return [{ key: 'constructionDays', icon: 'speedup-construction', colour: 'blue', name: 'Construction speedups', unit: 'days', short: 'Constr.' },
      { key: 'fireCrystals', icon: 'fire-crystals', colour: 'orange', name: 'Fire Crystals', short: 'FC' },
      { key: 'refined', icon: 'refined-fire-crystal', colour: 'orange', name: 'Refined Fire Crystals', short: 'RFC' }];
  }
  points(a: Amounts, counted: Set<keyof Amounts>): number {
    return this.minutes(a.constructionDays) + this.once(counted, 'fireCrystals', a.fireCrystals * POINTS.fireCrystal) +
      this.once(counted, 'refined', a.refined * POINTS.refined);
  }
}
class ResearchBuff extends BuffKind {
  readonly id = 'research' as const;
  readonly name = 'Research';
  fields(): Field[] {
    return [{ key: 'researchDays', icon: 'speedup-research', colour: 'blue', name: 'Research speedups', unit: 'days', short: 'Research' },
      { key: 'shards', icon: 'fire-crystal-shard', colour: 'orange', name: 'Fire Crystal Shards', short: 'FCS' },
      { key: 'refined', icon: 'refined-fire-crystal', colour: 'orange', name: 'Refined Fire Crystals', short: 'RFC' }];
  }
  points(a: Amounts, counted: Set<keyof Amounts>): number {
    return this.minutes(a.researchDays) + this.once(counted, 'shards', a.shards * POINTS.shard) +
      this.once(counted, 'refined', a.refined * POINTS.refined);
  }
}
class TrainingBuff extends BuffKind {
  readonly id = 'training' as const;
  readonly name = 'Training';
  fields(): Field[] {
    return [{ key: 'trainingDays', icon: 'speedup-training', colour: 'blue', name: 'Training speedups', unit: 'days', short: 'Training' }];
  }
  points(a: Amounts): number { return this.minutes(a.trainingDays); }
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
    return all.filter(field => field.unit).concat(all.filter(field => !field.unit));
  }
  points(applicant: Applicant): number {
    const counted = new Set<keyof Amounts>();
    return this.buffs.reduce((sum, buff) => sum + buff.points(applicant.amounts, counted), 0);
  }
  spotsOf(applicant: Applicant): number[] {
    return Array.from(new Set(this.buffs.flatMap(buff => applicant.spots[buff.id] ?? []))).sort((x, y) => x - y);
  }
  applicants(): Applicant[] { return SAMPLE.filter(one => this.spotsOf(one).length); }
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
    refined: rfc as number, shards: fcs as number, researchType: rtype as string, trainingType: ttype as string },
  spots: { construction: cs as number[], research: rs as number[], training: ts as number[] }
}));

// What the page keeps while it is open (nothing is saved yet).
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  left: 'form' as 'form' | 'applied', // the left card: the player's application, or who applied
  opened: '' as string,            // "<section>|<title>|<spot>": the spot whose applications are shown
  thursdayTitle: 'moe' as Title,   // Training's title shown: Minister of Education, or Vice President for the overflow
  phoneCard: 'applications' as string, // on a phone: which card shows
  confirmed: { 'construction-research|vp|2': 'p4' } as Record<string, string>,
  mine: { research: 'Helios', training: 'Promote T12', spots: {} as Record<string, number[]> }
};

function sections(): Section[] {
  const byDay = new Map<Day, BuffKind[]>();
  (['construction', 'research', 'training'] as Buff[]).forEach(buff => {
    const day = prep.days[buff];
    byDay.set(day, [...(byDay.get(day) ?? []), BUFF_KINDS[buff]]);
  });
  return (['mon', 'tue', 'thu'] as Day[]).filter(day => byDay.has(day)).map(day => new Section(day, byDay.get(day) as BuffKind[]));
}

const shortPoints = (points: number) => points >= 1e6 ? (points / 1e6).toFixed(points >= 1e8 ? 0 : 1) + 'M' : Math.round(points / 1000) + 'K';
const shortAmount = (value: number) => value >= 10000 ? (value / 1000).toFixed(value >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : value.toLocaleString('en-US');
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
const pic = (name: string, kind = 'att-pic') => `<span class="${kind}">${escapeForPage(Array.from(name)[0] ?? '?')}</span>`;
const tile = (icon: string, colour: string) => `<span class="reward-tile tile-${colour}"><img src="${ITEM(icon)}" alt=""></span>`;
// Her title pictures replace these (she sends them).
const titleLogo = (title: Title) => `<span class="sp-title-logo" aria-hidden="true">${title === 'vp' ? 'VP' : 'ME'}</span>`;
const PERSON = '<svg class="sp-person" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5Z"/></svg>';
const ARROW = (way: 'left' | 'right') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${way === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const TICK = '<svg class="edit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// Who applied and what they have: a part per section, one line per player as Attendance's rows, the best first.
function applicationsCard(): string {
  return `<div class="work-page inv inset att sp-who-applied">` + sections().map(section => {
    const fields = section.fields();
    const rows = section.applicants().map(one => ({ one, points: section.points(one) })).sort((x, y) => y.points - x.points);
    // The amounts' heads are their game pictures, named on hover.
    const head = `<div class="att-row att-head" style="--sp-cols:${fields.length}"><span></span><span class="att-player-head">Player</span>` +
      fields.map(field => `<span class="sp-head-pic" title="${field.name}"><img src="${ITEM(field.icon)}" alt="${field.name}"></span>`).join('') + '<span>Points</span></div>';
    return `<section class="sp-part"><h3 class="sp-part-title">${DAY_NAME[section.day]} <span>${section.name}</span></h3><div class="att-list">${head}<div class="att-rows">` +
      (rows.length ? rows.map(({ one, points }, index) => `<div class="att-row${index < 3 ? ' best' : ''}" style="--sp-cols:${fields.length}">` +
        pic(one.name) + `<span class="att-who"><b>${escapeForPage(one.name)}</b><i>${escapeForPage(one.tag)} · ${escapeForPage(one.playerId)}</i></span>` +
        fields.map(field => `<span class="sp-amt">${field.unit ? one.amounts[field.key] + 'd' : shortAmount(one.amounts[field.key] as number)}</span>`).join('') +
        `<span class="sp-pts">${shortPoints(points)}</span></div>`).join('') : '<p class="empty">No one has applied yet.</p>') +
      `</div></div></section>`;
  }).join('') + '</div>';
}

// The application form, her form's layout (her, 23 Dec: "Everything was grouped together. The images for things were
// placed in a certain spot. The numbers were in a certain spot. I designed that on purpose"): a group per day with its
// title, the title's name and her note; the type first; each amount with its name above and its picture, the number and
// its unit on one line, side by side where they fit. It shows whether or not the player has applied yet.
function formPart(): string {
  return sections().map(section => {
    const picks = (kind: 'research' | 'training', words: string[]) => `<div class="sp-field wide"><span class="sp-label">${kind === 'research' ? 'Research type' : 'Training type'}</span>` +
      `<div class="pick-words">${words.map(word => `<button type="button" class="pick-word${prep.mine[kind] === word ? ' on' : ''}" data-prep="type|${kind}|${word}">${word}</button>`).join('')}</div></div>`;
    // Her form's rule: Shards with Helios or Exalted research, Refined for research with Exalted (Construction always
    // uses it, so on a shared day it stays).
    const shown = section.fields().filter(field => !(field.key === 'shards' && prep.mine.research === 'Normal') &&
      !(field.key === 'refined' && !section.has('construction') && prep.mine.research !== 'Exalted'));
    const amounts = shown.map(field => `<label class="sp-field"><span class="sp-label">${field.name}</span>` +
      `<span class="sp-row">${tile(field.icon, field.colour)}<input class="text-input" inputmode="numeric">${field.unit ? `<i>${field.unit}</i>` : ''}</span></label>`).join('');
    const mine = section.titles.flatMap(title => prep.mine.spots[section.key + '|' + title] ?? []).sort((x, y) => x - y);
    return `<section class="sp-group"><h3 class="sp-group-title">${DAY_NAME[section.day]} · ${section.name}</h3>` +
      `<p class="sp-group-role">${section.titles.map(title => TITLE_NAME[title]).join(' / ')}</p><p class="sp-group-note">${section.note}</p>` +
      (section.has('research') ? picks('research', ['Normal', 'Helios', 'Exalted']) : '') +
      (section.has('training') ? picks('training', ['Promote T11', 'Promote T12', 'Normal']) : '') +
      `<div class="sp-fields">${amounts}</div>` +
      `<label class="sp-field wide"><span class="sp-label">Comment</span><input class="text-input"></label>` +
      `<p class="sp-group-spots${mine.length ? ' has' : ''}">${mine.length ? mine.map(spotText).join(' · ') : 'No spot picked yet: Apply on a spot in the list.'}</p></section>`;
  }).join('');
}
function leftCard(): string {
  const showing = prep.left;
  const switcher = `<div class="sp-left-head"><div class="work-choices">` +
    [['form', 'Your application'], ['applied', 'Who applied']].map(([key, word]) =>
      `<button type="button" class="work-choice${showing === key ? ' on' : ''}" data-prep="left|${key}" data-label="${word}"><span>${word}</span></button>`).join('') +
    `</div>${showing === 'form' ? `<span class="form-actions"><button type="button" class="edit-button sp-save" data-prep="save">${TICK}<span><span class="words">Save</span></span></button></span>` : ''}</div>`;
  return switcher + (showing === 'form' ? `<div class="sp-form">${formPart()}</div>` : applicationsCard());
}

// A buff day's list: the day and its buffs, the title as the game shows it, then its spots.
function listCard(section: Section, admin: boolean): string {
  const title: Title = section.has('training') ? prep.thursdayTitle : 'vp';
  const step = (way: 'left' | 'right') => section.titles.length > 1
    ? `<button type="button" class="sp-title-step" data-prep="title" aria-label="${TITLE_NAME[title === 'moe' ? 'vp' : 'moe']}">${ARROW(way)}</button>` : '<span></span>';
  const mineKey = section.key + '|' + title;
  const mine = prep.mine.spots[mineKey] ?? [];
  const ranked = (spot: number) => section.applicants().filter(one => section.spotsOf(one).includes(spot))
    .map(one => ({ one, points: section.points(one) })).sort((x, y) => y.points - x.points);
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
      `<span class="sp-who">${confirmed ? `${pic(confirmed.name, 'sp-pic')}<b>${escapeForPage(confirmed.name)}</b>` : '<span class="sp-none">None</span>'}</span>` +
      `<span class="sp-count">${PERSON}${applications.length}</span></button>` +
      `<button type="button" class="${isMine ? 'sp-applied' : 'sp-apply'}" data-prep="apply|${mineKey}|${spot}">${isMine ? 'Applied' : 'Apply'}</button>`;
    if (open) {
      rows += `<div class="sp-applications">` + (applications.length ? applications.map(({ one, points }) => {
        const isConfirmed = prep.confirmed[key] === one.id;
        const others = section.spotsOf(one).filter(other => other !== spot);
        return `<div class="sp-application${isConfirmed ? ' confirmed' : ''}">${pic(one.name, 'sp-pic')}` +
          `<span class="sp-app-name"><b>${escapeForPage(one.name)}</b><small>${others.length ? 'Also ' + others.map(clock).join(', ') : 'Only this spot'}</small></span>` +
          `<span class="sp-points">${shortPoints(points)}</span>` +
          (admin ? `<button type="button" class="sp-confirm${isConfirmed ? ' on' : ''}" data-prep="confirm|${key}|${isConfirmed ? '' : one.id}">${isConfirmed ? 'Confirmed' : 'Confirm'}</button>` : '') + '</div>';
      }).join('') : '<p class="sp-empty">No applications.</p>') +
        (admin ? `<button type="button" class="edit-button sp-add">${ADD_ICON}<span><span class="words">Add a player</span></span></button>` : '') + `</div>`;
    }
    rows += '</div>';
  }
  return `<div class="sp-list"><div class="sp-list-head"><span class="sp-list-day">${DAY_NAME[section.day]}</span><span class="sp-list-buffs">${section.name}</span></div>` +
    `<div class="sp-title">${step('left')}<div class="sp-title-mid">${titleLogo(title)}<div><b>${TITLE_NAME[title]}</b>` +
    `<span>${TITLE_BUFFS[title].map(([name, value]) => `${name} <em>${value}</em>`).join('<i>·</i>')}</span></div></div>${step('right')}</div>` +
    `<div class="sp-spots">${rows}</div></div>`;
}

// The R4s' settings: the day each buff is used. Construction and Research on the preparation's first two days,
// Training on Thursday.
function settingsPopup(): string {
  if (!prep.settingsOpen) return '';
  const row = (buff: Buff, days: Day[]) => `<div class="sp-set-row">${tile('speedup-' + buff, 'blue')}<b>${BUFF_KINDS[buff].name}</b><div class="pick-words">` +
    days.map(day => `<button type="button" class="pick-word${prep.days[buff] === day ? ' on' : ''}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('') + '</div></div>';
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Settings">` +
    `<div class="sp-settings-head"><b>Buffs</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    row('construction', ['mon', 'tue']) + row('research', ['mon', 'tue']) + row('training', ['thu']) + '</div>';
}

// The page's controls: on a phone the cards one at a time, as SvS Battle's (her, 10 Dec); for R4s the gear.
export function prepControls(admin: boolean): string {
  const cards = [['applications', 'Application'], ...sections().map(section => [section.key, DAY_NAME[section.day]])];
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">` + cards.map(([key, word]) =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === key}" data-prep="card|${key}">${word}</button>`).join('') + '</div>';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${gear}</div>`;
}

export function prepPage(admin: boolean): string {
  const list = sections();
  if (prep.phoneCard !== 'applications' && !list.some(section => section.key === prep.phoneCard)) prep.phoneCard = 'applications';
  const card = (key: string, kind: string, inner: string) => `<div class="sp-card glass ${kind}${prep.phoneCard === key ? ' shown' : ''}">${inner}</div>`;
  return `<div class="sp-page lists-${list.length}">${settingsPopup()}` +
    card('applications', 'sp-left', leftCard()) +
    list.map(section => card(section.key, 'sp-day-card', listCard(section, admin))).join('') + `</div>`;
}

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button) return false;
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; }
  else if (what === 'type') prep.mine[rest[0] as 'research' | 'training'] = rest[1];
  else if (what === 'title') { prep.thursdayTitle = prep.thursdayTitle === 'moe' ? 'vp' : 'moe'; prep.opened = ''; }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];
  else if (what === 'apply') {
    // Apply picks the spot (again: takes it back); the amounts are in the form on the left.
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    prep.mine.spots[key] = list.includes(spot) ? list.filter(one => one !== spot) : [...list, spot];
  } else if (what === 'left') prep.left = rest[0] as 'form' | 'applied';
  else if (what === 'save') { /* nothing is saved yet: the first build */ }
  else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    if (rest[3]) prep.confirmed[key] = rest[3]; else delete prep.confirmed[key];
  } else return false;
  return true;
}
