// Alliance Showdown's Results tab (accepted by Roxanne, 28 Nov; mockups tools/render/mockups/showdown-results.py
// and showdown-results-edit.py): our tag, the Victory Points total and theirs at the top, the alliances' names and
// states under them; then each day: both sides' points with the day's name between them, the bar they share, the
// horns on the winner's side and our MVP in the middle. Edit puts a small box on each value in the same layout;
// who won each day, the horns and the total follow from the points. Only our own MVP is kept (Roxanne, 28 Nov:
// "We will not register the other [MVP], only if we have it").
import './showdown-result.css';
import { dayNameOf, itemImageFile, rewardsOf } from '../data/catalog.ts';
import { currentAvatar, currentName, currentTag } from '../data/current-players.ts';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { pictureOf } from './player-profile.ts';
import { playerSearchField, type FoundPlayer } from './player-search.ts';
import { MVP_CREST, verdictArt, battleBanner } from './foundry-result.ts';

export const SHOWDOWN_RESULT_FORM_ID = 'showdown-result-form';

export interface ShowdownResultView {
  eventTypeId: string;
  ourState: number;
  ourTag: string;
  ourName: string;
  opponentState: string;
  opponentTag: string;
  details: Map<string, string>;
  editing: null | { formKey: string; note: string };
}

// The days and the Victory Points each is worth.
function daysOf(eventTypeId: string): { day: number; worth: number; name: string }[] {
  return rewardsOf(eventTypeId, 'horns').map(one => ({
    day: Number(one.band), worth: one.quantity, name: dayNameOf(eventTypeId, Number(one.band)) || 'Day ' + one.band
  }));
}

// Points as the game writes them ("18.4M", "950K", "12,345,678") as a number.
export function showdownPoints(text: string): number | null {
  const match = /^([0-9][0-9,]*(?:\.[0-9]+)?)\s*([kmbKMB]?)$/.exec(text.trim());
  if (!match) return null;
  const number = Number(match[1].replace(/,/g, ''));
  const scale = { k: 1e3, m: 1e6, b: 1e9 }[match[2].toLowerCase() as 'k' | 'm' | 'b'] ?? 1;
  return Number.isFinite(number) ? number * scale : null;
}

// Who won a day, from its two points: "us", "them", "tie", or "" while not both are known.
export function showdownWinner(ours: string, theirs: string): string {
  const us = showdownPoints(ours);
  const them = showdownPoints(theirs);
  if (us === null || them === null) return '';
  return us > them ? 'us' : them > us ? 'them' : 'tie';
}

// The two sides' Victory Points of a run: the days won, or the totals a Battle Record gives when no day is kept.
export function showdownTotals(eventTypeId: string, details: Map<string, string>): { ours: number; theirs: number } {
  const detail = (key: string) => details.get(key) ?? '';
  let ours = 0, theirs = 0;
  for (const { day, worth } of daysOf(eventTypeId)) {
    const winner = showdownWinner(detail('our_points' + day), detail('their_points' + day)) || detail('winner' + day);
    if (winner === 'us') ours += worth;
    if (winner === 'them') theirs += worth;
  }
  if (!ours && !theirs) return { ours: Number(detail('total_ours')) || 0, theirs: Number(detail('total_theirs')) || 0 };
  return { ours, theirs };
}

function horn(): string {
  const file = itemImageFile('showdown-win-horn');
  const url = file ? imageUrl(file.replace(/\.png$/, '')) : '';
  return url ? `<img src="${escapeForPage(url)}" alt="" aria-hidden="true">` : '';
}

// A player as the game writes them ("[DVL]name"), shown with their current name and picture once linked.
function writtenPlayer(written: string, id: string, avatar: string): FoundPlayer | null {
  if (!written) return null;
  const match = /^\[([^\]]+)\](.*)$/.exec(written);
  const kept = match ? match[2] : written;
  return { id: id || written, name: currentName(id, kept), alliance: currentTag(id, match ? match[1] : null), avatar: currentAvatar(id, avatar) };
}

export function showdownResult(view: ShowdownResultView): string {
  const detail = (key: string) => view.details.get(key) ?? '';
  const editing = view.editing;
  const box = (name: string, value: string, cls: string, label: string, placeholder = '') =>
    `<input class="svs-field ${cls}" name="${name}" value="${escapeForPage(value)}" placeholder="${escapeForPage(placeholder)}"` +
    ` aria-label="${escapeForPage(label)}" autocomplete="off">`;
  const days = daysOf(view.eventTypeId);
  const hornImage = horn();

  let ours = 0;
  let theirs = 0;
  const items = days.map(({ day, worth, name }) => {
    const ourPoints = detail('our_points' + day);
    const theirPoints = detail('their_points' + day);
    const winner = showdownWinner(ourPoints, theirPoints) || detail('winner' + day);
    if (winner === 'us') ours += worth;
    if (winner === 'them') theirs += worth;
    const us = showdownPoints(ourPoints);
    const them = showdownPoints(theirPoints);
    const share = us !== null && them !== null && us + them > 0 ? (100 * us / (us + them)).toFixed(1) : '50';
    const horns = (side: string) => `<span class="sd-horns"${winner === side ? '' : ' hidden'}>${worth}${hornImage}</span>`;
    const mvp = writtenPlayer(detail('mvp' + day), detail('mvp' + day + '_id'), detail('mvp' + day + '_avatar'));
    const person = editing
      ? playerSearchField({
          key: `showdown-mvp-${day}`, shown: mvp, placeholder: 'Name or ID', label: `${name} MVP`, gameWriting: true, picture: true,
          fieldClass: 'svs-field sd-mvp-box', formNames: { text: 'detail_mvp' + day, id: 'detail_mvp' + day + '_id', avatar: 'detail_mvp' + day + '_avatar' }
        })
      : mvp ? `<span class="sd-player"><span class="pic">${pictureOf(mvp.avatar, mvp.name)}</span>` +
          `<span>${mvp.alliance ? `<i>[${escapeForPage(mvp.alliance)}]</i>` : ''}${escapeForPage(mvp.name)}</span></span>` : '<span></span>';
    const points = (key: string, value: string, side: string, led: boolean) => editing
      ? box(`detail_${key}${day}`, value, `sd-points ${side}`, `${side === 'us' ? 'Our' : 'Their'} points, ${name}`)
      : `<span class="${led ? 'led' : ''}">${escapeForPage(value || '—')}</span>`;
    return `<div class="sd-day" data-showdown-day="${day}">` +
      `<div class="sd-line1">${points('our_points', ourPoints, 'us', us !== null && (them === null || us >= them))}` +
      `<b class="sd-name">${escapeForPage(name)}</b>${points('their_points', theirPoints, 'them', them !== null && (us === null || them >= us))}</div>` +
      `<div class="svs-split" style="--share:${share}"></div>` +
      `<div class="sd-line2">${horns('us')}${person}${horns('them')}</div></div>`;
  }).join('');

  // A run kept from the game's Battle Record only (her, 13 Dec): its two totals and the battle's MVP, no days. The
  // card shows the head with those totals, Victory or Defeat, and the MVP in place of the days.
  const recordOnly = !editing && days.every(({ day }) => !detail('our_points' + day) && !detail('their_points' + day)) &&
    detail('total_ours') !== '' && detail('total_theirs') !== '';
  if (recordOnly) { ours = Number(detail('total_ours')) || 0; theirs = Number(detail('total_theirs')) || 0; }
  const theirSide = editing
    ? box('opponent_alliance', view.opponentTag, 'sd-tag-box', 'Opponent tag', 'Tag')
    : `<span class="sd-tag them">${escapeForPage(view.opponentTag || '—')}</span>`;
  const theirName = editing
    ? `<span class="sd-them-boxes">${box('detail_opponent_name', detail('opponent_name'), 'sd-name-box', 'Opponent name', 'Alliance name')}` +
      `${box('opponent_state', view.opponentState, 'sd-state-box', 'Opponent state', 'State')}</span>`
    : `<span class="sd-alliance them">${escapeForPage(detail('opponent_name'))}${view.opponentState ? ` <b>#${escapeForPage(view.opponentState)}</b>` : ''}</span>`;
  const head = '<div class="sd-head">' +
    `<span class="sd-tag us">${escapeForPage(view.ourTag)}</span>` +
    `<span class="sd-total">${hornImage}<span class="us" data-showdown-total="us">${ours}</span><span class="dash">–</span>` +
    `<span class="them" data-showdown-total="them">${theirs}</span>${hornImage}</span>${theirSide}` +
    `<span class="sd-names"><span class="sd-alliance">${escapeForPage(view.ourName)} <b>#${view.ourState}</b></span>${theirName}</span></div>`;

  // While editing: who won each day follows the points as they are typed and is saved with them; the note is kept.
  const kept = editing ? `<input type="hidden" name="note" value="${escapeForPage(editing.note)}">` +
    days.map(({ day }) => `<input type="hidden" name="detail_winner${day}" value="${escapeForPage(detail('winner' + day))}">`).join('') : '';
  if (!editing) {
    // Shown as the game's battle banner, as Foundry's: the Victory Points totals with the horn, a row per day with
    // both sides' points, then the MVPs: the battle's MVP from the Battle Record (ours or theirs) and our MVP of each day.
    const won = ours > theirs, lost = ours < theirs;
    const dayRows = recordOnly ? '' : days.map(({ day, name }) =>
      `<div class="fb-row"><span>${escapeForPage(detail('our_points' + day) || '—')}</span><em>${escapeForPage(name)}</em>` +
      `<span>${escapeForPage(detail('their_points' + day) || '—')}</span></div>`).join('');
    // A day's MVP: the day, the picture, the player's name and their alliance under it (her, 13 Dec).
    const mvpCell = (what: string, player: FoundPlayer | null) => !player ? '' :
      `<div class="fb-mvp"><span class="what">${escapeForPage(what)}</span><span class="pic-spot"><span class="pic">${pictureOf(player.avatar, player.name)}</span></span>` +
      `<span class="name">${escapeForPage(player.name)}</span>${player.alliance ? `<span class="ally">[${escapeForPage(player.alliance)}]</span>` : ''}</div>`;
    const battleMvp = writtenPlayer(detail('battle_mvp'), detail('battle_mvp_id'), detail('battle_mvp_avatar'));
    // An opponent's MVP in light red, as Foundry's (her, 14 Dec): whose he was is the tag written then.
    const thenTag = /^\[([^\]]+)\]/.exec(detail('battle_mvp'))?.[1] ?? '';
    const battleMvpIsTheirs = Boolean(thenTag) && thenTag.toUpperCase() !== view.ourTag.toUpperCase();
    // All the MVPs on one row (her, 13 Dec: "They have to fit in one row"): the days by number, the names they won under
    // are on the rows above.
    const dayMvps = days.map(({ day }) =>
      mvpCell('Day ' + day, writtenPlayer(detail('mvp' + day), detail('mvp' + day + '_id'), detail('mvp' + day + '_avatar')))).join('');
    // The event's MVP: one band on the banner, a small picture and the name, as the game's card (her, 13 Dec: "only 1 line
    // with a small pic when we only have one mvp"; "keep the band from the short card"). The days' MVPs: one row under it.
    const oneLine = battleMvp ? `<div class="fb-row sd-one-mvp"><b>${MVP_CREST}</b><span class="pic">${pictureOf(battleMvp.avatar, battleMvp.name)}</span>` +
      `<span class="name${battleMvpIsTheirs ? ' theirs' : ''}">${battleMvp.alliance ? `[${escapeForPage(battleMvp.alliance)}]` : ''}${escapeForPage(battleMvp.name)}</span></div>` : '';
    const cells = dayMvps;
    const horn = hornImage ? hornImage.replace('<img ', '<img class="sd-horn-icon" ') : '';
    return '<div class="foundry-result showdown-banner">' + battleBanner({
      // Ends just after its last line, as Foundry's and the Championship's (her, 14 Dec 03:01).
      className: `${won ? ' won' : lost ? ' lost' : ''}${dayRows ? '' : ' no-rows'} ends blend showdown-colours`, verdictHtml: verdictArt(won, lost),
      oursHtml: `<b><i class="st">#${view.ourState}</i> ${escapeForPage(view.ourTag)}</b><small>${escapeForPage(view.ourName)}</small>`,
      theirsHtml: `<b>${view.opponentTag ? `${escapeForPage(view.opponentTag)} ` : ''}${view.opponentState ? '<i class="st">#' + escapeForPage(view.opponentState) + '</i>' : ''}</b>` +
        `<small>${escapeForPage(detail('opponent_name'))}</small>`,
      icon: horn, ourTotalHtml: String(ours), theirTotalHtml: String(theirs), // The days' MVPs inside the card, under the MVP band, as Foundry's (her, 14 Dec 18:37).
      rowsHtml: dayRows + oneLine + (cells ? `<div class="fb-mvps">${cells}</div>` : '')
    }) + '</div>';
  }
  const body = `<div class="sd editing">${head}<div class="sd-days">${items}</div>${kept}</div>`;
  if (!editing) return body;
  return `<form id="${SHOWDOWN_RESULT_FORM_ID}" class="showdown-result-form" data-form="result" data-key="${escapeForPage(editing.formKey)}">` +
    body + '<p class="form-message" data-form-message></p></form>';
}

// While editing: a day's bar, its horns and the total follow the points as they are typed.
export function updateShowdownForm(form: HTMLFormElement, eventTypeId: string): void {
  let ours = 0;
  let theirs = 0;
  for (const { day, worth } of daysOf(eventTypeId)) {
    const item = form.querySelector<HTMLElement>(`[data-showdown-day="${day}"]`);
    if (!item) continue;
    const ourText = item.querySelector<HTMLInputElement>(`input[name="detail_our_points${day}"]`)?.value ?? '';
    const theirText = item.querySelector<HTMLInputElement>(`input[name="detail_their_points${day}"]`)?.value ?? '';
    const winner = showdownWinner(ourText, theirText);
    const us = showdownPoints(ourText);
    const them = showdownPoints(theirText);
    item.querySelector<HTMLElement>('.svs-split')?.style.setProperty('--share',
      us !== null && them !== null && us + them > 0 ? (100 * us / (us + them)).toFixed(1) : '50');
    const horns = Array.from(item.querySelectorAll<HTMLElement>('.sd-horns'));
    if (horns[0]) horns[0].hidden = winner !== 'us';
    if (horns[1]) horns[1].hidden = winner !== 'them';
    const kept = form.querySelector<HTMLInputElement>(`input[name="detail_winner${day}"]`);
    if (kept && (winner || (!ourText.trim() && !theirText.trim()))) kept.value = winner;
    const shown = winner || kept?.value || '';
    if (shown === 'us') ours += worth;
    if (shown === 'them') theirs += worth;
  }
  const total = (side: string, value: number) => {
    const spot = form.querySelector<HTMLElement>(`[data-showdown-total="${side}"]`);
    if (spot) spot.textContent = String(value);
  };
  total('us', ours);
  total('them', theirs);
}
