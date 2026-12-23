// SvS > Preparation: the title appointments of the preparation days (her, 23 Dec), from her old form ("SvS Appointments
// Form", saving to "1060_SVS Prep"). Admins set the day each buff is used (the gear); that gives the form its sections:
// Construction and Research may share a day, Training stays on its own. Each section is one panel: what the player has,
// then the title's spots as in the game (half-hour spots in UTC, the applications, Apply). A spot shows a player only once
// an admin confirms him; until then it holds applications, opened with a tap. Under the panels, for admins, every
// application with its amounts and the points they make, the best first.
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
export type PrepApplyMode = 'spots' | 'window';

const DAY_NAME: Record<Day, string> = { mon: 'Monday', tue: 'Tuesday', thu: 'Thursday' };
const BUFF_NAME: Record<Buff, string> = { construction: 'Construction', research: 'Research', training: 'Training' };
const TITLE_NAME: Record<Title, string> = { vp: 'Vice President', moe: 'Minister of Education' };
const TITLE_BUFFS: Record<Title, [string, string][]> = {
  vp: [['Construction Speed', '+10%'], ['Research Speed', '+10%'], ['Training Speed', '+10%']],
  moe: [['Training Speed', '+50%'], ['Training Capacity', '+200']]
};

// Points per item on the preparation days, from the guides (Out of Games, 23 Dec): a minute of speedups 30, a Fire
// Crystal 2,000, a Refined Fire Crystal 30,000, a Fire Crystal Shard 1,000.
const POINTS = { speedupMinute: 30, fireCrystal: 2000, refined: 30000, shard: 1000 };

interface Amounts { constructionDays: number; researchDays: number; trainingDays: number; fireCrystals: number; refined: number;
  shards: number; researchType: string; trainingType: string }
interface Applicant { id: string; name: string; tag: string; amounts: Amounts; spots: Partial<Record<Buff, number[]>> }

// Made-up applications, to see the page with people in it.
const SAMPLE: Applicant[] = [
  ['JumpMstr', 'DVL', 210, 120, 260, 31000, 420, 2400, 'Helios', 'Promote T12', [24, 25], [], [28, 29]],
  ['BosS_Tiger', 'DVL', 160, 140, 180, 22000, 300, 2100, 'Normal', 'Normal', [24, 26], [27], [30]],
  ['Zike', 'DVL', 95, 60, 340, 12000, 150, 900, 'Exalted', 'Promote T12', [26], [26], [28, 29, 30]],
  ['HabibiTokemi', 'TOP', 300, 220, 410, 45000, 610, 3900, 'Helios', 'Promote T11', [29, 30], [31], [33]],
  ['Jazz', 'TOP', 75, 40, 120, 8000, 90, 600, 'Normal', 'Normal', [2], [], [2, 3]],
  ['DVL Baby', 'DVL', 130, 95, 150, 19000, 240, 1500, 'Helios', 'Normal', [28], [33], []],
  ['Lordy', 'DVL', 60, 30, 210, 6000, 70, 300, 'Normal', 'Promote T11', [], [], [40, 41]],
  ['Durzo', 'DVL', 45, 50, 90, 9000, 110, 700, 'Exalted', 'Normal', [33, 34], [34], []],
  ['Stitch', 'DVL', 110, 80, 0, 14000, 160, 1200, 'Normal', 'Normal', [29], [29], []],
  ['Cathybaby', 'DVL', 0, 0, 280, 0, 0, 0, 'Normal', 'Promote T12', [], [], [29, 31]]
].map(([name, tag, c, r, t, fc, rfc, fcs, rtype, ttype, cs, rs, ts], index) => ({
  id: 'p' + index, name: name as string, tag: tag as string,
  amounts: { constructionDays: c as number, researchDays: r as number, trainingDays: t as number, fireCrystals: fc as number,
    refined: rfc as number, shards: fcs as number, researchType: rtype as string, trainingType: ttype as string },
  spots: { construction: cs as number[], research: rs as number[], training: ts as number[] }
}));

// What the page keeps while it is open (nothing is saved yet).
const prep = {
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<section>|<title>|<spot>": the spot whose applications are shown
  thursdayTitle: 'moe' as Title,  // Training's title shown: Minister of Education, or Vice President for the overflow
  quickApply: '' as string,        // the section whose Quick Apply is open
  confirmed: {} as Record<string, string>,   // "<section>|<title>|<spot>" -> applicant id
  mine: { research: 'Helios', training: 'Promote T12', spots: {} as Record<string, number[]>,
    window: {} as Record<string, [number, number]>, preferred: {} as Record<string, number> }
};

// Each buff is a kind of thing with its own amounts and points; a section is a day's buffs together, so Construction and
// Research on one day share one form and one list (their Refined Fire Crystals asked once).
interface Field { key: keyof Amounts; icon: string; colour: string; name: string; unit?: string; sample: string }
abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The amounts this buff asks for, in the order the form shows them.
  abstract fields(): Field[];
  // The points those amounts make on its day (minus what another buff of the day already counts).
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
    return [{ key: 'constructionDays', icon: 'speedup-construction', colour: 'blue', name: 'Construction', unit: 'days', sample: '182' },
      { key: 'fireCrystals', icon: 'fire-crystals', colour: 'orange', name: 'Fire Crystals', sample: '24,600' },
      { key: 'refined', icon: 'refined-fire-crystal', colour: 'orange', name: 'Refined', sample: '310' }];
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
    return [{ key: 'researchDays', icon: 'speedup-research', colour: 'blue', name: 'Research', unit: 'days', sample: '95' },
      { key: 'shards', icon: 'fire-crystal-shard', colour: 'orange', name: 'Shards', sample: '1,850' },
      { key: 'refined', icon: 'refined-fire-crystal', colour: 'orange', name: 'Refined', sample: '310' }];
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
    return [{ key: 'trainingDays', icon: 'speedup-training', colour: 'blue', name: 'Training', unit: 'days', sample: '240' }];
  }
  points(a: Amounts): number { return this.minutes(a.trainingDays); }
}
const BUFF_KINDS: Record<Buff, BuffKind> = { construction: new ConstructionBuff(), research: new ResearchBuff(), training: new TrainingBuff() };

// One day's panel: its buffs, the form they make, and the title boards.
class Section {
  constructor(readonly day: Day, readonly buffs: BuffKind[]) {}
  get key(): string { return this.buffs.map(buff => buff.id).join('-'); }
  has(buff: Buff): boolean { return this.buffs.some(one => one.id === buff); }
  // Training has its own title, with the Vice President for the overflow; the other buffs the Vice President.
  get titles(): Title[] { return this.has('training') ? ['moe', 'vp'] : ['vp']; }
  // The amounts asked, each once: Refined Fire Crystals once when Construction and Research share the day.
  fields(): Field[] {
    const seen = new Set<keyof Amounts>();
    const all = this.buffs.flatMap(buff => buff.fields()).filter(field => !seen.has(field.key) && seen.add(field.key));
    // Speedups first, then the materials.
    return all.filter(field => field.unit).concat(all.filter(field => !field.unit));
  }
  points(applicant: Applicant): number {
    const counted = new Set<keyof Amounts>();
    return this.buffs.reduce((sum, buff) => sum + buff.points(applicant.amounts, counted), 0);
  }
}

// The panels, in the order of the days. Construction and Research on one day make one panel.
function sections(): Section[] {
  const byDay = new Map<Day, BuffKind[]>();
  (['construction', 'research', 'training'] as Buff[]).forEach(buff => {
    const day = prep.days[buff];
    byDay.set(day, [...(byDay.get(day) ?? []), BUFF_KINDS[buff]]);
  });
  return (['mon', 'tue', 'thu'] as Day[]).filter(day => byDay.has(day)).map(day => new Section(day, byDay.get(day) as BuffKind[]));
}

const pointsFor = (applicant: Applicant, section: Section) => section.points(applicant);
function appliedFor(applicant: Applicant, section: Section): number[] {
  return Array.from(new Set(section.buffs.flatMap(buff => applicant.spots[buff.id] ?? []))).sort((x, y) => x - y);
}
const shortPoints = (points: number) => points >= 1e6 ? (points / 1e6).toFixed(points >= 1e7 ? 0 : 1) + 'M' : Math.round(points / 1000) + 'K';
const clock = (spot: number) => String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
const spotText = (spot: number) => clock(spot) + '–' + (spot === 47 ? '24:00' : clock(spot + 1));

function tile(icon: string, colour: string): string {
  return `<span class="reward-tile tile-${colour}"><img src="${ITEM(icon)}" alt=""></span>`;
}
function titleLogo(title: Title): string {
  // Her title pictures replace these (she sends them).
  return `<span class="sp-title-logo" aria-hidden="true">${title === 'vp' ? 'VP' : 'ME'}</span>`;
}

// What the player has, as her form asked it, made compact: the type first, then each amount under its game picture.
function formPart(section: Section): string {
  const amount = (icon: string, colour: string, name: string, value: string, unit = '') =>
    `<label class="sp-amount">${tile(icon, colour)}<span class="sp-amount-name">${name}</span>` +
    `<span class="sp-field"><input class="text-input" inputmode="numeric" value="${value}" aria-label="${name}">${unit ? `<i>${unit}</i>` : ''}</span></label>`;
  const picks = (kind: 'research' | 'training', words: string[]) => `<div class="pick-words sp-picks">` +
    words.map(word => `<button type="button" class="pick-word${prep.mine[kind] === word ? ' on' : ''}" data-prep="type|${kind}|${word}">${word}</button>`).join('') + '</div>';
  const parts: string[] = [];
  if (section.has('research')) parts.push(picks('research', ['Normal', 'Helios', 'Exalted']));
  if (section.has('training')) parts.push(picks('training', ['Promote T11', 'Promote T12', 'Normal']));
  const amounts = section.fields().map(field => amount(field.icon, field.colour, field.name, field.sample, field.unit));
  return `<div class="sp-form">${parts.join('')}<div class="sp-amounts">${amounts.join('')}</div>` +
    `<input class="text-input sp-comment" placeholder="Comment" aria-label="Comment"></div>`;
}

const PERSON = '<svg class="sp-person" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5Z"/></svg>';
const CHEVRON = '<svg class="sp-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const ARROW = (way: 'left' | 'right') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${way === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const pic = (name: string) => `<i class="sp-pic">${escapeForPage(Array.from(name)[0] ?? '?')}</i>`;

// The title's spots, as the game draws them. A tap on a spot opens its applications, ranked by points; admins confirm one,
// or add a player who applied elsewhere.
function spotsPart(section: Section, title: Title, mode: PrepApplyMode, admin: boolean): string {
  const ranked = (spot: number) => SAMPLE.filter(one => appliedFor(one, section).includes(spot))
    .map(one => ({ one, points: pointsFor(one, section) })).sort((x, y) => y.points - x.points);
  const mineKey = section.key + '|' + title;
  const mine = prep.mine.spots[mineKey] ?? [];
  const window = prep.mine.window[mineKey];
  const preferred = prep.mine.preferred[mineKey];
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${section.key}|${title}|${spot}`;
    // Training's overflow title takes no applications of its own: admins move people there.
    const applications = title === 'vp' && section.has('training') ? [] : ranked(spot);
    const confirmedId = prep.confirmed[key];
    const confirmed = SAMPLE.find(one => one.id === confirmedId);
    const isMine = mode === 'spots' ? mine.includes(spot) : preferred === spot;
    const inWindow = mode === 'window' && window && spot >= window[0] && spot < window[1];
    const open = prep.opened === key;
    const action = mode === 'spots'
      ? (isMine ? `<button type="button" class="sp-applied" data-prep="apply|${mineKey}|${spot}">Applied</button>`
        : `<button type="button" class="sp-apply" data-prep="apply|${mineKey}|${spot}">Apply</button>`)
      : (isMine ? `<button type="button" class="sp-applied" data-prep="prefer|${mineKey}|${spot}">Preferred</button>`
        : `<button type="button" class="sp-apply" data-prep="prefer|${mineKey}|${spot}">Prefer</button>`);
    rows += `<div class="sp-spot${isMine ? ' mine' : ''}${inWindow ? ' in-window' : ''}${open ? ' open' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}">` +
      `<span class="sp-time">${spotText(spot)}</span>` +
      `<span class="sp-who">${confirmed ? `${pic(confirmed.name)}<b>${escapeForPage(confirmed.name)}</b>` : '<span class="sp-none">None</span>'}</span>` +
      `<span class="sp-count">${PERSON}${applications.length}</span>${applications.length || admin ? CHEVRON : '<span></span>'}</button>${action}`;
    if (open) {
      rows += `<div class="sp-applications">` + (applications.length ? applications.map(({ one, points }, index) =>
        `<div class="sp-application${confirmedId === one.id ? ' confirmed' : ''}">${pic(one.name)}` +
        `<span class="sp-app-name"><b>[${escapeForPage(one.tag)}]${escapeForPage(one.name)}</b>` +
        `<small>${appliedFor(one, section).length > 1 ? 'Also ' + appliedFor(one, section).filter(other => other !== spot).map(clock).join(', ') : 'Only this spot'}</small></span>` +
        `<span class="sp-points">${shortPoints(points)}${index === 0 ? '<em>Best</em>' : ''}</span>` +
        (admin ? (confirmedId === one.id ? `<button type="button" class="sp-confirm on" data-prep="confirm|${key}|">Confirmed</button>`
          : `<button type="button" class="sp-confirm" data-prep="confirm|${key}|${one.id}">Confirm</button>`) : '') + '</div>').join('')
        : '<p class="sp-empty">No applications.</p>') +
        (admin ? `<button type="button" class="edit-button sp-add">${ADD_ICON}<span><span class="words">Add a player</span></span></button>` : '') +
        `</div>`;
    }
    rows += '</div>';
  }
  const quick = mode === 'spots' ? (prep.quickApply === mineKey
    ? `<div class="sp-quick-open"><span>From</span><select class="text-input">${Array.from({ length: 48 }, (_, spot) => `<option${spot === 28 ? ' selected' : ''}>${clock(spot)}</option>`).join('')}</select>` +
      `<span>to</span><select class="text-input">${Array.from({ length: 48 }, (_, spot) => `<option${spot === 33 ? ' selected' : ''}>${spot === 47 ? '24:00' : clock(spot + 1)}</option>`).join('')}</select>` +
      `<button type="button" class="sp-apply" data-prep="quickdo|${mineKey}">Apply</button></div>`
    : `<button type="button" class="sp-quick" data-prep="quick|${mineKey}">Quick Apply</button>`) : '';
  const windowPart = mode === 'window' ? windowSlider(mineKey) : '';
  return `${windowPart}<div class="sp-spots">${rows}</div>${quick}`;
}

// The time window they can do, over the buff's day in half hours (the availability question's slider, made for 24 h).
function windowSlider(mineKey: string): string {
  const [from, to] = prep.mine.window[mineKey] ?? [24, 34];
  const left = (from / 48) * 100;
  const width = ((to - from) / 48) * 100;
  return `<div class="sp-window"><div class="sp-window-times"><b>${clock(from)}</b><span>to</span><b>${to === 48 ? '24:00' : clock(to)}</b><small>UTC</small></div>` +
    `<div class="sp-window-track"><span class="sp-window-fill" style="left:${left}%;width:${width}%"></span>` +
    `<span class="sp-window-handle" style="left:${left}%"></span><span class="sp-window-handle" style="left:${left + width}%"></span></div>` +
    `<div class="sp-window-hours"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>`;
}

function panel(section: Section, mode: PrepApplyMode, admin: boolean): string {
  const title: Title = section.has('training') ? prep.thursdayTitle : 'vp';
  const switcher = section.titles.length > 1
    ? `<button type="button" class="sp-title-step" data-prep="title" aria-label="Other title">${ARROW('left')}</button>` : '';
  const switcherRight = section.titles.length > 1
    ? `<button type="button" class="sp-title-step" data-prep="title" aria-label="Other title">${ARROW('right')}</button>` : '';
  return `<section class="sp-panel glass">` +
    `<header class="sp-head"><span class="sp-day">${DAY_NAME[section.day]}</span>` +
    `<span class="sp-buffs">${section.buffs.map(buff => buff.name).join(' & ')}</span></header>` +
    formPart(section) +
    `<div class="sp-title">${switcher}<div class="sp-title-mid">${titleLogo(title)}<div><b>${TITLE_NAME[title]}</b>` +
    `<span>${TITLE_BUFFS[title].map(([name, value]) => `${name} <em>${value}</em>`).join(' · ')}</span></div></div>${switcherRight}</div>` +
    spotsPart(section, title, mode, admin) + `</section>`;
}

// For admins, the spreadsheet part: one row per player and position, their amounts and points, the best first.
function applicationsTable(): string {
  return sections().map(section => {
    const rows = SAMPLE.filter(one => appliedFor(one, section).length)
      .map(one => ({ one, points: pointsFor(one, section) })).sort((x, y) => y.points - x.points);
    if (!rows.length) return '';
    const columns: [string, (a: Amounts) => string][] = [];
    if (section.has('construction')) columns.push(['Constr.', a => a.constructionDays + 'd'], ['FC', a => a.fireCrystals.toLocaleString('en-US')]);
    if (section.has('research')) columns.push(['Research', a => a.researchDays + 'd'], ['Shards', a => a.shards.toLocaleString('en-US')], ['Type', a => a.researchType]);
    if (section.has('construction') || section.has('research')) columns.push(['Refined', a => String(a.refined)]);
    if (section.has('training')) columns.push(['Training', a => a.trainingDays + 'd'], ['Type', a => a.trainingType]);
    return `<div class="sp-table-part"><h3 class="sp-part-title">${DAY_NAME[section.day]} · ${section.buffs.map(buff => buff.name).join(' & ')}</h3>` +
      `<div class="sp-table-scroll"><table class="sp-table"><thead><tr><th></th><th>Player</th>${columns.map(([name]) => `<th>${name}</th>`).join('')}<th>Points</th><th>Spots</th></tr></thead><tbody>` +
      rows.map(({ one, points }, index) => `<tr${index < 3 ? ' class="best"' : ''}><td class="sp-rank">${index + 1}</td>` +
        `<td class="sp-player">${pic(one.name)}<span><b>${escapeForPage(one.name)}</b><small>${escapeForPage(one.tag)}</small></span></td>` +
        columns.map(([, value]) => `<td>${escapeForPage(value(one.amounts))}</td>`).join('') +
        `<td class="sp-pts">${shortPoints(points)}</td><td class="sp-spots-cell">${appliedFor(one, section).map(clock).join(' ')}</td></tr>`).join('') +
      `</tbody></table></div></div>`;
  }).join('');
}

// The admins' settings: the day each buff is used. Construction and Research on the preparation's first two days,
// Training on Thursday.
function settingsPopup(): string {
  if (!prep.settingsOpen) return '';
  const row = (buff: Buff, days: Day[]) => `<div class="sp-set-row">${tile('speedup-' + buff, 'blue')}<b>${BUFF_NAME[buff]}</b><div class="pick-words">` +
    days.map(day => `<button type="button" class="pick-word${prep.days[buff] === day ? ' on' : ''}" data-prep="day|${buff}|${day}">${DAY_NAME[day]}</button>`).join('') + '</div></div>';
  return `<div class="sp-backdrop" data-prep="close"></div><div class="sp-settings" role="dialog" aria-label="Buff days">` +
    `<div class="sp-settings-head"><b>Buff days</b><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    row('construction', ['mon', 'tue']) + row('research', ['mon', 'tue']) + row('training', ['thu']) + '</div>';
}

// The gear, on the page's controls row, for admins.
export function prepControls(admin: boolean): string {
  return admin ? `<button type="button" class="edit-button sp-gear" data-prep="settings" aria-label="Buff days">${GEAR}<span><span class="words">Buff days</span></span></button>` : '';
}

export function prepPage(mode: PrepApplyMode, admin: boolean): string {
  const list = sections();
  return `<div class="sp-page">${settingsPopup()}<div class="sp-panels count-${list.length}">${list.map(section => panel(section, mode, admin)).join('')}</div>` +
    (admin ? `<div class="sp-applications-part"><h2 class="sp-part-title main">Applications</h2>${applicationsTable()}</div>` : '') + `</div>`;
}

// A click on the page; true when it was the page's, so the caller draws again.
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  if (!button) return false;
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') {
    prep.days[rest[0] as Buff] = rest[1] as Day;
    prep.opened = '';
  } else if (what === 'type') prep.mine[rest[0] as 'research' | 'training'] = rest[1];
  else if (what === 'title') { prep.thursdayTitle = prep.thursdayTitle === 'moe' ? 'vp' : 'moe'; prep.opened = ''; }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'apply') {
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    prep.mine.spots[key] = list.includes(spot) ? list.filter(one => one !== spot) : [...list, spot];
  } else if (what === 'prefer') {
    const key = rest[0] + '|' + rest[1];
    prep.mine.preferred[key] = Number(rest[2]);
  } else if (what === 'quick') prep.quickApply = rest.join('|');
  else if (what === 'quickdo') {
    const key = rest.join('|');
    const box = button.parentElement?.querySelectorAll('select');
    const from = box?.[0]?.selectedIndex ?? 0;
    const to = (box?.[1]?.selectedIndex ?? 0) + 1;
    const list = new Set(prep.mine.spots[key] ?? []);
    for (let spot = from; spot < to; spot++) list.add(spot);
    prep.mine.spots[key] = Array.from(list).sort((x, y) => x - y);
    prep.quickApply = '';
  } else if (what === 'confirm') {
    const key = rest.slice(0, 3).join('|');
    if (rest[3]) prep.confirmed[key] = rest[3]; else delete prep.confirmed[key];
  } else return false;
  return true;
}

// Sample state for the first look: two spots applied for and a confirmed one.
prep.mine.spots['construction-research|vp'] = [29, 30];
prep.mine.window['construction-research|vp'] = [24, 34];
prep.mine.preferred['construction-research|vp'] = 29;
prep.confirmed['construction-research|vp|2'] = 'p4';
prep.opened = 'construction-research|vp|24';
