// State > Results > an SvS's preparation (her, 2 Jan 2027): both states' points in all and by day, the reader's own
// place with their farms, the alliances, the players in all and on the picked day, and the battle once it is recorded.
// The accepted drawing: tools/render/mockups/svs-page-with-battle.py (and -switches-off.py).
import './svs-prep-page.css';
import { escapeForPage } from './escape.ts';
import { eventBadge, imageUrl } from './event-icon.ts';
import { fitNames } from './fit-names.ts';
import { ADD_ICON } from './invite-row.ts';
import { pictureOf } from './player-profile.ts';
import { holdRows, outcomeWord, presidency, shortPoints, type SvsRun } from './svs-results.ts';
import { ALL_DAYS, PREP_DAYS, AllianceStanding, PlayerStanding, type Place, type PrepStandings, type Ranking, type Standing } from './svs-prep-standings.ts';

type Scope = 'all' | 'state' | 'alliance';
export interface PrepPageChoices {
  // The players' day and the alliances'; 0 is all days together.
  day: number;
  alliancesDay: number;
  // The list a phone shows.
  list: 'players' | 'alliances' | 'battle';
  scope: Scope;
  withFarms: boolean;
  withAcademy: boolean;
  showsAll: boolean;
}

export interface PrepPageOptions {
  standings: PrepStandings | null;
  choices: PrepPageChoices;
  // "Mon 28 Dec – Sat 2 Jan".
  dateText: string;
  dayName: (day: number) => string;
  // The person's accounts on the site, the main first; null for someone with none.
  mine: { id: string; name: string; picture: string | null; farms: { name: string; picture: string | null }[] } | null;
  // The alliance the page's reader is in: the third choice of the players' filter, its rows in its colour.
  myTag: string;
  myColour: string;
  // This SvS's result; its battle is shown once it is recorded.
  run: SvsRun | null;
}

const NUMERALS = ['Total', 'I', 'II', 'III', 'IV', 'V'];
// A phone's lists start this long; on a computer every list scrolls by itself.
const PHONE_ROWS = 22;
const full = (value: number) => value.toLocaleString('en-US');
const signed = (value: number, write: (value: number) => string) => (value > 0 ? '+' : value < 0 ? '−' : '') + write(Math.abs(value));
const choose = (name: string, value: string | number) => `type="button" data-prep-page="${name}:${value}"`;

// One ranking: its first three on the podium, the others in rows. What an account or an alliance looks like in them is
// all that its variations say.
abstract class RankingList<Kind extends Standing> {
  constructor(protected readonly page: { ours: number; myTag: string; day: number; withAdded: boolean; showsAll: boolean; key: string }) {}

  protected abstract picture(one: Kind): string;
  protected abstract rowWords(one: Kind): string;
  protected abstract stepWords(one: Kind): string;

  // What stands across from the place on the podium.
  protected corner(_one: Kind): string { return ''; }

  markup(ranking: Ranking, state: number | null, tag: string | null): string {
    const { day, withAdded, showsAll, key } = this.page;
    const places = ranking.places({ day, withAdded, state, tag });
    const hasPodium = places.length >= 3;
    const rest = hasPodium ? places.slice(3) : places;
    const podium = hasPodium ? '<div class="prep-podium">' + [1, 0, 2].map(index => this.step(places[index], index + 1)).join('') + '</div>' : '';
    // The list keeps its scroll while its points change, and starts at the top when something else is picked.
    return podium + `<div class="prep-rows shows-${key}-${day}${withAdded ? '-added' : ''}-${state ?? 'all'}-${tag ?? ''}${showsAll ? ' all' : ''}">` +
      rest.map(one => this.row(one)).join('') + '</div>' +
      (rest.length > PHONE_ROWS && !showsAll ? `<button ${choose('all', 'on')} class="prep-more">Show all ${places.length}</button>` : '');
  }

  protected includes(one: Kind): string {
    return this.page.withAdded ? one.includes(this.page.day) : '';
  }

  // Of the reader's alliance.
  private isMine(one: Kind): boolean {
    return one instanceof PlayerStanding && one.state === this.page.ours && !!this.page.myTag && one.tagOn(this.page.day) === this.page.myTag;
  }

  private sideOf(one: Standing): string { return one.state === this.page.ours ? 'ours' : 'theirs'; }

  private step({ standing, points }: Place, place: number): string {
    const one = standing as Kind;
    return `<div class="prep-step place-${place} ${this.sideOf(one)}">${this.picture(one)}<span class="prep-medal">${place}</span>${this.corner(one)}` +
      `<div class="prep-under">${this.stepWords(one)}<strong>${full(points)}</strong></div></div>`;
  }

  private row({ standing, points, place }: Place): string {
    const one = standing as Kind;
    return `<div class="prep-row ${this.sideOf(one)}${this.isMine(one) ? ' is-mine' : ''}"><span class="prep-place">${place ?? '–'}</span>${this.rowWords(one)}` +
      `<small class="prep-includes">${escapeForPage(this.includes(one))}</small><strong>${full(points)}</strong></div>`;
  }
}

class PlayerList extends RankingList<PlayerStanding> {
  protected picture(one: PlayerStanding): string {
    const farms = this.includes(one);
    return `<span class="prep-picture">${pictureOf(one.picture, one.name)}${farms ? `<span class="prep-on-edge">${farms}</span>` : ''}</span>`;
  }

  protected override corner(one: PlayerStanding): string {
    return `<span class="prep-corner">${escapeForPage(one.tagOn(this.page.day))}</span>`;
  }

  protected stepWords(one: PlayerStanding): string {
    return `<b class="prep-name">${escapeForPage(one.name)}</b>`;
  }

  protected rowWords(one: PlayerStanding): string {
    return `<span class="prep-picture">${pictureOf(one.picture, one.name)}</span><b class="prep-name">${escapeForPage(one.name)}</b>` +
      `<small class="prep-tag">${escapeForPage(one.tagOn(this.page.day))}</small>`;
  }
}

class AllianceList extends RankingList<AllianceStanding> {
  protected picture(one: AllianceStanding): string {
    return one.picture ? `<span class="prep-picture logo"><img src="${escapeForPage(one.picture)}" alt=""></span>`
      : `<span class="prep-picture"><i>${escapeForPage(one.tag || '–')}</i></span>`;
  }

  // The name when it says more than the tag.
  private nameOf(one: AllianceStanding): string {
    return one.name === one.tag || one.name === '–' ? '' : `<span class="prep-name">${escapeForPage(one.name)}</span>`;
  }

  // Without a logo the tag already stands in the picture's place.
  protected stepWords(one: AllianceStanding): string {
    const name = this.nameOf(one), included = this.includes(one);
    return `<div class="prep-alliance">${one.picture || !name ? `<b>${escapeForPage(one.tag || '–')}</b>` : ''}${name}</div>` +
      (included ? `<small class="prep-includes">${escapeForPage(included)}</small>` : '');
  }

  protected rowWords(one: AllianceStanding): string {
    return `<b class="prep-main-tag">${escapeForPage(one.tag || '–')}</b>${this.nameOf(one) || '<span></span>'}`;
  }
}

export class SvsPrepPage {
  constructor(private readonly options: PrepPageOptions) {}

  markup(): string {
    const { standings, choices, run, myColour } = this.options;
    if (!standings) return `<div class="prep-points"><div class="prep-top">${this.head()}</div><p class="work-empty">Loading…</p></div>`;
    const battle = run && (run.battle || run.holds.length) ? this.battle(run) : '';
    const list = choices.list === 'battle' && !battle ? 'players' : choices.list;
    const tab = (value: string, label: string) => this.word('list', value, label, list === value);
    return `<div class="prep-points shows-${list}${choices.day === ALL_DAYS ? ' in-all' : ''}${battle ? ' has-battle' : ''}"${myColour ? ` style="--mine:${escapeForPage(myColour)}"` : ''}>` +
      `<div class="prep-top">${this.head()}${this.scores(standings)}</div>${this.mine(standings)}` +
      `<div class="prep-tabs">${tab('players', 'Players')}${tab('alliances', 'Alliances')}${battle ? tab('battle', 'Battle') : ''}</div>` +
      `<div class="prep-lists">${this.alliances(standings)}${this.players(standings)}${battle}</div></div>`;
  }

  private word(name: string, value: string | number, label: string, isOn: boolean): string {
    return `<button ${choose(name, value)} class="${isOn ? 'on' : ''}" aria-pressed="${isOn}">${escapeForPage(label)}</button>`;
  }

  private turn(name: string, label: string, isOn: boolean): string {
    return `<button ${choose(name, isOn ? 'off' : 'on')} class="sp-switch${isOn ? ' on' : ''}" role="switch" aria-checked="${isOn}">${label}<i></i></button>`;
  }

  private head(): string {
    const view = this.options.standings?.view;
    return '<div class="prep-head"><button type="button" class="day-back prep-back" data-result-history="" aria-label="Back">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      `${eventBadge('svs', 'small')}<div><h2>${view ? `<b class="us">#${view.ours}</b> vs <b class="them">#${view.theirs}</b>` : 'SvS'}</h2>` +
      `<b>SvS Preparation</b><small>${escapeForPage(this.options.dateText)}</small></div></div>`;
  }

  // The total and the five days say the same three things: our points, theirs, the difference. A tap picks the day for
  // the players and the alliances.
  private scores(standings: PrepStandings): string {
    const { day } = this.options.choices;
    const shownDay = day || standings.lastDay();
    const score = (one: number, label: string) => {
      const points = standings.score(one);
      if (!points) return one === ALL_DAYS ? '' : `<button type="button" class="prep-score" disabled>${label}</button>`;
      const { ours, theirs } = points;
      const led = (isLed: boolean) => isLed ? ' class="led"' : '';
      const both = (value: number, write: (value: number, how: (value: number) => string) => string) => one === ALL_DAYS ? write(value, full)
        : `<i class="whole">${write(value, full)}</i><i class="short">${write(value, shortPoints)}</i>`;
      const plain = (value: number, how: (value: number) => string) => how(value);
      return `<button ${choose('both', one)} class="prep-score${one === ALL_DAYS ? ' total' : ''} ${ours > theirs ? 'ahead' : 'behind'}${day === one ? ' on' : ''}${shownDay === one ? ' shown' : ''}">${label}` +
        `<span class="prep-pair"><span${led(ours > theirs)}>${both(ours, plain)}</span><span${led(theirs > ours)}>${both(theirs, plain)}</span></span>` +
        `<span class="prep-split" style="--share:${(ours / Math.max(1, ours + theirs) * 100).toFixed(1)}%"></span><em>${both(ours - theirs, signed)}</em></button>`;
    };
    return score(ALL_DAYS, '') + '<div class="prep-days">' + PREP_DAYS.map(one => score(one,
      `<b>${NUMERALS[one]}${standings.view.live === one ? '<i class="prep-live" title="Running now"></i>' : ''}<small>${escapeForPage(this.options.dayName(one))}</small></b>`)).join('') + '</div>' +
      (day === ALL_DAYS ? '' : `<div class="prep-day-name">${escapeForPage(this.options.dayName(day))}</div>`);
  }

  // The reader's own place, always without the farms (her, 2 Jan: "The rank for the players should be without farms"),
  // and under their points the farms' at what they count. A phone shows the picked day, a computer all of them.
  private mine(standings: PrepStandings): string {
    const { mine, choices } = this.options;
    if (!mine) return '';
    const account = standings.account(mine.id);
    const numbers = (day: number) => {
      const own = account?.own(day), farms = account?.addedOn(day).points, place = account ? standings.placeOf(account, day) : null;
      return `<div class="prep-own${day === choices.day ? ' picked' : ''}"><b>${place ? '#' + place : '–'}</b><strong>${own ? full(own.points) : ''}</strong>` +
        `<small>${farms ? full(farms) : ''}</small></div>`;
    };
    return `<section class="prep-mine"><div class="prep-who"><span class="prep-picture">${pictureOf(mine.picture, mine.name)}</span><div><b class="prep-name">${escapeForPage(mine.name)}</b>` +
      `<div class="prep-farms">${mine.farms.length ? `<span>${mine.farms.map(one => `<span class="prep-picture">${pictureOf(one.picture, one.name)}</span>`).join('')}</span>` : ''}` +
      `<button type="button" class="remind" data-add-account="farm">${ADD_ICON}<span><span class="words">Add farm</span></span></button></div></div></div>` +
      `${numbers(ALL_DAYS)}<div class="prep-own-days">${PREP_DAYS.map(numbers).join('')}</div></section>`;
  }

  // "Total I II III IV V", the picked one lit.
  private dayPicks(name: string, days: number[], picked: number): string {
    return `<div class="prep-picks">${days.map(one => this.word(name, one, NUMERALS[one], one === picked)).join('')}</div>`;
  }

  private alliances(standings: PrepStandings): string {
    const { choices, myTag } = this.options;
    const ours = standings.view.ours;
    return `<section class="prep-list alliances"><div class="prep-controls"><h3>Alliances</h3>${this.turn('academy', 'Add academy points', choices.withAcademy)}</div>` +
      this.dayPicks('alliances-day', [ALL_DAYS, ...PREP_DAYS], choices.alliancesDay) +
      new AllianceList({ ours, myTag, day: choices.alliancesDay, withAdded: choices.withAcademy, showsAll: choices.showsAll, key: 'alliances' })
        .markup(standings.alliances, null, null) + '</section>';
  }

  // All days and the picked day beside each other; a phone shows the one that is picked.
  private players(standings: PrepStandings): string {
    const { choices, myTag } = this.options;
    const ours = standings.view.ours;
    const day = choices.day || standings.lastDay();
    const scopes: [Scope, string][] = [['all', 'All'], ['state', '#' + ours]];
    if (myTag) scopes.push(['alliance', myTag]);
    const listOf = (one: number, key: string) => new PlayerList({ ours, myTag, day: one, withAdded: choices.withFarms, showsAll: choices.showsAll, key })
      .markup(standings.players, choices.scope === 'all' ? null : ours, choices.scope === 'alliance' ? myTag : null);
    return `<section class="prep-list players${choices.withFarms ? ' with-farms' : ''}"><div class="prep-controls"><h3>Players</h3>` +
      `<div class="prep-scopes">${scopes.map(([value, label]) => this.word('scope', value, label, choices.scope === value)).join('')}</div>` +
      `${this.turn('farms', 'Add farm points', choices.withFarms)}</div>` +
      `<div class="prep-both"><div class="prep-all-days"><div class="prep-picks"><b>Total</b></div>${listOf(ALL_DAYS, 'total')}</div>` +
      `<div class="prep-one-day"><div class="prep-picks"><b>Day</b>${PREP_DAYS.map(one => this.word('day', one, NUMERALS[one], one === day)).join('')}` +
      `<small>${escapeForPage(this.options.dayName(day))}</small></div>${listOf(day, 'day')}</div></div></section>`;
  }

  private battle(run: SvsRun): string {
    const { title, icon, side } = presidency(run);
    return '<section class="prep-list battle"><div class="prep-controls"><h3>Battle</h3></div>' +
      `<div class="prep-castle"><img src="${imageUrl('map/sunfire-castle')}" alt=""><b class="${run.battle}">${outcomeWord(run.battle)}</b></div>` +
      (run.holds.length ? '<h4>Castle</h4>' + holdRows(run.holds) : '') +
      (run.president ? `<h4>${title}</h4><div class="prep-president ${side}"><img src="${imageUrl(icon)}" alt=""><b>${escapeForPage(run.president.name)}</b><small class="prep-tag">${escapeForPage(run.president.tag)}</small></div>` : '') +
      '</section>';
  }
}

// After the page is laid out: every name whole in its place.
export function fitPrepNames(root: ParentNode): void {
  const names = Array.from(root.querySelectorAll<HTMLElement>('.prep-points .prep-name'));
  if (names.length) fitNames(names);
}
