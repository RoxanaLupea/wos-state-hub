// Winter Siege's result as the battle banner, built from the approved Showdown card (her, 13 Dec: "based on what you
// know already from the other cards ... generate a card for Winter Siege"). The game's Battle Record keeps, for each
// side, the stars and the power left: the stars are the totals, with the star; the power left is the card's last line,
// the card ends with it as the short Showdown card ends with its MVP.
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
}

export function winterSiegeResult(view: WinterSiegeView): string {
  const detail = (key: string) => view.details.get(key) ?? '';
  const outcome = detail('outcome');
  const won = outcome === 'win', lost = outcome === 'loss';
  const star = `<img class="ws-star" src="${imageUrl('results/siege-star')}" alt="">`;
  const fist = `<img class="ws-fist" src="${imageUrl('results/siege-power')}" alt="">`;
  const powerLine = detail('power_left_ours') || detail('power_left_theirs')
    ? `<div class="fb-row fb-end-line"><span>${escapeForPage(detail('power_left_ours') || '—')}</span>` +
      `<em>${fist}Remaining Power</em><span>${escapeForPage(detail('power_left_theirs') || '—')}</span></div>` : '';
  return '<div class="foundry-result showdown-banner winter-siege-banner">' + battleBanner({
    className: `${won ? ' won' : lost ? ' lost' : ''} no-rows`, verdictHtml: verdictArt(won, lost),
    oursHtml: `<b><i class="st">#${view.ourState}</i> [${escapeForPage(view.ourTag)}]</b><small>${escapeForPage(view.ourName)}</small>`,
    theirsHtml: `<b>${view.opponentTag ? `[${escapeForPage(view.opponentTag)}] ` : ''}${view.opponentState ? '<i class="st">#' + escapeForPage(view.opponentState) + '</i>' : ''}</b>` +
      `<small>${escapeForPage(detail('opponent_name'))}</small>`,
    icon: star, ourTotalHtml: escapeForPage(detail('stars_left_ours') || '—'), theirTotalHtml: escapeForPage(detail('stars_left_theirs') || '—'),
    rowsHtml: powerLine
  }) + '</div>';
}
