// Winter Siege's result as the battle banner, built from the approved Showdown card (her, 13 Dec: "based on what you
// know already from the other cards ... generate a card for Winter Siege"). The game's Battle Record keeps, for each
// side, the stars and the power left, both in the side's box; the card ends with them.
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { battleBanner, verdictArt } from './foundry-result.ts';

export interface WinterSiegeView {
  ourState: number;
  ourTag: string;
  ourName: string;
  opponentState: string;
  opponentTag: string;
  details: Map<string, string>;
  // The alliance's run before this one: a victory after a victory is a win streak.
  previousOutcome?: string;
}

// The gears a run gives the alliance's tier (notes/events/winter-siege.md, the game's rule): +1 for a loss, +2 for a
// victory, +4 for a win streak; none without an opponent (her, 15 Dec 04:28: "just put plus whatever gears we get").
export function winterSiegeGears(outcome: string, previousOutcome = ''): number {
  if (outcome === 'loss') return 1;
  if (outcome === 'win') return previousOutcome === 'win' ? 4 : 2;
  return 0;
}

export function winterSiegeResult(view: WinterSiegeView): string {
  const detail = (key: string) => view.details.get(key) ?? '';
  const outcome = detail('outcome');
  const won = outcome === 'win', lost = outcome === 'loss';
  const gears = winterSiegeGears(outcome, view.previousOutcome);
  const star = `<img class="ws-star" src="${imageUrl('results/siege-star')}" alt="">`;
  const fist = `<img class="ws-fist" src="${imageUrl('results/siege-power')}" alt="">`;
  // Stars and power left have the same weight: both in each side's box (her, 13 Dec 19:48).
  // The two sides mirror each other: stars then power on the left, power then stars on the right (her, 13 Dec 19:52).
  // The opponent's side is a full mirror: number then picture (her, 14 Dec 18:21).
  const value = (picture: string, key: string, mirrored = false) => {
    const number = escapeForPage(detail(key) || '—');
    return `<span class="ws-v">${mirrored ? number + picture : picture + number}</span>`;
  };
  const box = (side: 'ours' | 'theirs') => side === 'ours'
    ? value(star, 'stars_left_ours') + value(fist, 'power_left_ours')
    : value(fist, 'power_left_theirs', true) + value(star, 'stars_left_theirs', true);
  return '<div class="foundry-result showdown-banner winter-siege-banner">' + battleBanner({
    className: `${won ? ' won' : lost ? ' lost' : ''} no-rows ends blend siege-colours siege-art`, verdictHtml: verdictArt(won, lost, 'siege'),
    oursHtml: `<b><i class="st">#${view.ourState}</i> ${escapeForPage(view.ourTag)}</b><small>${escapeForPage(view.ourName)}</small>`,
    theirsHtml: `<b>${view.opponentTag ? `${escapeForPage(view.opponentTag)} ` : ''}${view.opponentState ? '<i class="st">#' + escapeForPage(view.opponentState) + '</i>' : ''}</b>` +
      `<small>${escapeForPage(detail('opponent_name'))}</small>`,
    icon: '', ourTotalHtml: box('ours'), theirTotalHtml: box('theirs'),
    // Our gears for the run, under the boxes, her gear picture, white (her, 14 Dec 18:56).
    rowsHtml: gears ? `<div class="ws-gears"><img src="${imageUrl('results/siege-gear')}" alt="">+${gears}</div>` : ''
  }) + '</div>';
}
