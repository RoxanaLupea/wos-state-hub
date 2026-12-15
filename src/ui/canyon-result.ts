// Canyon Clash's result as the game's battle mail, in the cards' look (her mockups, 14 Dec 11:32-19:28,
import './canyon-result.css';
// tools/render/mockups/canyon_mock.js and uniform_mock.js): the three alliances on the podium, the legion under it, then
// one line per stat: its MVP's picture, the MVP's name with the stat's title under it, and their part of the alliance's
// total. Members as a card of its own under it, as Foundry's. Built like Foundry's card (notes/events/canyon-clash.md).
import { escapeForPage } from './escape.ts';
import { battleBanner, membersFold, podiumShields, subCard, writtenPlayer, type PodiumPlace } from './foundry-result.ts';
import { pictureOf } from './player-profile.ts';

// The stats as the game's mail names them, in its order; each keeps the alliance's total, the MVP and the MVP's amount.
export const CANYON_STATS: [string, string][] = [
  ['fuel', 'Total Fuel Used'], ['squads', 'Enemy Squads Defeated'], ['buildings', 'Occupied Buildings'],
  ['speedups', 'Battle Speedups Used'], ['accelerator_1', 'Accelerator I Used'], ['accelerator_2', 'Accelerator II Used'],
  ['retreats', 'Total Retreats'], ['advances', 'Total Advances']
];

export interface CanyonView {
  ourState: number;
  ourTag: string;
  ourName: string;
  legion: string;
  // The two other alliances: slot 1 and 2, as saved.
  opponents: { state: string; tag: string }[];
  details: Map<string, string>;
}

export function canyonResult(view: CanyonView): string {
  const detail = (key: string) => view.details.get(key) ?? '';
  const pointsOf = (text: string) => Number(text.replace(/[^0-9.]/g, '')) || 0;
  // The podium by points, highest first; ours marked.
  const places: PodiumPlace[] = [
    { tag: view.ourTag, name: view.ourName, state: String(view.ourState), points: detail('our_points'), ours: true },
    ...view.opponents.map((one, index) => ({ tag: one.tag, name: detail(index ? 'opponent_name_2' : 'opponent_name'), state: one.state,
      points: detail(index ? 'opponent_points_2' : 'opponent_points'), ours: false }))
  ].sort((left, right) => pointsOf(right.points) - pointsOf(left.points));
  const shields = podiumShields(places);
  const lines = CANYON_STATS.filter(([key]) => detail(key + '_mvp') || detail(key + '_total')).map(([key, title]) => {
    const mvp = writtenPlayer(detail(key + '_mvp'), detail(key + '_mvp_id'), detail(key + '_mvp_avatar'));
    const total = detail(key + '_total');
    return `<div class="fb-row cc-line"><span class="pic-spot cc-pic"><span class="pic">${mvp ? pictureOf(mvp.avatar, mvp.name) : ''}</span></span>` +
      `<span class="cc-who"><b>${mvp ? escapeForPage(mvp.name) : ''}</b><small>${escapeForPage(title)}</small></span>` +
      `<span class="cc-of"><strong>${escapeForPage(detail(key + '_amount'))}</strong>${total ? `<small> / ${escapeForPage(total)}</small>` : ''}</span></div>`;
  }).join('');
  const members = membersFold({ details: view.details, editing: null, legion: view.legion });
  return '<div class="foundry-result canyon-banner">' + battleBanner({
    className: ` blend ends canyon-orange has-podium${lines ? '' : ' no-rows'}`, verdictHtml: shields, oursHtml: '', theirsHtml: '', icon: '',
    ourTotalHtml: '', theirTotalHtml: '',
    rowsHtml: `<div class="cc-podium-space"></div><span class="legion-label cc-legion">Legion ${escapeForPage(view.legion)}</span>` + lines
  }) + subCard(members, 'canyon-orange') + '</div>';
}
