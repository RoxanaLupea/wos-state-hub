// A Foundry legion's result, drawn as the game's banner (accepted by Roxanne, 28 Nov night; mockups
// tools/render/mockups/foundry-legion-result-game.py and -pc): Victory or Defeat above blue and red
// glass halves with VS between the alliances, the two totals, the five reward rows, then the MVPs
// as players. Edit puts a small box on each value in the same layout (the site's editing rule);
// Cancel and Save sit on the tab line. It is also the template for Tundra Arms League's games.
import { currentName, currentTag } from '../data/current-players.ts';
import './foundry-result.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { timeField } from './time-field.ts';
import { pictureOf } from './player-profile.ts';
import { gameName, playerSearchField, type FoundPlayer } from './player-search.ts';

// The battle mail's rows: our value, the row's name, theirs. Keys are the result's details.
export const FOUNDRY_RESULT_ROWS: [string, string, string][] = [
  ['control_rewards_ours', 'Control Rewards', 'control_rewards_theirs'],
  ['gathering_rewards_ours', 'Gathering Rewards', 'gathering_rewards_theirs'],
  ['loot_rewards_ours', 'Loot Rewards', 'loot_rewards_theirs'],
  ['ko_rewards_ours', 'KO Rewards', 'ko_rewards_theirs'],
  ['control_duration', 'Foundry Control', 'control_duration_theirs']
];
// The MVPs: what for, and the details holding the player's name and amount.
export const FOUNDRY_MVPS: [string, string, string][] = [
  ['Control', 'control_mvp', 'control_amount'],
  ['Gathering', 'gathering_mvp', 'gathering_amount'],
  ['Loot', 'loot_mvp', 'loot_amount'],
  ['KO', 'ko_mvp', 'ko_amount']
];
// Every detail the banner shows or edits; any other detail a result has is kept as it is.
const SHOWN = new Set(['legion', 'our_points', 'their_points', 'opponent_name', 'members', 'ko_battle_mvp',
  ...FOUNDRY_MVPS.flatMap(([, name]) => [name + '_id', name + '_avatar']),
  ...FOUNDRY_RESULT_ROWS.flatMap(([ours, , theirs]) => [ours, theirs]),
  ...FOUNDRY_MVPS.flatMap(([, name, amount]) => [name, amount])]);

export const FOUNDRY_RESULT_FORM_ID = 'foundry-result-form';

export interface FoundryResultView {
  legion: string;
  ourState: number;
  ourTag: string;
  ourName: string;
  outcome: string;
  opponentState: string;
  opponentTag: string;
  details: Map<string, string>;
  // Our alliance's members (name and picture), to show the MVPs as the game does.
  members: { name: string; avatar: string | null }[];
  editing: null | { formKey: string; note: string };
  // The legion tabs and, at their right, Edit (or Cancel and Save while editing).
  tabsHtml: string;
  actionsHtml: string;
}

// The axe on the totals, as the game draws it.
// Her bullet picture by the totals (her, 14 Dec 06:02).
const BULLET = `<img class="fb-bullet" src="${imageUrl('results/arsenal-bullet')}" alt="">`;
// Her MVP crest (15 Dec 04:14-04:20): only where the one MVP is, Foundry's battle MVP and the battle's MVP band; never
// on the days' MVPs.
export const MVP_CREST = `<img class="mvp-crest" src="${imageUrl('results/mvp-crest')}" alt="MVP">`;

export function foundryResult(view: FoundryResultView): string {
  const detail = (key: string) => view.details.get(key) ?? '';
  const editing = view.editing;
  // A value, or its small box while editing.
  // The control time is a duration, typed in its pairs of digits (time-field.ts).
  // KO points are written short, as the game's millions: 41,861,360 as 41.9M (her, 14 Dec 02:46).
  const value = (name: string, shown: string, wide = false, placeholder = '') => !editing
    ? escapeForPage((/^detail_ko_(rewards_ours|rewards_theirs|amount)$/.test(name) ? millions(shown) : shown) || '—')
    : name.startsWith('detail_control_duration')
      ? timeField({ name, value: shown, withSeconds: true, isDuration: true, className: 'fb-box', label: 'Foundry Control' })
      : `<input class="fb-box${wide ? ' wide' : ''}" name="${name}" value="${escapeForPage(shown)}" placeholder="${escapeForPage(placeholder)}" autocomplete="off">`;
  const won = view.outcome === 'win';
  const lost = view.outcome === 'loss';

  const verdict = editing
    ? `<span class="fb-outcome"><input type="hidden" name="outcome" value="${escapeForPage(view.outcome)}">` +
      `<button type="button" class="pick-word${won ? ' on' : ''}" data-result-outcome="win">Victory!</button>` +
      `<button type="button" class="pick-word${lost ? ' on' : ''}" data-result-outcome="loss">Defeat</button></span>`
    : verdictArt(won, lost, 'foundry');

  const theirs = editing
    ? `<b class="fb-pair">${value('opponent_alliance', view.opponentTag, false, 'Tag')}${value('opponent_state', view.opponentState, false, 'State')}</b>` +
      `<small>${value('detail_opponent_name', detail('opponent_name'), true, 'Alliance name')}</small>`
    : `<b>${view.opponentTag ? `${escapeForPage(view.opponentTag)} ` : ''}${view.opponentState ? '<i class="st">#' + escapeForPage(view.opponentState) + '</i>' : ''}</b>` +
      `<small>${escapeForPage(detail('opponent_name'))}</small>`;

  const rows = FOUNDRY_RESULT_ROWS.map(([ours, label, theirsKey]) =>
    `<div class="fb-row"><span>${value('detail_' + ours, detail(ours))}</span><em>${escapeForPage(label)}</em>` +
    `<span>${value('detail_' + theirsKey, detail(theirsKey))}</span></div>`).join('');

  const mvps = FOUNDRY_MVPS.map(([what, nameKey, amountKey]) => {
    const written = detail(nameKey);
    const shown = writtenPlayer(written, detail(nameKey + '_id'), detail(nameKey + '_avatar'));
    // Picked with the site's player search (Roxanne, 28 Nov: "we start typing a name, we get options, select the right one").
    const person = editing
      ? `<span class="name">${playerSearchField({
          key: `foundry-mvp-${view.legion}-${nameKey}`, shown, placeholder: 'Name or ID', label: `${what} MVP`,
          fieldClass: 'fb-box wide', formNames: { text: 'detail_' + nameKey, id: 'detail_' + nameKey + '_id', avatar: 'detail_' + nameKey + '_avatar' }
        })}</span>`
      // The name and the score, no alliance: the MVPs are ours (Roxanne, 28 Nov: "just the name and the score is enough").
      : `<span class="name">${shown ? escapeForPage(shown.name) : '—'}</span>`;
    // The battle's MVP is the one with the most KO, ours or theirs: when it is our KO MVP, a gold
    // MVP label sits on his picture (Roxanne, 28 Nov: "just adding, like in golden, on like a label
    // on their picture, the MVP, if they got it"). While editing, KO has the check for it.
    const isKo = nameKey === 'ko_mvp';
    const isBattleMvp = isKo && detail('ko_battle_mvp') === 'yes';
    const label = isKo ? `<b class="fb-battle-mvp"${isBattleMvp ? '' : ' hidden'}>${MVP_CREST}</b>` : '';
    const check = isKo && editing
      ? `<button type="button" class="fb-battle-check${isBattleMvp ? ' on' : ''}" data-result-battle-mvp aria-pressed="${isBattleMvp}">` +
        `<input type="hidden" name="detail_ko_battle_mvp" value="${isBattleMvp ? 'yes' : ''}">` +
        '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>Battle MVP</button>'
      : '';
    return `<div class="fb-mvp"><span class="what">${escapeForPage(what)}</span>` +
      `<span class="pic-spot"><span class="pic">${pictureOf(shown?.avatar ?? null, shown?.name || what)}</span>${label}</span>${person}` +
      `<span class="amount">${value('detail_' + amountKey, detail(amountKey))}</span>${check}</div>`;
  }).join('');

  // While editing: the legion, the note and any detail the banner does not show are kept.
  const kept = editing ? `<input type="hidden" name="detail_legion" value="${escapeForPage(view.legion)}">` +
    `<input type="hidden" name="note" value="${escapeForPage(editing.note)}">` +
    Array.from(view.details).filter(([key]) => !SHOWN.has(key))
      .map(([key, text]) => `<input type="hidden" name="detail_${escapeForPage(key)}" value="${escapeForPage(text)}">`).join('') : '';

  // Only the totals (a Battle Record): the short banner, as Showdown's, without the empty rows and MVPs (her, 13 Dec).
  const hasRows = editing || FOUNDRY_RESULT_ROWS.some(([ours, , theirsKey]) => detail(ours) || detail(theirsKey));
  const hasMvps = editing || FOUNDRY_MVPS.some(([, nameKey]) => detail(nameKey));
  // The short card's members: "ours Members theirs" as one of its rows (her, 14 Dec 18:42).
  const ourMembers = detail('members_count'), theirMembers = detail('their_members_count');
  const shortMembers = !hasRows && (ourMembers || theirMembers)
    ? `<div class="fb-row fb-members-row"><span>${escapeForPage(ourMembers || '—')}</span><em>Members</em><span>${escapeForPage(theirMembers || '—')}</span></div>` : '';
  const banner = battleBanner({
    className: `${won ? ' won' : lost ? ' lost' : ''}${editing ? ' editing' : ''}${hasRows ? '' : ' no-rows'} ends foundry-green` +
      `${!editing && (won || lost) ? ' cannon-art' : ''}${!editing && won ? ' cannon-won' : ''}`, verdictHtml: verdict,
    oursHtml: `<b><i class="st">#${view.ourState}</i> ${escapeForPage(view.ourTag)}</b><small>${escapeForPage(view.ourName)}</small>`, theirsHtml: theirs,
    icon: BULLET, ourTotalHtml: value('detail_our_points', detail('our_points')), theirTotalHtml: value('detail_their_points', detail('their_points')),
    rowsHtml: (hasRows ? rows : '') + (hasRows ? '' : battleMvpBand(detail, view.ourTag) + shortMembers) +
      (hasMvps ? `<div class="fb-mvps-title">MVPs</div><div class="fb-mvps">${mvps}</div>` : '')
  });
  // Members as a card of its own under the main card, the same as the Championship's Ranking details (her, 14 Dec 03:01);
  // on the short card a row inside it instead, since its list cannot open (her, 14 Dec 18:42).
  const members = hasRows || editing ? membersFold(view) : '';

  const tabLine = `<div class="fb-tab-line">${view.tabsHtml}<span class="fb-actions">${view.actionsHtml}</span></div>`;
  const body = `<div class="foundry-result">${tabLine}${banner}${subCard(members, 'foundry-green')}${kept}</div>`;
  if (!editing) return body;
  return `<form id="${FOUNDRY_RESULT_FORM_ID}" class="foundry-result-form" data-form="result" data-key="${escapeForPage(editing.formKey)}">` +
    body + '<p class="form-message" data-form-message></p></form>';
}

// A list under a result's main card (Foundry's Members, the Championship's Ranking details) as a card of its own: one piece
// going from blue to red (her, 14 Dec 03:01: "separate cards under the main card").
export function subCard(inner: string, extraClass = ''): string {
  return inner ? `<div class="fb-sub-card${extraClass ? ' ' + extraClass : ''}">${inner}</div>` : '';
}

// A number of a million or more as millions with one decimal (43,812,000 as 43.8M); a smaller one as written.
export function millions(written: string): string {
  const number = Number(written.replace(/[^0-9.]/g, ''));
  if (!written || !Number.isFinite(number) || number < 1_000_000) return written;
  return (Math.round(number / 100_000) / 10).toFixed(1) + 'M';
}

// The game's battle banner (Foundry's, then Showdown's, her 13 Dec: "something graphical similar to what we did for
// Foundry"): Victory or Defeat above the blue and red halves, both alliances with VS between them, the two totals
// with the event's icon, and a row per part of the battle. Drawn by drawFoundryResults inside a .foundry-result.
export interface BattleBannerParts {
  className: string; verdictHtml: string; oursHtml: string; theirsHtml: string;
  // The opponent's box mirrors ours: number then picture (her, 14 Dec 18:21).
  icon: string; ourTotalHtml: string; theirTotalHtml: string; rowsHtml: string;
}
// Victory or Defeat as the game draws them, her pictures (13 Dec): the snowflake banners; Foundry's cannons (her, 14 Dec
// 13:00-16:35) and Winter Siege's castle (her, 14 Dec 18:03) have their own.
export function verdictArt(won: boolean, lost: boolean, kind: '' | 'foundry' | 'siege' = ''): string {
  if (!won && !lost) return '';
  const name = (kind ? kind + '-' : '') + (won ? 'victory' : 'defeat');
  return `<img class="verdict-art" src="${imageUrl('results/' + name)}" alt="${won ? 'Victory!' : 'Defeat'}">`;
}

export function battleBanner(parts: BattleBannerParts): string {
  return `<div class="fb${parts.className}"><svg class="art" aria-hidden="true"></svg><div class="verdict">${parts.verdictHtml}</div>` +
    `<div class="sides"><span class="side">${parts.oursHtml}</span><div class="vs"><img src="${imageUrl('results/vs-ice')}" alt="VS"></div><span class="side theirs">${parts.theirsHtml}</span></div>` +
    `<div class="totals"><strong class="ours">${parts.icon}${parts.ourTotalHtml}</strong>` +
    `<strong class="theirs">${parts.theirTotalHtml}${parts.icon}</strong></div>` +
    `<div class="rows">${parts.rowsHtml}</div></div>`;
}

// The one MVP a Battle Record keeps, as a band on the short banner, as Showdown's (her, 13 Dec).
// The player's name white when ours, red when the opponent's (her, 14 Dec 06:10-06:13).
function battleMvpBand(detail: (key: string) => string, ourTag = ''): string {
  const mvp = writtenPlayer(detail('battle_mvp'), detail('battle_mvp_id'), detail('battle_mvp_avatar'));
  // Whose MVP he was is the tag written then; the tag shown is where he is now.
  const thenTag = /^\[([^\]]+)\]/.exec(detail('battle_mvp'))?.[1] ?? '';
  return mvp ? `<div class="fb-row sd-one-mvp"><b>${MVP_CREST}</b><span class="pic">${pictureOf(mvp.avatar, mvp.name)}</span>` +
    `<span class="name${thenTag && thenTag.toUpperCase() !== ourTag.toUpperCase() ? ' theirs' : ''}">` +
    `${mvp.alliance ? `[${escapeForPage(mvp.alliance)}]` : ''}${escapeForPage(mvp.name)}</span></div>` : '';
}

// The players' pictures as the game has them (game_players), by in-game ID: a result saved with a matched account but no
// picture shows the account's picture (her, 14 Dec 04:27: "the images are not loading for mvps").
let playerPictures = new Map<string, string>();
export function usePlayerPictures(pictures: Map<string, string>): void { playerPictures = pictures; }

// A player as the game writes them ("[DVL]name"), with their in-game ID and picture when known.
export function writtenPlayer(written: string, id: string, avatar: string): FoundPlayer | null {
  if (!written) return null;
  const match = /^\[([^\]]+)\](.*)$/.exec(written);
  return { id: id || written, name: currentName(id, match ? match[2] : written), alliance: currentTag(id, match ? match[1] : null),
    avatar: avatar || (id ? playerPictures.get(id) : undefined) || null };
}

// The legion's members and their Personal Arsenal Points (the accepted mockup's Members, folded
// under the MVPs): ranked by points, each as the game shows them (picture, [tag] and name), a zero
// faint. While editing, each row picks its player with the site's player search and has a points box;
// a row with no player is not saved, and "Add member" adds one. Kept as the result's "members" detail.
export interface FoundryMember { name: string; id: string; avatar: string; points: string }

function pointsOf(text: string): number {
  const number = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(number) ? number : 0;
}

export function membersOf(details: Map<string, string>): FoundryMember[] {
  try {
    const list = JSON.parse(details.get('members') ?? '[]');
    return Array.isArray(list) ? list.map(one => ({ name: String(one?.name ?? ''), id: String(one?.id ?? ''),
      avatar: String(one?.avatar ?? ''), points: String(one?.points ?? '') })).filter(one => one.name) : [];
  } catch {
    return [];
  }
}

// One member row being edited; "Add member" adds another with the next number.
export function foundryMemberRow(legion: string, index: number, member?: FoundryMember): string {
  const shown = member ? writtenPlayer(member.name, member.id, member.avatar) : null;
  return `<div class="fb-member"><span class="rank">${member ? index + 1 : ''}</span>` +
    playerSearchField({
      key: `foundry-member-${legion}-${index}`, shown, placeholder: 'Name or ID', label: 'Member', gameWriting: true, picture: true,
      fieldClass: 'fb-box wide', formNames: { text: 'member_name', id: 'member_id', avatar: 'member_avatar' }
    }) +
    `<input class="fb-box" name="member_points" value="${escapeForPage(member?.points ?? '')}" placeholder="Points" autocomplete="off" inputmode="numeric"></div>`;
}

export function membersFold(view: Pick<FoundryResultView, 'details' | 'editing' | 'legion'>): string {
  const listed = membersOf(view.details).sort((left, right) => pointsOf(right.points) - pointsOf(left.points));
  if (view.editing) {
    const rows = listed.map((one, index) => foundryMemberRow(view.legion, index, one)).join('') + foundryMemberRow(view.legion, listed.length);
    return '<details class="points-list fb-members" open><summary><span class="fb-members-title">Members</span>' +
      `<span class="count">${listed.length || ''}</span></summary><div class="fb-member-list editing">${rows}</div>` +
      '<button type="button" class="edit-button fb-add-member" data-result-add-member>' +
      '<svg class="edit-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' +
      '<span><span class="words">Add member</span></span></button></details>';
  }
  // A Battle Record keeps only how many joined (her, 13 Dec): the count, no list to open.
  const counted = view.details.get('members_count') ?? '';
  if (!listed.length) return counted ? '<div class="points-list fb-members fb-members-count"><span class="fb-members-row"><span class="fb-members-title">Members</span>' +
    `<span class="count">${escapeForPage(counted)}</span></span></div>` : '';
  const rows = listed.map((one, index) => {
    const player = writtenPlayer(one.name, one.id, one.avatar) as FoundPlayer;
    return `<div class="fb-member${pointsOf(one.points) ? '' : ' zero'}"><span class="rank">${index + 1}</span>` +
      `<span class="pic">${pictureOf(player.avatar, player.name)}</span><span class="name">${gameName(player)}</span>` +
      `<span class="points">${escapeForPage(one.points || '0')}</span></div>`;
  }).join('');
  return `<details class="points-list fb-members"><summary><span class="fb-members-title">Members</span><span class="count">${listed.length}</span></summary>` +
    `<div class="fb-member-list">${rows}</div></details>`;
}

// The game's podium (her, 14 Dec 11:33-17:35): the top 3 on her shields, 2 / 1 / 3, 1 bigger in the middle and rising
// above the card as far as Victory does on Foundry; each alliance written inside its shield as the game does (tag,
// name, state, points). Used by the Championship and Canyon.
export interface PodiumPlace { tag: string; name: string; state: string; points: string; ours: boolean }
export function podiumShields(places: PodiumPlace[]): string {
  if (places.length < 3) return '';
  const shield = (one: PodiumPlace, place: number) =>
    `<div class="cc-shield s${place}${one.ours ? ' ours' : ''}"><img src="${imageUrl('results/podium-' + place)}" alt="${place}">` +
    `<div class="cc-in"><b>${escapeForPage(one.tag)}</b>${one.name ? `<small>${escapeForPage(one.name)}</small>` : ''}` +
    `${one.state ? `<i class="st">#${escapeForPage(one.state)}</i>` : ''}${one.points ? `<strong>${escapeForPage(one.points)}</strong>` : ''}</div></div>`;
  return `<div class="cc-shields">${shield(places[1], 2)}${shield(places[0], 1)}${shield(places[2], 3)}</div>`;
}

// Names always whole (her, 28 Dec: "make sure the names fit"): one wider than its place is written smaller until it fits,
// down to LEAST_NAME_SIZE of its size; longer still, it goes on two lines. Read first, then written, as the banners.
const LEAST_NAME_SIZE = 0.72;
function fitNames(root: ParentNode): void {
  const names = Array.from(root.querySelectorAll<HTMLElement>('.cc-in small, .fb-mvp .name')).filter(name => !name.querySelector('input'));
  for (const name of names) { name.style.fontSize = ''; name.style.lineHeight = ''; name.classList.remove('two-lines'); }
  const fits = names.map(name => ({ size: parseFloat(getComputedStyle(name).fontSize), line: getComputedStyle(name).lineHeight, share: name.clientWidth / (name.scrollWidth || 1) }));
  names.forEach((name, index) => {
    const { size, line, share } = fits[index];
    if (!share || share >= 1) return;
    name.style.fontSize = size * Math.max(LEAST_NAME_SIZE, share * 0.98) + 'px';
    // One line keeps its height, so the number under it stays level with the others.
    if (share * 0.98 >= LEAST_NAME_SIZE) name.style.lineHeight = line;
    name.classList.toggle('two-lines', share * 0.98 < LEAST_NAME_SIZE);
  });
}

// The banner's glass halves and its sizes depend on its width, so they are drawn once the page is
// laid out (and again when the window changes size), from the measurements of the game's own screen.
let bannerCount = 0;
// All the banners at once, in steps that first read the page and then write it, so the page is measured a few times
// instead of several times per banner (a history of 100 cards opened slowly, her 14 Dec 04:34).
export function drawFoundryResults(root: ParentNode): void {
  fitNames(root);
  const banners = Array.from(root.querySelectorAll<HTMLElement>('.foundry-result .fb'));
  const widths = banners.map(banner => banner.clientWidth);
  banners.forEach((banner, index) => { if (widths[index]) startBanner(banner, widths[index]); });
  let measured = banners.map((banner, index) => widths[index] ? measureBanner(banner, widths[index]) : null);
  // The latest results (not a history): the short cards one height, the room a shorter one gains shared half above its
  // content, half under it (her, 14 Dec 18:42-18:49).
  const boxOf = (banner: HTMLElement) => banner.closest<HTMLElement>('[data-result-panels]:not([data-in-order])');
  const boxes = Array.from(new Set(banners.map(boxOf).filter((box): box is HTMLElement => box !== null)));
  let grew = false;
  for (const box of boxes) {
    const shorts = banners.map((banner, index) => ({ banner, size: measured[index] }))
      .filter(one => one.size && boxOf(one.banner) === box && one.banner.classList.contains('no-rows'));
    const tallest = Math.max(0, ...shorts.map(one => (one.size as BannerSize).contentBottom));
    for (const { banner, size } of shorts) {
      const add = tallest - (size as BannerSize).contentBottom;
      if (add < 1) continue;
      const sides = banner.querySelector<HTMLElement>('.sides');
      if (sides) sides.style.setProperty('margin-top', (parseFloat(getComputedStyle(sides).marginTop) + add / 2) + 'px', 'important');
      const rows = banner.querySelector<HTMLElement>('.rows');
      if (rows) rows.style.paddingBottom = add / 2 + 'px';
      grew = true;
    }
  }
  if (grew) measured = banners.map((banner, index) => widths[index] ? measureBanner(banner, widths[index]) : null);
  banners.forEach((banner, index) => { const one = measured[index]; if (one) drawBanner(banner, one); });
  // The full Showdown card as tall as Foundry's panel beside it, the extra shared between its rows (her, 14 Dec 18:42).
  for (const box of boxes) {
    const foundry = box.querySelector<HTMLElement>('.latest-panel[data-result-history="foundry"] .foundry-result');
    const showdown = box.querySelector<HTMLElement>('.latest-panel[data-result-history="showdown"] .fb.showdown-colours:not(.no-rows)');
    const rows = showdown?.querySelector<HTMLElement>('.rows');
    if (!foundry || !showdown || !rows || rows.children.length < 2) continue;
    const extra = foundry.offsetHeight - (showdown.closest('.foundry-result') as HTMLElement).offsetHeight;
    if (extra <= 0) continue;
    rows.style.rowGap = (parseFloat(getComputedStyle(rows).rowGap) || 0) + extra / (rows.children.length - 1) + 'px';
    const index = banners.indexOf(showdown);
    measured[index] = measureBanner(showdown, widths[index]);
    drawBanner(showdown, measured[index] as BannerSize);
  }
  const slants = banners.map((banner, index) => measured[index] ? measureVs(banner, measured[index] as BannerSize) : null);
  banners.forEach((banner, index) => {
    const vs = banner.querySelector<HTMLElement>('.vs');
    if (vs && slants[index]) vs.style.transform = slants[index] as string;
  });
}

// My alliance · Results: the panels share one width, the most that fit across the page at no less than a phone card's
// width (where nothing on a card is cut), stretched so the row fills the page; the first row in order, then each next
// panel under the shortest column (her, 13 Dec 19:33-19:34: "the algorithm has to figure out how to arrange them so the
// entire page is full"). The least width lets 5 fit on her laptop and 6 on her monitor (her, 14 Dec 00:40-00:41).
const PANEL_MIN_WIDTH = 310;
// The laptop card's width in text units (312 px at 16 px text), the proportions every result card keeps.
const CARD_DESIGN_REM = 19.5;
// redraw false: only placing again (a list opened or closed; the widths are the same), every banner is not drawn again.
export function layOutResultPanels(root: ParentNode, redraw = true): void {
  for (const box of Array.from(root.querySelectorAll<HTMLElement>('[data-result-panels]'))) {
    const panels = Array.from(box.children) as HTMLElement[];
    const width = box.clientWidth;
    if (!panels.length || !width) continue;
    const gap = parseFloat(getComputedStyle(box).columnGap) || 16;
    const columns = Math.max(1, Math.floor((width + gap) / (PANEL_MIN_WIDTH + gap)));
    // One column (the phone): the panel keeps the computer's width, centred, so the card has the same proportions
    // everywhere (her, 14 Dec 06:46).
    // The phone: half the room the smallest card used to leave on each side (her, 15 Dec 04:38).
    const panelWidth = columns === 1 ? Math.min(width, (width + PANEL_MIN_WIDTH) / 2) : (width - (columns - 1) * gap) / columns;
    const inset = columns === 1 ? (width - panelWidth) / 2 : 0;
    // A panel may take several columns (data-span: Foundry's two legions under one title) or go under the panel before
    // it (data-stack="under": Winter Siege under Showdown), her 14 Dec 03:29.
    const spanOf = (panel: HTMLElement) => Math.min(columns, Math.max(1, Number(panel.dataset.span) || 1));
    // A card keeps the laptop's proportions wherever it is: the monitor's bigger text in a card the same width would push
    // its parts into each other (her, 15 Dec 04:46), so a card narrower than the laptop's, measured in text size, is
    // drawn at the laptop's and scaled down to fit.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const cardZoom = Math.min(1, panelWidth / (CARD_DESIGN_REM * rem));
    for (const panel of panels) {
      const span = spanOf(panel);
      panel.style.width = span * panelWidth + (span - 1) * gap + 'px';
      panel.style.setProperty('--card-zoom', String(cardZoom));
      panel.classList.toggle('narrowed', span < (Number(panel.dataset.span) || 1));
    }
    if (redraw) drawFoundryResults(box);
    if (box.hasAttribute('data-in-order')) { layOutInOrder(box, panels, columns, panelWidth, gap, inset); continue; }
    const heights = new Array<number>(columns).fill(0);
    let nextColumn = 0;
    panels.forEach(panel => {
      const span = spanOf(panel);
      let column: number;
      if (nextColumn + span <= columns) { column = nextColumn; nextColumn += span; }
      else {
        // After the first row, where the span's tallest column is lowest.
        column = 0;
        let best = Infinity;
        for (let start = 0; start + span <= columns; start++) {
          const top = Math.max(...heights.slice(start, start + span));
          if (top < best) { best = top; column = start; }
        }
        nextColumn = columns;
      }
      const top = Math.max(...heights.slice(column, column + span));
      panel.style.left = inset + column * (panelWidth + gap) + 'px';
      panel.style.top = top + 'px';
      for (let index = column; index < column + span; index++) heights[index] = top + panel.offsetHeight + gap;
    });
    box.style.height = Math.max(0, Math.max(...heights) - gap) + 'px';
  }
}

// An event's history: the panels in date order, each under the shortest column (leftmost when even), so no space is left
// under a short card (her, 14 Dec 04:00). Two short cards take the height of one full card: the first at the top of the
// full card's row, the second ending with it, so every row lines up at the bottom (04:14). A Foundry day's two legions
// (data-day-part) go side by side when two neighbouring columns are equally filled, with their date once over both;
// otherwise each carries its own date (03:57).
const LEAST_GAP_BETWEEN_SHORT = 8;
const LEAST_GAP_ON_PHONE = 20;
function layOutInOrder(box: HTMLElement, panels: HTMLElement[], columns: number, panelWidth: number, gap: number, inset = 0): void {
  for (const panel of panels) {
    const head = panel.querySelector<HTMLElement>(':scope > .history-head');
    if (head) { head.style.width = ''; head.style.visibility = ''; }
  }
  const sizes = panels.map(panel => panel.offsetHeight);
  // One column (the phone): each card right under the one before it, by its own height.
  if (columns === 1) {
    const space = Math.max(gap, LEAST_GAP_ON_PHONE);
    let top = 0;
    panels.forEach((panel, index) => {
      panel.style.left = inset + 'px';
      panel.style.top = top + 'px';
      top += sizes[index] + space;
    });
    box.style.height = Math.max(0, top - space) + 'px';
    return;
  }
  // The rows are as tall as the cards with their lists closed; an open list (Members) makes only its own row taller.
  const closed = panels.map((panel, index) => sizes[index] - Array.from(panel.querySelectorAll<HTMLDetailsElement>('details[open]')).reduce((sum, list) =>
    sum + list.getBoundingClientRect().height - (list.querySelector('summary')?.getBoundingClientRect().height ?? 0), 0));
  const shortest = Math.min(...closed);
  const isFull = closed.map(size => size > shortest * 1.5);
  const tallestShort = Math.max(...closed.filter((_, index) => !isFull[index]), 0);
  const tallestFull = Math.max(...closed.filter((_, index) => isFull[index]), 0);
  // One row: a full card, or two short cards with at least a small gap between them.
  const rowHeight = Math.max(tallestFull, 2 * tallestShort + (tallestFull ? LEAST_GAP_BETWEEN_SHORT : gap));
  // Each column counts halves of a row; a full card takes two halves and starts at a row's top.
  const halves = new Array<number>(columns).fill(0);
  const needs = (index: number) => isFull[index] ? 2 : 1;
  const startOf = (column: number, index: number) => isFull[index] && halves[column] % 2 ? halves[column] + 1 : halves[column];
  const starts = new Array<number>(panels.length).fill(0);
  const place = (index: number, column: number) => {
    starts[index] = startOf(column, index);
    panels[index].style.left = inset + column * (panelWidth + gap) + 'px';
    halves[column] = starts[index] + needs(index);
  };
  const lowest = (index: number) => {
    let best = 0;
    for (let column = 1; column < columns; column++) if (startOf(column, index) < startOf(best, index)) best = column;
    return best;
  };
  for (let index = 0; index < panels.length; index++) {
    const panel = panels[index];
    const column = lowest(index);
    const second = panel.dataset.dayPart === 'first' ? panels[index + 1] : undefined;
    let pairStart = -1;
    for (let start = 0; second && start + 1 < columns; start++) {
      const begins = startOf(start, index);
      if (begins === startOf(column, index) && begins === startOf(start + 1, index + 1) && isFull[index] === isFull[index + 1]) { pairStart = start; break; }
    }
    if (second && pairStart >= 0) {
      place(index, pairStart);
      place(index + 1, pairStart + 1);
      const head = panel.querySelector<HTMLElement>(':scope > .history-head');
      const secondHead = second.querySelector<HTMLElement>(':scope > .history-head');
      if (head) head.style.width = 2 * panelWidth + gap + 'px';
      if (secondHead) secondHead.style.visibility = 'hidden';
      index++;
    } else place(index, column);
  }
  const rowHeights = new Array<number>(Math.ceil(Math.max(...halves) / 2)).fill(rowHeight);
  starts.forEach((start, index) => {
    const row = Math.floor(start / 2);
    rowHeights[row] = Math.max(rowHeights[row], rowHeight + sizes[index] - closed[index]);
  });
  const rowTops = rowHeights.map((_, row) => rowHeights.slice(0, row).reduce((sum, height) => sum + height + gap, 0));
  panels.forEach((panel, index) => {
    const row = Math.floor(starts[index] / 2);
    panel.style.top = (starts[index] % 2 ? rowTops[row] + rowHeight - closed[index] : rowTops[row]) + 'px';
  });
  box.style.height = Math.max(0, rowHeights.reduce((sum, height) => sum + height + gap, 0) - gap) + 'px';
}

function roundedPath(points: number[][], radii: number[]): string {
  const count = points.length;
  let path = '';
  for (let index = 0; index < count; index++) {
    const point = points[index], before = points[(index + count - 1) % count], after = points[(index + 1) % count];
    const toward = (from: number[], to: number[], length: number) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], distance = Math.hypot(dx, dy) || 1;
      const share = Math.min(length, distance / 2) / distance;
      return [from[0] + dx * share, from[1] + dy * share];
    };
    const start = toward(point, before, radii[index]), end = toward(point, after, radii[index]);
    path += (index ? 'L' : 'M') + start[0].toFixed(1) + ' ' + start[1].toFixed(1) +
      ' Q' + point[0].toFixed(1) + ' ' + point[1].toFixed(1) + ' ' + end[0].toFixed(1) + ' ' + end[1].toFixed(1) + ' ';
  }
  return path + 'Z';
}

interface BannerSize { width: number; above: number; contentBottom: number; lastLine: HTMLElement | null; lastLineEnd: number; short: boolean }

function startBanner(banner: HTMLElement, width: number): void {
  banner.style.setProperty('--w', width + 'px');
  banner.style.height = '';
  banner.style.marginBottom = '';
  // Room added to match other cards is measured again each time.
  const sides = banner.querySelector<HTMLElement>('.sides');
  if (sides && banner.classList.contains('no-rows')) sides.style.removeProperty('margin-top');
  const rows = banner.querySelector<HTMLElement>('.rows');
  if (rows) { rows.style.paddingBottom = ''; rows.style.rowGap = ''; }
  const above = width * 0.16;                       // room above the halves for Victory (her picture, 0.19 tall, overlaps them a little)
  banner.style.paddingTop = (above + width * 0.035) + 'px';
  const vs = banner.querySelector<HTMLElement>('.vs');
  if (vs) vs.style.transform = '';
}

function measureBanner(banner: HTMLElement, width: number): BannerSize {
  // Measured from the content (the rows' bottom), never from the art drawn last time.
  const rows = banner.querySelector<HTMLElement>('.rows');
  const contentBottom = rows ? rows.offsetTop + rows.offsetHeight : banner.scrollHeight;
  // The halves run on below the rows and fade. A short banner (Showdown kept from the Battle Record) ends with its MVP line:
  // the fade starts higher and is gone before the MVP line ends (her, 13 Dec).
  // Foundry's full card ends with its MVPs the same way (her, 13 Dec: "the card ends with MVPs").
  const short = banner.classList.contains('no-rows');
  const lastLine = short ? banner.querySelector<HTMLElement>('.sd-one-mvp, .fb-mvps, .fb-end-line') : banner.querySelector<HTMLElement>('.rows .fb-mvps');
  const lastLineEnd = lastLine ? lastLine.offsetTop + lastLine.offsetHeight * 0.6 : 0;
  return { width, above: width * 0.16, contentBottom, lastLine, lastLineEnd, short };
}

function drawBanner(banner: HTMLElement, size: BannerSize): void {
  const { width, above, contentBottom, lastLine, lastLineEnd, short } = size;
  // A card with a list at its end (the Championship's Ranking details, Foundry's Members) ends just after it: no fade,
  // no room below (her, 14 Dec 02:46-02:49).
  // Foundry's, Showdown's and the Championship's cards (class ends) stop just after their last line (her, 14 Dec 02:46-03:01).
  const ends = banner.classList.contains('blend') || banner.classList.contains('ends');
  const below = lastLine || short || ends ? 0 : width * 0.30;
  const height = contentBottom + below + (ends ? 12 : 0);
  const fadeEnd = lastLine ? lastLineEnd : height;
  const fadeStart = fadeEnd - width * 0.42;
  banner.style.height = height + 'px';
  banner.style.marginBottom = -below + 'px';
  const middle = width / 2, top = above, flat = width * 0.37, dip = width * 0.075;
  // A card's bottom corners as round as its top ones, short or full (her, 14 Dec 18:10; 15 Dec 04:46: "Even if it's like
  // the list, it's still rounder").
  const corner = short || ends ? 30 : 0;
  // A banner of one piece with the V cut, going from blue to red (the Championship's, her 14 Dec 02:36: "keep the v shape
  // ... and the card going from blue to red").
  // Foundry's card: one piece in Foundry green, the same on both sides (her, 14 Dec 05:10-06:10).
  const green = banner.classList.contains('foundry-green');
  const blend = banner.classList.contains('blend') || green;
  const left = blend
    ? roundedPath([[0, top], [flat, top], [middle, top + dip], [width - flat, top], [width, top], [width, height], [0, height]], [30, 5, 0, 5, 30, corner, corner])
    : roundedPath([[0, top], [flat, top], [middle, top + dip], [middle, height], [0, height]], [30, 5, 0, 0, corner]);
  const right = blend ? '' : roundedPath([[width, top], [width - flat, top], [middle, top + dip], [middle, height], [width, height]], [30, 5, 0, 0, corner]);
  const art = banner.querySelector('.art');
  if (!art) return;
  art.setAttribute('width', String(width));
  art.setAttribute('height', String(height));
  art.setAttribute('viewBox', `0 0 ${width} ${height}`);
  // Each banner its own ids: several on one page (My alliance · Results) would all use the first one's fade otherwise.
  const uid = banner.dataset.fbId || (banner.dataset.fbId = String(++bannerCount));
  art.innerHTML = `<defs>
    <linearGradient id="fb-blue-${uid}" x1="1" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="rgb(124,157,214)" stop-opacity="0.44"/><stop offset="0.55" stop-color="rgb(79,120,200)" stop-opacity="0.32"/><stop offset="1" stop-color="rgb(60,95,170)" stop-opacity="0.36"/></linearGradient>
    <linearGradient id="fb-red-${uid}" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="rgb(245,120,95)" stop-opacity="0.42"/><stop offset="0.55" stop-color="rgb(190,60,46)" stop-opacity="0.30"/><stop offset="1" stop-color="rgb(160,44,36)" stop-opacity="0.34"/></linearGradient>
    <linearGradient id="fb-blend-${uid}" x1="0" y1="0" x2="1" y2="0">${cardStops(banner)}</linearGradient>
    <linearGradient id="fb-sheen-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="0.3" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="fb-shade-${uid}" cx="0.5" cy="0.2" r="0.85"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.08"/></radialGradient>
    <radialGradient id="fb-light-${uid}" cx="0.5" cy="0.08" r="0.55"><stop offset="0" stop-color="#fff" stop-opacity="0.20"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="fb-streak-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0.30" stop-color="#fff" stop-opacity="0"/><stop offset="0.40" stop-color="#fff" stop-opacity="0.07"/><stop offset="0.47" stop-color="#fff" stop-opacity="0"/><stop offset="0.62" stop-color="#fff" stop-opacity="0"/><stop offset="0.66" stop-color="#fff" stop-opacity="0.04"/><stop offset="0.70" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="fb-grain-${uid}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="fb-both-${uid}"><path d="${left}"/>${right ? `<path d="${right}"/>` : ''}</clipPath>
    <linearGradient id="fb-fade-colour-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="${ends ? height : lastLine ? fadeStart : height - width * 0.36}" x2="0" y2="${ends ? height + 1 : fadeEnd}"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="fb-fade-${uid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" fill="url(#fb-fade-colour-${uid})"/></mask></defs>
    <g mask="url(#fb-fade-${uid})"><path d="${left}" fill="url(#fb-${blend ? 'blend' : 'blue'}-${uid})"/>${right ? `<path d="${right}" fill="url(#fb-red-${uid})"/>` : ''}
    ${['fb-shade', '', 'fb-sheen', 'fb-light', 'fb-streak'].map(fill => fill
      ? `<rect x="0" y="${top}" width="${width}" height="${height - top}" fill="url(#${fill}-${uid})" clip-path="url(#fb-both-${uid})"/>`
      : `<rect x="0" y="${top}" width="${width}" height="${height - top}" fill="#fff" filter="url(#fb-grain-${uid})" clip-path="url(#fb-both-${uid})"/>`).join('')}</g>`;
  const verdict = banner.querySelector<HTMLElement>('.verdict');
  if (verdict) verdict.style.top = (verdict.querySelector('.verdict-art') ? -2 : top - width * 0.125) + 'px';
}

// Each card in its event's colours, at the in-between strength (her, 14 Dec 18:25-18:42: "the more fuller card", less
// see-through than before, still see-through): Foundry green, Canyon orange ending in the calendar's #E8B85A, Showdown
// azure and Winter Siege cobalt from their logos, the Championship blue to red.
export const CARD_COLOURS: Record<string, [number, string, number][]> = {
  'foundry-green': [[0, '#9CC07A', 0.62], [0.5, '#7FAA62', 0.56], [1, '#9CC07A', 0.62]],
  'canyon-orange': [[0, '#E08A45', 0.62], [0.4, '#E4985B', 0.56], [1, '#E8B85A', 0.52]],
  'showdown-colours': [[0, '#2673B7', 0.62], [1, '#175796', 0.58]],
  'siege-colours': [[0, '#4463C3', 0.62], [1, '#3048A6', 0.58]],
  'champ-colours': [[0, '#3E60A8', 0.62], [0.5, '#785FA0', 0.52], [1, '#BE3C2E', 0.58]]
};

function cardStops(banner: HTMLElement): string {
  const name = Object.keys(CARD_COLOURS).find(one => banner.classList.contains(one)) ?? 'champ-colours';
  return CARD_COLOURS[name].map(([at, colour, strength]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${strength}"/>`).join('');
}

// The same colours as a CSS gradient, for the Members / Ranking details cards under a card (her, 14 Dec 18:42).
export function cardGradient(name: string): string {
  return `linear-gradient(90deg, ${(CARD_COLOURS[name] ?? CARD_COLOURS['champ-colours']).map(([at, colour, strength]) =>
    `color-mix(in srgb, ${colour} ${Math.round(strength * 100)}%, transparent) ${at * 100}%`).join(', ')})`;
}

// VS is slanted: its letters, not its box, sit on the seam.
function measureVs(banner: HTMLElement, size: BannerSize): string | null {
  const vs = banner.querySelector<HTMLElement>('.vs');
  if (!vs) return null;
  const width = size.width, middle = width / 2, top = size.above, dip = width * 0.075;
  const range = document.createRange();
  range.selectNodeContents(vs);
  const ink = range.getBoundingClientRect(), box = banner.getBoundingClientRect();
  // Measured on the screen, moved in the card's own units: a scaled card (--card-zoom) shows them smaller.
  const scale = banner.offsetWidth ? box.width / banner.offsetWidth : 1;
  // Her VS picture stays under the V cut, never over it (her, 13 Dec).
  const below = vs.querySelector('img') ? Math.max(0, top + dip + width * 0.012 - (ink.top - box.top) / scale) : 0;
  return `translate(${(middle - (ink.left + ink.width / 2 - box.left) / scale).toFixed(1)}px, ${below.toFixed(1)}px)`;
}
