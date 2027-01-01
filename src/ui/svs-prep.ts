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
import { HELIOS_ASKS, HELIOS_TREES, type HeliosRole } from '../data/prep-costs.ts';
import { RESEARCH_CENTER } from '../data/prep-research-center.ts';
import { escapeForPage } from './escape.ts';
import { GEAR } from './shell.ts';
import { ADD_ICON, COPIED_ICON, COPY_ICON, EXPORT_ROW_ICON } from './invite-row.ts';
import { savePicture } from './battle-map.ts';
import { ExportList, exportPicture, exportText, type ExportKind, exportPictureSize } from './svs-prep-export.ts';
import { imageUrl } from './event-icon.ts';
import { loadingFox } from './loading-fox.ts';
import { pictureAddress, playerPictureMarkup } from './broken-picture.ts';
import { forgetPlayerSearch, playerSearchChoice, playerSearchField } from './player-search.ts';
import { savePrepApplication, savePrepConfirmed, savePrepRejected, savePrepSettings, sendNotice, type NoticeRow, type PrepApplicationRow, type PrepConfirmedRow, type PrepRejectedRow, type PrepSettingsRow } from '../data/svs-prep.ts';
import { EDIT_ICON } from './edit-icon.ts';
import { BLANK_AMOUNTS, BUFF_ORDER, DAY_SECONDS, MINISTER_TRAINING, AGNES_HOURS, AGNES_RESEARCH, BUILDERS_AIDE, DOUBLE_TIME, ADVANCED_TRAINING, GLOBE_TRAINING, RESEARCHED_TRAINING, countedAmounts, POINTS, STATE_SPEED, VICE_PRESIDENT, upgradeNeeds, valeriaBonus, TROOP_TIERS, UPGRADES, blankPlans, newTroopRows, newUpgradeRow, outcomes, readAmounts, readPlans, trainingGuess, type UpgradeRow,
  type Amounts, type BuffOutcome, type Outcomes, type OwnShare, type PlainAmount, type Plans, type RowOutcome, type Used } from './svs-prep-plan.ts';

export const ITEM = (name: string) => imageUrl(name.includes('/') ? name : 'items/' + name);

type Buff = 'construction' | 'research' | 'training';
type Day = 'mon' | 'tue' | 'thu';
type Title = 'vp' | 'moe';

const DAY_NAME: Record<Day, string> = { mon: 'Monday', tue: 'Tuesday', thu: 'Thursday' };
const DAY_OFFSET: Record<Day, number> = { mon: 0, tue: 1, thu: 3 };
export const TITLE_NAME: Record<Title, string> = { vp: 'Vice President', moe: 'Minister of Education' };
// Her title pictures (23 Dec).
export const TITLE_PICTURE: Record<Title, string> = { vp: 'titles/vice-president', moe: 'titles/minister-of-education' };
// The buffs are the President's skills, for all State Chiefs for 24 hours (her screenshot of President Skills, 23 Dec).
// The globe's picture at the level that gives this much speed; IV to VI have none yet and show III's.
const globePicture = (speed: number) => `map/castle-skin/frost-sphere-${Math.max(1, Math.min(3, GLOBE_TRAINING.indexOf(speed) + 1))}`;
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
interface Estimate { points: number; days: number; rough?: boolean }

const whole = (value: number) => Math.round(value).toLocaleString('en-US');
// Speedups as time: days and hours, or hours and minutes under a day.
function timeText(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes >= 1440) { const hours = Math.round(minutes / 60); return `${Math.floor(hours / 24)}d${hours % 24 ? ' ' + hours % 24 + 'h' : ''}`; }
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ' ' + minutes % 60 + 'm' : ''}` : `${minutes}m`;
}
const daysText = (days: number) => `${Math.round(days * 10) / 10} days`;
const CALCULATOR = `<img src="${imageUrl('form/calculator')}" alt="">`;
const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
const BUILDING_ORDER = ['Furnace', 'Embassy', 'Command Center', 'Infirmary', 'Infantry Camp', 'Lancer Camp', 'Marksman Camp', 'War Academy'];
const SPEED_ICON = '<svg class="sp-setting-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><path d="M4 19h16"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
// The site's plus (invite-row.ts ADD_ICON: the same shape and colours), for the buttons of a spot. Its colours are
// defined once on the page (PLUS_COLOURS), not in each button: the site's own definition sits in Add appointment, which
// a phone does not show, and a plus that points at a hidden definition is not drawn.
const SPOT_PLUS = '<svg class="edit-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15" fill="none" stroke="url(#sp-plus-colour)" stroke-width="2.2" stroke-linecap="round"/></svg>';
const PLUS_COLOURS = '<svg class="sp-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="sp-plus-colour" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color: var(--accent)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient><linearGradient id="sp-warn-colour" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC266"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient></defs></svg>';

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
// A research tree as the page draws it: its places, each a research with its picture, and the lines between them. Counted
// in the tree's own units, 260 across; the middle of each picture, across and down. Every tree on the page is one of these
// (Helios, Exalted, the Research Center's), so they are drawn and behave the same way.
// asks: what each level asks of the tree's other researches, [research, its level]; short: its name in few words.
// tile: its picture has no frame of its own, so it is put in one (her, 25 Dec 15:40: "If they don't have a border for
// themselves, put it in one"). parts: it stands for these researches and opens them (the Exalted troop and its pieces).
// opens: what tapping it shows, the pieces or the tree.
// scale: drawn that many times the usual size; big: the piece to upgrade next, the biggest; strict: it cannot be set or planned while what it asks is
// not there (the pieces, which the game opens one after the other).
// ring: the game's ring around it, for a picture that comes without one (the Exalted pieces); low: its words sit a line
// lower than its neighbours', where a row is too tight for them side by side.
interface TreePlace { name: string; x: number; y: number; picture: string; box: number; short: string; asks: [string, number][][]; tile?: boolean; ring?: string; low?: boolean; parts?: string[]; opens?: string; big?: boolean; scale?: number; strict?: boolean }
// lay: a tree given by its rows places them anew each time, by which rows have an upgrade planned.
// leads: for each line, the research it leads to; the line is grey while that one cannot be researched yet.
// An arrow on the way from one picture to the next: where it stands and which way it points, each as a part counted in
// the tree's units (the pictures' centres) and a part counted in the pictures' own unit (from a centre out to its edge),
// so it leaves one picture's edge and arrives at the other's however far apart the tree is spread on the screen.
interface TreeMark { x: number; y: number; ox: number; oy: number; dx: number; dy: number; dox: number; doy: number; strength: number; wide?: boolean }
interface TreeLaid { places: TreePlace[]; paths: string[]; height: number; leads?: string[]; marks?: TreeMark[][] }
interface TreeLevel { from: number; to: number; top: number }
interface TreeShape extends TreeLaid { title: string; tone: string; line: string; width: number; head: boolean; lay?: (level: (name: string) => TreeLevel) => TreeLaid }
const TREE = { width: 260, node: 45, top: 43 };
// A line through its points. A turn is rounded; where it meets another line, splitting or joining, it is square (her,
// 25 Dec 15:21: "I only want rounded corners like at the edges ... when they split ... I don't want the rounded edges
// there"). It meets one when another line goes on from that point in a direction this line does not take.
const linePaths = (routes: [number, number][][]): string[] => routes.map((points, which) => points.map(([x, y], at) => {
  if (!at) return `M${x} ${y}`;
  if (at === points.length - 1) return `L${x} ${y}`;
  const [px, py] = points[at - 1], [nx, ny] = points[at + 1];
  const mine = [`${Math.sign(px - x)},${Math.sign(py - y)}`, `${Math.sign(nx - x)},${Math.sign(ny - y)}`];
  const meets = routes.some((other, index) => index !== which && other.some(([ax, ay], start) => {
    if (start === other.length - 1) return false;
    const [bx, by] = other[start + 1];
    const on = (ax === bx && x === ax && y >= Math.min(ay, by) && y <= Math.max(ay, by)) || (ay === by && y === ay && x >= Math.min(ax, bx) && x <= Math.max(ax, bx));
    return on && [[ax, ay], [bx, by]].some(([ex, ey]) => (ex !== x || ey !== y) && !mine.includes(`${Math.sign(ex - x)},${Math.sign(ey - y)}`));
  }));
  if (meets) return `L${x} ${y}`;
  const back = Math.min(7, Math.hypot(x - px, y - py) / 2), on = Math.min(7, Math.hypot(nx - x, ny - y) / 2);
  return `L${x - Math.sign(x - px) * back} ${y - Math.sign(y - py) * back}Q${x} ${y} ${x + Math.sign(nx - x) * on} ${y + Math.sign(ny - y) * on}`;
}).join(''));
// A troop's Helios tree, top to bottom as the War Academy draws it, the three troops side by side (her, 25 Dec 14:12: "I
// think we can put them from top to bottom for all three"; 15:21: "we can actually do it on the vertical with all three").
const HELIOS_PLACES: Record<HeliosRole, [number, number]> = { squad: [0, 43], lethality: [-60, 81.5], health: [60, 81.5], legion: [0, 120], attack: [-102, 158.5], defense: [102, 158.5],
  unlock: [0, 197], healing: [-66, 235.5], firstAid: [66, 235.5], training: [0, 274] };
// over: out of the side, across, then down onto the next one's head; a number: out of the side, down, into the next one's
// side, turning at that distance from the middle; down: straight down. The two numbers after it move where the line leaves
// and arrives, up or down, so that two lines never run over each other.
const HELIOS_LINES: [HeliosRole, HeliosRole, 'over' | 'down' | number, number?, number?][] = [['squad', 'lethality', 'over'], ['squad', 'health', 'over'], ['lethality', 'legion', 31], ['health', 'legion', 31],
  ['lethality', 'attack', 'over'], ['health', 'defense', 'over'], ['legion', 'unlock', 'down'], ['attack', 'unlock', 44, 0, -8], ['defense', 'unlock', 44, 0, -8],
  ['unlock', 'healing', 'over', 8], ['unlock', 'firstAid', 'over', 8], ['unlock', 'training', 'down']];
const heliosPaths = (at: Record<HeliosRole, [number, number]>): string[] => linePaths(HELIOS_LINES.map(([from, to, how, leave = 0, arrive = 0]) => {
  const half = TREE.node / 2 - 2, middle = TREE.width / 2;
  const [x1, y1] = at[from], [x2, y2] = at[to];
  const side = Math.sign(x2 - x1 || x1) || 1;
  if (how === 'down') return [[middle + x1, y1 + half], [middle + x2, y2 - half]];
  if (how === 'over') return [[middle + x1 + side * half, y1 + leave], [middle + x2, y1 + leave], [middle + x2, y2 - half]];
  const turn = Math.sign(x1) * how;
  return [[middle + x1 - Math.sign(x1) * half, y1 + leave], [middle + turn, y1 + leave], [middle + turn, y2 + arrive], [middle + x2 + Math.sign(x1) * half, y2 + arrive]];
}));
const HELIOS_PATHS: string[] = heliosPaths(HELIOS_PLACES);
// A building's card has three looks: nothing planned, an upgrade planned, at its last level. When a card changes from
// one to another it moves there (her, 25 Dec 21:05: "we have an animation that takes you from that to the other
// view"): for a short while after the change its card says which look it came from.
const CARD_WAS = new Map<string, { look: string; from: string; at: number }>();
const cardTurn = (key: string, look: string): string => {
  const was = CARD_WAS.get(key), now = Date.now();
  if (!was) { CARD_WAS.set(key, { look, from: look, at: 0 }); return ''; }
  if (was.look !== look) { was.from = was.look; was.look = look; was.at = now; }
  return now - was.at < 320 ? ` turn from-${was.from}" style="--since:${now - was.at}` : '';
};
const HELIOS_ROOM = 8;
// Where the cost of a planned upgrade is written under it (a computer showing the calculator at its full width), every
// tree gives the rows with an upgrade planned this much more room, for its three lines.
const COST = { under: false, lines: 42 };
const costRoom = (): number => COST.under ? COST.lines : 0;
// Under a row with an upgrade planned the rows below move down, their lines growing, so that the upgrade's level, points
// and what is missing, one under the other, never sit on the pictures below (her, 25 Dec 18:21).
const heliosShape = (tree: { troop: string; roles: Record<HeliosRole, string> }): TreeShape => {
  const roles = Object.keys(HELIOS_PLACES) as HeliosRole[];
  const shape: TreeShape = { title: tree.troop, tone: tree.troop.toLowerCase(), line: '', width: TREE.width, height: 327, head: true, paths: HELIOS_PATHS,
  places: (Object.keys(HELIOS_PLACES) as HeliosRole[]).map(role => { const plain = tree.roles[role].replace(/^\w+: /, '');
    return { name: tree.roles[role], x: TREE.width / 2 + HELIOS_PLACES[role][0], y: HELIOS_PLACES[role][1], box: 53, picture: `research/helios-${tree.troop.toLowerCase()}-${role === 'firstAid' ? 'first-aid' : role}`,
      short: role === 'healing' ? 'Healing' : role === 'firstAid' ? 'First Aid' : role === 'training' ? 'Training' : role === 'squad' || role === 'legion' || role === 'unlock' ? plain : plain.split(' ').pop() ?? plain,
      asks: HELIOS_ASKS[role].map(level => level.map(([other, needed]) => [tree.roles[other], needed] as [string, number])) }; }) };
  shape.leads = HELIOS_LINES.map(([, to]) => tree.roles[to]);
  shape.lay = level => {
    const planned = new Set(roles.filter(role => { const one = level(tree.roles[role]); return one.to > one.from; }).map(role => HELIOS_PLACES[role][1]));
    if (!planned.size) return shape;
    const each = HELIOS_ROOM + costRoom();
    const down = (y: number) => each * Array.from(planned).filter(row => row < y).length;
    const at = Object.fromEntries(roles.map(role => [role, [HELIOS_PLACES[role][0], HELIOS_PLACES[role][1] + down(HELIOS_PLACES[role][1])]])) as Record<HeliosRole, [number, number]>;
    return { places: shape.places.map((place, index) => ({ ...place, y: at[roles[index]][1] })), paths: heliosPaths(at), height: shape.height + each * planned.size, leads: shape.leads };
  };
  return shape;
};
// A tree given by its rows: the researches of a row side by side, and every one of a row joined to every one of the next
// by a bar between the rows, as the game draws the Exalted trees (her screenshots, 25 Dec 14:59); or only the pairs given.
// Top to bottom, the bar midway between the rows (a pitch of 104 keeps it clear of the words under the row above); or across, left to right, the rows then being columns and the
// lines leaving by the pictures' sides, clear of the words under them.
// The rows sit close when nothing in them is planned; a row with an upgrade planned gets the room for its words, and the
// rows under it move down, the lines growing with them (her, 25 Dec 16:04: "If we're not upgrading anything, why do we have
// so much space? Why can't we just have an animation that moves things a little lower and makes the line longer when
// we're upgrading something?"). The bar between two rows is midway in the room left between them.
interface RowsPlan { width: number; step: number; head?: boolean }
const ROWS = { gap: 24, words: 30 };
const rowsShape = (title: string, tone: string, line: string, rows: Omit<TreePlace, 'x' | 'y'>[][], plan: RowsPlan, pairs?: [string, string][]): TreeShape => {
  const half = TREE.node / 2 - 2, top = plan.head === false ? TREE.node / 2 + 2 : TREE.top;
  const lay = (level: (name: string) => TreeLevel): TreeLaid => {
    const words = rows.map(row => row.some(one => level(one.name).to > level(one.name).from));
    // A row of more than four is closer together, and every second one's words sit a line lower so that they do not meet.
    const room = (at: number) => words[at] ? ROWS.words + costRoom() + (rows[at].length > 4 ? 13 : 0) : 0;
    const downs: number[] = []; rows.forEach((_, at) => downs.push(at ? downs[at - 1] + TREE.node + ROWS.gap + room(at - 1) : top));
    const places: TreePlace[] = rows.flatMap((row, at) => row.map((one, index) => ({ ...one, low: row.length > 4 && index % 2 === 1,
      x: plan.width / 2 + (index - (row.length - 1) / 2) * Math.min(plan.step, (plan.width - 56) / Math.max(1, row.length - 1)), y: downs[at] })));
    const by = new Map(places.map(place => [place.name, place]));
    const links: [TreePlace, TreePlace][] = pairs ? pairs.flatMap(([from, to]) => by.has(from) && by.has(to) ? [[by.get(from)!, by.get(to)!] as [TreePlace, TreePlace]] : [])
      : rows.slice(0, -1).flatMap((row, index) => row.flatMap(from => rows[index + 1].map(to => [by.get(from.name)!, by.get(to.name)!] as [TreePlace, TreePlace])));
    const bar = (to: TreePlace) => to.y - TREE.node / 2 - ROWS.gap / 2;
    return { places, height: downs[downs.length - 1] + TREE.node / 2 + room(rows.length - 1) + 8, leads: links.map(([, to]) => to.name),
      paths: linePaths(links.map(([from, to]) => from.y === to.y ? [[from.x + half, from.y], [to.x - half, to.y]] : from.x === to.x ? [[from.x, from.y + half], [to.x, to.y - half]]
        : [[from.x, from.y + half], [from.x, bar(to)], [to.x, bar(to)], [to.x, to.y - half]])) };
  };
  return { title, tone, line, width: plan.width, head: plan.head !== false, lay, ...lay(() => ({ from: 0, to: 0, top: 1 })) };
};
// A troop's Exalted research, the three troops side by side, top to bottom (her, 25 Dec 15:57: "why can't we make it fit
// on 3 columns for each type?"). The tree is the game's (her screenshots, 14:59): the Exalted troop at the top, then four,
// the wall, Healing and First Aid, Training, four, Solar Supremacy, four. Unlocking is separate from it (her, 15:47:
// "unlocking them is completely separate"; 16:18: "Did I not say they are separate?"): until the troop is unlocked its
// column holds only the five pieces that unlock it, as the game's Gear Forging shows them (seen on a YouTube capture,
// 25 Dec 16:14): five rings in a row, joined in their order, each needing the one before it at its last level (her,
// 15:57: "There's no way you can have one without maxing the other one"). Once the five are at their last level the
// column holds only the tree ("There's no trace of the other thing"); tapping the Exalted troop at its top brings the
// pieces back. The pieces' pictures come without a ring, so each sits in the game's own ring, taken from the troop's medallions
// (her, 16:13: "You have the ring already from the other elements. Use that"). What else each research asks is not in
// yet; the pieces' order is the order outof.games lists them in. The lines are the game's gold (sampled from her screenshot).
const EXALTED_ROWS = [[5, 6, 7, 8], [9], [10, 11], [12], [13, 14, 15, 16], [17], [18, 19, 20, 21]];
const TROOPS = ['Infantry', 'Lancer', 'Marksman'];
const exaltedShapes = (troop: string): { tree: TreeShape; pieces: TreeShape } => {
  const own = UPGRADES.research.filter(one => one.group === `Exalted, ${troop}`);
  const picture = (name: string) => `research/exalted-${troop.toLowerCase()}-${name.replace(/^\w+: /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const parts = own.slice(0, 5), unlock: [string, number][] = parts.map(one => [one.name, one.levels.length - 1]);
  const piece = (index: number): Omit<TreePlace, 'x' | 'y'> => ({ name: parts[index].name, box: 62, ring: `research/exalted-${troop.toLowerCase()}-ring`, short: parts[index].name.replace(/^\w+: (Exalted )?/, ''), picture: picture(parts[index].name),
    asks: parts[index].levels.slice(1).map(() => index ? [[parts[index - 1].name, parts[index - 1].levels.length - 1] as [string, number]] : []) });
  const whole: Omit<TreePlace, 'x' | 'y'> = { ...piece(0), asks: [], name: `Exalted ${troop}`, short: `Exalted ${troop}`, parts: parts.map(one => one.name), opens: 'pieces' };
  const skills = EXALTED_ROWS.map(row => row.map(index => ({ name: own[index].name, box: 54, short: own[index].name.replace(/^\w+: /, ''), picture: picture(own[index].name), asks: own[index].levels.slice(1).map(() => unlock) })));
  const between = skills.slice(0, -1).flatMap((row, at) => row.flatMap(from => skills[at + 1].map(to => [from.name, to.name] as [string, string])));
  return { tree: rowsShape(troop, troop.toLowerCase(), 'exalted', [[whole], ...skills], { width: TREE.width, step: 64 }, [...skills[0].map(to => [whole.name, to.name] as [string, string]), ...between]),
    pieces: piecesShape(troop, parts.map((_, index) => ({ ...piece(index), strict: true }))) };
};
// A troop's five pieces (her, 25 Dec 16:21): "the first one to upgrade is the head. The head is the biggest. Then you have
// the rest 2x2 under ... lines that connect them in the way they have to be updated ... We set that to max. The next piece
// to update to upgrade will become bigger, and we use the entire space." The five stand on a wheel: the piece to upgrade
// next at the top, big, and the others round it in their order, the ones still to come on the right and down, the ones
// done coming back up on the left. A line joins each piece to the next in the order, so the lines follow the wheel's rim
// and never cross. When a piece reaches its last level the wheel turns one place: the next one comes up and grows.
const PIECES = { big: 96, small: 66, top: 78, rows: [192, 288], side: 58 };
const piecesShape = (troop: string, parts: Omit<TreePlace, 'x' | 'y'>[]): TreeShape => {
  const middle = TREE.width / 2;
  const wheel: [number, number][] = [[middle, PIECES.top], [middle + PIECES.side, PIECES.rows[0]], [middle + PIECES.side, PIECES.rows[1]], [middle - PIECES.side, PIECES.rows[1]], [middle - PIECES.side, PIECES.rows[0]]];
  const lay = (level: (name: string) => TreeLevel): TreeLaid => {
    const waiting = parts.findIndex(one => { const now = level(one.name); return Math.max(now.from, now.to) < now.top; }), next = waiting < 0 ? 0 : waiting;
    const places: TreePlace[] = parts.map((one, index) => { const [x, y] = wheel[(index - next + parts.length) % parts.length];
      return { ...one, x, y, big: index === next, scale: (index === next ? PIECES.big : PIECES.small) / TREE.node }; });
    const rim = (place: TreePlace) => (place.big ? PIECES.big : PIECES.small) / 2 - 3;
    const route = (from: TreePlace, to: TreePlace): [number, number][] => { const far = Math.hypot(to.x - from.x, to.y - from.y), across = (to.x - from.x) / far, down = (to.y - from.y) / far;
      return [[Math.round(from.x + across * rim(from)), Math.round(from.y + down * rim(from))], [Math.round(to.x - across * rim(to)), Math.round(to.y - down * rim(to))]]; };
    // The arrows from one piece to the next leave from the first one's frame and arrive at the next one's (her, 25 Dec
    // 18:43, drawn: "aware of the element"): straight from stud to stud where the two stand in a line; where they do not,
    // in a light curve between the lower edge of the higher one, on the side the other stands, and the stud on top of
    // the lower one (clear of the chip under the big piece).
    const edge = (place: TreePlace) => (place.big ? PIECES.big : PIECES.small) / 2 + 7;
    const arrowsBetween = (from: TreePlace, to: TreePlace): TreeMark[] => {
      const level = from.y === to.y, curved = from.x !== to.x && !level, way = level ? Math.sign(to.x - from.x) : Math.sign(to.y - from.y);
      const higher = from.y < to.y ? from : to, side = Math.sign((higher === from ? to : from).x - higher.x), slant = Math.SQRT1_2;
      // Where it touches a piece's frame, and which way is out from there.
      const touch = (place: TreePlace, towards: number): { step: number[]; out: number[] } =>
        level ? { step: [towards * edge(place), 0], out: [towards, 0] }
          : curved && place === higher ? { step: [side * slant * edge(place), slant * edge(place)], out: [side * slant, slant] }
            : curved ? { step: [0, -edge(place)], out: [0, -1] } : { step: [0, towards * edge(place)], out: [0, towards] };
      const leaves = touch(from, way), arrives = touch(to, -way), pull = 12;
      // The four points of the curve, each as a share of the two centres and a step in the pictures' unit.
      const points = curved
        ? [{ share: 0, step: leaves.step }, { share: 0, step: [leaves.step[0] + leaves.out[0] * pull, leaves.step[1] + leaves.out[1] * pull] },
          { share: 1, step: [arrives.step[0] + arrives.out[0] * pull, arrives.step[1] + arrives.out[1] * pull] }, { share: 1, step: arrives.step }]
        : [0, 1, 2, 3].map(which => ({ share: which / 3, step: [0, 1].map(axis => leaves.step[axis] * (3 - which) / 3 + arrives.step[axis] * which / 3) }));
      const at = (t: number) => { const weights = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], turn = [-3 * (1 - t) ** 2, 3 * (1 - t) * (1 - 3 * t), 3 * t * (2 - 3 * t), 3 * t * t];
        const sum = (list: number[], pick: (point: typeof points[number]) => number) => list.reduce((total, weight, which) => total + weight * pick(points[which]), 0);
        const share = sum(weights, point => point.share), shareTurn = sum(turn, point => point.share);
        return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share, ox: sum(weights, point => point.step[0]), oy: sum(weights, point => point.step[1]),
          dx: (to.x - from.x) * shareTurn, dy: (to.y - from.y) * shareTurn, dox: sum(turn, point => point.step[0]), doy: sum(turn, point => point.step[1]) }; };
      // Evenly along the way, measured with every unit the same.
      const steps = Array.from({ length: 41 }, (_, index) => at(index / 40)), lengths = [0];
      steps.slice(1).forEach((point, index) => lengths.push(lengths[index] + Math.hypot(point.x + point.ox - steps[index].x - steps[index].ox, point.y + point.oy - steps[index].y - steps[index].oy)));
      // Across, the pieces stand wider apart on a phone: five arrows there, of which a computer shows three.
      const whole = lengths[40], count = level ? 5 : Math.max(3, Math.round(whole / 11));
      return Array.from({ length: count }, (_, index) => { const reach = whole * (index + 0.5) / count, past = lengths.findIndex(length => length >= reach);
        const t = (past - 1 + (reach - lengths[past - 1]) / (lengths[past] - lengths[past - 1] || 1)) / 40;
        return { ...at(t), strength: 0.3 + 0.7 * index / (count - 1), wide: level && index % 2 === 1 }; });
    };
    const low = places.some(place => place.y === PIECES.rows[1] && level(place.name).to > level(place.name).from);
    // In their order, the first to the last: when the next one is the big one at the top the order runs round from it.
    const order = parts.map((_, index) => places[index]);
    return { places, height: PIECES.rows[1] + PIECES.small / 2 + (low ? ROWS.words + costRoom() : 4), leads: order.slice(1).map(place => place.name), paths: linePaths(order.slice(0, -1).map((from, index) => route(from, order[index + 1]))),
      marks: order.slice(0, -1).map((from, index) => arrowsBetween(from, order[index + 1])) };
  };
  return { title: troop, tone: troop.toLowerCase(), line: 'exalted', width: TREE.width, head: true, lay, ...lay(() => ({ from: 0, to: 0, top: 1 })) };
};
// A Research Center tree (Growth, Economy, Battle): its rows and what opens what from WOS Nerds' data, where a research
// is always opened by ones in the row above it. Its pictures have no frame, so each is put in one and the lines take the
// colour of those frames.
const centerShape = (tree: string): TreeShape => {
  const own = RESEARCH_CENTER.filter(one => one.tree === tree), rows: Omit<TreePlace, 'x' | 'y'>[][] = [];
  own.forEach(one => { (rows[one.row - 1] ??= []).push({ name: one.name, box: 54, tile: true, short: one.name, picture: `research/center-${one.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    asks: one.seconds.map((_, level) => one.needs.filter(need => need[0] === level + 1).map(need => [need[1], need[2]] as [string, number])) }); });
  return rowsShape(tree, 'center', '', rows.filter(Boolean), { width: TREE.width, step: 86 }, own.flatMap(one => one.needs.filter(need => need[0] === 1).map(need => [need[1], one.name] as [string, string])));
};
const TREE_SHAPES = new Map<string, TreeShape[]>();
const EXALTED_SHAPES = new Map<string, { tree: TreeShape; pieces: TreeShape }>();
const exaltedOf = (troop: string) => { if (!EXALTED_SHAPES.has(troop)) EXALTED_SHAPES.set(troop, exaltedShapes(troop)); return EXALTED_SHAPES.get(troop)!; };
// The trees of a kind that stand side by side and are always the same. Exalted's depend on what is unlocked.
const treesOf = (kind: string): TreeShape[] => {
  if (!TREE_SHAPES.has(kind)) TREE_SHAPES.set(kind, kind === 'Helios' ? HELIOS_TREES.map(heliosShape) : kind === 'Research Center' ? ['Growth', 'Economy', 'Battle'].map(centerShape) : []);
  return TREE_SHAPES.get(kind)!;
};
// An amount in few characters, for a narrow place: 950, 3,200, 12.5K, 1.2M.
// 999,950 and up is written in millions, so no amount is ever "1000K".
const shortAmount = (value: number): string => value >= 999950 ? `${+(value / 1e6).toFixed(1)}M` : value >= 1e4 ? `${+(value / 1e3).toFixed(1)}K` : whole(value);
const CLOSE_MARK = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const RESEARCH_AT = new Map<string, number>();
// A lock, on a piece the game has not opened yet.
// The warning mark, drawn as the site's own marks are (the plus of Add appointment): round strokes, a colour that
// runs across it; here the warning's amber.
const WARN_MARK = `<svg class="edit-icon sp-warn-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.52 5.99 20.08 17.21Q21.6 19.8 18.6 19.8H5.4Q2.4 19.8 3.92 17.21L10.48 5.99Q12 3.4 13.52 5.99ZM12 9.9v4.1M12 16.9v.01" fill="none" stroke="url(#sp-warn-colour)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// The game's rule on taking an upgrade back during Preparation (its update of 21 Dec 2026, patch notes point 27), said
// in the site's words; guide: https://whiteoutsurvival.wiki/sneak-peek/121935948en (her, 25 Dec 23:12: "a warning that we can tap").
const CANCEL_RULE = { lead: 'During Preparation, three actions give your materials back:',
  acts: ['Cancelling a building upgrade', 'Stopping a Tech research', 'Reforging Hero Gear Mastery'],
  result: 'If those materials already scored in the current subphase, the game <b>removes that score</b> and <b>the bonus points</b> that came with it.' };
const LOCK = `<svg class="sp-node-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/></svg>`;
const TREE_WAS = new Map<string, { at: Map<string, [number, number]>; scales: Map<string, number>; paths: string[] }>();

abstract class BuffKind {
  abstract readonly id: Buff;
  abstract readonly name: string;
  // The words of the button that adds a row to its calculator.
  abstract readonly addWords: string;
  // Whether there is anything left to add.
  protected canAdd(_plans: Plans): boolean { return true; }
  // The boxes of what the player has for this buff; what the buffs before it left comes with its outcome.
  abstract have(a: Amounts, outcome: BuffOutcome): string;
  // A row of its calculator, and a new one.
  abstract row(index: number, plans: Plans, outcome: RowOutcome): string;
  abstract addRow(plans: Plans, topTier: number): void;
  abstract readonly emptyWords: string;
  get speedKey(): PlainAmount { return (this.id + 'Speed') as PlainAmount; }
  get speedup(): string { return 'speedup-' + this.id; }
  // The buff's points: exact for what the calculator was given; about, with its sign in front, from the amounts alone (her,
  // 25 Dec 03:31: "Do you know the sign, the mathematical sign for approximate? Why can't that be in front of the number").
  estimate(outcome: BuffOutcome): { words: string; value: string } { return { words: 'points', value: (outcome.calculated ? '' : '≈ ') + whole(outcome.points) }; }
  // What a row used, and what its next step still needs.
  protected items(used: Used): string {
    return (used.crystals ? chip('form/FC', 'Fire Crystals', whole(used.crystals)) : '') + (used.refined ? chip('form/RFC', 'Refined Fire Crystals', whole(used.refined)) : '') +
      (used.shards ? chip('form/FCS', 'Fire Crystal Shards', whole(used.shards)) : '') + (used.own >= 30 ? chip(this.speedup, this.name + ' speedups', timeText(used.own)) : '') +
      (used.general >= 30 ? chip('speedup-general', 'General speedups', timeText(used.general)) : '');
  }
  protected uses(used: Used): string { const items = this.items(used); return items; }
  // The card: only what the player has for this buff and his comment (her, 25 Dec 03:15: "cards for construction, research,
  // and training, only to put data in"); its estimate at the right of its name, in the size of the name.
  card(a: Amounts, all: Outcomes, comment: string, shown: string, order: number): string {
    const outcome = all[this.id];
    const estimate = this.estimate(outcome);
    return `<div class="sp-card glass sp-mine sp-buff${shown}" data-buff="${this.id}" style="order:${order}">` +
      `<div class="sp-buff-head"><span class="sp-buff-pic" style="background-image:url(${ITEM(this.speedup)})"></span><b class="sp-buff-name">${this.name}</b><button type="button" class="sp-note" data-prep="note|${this.id}" aria-label="${this.name} comment" title="Comment">${PENCIL}</button><span class="sp-estimate"><b data-live="estimate-${this.id}">${estimate.value}</b><span>${estimate.words}</span></span></div>` +
      `<div class="sp-have">${this.have(a, outcome)}</div>` +
      `<input class="sp-comment${comment || prep.notes.includes(this.id) ? ' open' : ''}" type="text" maxlength="200" placeholder="Add a comment" aria-label="${this.name} comment" data-comment="${this.id}" value="${escapeForPage(comment)}"></div>`;
  }
  // The buff's speed in the calculator, typed by the player from his Bonus Overview.
  // Everything the buff's time and points depend on, each a small card of two lines (her, 25 Dec 05:36: "the icon and the
  // name, level, one row, and then whatever benefit we get from it on the second row, and you explain exactly what
  // everything is"): its picture, its name and what is set; under them what it gives, in words. The state's buff and the
  // title have their pictures too and are on unless the account turns them off. The account's own speed; for Construction
  // Zinman's Bastionist, the pet's Builder's Aide, Double Time and Agnes's hours; for Research Agnes's speed; Valeria's
  // points (her screenshots, 05:27).
  speedBox(a: Amounts): string {
    const state = Math.round(STATE_SPEED[this.id] * 100), title = Math.round((this.id === 'training' ? MINISTER_TRAINING : VICE_PRESIDENT) * 100);
    const building = this.id === 'construction', research = this.id === 'research';
    const agnes = Math.max(0, Math.min(5, Math.round(a.agnes)));
    const speed = this.name.toLowerCase() + ' speed';
    // A skill's card (her, 25 Dec 14:36): "the image of the expert on the left and then the name and the bonus on the right,
    // and the level has to be discrete"; the picture as tall as the words beside it. Four skills or fewer (Research,
    // Training) sit on one line with the speed (14:07: "All 5 will be on one line"); there a long name goes on two lines,
    // broken at its middle space ("research advancement on 2 lines, then the 10% research speed").
    // Training has five since the globe (31 Dec): with the speed they fill two lines of three, so no name is cut.
    const oneLine = research;
    const shown = (name: string) => { if (!oneLine || name.length < 13) return name; const spaces = Array.from(name.matchAll(/ /g)).map(one => one.index ?? 0);
      const at = spaces.sort((x, y) => Math.abs(x - name.length / 2) - Math.abs(y - name.length / 2))[0]; return at ? `${name.slice(0, at)}<br class="sp-br"> ${name.slice(at + 1)}` : name; };
    // The whole card is what is pressed (her, 25 Dec 18:49: "it's terrible that we can only click on that tiny line.
    // Clicking on the card should let us set it, and that works for everything").
    const card = (picture: string, name: string, control: string, gives: string, on: boolean, press: string) => `<button type="button" class="sp-setting${on ? ' on' : ''}" aria-label="${name}" data-prep="${press}">${picture ? `<span class="sp-setting-pic"><img src="${ITEM(picture)}" alt=""></span>` : SPEED_ICON}` +
      `<span class="sp-setting-text"><span class="sp-setting-top"><b>${shown(name)}</b>${control}</span><span class="sp-setting-gives">${gives}</span></span></button>`;
    // A skill's level is picked in the site's own picker, opened by its card.
    const pick = (picture: string, name: string, key: PlainAmount, values: number[], gives: string) => { const at = values.indexOf(Math.round(Number(a[key])));
      // Its level is a small chip, "Lv. ?" until it is set (her, 25 Dec 19:25: "it makes no sense to have that line in an
      // arrow. Something has to tell us that we can set the level. The level has to be like a question mark").
      return card(picture, name, `<span class="sp-skill-level${at < 0 ? ' unset' : ''}">Lv. ${at < 0 ? '?' : at + 1}</span>`, gives, Number(a[key]) > 0, `pop|skill|${key}|${picture}|${name}|${values.join(',')}`); };
    const flip = (picture: string, name: string, key: 'noDoubleTime' | 'noAdvancedTraining' | 'noState' | 'noTitle', on: boolean, gives: string) => card(picture, name,
      `<i class="sp-switch${on ? ' on' : ''}" role="switch" aria-checked="${on ? 'true' : 'false'}"><i></i></i>`, gives, on, `switch|${key}`);
    // Grouped as they are alike (her, 25 Dec 05:47: "3 and 3"): first what has a level, the pet and the two experts; under
    // them what is on or off, the chief order, the state's buff and the title.
    const levels: string[] = [], switches: string[] = [];
    if (building) {
      levels.push(pick('form/cave-hyena', 'Cave Hyena', 'buildersAide', BUILDERS_AIDE, a.buildersAide ? `+${typed(a.buildersAide)}% ${speed}` : `Builder's Aide: none`));
      levels.push(pick('experts/agnes', 'Agnes', 'agnes', [1, 2, 3, 4, 5], agnes ? `${AGNES_HOURS[agnes - 1]}h off every upgrade` : 'Expert: none'));
      switches.push(flip('form/double-time', 'Double Time', 'noDoubleTime', !a.noDoubleTime, a.noDoubleTime ? 'Chief order: off' : `${Math.round(DOUBLE_TIME * 100)}% less build time`));
    }
    // Training's chief order, with her picture of it (25 Dec 19:31).
    // On unless switched off, as every buff here is (her, 25 Dec 21:21: "Advanced training should be on by default, like all these buffs").
    if (this.id === 'training') switches.push(flip('form/advanced-training', 'Advanced Training', 'noAdvancedTraining', !a.noAdvancedTraining, !a.noAdvancedTraining ? `+${Math.round(ADVANCED_TRAINING * 100)}% ${speed}` : 'Chief order: off'));
    if (research) levels.push(pick('experts/agnes', 'Agnes', 'agnes', [1, 2, 3, 4, 5], agnes ? `+${AGNES_RESEARCH[agnes - 1]}% research speed` : 'Expert: none'));
    // The globe over the player's city (her, 31 Dec 19:24: "we need one option for globes buffs too, we should be able to
    // set the level of the globe"). It speeds up training only.
    if (this.id === 'training') levels.push(pick(globePicture(a.globe), 'Frost Sphere', 'globe', GLOBE_TRAINING, a.globe ? `+${typed(a.globe)}% ${speed}` : 'Globe: none'));
    levels.push(pick('experts/valeria', 'Valeria', 'valeria', [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], a.valeria ? `+${typed(Math.min(20, a.valeria))}% points` : 'Expert: none'));
    switches.push(flip(SKILL[this.id].picture, SKILL[this.id].name, 'noState', !a.noState, a.noState ? 'State buff: off' : `+${state}% ${speed}`));
    const holder = this.id === 'training' ? 'moe' : 'vp';
    switches.push(flip(TITLE_PICTURE[holder], TITLE_NAME[holder], 'noTitle', !a.noTitle, a.noTitle ? 'Title: off' : `+${title}% ${speed}`));
    const blank = (list: string[]) => list.concat(Array.from({ length: 3 - list.length }, () => '<span></span>')).join('');
    // The buff's speed, before and after: what the account types from Bonus Overview, and what it is once everything set
    // here is added (her, 05:40: "we should be able to see the current speed after all the buffs are applied"; 05:47: "it's
    // not your speed, it's construction speed", at the right of the others).
    // Her own pictures for the speeds (25 Dec 19:16, 19:31): the hammer and wrench for Construction, the microscope for
    // Research, the three helmets for Training.
    const logo = `<img src="${ITEM(`form/${this.id}-speed`)}" alt="">`;
    const before = `<label class="sp-speedcard"><span class="sp-speedcard-name">${logo}<b>${this.name} speed</b></span>` +
      `<span class="sp-speedcard-line"><span class="sp-set-box"><input class="sp-box-in" inputmode="decimal" placeholder="${this.id === 'training' ? RESEARCHED_TRAINING : 0}" maxlength="${SPEED_DIGITS}" aria-label="${this.name} speed, from Bonus Overview" data-amount="${this.speedKey}" value="${typed(a[this.speedKey])}"><i>%</i></span>` +
      `<span class="sp-arrow">→</span><b class="sp-speedcard-total">${this.speedTotal(a).toLocaleString('en-US', { maximumFractionDigits: 2 })}%</b></span></label>`;
    // What to do when the speed is read on a day a buff is already running, said before the settings (her, 25 Dec 06:18:
    // "if they are calculating in a day that has those buffs active already, then it's included, and they should
    // deactivate them in the calculation").
    const note = `<button type="button" class="sp-speed-note sp-fold" data-prep="fold|buffs" aria-expanded="${!prep.fold.buffs}"><span>${prep.fold.buffs ? `${this.name} speed <b>${this.speedTotal(a).toLocaleString('en-US', { maximumFractionDigits: 2 })}%</b>` : `${this.name} speed already includes every bonus that is active now. Switch those off here.`}</span>${FOLD}</button>`;
    if (prep.fold.buffs) return note;
    return `${note}<div class="sp-buffs${oneLine ? ' line' : building ? '' : ' thirds'}">${!building ? levels.concat(switches).join('') : blank(levels) + blank(switches)}${before}</div>`;

  }
  // The speed everything set adds up to, in percent.
  speedTotal(a: Amounts): number {
    const agnes = Math.max(0, Math.min(5, Math.round(a.agnes)));
    return (Number(counted(a)[this.speedKey]) || 0) + (a.noState ? 0 : Math.round(STATE_SPEED[this.id] * 100)) + (a.noTitle ? 0 : Math.round((this.id === 'training' ? MINISTER_TRAINING : VICE_PRESIDENT) * 100)) +
      (this.id === 'construction' ? a.zinman + a.buildersAide : 0) + (this.id === 'research' && agnes ? AGNES_RESEARCH[agnes - 1] : 0) +
      (this.id === 'training' ? (a.globe || 0) + (a.noAdvancedTraining ? 0 : Math.round(ADVANCED_TRAINING * 100)) : 0);
  }
  // The buff's part of the calculator: a row per upgrade or troops, then the button that adds one and the total.
  // The buff's calculator: the speed its rows use, added up; the rows; then Add and the buff's total on one line.
  calculator(plans: Plans, all: Outcomes, amounts: Amounts): string {
    const outcome = all[this.id];
    return `<div class="sp-calc-tools">${this.speedBox(amounts)}</div>` +
      // No rows yet: the place keeps its size and says what it is for (page-style: one faint sentence, never an empty box).
      `<div class="sp-rows">` + (plans[this.id].rows.length ? plans[this.id].rows.map((_, index) => outcome.rows[index] ? this.row(index, plans, outcome.rows[index]) : '').join('')
        : this.fromStock(amounts, outcome) + `<div class="sp-rows-empty"><span>${this.emptyWords}</span></div>`) + `</div>` +
      `<div class="sp-calc-foot">${this.canAdd(plans) ? `<button type="button" class="sp-btn sp-add-row" data-prep="addrow|${this.id}">${PLUS}${this.addWords}</button>` : ''}` +
      `</div>`;
  }
  // Nothing calculated yet: where the estimate comes from, a row for each thing in the stockpile that counts for this buff,
  // drawn as the calculator's rows are (her, 25 Dec 04:35: "make sure they know we are adding it up").
  abstract fromStock(amounts: Amounts, outcome: BuffOutcome): string;
  protected stockRow(icon: string, amount: string, how: string, points: number): string {
    return `<div class="sp-row stock"><div class="sp-row-picks"><span class="sp-stock-chip"><img src="${ITEM(icon)}" alt="">${amount}</span><span class="sp-soft">${how}</span></div>` +
      `<div class="sp-row-info"></div><b class="sp-row-points">≈ +${whole(points)}</b><span></span></div>`;
  }
}
// Construction and Research: upgrades. A row: what, the level it starts from, the level it gets to, green once reached:
// as far as what he has goes, unless he picks where to stop (her, 24 Dec: "this is my starting point, this is what I
// have, and it should be able to tell you like how far you can go").
abstract class UpgradeKind extends BuffKind {
  abstract override readonly id: 'construction' | 'research';
  abstract readonly whatWords: string;
  // How a level is written in its field: a building's is its name (FC5), a research's a number.
  protected levelWords(name: string): string { return name; }
  // An upgrade's card, the same for a building and a research (her, 25 Dec 06:35): what it is and its level; under them
  // the upgrade; on the next line what it needs; the points under. One with no upgrade is dimmed (13:54: "The other cards
  // can be dimmed if not used"). A plan may go past the stockpile: what it is missing shows in red next to its picture,
  // in place of the amount ("it's enough to put the 182 and 15 in red next to their icons"); the points count what the
  // stockpile covers. key: where its two picks are saved, "<buff>|<row>", or "<buff>|n<what>" before it has a row.
  // What a plan is missing of one thing: its picture and the amount, red (her, 06:35: "It's enough to put the 182 and 15
  // in red next to their icons").
  protected lackChip(icon: string, full: string, words: string): string { return `<span class="short" title="${full}: ${words} missing"><img src="${ITEM(icon)}" alt="">${words}</span>`; }
  protected upgradeCard(key: string, row: UpgradeRow, title: string, picture: string, amounts: Amounts, points: number, short: Missing | undefined): string {
    const thing = UPGRADES[this.id][row.what];
    const planned = row.to > row.from;
    const needs = upgradeNeeds(this.id, amounts, row);
    const option = (value: number, words: string, picked: boolean) => `<option value="${value}"${picked ? ' selected' : ''}>${words}</option>`;
    const field = (path: string, words: string, options: string, on = false) => `<span class="sp-set-box${on ? ' on' : ''}"><select class="sp-set-pick" aria-label="${words}" data-plan="${path}">${options}</select></span>`;
    const need = (icon: string, full: string, amount: number, lacking: number, words: (value: number) => string) => !amount ? ''
      : lacking ? this.lackChip(icon, full, words(lacking)) : chip(icon, full, words(amount));
    // A building's level is picked in the site's own picker, the Fire Crystal levels from FC10 down and then the steps of
    // the one picked (her, 25 Dec 18:07); FC10 can be the level it is at, and then the card is the maxed building with what
    // it cost in all (17:36: "You will let us select FC10 too ... put the maxed thing ... the total cost").
    const top = thing.levels.length - 1, building = this.id === 'construction', maxed = building && row.from >= top;
    const level = (which: 'from' | 'to', words: string, shown: string, on = false) => building
      ? `<span class="sp-set-box${on ? ' on' : ''}"><button type="button" class="sp-set-pick sp-level" aria-label="${words}" data-prep="pop|level|${key}|${which}">${shown}</button></span>` : '';
    // A building's card, everything on its middle line (her, 25 Dec 18:47: "I don't like how things are aligned to the
    // edges ... They're not centered", "I want the points centered too"): its picture, its name, the level it is at and
    // the one it goes to, what that costs, the points. At its last level: MAX as a tiny pill at the right of its picture (19:08: "a
    // label that's going to sit like on the building ... and everything will become shorter"; 19:15: "a tiny thing, sits on
    // the right side in a pill"; the whole card opens its levels), and at the bottom what it cost in all under "Total cost".
    if (maxed) { const all = upgradeNeeds(this.id, amounts, { ...row, from: 0, to: top });
      return `<button type="button" class="sp-bcard building maxed${cardTurn(key, 'maxed')}" aria-label="${title}, level now" data-prep="pop|level|${key}|from"><span class="sp-bcard-shot"><img class="sp-bcard-pic" src="${ITEM(picture + '-fc10')}" alt=""><b class="sp-bcard-max">MAX</b></span><b class="sp-bcard-name">${title}</b>` +
        `<span class="sp-bcard-total"><span>Total cost</span><span class="sp-bcard-needs">${chip('form/FC', 'Fire Crystals', whole(all.crystals))}${all.refined ? chip('form/RFC', 'Refined Fire Crystals', whole(all.refined)) : ''}</span></span></button>`; }
    // Every building's card says what its upgrade is worth, whether or not the stockpile covers it (her, 25 Dec 20:12:
    // "I'm missing the estimated points ... Aren't the cards an object?"); where it does not, what is short is red and
    // the points are paler, and the calculator's total still counts only what the stockpile reaches.
    const worth = Math.round((needs.crystals * POINTS.crystals + needs.refined * POINTS.refined + needs.shards * POINTS.shards + needs.seconds / 60 * POINTS.minute) * valeriaBonus(amounts));
    if (building) return `<div class="sp-bcard building${planned ? ' planned' : ''}${cardTurn(key, planned ? 'planned' : 'idle')}"><img class="sp-bcard-pic" src="${ITEM(picture)}" alt=""><b class="sp-bcard-name">${title}</b>` +
      `<div class="sp-bcard-levels">${level('from', `${title}, level now`, this.levelWords(thing.levels[row.from]))}<span class="sp-arrow">→</span>${level('to', `${title}, upgrade to`, planned ? this.levelWords(thing.levels[row.to]) : '—', planned)}</div>` +
      `<div class="sp-bcard-needs">${planned ? need('form/FC', 'Fire Crystals', needs.crystals, short?.crystals ?? 0, whole) + need('form/FCS', 'Fire Crystal Shards', needs.shards, short?.shards ?? 0, whole) +
        need('form/RFC', 'Refined Fire Crystals', needs.refined, short?.refined ?? 0, whole) + need(this.speedup, 'Speedups', needs.seconds, short?.seconds ?? 0, timeText) : ''}</div>` +
      `<b class="sp-bcard-points${planned && points < worth ? ' part' : ''}"${planned && points < worth ? ` title="With what the stockpile has: +${whole(points)}"` : ''}>${planned ? `+${whole(worth)}` : ''}</b></div>`;
    return `<div class="sp-bcard${planned ? ' planned' : ''}"><div class="sp-bcard-head">${picture ? `<img src="${ITEM(picture)}" alt="">` : ''}` +
      `<div class="sp-bcard-what"><b>${title}</b>${building ? level('from', `${title}, level now`, this.levelWords(thing.levels[row.from])) : field(`${key}|from`, `${title}, level now`, thing.levels.slice(0, -1).map((name, at) => option(at, this.levelWords(name), at === row.from)).join(''))}</div></div>` +
      `<label class="sp-bcard-up"><span>Upgrade to</span>${building ? level('to', `${title}, upgrade to`, planned ? this.levelWords(thing.levels[row.to]) : '—', planned) : field(`${key}|to`, `${title}, upgrade to`, option(row.from, '—', !planned) + thing.levels.map((name, at) => at <= row.from ? '' : option(at, this.levelWords(name), at === row.to)).join(''), planned)}</label>` +
      `<div class="sp-bcard-needs">${planned ? need('form/FC', 'Fire Crystals', needs.crystals, short?.crystals ?? 0, whole) + need('form/FCS', 'Fire Crystal Shards', needs.shards, short?.shards ?? 0, whole) +
        need('form/RFC', 'Refined Fire Crystals', needs.refined, short?.refined ?? 0, whole) + need(this.speedup, 'Speedups', needs.seconds, short?.seconds ?? 0, timeText) : ''}</div>` +
      `<b class="sp-bcard-points">${planned && points > 0 ? `+${whole(points)}` : ''}</b></div>`;
  }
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
      `<div class="sp-row-info"><div class="sp-row-uses" title="What it uses">${this.uses(outcome.used)}</div>` +
      `<div class="sp-row-uses next">${short}${needs ? `<span class="sp-soft">Next step needs</span>${needs}<span class="sp-soft">more</span>` : ''}</div></div>` +
      `<b class="sp-row-points">+${whole(outcome.points)}</b>` +
      `<button type="button" class="sp-row-remove" data-prep="delrow|${key}" aria-label="Remove" title="Remove">×</button></div>`;
  }
}
class ConstructionBuff extends UpgradeKind {
  readonly id = 'construction' as const;
  readonly name = 'Construction';
  readonly addWords = 'Add building';
  // Every building has its row, in the buildings' order; one with nothing planned goes from its level to the same level.
  static everyBuilding(plans: Plans): void {
    const rows = plans.construction.rows;
    const place = (at: number) => { const found = BUILDING_ORDER.indexOf(UPGRADES.construction[at].name); return found < 0 ? BUILDING_ORDER.length : found; };
    const kept = UPGRADES.construction.map((_, at) => at).sort((x, y) => place(x) - place(y)).map(at => rows.find(row => row.what === at) ?? { what: at, from: 0, to: 0 });
    kept.forEach(row => { if (row.to < 0) row.to = row.from; });
    plans.construction.rows = kept;
  }
  // The buildings as widgets, all of them always there (her, 25 Dec 04:49-04:57: "display kind of like widgets of each
  // building ... warn them if they don't have enough materials ... what's left after they used ... they can also remove
  // planned constructions"): over them what the whole plan needs against the stockpile, each either what is left (green)
  // or what is missing (red); a widget is its name, its level now and the level planned, what that needs and its points;
  // its × takes the plan off.
  override calculator(plans: Plans, all: Outcomes, amounts: Amounts): string {
    const rows = plans.construction.rows;
    const outcome = all.construction;
    const missing = planMissing('construction', amounts, rows, all);
    const widgets = rows.map((row, index) => { const name = UPGRADES.construction[row.what].name;
      return this.upgradeCard(`construction|${index}`, row, name, 'buildings/' + name.toLowerCase().replace(/[^a-z]+/g, '-'), amounts, outcome.rows[index]?.points ?? 0, missing[index]); }).join('');
    // The cards' grid sits in a box that scrolls, so the grid itself is as tall as its cards need and every row of it
    // is as tall as the tallest card (in a grid that scrolls itself the rows came out different heights; her, 25 Dec
    // 20:21: "i said same size in both cases and yet i have different sizes in the same case").
    // The buildings' Edit (her, 26 Dec 14:58: "do the construction too"): the same button as a research tab's, at the right
    // end of the line that heads the tab.
    const edit = `<button type="button" class="edit-button sp-tab-edit" data-prep="pop|tabedit|construction" title="Levels and plan of the buildings">${EDIT_ICON.replace(/edit-icon-colour/g, 'edit-icon-construction')}<span><span class="words">Edit</span></span></button>`;
    return `<div class="sp-calc-tools has-edit">${this.speedBox(amounts)}${edit}</div><div class="sp-bscroll"><div class="sp-bgrid">${widgets}</div></div>`;
  }
  fromStock(a: Amounts, outcome: BuffOutcome): string {
    const refined = Math.max(0, Math.round((outcome.points - a.fireCrystals * POINTS.crystals) / POINTS.refined));
    return (a.fireCrystals ? this.stockRow('form/FC', whole(a.fireCrystals), `× ${whole(POINTS.crystals)}`, a.fireCrystals * POINTS.crystals) : '') +
      (refined ? this.stockRow('form/RFC', whole(refined), `× ${whole(POINTS.refined)}`, refined * POINTS.refined) : '');
  }
  readonly emptyWords = 'Add the buildings you plan to upgrade for exact points.';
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
  protected override levelWords(name: string): string { return `Lv. ${name}`; }
  // One row a research, none left "as far as it goes": a card says where its upgrade stops.
  static tidy(plans: Plans): void {
    const seen = new Set<number>();
    plans.research.rows = plans.research.rows.filter(row => { if (seen.has(row.what) || !UPGRADES.research[row.what]) return false; seen.add(row.what); if (row.to < 0) row.to = row.from; return true; });
  }
  // Research, split as the game and the wiki split it (her, 25 Dec 06:18: "in normal research T11, T12 ... is exactly what
  // we need"): the Research Center by its tree, Helios and Exalted by troop. A pick of the kind and of its tree or troop,
  // in words; then a card for each research of that group, the same card as a building's.
  override calculator(plans: Plans, all: Outcomes, amounts: Amounts): string {
    const rows = plans.research.rows, outcome = all.research;
    const missing = planMissing('research', amounts, rows, all);
    const groups = Array.from(new Set(UPGRADES.research.map(one => one.group)));
    const firstPlanned = rows.find(row => row.to > row.from);
    const group = groups.includes(prep.researchGroup) ? prep.researchGroup : firstPlanned ? UPGRADES.research[firstPlanned.what].group : groups.find(one => one.startsWith('Helios')) ?? groups[0];
    const [kind] = group.split(', ');
    const kinds = Array.from(new Set(groups.map(one => one.split(', ')[0])));
    const plannedIn = (test: (name: string) => boolean) => rows.filter(row => row.to > row.from && test(UPGRADES.research[row.what].group)).length;
    const tab = (to: string, words: string, on: boolean, count: number) => `<button type="button" role="tab" class="sp-tab${on ? ' on' : ''}" aria-selected="${on}" data-prep="rgroup|${to}">${words}${count ? `<i>${count}</i>` : ''}</button>`;
    const picks = `<div class="sp-groups"><div class="sp-tabs" role="tablist" aria-label="Research">${kinds.map(one => tab(groups.find(name => name.startsWith(one + ', ')) ?? one, one, one === kind, plannedIn(name => name.startsWith(one + ', ')))).join('')}</div>` +
      `<div class="sp-tabs" role="tablist" aria-label="${kind}">${groups.filter(one => one.startsWith(kind + ', ')).map(one => tab(one, one.split(', ')[1], one === group, plannedIn(name => name === one))).join('')}</div></div>`;
    if (treesOf(kind).length || kind === 'Exalted') {
      // While a level's pop-up is open the trees show that research as it was: they change, and move, once it is
      // confirmed (her, 25 Dec 20:27: "the animation is starting before confirm").
      const open = prep.pop?.kind === 'rlevel' ? prep.pop : null;
      const treeRows = !open ? rows : rows.map(row => row.what === open.what ? { ...row, from: open.was?.from ?? 0, to: open.was?.to ?? 0 } : row);
      // The research total less what the other kinds give, so that it reads the same as the calculator's total when only this kind is planned.
      const points = Math.max(0, outcome.points - rows.reduce((sum, row, index) => sum + (UPGRADES.research[row.what].group.startsWith(kind + ', ') ? 0 : outcome.rows[index]?.points ?? 0), 0));
      const kindTabs = `<div class="sp-tabs" role="tablist" aria-label="Research">${kinds.map(one => tab(groups.find(name => name.startsWith(one + ', ')) ?? one, one, one === kind, plannedIn(name => name.startsWith(one + ', ')))).join('')}</div>`;
      // Exalted: a troop's column shows its pieces until the five are at their last level or planned up to it, then its
      // tree, so that what comes after can be planned in the same go (her, 25 Dec 16:33: "if they select all of these to max
      // ... they should be able to plan the next ones too"); or the one asked for.
      const shapes = kind !== 'Exalted' ? treesOf(kind) : TROOPS.map(troop => { const both = exaltedOf(troop), asked = prep.exaltedShows[troop];
        // A piece that is only planned keeps the pieces on show, so that what is planned is in sight (her, 25 Dec 21:28: "Why
        // do I have one at exalted if I don't have anything planned"): the tree shows by itself only once all five pieces are
        // at their last level.
        const shows = asked ?? (this.partsAt(both.pieces.places.map(place => place.name), treeRows) < both.pieces.places.length ? 'pieces' : 'tree');
        // Once the pieces are on show they stay, the last one set to MAX too, until Research is asked for (her, 25 Dec 18:21:
        // "as soon as I am selecting max, it jumps to the other thing, and it shouldn't do that").
        if (shows === 'pieces') prep.exaltedShows[troop] = 'pieces';
        return shows === 'pieces' ? both.pieces : both.tree; });
      const shown = Math.min(prep.treeAt, shapes.length - 1);
      // Each tab (a troop's or a tree's own) has one Edit at the right of its title, never bigger than the title; it
      // opens what can be done to the whole tab: its levels to their last, its levels back to nothing, its plan cleared
      // (her, 26 Dec 13:42: "a reset button for the calculator, per tab also, like the max one"; 13:48: the levels now and
      // the planning are two things, and one must not be mistaken for the other; 13:56: "an edit button that gives you
      // options").
      // Each Edit's pencil has its own gradient: a phone hides the other tabs, and with them the one they would share.
      const setMax = (group: string) => `<button type="button" class="edit-button sp-tab-edit" data-prep="pop|tabedit|${group}" title="Levels and plan under ${group.split(', ')[1]}">${EDIT_ICON.replace(/edit-icon-colour/g, 'edit-icon-' + group.toLowerCase().replace(/[^a-z]+/g, '-'))}<span><span class="words">Edit</span></span></button>`;
      // One total for the trees, at the top right (her, 14:13: "we are just gonna keep one total somewhere"; 14:25: "The
      // points will be written at the top right").
      return `<div class="sp-calc-tools">${this.speedBox(amounts)}</div><div class="sp-groups">${kindTabs}<span class="sp-kind-total"><b>${points ? '+' + whole(points) : '0'}</b><span>points</span></span></div>` +
        `<div class="sp-tabs sp-tree-tabs" role="tablist">${shapes.map((shape, at) => `<button type="button" role="tab" class="sp-tab sp-tree-tab ${shape.tone}${at === shown ? ' on' : ''}" aria-selected="${at === shown}" data-prep="treeat|${at}">` +
          `${shape.tone === 'center' ? '' : `<i class="sp-troop-mark" style="--mask:url('${ITEM(`troops/${shape.tone === 'marksman' ? 'marksmen' : shape.tone}-class`)}')"></i>`}<span>${shape.title}</span></button>`).join('')}</div>` +
        `<div class="sp-trees in-${kind.toLowerCase().replace(/[^a-z]+/g, '-')}">${shapes.map((shape, at) => this.tree(shape, treeRows, missing, outcome, amounts, setMax(`${kind}, ${shape.title}`)).replace('<div class="sp-tree-slot">', `<div class="sp-tree-slot in-${kind.toLowerCase().replace(/[^a-z]+/g, '-')}-${at}${at === shown ? ' at' : ''}">`)).join('')}</div>`;
    }
    const cards = UPGRADES.research.map((thing, what) => {
      if (thing.group !== group) return '';
      const index = rows.findIndex(row => row.what === what);
      const row = index < 0 ? { what, from: 0, to: 0 } : rows[index];
      return this.upgradeCard(index < 0 ? `research|n${what}` : `research|${index}`, row, thing.name.replace(/^(Infantry|Lancer|Marksman): /, ''), '', amounts, index < 0 ? 0 : outcome.rows[index]?.points ?? 0, index < 0 ? undefined : missing[index]);
    }).join('');
    return `<div class="sp-calc-tools">${this.speedBox(amounts)}</div>${picks}<div class="sp-bgrid">${cards}</div>`;
  }
  // A troop's Helios tree. A research is its picture, as big as the place allows, with the level it is at written on it
  // as the game writes it ("6/12", "MAX") and set by tapping it (her, 15:03: "I would prefer we would have the current
  // level inside the picture ... and we can set it in there"). Under it only the upgrade: a small plus until one is
  // picked, then the level it goes to, marked as a building's is, and under that what it gives. Its name comes when the
  // pointer rests on it. One that the others do not open yet is dark; an upgrade planned past what the others allow says
  // what it needs. The only colour is the troop's, the one on the pictures' frames (her, 15:09).
  // Over the piece to upgrade next, its levels as the game's Gear Forging shows them: a part of the arc for each level,
  // the ones it has in the tree's colour, the ones planned in the colour of what is planned, the rest dark.
  private gauge(from: number, to: number, top: number): string {
    const radius = 54, span = 136 / top, gap = 11, point = (angle: number) => `${(radius * Math.cos(angle * Math.PI / 180)).toFixed(1)} ${(radius * Math.sin(angle * Math.PI / 180)).toFixed(1)}`;
    return `<svg class="sp-node-gauge" viewBox="-60 -60 120 120" aria-hidden="true">${Array.from({ length: top }, (_, at) => { const start = -158 + at * span + gap / 2, end = -158 + (at + 1) * span - gap / 2;
      return `<path class="${at < from ? 'has' : at < to ? 'plans' : ''}" d="M${point(start)}A${radius} ${radius} 0 0 1 ${point(end)}"/>`; }).join('')}</svg>`;
  }
  // How many of these researches are at their last level; or, with planned, at it or planned up to it.
  private partsAt(names: string[], rows: UpgradeRow[], planned = false): number {
    if (!RESEARCH_AT.size) UPGRADES.research.forEach((one, at) => RESEARCH_AT.set(one.name, at));
    return names.filter(name => { const what = RESEARCH_AT.get(name) ?? -1; const row = rows.find(one => one.what === what); return !!row && (planned ? Math.max(row.from, row.to) : row.from) >= UPGRADES.research[what].levels.length - 1; }).length;
  }
  private tree(shape: TreeShape, rows: UpgradeRow[], missing: Missing[], outcome: BuffOutcome, amounts: Amounts, beside = ''): string {
    if (!RESEARCH_AT.size) UPGRADES.research.forEach((one, at) => RESEARCH_AT.set(one.name, at));
    const rowOf = (name: string) => { const what = RESEARCH_AT.get(name) ?? -1; const index = rows.findIndex(row => row.what === what); return { what, index, row: index < 0 ? { what, from: 0, to: 0 } : rows[index] }; };
    const reached = (name: string) => { const { row } = rowOf(name); return Math.max(row.from, row.to); };
    const shortOf = new Map(shape.places.map(place => [place.name, place.short]));
    // Where everything stands now, and where it stood when the tree was last drawn: what has moved slides from there.
    const laid: TreeLaid = shape.lay ? shape.lay(name => { const { what, row } = rowOf(name); return { from: row.from, to: row.to, top: what < 0 ? 0 : UPGRADES.research[what].levels.length - 1 }; }) : shape;
    const id = `${prep.researchGroup.split(', ')[0]}|${shape.title}|${shape.places.length}`, was = TREE_WAS.get(id);
    const corner = (place: TreePlace): [number, number] => [place.x, place.y];
    // A line ends at a picture's edge; it is carried on to the picture's middle, under the picture, so that it stays
    // joined when a phone spreads the tree over its screen (her, 25 Dec 17:35: "why are the lines not connecting").
    const middleAt = (x: number, y: number) => laid.places.find(place => { const half = TREE.node / 2 * (place.scale ?? 1) + 7; return Math.abs(place.x - x) <= half && Math.abs(place.y - y) <= half; });
    const paths = laid.paths.map(path => { const numbers = path.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []; if (numbers.length < 4) return path;
      const first = middleAt(numbers[0], numbers[1]), last = middleAt(numbers[numbers.length - 2], numbers[numbers.length - 1]);
      return (first ? `M${first.x} ${first.y}L` + path.slice(1).replace(/^(-?[\d.]+) (-?[\d.]+)/, '$1 $2') : path) + (last ? `L${last.x} ${last.y}` : ''); });
    TREE_WAS.set(id, { at: new Map(laid.places.map(place => [place.name, corner(place)])), scales: new Map(laid.places.map(place => [place.name, place.scale ?? 1])), paths });
    // A line is in the tree's colour once the research it leads to can be researched (it has a level, or nothing it asks
    // for its next one is missing); until then it is grey (her, 25 Dec 18:31: "if the next one needs shield 6, then the
    // line will be gray").
    const asksOf = new Map(laid.places.map(place => [place.name, place.asks]));
    const openTo = (name: string) => { const { row } = rowOf(name); if (Math.max(row.from, row.to) > 0) return true;
      return !(asksOf.get(name)?.[row.from] ?? []).some(([other, needed]) => reached(other) < needed); };
    const off = (at: number) => { const lead = laid.leads?.[at]; return !!lead && !openTo(lead); };
    // Between the pieces, small arrows in their order instead of a line (her: "tiny cute arrows, like to show the progression").
    const pieces = laid.places.every(place => place.strict);
    // Each arrow is its own small mark on the page, turned to the way its line runs on the screen (so its angle is right
    // however the tree is spread), fainter at the piece it leaves and stronger towards the one it leads to (her, 18:37:
    // "try going from faded to stronger and fix the angles").
    const number = (value: number) => value.toFixed(2).replace(/\.?0+$/, '');
    const arrows = (marks: TreeMark[], grey: boolean): string => marks.map(mark => `<i class="sp-chev${grey ? ' off' : ''}${mark.wide ? ' wide' : ''}" style="left:calc(var(--ux, var(--u)) * ${number(mark.x)} + var(--u) * ${number(mark.ox)});` +
      `top:calc(var(--uy, var(--u)) * ${number(mark.y)} + var(--u) * ${number(mark.oy)});--dx:${number(mark.dx)};--dy:${number(mark.dy)};--dox:${number(mark.dox)};--doy:${number(mark.doy)};--o:${mark.strength.toFixed(2)}"></i>`).join('');
    const nodes = laid.places.map(place => {
      const [across, down] = corner(place), from = was?.at.get(place.name), moved = !!from && (from[0] !== across || from[1] !== down);
      const scaleWas = was?.scales.get(place.name), resized = scaleWas !== undefined && scaleWas !== (place.scale ?? 1);
      const at = `left:calc(var(--ux, var(--u)) * ${across});top:calc(var(--uy, var(--u)) * ${down})${place.scale ? `;--k:${place.scale.toFixed(4)}` : ''}${moved ? `;--from:${from[1]};--from-left:${from[0]}` : ''}${resized ? `;--k-from:${scaleWas.toFixed(4)}` : ''}`;
      const grew = (resized ? ' resized' : '') + (place.scale ? ' scaled' : '');
      // The Exalted troop, standing for its five pieces: how many of them are at their last level, and it opens them.
      if (place.parts) { const done = this.partsAt(place.parts, rows), all = place.parts.length;
        return `<div class="sp-node${this.partsAt(place.parts, rows, true) === all ? '' : ' locked'}${moved ? ' moved' : ''}" title="${place.name}" style="${at}"><button type="button" class="sp-node-pic ring" data-prep="xstep|${place.opens}|${shape.title}">${place.ring ? `<img class="sp-node-ring" src="${ITEM(place.ring)}" alt="">` : ''}<img src="${ITEM(place.picture)}" alt="${place.name}" style="--box:${place.box}"><b>${done === all ? 'MAX' : `${done}/${all}`}</b></button></div>`; }
      const { what, index, row } = rowOf(place.name);
      if (what < 0) return '';
      const thing = UPGRADES.research[what], top = thing.levels.length - 1, planned = row.to > row.from;
      const full = thing.name.replace(/^\w+: /, '');
      // The first level, from the one it is at to the one planned (or the next one), that the other researches do not allow.
      let lacks: [string, number] | undefined;
      for (let level = row.from + 1; level <= Math.max(row.to, Math.min(top, row.from + 1)) && !lacks; level++) lacks = (place.asks[level - 1] ?? []).find(([other, needed]) => reached(other) < needed);
      // What it needs, in few words; the level is left out when that research has only one.
      const needs = lacks ? `needs ${shortOf.get(lacks[0]) ?? lacks[0].replace(/^\w+: /, '')}${(UPGRADES.research[RESEARCH_AT.get(lacks[0]) ?? -1]?.levels.length ?? 0) > 2 ? ' ' + lacks[1] : ''}` : '';
      const lack = planned && index >= 0 ? missing[index] : undefined;
      const state = (planned ? ' planned' : '') + (lacks ? planned ? ' blocked' : ' locked' : '') + (planned && !lacks && lack && (lack.shards > 0 || lack.refined > 0 || lack.seconds > 0) ? ' short' : '');
      const words = (level: number) => level === top ? 'MAX' : `${level}/${top}`;
      const points = index >= 0 ? outcome.rows[index]?.points ?? 0 : 0;
      // Under an upgrade only its points, or what it waits for; what it costs, with what is missing in red, shows when
      // the pointer is on it (her, 25 Dec 18:38: "show the requirements for the upgrade we selected on hover"), and on a
      // phone in the picker the upgrade is chosen in.
      const gives = !planned ? '' : lacks ? `<span class="needs" title="${needs}">${needs}</span>` : points > 0 ? `<b>+${whole(points)}</b>` : '';
      // On a computer with the calculator at its full width the trees are as tall as their panel and the cost is written
      // under the upgrade (her, 25 Dec 20:25: "make it taller here and display the info we are hiding in the hover").
      const cost = planned && !lacks ? `<span class="${COST.under ? 'sp-node-costs' : `sp-node-cost${place.x > shape.width / 2 ? ' left' : ''}`}">${researchCost(amounts, row, lack)}</span>` : '';
      // One the game does not open yet cannot be set or planned: no arrow on its level, no plus.
      const closed = !!place.strict && !!lacks && !planned;
      const picking = prep.pop?.kind === 'rlevel' && prep.pop.what === what ? ' picking' : '';
      const frame = `class="sp-node-pic${place.tile ? ' tile' : ''}${place.ring ? ' ring' : ''}"`;
      const inside = `${place.ring ? `<img class="sp-node-ring" src="${ITEM(place.ring)}" alt="">` : ''}<img src="${ITEM(place.picture)}" alt="${full}" style="--box:${place.box}">`;
      return `<div class="sp-node${state}${moved ? ' moved' : ''}${grew}${place.low ? ' low' : ''}${place.big ? ' big' : ''}${closed ? ' closed' : ''}${picking}" title="${full}" style="${at}">` +
        (closed ? `<span ${frame}>${inside}${LOCK}</span>`
          : `<button type="button" ${frame} aria-label="${full}, level now" data-prep="pop|rlevel|${what}|from|${place.picture}|${place.box}">${inside}<b>${words(row.from)}</b></button>`) +
        (place.big ? this.gauge(row.from, row.to, top) : '') +
        (row.from < top && !closed ? `<button type="button" class="sp-node-up" aria-label="${full}, upgrade to" data-prep="pop|rlevel|${what}|to|${place.picture}|${place.box}"><span>${planned ? words(row.to) : place.big ? '+ Upgrade' : '+'}</span></button>` : '') +
        `<span class="sp-node-gives">${gives}</span>${cost}</div>`;
    }).join('');
    // At its head the troop's class logo in the troop's colour and the tree's name in the same colour, centred over it
    // (her, 14:54; 17:51: "use the coloured logo without the diamond but make the text the same").
    // The pieces, once all of them are at their last level or planned up to it, have the way to the tree at their head.
    const toTree = laid.places.every(place => place.strict) && this.partsAt(laid.places.map(place => place.name), rows, true) === laid.places.length
      ? `<button type="button" class="sp-tree-go" data-prep="xstep|tree|${shape.title}">Research ›</button>` : '';
    const head = !shape.head ? '' : `<div class="sp-tree-head">${toTree}${shape.tone === 'center' ? '' : `<i class="sp-troop-mark" style="--mask:url('${ITEM(`troops/${shape.tone === 'marksman' ? 'marksmen' : shape.tone}-class`)}')"></i>`}<span>${shape.title}</span>${beside}</div>`;
    return `<div class="sp-tree-slot"><div class="sp-tree ${shape.tone}${shape.line ? ' ' + shape.line : ''}${laid.places.every(place => place.strict) ? ' pieces' : ''}" style="--w:${shape.width};--h:${laid.height}">${head}<svg viewBox="0 0 ${shape.width} ${laid.height}" preserveAspectRatio="none" aria-hidden="true">${pieces ? '' : paths.map((path, at) => { const before = was?.paths[at];
      return before && before !== path ? `<path class="moved${off(at) ? ' off' : ''}" d="${path}" style="--was:path('${before}')"/>` : `<path${off(at) ? ' class="off"' : ''} d="${path}"/>`; }).join('')}</svg>${pieces ? (laid.marks ?? []).map((marks, at) => arrows(marks, off(at))).join('') : ''}${nodes}</div></div>`;
  }
  fromStock(a: Amounts, outcome: BuffOutcome): string {
    const refined = Math.max(0, Math.round((outcome.points - a.shards * POINTS.shards) / POINTS.refined));
    return (a.shards ? this.stockRow('form/FCS', whole(a.shards), `× ${whole(POINTS.shards)}`, a.shards * POINTS.shards) : '') +
      (refined ? this.stockRow('form/RFC', whole(refined), `× ${whole(POINTS.refined)}`, refined * POINTS.refined) : '');
  }
  readonly emptyWords = 'Add the research you plan to do for exact points.';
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
  // Not "Add troops" (her, 25 Dec 19:25: "It's I don't know, add training or something"): it adds the training, a
  // promotion and the Train, and is gone once both are there (19:31: "If we have promote and train we don't need a
  // second one, there's only those 2 options").
  readonly addWords = 'Add training';
  protected override canAdd(plans: Plans): boolean { return !(['promote', 'train'] as const).every(kind => plans.training.rows.some(row => row.kind === kind)); }
  fromStock(a: Amounts, outcome: BuffOutcome): string {
    const tier = prep.topTier || 11;
    return outcome.days > 0 ? this.stockRow('speedup-training', daysText(outcome.days), `of speedups, as T${tier} troops trained`, Math.round(trainingGuess(counted(a), outcome.days, tier) * valeriaBonus(a))) : '';
  }
  readonly emptyWords = 'Add the troops you plan to train or promote for exact points.';
  have(a: Amounts, outcome: BuffOutcome): string {
    return amountBox(this.speedup, 'Training speedups', 'trainingDays', a, 'days') + generalShareBox('trainingGeneralDays', a, outcome.generalLeft);
  }
  override estimate(outcome: BuffOutcome): { words: string; value: string } {
    if (outcome.calculated) return { words: 'points', value: (speedIsTyped(prep.mine.amounts) ? '' : '≈ ') + whole(outcome.points) };
    // Not calculated: its days of speedups as troops of his top tier; while the tier is not known, the days themselves.
    return { words: 'points', value: '≈ ' + whole(trainingGuess(counted(prep.mine.amounts), outcome.days, prep.topTier || 11) * valeriaBonus(prep.mine.amounts)) };
  }
  // The first rows: the promotion to his top tier and its training; after that, another promotion, before the training
  // (which takes all the speedups left).
  addRow(plans: Plans, topTier: number): void {
    const rows = plans.training.rows;
    const fresh = newTroopRows(topTier);
    if (!rows.length) { rows.push(...fresh); return; }
    // Whichever of the two is missing comes back: the promotion before the Train.
    const training = rows.findIndex(row => row.kind === 'train');
    if (training < 0) rows.push(fresh[fresh.length - 1]);
    else if (!rows.some(row => row.kind === 'promote') && fresh[0].kind === 'promote') rows.splice(training, 0, fresh[0]);
  }
  row(index: number, plans: Plans, outcome: RowOutcome): string {
    const row = plans.training.rows[index];
    const key = `training|${index}`;
    // Promote and Train are two cards built as the buildings' cards are, each with the pictures of the troops it makes
    // (the tier's Infantry, Lancer and Marksmen, by the site's own rule for a troop's picture), so the calculator is filled
    // the way Construction's is (her, 25 Dec 19:41: "it's a panel and it's empty ... why ... are we squeezing everything
    // on the same line with promote and train?"). There is no choice between the two to make (19:15), and only these
    // two (19:31). The tiers sit in the same chips as a building's levels and are picked in the site's picker.
    const troopPicture = (kind: string, tierOf: number) => ITEM(`troops/${kind}-${tierOf >= 12 ? 'exalted' : tierOf === 11 ? 'helios' : 't' + Math.max(1, Math.min(10, tierOf))}`);
    // Laid out as the game's own screens are (her screenshots of Troop Promotion and of a camp, 25 Dec 19:49): the
    // troops promoted at the left, two green arrows, the troops they become at the right, each tier under its pictures;
    // for Train the one tier's troops. A tier's three troops stand as one group, a little over each other.
    const group = (tierOf: number, chipOf: string) => `<span class="sp-troop-side"><span class="sp-troop-pics">${['infantry', 'lancer', 'marksmen'].map(kind => `<img src="${troopPicture(kind, tierOf)}" alt="">`).join('')}</span>${chipOf}</span>`;
    const ARROWS = '<svg class="sp-troop-go" viewBox="0 0 40 24" aria-hidden="true"><path class="faint" d="M3 2h8l8 10-8 10H3l8-10z"/><path d="M21 2h8l8 10-8 10h-8l8-10z"/></svg>';
    const tier = (field: 'from' | 'to', words: string, shown: number, on = false) =>
      `<span class="sp-set-box${on ? ' on' : ''}"><button type="button" class="sp-set-pick sp-level" aria-label="${words}" data-prep="pop|tier|${key}|${field}|${words}">T${shown}</button></span>`;
    const promote = row.kind === 'promote';
    const troops = promote
      ? `<label class="sp-box troops" title="Troops to promote"><input class="sp-box-in" inputmode="numeric" placeholder="0" aria-label="Troops to promote" data-plan="${key}|count" value="${typed(row.count)}"><i>troops</i></label>`
      // Train: left empty, the box shows how many troops the speedups left can train, as a suggestion; a number typed
      // there is the player's own, to check it (her, 25 Dec 20:06).
      : `<label class="sp-box troops left${row.count > 0 ? ' own' : outcome.reached ? ' reach' : ''}" title="Troops to train; left empty, as many as the speedups left can train"><input class="sp-box-in" inputmode="numeric" placeholder="${whole(outcome.most ?? outcome.reached)}" aria-label="Troops to train" data-plan="${key}|count" value="${typed(row.count)}"><i>troops</i></label>`;
    // Every number on the card says what it is (her, 25 Dec 20:08: "i can't even tell what those numbers are"): each
    // stands over its own few words, the troops' box over what it holds, and the card takes the room the panel has.
    const stat = (value: string, words: string, kind = '') => `<span class="sp-troop-stat${kind ? ' ' + kind : ''}"><b>${value}</b><i>${words}</i></span>`;
    const picture = (icon: string) => `<img src="${ITEM(icon)}" alt="">`;
    const lack = outcome.missing && row.count > outcome.reached ? outcome.missing : null;
    const planned = outcome.points > 0;
    const stats = (outcome.used.own >= 30 ? stat(picture(this.speedup) + timeText(outcome.used.own), 'Training speedups used') : '') +
      (outcome.used.general >= 30 ? stat(picture('speedup-general') + timeText(outcome.used.general), 'General speedups used') : '') +
      (lack ? stat(picture(this.speedup) + timeText(lack.own), `Speedups missing for ${whole(row.count - outcome.reached)} troops`, 'short') : '') +
      (planned ? stat('+' + whole(outcome.points), 'Points', 'points') : '');
    const holds = promote ? 'Troops to promote' : row.count > 0 ? 'Troops to train' : 'Troops your speedups can train';
    // Only a row beyond the two (one saved before) can be taken out.
    const stays = plans.training.rows.findIndex(one => one.kind === row.kind) === index;
    // Train is shown first, Promote second (her, 25 Dec 19:59: "Train is the main, promote 2nd"); the promotion is still
    // worked out first, since Train takes the speedups it leaves.
    return `<div class="sp-bcard building troop ${promote ? 'promote' : 'train'}${planned ? ' planned' : ''}">${stays ? '' : `<button type="button" class="sp-row-remove" data-prep="delrow|${key}" aria-label="Remove" title="Remove">×</button>`}` +
      `<b class="sp-bcard-name">${promote ? 'Promote' : 'Train'}</b>` +
      `<div class="sp-troop-line">${promote ? group(row.from, tier('from', 'From tier', row.from)) + ARROWS + group(row.to, tier('to', 'To tier', row.to, true)) : group(row.to, tier('to', 'Tier', row.to, true))}</div>` +
      `<div class="sp-troop-count">${troops}<i>${holds}</i></div>` +
      `<div class="sp-troop-stats">${stats}</div></div>`;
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
  // The day's number for one account and one set of plans; exact when every buff of the day is calculated.
  private dayPoints(one: { amounts: Amounts; plans: Plans }, plans: Plans, title: Title): { points: number; days: number; exact: boolean } {
    const amounts = counted(one.amounts, one.plans, (one as Partial<Applicant>).id);
    const all = outcomes(amounts, plans, TITLE_TRAINING[title]);
    const sum = this.buffs.reduce((so, buff) => ({ points: so.points + all[buff.id].points, days: so.days + all[buff.id].days }), { points: 0, days: 0 });
    // Training not calculated: its days of speedups as troops of the account's tier (the highest the site knows for it; the
    // eleventh while it knows none), at his training speed, the day's and the title's.
    if (this.has('training') && !all.training.calculated && all.training.days > 0) {
      const id = (one as Partial<Applicant>).id;
      const tier = (id && id !== myId() ? source?.tier?.(id) : prep.topTier) || 11;
      sum.points += Math.round(trainingGuess(amounts, all.training.days, tier, TITLE_TRAINING[title]) * valeriaBonus(one.amounts));
      sum.days = 0;
    }
    // Refined works on buildings and on research. Neither calculated and on different days: each day counts it, the most
    // he could bring to that day (25 Dec 04:07); Construction's own estimate took it from Research's.
    const refinedOnly = !all.construction.calculated && !all.research.calculated && this.has('research') && !this.has('construction');
    if (refinedOnly) sum.points += Math.round(one.amounts.refined * POINTS.refined * valeriaBonus(one.amounts));
    return { ...sum, exact: this.buffs.every(buff => all[buff.id].calculated) && (!this.has('training') || amounts === one.amounts) };
  }
  // What an account is estimated to make on this day with a title: its buffs' points together (her, 24 Dec 06:55: "we add
  // up those points for Monday"), and the days of a Training not calculated. Nothing planned: the rough estimate from
  // the stockpile. Planned: the plan's exact points. Planned only in part, its points under seven tenths of what the
  // stockpile alone would estimate: the stockpile's estimate, so that the best is found by what an account can bring and
  // not by how much of it he bothered to plan (her, 26 Dec 01:01: "if the difference between the stockpile and the planned
  // thing is big, compare stockpiles"; 01:16: "Even like 70%"). A number that is not exact is marked rough.
  estimate(one: { amounts: Amounts; plans: Plans }, title: Title = this.titles[0]): Estimate {
    const planned = this.dayPoints(one, one.plans, title);
    const stock = this.dayPoints(one, unplanned(one.plans), title);
    const partial = planned.points < PARTIAL_PLAN * stock.points;
    const used = partial ? stock : planned;
    return { points: used.points, days: used.days, rough: partial || !planned.exact };
  }
  // A list's key, as saved: the day and the title.
  listKey(title: Title): string { return this.day + '|' + title; }
  spotsOf(applicant: Applicant, title: Title): number[] { return applicant.spots[this.listKey(title)] ?? []; }
  // The day's date: the preparation's first day is Monday.
  dayNumber(prepStart: number): number { return prepStart + DAY_OFFSET[this.day]; }
}
// An estimate in a list: the points, short; days when there are no points to tell.
const estimateText = (one: Estimate) => (one.rough ? '≈ ' : '') + (one.days && !one.points ? daysText(one.days) : shortPoints(one.points));
// A plan counts as partial under this share of what the stockpile alone would estimate (her, 26 Dec 01:16).
const PARTIAL_PLAN = 0.7;
// The same levels with nothing planned on them: what the stockpile alone would estimate.
const unplanned = (plans: Plans): Plans => ({ construction: { ...plans.construction, rows: plans.construction.rows.map(row => ({ ...row, to: row.from })) },
  research: { ...plans.research, rows: plans.research.rows.map(row => ({ ...row, to: row.from })) }, training: { ...plans.training, rows: [] } });
// The best first: by points, then by days.
const byEstimate = (x: Estimate, y: Estimate) => y.points - x.points || y.days - x.days;

// What the page reads and saves, given by the site each time it draws: the preparation's Monday, the person's account
// that applies (null when he has none), the rows saved, what to do after a save, a player's name, picture and alliance
// by his in-game ID (null while they are not read or he is not known), and all the person's accounts that can answer here
// (main, alts, farms), for the swap on the page.
export interface PrepSource { prepDate: string; state: string; ready: boolean; me: Holder | null; accounts: (Holder & { kind: string })[]; settings: PrepSettingsRow | null; applications: PrepApplicationRow[];
  confirmed: PrepConfirmedRow[]; rejected: PrepRejectedRow[]; saved(): void; known(id: string): { name: string; avatar: string | null; tag: string } | null;
  tier?(id: string): number }
let source: PrepSource | null = null;
// The account answered for: the one picked on this page, else the one the player is on in the site. The pick is the page's
// own (her, 25 Dec 03:10: "I need to swap accounts strictly for this page").
const meNow = (): Holder | null => source?.accounts.find(one => one.id === prep.account) ?? source?.me ?? null;
const myId = () => meNow()?.id ?? 'me';
// An account's amounts with the training speed that is counted for it (countedAmounts), by its best troops: the game's
// read of it, and the troops its own plan trains, since the page reads only the person's own accounts. No id: the account
// whose calculator is drawn. The same amounts come back when the speed typed is the one counted.
const counted = (amounts: Amounts, plans: Plans = prep.mine.plans, id = prep.drawnFor || myId()): Amounts =>
  countedAmounts(amounts, Math.max(source?.tier?.(id) || (id === myId() ? prep.topTier : 0), ...plans.training.rows.map(row => row.to)));
const speedIsTyped = (amounts: Amounts): boolean => counted(amounts) === amounts;
// The other accounts' applications, as saved.
function othersApplications(): Applicant[] {
  return (source?.applications ?? []).filter(row => String(row.player_id) !== myId()).map(row => ({ id: String(row.player_id),
    name: row.player_name || String(row.player_id), tag: row.alliance_tag || '', amounts: readAmounts(row.amounts), plans: readPlans(row.plans), comments: row.comments ?? {}, spots: row.spots ?? {} }));
}

// What the page keeps while it is open.
const prep = {
  calcOpen: false,                 // on a phone: the calculator is open over the page
  annOpen: false,                  // on a phone: the schedule shows its names, not only its pictures
  pop: null as null | { kind: 'rule' } | { kind: 'tabedit'; group: string; near?: [number, number]; fromRight?: boolean } | { kind: 'export'; which: string; menu?: 'copy' | 'image'; copied?: boolean } | { kind: 'details'; player: string; buff: Buff; buffs: Buff[]; size?: [number, number] } | { kind: 'amount'; key: string; icon: string; name: string; unit: boolean; was: number } | { kind: 'accounts' } | { kind: 'reject'; key: string; player: string } | { kind: 'level'; key: string; field: 'from' | 'to'; was: number; near?: [number, number] } | { kind: 'comment'; key: string; was: string } | { kind: 'tier'; path: string; words: string; list: number[]; was: number; near?: [number, number] } | { kind: 'skill'; key: PlainAmount; picture: string; name: string; values: number[]; was: number; near?: [number, number] } | { kind: 'rlevel'; what: number; field: 'from' | 'to'; picture: string; box: number; was: { from: number; to: number } | null; near?: [number, number] },   // on a phone: what is open over the page to set an amount or swap the account
  researchGroup: '' as string,     // the research group whose cards show: "Helios, Infantry"
  fold: { stock: false, buffs: false },   // the stockpile and the calculator's settings folded away, for more room under them
  treeAt: 0,                       // on a phone: which of the trees side by side is on the screen (Infantry, Lancer, Marksman)
  exaltedShows: {} as Record<string, string | undefined>,   // Exalted, by troop: 'pieces' or 'tree' when asked for; else by whether its pieces are done
  days: { construction: 'mon', research: 'mon', training: 'thu' } as Record<Buff, Day>,
  settingsOpen: false,
  opened: '' as string,            // "<day>|<title>|<spot>": the spot whose applications are open
  vpTraining: false,               // R4s' setting: the Vice President on Training day too, his list beside the Minister's
  phoneCard: '' as string,         // on a phone: which buff day shows
  confirmed: {} as Record<string, Holder>,  // "<day>|<title>|<spot>": who holds it
  rejected: new Set<string>(),     // "<day>|<title>|<spot>|<player>": applications an R4 turned down for that spot
  rejectedWhy: new Map<string, string>(),   // the same key: what the R4 wrote when turning it down
  saving: 0,                       // saves on their way; until they are back the page keeps its own copy
  loadedFor: '',                   // the preparation and account the player's application was read for
  account: '' as string,           // the account picked on the page to answer for ('' = the one he is on in the site)
  calculator: 'construction' as Buff,  // the buff the calculator shows
  notes: [] as Buff[],             // the buffs whose comment box is open
  prepStart: 0,                    // the day number of the preparation's Monday
  today: 0,                        // today's day number, as the page was last drawn
  drawnFor: '',                    // the player whose calculator is being drawn, when it is not the page's own
  topTier: 0,                      // the person's highest troop tier, 0 until read
  // The player's application: what he has, his calculators, his comments, his spots per list.
  mine: { amounts: { ...BLANK_AMOUNTS }, plans: blankPlans(), comments: {} as Record<string, string>, spots: {} as Record<string, number[]> },
  // What the player is asked before it is done: taking back an application, or giving up a confirmed spot.
  asking: null as null | { what: 'withdraw' | 'giveup'; key: string },
  // Add appointment (R4s): open, the title and the list picked, a word when something is missing.
  adding: { open: false, title: '' as '' | Title, list: '', missing: '', spot: -1, time: -1, times: false },
  copiedId: '' as string,          // the player whose ID was copied last: his icon keeps the Copied look, as on Transfers
  toast: null as null | { words: string; undo?: () => void; comment?: string; until?: number }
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
export const spotText = (spot: number) => clock(spot) + '-' + (spot === 47 ? '24:00' : clock(spot + 1));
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
function announcement(prepStart: number, today: number, admin: boolean): string {
  const days = sections().map(section => {
    const day = section.dayNumber(prepStart);
    const skills = section.buffs.map(buff => { const skill = SKILL[buff.id];
      return `<div class="sp-ann-skill"><img src="${ITEM(skill.picture)}" alt=""><span><b>${skill.name}</b><i><em>${skill.value}</em> ${skill.speed}</i></span></div>`; }).join('');
    return `<div class="sp-ann-day${day === today ? ' now' : ''}">${dateText(day)}<div class="sp-ann-skills">${skills}</div></div>`;
  }).join('');
  return `<section class="sp-announce${prep.annOpen ? ' open' : ''}" aria-label="State buff schedule"><div class="sp-ann-title"><img src="${ITEM('events/president')}" alt=""${admin ? ' class="sp-ann-set" data-prep="settings"' : ''}><span><b>State buff</b><b>Schedule</b></span></div>` +
    `<div class="sp-ann-days" data-prep="ann|toggle">${days}</div></section>`;
}

// Who is answered for (her, 25 Dec 03:13: "I need to see for which account I'm answering for"), for a person with several
// accounts: his picture, what the account is over its name; beside it the photos of his other accounts, farms too: a tap on
// one swaps to it, as on the profile (notes/pages/player-page.md), for this page only.
const KIND_NAMES: Record<string, string> = { main: 'Main', alt: 'Alt', farm: 'Farm' };
// A name written so that it breaks where its parts meet (her, 26 Dec 00:38: "names like mine ... have to be split where
// you find the space first ... a space or an underscore"). The game's names often hold a space no browser breaks at
// (hers is a no-break space), so the line broke inside the word after it: such spaces are written as plain ones, and a
// break is allowed after an underscore, a dot or a dash.
const nameInParts = (name: string): string => escapeForPage(name).replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ').replace(/([_.\-·|])(?=.)/g, '$1<wbr>');
function accountLine(): string {
  const all = source?.accounts ?? [];
  const me = meNow();
  if (!me) return '';
  const kind = (id: string) => KIND_NAMES[all.find(one => one.id === id)?.kind ?? ''] ?? '';
  const others = all.filter(one => one.id !== me.id).map(one => { const face = faceOf(one);
    return `<button type="button" class="sp-account-other" data-prep="as|${one.id}" title="${escapeForPage(face.name)}${kind(one.id) ? ' · ' + kind(one.id) : ''}" aria-label="Answer for ${escapeForPage(face.name)}">${face.picture}</button>`; }).join('');
  const face = faceOf(me);
  return `<div class="sp-account" style="order:0"><span class="sp-account-on" data-prep="pop|accounts">${face.picture}<span class="sp-account-text">` +
    `<b>${nameInParts(face.name)}</b></span></span><span class="sp-account-others">${others}</span></div>`;
}

// The calculator, one under the cards, always there (her, 25 Dec 03:15: "the calculator will be under those cards, and we
// can swap between construction, research, and training"): its name and the speed of the buff shown, the switch between
// the three buffs, then that buff's rows, the button that adds one and the total. A buff without a row is estimated from
// the amounts alone.

// The left side: who is answered for, a card per buff for what he has, then the calculator.
// A level as the game marks it: a Fire Crystal level is its badge (public/images/troops/fc1 to fc10), a step inside it the
// badge and its number ("FC5-2"); the levels before the first badge are their words ("30", "30-3").

// The player's stock (her, 25 Dec 04:03: "just have them insert their stockpile ... 4 types of speeds and then 3 types of
// materials, and that's it"): seven items as the site shows items, the picture in its tile, the amount typed under it, its
// name under that; the four speedups in days, then the three materials.
// How much can be typed in a stockpile box, so the whole number always shows in it (her, 25 Dec 19:21: "why do I not have
// any limit to this? Like I can type millions? ... you're not even gonna show me the full number"): days up to 9,999, items
// up to 999,999; the boxes take that many characters and a larger number is brought down to the limit.
const STOCK_DIGITS = { days: 4, items: 7 };
const STOCK_MOST = { days: 9999, items: 999999 };
const STOCK_ITEMS: (keyof Amounts)[] = ['fireCrystals', 'shards', 'refined', 'researchRefined'];
// A speed from Bonus Overview is a percentage: five characters, 999.9 at most, so that a number typed on and on stays
// in its box and in its card (her, 25 Dec 21:23: "it just lets me try to insert 1 million").
const SPEED_DIGITS = 5, SPEED_MOST = 999.9;
const stockNumber = (key: keyof Amounts, text: string) => { const value = typedNumber(text);
  return String(key).endsWith('Speed') ? Math.min(value, SPEED_MOST) : String(key).endsWith('Days') ? Math.min(value, STOCK_MOST.days) : STOCK_ITEMS.includes(key) ? Math.min(value, STOCK_MOST.items) : value; };
function stockItem(icon: string, full: string, key: PlainAmount, a: Amounts, left: number | null, unit = false): string {
  const words = left === null ? '' : unit ? timeText(Math.abs(left) * DAY_SECONDS) : whole(Math.abs(left));
  return `<label class="sp-item" title="${full}${unit ? ', in days' : ''}"><img src="${ITEM(icon)}" alt="">` +
    // On a phone the row shows each amount short (12.5K) and the box to type in opens under the row for the one tapped.
    `<b class="sp-item-short" data-prep="pop|amount|${key}|${icon}|${full}|${unit ? 1 : 0}">${shortAmount(Number(a[key]) || 0)}${unit ? 'd' : ''}</b>` +
    `<span class="sp-item-field"><input class="sp-box-in" inputmode="decimal" placeholder="0" maxlength="${unit ? STOCK_DIGITS.days : STOCK_DIGITS.items}" aria-label="${full}${unit ? ', days' : ''}" data-amount="${key}" value="${typed(a[key])}">${unit ? `<i><span>days</span><span>d</span></i>` : ''}</span>` +
    `<em class="sp-item-left${left !== null && left < 0 ? ' short' : ''}">${left === null ? '' : `${words}<span> ${left < 0 ? 'short' : 'left'}</span>`}</em></label>`;
}
// What the plans leave of each thing in the stockpile (null while no plan uses it): the amount less what every calculated
// row uses; the speedups in days.
function usedByPlans(all: Outcomes): { crystals: number; refined: number; shards: number; general: number; construction: number; research: number; training: number } {
  const used = { crystals: 0, refined: 0, shards: 0, general: 0, construction: 0, research: 0, training: 0 };
  BUFF_ORDER.forEach(id => all[id].rows.forEach(row => { used.crystals += row.used.crystals; used.refined += row.used.refined; used.shards += row.used.shards; used.general += row.used.general; used[id] += row.used.own; }));
  return used;
}
// What each upgrade's plan is missing (her, 25 Dec 06:35: "maybe someone wants to plan how to get to FC7, and they will
// push all of these beyond what they have right now, but they will know how many more materials they need"): the part of
// its plan the stockpile did not cover, less what is still left once everything covered is taken, the upgrades in their
// order. Added up, it is what the whole plan needs over the stockpile.
type Missing = { crystals: number; shards: number; refined: number; seconds: number };
function researchCost(a: Amounts, row: UpgradeRow, lack: Missing | undefined): string {
  const needs = upgradeNeeds('research', a, row);
  const one = (icon: string, full: string, amount: number, lacking: number, words: (value: number) => string) => !amount ? ''
    : lacking ? `<span class="short" title="${full}: ${words(lacking)} missing"><img src="${ITEM(icon)}" alt="">${words(lacking)}</span>` : chip(icon, full, words(amount));
  return one('form/FCS', 'Fire Crystal Shards', needs.shards, lack?.shards ?? 0, whole) + one('form/RFC', 'Refined Fire Crystals', needs.refined, lack?.refined ?? 0, whole) +
    one(BUFF_KINDS.research.speedup, 'Speedups', needs.seconds, lack?.seconds ?? 0, timeText);
}
function planMissing(id: 'construction' | 'research', a: Amounts, rows: UpgradeRow[], all: Outcomes): Missing[] {
  const used = usedByPlans(all);
  const ownDays = id === 'construction' ? a.constructionDays : a.researchDays;
  const left = { crystals: Math.max(0, a.fireCrystals - used.crystals), shards: Math.max(0, a.shards - used.shards), refined: Math.max(0, a.refined - used.refined),
    seconds: Math.max(0, (ownDays + a.generalDays) * DAY_SECONDS - used[id] - used.general) };
  const kinds: (keyof Missing)[] = ['crystals', 'shards', 'refined', 'seconds'];
  return rows.map((row, index) => {
    const needs = upgradeNeeds(id, a, row), got = all[id].rows[index]?.used;
    const taken: Missing = { crystals: got?.crystals ?? 0, shards: got?.shards ?? 0, refined: got?.refined ?? 0, seconds: got ? got.own + got.general : 0 };
    const short: Missing = { crystals: 0, shards: 0, refined: 0, seconds: 0 };
    kinds.forEach(kind => { const open = Math.max(0, needs[kind] - taken[kind]); short[kind] = Math.max(0, open - left[kind]); left[kind] = Math.max(0, left[kind] - open); });
    if (short.seconds < 60) short.seconds = 0;
    return short;
  });
}
function stockLeft(a: Amounts, all: Outcomes): Record<'general' | 'construction' | 'research' | 'training' | 'crystals' | 'shards' | 'refined', number | null> {
  const used = usedByPlans(all);
  const left = (have: number, taken: number) => taken > 0 ? have - taken : null;
  const sum = (id: 'construction' | 'research') => planMissing(id, a, prep.mine.plans[id].rows, all).reduce((total, one) => ({ crystals: total.crystals + one.crystals, shards: total.shards + one.shards,
    refined: total.refined + one.refined, seconds: total.seconds + one.seconds }), { crystals: 0, shards: 0, refined: 0, seconds: 0 });
  const building = sum('construction'), studying = sum('research');
  const or = (short: number, otherwise: number | null) => short > 0 ? -short : otherwise;
  return { general: left(a.generalDays, used.general / DAY_SECONDS), construction: or(building.seconds / DAY_SECONDS, left(a.constructionDays, used.construction / DAY_SECONDS)),
    research: or(studying.seconds / DAY_SECONDS, left(a.researchDays, used.research / DAY_SECONDS)), training: left(a.trainingDays, used.training / DAY_SECONDS), crystals: or(building.crystals, left(a.fireCrystals, used.crystals)),
    shards: or(studying.shards, left(a.shards, used.shards)), refined: or(building.refined + studying.refined, left(a.refined, used.refined)) };
}
// The player's stockpile (her, 25 Dec 04:03: "4 types of speeds and then 3 types of materials, and that's it"; 05:07: "one
// row at the top ... how much is left after construction planning"): each item its picture, the box its amount is typed
// in, and under it what the plans leave.
function stockMarkup(a: Amounts, all: Outcomes): string {
  const left = stockLeft(a, all);
  return `<div class="sp-stock${prep.fold.stock ? ' folded' : ''}"><button type="button" class="sp-part-title sp-fold" data-prep="fold|stock" aria-expanded="${!prep.fold.stock}">Stockpile${FOLD}</button><div class="sp-stock-items">` +
    stockItem('speedup-general', 'General speedups', 'generalDays', a, left.general, true) + stockItem('speedup-construction', 'Construction speedups', 'constructionDays', a, left.construction, true) +
    stockItem('speedup-research', 'Research speedups', 'researchDays', a, left.research, true) + stockItem('speedup-training', 'Training speedups', 'trainingDays', a, left.training, true) +
    stockItem('form/FC', 'Fire Crystals', 'fireCrystals', a, left.crystals) + stockItem('form/FCS', 'Fire Crystal Shards', 'shards', a, left.shards) + stockItem('form/RFC', 'Refined Fire Crystals', 'refined', a, left.refined) + `</div></div>`;
}
// On a phone, what opens over the page (her, 25 Dec 17:11: "setting elements will be done through a pop-up. We tap on
// them, we get the pop-up, we enter the quantity, we hit confirm or cancel"): an amount of the stockpile, with its
// picture, the amount and its name under it; or the accounts to answer for, each a tile with its picture and its name.
// A copy of someone's plans made ready for the calculators, as the player's own are before they draw.
function tidied(saved: Plans): Plans {
  const plans = readPlans(JSON.parse(JSON.stringify(saved)));
  ConstructionBuff.everyBuilding(plans);
  ResearchBuff.tidy(plans);
  return plans;
}
// An applicant's calculator, for R4s: the calculator as it is on the page, filled with what he planned, as wide and tall
// as the one on the page (on a phone over the whole screen, as the player's own opens). Its tabs are the day's buffs.
// Nothing in it can be changed: its boxes are off and a press on anything but its tabs and its trees' steps does nothing.
function detailsPop(pop: { player: string; buff: Buff; buffs: Buff[]; size?: [number, number] }): string {
  const one = applicants().get(pop.player);
  if (!one) return '';
  const plans = tidied(one.plans);
  const all = outcomes(counted(one.amounts, plans, one.id), plans), kind = BUFF_KINDS[pop.buff], face = faceOf(one);
  // The calculators read the page's own player in a few places (his tier, his training speed): his for as long as they draw.
  const mine = prep.mine, tier = prep.topTier;
  prep.drawnFor = one.id;
  let body = '', estimate = { words: '', value: '' };
  prep.mine = { ...mine, amounts: one.amounts, plans };
  prep.topTier = (one.id !== myId() ? source?.tier?.(one.id) : tier) || tier;
  try { estimate = kind.estimate(all[pop.buff]); body = kind.calculator(plans, all, one.amounts); } finally { prep.mine = mine; prep.topTier = tier; prep.drawnFor = ''; }
  body = body.replace(/<(input|select|textarea) /g, '<$1 disabled ');
  const tabs = pop.buffs.length > 1 ? `<div class="sp-tabs" role="tablist">${pop.buffs.map(id => `<button type="button" role="tab" class="sp-tab${id === pop.buff ? ' on' : ''}" aria-selected="${id === pop.buff}" data-prep="details|${id}">${BUFF_KINDS[id].name}</button>`).join('')}</div>` : '';
  return `<div class="sp-pop" data-prep="pop|ok"><div class="sp-calculator sp-details${pop.size ? '' : ' open'}" data-buff="${pop.buff}" data-prep="pop|stay"${pop.size ? ` style="width:${pop.size[0]}px;height:${pop.size[1]}px"` : ''}>` +
    `<div class="sp-calc-head"><span class="sp-details-who">${face.picture}<b>${escapeForPage(face.name)}</b><small>${escapeForPage(face.tag)}</small></span>` +
    `<span class="sp-estimate sp-calc-total"><b>${estimate.value}</b><span>${estimate.words}</span></span><button type="button" class="sp-calc-close" data-prep="pop|ok" aria-label="Close">${CLOSE_MARK}</button>${tabs}</div>` +
    body + `</div></div>`;
}
function popMarkup(outcomesNow: Outcomes): string {
  const pop = prep.pop;
  if (!pop) return '';
  if (pop.kind === 'details') return detailsPop(pop);
  if (pop.kind === 'export') return exportPop(pop);
  if (pop.kind === 'tabedit') {
    const { rows, list } = tabThings(pop.group), mine = list.map(one => ({ top: one.top, row: rows.find(row => row.what === one.at) }));
    const can = { max: mine.some(one => (one.row?.from ?? 0) < one.top), reset: mine.some(one => (one.row?.from ?? 0) > 0),
      clear: mine.some(one => !!one.row && (one.row.to < 0 || one.row.to > one.row.from)) };
    const act = (on: boolean, verb: string, words: string) => on ? `<button type="button" class="sp-btn" data-prep="${verb}|${pop.group}">${words}</button>` : '';
    return `<div class="sp-pop${pop.near ? ' near' : ''}" data-prep="pop|ok"><div class="sp-pop-card sp-pop-tabedit" data-prep="pop|stay"${pop.near ? ` style="${pop.fromRight ? 'left:auto;right' : 'left'}:${Math.round(pop.near[0])}px;top:${Math.round(pop.near[1])}px"` : ''}><div class="sp-pop-head"><b>${pop.group === 'construction' ? 'Buildings' : escapeForPage(pop.group.replace(', ', ' · '))}</b><button type="button" class="sp-pop-x" data-prep="pop|ok" aria-label="Close">${CLOSE_MARK}</button></div>` +
      `<div class="sp-tabedit-acts">${act(can.max, 'allmax', 'Max levels')}${act(can.reset, 'tabreset', 'Reset levels')}${act(can.clear, 'tabclear', 'Clear plan')}</div></div></div>`;
  }
  if (pop.kind === 'rule') return `<div class="sp-pop" data-prep="pop|ok"><div class="sp-pop-card sp-pop-rule" data-prep="pop|stay"><div class="sp-rule-head">${WARN_MARK}<span><em>Warning</em><b>Cancelling an upgrade takes its points back</b></span><button type="button" class="sp-pop-x" data-prep="pop|ok" aria-label="Close">${CLOSE_MARK}</button></div>` +
    `<p class="sp-pop-line sp-rule-lead">${CANCEL_RULE.lead}</p><p class="sp-rule-acts">${CANCEL_RULE.acts.map(act => `<span>${act}</span>`).join('')}</p>` +
    `<p class="sp-pop-line sp-rule-result">${CANCEL_RULE.result}</p><p class="sp-pop-from">Game update of 21 Dec 2026</p></div></div>`;
  if (pop.kind === 'amount') return `<div class="sp-pop" data-prep="pop|cancel"><div class="sp-pop-card sp-pop-amount" data-prep="pop|stay"><img class="sp-pop-pic" src="${ITEM(pop.icon)}" alt="">` +
    `<label class="sp-pop-field"><input class="sp-box-in" inputmode="decimal" placeholder="0" maxlength="${pop.unit ? STOCK_DIGITS.days : STOCK_DIGITS.items}" aria-label="${pop.name}" data-amount="${pop.key}" data-pop-input value="${typed(prep.mine.amounts[pop.key as PlainAmount])}">${pop.unit ? '<i>days</i>' : ''}</label>` +
    `<span class="sp-pop-name">${pop.name}</span>` +
    `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-prep="pop|cancel">Cancel</button><button type="button" class="sp-pop-yes" data-prep="pop|ok">Confirm</button></div></div></div>`;
  // A level's picker (a building's, a research's, a troop's tier; the level now and the upgrade's) has no Confirm: the
  // one pressed is the level, and a press anywhere else closes the picker and keeps it (her, 26 Dec 00:11: "I don't want
  // confirm for the current level"). An upgrade is let go by pressing its level again; with Cancel and Confirm a press
  // away brought it back (01:29: "I cannot unselect the one I have selected").
  if (pop.kind === 'level') {
    const [, at] = pop.key.split('|'), row = prep.mine.plans.construction.rows[Number(at)];
    if (!row) return '';
    const thing = UPGRADES.construction[row.what], names = thing.levels, now = pop.field === 'from' ? row.from : row.to > row.from ? row.to : -1;
    // The levels by their Fire Crystal level ("FC9", "FC9-1" ... are FC9's five steps), the highest first.
    const tiers: { name: string; steps: number[] }[] = [];
    names.forEach((name, index) => { const base = name.split('-')[0]; const last = tiers[tiers.length - 1]; if (last?.name === base) last.steps.push(index); else tiers.push({ name: base, steps: [index] }); });
    const open = (index: number) => pop.field === 'from' || index > row.from;
    const picked = tiers.find(tier => tier.steps.includes(now));
    const tile = (tier: { name: string; steps: number[] }) => { const first = tier.steps.find(open), badge = /^FC(\d+)$/.exec(tier.name);
      return `<button type="button" class="sp-tier${tier === picked ? ' on' : ''}"${first === undefined ? ' disabled' : ` data-prep="lvl|${first}"`}>${badge ? `<img src="${ITEM('troops/fc' + badge[1])}" alt="">` : ''}<b>${tier.name}</b></button>`; };
    return `<div class="sp-pop${pop.near ? ' near' : ''}" data-prep="pop|ok"><div class="sp-pop-card sp-pop-level" data-prep="pop|stay"${pop.near ? ` style="left:${Math.round(pop.near[0])}px;top:${Math.round(pop.near[1])}px"` : ''}><div class="sp-pop-head"><img src="${ITEM('buildings/' + thing.name.toLowerCase().replace(/[^a-z]+/g, '-'))}" alt="">` +
      `<span class="sp-pop-what"><b>${thing.name}</b><i>${pop.field === 'from' ? 'Level now' : 'Upgrade to'}</i></span></div>` +
      `<div class="sp-tiers">${tiers.slice().reverse().map(tile).join('')}</div>` +
      (picked && picked.steps.length > 1 ? `<div class="sp-steps">${picked.steps.map(index => `<button type="button" class="tr-pick${index === now ? ' on' : ''}" aria-pressed="${index === now}"${open(index) ? ` data-prep="lvl|${index}"` : ' disabled'}>${names[index]}</button>`).join('')}</div>` : '') +
      `</div></div>`;
  }
  if (pop.kind === 'tier') {
    // A troop tier, in the site's own picker: tiles, the highest first.
    const [, at, field] = pop.path.split('|'), row = prep.mine.plans.training.rows[Number(at)], now = row ? (field === 'from' ? row.from : row.to) : -1;
    return `<div class="sp-pop${pop.near ? ' near' : ''}" data-prep="pop|ok"><div class="sp-pop-card sp-pop-level" data-prep="pop|stay"${pop.near ? ` style="left:${Math.round(pop.near[0])}px;top:${Math.round(pop.near[1])}px"` : ''}><div class="sp-pop-head">` +
      `<span class="sp-pop-what"><b>${pop.words}</b></span></div>` +
      `<div class="sp-tiers plain six">${pop.list.slice().reverse().map(tier => `<button type="button" class="sp-tier${tier === now ? ' on' : ''}" data-prep="tier|${tier}"><b>T${tier}</b></button>`).join('')}</div>` +
      `</div></div>`;
  }
  if (pop.kind === 'skill') {
    // A skill's level, in the site's own picker like every other level: tiles, the highest first.
    const now = Math.round(Number(prep.mine.amounts[pop.key]) || 0);
    // No Confirm: the level pressed is the level, and a press anywhere else closes the picker (her, 25 Dec 21:23: "for
    // setting skills, I really don't think we should need a confirm. Clicking away is enough").
    return `<div class="sp-pop${pop.near ? ' near' : ''}" data-prep="pop|ok"><div class="sp-pop-card sp-pop-level" data-prep="pop|stay"${pop.near ? ` style="left:${Math.round(pop.near[0])}px;top:${Math.round(pop.near[1])}px"` : ''}><div class="sp-pop-head"><img src="${ITEM(pop.key === 'globe' ? globePicture(now) : pop.picture)}" alt="">` +
      `<span class="sp-pop-what"><b>${pop.name}</b></span></div>` +
      `<div class="sp-tiers plain${pop.values.length === 6 ? ' six' : ''}">${pop.values.map((value, at) => `<button type="button" class="sp-tier${value === now ? ' on' : ''}" data-prep="skl|${value}"><b>Lv. ${at + 1}</b></button>`).reverse().join('')}</div></div></div>`;
  }
  if (pop.kind === 'rlevel') {
    // A research's level, in the site's own picker (her, 25 Dec 18:21: the phone's own list "is not in our style", and
    // fifty levels cannot be shown): the levels as tiles, the highest first, the rest by scrolling.
    const thing = UPGRADES.research[pop.what], top = thing.levels.length - 1, row = prep.mine.plans.research.rows.find(one => one.what === pop.what) ?? { from: 0, to: 0 };
    const name = thing.name.replace(/^\w+: /, ''), now = pop.field === 'from' ? row.from : row.to > row.from ? row.to : -1;
    const words = (level: number) => level === top ? 'MAX' : `${level}/${top}`;
    const levels = Array.from({ length: top + 1 }, (_, at) => top - at).filter(level => pop.field === 'from' || level > row.from);
    return `<div class="sp-pop${pop.near ? ' near' : ''}" data-prep="pop|ok"><div class="sp-pop-card sp-pop-level" data-prep="pop|stay"${pop.near ? ` style="left:${Math.round(pop.near[0])}px;top:${Math.round(pop.near[1])}px"` : ''}><div class="sp-pop-head"><span class="sp-pop-pic"><img src="${ITEM(pop.picture)}" alt="" style="--k:${(pop.box / TREE.node).toFixed(3)}"></span>` +
      `<span class="sp-pop-what"><b>${name}</b><i>${pop.field === 'from' ? 'Level now' : 'Upgrade to'}</i></span></div>` +
      `<div class="sp-tiers plain${levels.length <= 6 ? ' three' : ''}">${levels.map(level => `<button type="button" class="sp-tier${level === now ? ' on' : ''}" data-prep="rlvl|${level}"><b>${words(level)}</b></button>`).join('')}` +
      `</div>` +
      (pop.field === 'to' && now > row.from ? (() => { const rows = prep.mine.plans.research.rows, index = rows.findIndex(one => one.what === pop.what), points = outcomesNow.research.rows[index]?.points ?? 0;
        return `<div class="sp-pop-cost">${researchCost(prep.mine.amounts, rows[index], planMissing('research', prep.mine.amounts, rows, outcomesNow)[index])}${points > 0 ? `<b>+${whole(points)}</b>` : ''}</div>`; })() : '') +
      `</div></div>`;
  }
  if (pop.kind === 'reject') { const [, , spot] = pop.key.split('|'), who = holderOf(pop.player);
    return `<div class="sp-pop" data-prep="pop|ok"><div class="sp-pop-card" data-prep="pop|stay"><div class="sp-pop-head"><b>Reject</b></div>` +
      `<p class="sp-pop-line">${escapeForPage(who?.name ?? pop.player)} <em>${spotText(Number(spot))}</em></p>` +
      `<label class="sp-pop-field sp-pop-words"><textarea class="sp-box-in" rows="2" maxlength="200" placeholder="Add a comment" aria-label="Comment" data-reject-words></textarea></label>` +
      `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-prep="pop|ok">Cancel</button><button type="button" class="sp-pop-yes" data-prep="reject|${pop.key}|${pop.player}">Reject</button></div></div></div>`; }
  if (pop.kind === 'comment') return `<div class="sp-pop" data-prep="pop|cancel"><div class="sp-pop-card" data-prep="pop|stay"><div class="sp-pop-head"><b>Comment</b></div>` +
    `<label class="sp-pop-field sp-pop-words"><textarea class="sp-box-in" rows="3" maxlength="200" placeholder="Add a comment" aria-label="Comment" data-comment="${pop.key}">${escapeForPage(prep.mine.comments[pop.key] ?? '')}</textarea></label>` +
    `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-prep="pop|cancel">Cancel</button><button type="button" class="sp-pop-yes" data-prep="pop|ok">Confirm</button></div></div></div>`;
  const all = source?.accounts ?? [], me = meNow();
  return `<div class="sp-pop" data-prep="pop|ok"><div class="sp-pop-card" data-prep="pop|stay"><div class="sp-pop-head"><b>Answer for</b><button type="button" class="sp-pop-x" data-prep="pop|ok" aria-label="Close">${CLOSE_MARK}</button></div><div class="sp-pop-accounts">` +
    all.map(one => { const face = faceOf(one); return `<button type="button" class="sp-pop-account${me && one.id === me.id ? ' on' : ''}" data-prep="as|${one.id}">${face.picture}<b>${escapeForPage(face.name)}</b></button>`; }).join('') +
    `</div></div></div>`;
}
function formsMarkup(): string {
  ConstructionBuff.everyBuilding(prep.mine.plans);
  ResearchBuff.tidy(prep.mine.plans);
  const all = outcomes(counted(prep.mine.amounts), prep.mine.plans);
  return accountLine() + `<div class="sp-mine-body">` + stockMarkup(prep.mine.amounts, all) + calculatorCard(all) + `</div>` + popMarkup(all);
}
// The calculator: its name, the pick among the three buffs as words and the picked buff's total on one line (her, 25 Dec
// 05:15: the total "at the top ... above them"); then the buff's settings, everything its time and points depend on; then
// its content.
function calculatorCard(all: Outcomes): string {
  const kind = BUFF_KINDS[prep.calculator];
  const estimate = kind.estimate(all[prep.calculator]);
  const tabs = BUFF_ORDER.map(id => `<button type="button" role="tab" class="sp-tab${id === prep.calculator ? ' on' : ''}" aria-selected="${id === prep.calculator}" data-prep="calctab|${id}">${BUFF_KINDS[id].name}</button>`).join('');
  // A buff's points on the phone's calculator line. Training with nothing planned has no points of its own, only its
  // days of speedups: the line shows what the calculator's head shows for it, those days as troops trained (her, 26 Dec
  // 00:59: "Training is still 0 on the points").
  const cellPoints = (id: Buff): number => id === 'training' && !all.training.calculated
    ? Math.round(trainingGuess(counted(prep.mine.amounts), all.training.days, prep.topTier || 11) * valeriaBonus(prep.mine.amounts)) : all[id].points;
  // On a phone the calculator is a line on the page that opens over it, as tall as the screen (her, 25 Dec 16:47: "for the
  // phone, the calculator should open a ... pop-up"). There its line on the page is the three buffs, each with the points
  // planned for it, and a tap on one opens the calculator on it; the cells and the way back show only there.
  return `<div class="sp-calculator${prep.calcOpen ? ' open' : ''}" data-buff="${prep.calculator}"><div class="sp-calc-head" data-prep="calc|open"><span class="sp-calc-title">${CALCULATOR}<b><span class="sp-calc-go">Go to calculator</span><span class="sp-calc-name">Calculator</span></b></span><span class="sp-estimate sp-calc-total"><b>${estimate.value}</b><span>${estimate.words}</span></span>` +
    (prep.calculator === 'training' ? '' : `<button type="button" class="edit-button sp-rule-open" data-prep="pop|rule" title="Cancelling upgrades">${WARN_MARK}<span><span class="words">Warning</span></span></button>`) +
    `<span class="sp-calc-cells">${BUFF_ORDER.map(id => `<button type="button" class="sp-calc-cell" data-prep="calctab|${id}"><span>${BUFF_KINDS[id].name}</span><b>${all[id].calculated && (id !== 'training' || speedIsTyped(prep.mine.amounts)) ? '' : '≈ '}${shortPoints(cellPoints(id))}</b></button>`).join('')}</span><button type="button" class="sp-calc-close" data-prep="calc|close" aria-label="Close the calculator">${CLOSE_MARK}</button>` +
    `<div class="sp-tabs" role="tablist">${tabs}</div></div>` +
    kind.calculator(prep.mine.plans, all, prep.mine.amounts) + `</div>`;
}

// The left side: who is answered for, a card per buff for what he has, then the calculator.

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

// Someone in a list's row: his picture (the first letter of his name on his colour when he has none) and his name; a tick
// once the spot is his. His estimate is in the opened spot, not in the row (her, 25 Dec 03:31: "why do we choose to display
// the number of points instead of the person when the number will be displayed when we expand?").
function person(one: Holder, held: boolean): string {
  const face = faceOf(one);
  return `<span class="sp-person${held ? ' held' : ''}${one.id === myId() ? ' me' : ''}">${face.picture}<b>${escapeForPage(face.name)}</b>${held ? TICK : ''}</span>`;
}

// What is exported: a buff day's lists, or every day's as one (her, 27 Dec 16:07: "I also need a merge list to get one
// export for all days"). Each list with who holds which half hour.
const EXPORT_ALL = 'all';
function exportLists(which: string): ExportList[] {
  if (which === EXPORT_ALL) return sections().flatMap(section => exportLists(section.key));
  const section = sections().find(one => one.key === which) ?? sections()[0];
  const date = dateOf(section.dayNumber(prep.prepStart));
  const day = `${FULL_WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
  return section.titles.map(title => {
    const listKey = section.listKey(title);
    const holders = Object.entries(prep.confirmed).filter(([spotKey]) => spotKey.startsWith(listKey + '|'))
      .map(([spotKey, one]) => ({ spot: Number(spotKey.split('|')[2]), name: faceOf(one).name, id: one.id, tag: faceOf(one).tag, avatar: source?.known(one.id)?.avatar ?? null }));
    return new ExportList(TITLE_NAME[title], day, holders, { emblem: ITEM(TITLE_PICTURE[title]), buffs: titleBuffs(title, section).slice(0, 2).map(([name, value]) => [String(name), String(value)] as [string, string]),
      weekday: FULL_WEEKDAYS[date.getUTCDay()], date: `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`, logo: imageUrl('site/fox'), state: source?.state ?? '' });
  });
}

// The export's picture, made once for what the pop-up shows: the pop-up shows it and Download image hands over the very
// same one (her, 27 Dec 15:49: "the popup needs to look like the image, we are not getting a surprise image").
const exportShots = new Map<string, { blob: Blob; address: string }>();
const EXPORT_KINDS: ExportKind[] = ['ids', 'free'];
const EXPORT_WORDS: Record<ExportKind, string> = { ids: 'reserved slots', free: 'available slots' };
const exportKey = (which: string, what: ExportKind) => `${which}|${what}|${exportText(exportLists(which), what)}`;
function exportShot(which: string, what: ExportKind): Promise<Blob | null> {
  const key = exportKey(which, what), made = exportShots.get(key);
  const place = () => {
    const shown = document.querySelector<HTMLImageElement>(`.sp-export-shot[data-what="${what}"]`), shot = exportShots.get(key);
    if (shown && shot && prep.pop?.kind === 'export' && prep.pop.which === which) shown.src = shot.address;
  };
  if (made) { place(); return Promise.resolve(made.blob); }
  // The players' pictures come from the site's own store, which lets a page draw them into a picture.
  return exportPicture(exportLists(which), what, async address => pictureAddress(address)).then(blob => {
    if (blob && !exportShots.has(key)) exportShots.set(key, { blob, address: URL.createObjectURL(blob) });
    place();
    return blob;
  });
}

// Export (her, 27 Dec 15:19: "I would put these in a pop-up and give the option to copy it as text or download the
// image"; 16:46: "It's a fucking export. How hard is it to show a preview and then have a few buttons?"). The top is
// the page's own structure, its days as the page's tabs, and all of them as one list (16:07: "a merge list to get one
// export for all days"). Under it the preview: the two things she asked for, the reserved slots and the available
// ones, each the very picture its button downloads (15:49: "we are not getting a surprise image"). Then the buttons,
// two of them: Copy and Download. What is taken, the reserved slots or the available ones, is picked in the button
// itself, in the site's own menu (16:23: "Those are actions ... We are picking something there"; 16:54: "figure out the
// buttons at the bottom in a smart way ... I do not want 5, 6, 11 buttons ... a paragraph in each button").
const EXPORT_NAME: Record<ExportKind, string> = { ids: 'Reserved slots', free: 'Available slots' };
function exportPop(pop: { which: string; menu?: 'copy' | 'image'; copied?: boolean }): string {
  const days = sections();
  const day = (words: string, key: string) => `<button type="button" class="info-tab" role="tab" aria-selected="${pop.which === key}" data-prep="export|which|${key}">${words}</button>`;
  const which = days.length > 1 ? `<div class="info-tabs rank-tabs sub-tabs sp-export-days" role="tablist">${days.map(section => day(DAY_NAME[section.day], section.key)).join('')}${day('All days', EXPORT_ALL)}</div>` : '';
  const lists = exportLists(pop.which);
  const shots = EXPORT_KINDS.map(what => { const shot = exportShots.get(exportKey(pop.which, what));
    const [wide, high] = exportPictureSize(lists, what);
    return `<img class="sp-export-shot" data-what="${what}" width="${wide}" height="${high}"${shot ? ` src="${shot.address}"` : ''} alt="${escapeForPage(exportText(lists, what))}">`; }).join('');
  const take = (action: 'copy' | 'image', words: string) => `<span class="account-menu-wrap sp-export-act${pop.menu === action ? ' open' : ''}">` +
    `<button type="button" class="sp-export-ask" aria-haspopup="menu" aria-expanded="${pop.menu === action}" data-prep="export|menu|${action}">${words}</button>` +
    `<span class="account-menu glass sp-export-menu" role="menu">${EXPORT_KINDS.map(what => `<button type="button" class="account-menu-item" role="menuitem" data-prep="export|${action}|${what}">${EXPORT_NAME[what]}</button>`).join('')}</span></span>`;
  return `<div class="sp-pop" data-prep="pop|ok"><div class="sp-pop-card sp-pop-export" data-prep="pop|stay" role="dialog" aria-label="Export">` +
    // The preview is one of the boxes the site keeps in place when it redraws (KEPT_BOXES in main.ts), so tapping Copy or
    // Download does not send it back to its top (her, 27 Dec 19:31: "the pop-up jumps at the top, which shouldn't happen");
    // it is named by its day, so another day's preview starts at its own top.
    which + `<div class="sp-export-view of-${pop.which.replace(/[^a-z0-9]/gi, '-')}">${shots}${loadingFox()}</div><div class="sp-pop-acts sp-export-take">${take('copy', pop.copied ? `${TICK}Copied` : 'Copy')}${take('image', 'Download')}</div></div></div>`;
}

// A confirmed player's ID, copied with a tap, for R4s: the icon of Transfers, which keeps its Copied look on the last one copied
// (her, 27 Dec 15:19: "once a spot is confirmed it gets the copy icon and tapping the icon will copy the id and say
// copied"; 15:38: "Id copied should be as the transfers, not at the bottom": the icon says it, nothing else).
function copyId(id: string): string {
  const copied = prep.copiedId === id;
  return `<button type="button" class="copy-p sp-copy${copied ? ' copied' : ''}" data-prep="copy|${escapeForPage(id)}" aria-label="${copied ? 'Copied' : "Copy the player's ID"}" title="Copy the ID">${copied ? COPIED_ICON : COPY_ICON}</button>`;
}

// One application under an opened spot: the name and alliance (Best on the first of several), the estimate, Confirm for
// R4s; under them what he has and his comments for the day's buffs.
function applicationLine(section: Section, one: Applicant | Holder, estimate: string, extra: { listKey: string; best?: boolean; confirmKey?: string; confirmed?: boolean; rejected?: boolean; why?: string }): string {
  // R4s: Confirm; on the one who has the spot it is Remove (her, 24 Dec 22:49: "The second button should turn into remove");
  // beside Confirm, Reject (25 Dec 17:58), which takes the application out of that spot and tells the player.
  const confirm = extra.rejected ? `<span class="sp-app-acts"><em class="sp-app-state">Rejected</em>${extra.confirmKey === undefined ? '' : `<button type="button" class="sp-btn" data-prep="unreject|${extra.confirmKey}|${one.id}">Add back</button>`}</span>`
    : extra.confirmKey === undefined ? '' :
    `<span class="sp-app-acts"><button type="button" class="sp-btn" data-prep="confirm|${extra.confirmKey}|${extra.confirmed ? '' : one.id}">${extra.confirmed ? 'Remove' : 'Confirm'}</button>` +
    (extra.confirmed ? '' : `<button type="button" class="sp-btn sp-reject" data-prep="pop|reject|${extra.confirmKey}|${one.id}">Reject</button>`) + `</span>`;
  const face = faceOf(one);
  // R4s: Details, under what he has, when he planned something in one of the day's calculators; it opens his calculator
  // as he filled it, over the page, to look at only (her, 25 Dec 22:31: "we show the calculator thing that they have
  // filled up as a pop-up without changing anything").
  const planned = extra.confirmKey !== undefined && 'plans' in one ? (all => section.buffs.filter(buff => all[buff.id].calculated))(outcomes(one.amounts, tidied(one.plans))) : [];
  const details = planned.length ? `<button type="button" class="sp-btn sp-details-open" data-prep="pop|details|${one.id}|${planned[0].id}|${section.buffs.map(buff => buff.id).join(',')}">Details</button>` : '';
  return `<div class="sp-application${extra.confirmed ? ' confirmed' : ''}${extra.rejected ? ' rejected' : ''}${one.id === myId() ? ' me' : ''}">` +
    `<span class="sp-app-name">${face.picture}<b>${escapeForPage(face.name)}</b><small>${escapeForPage(face.tag)}</small>${extra.confirmed && extra.confirmKey !== undefined ? copyId(one.id) : ''}${extra.best ? '<em class="sp-best">Best</em>' : ''}</span>` +
    `<span class="sp-points"><b${one.id === myId() ? ` data-live="list-${extra.listKey}"` : ''}>${estimate || '—'}</b><small>${estimate && !estimate.startsWith('≈') ? 'points' : 'estimate'}</small></span>${confirm}` +
    `<span class="sp-has">${'amounts' in one ? hasLine(section, one.amounts) : ''}</span>` +
    // The player's own comment is pressed to change it, or to add one (her, 25 Dec 21:06: "tapping or clicking on the
    // comment will let us edit it"); the day's comment is kept under the day's first buff.
    ('comments' in one ? section.buffs.map((buff, at) => { const words = (one.comments[buff.id] ?? '').trim(), mine = one.id === myId() && at === 0 && !extra.rejected;
      return mine ? `<button type="button" class="sp-app-comment mine${words ? '' : ' none'}" data-prep="pop|comment|${buff.id}" title="Change your comment">${words ? escapeForPage(words) : 'Add a comment'}</button>`
        : words ? `<span class="sp-app-comment">${escapeForPage(words)}</span>` : ''; }).join('') : '') +
    (extra.rejected && extra.why ? `<span class="sp-app-comment why">Rejected: ${escapeForPage(extra.why)}</span>` : '') + details + `</div>`;
}

// A list, as the game's appointments (her screenshots): the header, then the 48 half-hour spots. A row: the time; who has
// the spot, with a tick; who applied, the best first, as many as fit, then how many more; Apply. His own application says
// Applied, his own spot Confirmed: a tap on either asks before taking it back. A tap on a row with people opens it:
// everyone who applied, with what they have; R4s have Confirm there. wide: two lists only, with room for more names
// (two columns of times were tried and dropped; her, 25 Dec 03:15: "we display nothing").
function listCard(section: Section, title: Title, admin: boolean, index: number, prepStart: number, isToday: boolean): string {
  const listKey = section.listKey(title);
  const mine = prep.mine.spots[listKey] ?? [];
  const everyone = applicants();
  const estimates = new Map(Array.from(everyone.values()).map(one => [one.id, section.estimate(one, title)] as [string, Estimate]));
  const all = Array.from(everyone.values()).filter(one => section.spotsOf(one, title).length);
  const words = (id: string) => estimates.has(id) ? estimateText(estimates.get(id) as Estimate) : '';
  const ranked = (spot: number) => all.filter(one => section.spotsOf(one, title).includes(spot) && !prep.rejected.has(`${listKey}|${spot}|${one.id}`))
    .sort((x, y) => byEstimate(estimates.get(x.id) as Estimate, estimates.get(y.id) as Estimate));
  const placed = Object.entries(prep.confirmed).filter(([spotKey]) => spotKey.startsWith(listKey + '|')).map(([, one]) => one.id);
  const people = new Set([...all.map(one => one.id), ...placed]);
  // As many names as the row has room for, counted in letters (on a phone they have their own line under the time); the rest is "+2 more".
  const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 999px)').matches;
  // Three or four lists are narrow: one name, the count without its word.
  // On a phone the names stand beside the time now, so a row names fewer of them there too.
  const room = narrow ? 13 : 15;
  const letters = (one: Holder) => faceOf(one).name.length + 4;
  let rows = '';
  for (let spot = 0; spot < 48; spot++) {
    const key = `${listKey}|${spot}`;
    const applications = ranked(spot);
    const confirmed = prep.confirmed[key] ?? null;
    const isMine = mine.includes(spot);
    const open = prep.opened === key;
    const others = applications.filter(one => one.id !== confirmed?.id);
    let used = confirmed ? letters(confirmed) + (admin ? 2 : 0) : 0;
    const fit: Applicant[] = [];
    for (const one of others) {
      const rest = others.length - fit.length - 1;
      if (used + letters(one) + (rest ? 7 : 0) > room && (fit.length || confirmed)) break;
      fit.push(one);
      used += letters(one);
    }
    const rest = fit.map(one => person(one, false)).join('') + (others.length > fit.length ? `<span class="sp-more">+${others.length - fit.length}</span>` : '');
    // R4s have the copy icon after a confirmed player's name (her, 27 Dec 15:25: "The export and copy is for r4s"); for
    // everyone else the row is as it was, the others who applied beside him on the line.
    const copies = admin && !!confirmed && !open;
    const who = (confirmed ? person(confirmed, true) : '') + (copies ? '' : rest);
    const button = confirmed?.id === myId() ? `<button type="button" class="sp-btn on" data-prep="ask|giveup|${key}">${TICK}Confirmed</button>`
      : isMine && prep.rejected.has(`${key}|${myId()}`) ? `<span class="sp-btn sp-rejected">Rejected</span>`
      : isMine ? `<button type="button" class="sp-btn on" data-prep="ask|withdraw|${key}">${TICK}Applied</button>`
      // Apply and Add player are written as the site's other buttons are, with the site's plus (her, 25 Dec 21:45: "The
      // plus and apply have to be written in the style of the other buttons ... do the whole logo for the plus ... the
      // same for add player"). An R4 who has opened a free spot has both on its row: Add player for someone else, Apply
      // for himself ("instead of replacing the apply with add player, we're gonna have both of them on the same row").
      : admin && open && !confirmed ? `<span class="sp-spot-acts"><button type="button" class="edit-button sp-apply sp-add-here" data-prep="addhere|${key}">${SPOT_PLUS}<span><span class="words">Add player</span></span></button>` +
        `<button type="button" class="edit-button sp-apply" data-prep="apply|${listKey}|${spot}">${SPOT_PLUS}<span><span class="words">Apply</span></span></button></span>`
      : `<button type="button" class="edit-button sp-apply" data-prep="apply|${listKey}|${spot}">${SPOT_PLUS}<span><span class="words">Apply</span></span></button>`;
    const state = (confirmed ? ' taken' : '') + (confirmed?.id === myId() || isMine ? ' mine' : '');
    // A confirmed spot's row: the time and the player are the line, the copy icon follows the name, and the others who
    // applied stand after it; pressing there opens the spot as the line does (a button cannot hold another button).
    const copyAndRest = copies && confirmed ? `${copyId(confirmed.id)}<span class="sp-who sp-rest" data-prep="open|${key}">${rest}</span>` : '';
    rows += `<div class="sp-spot${state}${open ? ' open' : ''}${copyAndRest ? ' has-copy' : ''}">` +
      `<button type="button" class="sp-spot-line" data-prep="open|${key}" aria-expanded="${open}"${applications.length || confirmed || admin || all.some(one => section.spotsOf(one, title).includes(spot)) ? '' : ' disabled'}>` +
      `<span class="sp-time">${spotText(spot)}</span><span class="sp-who">${open ? '' : who}</span></button>${copyAndRest}${button}`;
    if (open) {
      const holder = confirmed && !applications.some(one => one.id === confirmed.id) ? [everyone.get(confirmed.id) ?? confirmed] : [];
      // Those turned down stay on show under the others, marked, with a way back (her, 25 Dec 18:26: "We need to see them
      // there still and that they were rejected. Maybe we are gonna change our mind and add them back").
      const turnedDown = all.filter(one => section.spotsOf(one, title).includes(spot) && prep.rejected.has(`${key}|${one.id}`));
      const lines = [...holder, ...applications].map((one, place) => applicationLine(section, one, words(one.id),
        { listKey, best: place === 0 && !holder.length && applications.length > 1, confirmKey: admin ? key : undefined, confirmed: confirmed?.id === one.id })).join('') +
        turnedDown.map(one => applicationLine(section, one, words(one.id), { listKey, confirmKey: admin ? key : undefined, rejected: true, why: prep.rejectedWhy.get(`${key}|${one.id}`) })).join('');
      // A spot nobody applied for stays the size it was when it is opened (her, 25 Dec 19:19: "it shouldn't change size if
      // it has no more info").
      if (lines) rows += `<div class="sp-applications">${lines}</div>`;
    }
    rows += '</div>';
  }
  // The header, three lines on every list, both sides and the picture the same height (her, 24 Dec 07:25): the title's
  // name, a little bigger, and under it its buffs, each on its line, or one buff and its value under it; at the right the
  // weekday, the date and "1 of 7 confirmed".
  const buffs = titleBuffs(title, section);
  const lines = buffs.length === 1 ? [buffs[0][0], `<em>${buffs[0][1]}</em>`] : buffs.slice(0, 2).map(([name, value]) => `${name} <em>${value}</em>`);
  // Today's list has a light border round it (her, 25 Dec 18:41: "highlighted with a border or something").
  return `<div class="sp-card glass sp-day-card${isToday ? ' today' : ''}${phoneShown(section)}" style="${dayStyle(section)};order:${index * 3 + 2}">` +
    `<div class="sp-head"><img class="sp-head-pic" src="${ITEM(TITLE_PICTURE[title])}" alt="">` +
    `<div class="sp-head-title"><b>${TITLE_NAME[title]}</b>${lines.map(text => `<span>${text}</span>`).join('')}</div>` +
    `<div class="sp-head-day">${dateText(section.dayNumber(prepStart))}<span class="sp-head-count"><em>${placed.length}</em> of <em>${people.size}</em> confirmed</span></div></div>` +
    `<div class="sp-spots" data-list="${listKey}"${SPOT_FIT.has(listKey) ? ` style="--spot-h:${SPOT_FIT.get(listKey)}"` : ''}>${rows}</div></div>`;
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
// Adding from a spot: the list and the time are that spot's, so only the player is looked for (her, 25 Dec 18:15: "it's
// just a thing to look for a player to add them at that time").
function addPop(prepStart: number): string {
  if (!prep.adding.open || prep.adding.spot < 0) return '';
  const list = allLists().find(one => one.key === prep.adding.list);
  if (!list) return '';
  return `<div class="sp-pop" data-prep="addclose"><div class="sp-pop-card sp-pop-add" data-prep="pop|stay"><div class="sp-pop-head"><img src="${ITEM(TITLE_PICTURE[list.title])}" alt="">` +
    `<span class="sp-pop-what"><b>${TITLE_NAME[list.title]}</b><i>${dateText(list.section.dayNumber(prepStart))} <em>${spotText(prep.adding.spot)}</em></i></span></div>` +
    playerSearchField({ key: ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (prep.adding.missing ? `<p class="add-note">${prep.adding.missing}</p>` : '') +
    `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-prep="addclose">Cancel</button><button type="button" class="sp-pop-yes" data-prep="addsave">Add</button></div></div></div>`;
}
function addPanel(): string {
  if (!prep.adding.open || prep.adding.spot >= 0) return '';
  const lists = allLists();
  const titles = Array.from(new Set(lists.map(list => list.title)));
  if (titles.length === 1) prep.adding.title = titles[0];
  const ofTitle = lists.filter(list => list.title === prep.adding.title);
  if (ofTitle.length === 1) prep.adding.list = ofTitle[0].key;
  if (!ofTitle.some(list => list.key === prep.adding.list)) prep.adding.list = '';
  const pick = (words: string, on: boolean, action: string) =>
    `<button type="button" class="tr-pick${on ? ' on' : ''}" aria-pressed="${on}" data-prep="${action}">${words}</button>`;
  const free = prep.adding.list ? Array.from({ length: 48 }, (_, spot) => spot).filter(spot => !prep.confirmed[prep.adding.list + '|' + spot]) : [];
  // Its title says what it is (her, 25 Dec 19:15: "instead of player ... a title that says new appointment"); the time is
  // one line, which opens the free times as a list to scroll ("Time is a line, and they can pick it").
  return `<div class="add-panel sp-add-panel"><b class="sp-add-title">New appointment</b>` +
    playerSearchField({ key: ADD_SEARCH, shown: null, placeholder: 'Name or in-game ID', label: 'Player', picture: true }) +
    (titles.length > 1 ? `<p class="add-label">Title</p><span class="tr-group">${titles.map(title => pick(TITLE_NAME[title], prep.adding.title === title, 'addtitle|' + title)).join('')}</span>` : '') +
    (ofTitle.length > 1 ? `<p class="add-label">Day</p><span class="tr-group">${ofTitle.map(list => pick(DAY_NAME[list.section.day], prep.adding.list === list.key, 'addlist|' + list.key)).join('')}</span>` : '') +
    (prep.adding.list ? `<p class="add-label">Time</p><button type="button" class="sp-add-line${prep.adding.times ? ' open' : ''}" aria-expanded="${prep.adding.times}" data-prep="addtimes">` +
      `<span>${prep.adding.time >= 0 ? spotText(prep.adding.time) : 'Pick a time'}</span>${FOLD}</button>` +
      (prep.adding.times ? `<div class="sp-add-times">${free.map(spot => `<button type="button" class="sp-add-slot${prep.adding.time === spot ? ' on' : ''}" aria-pressed="${prep.adding.time === spot}" data-prep="addtime|${spot}">${spotText(spot)}</button>`).join('')}</div>` : '') : '') +
    (prep.adding.missing ? `<p class="add-note">${prep.adding.missing}</p>` : '') +
    `<div class="sp-pop-acts"><button type="button" class="sp-pop-no" data-prep="addclose">Cancel</button><button type="button" class="sp-pop-yes" data-prep="addsave">Add</button></div></div>`;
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
    `<div class="sp-settings-head"><span class="sp-settings-name"><img src="${ITEM('events/president')}" alt=""><b>Settings</b></span><button type="button" class="sp-close" data-prep="close" aria-label="Close">×</button></div>` +
    (['construction', 'research'] as Buff[]).map(buff => row(SKILL[buff].picture, `<b>${SKILL[buff].name}</b>`, days(buff, ['mon', 'tue']))).join('') +
    row(SKILL.training.picture, `<b>${SKILL.training.name}</b>`, days('training', ['thu'])) +
    row(TITLE_PICTURE.vp, `<b class="sp-set-two">Training day<small>Vice President</small></b>`,
      `<button type="button" class="sp-switch${prep.vpTraining ? ' on' : ''}" role="switch" aria-checked="${prep.vpTraining}" data-prep="vptraining"><i></i>${prep.vpTraining ? 'On' : 'Off'}</button>`) + `</div>`;
}

// On a phone a buff day at a time: its application, its lists (her: the computer first, the phone follows).
const phoneShown = (section: Section) => prep.phoneCard === section.key ? ' shown' : '';

// Export (R4s): the site's Export, as on the SvS Battle map, written as the row's other button. On a computer it is in
// the page's controls; a phone has no such row, so there it ends the row of the days' tabs, over the lists it exports.
// Each of the two has its own colour definition: the one of a hidden button would not draw the other's icon.
const exportButton = (admin: boolean, place: 'row' | 'days') => admin ? `<button type="button" class="edit-button sp-export-open" data-prep="pop|export">` +
  `${EXPORT_ROW_ICON.split('export-icon-colour').join(`export-icon-colour-${place}`)}<span><span class="words">Export</span></span></button>` : '';

// The page's controls: on a phone the buff days' tabs, as SvS Battle's (her, 10 Dec); for R4s Add appointment and the gear.
export function prepControls(admin: boolean): string {
  const tabs = `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-phone-tabs" role="tablist">` + sections().map(section =>
    `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === section.key}" data-prep="card|${section.key}">${DAY_NAME[section.day]}</button>`).join('') + '</div>';
  const add = admin ? `<span class="sp-adds"><button type="button" class="edit-button" data-prep="add" aria-expanded="${prep.adding.open}">${ADD_ICON}` +
    `<span><span class="words">Add appointment</span></span></button>${addPanel()}</span>` : '';
  const gear = admin ? `<button type="button" class="sp-gear" data-prep="settings" aria-label="Settings" title="Settings">${GEAR}</button>` : '';
  return `<div class="sp-controls">${tabs}${exportButton(admin, 'row')}${add}${gear}</div>`;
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
// A notice for a player's inbox: his spot confirmed, taken away, or his application turned down (her, 25 Dec 16:48 and
// 17:58). It is about a list and a spot of this preparation.
// Nothing is sent while the word at the foot of the page, with its Undo, is still up: the notices of the last action
// wait about three seconds (her, 25 Dec 18:15: "You're not gonna send any message until that pop-up disappears"). A
// player taken off one spot and given another of the same list in that time gets one notice, that his time changed
// ("it's not being removed ... just show the time change").
let waiting: { player: string; kind: string; list: string; spot: number; batch: number; words?: string }[] = [], batch = 0, noticeTimer = 0;
function tell(playerId: string, kind: string, key: string, words = ''): void {
  const [day, title, spot] = key.split('|');
  waiting.push({ player: playerId, kind, list: day + '|' + title, spot: Number(spot), batch, words: words || undefined });
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(sendNotices, 2500);
}
// A new action: its notices are one batch, the one Undo takes back.
const nextBatch = () => { batch++; };
function dropNotices(): void { waiting = waiting.filter(one => one.batch !== batch); }
function sendNotices(): void {
  const all = waiting; waiting = [];
  if (!source || !all.length) return;
  const date = source.prepDate, out: { player: string; kind: string; details: NoticeRow['details'] }[] = [];
  for (const one of all) {
    const pair = one.kind === 'prep-confirmed' ? all.find(other => other.kind === 'prep-removed' && other.player === one.player && other.list === one.list && other.spot !== one.spot) : undefined;
    if (one.kind === 'prep-removed' && all.some(other => other.kind === 'prep-confirmed' && other.player === one.player && other.list === one.list && other.spot !== one.spot)) continue;
    out.push({ player: one.player, kind: pair ? 'prep-moved' : one.kind, details: { prep_date: date, list: one.list, spot: one.spot, ...(pair ? { from: pair.spot } : {}), ...(one.words ? { words: one.words } : {}) } });
  }
  for (const one of out) saving(sendNotice(one.player, one.kind, one.details), 'The notice was not sent');
  document.querySelector('.sp-toast')?.remove();
  prep.toast = null;
}
const FOLD = '<svg class="sp-fold-mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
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
  prep.rejected = new Set(next.rejected.map(row => `${row.list}|${row.spot}|${row.player_id}`));
  prep.rejectedWhy = new Map(next.rejected.filter(row => row.reason).map(row => [`${row.list}|${row.spot}|${row.player_id}`, String(row.reason)]));
  if (prep.account && !next.accounts.some(one => one.id === prep.account)) prep.account = '';
  const loadKey = next.prepDate + '|' + (meNow()?.id ?? '');
  // Read once the applications and the person's accounts have arrived, and again when another account is picked.
  if (next.ready && prep.loadedFor !== loadKey) {
    prep.loadedFor = loadKey;
    const mine = next.applications.find(row => String(row.player_id) === meNow()?.id);
    prep.mine = { amounts: readAmounts(mine?.amounts), plans: readPlans(mine?.plans), comments: { ...(mine?.comments ?? {}) }, spots: { ...(mine?.spots ?? {}) } };
    // Every building at its last level: nothing to ask about Construction, so the calculator opens on Research (her, 25 Dec 17:36).
    const built = prep.mine.plans.construction.rows;
    if (built.length >= UPGRADES.construction.length && built.every(row => row.from >= UPGRADES.construction[row.what].levels.length - 1)) prep.calculator = 'research';
  }
}

// prepStart: the day number of the preparation's Monday; topTier: the person's highest troop tier, 0 until read.
// The word at the foot of the page goes by itself after about three seconds.
let toastShown: unknown = null, toastDrawn: unknown = null, toastTimer = 0;
export function prepPage(admin: boolean, prepStart: number, today: number, topTier: number, saved: PrepSource): string {
  takeSaved(saved);
  if (prep.toast && prep.toast.until !== undefined && Date.now() > prep.toast.until) prep.toast = null;
  if (prep.toast && prep.toast !== toastShown) { const shown = prep.toast; toastShown = shown; shown.until = Date.now() + 2600; window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { if (prep.toast === shown) prep.toast = null; document.querySelector('.sp-toast')?.remove(); }, 2600); }
  prep.prepStart = prepStart;
  prep.today = today;
  prep.topTier = topTier;
  const list = sections();
  // On a phone the day shown first is today's, when today is one of the days (her, 25 Dec 18:41: "the current table for today, visible too").
  if (!list.some(section => section.key === prep.phoneCard)) prep.phoneCard = (list.find(section => section.dayNumber(prepStart) === today) ?? list[0]).key;
  const all = list.flatMap((section, index) => section.titles.map(title => ({ section, title, index })));
  // On a computer, four lists or more are not shown side by side: the phone's day tabs stand over the lists and the
  // day's own lists show, one to three at a time (her, 25 Dec 20:45: "with lists with 4 or more, we show 1 to 3 at a
  // time, and we use the tabs from the phone").
  const wide = typeof matchMedia === 'function' && matchMedia('(min-width: 1000px)').matches;
  const byDay = wide && all.length >= 4;
  const lists = byDay ? all.filter(one => one.section.key === prep.phoneCard) : all;
  COST.under = wide;
  const drawn = `<div class="sp-page ${lists.length === 3 ? 'lists-three' : `lists-${lists.length}`}${byDay ? ' by-day' : ''}">${PLUS_COLOURS}${settingsPopup()}${askPopup()}${announcement(prepStart, today, admin)}` +
    `<div class="sp-forms">${formsMarkup()}</div>` +
    `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs battle-switch on-phone sp-dayrow" role="tablist">${sections().map(section => `<button type="button" class="info-tab" role="tab" aria-selected="${prep.phoneCard === section.key}" data-prep="card|${section.key}">${DAY_NAME[section.day]}</button>`).join('')}${exportButton(admin, 'days')}</div>` +
    lists.map(({ section, title, index }) => listCard(section, title, admin, index, prepStart, section.dayNumber(prepStart) === today)).join('') +
    (prep.toast ? `<div class="sp-toast${prep.toast === toastDrawn ? '' : ' fresh'}" role="status">${TICK}<span>${prep.toast.words}</span>${prep.toast.undo ? `<button type="button" class="sp-toast-act" data-prep="undo">Undo</button>` : ''}${prep.toast.comment ? `<button type="button" class="sp-toast-act" data-prep="pop|comment|${prep.toast.comment}">Add comment</button>` : ''}</div>` : '') + addPop(prepStart) + `</div>`;
  toastDrawn = prep.toast;
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fitLists);
  return drawn;
}

// A number typed in a box, with or without its thousands.
function typedNumber(text: string): number { const value = Number(text.replace(/[^\d.]/g, '')); return Number.isFinite(value) ? value : 0; }

// A number typed in one of the player's boxes. The general speedups and the Refined of a later card, emptied, go back to
// what the cards before left.
function setAmount(key: keyof Amounts, text: string): void {
  if (key === 'researchGeneralDays' || key === 'trainingGeneralDays' || key === 'researchRefined') prep.mine.amounts[key] = text.trim() === '' ? null : stockNumber(key, text);
  else prep.mine.amounts[key] = stockNumber(key, text);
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
  const rows = prep.mine.plans[buff as 'construction' | 'research'].rows;
  // A research's card has no row until something is picked on it: "n<what>" makes its row.
  if (at.startsWith('n')) rows.push({ what: Number(at.slice(1)), from: 0, to: 0 });
  const row = at.startsWith('n') ? rows[rows.length - 1] : rows[Number(at)];
  if (!row) return;
  if (field === 'what') { row.what = Number(value); row.from = 0; row.to = -1; }
  // A level now at or over the target leaves no upgrade; and with no upgrade planned, changing the level now plans none:
  // a level lowered after Max levels was read as an upgrade back to the last level (26 Dec).
  else if (field === 'from') { const planned = row.to < 0 || row.to > row.from; row.from = Number(value); if (!planned || (row.to >= 0 && row.to <= row.from)) row.to = row.from; }
  // A target may go past what the stockpile covers (her, 25 Dec 06:35); its card then says what is missing.
  else if (field === 'to') row.to = Math.max(row.from, Number(value));
}

// The player's cards drawn again in place after he types or picks, the box he is in kept as he left it; his estimate in
// the lists follows. Nothing else on the page is drawn again.
// A list shows whole spots only, with nothing over or under them: its spots are made a little taller so that a whole
// number of them fills the list exactly, from under its head to its foot (her, 25 Dec 20:45: "we cannot accept any cuts";
// 21:21: "there's no padding at the top or bottom"). The height found is kept per list and written with the list the
// next time it is drawn, so that it does not jump.
const SPOT_FIT = new Map<string, string>();
function fitLists(): void {
  document.querySelectorAll<HTMLElement>('.sp-day-card .sp-spots').forEach(spots => {
    const key = spots.dataset.list ?? '';
    spots.style.removeProperty('--spot-h');
    const room = spots.clientHeight;
    const one = Math.min(...Array.from(spots.querySelectorAll<HTMLElement>(':scope > .sp-spot:not(.open)')).map(spot => spot.getBoundingClientRect().height).filter(height => height > 0));
    // Only where the list scrolls inside its own box (a computer); on a phone the card scrolls and the spots keep their height.
    if (!Number.isFinite(one) || room < one || spots.scrollHeight <= room + 1) { SPOT_FIT.delete(key); return; }
    const fit = `${(room / Math.floor(room / one + 0.02)).toFixed(3)}px`;
    SPOT_FIT.set(key, fit); spots.style.setProperty('--spot-h', fit);
  });
}
function redrawMine(): void {
  const forms = document.querySelector<HTMLElement>('.sp-page .sp-forms');
  if (!forms) return;
  const active = document.activeElement as HTMLInputElement | null;
  const place = active && forms.contains(active) ? (active.hasAttribute('data-pop-input') ? '[data-pop-input]' : active.dataset.amount ? `[data-amount="${active.dataset.amount}"]` : active.dataset.plan ? `[data-plan="${active.dataset.plan}"]` : '') : '';
  const text = active?.value ?? '', caret = active?.tagName === 'INPUT' ? active.selectionStart : null;
  const before = new Map(Array.from(forms.querySelectorAll<HTMLElement>('[data-bring]')).map(one => [one.dataset.bring, one.textContent] as [string | undefined, string | null]));
  forms.innerHTML = formsMarkup();
  Array.from(forms.querySelectorAll<HTMLElement>('[data-bring]')).forEach(one => { if (before.has(one.dataset.bring) && before.get(one.dataset.bring) !== one.textContent) one.classList.add('changed'); });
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
  let swipeFrom: [number, number] | null = null;
  document.addEventListener('touchstart', event => { const touch = event.touches[0]; swipeFrom = (event.target as HTMLElement).closest?.('.sp-trees') && touch ? [touch.clientX, touch.clientY] : null; }, { passive: true });
  document.addEventListener('touchend', event => { const touch = event.changedTouches[0]; if (!swipeFrom || !touch) return;
    const across = touch.clientX - swipeFrom[0], down = touch.clientY - swipeFrom[1]; swipeFrom = null;
    if (Math.abs(across) < 48 || Math.abs(across) < Math.abs(down) * 1.5) return;
    const count = document.querySelectorAll('.sp-tree-slot').length, next = Math.max(0, Math.min(count - 1, prep.treeAt + (across < 0 ? 1 : -1)));
    if (next !== prep.treeAt) { prep.treeAt = next; redrawMine(); } }, { passive: true });
  // A pop-up holds the page still (her, 27 Dec 18:59: "I can scroll the page behind, which is kind of shit"): a finger
  // moving on it moves only what scrolls inside it.
  document.addEventListener('touchmove', event => {
    const target = event.target as HTMLElement | null, pop = target?.closest?.('.sp-pop') ?? null;
    if (!pop) return;
    for (let one: HTMLElement | null = target; one && one !== pop; one = one.parentElement)
      if (one.scrollHeight > one.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(one).overflowY)) return;
    if (event.cancelable) event.preventDefault();
  }, { passive: false });
  document.addEventListener('pointerdown', () => { pressing = true; }, true);
  document.addEventListener('pointerup', () => { pressing = false; }, true);
  document.addEventListener('pointercancel', () => { pressing = false; }, true);
  window.addEventListener('resize', fitLists);
  document.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    if ((input.tagName !== 'INPUT' && !(input.tagName === 'TEXTAREA' && input.dataset.comment)) || !input.closest('.sp-forms')) return;
    if (input.dataset.comment) { prep.mine.comments[input.dataset.comment] = input.value; saveMineSoon(); return; }
    // A speed typed past its most is written back as its most, so the box never holds more than it counts.
    if (input.dataset.amount?.endsWith('Speed') && typedNumber(input.value) > SPEED_MOST) input.value = String(SPEED_MOST);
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
    if (select.tagName !== 'SELECT' || !(select.dataset.plan || select.dataset.amount) || !select.closest('.sp-forms')) return;
    if (select.dataset.amount) setAmount(select.dataset.amount as keyof Amounts, select.value);
    else setPlan(select.dataset.plan as string, select.value);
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
// One thing is open over the page at a time (her, 25 Dec 20:17: "when I'm clicking on something else, the open pop-ups are
// gonna go away"): what a press opens closes the others, and a press anywhere outside New appointment closes it.
// What a tab's Edit works on: the researches of one research tab ("Helios, Infantry"), or every building ("construction").
function tabThings(group: string): { rows: UpgradeRow[]; list: { at: number; top: number }[] } {
  const buff = group === 'construction' ? 'construction' : 'research';
  return { rows: prep.mine.plans[buff].rows, list: UPGRADES[buff].map((thing, at) => ({ at, top: thing.levels.length - 1, in: buff === 'construction' || thing.group === group })).filter(one => one.in) };
}
// What is open over the page, for the phone's back button (her, 26 Dec 00:28: "it should close the open calculator ...
// it should remember our steps"): the calculator over the screen on a phone, the settings, New appointment, a pop-up,
// a question. Back closes the top one.
export function prepOpenLayers(): number {
  const narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 999px)').matches;
  return (prep.calcOpen && narrow ? 1 : 0) + (prep.settingsOpen ? 1 : 0) + (prep.adding.open ? 1 : 0) + (prep.pop ? 1 : 0) + (prep.asking ? 1 : 0);
}
export function prepCloseLayer(): boolean {
  if (prep.asking) prep.asking = null;
  else if (prep.pop) prep.pop = null;
  else if (prep.adding.open) { prep.adding.open = false; forgetPlayerSearch(ADD_SEARCH); }
  else if (prep.settingsOpen) prep.settingsOpen = false;
  else if (prep.calcOpen) prep.calcOpen = false;
  else return false;
  return true;
}
function closeOpened(keep: 'settings' | 'add' | 'pop' | ''): boolean {
  let closed = false;
  if (keep !== 'settings' && prep.settingsOpen) { prep.settingsOpen = false; closed = true; }
  if (keep !== 'add' && prep.adding.open) { prep.adding.open = false; forgetPlayerSearch(ADD_SEARCH); closed = true; }
  if (keep !== 'pop' && prep.pop) { prep.pop = null; closed = true; }
  return closed;
}
export function prepClick(target: HTMLElement): boolean {
  const button = target.closest<HTMLElement>('[data-prep]');
  // A press on nothing of the page's own, outside whatever is open, closes New appointment.
  if (!button) return !target.closest('.sp-add-panel, .sp-settings, .sp-pop-card, .sp-inbox, .ps-list') && prep.adding.open && prep.adding.spot < 0 ? closeOpened('') : false;
  if (button.tagName === 'SELECT') return false;
  const [what, ...rest] = (button.dataset.prep as string).split('|');
  // An applicant's calculator is looked at only: its tabs, its trees' steps and its close work, nothing else in it.
  if (prep.pop?.kind === 'details' && button.closest('.sp-details')) {
    if (what === 'details') prep.pop = { ...prep.pop, buff: rest[0] as Buff };
    else if (what === 'rgroup') { prep.researchGroup = rest[0]; prep.exaltedShows = {}; }
    else if (what === 'xstep') prep.exaltedShows[rest[1]] = rest[0];
    else if (what === 'treeat') prep.treeAt = Number(rest[0]);
    else if (what === 'pop' && rest[0] === 'ok') prep.pop = null;
    else return false;
    return true;
  }
  const opens = what === 'settings' ? 'settings' : what === 'add' || what === 'addhere' ? 'add' : what === 'pop' ? 'pop' : '';
  if (opens) closeOpened(opens);
  // Anything else pressed outside New appointment closes it too.
  else if (prep.adding.open && prep.adding.spot < 0 && !button.closest('.sp-add-panel')) closeOpened('');
  const undo = prep.toast?.undo;
  prep.toast = null;
  if (what === 'undo') { if (undo) { undo(); dropNotices(); prep.toast = { words: 'Undone' }; } return true; }
  if (what === 'settings') prep.settingsOpen = true;
  else if (what === 'close') prep.settingsOpen = false;
  else if (what === 'day') { prep.days[rest[0] as Buff] = rest[1] as Day; prep.opened = ''; saveSettings(); }
  else if (what === 'vptraining') { prep.vpTraining = !prep.vpTraining; prep.opened = ''; saveSettings(); }
  else if (what === 'open') prep.opened = prep.opened === rest.join('|') ? '' : rest.join('|');
  else if (what === 'card') prep.phoneCard = rest[0];

  else if (what === 'calctab') { prep.calculator = rest[0] as Buff; if (button.classList.contains('sp-calc-cell')) prep.calcOpen = true; }
  else if (what === 'calc') prep.calcOpen = rest[0] === 'open' && (button.classList.contains('sp-calc-close') || typeof matchMedia !== 'function' || matchMedia('(max-width: 999px)').matches);
  else if (what === 'ann') prep.annOpen = !prep.annOpen;
  else if (what === 'fold') { const part = rest[0] === 'stock' ? 'stock' : 'buffs'; prep.fold[part] = !prep.fold[part]; }
  else if (what === 'treeat') prep.treeAt = Number(rest[0]);
  else if (what === 'rlvl') { if (prep.pop?.kind === 'rlevel') { const pop = prep.pop, rows = prep.mine.plans.research.rows, index = rows.findIndex(one => one.what === pop.what);
    const row = rows[index], again = pop.field === 'to' && !!row && row.to > row.from && row.to === Number(rest[0]);
    setPlan(`research|${index < 0 ? 'n' + pop.what : index}|${pop.field}`, again ? String(row.from) : rest[0]); saveMineSoon(); } }
  else if (what === 'tier') { if (prep.pop?.kind === 'tier') { setPlan(prep.pop.path, rest[0]); saveMineSoon(); } }
  else if (what === 'plan') { setPlan(rest.slice(0, 3).join('|'), rest[3]); saveMineSoon(); }
  else if (what === 'addtime') { prep.adding.time = Number(rest[0]); prep.adding.times = false; prep.adding.missing = ''; }
  else if (what === 'addtimes') prep.adding.times = !prep.adding.times;
  // No dash to pick in any picker (her, 25 Dec 20:09: "that's not a valid option"): the one that is picked, pressed
  // again, is let go; that is how a level or an upgrade is taken back.
  else if (what === 'skl') { if (prep.pop?.kind === 'skill') { setAmount(prep.pop.key, Math.round(Number(prep.mine.amounts[prep.pop.key]) || 0) === Number(rest[0]) ? '0' : rest[0]); saveMineSoon(); } }
  else if (what === 'lvl') { if (prep.pop?.kind === 'level') { const row = prep.mine.plans.construction.rows[Number(prep.pop.key.split('|')[1])];
    const again = prep.pop.field === 'to' && !!row && row.to > row.from && row.to === Number(rest[0]);
    setPlan(`${prep.pop.key}|${prep.pop.field}`, again ? String(row.from) : rest[0]); saveMineSoon(); } }
  else if (what === 'copy') {
    void navigator.clipboard?.writeText(rest[0]).catch(() => undefined);
    prep.copiedId = rest[0]; }
  else if (what === 'export' && prep.pop?.kind === 'export') {
    const pop = prep.pop, kind = rest[1] as ExportKind;
    if (rest[0] === 'which') { prep.pop = { kind: 'export', which: rest[1] };
      window.setTimeout(() => EXPORT_KINDS.forEach(one => void exportShot(rest[1], one)), 0); }
    else if (rest[0] === 'menu') prep.pop = { ...pop, menu: pop.menu === rest[1] ? undefined : rest[1] as 'copy' | 'image' };
    else if (rest[0] === 'copy') { void navigator.clipboard?.writeText(exportText(exportLists(pop.which), kind)).catch(() => undefined); prep.pop = { ...pop, menu: undefined, copied: true }; }
    else if (rest[0] === 'image') { const lists = exportLists(pop.which);
      prep.pop = { ...pop, menu: undefined };
      void exportShot(pop.which, kind).then(blob => blob ? savePicture(blob, `SvS Preparation ${pop.which === EXPORT_ALL ? 'all days' : lists[0].day} ${EXPORT_WORDS[kind]}.png`) : undefined)
        .catch(error => { prep.toast = { words: `The image was not made: ${escapeForPage(String((error as Error).message ?? error))}` }; source?.saved(); }); } }
  else if (what === 'pop') {
    if (rest[0] === 'stay') { if (prep.pop?.kind === 'export' && prep.pop.menu) prep.pop = { ...prep.pop, menu: undefined }; else return false; }
    else if (rest[0] === 'amount') { prep.pop = { kind: 'amount', key: rest[1], icon: rest[2], name: rest[3], unit: rest[4] === '1', was: Number(prep.mine.amounts[rest[1] as PlainAmount]) || 0 };
      window.setTimeout(() => { const box = document.querySelector<HTMLInputElement>('[data-pop-input]'); box?.focus(); box?.select(); }, 0); }
    else if (rest[0] === 'accounts') prep.pop = { kind: 'accounts' };
    else if (rest[0] === 'rule') prep.pop = { kind: 'rule' };
    else if (rest[0] === 'export') {
      exportShots.forEach(shot => URL.revokeObjectURL(shot.address));
      exportShots.clear();
      // It opens on the list that matters now: on a phone the day on the screen; on a computer today's, or the next one.
      const days = sections(), narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 999px)').matches;
      const now = narrow ? days.find(one => one.key === prep.phoneCard) : days.find(one => one.dayNumber(prep.prepStart) >= prep.today);
      const which = (now ?? days[0]).key;
      prep.pop = { kind: 'export', which };
      // The shown day's pictures first, then the other tabs', so a tab shows its pictures the moment it is tapped.
      window.setTimeout(() => [which, ...days.map(one => one.key), EXPORT_ALL].filter((key, at, all) => all.indexOf(key) === at)
        .reduce((before, key) => before.then(() => Promise.all(EXPORT_KINDS.map(one => exportShot(key, one))).then(() => undefined)), Promise.resolve()), 0); }
    // The options open under their Edit and stay inside the calculator: from the Edit's own side of it, so they never
    // reach over the lists beside it (her, 26 Dec 15:34).
    else if (rest[0] === 'tabedit') { const box = button.getBoundingClientRect(), home = (button.closest('.sp-calculator') ?? document.body).getBoundingClientRect();
      const fromRight = box.left + box.width / 2 > home.left + home.width / 2, top = Math.min(box.bottom + 8, window.innerHeight - 160);
      prep.pop = { kind: 'tabedit', group: rest.slice(1).join('|'), fromRight,
        near: window.innerWidth < 1000 ? undefined : fromRight ? [Math.max(12, window.innerWidth - Math.min(box.right + 40, home.right - 12)), top] : [Math.max(home.left + 12, box.left - 40), top] }; }
    else if (rest[0] === 'details') { const box = document.querySelector('.sp-calculator')?.getBoundingClientRect();
      prep.pop = { kind: 'details', player: rest[1], buff: rest[2] as Buff, buffs: rest[3].split(',') as Buff[],
        size: box && window.innerWidth >= 1000 ? [Math.round(box.width), Math.round(box.height)] : undefined }; }
    else if (rest[0] === 'reject') prep.pop = { kind: 'reject', key: rest.slice(1, 4).join('|'), player: rest[4] };
    else if (rest[0] === 'rlevel') { const what = Number(rest[1]), row = prep.mine.plans.research.rows.find(one => one.what === what);
      const box = button.closest('.sp-node')?.getBoundingClientRect(), wide = window.innerWidth >= 1000;
      prep.pop = { kind: 'rlevel', what, field: rest[2] === 'to' ? 'to' : 'from', picture: rest[3], box: Number(rest[4]) || TREE.node, was: row ? { from: row.from, to: row.to } : null,
        near: box && wide ? [Math.min(box.right + 12, window.innerWidth - 330), Math.max(12, Math.min(box.top - 20, window.innerHeight - 330))] : undefined }; }
    else if (rest[0] === 'cancel' && prep.pop?.kind === 'rlevel') { const pop = prep.pop, row = prep.mine.plans.research.rows.find(one => one.what === pop.what);
      if (row) { row.from = pop.was?.from ?? 0; row.to = pop.was?.to ?? 0; saveMineSoon(); } prep.pop = null; }
    else if (rest[0] === 'tier') { const path = rest.slice(1, 4).join('|'), row = prep.mine.plans.training.rows[Number(rest[2])], card = button.getBoundingClientRect(), wide = window.innerWidth >= 1000;
      const list = !row ? [] : row.kind !== 'promote' ? TROOP_TIERS : rest[3] === 'from' ? TROOP_TIERS.slice(0, -1) : TROOP_TIERS.filter(one => one > row.from);
      if (row) prep.pop = { kind: 'tier', path, words: rest[4], list, was: rest[3] === 'from' ? row.from : row.to,
        near: wide ? [Math.max(12, Math.min(card.left, window.innerWidth - 330)), Math.min(card.bottom + 8, window.innerHeight - 260)] : undefined }; }
    else if (rest[0] === 'cancel' && prep.pop?.kind === 'tier') { setPlan(prep.pop.path, String(prep.pop.was)); saveMineSoon(); prep.pop = null; }
    else if (rest[0] === 'skill') { const key = rest[1] as PlainAmount, card = button.getBoundingClientRect(), wide = window.innerWidth >= 1000;
      prep.pop = { kind: 'skill', key, picture: rest[2], name: rest[3], values: rest[4].split(',').map(Number), was: Number(prep.mine.amounts[key]) || 0,
        near: wide ? [Math.max(12, Math.min(card.left, window.innerWidth - 330)), Math.min(card.bottom + 8, window.innerHeight - 300)] : undefined }; }
    else if (rest[0] === 'cancel' && prep.pop?.kind === 'skill') { setAmount(prep.pop.key, String(prep.pop.was)); saveMineSoon(); prep.pop = null; }
    else if (rest[0] === 'comment') { prep.pop = { kind: 'comment', key: rest[1], was: prep.mine.comments[rest[1]] ?? '' };
      window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('.sp-pop [data-comment]')?.focus(), 0); }
    else if (rest[0] === 'cancel' && prep.pop?.kind === 'comment') { prep.mine.comments[prep.pop.key] = prep.pop.was; saveMineSoon(); prep.pop = null; }
    else if (rest[0] === 'level') { const key = rest[1] + '|' + rest[2], row = prep.mine.plans.construction.rows[Number(rest[2])];
      const card = button.closest('.sp-bcard')?.getBoundingClientRect(), wide = window.innerWidth >= 1000;
      if (row) prep.pop = { kind: 'level', key, field: rest[3] === 'to' ? 'to' : 'from', was: rest[3] === 'to' ? row.to : row.from,
        near: card && wide ? [Math.min(card.right + 10, window.innerWidth - 330), Math.max(12, Math.min(card.top, window.innerHeight - 340))] : undefined }; }
    else if (rest[0] === 'cancel' && prep.pop?.kind === 'level') { setPlan(`${prep.pop.key}|${prep.pop.field}`, String(prep.pop.was)); saveMineSoon(); prep.pop = null; }
    else { if (rest[0] === 'cancel' && prep.pop?.kind === 'amount') { setAmount(prep.pop.key as keyof Amounts, String(prep.pop.was)); saveMineSoon(); } prep.pop = null; }
  }
  else if (what === 'rgroup') { prep.researchGroup = rest[0]; prep.exaltedShows = {}; }
  // Every research under one tab (Helios Infantry, Research Center Growth ...) at its last level in one press, for the
  // ones who have it all (her, 26 Dec 00:09: "Let me just set them all to max with one click"; 00:23: per tab); Undo puts
  // back what was there.
  // A whole tab at once, from its Edit: its levels to their last, its levels back to nothing (its plan with them), or
  // its plan cleared and its levels kept. Undo puts back what was there.
  else if (what === 'allmax' || what === 'tabreset' || what === 'tabclear') {
    const group = rest.join('|'), buff = group === 'construction' ? 'construction' : 'research', { rows, list } = tabThings(group), was = JSON.stringify(rows);
    for (const one of list) { const row = rows.find(found => found.what === one.at);
      if (what === 'allmax') { if (row) { row.from = one.top; row.to = one.top; } else rows.push({ what: one.at, from: one.top, to: one.top }); }
      else if (row) { if (what === 'tabreset') row.from = 0; row.to = row.from; } }
    saveMineSoon();
    prep.pop = null;
    prep.toast = { words: `${group === 'construction' ? 'Buildings' : escapeForPage(group.replace(', ', ' '))}: ${what === 'allmax' ? 'levels set to max' : what === 'tabreset' ? 'levels reset' : 'plan cleared'}`, undo: () => { prep.mine.plans[buff].rows = JSON.parse(was) as UpgradeRow[]; saveMineSoon(); } }; }
  else if (what === 'xstep') prep.exaltedShows[rest[1]] = rest[0];
  else if (what === 'note') prep.notes = prep.notes.includes(rest[0] as Buff) ? prep.notes.filter(one => one !== rest[0]) : [...prep.notes, rest[0] as Buff];
  else if (what === 'as') {
    prep.pop = null;
    // Another account: what was typed for this one is saved first; the page then reads the other's application.
    if (typingTimer) { window.clearTimeout(typingTimer); typingTimer = 0; saveMine(); }
    prep.account = rest[0];
    prep.opened = '';
  } else if (what === 'addrow') { BUFF_KINDS[rest[0] as Buff].addRow(prep.mine.plans, source?.tier?.(myId()) || prep.topTier); saveMineSoon(); }
  else if (what === 'switch') { const key = rest[0] as 'noDoubleTime' | 'noAdvancedTraining' | 'noState' | 'noTitle'; prep.mine.amounts[key] = prep.mine.amounts[key] ? 0 : 1; saveMineSoon(); }
  else if (what === 'delrow') { prep.mine.plans[rest[0] as Buff].rows.splice(Number(rest[1]), 1); saveMineSoon(); }
  else if (what === 'apply') {
    // Apply takes the spot, saved at once. Taking it back is asked first (ask).
    if (!meNow()) { prep.toast = { words: 'Add your game account on your profile to apply.' }; return true; }
    const key = rest[0] + '|' + rest[1];
    const spot = Number(rest[2]);
    const list = prep.mine.spots[key] ?? [];
    if (!list.includes(spot)) prep.mine.spots[key] = [...list, spot].sort((x, y) => x - y);
    saveMine();
    const day = sections().find(section => section.day === rest[0]);
    prep.toast = { words: `Applied for ${spotText(spot)}` };
    // Applying asks for the comment at once, in its pop-up (her, 25 Dec 20:28: "I get no pop-up for the comment").
    const about = day?.buffs[0]?.id;
    if (about) { closeOpened(''); prep.pop = { kind: 'comment', key: about, was: prep.mine.comments[about] ?? '' };
      window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('.sp-pop [data-comment]')?.focus(), 0); }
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
    nextBatch();
    if (holder) tell(holder.id, 'prep-confirmed', key);
    if (was && was.id !== holder?.id) tell(was.id, 'prep-removed', key);
    const back = () => saveSpot(key, was);
    prep.toast = holder ? { words: `${escapeForPage(holder.name)} confirmed for ${spotText(Number(rest[2]))}`, undo: back }
      : was ? { words: `${escapeForPage(faceOf(was).name)} removed from ${spotText(Number(rest[2]))}`, undo: back } : null;
  } else if (what === 'reject') {
    // Turned down for that spot: out of its list, and the player is told.
    const key = rest.slice(0, 3).join('|'), player = rest[3];
    if (!source || !player) return true;
    const from = source, said = (document.querySelector<HTMLTextAreaElement>('[data-reject-words]')?.value ?? '').trim();
    prep.pop = null;
    prep.rejected.add(`${key}|${player}`);
    if (said) prep.rejectedWhy.set(`${key}|${player}`, said); else prep.rejectedWhy.delete(`${key}|${player}`);
    saving(savePrepRejected(from.prepDate, rest[0] + '|' + rest[1], Number(rest[2]), player, true, said), 'The rejection was not saved');
    nextBatch(); tell(player, 'prep-rejected', key, said);
    prep.toast = { words: `${escapeForPage(holderOf(player)?.name ?? player)} rejected for ${spotText(Number(rest[2]))}`,
      undo: () => { prep.rejected.delete(`${key}|${player}`); saving(savePrepRejected(from.prepDate, rest[0] + '|' + rest[1], Number(rest[2]), player, false), 'The rejection was not taken back'); } };
  } else if (what === 'unreject') {
    const key = rest.slice(0, 3).join('|'), player = rest[3];
    if (!source || !player) return true;
    prep.rejected.delete(`${key}|${player}`);
    saving(savePrepRejected(source.prepDate, rest[0] + '|' + rest[1], Number(rest[2]), player, false), 'The rejection was not taken back');
  } else if (what === 'addhere') {
    prep.adding = { open: true, title: rest[1] as Title, list: rest[0] + '|' + rest[1], missing: '', spot: Number(rest[2]), time: -1, times: false };
    forgetPlayerSearch(ADD_SEARCH);
  } else if (what === 'add') {
    prep.adding = { open: !prep.adding.open, title: '', list: '', missing: '', spot: -1, time: -1, times: false };
    forgetPlayerSearch(ADD_SEARCH);
  } else if (what === 'addclose') { prep.adding.open = false; forgetPlayerSearch(ADD_SEARCH); }
  else if (what === 'addtitle') { prep.adding.title = rest[0] as Title; prep.adding.list = ''; prep.adding.missing = ''; prep.adding.time = -1; }
  else if (what === 'addlist') { prep.adding.list = rest.join('|'); prep.adding.missing = ''; prep.adding.time = -1; }
  else if (what === 'addsave') {
    const player = playerSearchChoice(ADD_SEARCH);
    const time = prep.adding.spot >= 0 ? String(prep.adding.spot) : prep.adding.time >= 0 ? String(prep.adding.time) : '';
    prep.adding.missing = !player ? 'Pick the player.' : !prep.adding.list ? 'Pick the title and the day.' : time === '' ? 'Pick the time.' : '';
    if (prep.adding.missing || !player) return true;
    const key = prep.adding.list + '|' + time;
    prep.toast = { words: `${escapeForPage(player.name)} added for ${spotText(Number(time))}`, undo: () => saveSpot(key, null) };
    saveSpot(key, { id: player.id, name: player.name, tag: player.alliance ?? '' });
    nextBatch(); tell(player.id, 'prep-confirmed', key);
    prep.adding.open = false;
    forgetPlayerSearch(ADD_SEARCH);
  } else return false;
  return true;
}
