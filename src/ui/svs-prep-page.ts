// State > Results > an SvS's preparation (her, 2 Jan 2027): the days with both states' points and the difference, the
// person's own place with their farms, and the players and alliances of both states, the first three on a podium as
// high as their points. The accepted mockup: tools/render/mockups/svs-prep-page.py.
import './svs-prep-page.css';
import { escapeForPage } from './escape.ts';
import { eventBadge } from './event-icon.ts';
import { ADD_ICON } from './invite-row.ts';
import { pictureOf } from './player-profile.ts';
import { shortPoints } from './svs-results.ts';
import { ALL_DAYS, PREP_DAYS, type Amount, type Place, type PlayerStanding, type PrepStandings, type Ranking, type Standing } from './svs-prep-standings.ts';

export interface PrepPageChoices {
  day: number;
  list: 'players' | 'alliances';
  scope: 'all' | 'state' | 'alliance';
  withFarms: boolean;
  withAcademy: boolean;
  showsAll: boolean;
}

export interface PrepPageOptions {
  standings: PrepStandings | null;
  choices: PrepPageChoices;
  // "Sat 2 Jan".
  dateText: string;
  dayName: (day: number) => string;
  // The person's accounts on the site, the main first; null for someone with none.
  mine: { id: string; name: string; picture: string | null; farms: { name: string; picture: string | null }[] } | null;
  // The alliance the page's reader is in, for the third choice of the filter.
  myTag: string;
}

const NUMERALS = ['', 'I', 'II', 'III', 'IV', 'V'];
const SHOWN_FIRST = 25;
const full = (value: number) => value.toLocaleString('en-US');
const signed = (value: number, write: (value: number) => string) => (value > 0 ? '+' : value < 0 ? '−' : '') + write(Math.abs(value));
const amountText = (amount: Amount) => full(amount.points) + (amount.isWhole ? '' : '+');
const choose = (name: string, value: string) => `type="button" data-prep-page="${name}:${value}"`;

export class SvsPrepPage {
  constructor(private readonly options: PrepPageOptions) {}

  markup(): string {
    const { standings } = this.options;
    if (!standings) return this.head() + '<p class="work-empty">Loading…</p>';
    const { list } = this.options.choices;
    return `<div class="prep-points shows-${list}"><div class="prep-band">${this.head()}${this.days(standings)}</div>${this.mine(standings)}` +
      `<div class="prep-lists"><div class="prep-tabs">${this.word('list', 'players', 'Players', list === 'players')}` +
      `${this.word('list', 'alliances', 'Alliances', list === 'alliances')}</div>` +
      this.section('players', standings) + this.section('alliances', standings) + '</div></div>';
  }

  private word(name: string, value: string, label: string, isOn: boolean): string {
    return `<button ${choose(name, value)} class="${isOn ? 'on' : ''}" aria-pressed="${isOn}">${escapeForPage(label)}</button>`;
  }

  private head(): string {
    const view = this.options.standings?.view;
    return '<div class="prep-head"><button type="button" class="day-back prep-back" data-result-history="" aria-label="Back">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      `${eventBadge('svs', 'small')}<div><h2>${view ? `<b class="us">#${view.ours}</b> vs <b class="them">#${view.theirs}</b>` : 'SvS'}</h2>` +
      `<small>SvS Preparation · ${escapeForPage(this.options.dateText)}</small></div></div>`;
  }

  // The total and the five days say the same three things: our points, theirs, the difference.
  private days(standings: PrepStandings): string {
    const { day } = this.options.choices;
    const total = standings.score(ALL_DAYS);
    const split = (score: { ours: number; theirs: number }) => (score.ours / Math.max(1, score.ours + score.theirs) * 100).toFixed(1);
    const side = (score: { ours: number; theirs: number }) => score.ours > score.theirs ? 'ahead' : 'behind';
    const led = (isLed: boolean) => isLed ? ' class="led"' : '';
    const both = (value: number, write: (value: number, how: (value: number) => string) => string) =>
      `<i class="whole">${write(value, full)}</i><i class="short">${write(value, shortPoints)}</i>`;
    const plain = (value: number, how: (value: number) => string) => how(value);
    return (total ? `<button ${choose('day', '0')} class="prep-total ${side(total)}${day === ALL_DAYS ? ' on' : ''}"><span class="svs-totals">` +
      `<strong${led(total.ours > total.theirs)}>${full(total.ours)}</strong><strong${led(total.theirs > total.ours)}>${full(total.theirs)}</strong></span>` +
      `<span class="svs-split total" style="--share:${split(total)}"></span><em>${signed(total.ours - total.theirs, full)}</em></button>` : '') +
      '<div class="prep-days">' + PREP_DAYS.map(one => {
        const score = standings.score(one);
        const isLive = standings.view.live === one;
        if (!score) return `<button type="button" class="prep-day" disabled><b>${NUMERALS[one]}</b></button>`;
        return `<button ${choose('day', String(one))} class="prep-day ${side(score)}${day === one ? ' on' : ''}" title="${escapeForPage(this.options.dayName(one))}">` +
          `<b>${NUMERALS[one]}${isLive ? '<i class="prep-live" title="Running now"></i>' : ''}</b>` +
          `<span class="prep-pair"><span${led(score.ours > score.theirs)}>${both(score.ours, plain)}</span><span${led(score.theirs > score.ours)}>${both(score.theirs, plain)}</span></span>` +
          `<span class="prep-split" style="--share:${split(score)}%"></span><em>${both(score.ours - score.theirs, signed)}</em></button>`;
      }).join('') + `</div>${day === ALL_DAYS ? '' : `<div class="prep-day-name">${escapeForPage(this.options.dayName(day))}</div>`}`;
  }

  // The reader's own place, always without the farms (her, 2 Jan: "The rank for the players should be without farms").
  private mine(standings: PrepStandings): string {
    const { mine, choices } = this.options;
    if (!mine) return '';
    const account = standings.account(mine.id);
    const own = account?.own(choices.day) ?? null;
    const place = account ? standings.players.places({ day: choices.day, withAdded: false, state: null, tag: null })
      .find(one => one.standing === account)?.place ?? null : null;
    const farms = account?.addedOn(choices.day);
    const tallest = account ? Math.max(1, ...PREP_DAYS.map(one => account.together(one))) : 1;
    const columns = account ? PREP_DAYS.map(one => {
      const together = account.together(one);
      return `<span class="${choices.day === ALL_DAYS || choices.day === one ? 'on' : ''}"><i style="--height:${(together / tallest).toFixed(3)}">` +
        `<s style="height:${together ? (account.addedOn(one).points / together * 100).toFixed(0) : 0}%"></s></i>${NUMERALS[one]}</span>`;
    }).join('') : '';
    return '<section class="prep-mine">' +
      `<div class="prep-who"><span class="prep-picture big">${pictureOf(mine.picture, mine.name)}</span><div><b>${escapeForPage(mine.name)}</b>` +
      `${place ? `<strong>#${place}</strong>` : ''}</div></div><div class="prep-columns">${columns}</div>` +
      `<div class="prep-farms">${mine.farms.map(one => `<span class="prep-picture tiny">${pictureOf(one.picture, one.name)}</span>`).join('')}` +
      `<button type="button" class="remind" data-add-account="farm">${ADD_ICON}<span><span class="words">Add farm</span></span></button></div>` +
      `<div class="prep-numbers"><strong>${own ? amountText(own) : '–'}</strong>${farms?.points ? `<small>farms <b>${amountText(farms)}</b></small>` : ''}</div></section>`;
  }

  private section(kind: 'players' | 'alliances', standings: PrepStandings): string {
    const { choices, myTag } = this.options;
    const isPlayers = kind === 'players';
    const ranking: Ranking = isPlayers ? standings.players : standings.alliances;
    const withAdded = isPlayers ? choices.withFarms : choices.withAcademy;
    const scope = !isPlayers && choices.scope === 'alliance' ? 'state' : choices.scope;
    const places = ranking.places({ day: choices.day, withAdded, state: scope === 'all' ? null : standings.view.ours,
      tag: scope === 'alliance' ? myTag : null });
    const switchName = isPlayers ? 'farms' : 'academy';
    const scopes: [string, string][] = [['all', 'All'], ['state', '#' + standings.view.ours]];
    if (isPlayers && myTag) scopes.push(['alliance', myTag]);
    const top = Math.max(1, places[0]?.points ?? 0);
    const isOnPodium = places.length >= 3;
    const rest = isOnPodium ? places.slice(3) : places;
    const shown = choices.showsAll ? rest : rest.slice(0, SHOWN_FIRST - 3);
    return `<section class="prep-list ${kind}"><div class="prep-controls"><h3>${isPlayers ? 'Players' : 'Alliances'}</h3>` +
      `<div class="prep-scopes">${scopes.map(([value, label]) => this.word('scope', value, label, scope === value)).join('')}</div>` +
      `<button ${choose(switchName, withAdded ? 'off' : 'on')} class="sp-switch${withAdded ? ' on' : ''}" role="switch" aria-checked="${withAdded}">` +
      `${isPlayers ? 'With farms' : 'With academy'}<i></i></button></div>` +
      '<div class="prep-flow">' + (isOnPodium ? `<div class="prep-podium">${[1, 0, 2].map(index => this.step(places[index], index + 1, top, withAdded)).join('')}</div>` : '') +
      `<div class="prep-rows">${shown.map(one => this.row(one, top, withAdded)).join('')}</div></div>` +
      (rest.length > shown.length ? `<button ${choose('all', 'on')} class="prep-more">Show all ${places.length}</button>` : '') + '</section>';
  }

  private face(standing: Standing, size = ''): string {
    const isLogo = 'tag' in standing;
    const inside = isLogo ? (standing.picture ? `<img src="${escapeForPage(standing.picture)}" alt="">` : `<span>${escapeForPage(standing.tagOn(ALL_DAYS))}</span>`)
      : pictureOf(standing.picture, standing.name);
    return `<span class="prep-picture${isLogo && standing.picture ? ' logo' : ''} ${size}">${inside}</span>`;
  }

  private sideOf(standing: Standing): string {
    return standing.state === this.options.standings?.view.ours ? 'ours' : 'theirs';
  }

  private nameAndTag(standing: Standing): string {
    return `<b class="prep-name">${escapeForPage(standing.name)}</b><small class="prep-tag">${escapeForPage(standing.tagOn(this.options.choices.day))} #${standing.state}</small>`;
  }

  private numbers(standing: Standing): string {
    const { day } = this.options.choices;
    const own = standing.own(day);
    return `<strong>${own ? amountText(own) : '–'}</strong>` + standing.addedLines(day)
      .map(line => `<small>${escapeForPage(line.label)} <b>${amountText(line.amount)}</b></small>`).join('');
  }

  private step(one: Place, place: number, top: number, withAdded: boolean): string {
    const added = withAdded ? one.standing.addedOn(this.options.choices.day).points : 0;
    return `<div class="prep-step place-${place} ${this.sideOf(one.standing)}" style="--step:max(2.5rem, calc(${(one.points / top).toFixed(3)} * 5.5rem))"><div class="prep-above">${this.nameAndTag(one.standing)}${this.face(one.standing)}</div>` +
      `<div class="prep-column"><s style="height:${(added / one.points * 100).toFixed(1)}%"></s><em>${place}</em></div>` +
      `<div class="prep-under">${this.numbers(one.standing)}</div></div>`;
  }

  private row(one: Place, top: number, withAdded: boolean): string {
    const { day } = this.options.choices;
    const added = withAdded ? one.standing.addedOn(day).points : 0;
    const isMine = 'row' in one.standing && (one.standing as PlayerStanding).row.id === this.options.mine?.id;
    return `<div class="prep-row ${this.sideOf(one.standing)}${isMine ? ' is-mine' : ''}"><span class="prep-place">${one.place ?? '–'}</span>${this.face(one.standing)}` +
      `<span class="prep-words">${this.nameAndTag(one.standing)}</span><span class="prep-numbers">${this.numbers(one.standing)}</span>` +
      `<span class="prep-bar"><u style="width:${((one.points - added) / top * 100).toFixed(1)}%"></u><s style="width:${(added / top * 100).toFixed(1)}%"></s></span></div>`;
  }
}
