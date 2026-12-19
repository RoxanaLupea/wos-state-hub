// @ts-nocheck -- built from the schedule trial (tools/render/tyrant-schedule-trial), her design of 11 Dec.
// Frostdragon Tyrant's Schedule tab: the whole event on one timeline, Crystal Skills and the map beside it.
// Facts: data/captures/frostdragon-tyrant.md; her decisions: notes/events/frostdragon-tyrant.md.
import { exportCorner, DRAWN_STYLES, nameFontRules, savePicture, asDataAddress } from './battle-map.ts';
import { GEAR } from './shell.ts';
import './tyrant-schedule.css';

const BASE = (import.meta.env?.BASE_URL ?? './');
const DAY = 1440;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// The map picture's own pixels; the buildings' middles and half sizes in them.
export const TYRANT_MAP_WIDTH = 2144;
export const TYRANT_MAP_HEIGHT = 1907;
const FOOTPRINTS = { capital: [1055, 1049, 322, 210], shield: [1055, 420, 161, 105], blade: [403, 1030, 161, 105],
  dragonbane: [1715, 1030, 161, 105], life: [1055, 1621, 161, 105] };
const SLICE_REACH = 360;
const CIRCLE_RADIUS = 170;
// The cross cuts the map in four: a side is the quarter between two arms of the cross (her, 11 Dec 21:08).
const QUARTERS = { NE: -45, SE: 45, SW: 135, NW: -135 };

// Where a place's tag sits, in % of the map: a slice's middle, or a circle's.
export function tyrantPlacePoint(place) {
  let x = place.x, y = place.y;
  if (place.building && FOOTPRINTS[place.building]) {
    const [cx, cy, hx, hy] = FOOTPRINTS[place.building];
    const direction = (QUARTERS[place.side] ?? -45) * Math.PI / 180;
    const r = Math.min(hx, hy) * 0.9 + SLICE_REACH * 0.55;
    x = cx + r * Math.cos(direction); y = cy + r * Math.sin(direction);
  }
  return [Math.round(x / TYRANT_MAP_WIDTH * 1000) / 10, Math.round(y / TYRANT_MAP_HEIGHT * 1000) / 10];
}

// startMinute: the event's start in minutes since 1970 (UTC); nowMinute: the time now, the same way.
// part: the whole page on a computer; on the phone each in its own tab (her, 11 Dec 23:17): 'schedule', 'skills', 'map'.
// map: the alliances placed on the map and its drafts bar (battle-planning.ts, tyrantMapMarkup).
// The state's trivia answers per run, by its first day (UTC), 0 the left answer and 1 the right, as in the game (her).
const TRIVIA_PICKS: Record<string, number[]> = {
  // 18 Dec 13:59: under 1 h, no, over 70M, over 0.5 h, under 1 h.
  '2026-12-14': [0, 1, 1, 1, 0]
};

export function tyrantSchedulePage(startMinute: number, nowMinute: number, part = 'all', map: any = null): string {
  // Her test slider (12 Dec 07:20, 14:05): a moment picked stands in for now, in minutes after the start, so every part shows it.
  const testMinute = typeof window !== 'undefined' ? window.TS_TEST_MINUTE : undefined;
  if (typeof testMinute === 'number') nowMinute = startMinute + testMinute;
  // A date on the timeline: the day after the start, and the time (minutes after midnight UTC).
  const when = (dayAfter, minuteOfDay) => {
    const date = new Date((startMinute + dayAfter * DAY + minuteOfDay) * 60000);
    const time = String(date.getUTCHours()).padStart(2, '0') + ':' + String(date.getUTCMinutes()).padStart(2, '0');
    return WEEKDAYS[date.getUTCDay()] + ' ' + date.getUTCDate() + '<br>' + time;
  };
  // Whether now falls between two moments, in minutes after the start.
  const within = (from, to) => nowMinute >= startMinute + from && nowMinute < startMinute + to;
  // Each phase's window, in minutes after the start (the game's hours: 48, 48, 59, 7, 55).
  const PHASE_WINDOWS = { 'Alliance sign-up': [0, 2 * DAY], 'Combatant dispatch': [2 * DAY, 4 * DAY],
    'Eve of battle': [4 * DAY, 6 * DAY + 660], 'Battle': [6 * DAY + 660, 6 * DAY + 1080], 'Rearmament': [6 * DAY + 1080, 9 * DAY + 60] };
  // Time left, short: "1d 4h", "3h 12m", "12m".
  const left = minutes => { const days = Math.floor(minutes / DAY), hours = Math.floor(minutes % DAY / 60), mins = minutes % 60;
    return days ? `${days}d ${hours}h` : hours ? `${hours}h ${mins}m` : `${mins}m`; };
  // A battle step is lit from its time until the next step's.
  const stepNow = time => {
    const [hour, minute] = time.split(':').map(Number);
    const at = hour * 60 + minute;
    const until = at === 660 ? 665 : at === 665 ? 720 : at + 15;
    return within(6 * DAY + at, 6 * DAY + until);
  };

  const img = name => BASE + 'images/frostdragon-tyrant/' + name + '.webp';
  // On the phone each tab's columns are small tabs of their own under the page's tabs (her, 12 Dec 18:17: "we will have like
  // smaller tabs underneath"); the computer shows the columns side by side and no small tabs.
  const phoneTabs = (choice, tabs) => {
    const picked = tabs.some(([id]) => id === map?.phoneTab?.[choice]) ? map.phoneTab[choice] : tabs[0][0];
    return [picked, `<div class="info-tabs rank-tabs sub-tabs ts-phone-tabs" role="tablist">` + tabs.map(([id, words]) =>
      `<button type="button" class="info-tab" role="tab" aria-selected="${id === picked}" data-work-choice="ts-phone-${choice}|${id}">${words}</button>`).join('') + '</div>'];
  };
  const pic = (name, small) => `<img src="${img(name)}" alt=""${small ? ' class="ts-small"' : ''}>`;
  // The site's line icons (invite-row.ts lineIcon): one stroke from the page's colour into white.
  let iconCount = 0;
  const lineIcon = path => { const id = 'ts-icon-' + (iconCount++);
    return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" style="stop-color: var(--section)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
      `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const cooldownPath = 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5';
  const lastsPath = 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9';
  // A card folds like the profile's parts (fold-title and its chevron): closed, it shows its main line; open, everything.
  const chevron = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const mark = '<img class="ts-mark" src="' + BASE + 'images/items/dragon-mark.png" alt="Dragonmarks">';
  const right = '<svg class="ts-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const wrong = '<svg class="ts-wrong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
  // A finished phase shows its name only, and what has to stay written in it (pastBody: level 6 reached there).
  const phase = (when, name, length, body, now = false, extra = '', more = '', pastBody = '') => {
    const window = PHASE_WINDOWS[name]; if (window && within(window[0], window[1])) now = true;
    // Started: a countdown to its end in place of its length (Eve of battle's end is the battle's start).
    if (window && within(window[0], window[1])) length = `<span class="ts-phase-timer">${lineIcon('M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M10 2h4')}${left(startMinute + window[1] - nowMinute)}</span>`;
    if (extra.includes('ts-battle')) now = false;
    if (window && nowMinute >= startMinute + window[1]) return `<section class="ts-phase ts-past"><div class="ts-when">${when}</div><h3>${name}</h3>${pastBody}</section>`;
    return `<section class="ts-phase${now ? ' ts-now' : ''} ${extra}${body || more ? '' : ' ts-bare'}"><div class="ts-when">${when}</div>` +
      `<h3>${name}${length ? `<span>${length}</span>` : ''}${more ? chevron : ''}</h3>${body}${more ? `<div class="ts-more">${more}</div>` : ''}</section>`; };
  const glyph = path => `<span class="ts-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
  const enter = glyph('<path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>');
  const move = glyph('<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>');
  const flag = glyph('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>');
  const four = pic('shield-spire');
  // Battle day, Sun 20, on the same timeline (her, 11 Dec 21:04: "I need a fucking timeline"): after the Battle row, an entry
  // per half hour with its own smaller dot and time. Every half hour the Spires open or close; Escorts on the hour and half
  // hour, Dragonite 15 minutes after (WoSTools). Shot at 12:40: the 12:30 entry is now.
  // Where we go decides the Spire shown on the timeline (her, 11 Dec 21:24): our area is on the Blade Spire, so its picture.
  const ourBuilding = map?.ourBuilding ?? null;
  const ourSpire = ['shield', 'blade', 'dragonbane', 'life'].includes(ourBuilding) ? ourBuilding + '-spire' : 'shield-spire';
  const item = (icon, title, line = '', values = '') => `<div class="ts-item">${icon}<div><strong>${title}</strong>${line ? `<small>${line}</small>` : ''}</div>` +
    (values ? `<div class="ts-values">${values}</div>` : '') + '</div>';
  const value = (file, amount, label) => `<span>${file ? pic(file) : ''}<b>${amount}</b><small>${label}</small></span>`;
  const step = (time, items, cls = '') => `<section class="ts-step ${cls}${stepNow(time) ? ' ts-step-now' : ''}"><div class="ts-when">${time}</div><div class="ts-items">${items}</div></section>`;
  const spireOpen = n => item(pic(ourSpire), 'Spires open', `Round ${n}`);
  const spireClosed = item(pic(ourSpire), 'Spires close');
  // What each gives is on Info (her, 12 Dec: the schedule says what happens when; the event's facts go to Info).
  const escorts = () => item(pic('frostdragon-escort'), 'Escorts available');
  const dragonite = () => item(pic('dragonite-ore-large'), 'Dragonite available');
  // The alliances to join (her, 12 Dec): those picked in Line-up, ICE by default; "the state alliance" only with none.
  const playing = map?.playing?.length ? map.playing : [];
  const joinWords = playing.length ? playing.join(' or ') : 'the state alliance';
  // The reset in the page's red, RESET written large (her, 12 Dec).
  const reset = day => `<em class="ts-reset">before ${day}’s RESET</em>`;
  // Battle day in one small card (her, 12 Dec): the game's names for its first minutes (her rules screenshots: the first 5
  // minutes are Battle Preparation Time), the Capital, each Spire opening; no Escorts or Dragonite on the whole week's
  // view. Each time sits on the timeline on the left ("The times are on the timeline on the left"), with a small point.
  // The first row is at the card's own time: it shows no time or point of its own (one time once).
  const row = (time, title, line = '', first = false) => `<div class="ts-row${first ? ' ts-row-first' : ''}${stepNow(time) ? ' ts-step-now' : ''}">${first ? '' : `<span class="ts-row-time">${time}</span>`}` +
    `<strong>${title}</strong>${line ? `<small>${line}</small>` : ''}</div>`;
  const rows = [row('11:00', 'Battle Preparation Time', 'No teleport, attack, scout or garrison', true), row('11:05', 'Preparation Time ends'),
    row('12:00', 'Capital opens', 'Spires open, round 1'), ...[13, 14, 15, 16].map(hour => row(hour + ':00', 'Spires open', `Round ${hour - 11}`)),
    row('17:00', 'Capital closes', 'No more Crystal Skills')];
  // Rearmament's two bonuses, with her two pictures (her, 12 Dec), and what the infirmary does after the battle.
  const buff = (file, amount, label) => `<div class="ts-buff"><img src="${img(file)}" alt=""><b>${amount}</b><span>${label}</span></div>`;
  const healingBuffs = buff('healing-speed', '+500%', 'Healing speed') + buff('healing-cost', '\u221230%', 'Healing cost');
  // Alliance Preparation Level (whiteoutdata: one level every 50,000 points, up to 6): the levels on their bar with the
  // points under each and what each gives, every bonus with its picture; the level reached lit (her, 12 Dec 07:19).
  // Each level shows only what it adds (her, 12 Dec 18:17: "we get plus 100, then a minus 10, then a plus 150, then ...
  // 20, then the 2 of them"); the totals are WoSTools' (a guide). Which level gives the first one she confirms this week.
  // The points' own picture before each value, as the game shows it (her picture, 18 Dec 15:22): the points the tasks
  // and chests give, and the level thresholds.
  const POINTS_ICON = `<img class="ts-points-icon" src="${BASE}images/results/championship-points.png" alt="points">`;
  const LEVELS = [['1', 'START', '', ''], ['2', '50K', '+100%', ''], ['3', '100K', '', '−10%'], ['4', '150K', '+150%', ''],
    ['5', '200K', '', '−20%'], ['6', '250K', '+200%', '−30%']];
  // What a level gives in all, for the level reached on the timeline (WoSTools).
  const LEVEL_TOTALS = [['', ''], ['+100%', ''], ['+100%', '−10%'], ['+150%', '−10%'], ['+150%', '−20%'], ['+200%', '−30%']];
  const bonus = (file, amount) => amount ? `<b class="ts-lv-bonus"><img src="${img(file)}" alt="">${amount}</b>` : '';
  // The levels on their bar (her, 18 Dec 14:20-14:25): from level 1 to level 6 and nothing after it; a bonus comes when
  // a level's bar is full, so each sits between its level and the next, and level 6 brings both its bonuses. Their
  // pictures on the bar, the values under them. The game (her screenshot 18 Dec): Lv. 6 gives both bonuses at their Lv. 3.
  const GAINS = [[['healing-speed', '+100%']], [['healing-cost', '\u221210%']], [['healing-speed', '+150%']], [['healing-cost', '\u221220%']],
    [['healing-speed', '+200%'], ['healing-cost', '\u221230%']]];
  // Each bonus has its own level, 1 to 3, as the game's badge on its picture (her screenshot, 18 Dec 16:14: Lv. 6 gives both at Lv. 3).
  const bonusLevel = (index, file) => GAINS.slice(0, index + 1).flat().filter(([one]) => one === file).length;
  const levelsTrack = (reached = 0) => `<div class="ts-ladder${reached ? ' ts-progress' : ''}">` + LEVELS.map(([level, points], index) =>
    `<span class="ts-ladder-lv${Number(level) <= reached ? ' ts-reached' : ''}${Number(level) === reached ? ' ts-here' : ''}"><strong>Lv. ${level}</strong><small>${points}${/\d/.test(points) ? POINTS_ICON : ''}</small><i></i></span>` +
    (GAINS[index] ? `<span class="ts-ladder-gain${GAINS[index].length > 1 ? ' ts-ladder-two' : ''}${Number(level) < reached ? ' ts-reached' : ''}">` +
      GAINS[index].map(([file, amount]) => `<span><span class="ts-gain-pic"><img src="${img(file)}" alt=""><i class="ts-gain-lv">Lv. ${bonusLevel(index, file)}</i></span>` +
        `<b>${amount}</b></span>`).join('') + '</span>' : '')).join('') + '</div>' +
    // The two bonuses' name in the game (her, 18 Dec 14:21): Frostdragon Battlefield Alliance bonus.
    // The name on two rows, the two bonuses side by side beside it, each its picture and "Healing" over SPEED or COST (her, 18 Dec 14:46, A).
    '<div class="ts-lv-key">' +
    '<span class="ts-lv-key-buff"><img src="' + img('healing-speed') + '" alt=""><span>Healing <b>SPEED</b></span></span>' +
    '<span class="ts-lv-key-buff"><img src="' + img('healing-cost') + '" alt=""><span>Healing <b>COST</b></span></span></div>';
  const LEVELS_TRACK = levelsTrack();
  // The level reached only, with what it gives (her, 12 Dec 07:49: "I said current level"); maxed at 6.
  const levelNow = level => !level ? '' : `<div class="ts-level-now"><strong>Level ${level}</strong>` +
    (level >= 6 ? '<span class="ts-maxed">Chests maxed</span>' : '') +
    bonus('healing-speed', LEVEL_TOTALS[level - 1][0]) + bonus('healing-cost', LEVEL_TOTALS[level - 1][1]) + '</div>';
  // The level the alliance has reached, set by the planners (her: "the R4s need to be able to set that level"); a sample
  // while there is nowhere to save it yet.
  const chestLevel = Number(map?.chestLevel ?? (typeof window !== 'undefined' ? window.TS_CHEST_LEVEL : 0)) || 0;
  // No title of its own: CHIEF CHESTS written in capitals in the page's colour in the line itself (her, 12 Dec 19:23).
  // Level 6 per registered alliance (her, 18 Dec 13:39): ticked by that alliance's R4s; its chests then go to the other
  // registered alliances, and the timeline says where level 6 was reached, with what it gives, in line with "Open".
  const levelSix: string[] = (map?.levelSix ?? []).filter(row => row.reached).map(row => row.tag);
  const stillOpening = playing.filter(tag => !levelSix.includes(tag));
  // Every alliance at level 6 (her, 19 Dec 23:23): the chest line stays and says so, in the line's own white.
  const allReached = playing.length > 0 && !stillOpening.length;
  const chests = allReached ? `<div class="ts-chestline"><img src="${BASE}images/items/chief-chest.png" alt=""><span>Level 6 reached in ${levelSix.join(' and ')}.</span></div>` : `<div class="ts-chestline"><img src="${BASE}images/items/chief-chest.png" alt=""><span>Open <b class="ts-chest-word">CHIEF CHESTS</b> only in ${stillOpening.length ? stillOpening.join(' or ') : joinWords}.</span></div>`;
  const levelSixWords = !levelSix.length ? '' : `<div class="ts-level-now ts-level-six">${allReached ? '' : `<strong>Level 6 reached in ${levelSix.join(' and ')}</strong>`}` +
    `<div class="ts-level-buffs">${bonus('healing-speed', LEVEL_TOTALS[5][0])}${bonus('healing-cost', LEVEL_TOTALS[5][1])}</div></div>`;
  // Predictions: one line in both phases before the battle (her, 18 Dec 13:41); what they are is on Info.
  const predictionsLine = `<div class="ts-chestline ts-predline"><img src="${BASE}images/items/dragon-mark.png" alt=""><span><b class="ts-chest-word">PREDICTIONS</b> are open.</span></div>`;
  // Where level 6 was reached (dispatch or Eve of battle), set with the level by the planners; a sample until it can be saved.
  const reachedIn = typeof window !== 'undefined' ? window.TS_CHEST_REACHED : undefined;
  const levelWords = level => !level ? '' : `<div class="ts-level-now"><strong>Alliance Preparation Level ${level}</strong>` +
    `<div class="ts-level-buffs">${bonus('healing-speed', LEVEL_TOTALS[level - 1][0])}${bonus('healing-cost', LEVEL_TOTALS[level - 1][1])}</div></div>`;
  // Chief Chests as a part of the phase it belongs to (her, 12 Dec 08:38): in dispatch until it ends, then in Eve of
  // battle until that ends; level 6 stays written in the phase where it was reached.
  const dispatchOver = nowMinute >= startMinute + 4 * DAY;
  const chestPart = phaseName => {
    const here = phaseName === 'dispatch' ? !dispatchOver : dispatchOver;
    const reachedHere = chestLevel >= 6 && reachedIn === phaseName;
    if (!here && !reachedHere) return '';
    // Level 6: no more chests; "Goal reached" with the level and its bonuses, kept where it was reached.
    if (reachedHere) return '<div class="ts-chestpart"><div class="ts-step-word ts-blue"><span>Goal reached</span></div>' + levelWords(6) + '</div>';
    if (chestLevel >= 6) return '';
    return '<div class="ts-chestpart">' + chests + levelSixWords + levelWords(chestLevel) + predictionsLine + '</div>';
  };
  // The Battle card (her notes of 12 Dec, 06:51 to 07:32): Capital, Spires, Escorts and Dragonite, each with its picture,
  // what it is and when it comes next; no Battle Preparation Time. Two versions while she decides (window.TS_BATTLE_VIEW):
  // 1, the four explained, then what comes next and after, with countdowns; 2, the four as an ongoing status, each with
  // its countdown, the card's time on the left following the clock during the battle.
  const battleMinute = nowMinute - startMinute - 6 * DAY;
  const timeOf = at => String(Math.floor(at / 60)).padStart(2, '0') + ':' + String(at % 60).padStart(2, '0');
  const SPIRE_TIMES = [720, 780, 840, 900, 960];
  const ESCORT_TIMES = Array.from({ length: 10 }, (_, k) => 720 + 30 * k);
  const DRAGONITE_TIMES = ESCORT_TIMES.map(at => at + 15);
  const after = list => list.find(at => at > battleMinute);
  const spireOpenNow = SPIRE_TIMES.find(at => battleMinute >= at && battleMinute < at + 30);
  // Each kind's next moment: [words, minute] (minute null when nothing is left).
  const nextOf = {
    capital: battleMinute < 720 ? ['Opens', 720] : battleMinute < 1020 ? ['Closes', 1020] : ['Closed', null],
    spires: spireOpenNow !== undefined ? ['Open until', spireOpenNow + 30] : after(SPIRE_TIMES) ? ['Opens', after(SPIRE_TIMES)] : ['Done', null],
    escorts: after(ESCORT_TIMES) ? ['Next', after(ESCORT_TIMES)] : ['Done', null],
    dragonite: after(DRAGONITE_TIMES) ? ['Next', after(DRAGONITE_TIMES)] : ['Done', null]
  };
  // Her words (12 Dec 07:49): the three that repeat, each with its picture, its rule in a few words and a countdown to
  // its next time during the battle; clock times only on the timeline on the left.
  const KINDS = [['spires', pic(ourSpire), 'Spires', 'Open every hour from 12:00 UTC, for 30 minutes.'],
    ['escorts', pic('frostdragon-escort'), 'Escorts', 'Every 30 minutes.'],
    ['dragonite', pic('dragonite-ore-large'), 'Dragonite Ores', 'Every 30 minutes, 15 minutes after the Escorts.']];
  const battleDayNow = battleMinute >= 0 && battleMinute < 1080;
  const kindRow = ([, picture, name, how]) => `<div class="ts-kind">${picture}<div class="ts-kind-text"><strong>${name}</strong><small>${how}</small></div></div>`;
  // The battle's full list of steps from 12:00 (her, 12 Dec 08:00): every Spire opening, every Escort and Dragonite Ores
  // time, the Capital closing; three show at once and move along with the clock: the step happening now, lit and in the
  // present ("Capital open"), the next one in blue and bigger, then the one after; each with its time and point on the
  // line on the left, and a timer with the time left on the right.
  // The Battle card (her, 12 Dec 08:19): the battle's note, Securing spots and the Capital opening stay for good; after
  // them the cycle of Spires, Escorts and Dragonite deposits moves along: what is happening now (lit), Next with its
  // countdown in minutes and seconds, then Then without a time. Times and points on the line on the left.
  const timerPath = 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M10 2h4';
  const PICS = { securing: move, capital: pic('capital'), spires: pic(ourSpire), escorts: pic('frostdragon-escort'), dragonite: pic('dragonite-ore-large') };
  const line = (key, words, under = '', caps = false) => `<div class="ts-part">${key ? PICS[key] : ''}<span class="ts-part-words">${words}` +
    `${under ? `<small${caps ? ' class="ts-caps"' : ''}>${under}</small>` : ''}</span></div>`;
  // The cycle's steps from 12:00, each with what happens then.
  const CYCLE = [];
  for (let at = 720; at < 1020; at += 15) {
    const parts = [];
    if (at % 60 === 0) parts.push(line('spires', 'Spires open', `Round ${at / 60 - 11}`, true));
    parts.push(at % 30 === 0 ? line('escorts', 'Escorts appear') : line('dragonite', 'Dragonite deposits appear'));
    CYCLE.push([at, parts.join('')]);
  }
  CYCLE.push([1020, line('capital', 'Capital closes')]);
  // A row of the card: its time and point on the line (none for the card's own 11:00), Next or Then above it.
  // Next or Then on its own line, the timer at the end of that same line (her, 12 Dec 08:27); the parts under it.
  const brow = (at, body, kind = '', word = '', timer = '') => `<div class="ts-brow ${kind}${timer && at !== null && at - battleMinute <= 3 ? ' ts-soon' : ''}">` +
    (word ? `<div class="ts-step-word"><span>${word}</span>${timer}</div>` : '') + (word && at !== null ? `<span class="ts-row-time ts-row-time-mid">${timeOf(at)}</span>` : '') +
    `<div class="ts-brow-parts">${at === null || word ? '' : `<span class="ts-row-time">${timeOf(at)}</span>`}${body}</div></div>`;
  const nowMs = nowMinute * 60000;
  const countdown = at => `<span class="ts-timer">${lineIcon(timerPath)}<span data-ts-countdown="${(startMinute + 6 * DAY + at) * 60000}"` +
    ` data-ts-offset="${nowMs}">${left(at - battleMinute)}</span></span>`;
  const rowsOut = [];
  // For good: the note (lit until 11:05), Securing spots (lit until 12:00), the Capital opening.
  // Until 12:00, Next and Then are these rows themselves: Securing spots, then the Capital opening with the cycle's first
  // step (the Spires' first round and the Escorts come with it).
  const capitalBody = (battleMinute >= 1020 ? line('capital', 'Capital <span class="ts-caps-words">closed</span>') : battleMinute >= 720 ? line('capital', 'Capital <span class="ts-caps-words">open</span>') : line('capital', 'Capital opens')) +
    (battleMinute < 720 ? CYCLE[0][1] : '');
  const before665 = battleMinute < 665, before720 = battleMinute < 720;
  rowsOut.push(brow(665, line('securing', 'Secure spots'), battleMinute >= 665 && before720 ? 'ts-step-current' : before665 ? 'ts-step-next' : '',
    before665 ? 'Next' : '', before665 && battleDayNow ? countdown(665) : ''));
  rowsOut.push(brow(720, capitalBody, !before665 && before720 ? 'ts-step-next' : '', before665 ? 'Then' : before720 ? 'Next' : '',
    !before665 && before720 && battleDayNow ? countdown(720) : ''));
  // The cycle: what is happening now, then Next and Then.
  const nextIndex = CYCLE.findIndex(([at]) => at > battleMinute);
  if (battleMinute >= 720 && battleMinute < 1020) {
    const spireOpen = SPIRE_TIMES.find(at => battleMinute >= at && battleMinute < at + 30);
    const lastStep = CYCLE.filter(([at]) => at <= battleMinute).pop()[0];
    const nowLines = (spireOpen !== undefined ? line('spires', 'Spires <span class="ts-caps-words">open</span>', `Round ${spireOpen / 60 - 11}`, true)
      : line('spires', 'Spires <span class="ts-caps-words">closed</span>')) +
      (lastStep % 30 === 0 ? line('escorts', 'Escorts out') : line('dragonite', 'Dragonite deposits out'));
    rowsOut.push(brow(lastStep === 720 ? null : lastStep, nowLines, 'ts-step-current'));
  }
  if (before665) { /* Next and Then are the rows above */ }
  else if (before720) { if (CYCLE[1]) rowsOut.push(brow(CYCLE[1][0], CYCLE[1][1], 'ts-step-then', 'Then')); }
  else if (nextIndex >= 0) {
    const [at, body] = CYCLE[nextIndex];
    rowsOut.push(brow(at === 720 ? null : at, body, 'ts-step-next', 'Next', battleDayNow ? countdown(at) : ''));
    if (CYCLE[nextIndex + 1]) rowsOut.push(brow(CYCLE[nextIndex + 1][0], CYCLE[nextIndex + 1][1], 'ts-step-then', 'Then'));
  }
  const battleRows = rowsOut.join('');
  // Until 10:00 UTC on battle day the card explains when each comes and how it works; from then on, the battle as it goes.
  const explain = (picture, name, rule) => `<div class="ts-kind">${picture}<div class="ts-kind-text"><strong>${name}</strong><small>${rule}</small></div></div>`;
  const battleExplained = '<div class="ts-kinds">' +
    explain(pic('capital'), 'Capital', 'Open from 12:00 to 17:00 UTC.') +
    explain(pic(ourSpire), 'Spires', 'Open every hour from 12:00 UTC, for 30 minutes.') +
    explain(pic('frostdragon-escort'), 'Escorts', 'Every 30 minutes from 12:00 UTC.') +
    explain(pic('dragonite-ore-large'), 'Dragonite deposits', 'Every 30 minutes from 12:15 UTC.') + '</div>';
  const battleBody = battleMinute < 600 ? battleExplained : `<div class="ts-rows ts-brows">${battleRows}</div>`;
  const before = '<div class="ts-line ts-ends">' +
    // Phase texts from the game's rules (her screenshots, 11 Dec), as short as she asked (12 Dec).
    phase(when(0, 0), 'Alliance sign-up', '2 days', `<div class="ts-key">Join ${joinWords} ${reset('Tuesday')}.</div>`) +
    phase(when(2, 0), 'Combatant dispatch', '2 days',
      `<div class="ts-key">Join ${joinWords} ${reset('Thursday')}.</div>` +
      '<div class="ts-note">Members who join after sign-up can’t be dispatched.</div>' + chestPart('dispatch'), false, '', '',
      chestLevel >= 6 && reachedIn === 'dispatch' ? chestPart('dispatch') : '') +
    phase(when(4, 0), 'Eve of battle', '2 days 11 h', chestPart('eve'), false, 'ts-card', '', chestLevel >= 6 && reachedIn === 'eve' ? chestPart('eve') : '') +
    // The Battle and its note are one item, lit together until 11:05 (her, 12 Dec 08:20).
    `<section class="ts-phase ts-battle"><div class="ts-when">${when(6, 660)}</div>` +
      `<div class="ts-battle-head${battleMinute >= 660 && battleMinute < 665 ? ' ts-step-current' : ''}"><h3>Battle<span>` +
      `${within(6 * DAY + 660, 6 * DAY + 1080) ? `<span class="ts-phase-timer">${lineIcon(timerPath)}${left(startMinute + 6 * DAY + 1080 - nowMinute)}</span>` : '7 hours'}</span></h3>` +
      '<div class="ts-battle-note">Enter battlefield</div></div>' + battleBody + '</section>' +
    phase(when(6, 1080), 'Rearmament', '2 days 7 h', `<div class="ts-buffs">${healingBuffs}</div>`) +
    '<div class="ts-cap">' + when(9, 60) + '</div></div>';
  // Battle day (her, 12 Dec: "on battle day we only see the battle, the view swaps"): from Sunday 00:00 until Rearmament,
  // a timeline of the battle alone, a card per time, the current one lit, with the Escorts and the Dragonite.
  const battleDay = within(6 * DAY, 6 * DAY + 1080);
  const moments = [[660, [item(enter, 'Battle Preparation Time', 'No teleport, attack, scout or garrison')]], [665, [item(move, 'Preparation Time ends')]],
    [720, [item(pic('capital'), 'Capital opens'), spireOpen(1), escorts()]], [735, [dragonite()]], [750, [escorts()]], [765, [dragonite()]]];
  for (let hour = 13; hour <= 16; hour++) moments.push([hour * 60, [spireOpen(hour - 11), escorts()]], [hour * 60 + 15, [dragonite()]],
    [hour * 60 + 30, [escorts()]], [hour * 60 + 45, [dragonite()]]);
  moments.push([1020, [item(pic('capital'), 'Capital closes', 'No more Crystal Skills')]]);
  const clockOf = at => String(Math.floor(at / 60)).padStart(2, '0') + ':' + String(at % 60).padStart(2, '0');
  // At the top, what comes next and in how long ("Dragonite available in 2 minutes", her, 12 Dec).
  const minuteOfBattle = nowMinute - startMinute - 6 * DAY;
  const next = moments.find(([at]) => at > minuteOfBattle);
  const NEXT_WORDS = { 660: 'Battle Preparation Time', 665: 'Preparation Time ends', 720: 'Capital and Spires open', 1020: 'Capital closes' };
  const nextWords = next ? (NEXT_WORDS[next[0]] ?? (next[0] % 60 === 0 ? 'Spires open' : next[0] % 30 === 0 ? 'Escorts available' : 'Dragonite available')) : '';
  const announce = next ? `<div class="ts-announce"><b>${nextWords}</b><span>in ${left(next[0] - minuteOfBattle)}</span></div>` : '';
  const battleLine = announce + '<div class="ts-line ts-ends">' +
    // The battle starts with its Preparation Time: in the Battle card, at its own time (one time once).
    phase(when(6, 660), 'Battle', '7 hours', `<div class="ts-items">${moments[0][1].join('')}</div>`) +
    moments.slice(1).map(([at, items]) => step(clockOf(at), items.join(''))).join('') +
    '<div class="ts-cap">' + when(6, 1080) + '</div></div>';
  // Her test slider (admins; her, 14:05: "steps for each of the things before battle, then for the hours during the battle"):
  // one step per phase before the battle, then battle day from 10:00, every change of the battle (each 15 minutes), Rearmament.
  const testSteps = [60, 2 * DAY + 60, 4 * DAY + 60, 6 * DAY + 600, 6 * DAY + 660, 6 * DAY + 665,
    ...Array.from({ length: 21 }, (_, index) => 6 * DAY + 720 + index * 15), 6 * DAY + 1080];
  const stepWords = at => { const date = new Date((startMinute + at) * 60000);
    return WEEKDAYS[date.getUTCDay()] + ' ' + String(date.getUTCHours()).padStart(2, '0') + ':' + String(date.getUTCMinutes()).padStart(2, '0'); };
  const sinceStart = nowMinute - startMinute;
  const pickedStep = Math.max(0, testSteps.reduce((found, at, index) => (at <= sinceStart ? index : found), 0));
  // The test slider shows only with the test switch on (window.TS_TEST_ON, the small box by the tabs; her, 12 Dec: "it's
  // not gonna show unless I activate it"); otherwise the column is headed Timeline.
  const testOn = typeof window !== 'undefined' && !!window.TS_TEST_ON;
  const slider = map?.admin && testOn ? `<div class="ts-test"><input type="range" min="0" max="${testSteps.length - 1}" step="1" value="${pickedStep}" data-ts-slider` +
    ` data-ts-steps="${testSteps.join(',')}" data-ts-words="${testSteps.map(stepWords).join(',')}" aria-label="Moment of the event">` +
    `<b data-ts-slider-clock>${typeof testMinute === 'number' ? stepWords(testMinute) : 'Now'}</b>` +
    (typeof testMinute === 'number' ? '<button type="button" class="row-word" data-ts-slider-off>Now</button>' : '') + '</div>' : '';
  // One timeline, the battle on it like every phase (her, 12 Dec 07:29: no battle-day view of its own).
  // Settings on the Timeline's line, at its right (her, 18 Dec 13:39), for the registered alliances' R4s and R5s: a
  // "Level 6 reached" tick per alliance, each ticked only by its own R4s and R5s (and admins).
  const settings = tyrantSettingsGear(map?.levelSix ?? [], Boolean(map?.levelSixOpen));
  const head = `<div class="ts-colhead ts-timeline-head${settings ? ' ts-has-gear' : ''}"><span class="ts-head-word">Timeline</span>${settings}</div>`;
  const schedule = `<div class="ts-col ts-schedule">${slider || head}${before}</div>`;
  const POINTS_LIST = '<details class="ts-part ts-points"><summary><span class="ts-part-name">How to get points' + chevron + '</span></summary>' +
        [['Gather 1,000 Meat in the Wilderness', '1'], ['Gather 1,000 Wood in the Wilderness', '1'], ['Gather 200 Coal in the Wilderness', '1'],
         ['Gather 50 Iron in the Wilderness', '1'], ...[1, 1, 2, 3, 4, 7, 10, 14, 18, 24, 30].map((points, level) => [`Train 1 Lv. ${level + 1} Troop`, String(points)])]
        .map(([task, points]) => `<div class="points-row"><span>${task}</span><span class="points-value">${points}${POINTS_ICON}</span></div>`).join('') +
        '<p class="points-note">A Chief Chest for every 20,000 points. Promoting troops earns the difference between the levels.</p></details>';
  // The state's answers to the trivia, shown picked to everyone (her, 18 Dec 13:59), by the run's first day.
  const runDay = new Date(startMinute * 60000).toISOString().slice(0, 10);
  const triviaPicks = TRIVIA_PICKS[runDay];
  const TRIVIA = '<div class="ts-trivia">' + [['How long will the Frostdragon Tyrant in your Zone occupy the Capital?', '≤ 1 hours', '> 1 hours'],
        ['Will the first Chief to occupy the Capital of your Zone be the Frostdragon Tyrant in the end?', 'Yes', 'No'],
        ['How many enemy troops will the deadliest Chief defeat in your Frostdragon Tyrant zone?', '≤ 70M', '> 70M'],
        ['What will be the longest single-occupation of a Capital by a Frostdragon Tyrant across all Zones?', '≤ 0.5 hour', '> 0.5 hour'],
        ['What will be the shortest occupation of a Capital by a Frostdragon Tyrant across all Zones?', '≤ 1 hours', '> 1 hours']]
        .map(([question, one, two], index) => { const pick = triviaPicks?.[index];
          return `<div class="ts-q"><span>${question}</span><p><i${pick === 0 ? ' class="ts-picked"' : ''}>${one}</i><i${pick === 1 ? ' class="ts-picked"' : ''}>${two}</i></p></div>`; }).join('') + '</div>';

  const skills = [['dragonic-revival', 'Dragonic Revival', '10,000', '30', '10'], ['wyrmbreath-hold', 'Wyrmbreath Hold', '20,000', '30', '10'],
    ['swift-emberwing', 'Swift Emberwing', '20,000', '30', '10'], ['dragonclaw-rupture', 'Dragonclaw Rupture', '20,000', '30', '10'],
    ['dragonbone-shackle', 'Dragonbone Shackle', '35,000', '20', '10'], ['dragonblood-ward', 'Dragonblood Ward', '40,000', '60', '10'],
    ['dragonscale-aegis', 'Dragonscale Aegis', '50,000', '60', '30'], ['drakecrest-banner', 'Drakecrest Banner', '50,000', '60', '30']];
  const byName = Object.fromEntries(skills.map(one => [one[0], one]));
  // As in the game's Crystal Skills screen: three on top, one each side of the crystal, three below.
  const ring = [['dragonclaw-rupture', 'dragonblood-ward', 'dragonic-revival'], ['swift-emberwing', null, 'dragonbone-shackle'],
    ['drakecrest-banner', 'dragonscale-aegis', 'wyrmbreath-hold']];
  const skillTile = file => { const [, name, cost, cd, last] = byName[file];
    return `<div class="ts-ring-skill">${pic('skills/' + file)}<b>${pic('dragonite')}${cost}</b><small>${name}</small>` +
      `<span class="ts-times"><span>${lineIcon(cooldownPath)}${cd}m</span><span>${lineIcon(lastsPath)}${last}m</span></span></div>`; };
  const skillCol = '<div class="ts-col ts-sidecol"><div class="ts-colhead">Crystal Skills</div><div class="ts-ring">' +
    ring.flat().map(file => file ? skillTile(file) : `<div class="ts-ring-core">${pic('dragonite')}</div>`).join('') + '</div>';
  const SKILL_RING = '<div class="ts-ring">' + ring.flat().map(file => file ? skillTile(file) : `<div class="ts-ring-core">${pic('dragonite')}</div>`).join('') + '</div>';
  // Info (her, 12 Dec): Champions' Eve on the left, the Championship Prediction in the middle, the battlefield then the
  // Crystal Skills on the right; values drawn, not spelled out ("It's about graphics. Show me, draw it").
  const card = (title, body, extra = '') => `<section class="ts-phase ts-info ${extra}"><h3>${title}</h3>${body}</section>`;
  // The game's own explanation (Help Center, "What is Champions' Eve?"); what the levels give sits on the levels.
  const champions = card('Champions’ Eve',
    // CHIEF CHESTS and the alliances in capitals in the event's colour, as on the timeline (her, 18 Dec 14:31).
    (allReached ? `<div class="ts-key">Level 6 reached in ${levelSix.map(escapeText).join(' and ')}.</div>` : `<div class="ts-key">Open your <b class="ts-chest-word">CHIEF CHESTS</b> only in ${stillOpening.length
      ? stillOpening.map(tag => `<b class="ts-chest-word">${escapeText(tag)}</b>`).join(' or ') : joinWords}.` +
      // Where level 6 was reached, in the same line and without its bonuses, already on the card (her, 18 Dec 14:38-14:40).
      (levelSix.length ? ` Level 6 reached in ${levelSix.map(tag => `<b class="ts-chest-word">${escapeText(tag)}</b>`).join(' and ')}.` : '') + '</div>') +
    '<div class="ts-facts">' +
    `<div class="ts-fact"><img src="${BASE}images/items/chief-chest.png" alt=""><span>A Chief Chest for every <b>20,000</b>${POINTS_ICON}.</span></div>` +
    '<div class="ts-fact"><span class="ts-fact-pad"></span><span>Each chest you open adds Alliance Preparation Points to the alliance you are in. They stay there if you leave.</span></div>' +
    // Frostdragon Battlefield Alliance bonus in place of Alliance Preparation Level; How to get points at the bottom
    // (her, 18 Dec 14:50).
    '</div>' + '<div class="ts-part-title ts-bonus-title">Frostdragon Battlefield Alliance bonus</div>' + LEVELS_TRACK + POINTS_LIST);
  // The game's Championship Prediction: the Tyrant and the trivia, one card; what they cost and pay drawn as on the
  // first version (three bets of 1K, right 10K, wrong 500; 1K for each right answer).
  const prediction = card('Championship Prediction',
    '<div class="ts-part-title">Tyrant</div><div class="ts-sub">Predict who becomes the Frostdragon Tyrant.</div>' +
    '<p class="ts-bet"><span>' + mark + '1K</span>\u00d7 3<span class="ts-pay">' + right + mark + '10K</span><span class="ts-pay">' + wrong + mark + '500</span></p>' +
    '<div class="ts-part-title ts-trivia-title">Trivia<span class="ts-pay">' + right + mark + '1K</span></div>' + TRIVIA);
  // What the battlefield gives (WoSTools): Escorts every 30 minutes, the Ores 15 minutes after them; the skills' own
  // "every" timer and their Dragonite picture.
  const every = minutes => `<span class="ts-every">${lineIcon(cooldownPath)}${minutes}m</span>`;
  // The battlefield (her, 18 Dec 15:34: the Capital was missing, the values floated at the right): every part the same
  // way, its picture, its name and its rule, and what it gives as small tiles under the rule. Facts: her rules screenshots
  // (data/captures/frostdragon-tyrant.md); the Escort drop and Ore amounts are WoSTools' (a guide).
  const fieldRow = (picture, name, rule, gives = '') => `<div class="ts-field-row">${picture}<div class="ts-field-text"><strong>${name}</strong>` +
    `<small>${rule}</small>${gives ? `<div class="ts-field-gives">${gives}</div>` : ''}</div></div>`;
  const gives = (amount, words, picture = '') => `<span class="ts-give">${picture}<b>${amount}</b>${words ? `<small>${words}</small>` : ''}</span>`;
  // Points: the number first, then their picture, so the pictures line up whatever the number's width (her, 18 Dec 15:26).
  const givesPoints = amount => `<span class="ts-give ts-give-points"><b>${amount}</b>${POINTS_ICON}</span>`;
  // Each source's Dragonite, number first then her Dragonite picture, as the points are written (her, 18 Dec).
  const DRAGONITE_ICON = `<img class="ts-points-icon" src="${img('dragonite')}" alt="Dragonite">`;
  const source = (picture, name, amount) => `<span class="ts-give ts-give-named">${picture}<b>${name}</b><small>${amount}${DRAGONITE_ICON}</small></span>`;
  const SPIRE_BONUS = [['shield', 'Defense'], ['blade', 'Attack'], ['dragonbane', 'Lethality'], ['life', 'Health']];
  const battlefield = card('Battlefield', '<div class="ts-field">' +
    fieldRow(pic('capital'), 'Capital', 'The Chief with the longest occupation time becomes the Frostdragon Tyrant.') +
    fieldRow(pic(ourSpire), 'Spires', 'Open for 30 minutes every 30 minutes. The alliance with the longest hold gets the bonus for the next 30 minutes.',
      // Each Spire by its game name, white, and what it gives under it in the page's colour (her, 18 Dec 15:42-15:43).
      SPIRE_BONUS.map(([spire, bonus]) => `<span class="ts-give ts-give-named ts-spire">${pic(spire + '-spire')}<b>${spire[0].toUpperCase() + spire.slice(1)} Spire</b>` +
        `<small>+50% ${bonus}</small></span>`).join('')) +
    // Dragonite as one part with its sources, Escorts and Ores not repeated; no clock times, the timeline has them; no
    // Personal Points until every source's amount is known (her, 18 Dec 16:05-16:11). Her Dragonite picture (18 Dec).
    fieldRow(pic('dragonite'), 'Dragonite', 'The alliance’s currency for Crystal Skills.',
      source(pic('frostdragon-escort'), 'Escort', '300') + source(pic('dragonite-ore-small'), 'Lv. 1 Ore', '600') +
      source(pic('dragonite-ore-large'), 'Lv. 2 Ore', '1,200')) + '</div>');
  // Rearmament: the infirmary rule from her rules screenshots and the two bonuses, as on the timeline.
  const rearmament = card('Rearmament', '<div class="ts-sub">In battle the infirmary has no limit. When you leave the battlefield it goes ' +
    'back to its capacity, and the wounded over it die.</div>' + `<div class="ts-buffs">${healingBuffs}</div>`, 'ts-rearmament');
  const skillsCard = () => card('Crystal Skills', SKILL_RING, 'ts-skills-card');
  // Our areas (her, 11 Dec 21:06): a slice of pizza with its tip bitten off, starting under a building's side (NW, NE, SW,
  // SE) and fanning outward, strongest at the building, fading to nothing at its round edge. Between buildings: a circle
  // that fades the same way. Drawn in the map picture's own pixels (2144 x 1907).
  const footprints = FOOTPRINTS;
  let areaCount = 0;
  const fade = (colour, x, y, inner, outer) => { const id = 'ts-area-' + (areaCount++);
    return [id, `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${outer}">` +
      `<stop offset="${inner / outer}" stop-color="${colour}" stop-opacity="0.95"/><stop offset="${(inner / outer + 1) / 2}" stop-color="${colour}" stop-opacity="0.7"/>` +
      `<stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`]; };
  const slicePath = (building, which, reach) => {
    const [cx, cy, hx, hy] = footprints[building];
    const direction = QUARTERS[which] * Math.PI / 180;
    const half = 45 * Math.PI / 180, inner = Math.min(hx, hy) * 0.9, outer = inner + reach;
    const at = (r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    const [a1, a2] = [direction - half, direction + half];
    const p = [at(inner, a1), at(outer, a1), at(outer, a2), at(inner, a2)];
    return { path: `M${p[0]} L${p[1]} A${outer} ${outer} 0 0 1 ${p[2]} L${p[3]} A${inner} ${inner} 0 0 0 ${p[0]} Z`, cx, cy, inner, outer };
  };
  // The tag; another state's number under it; a pin under ours, where we are (her, 12 Dec 14:10).
  const tagText = (place, colour) => { const [px, py] = tyrantPlacePoint(place);
    const x = px * TYRANT_MAP_WIDTH / 100, y = py * TYRANT_MAP_HEIGHT / 100;
    const under = place.state ? `<text class="ts-tag-state" data-tplace="${place.id}" x="${x}" y="${y + 62}" style="--pin:${colour}">#${escapeText(place.state)}</text>`
      : place.ours ? `<g class="ts-tag-pin" data-tplace="${place.id}" transform="translate(${x - 30} ${y + 38}) scale(2.5)" style="--pin:${colour}">` +
        '<path d="M12 21.3c-.6-.5-7-6.2-7-11.4a7 7 0 0 1 14 0c0 5.2-6.4 10.9-7 11.4zM12 7.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 0 0 0-5.2z"/></g>' : '';
    return `<text data-tplace="${place.id}" x="${x}" y="${y}" style="--pin:${colour}">${escapeText(place.tag)}</text>${under}`; };
  const slice = (place) => {
    const { path, cx, cy, inner, outer } = slicePath(place.building, place.side, SLICE_REACH);
    const [id, gradient] = fade(place.colour, cx, cy, inner, outer);
    return [`<defs>${gradient}</defs><path d="${path}" fill="url(#${id})"/>`, tagText(place, place.colour)];
  };
  const circle = (place) => { const [id, gradient] = fade(place.colour, place.x, place.y, CIRCLE_RADIUS * 0.25, CIRCLE_RADIUS);
    return [`<g data-tplace="${place.id}"><defs>${gradient}</defs><circle cx="${place.x}" cy="${place.y}" r="${CIRCLE_RADIUS}" fill="url(#${id})"/></g>`,
      tagText(place, place.colour)]; };
  // The alliances placed on the map (its drafts, like the SvS map's).
  const placed = map?.places ?? [];
  const drawn = placed.map(place => place.building && footprints[place.building] ? slice(place) : circle(place));
  // In Edit, over everything: an empty spot takes a circle, each building's four sides a slice, a circle drags.
  const hit = map?.editing ? '<g class="ts-hit">' +
    `<rect class="ts-hit-spot" width="${TYRANT_MAP_WIDTH}" height="${TYRANT_MAP_HEIGHT}" data-bt="tspot|tyrant-map|"/>` +
    Object.keys(footprints).map(building => Object.keys(QUARTERS).map(which =>
      `<path class="ts-hit-side" d="${slicePath(building, which, SLICE_REACH).path}" data-bt="tside|tyrant-map|${building}:${which}"/>`).join('')).join('') +
    placed.filter(place => !place.building).map(place => `<circle class="ts-hit-circle" data-tplace="${place.id}" data-bt-tcircle="${place.id}"` +
      ` data-bt="tarea|tyrant-map|${place.id}" cx="${place.x}" cy="${place.y}" r="${CIRCLE_RADIUS * 0.6}"/>`).join('') + '</g>' : '';
  // The areas under the buildings, their tags over them.
  const areas = drawn.map(one => one[0]).join('');
  const tags = '<g class="ts-tags">' + drawn.map(one => one[1]).join('') + '</g>';
  // A building in the drawing: its picture, its name and bonus under it, as the page showed them (sizes in the map's own
  // pixels, as they looked on her laptop), the whole spot centred at its point 62% down.
  const building = (file, name, left, top, bonus, wide, aspect) => {
    const x = left / 100 * TYRANT_MAP_WIDTH, y = top / 100 * TYRANT_MAP_HEIGHT;
    const tall = wide * aspect, nameLine = 69, bonusLine = bonus ? 62 : 0;
    const spotTop = y - 0.62 * (tall - 10 + nameLine + bonusLine);
    return `<image href="${img(file)}" x="${x - wide / 2}" y="${spotTop}" width="${wide}" height="${tall}" filter="url(#ts-shadow)"/>` +
      `<text class="ts-name" x="${x}" y="${spotTop + tall - 10 + nameLine / 2}" filter="url(#ts-glow)">${name}</text>` +
      (bonus ? `<text class="ts-bonus" x="${x}" y="${spotTop + tall - 10 + nameLine + bonusLine / 2}" filter="url(#ts-glow)">${bonus}</text>` : '');
  };
  const buildings = building('shield-spire', 'Shield', 49.2, 21.2, '+50% Defense', 271, 512 / 444) +
    building('blade-spire', 'Blade', 18.8, 53.3, '+50% Attack', 271, 512 / 417) +
    building('dragonbane-spire', 'Dragonbane', 80, 53.3, '+50% Lethality', 271, 512 / 450) +
    building('life-spire', 'Life', 49.2, 84.2, '+50% Health', 271, 512 / 391) + building('capital', 'Capital', 49.2, 53.3, '', 501, 512 / 476);
  // One drawing, so it moves like every map on the site (map-pan-zoom.ts, notes/standards/maps.md: "like a Google map").
  const drawing = `<svg class="ts-map" viewBox="0 0 ${TYRANT_MAP_WIDTH} ${TYRANT_MAP_HEIGHT}" data-pan-key="tyrant-map"` +
    ` data-base-view="0 0 ${TYRANT_MAP_WIDTH} ${TYRANT_MAP_HEIGHT}" xmlns="http://www.w3.org/2000/svg"><defs>` +
    '<filter id="ts-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="21" stdDeviation="21" flood-color="#072B38" flood-opacity="0.55"/></filter>' +
    '<filter id="ts-glow" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dx="0" dy="0" stdDeviation="16" flood-color="#072B38" flood-opacity="0.95"/>' +
    '<feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#072B38" flood-opacity="0.95"/></filter></defs>' +
    `<image href="${img('map-background-cross')}" width="${TYRANT_MAP_WIDTH}" height="${TYRANT_MAP_HEIGHT}"/>` + areas + buildings + tags + hit + '</svg>';
  // The drafts bar in its own row above the map, the SvS map's toolbar row (Edit, the drafts, Private, Publish).
  // The map in its frame, as the SvS map: the drafts row over the map's top edge (a row above it on a phone), Export in
  // its bottom-right corner; no title above it (her, 12 Dec: "Where we go just disappears").
  const mapCol = (map?.ask ?? '') + `<div class="bt-page ts-mapwork${map?.editing ? ' ts-editing' : ''}">` +
    '<div class="bt-map-frame">' + (map ? `<div class="bt-map-toolbar">${map.bar}</div>` : '') +
    '<div class="ts-board">' + drawing + (map?.pick ?? '') + '</div>' + (map ? exportCorner('tyrant-map') : '') + '</div></div>';

  if (part === 'skills') return `<div class="ts-page ts-part-page">${skillCol}</div></div>`;
  // Info (her, 12 Dec 18:17): Champions' Eve with the Battlefield under it, the Prediction in the middle, Rearmament and
  // the Crystal Skills on the right.
  if (part === 'info') {
    const [shown, tabs] = phoneTabs('info', [['eve', 'Champions’ Eve'], ['prediction', 'Prediction'], ['rearmament', 'Rearmament']]);
    return tabs + `<div class="ts-page ts-info-page" data-phone-tab="${shown}"><div class="ts-col ts-info-col">${champions}${battlefield}</div>` +
      `<div class="ts-col ts-info-col">${prediction}</div><div class="ts-col ts-info-col">${rearmament}${skillsCard()}</div></div>`;
  }
  if (part === 'map') return `<div class="ts-page ts-part-page"><div class="ts-col ts-sidecol">${mapCol}</div>`;
  // The instructions in the middle (her, 12 Dec 13:30): editable like the SvS plan (its own sections and notes, drafts,
  // Publish); the target written from where ICE is placed on the map, the allies by state; Attack and Defence under the map.
  // Target and Allies are items of the instructions like every other point (her, 12 Dec 14:42).
  // Instructions in a card of their own, the title and the drafts' actions on its top line (her, 12 Dec: "a full card, so
  // then edit, private and all of that goes on top of it").
  const instructions = '<div class="ts-col ts-guide">' +
    (map?.plan ? `${map.plan.ask}<div class="ts-colhead">Instructions${map.plan.bar}</div>` +
      `<section class="ts-guide-card bt-page ts-planwork${map.plan.editing ? ' editing' : ''}">${map.plan.sections}</section>`
      : '<div class="ts-colhead">Instructions</div>') + '</div>';
  // Column titles in one row, the cards under them starting at the same height (her, 12 Dec 18:24): Timeline, Instructions,
  // Battle setup.
  // The same draft's bar on Battle setup too (her, 12 Dec: "I don't even have an edit button"): Attack and Defence are
  // edited with the instructions, and on the phone the Setups tab shows no Instructions head.
  const setups = `<div class="ts-colhead">Battle setup${map?.plan?.bar ?? ''}</div>` +
    (map?.plan?.setups ? `<div class="bt-page ts-setups${map.plan.editing ? ' editing' : ''}">${map.plan.setups}</div>` : '');
  // Attack and Defence at the top of the map's column, above the map (her, 12 Dec 14:35).
  // Without the planning only the timeline (her, 13 Dec 04:01).
  if (map?.timelineOnly) return `<div class="ts-page ts-timeline-only" data-phone-tab="timeline">${schedule}</div>`;
  const [shown, tabs] = phoneTabs('overview', [['timeline', 'Timeline'], ['instructions', 'Instructions'], ['map', 'Setups and map']]);
  const page = tabs + `<div class="ts-page" data-phone-tab="${shown}">${schedule}${instructions}<div class="ts-col ts-sidecol ts-mapside">${setups}${mapCol}</div>`;
  return page;
}

function escapeText(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Export (as the SvS map's, her 11 Dec: "If I make an export from one view, that's what is gonna export"): a picture
// (PNG, 2400 wide, notes/standards/maps.md) of the whole map, its placed alliances and buildings, without the Edit
// outlines or a pick open; saved, or offered to the phone's share menu.
export async function exportTyrantMap() {
  const drawn = document.querySelector('.ts-mapwork svg.ts-map');
  if (!drawn) return;
  const picture = drawn.cloneNode(true);
  const originals = Array.from(drawn.querySelectorAll('*'));
  Array.from(picture.querySelectorAll('*')).forEach((element, index) => {
    const computed = getComputedStyle(originals[index]);
    element.setAttribute('style', DRAWN_STYLES.map(name => `${name}: ${computed.getPropertyValue(name)}`).join('; ') + '; ' + (element.getAttribute('style') ?? ''));
  });
  picture.querySelector('.ts-hit')?.remove();
  for (const image of Array.from(picture.querySelectorAll('image'))) {
    const address = image.getAttribute('href');
    if (address && !address.startsWith('data:')) image.setAttribute('href', await asDataAddress(address));
  }
  const fonts = await nameFontRules();
  if (fonts) picture.insertAdjacentHTML('afterbegin', `<style>${fonts}</style>`);
  const width = 2400, height = Math.round(2400 * TYRANT_MAP_HEIGHT / TYRANT_MAP_WIDTH);
  picture.setAttribute('viewBox', `0 0 ${TYRANT_MAP_WIDTH} ${TYRANT_MAP_HEIGHT}`);
  picture.setAttribute('width', String(width));
  picture.setAttribute('height', String(height));
  picture.setAttribute('style', '');
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = () => resolve(null);
    image.onerror = () => reject(new Error('The map could not be drawn as a picture.'));
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(picture));
  });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (blob) await savePicture(blob, 'Frostdragon Tyrant map.png');
}

// Where Rearmament goes on Info, a rule that stays whatever the cards hold (her, 12 Dec 19:31): under the Battlefield if it
// fits on the screen there; if not, above the Championship Prediction if it fits there; if not, in the third column.
// Run after the page is drawn (main.ts) and measured on the screen it is on; the phone keeps it in its own small tab.
// The Settings gear with its "Level 6 reached" ticks (her, 18 Dec 13:39), for the registered alliances' R4s and R5s: on
// the Timeline's line on a computer, in the tabs' row on the phone (her, 19 Dec 23:24); `place` says which one it is.
export function tyrantSettingsGear(sixRows: any[], open: boolean, place = 'ts-line-gear'): string {
  const tickMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (!sixRows.some(row => row.mayTick)) return '';
  return `<span class="ts-gear-at ${place}"><button type="button" class="ts-action ts-gear" data-ts-six="open" aria-expanded="${open}" aria-label="Settings">${GEAR}<span>Settings</span></button>` +
    (open ? '<div class="ts-six-panel"><div class="ts-step-word">Level 6 reached</div><div class="ts-six-ticks">' +
      sixRows.map(row => `<button type="button" role="checkbox" aria-checked="${Boolean(row.reached)}" class="filter-check"` +
        `${row.mayTick ? ` data-ts-six="tick|${row.rosterId}|${row.reached ? 'no' : 'yes'}"` : ' disabled'}><span class="check-box">${tickMark}</span>${escapeText(row.tag)}</button>`).join('') +
      '</div></div>' : '') + '</span>';
}

export function placeTyrantRearmament(): void {
  const page = document.querySelector<HTMLElement>('.ts-info-page');
  const card = page?.querySelector<HTMLElement>('.ts-rearmament');
  if (!page || !card) return;
  const columns = Array.from(page.querySelectorAll<HTMLElement>(':scope > .ts-col'));
  if (columns.length < 3) return;
  if (window.innerWidth < 1000) { if (card.parentElement !== columns[2]) columns[2].prepend(card); return; }
  columns[2].prepend(card);
  const gap = parseFloat(getComputedStyle(page).columnGap) || 24;
  const room = window.innerHeight - gap;
  const height = card.getBoundingClientRect().height;
  // The bottom of a column's cards, leaving Rearmament out.
  const bottomOf = (column: HTMLElement) => Math.max(...Array.from(column.children).filter(one => one !== card)
    .map(one => one.getBoundingClientRect().bottom), column.getBoundingClientRect().top);
  if (bottomOf(columns[0]) + gap + height <= room) { columns[0].append(card); return; }
  if (bottomOf(columns[1]) + gap + height <= room) { columns[1].prepend(card); return; }
}

if (typeof window !== 'undefined') window.addEventListener('resize', () => placeTyrantRearmament());
