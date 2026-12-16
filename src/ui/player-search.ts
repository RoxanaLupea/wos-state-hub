// Finding a player by name among the state's players the site knows, with the in-game ID
// as the backup, looked up in the game (Roxanne, 26 Nov). One element for every place that
// picks a player: the transfer manager on the Invites card and the president in the SvS
// results. Typing shows the players found in a list under the box; picking one puts the
// name in the box and its picture beside it. The list is drawn into the page directly, so
// typing never redraws the page.
import { nicknameOf } from '../data/nicknames.ts';
import './player-search.css';
import { escapeForPage } from './escape.ts';
import { plainName } from './plain-name.ts';
import { pictureOf } from './player-profile.ts';

// A player's name as the game writes it: the alliance's tag in brackets, then the name (Roxanne, 8 Dec: "we already
// have a convention for that [TAG] Name"). Used wherever a player is listed with their tag.
export function gameName(player: { name: string; alliance: string | null }): string {
  return `${player.alliance ? `<i>[${escapeForPage(player.alliance)}]</i>` : ''}${escapeForPage(player.name)}`;
}

export interface FoundPlayer { id: string; name: string; avatar: string | null; alliance: string | null;
  // A contact on the Invites can be an alliance instead of a player: its tag is in alliance.
  isAlliance?: boolean }

export interface PlayerSources {
  // The state's players (its alliances' rosters); null while they are being read.
  statePlayers(): FoundPlayer[] | null;
  lookUp(id: string): Promise<FoundPlayer | null>;
  // An alliance tag as the site draws it.
  tagPill(tag: string): string;
  // For an invite's contact: the players already on the transfer lists, and the state's alliances.
  listedPlayers?(): FoundPlayer[];
  stateAlliances?(): { tag: string; name: string }[];
}

interface SearchState {
  // What is in the box.
  typed: string;
  // The player picked; null once something was typed and nothing picked yet.
  chosen: FoundPlayer | null;
  // The players last listed, so a tap finds the one picked.
  listed: FoundPlayer[];
  listMarkup: string;
  lookUpId: string;
  timer: number;
  // The player the box showed when typing started; another one shown (a save, another
  // event opened) starts the box afresh.
  origin: string;
}

const searches = new Map<string, SearchState>();

export interface SearchFieldOptions {
  key: string;
  // The player shown before anything is typed.
  shown: FoundPlayer | null;
  placeholder: string;
  label: string;
  // Hidden form fields filled on picking: the name as the game writes it ("[DVL]name"),
  // the in-game ID and the picture.
  formNames?: { text: string; id: string; avatar: string };
  className?: string;
  // The box's own look where the page has one (the SvS results' small fields).
  fieldClass?: string;
  // The picture in the box, where the name is shown with it.
  picture?: boolean;
  // The name in the box as the game writes it, with its alliance: "[DVL]name".
  gameWriting?: boolean;
  // An invite's contact (Roxanne, 28 Nov: "The contact can be a name or an alliance ... The name has to
  // be from our state members, or ... names that are already on the transfer list"): the list also
  // holds the players on the transfer lists and the state's alliances.
  contact?: boolean;
}

function asGameWrites(player: FoundPlayer): string {
  return player.alliance ? `[${player.alliance}]${player.name}` : player.name;
}

export function playerSearchField(options: SearchFieldOptions): string {
  const origin = options.shown?.id || options.shown?.name || '';
  if (searches.get(options.key)?.origin !== undefined && searches.get(options.key)?.origin !== origin) forgetPlayerSearch(options.key);
  const search = searches.get(options.key);
  const player = search ? search.chosen : options.shown;
  const nameOf = (one: FoundPlayer) => one.isAlliance ? one.alliance ?? '' : options.gameWriting ? asGameWrites(one) : one.name;
  const typed = search ? search.typed : options.shown ? nameOf(options.shown) : '';
  const names = options.formNames;
  const hidden = names
    ? `<input type="hidden" name="${names.text}" data-player-search-text value="${escapeForPage(player ? asGameWrites(player) : search ? typed : '')}">` +
      `<input type="hidden" name="${names.id}" data-player-search-id value="${escapeForPage(player?.id ?? '')}">` +
      `<input type="hidden" name="${names.avatar}" data-player-search-avatar value="${escapeForPage(player?.avatar ?? '')}">`
    : '';
  const list = search && !search.chosen && search.listMarkup ? search.listMarkup : '';
  return `<span class="player-search${options.className ? ' ' + options.className : ''}${options.picture ? ' with-picture' : ''}"` +
    ` data-player-search="${escapeForPage(options.key)}" data-origin="${escapeForPage(origin)}"${options.gameWriting ? ' data-game-writing' : ''}` +
    `${options.contact ? ' data-contact' : ''}>` +
    (options.picture ? `<span class="ps-pic">${player && !player.isAlliance ? pictureOf(player.avatar, player.name) : ''}</span>` : '') +
    `<input class="${options.fieldClass ?? 'info-field'} ps-field" data-player-search-input autocomplete="off" spellcheck="false" placeholder="${escapeForPage(options.placeholder)}"` +
    ` aria-label="${escapeForPage(options.label)}" value="${escapeForPage(typed)}">` + hidden +
    `<span class="ps-list" role="listbox"${list ? '' : ' hidden'}>${list}</span></span>`;
}

// What was picked: undefined when the box was not touched, null when something was typed
// and no player picked (or the box was emptied), otherwise the player.
export function playerSearchChoice(key: string): FoundPlayer | null | undefined {
  const search = searches.get(key);
  return search ? search.chosen : undefined;
}

export function playerSearchTyped(key: string): string | undefined {
  return searches.get(key)?.typed;
}

export function forgetPlayerSearch(key: string): void {
  const search = searches.get(key);
  if (search) window.clearTimeout(search.timer);
  searches.delete(key);
}

function optionMarkup(player: FoundPlayer, sources: PlayerSources, onMap = false): string {
  if (player.isAlliance) {
    return `<button type="button" class="ps-option alliance" data-player-pick="${escapeForPage(player.id)}">` +
      `<span class="ps-who">${sources.tagPill(player.alliance ?? '')}<span class="ps-name">${escapeForPage(player.name)}</span></span></button>`;
  }
  return `<button type="button" class="ps-option" data-player-pick="${escapeForPage(player.id)}">` +
    `<span class="ps-who"><span class="ps-pic">${pictureOf(player.avatar, player.name)}</span><span class="ps-name">${escapeForPage(player.name)}</span>` +
    `${onMap && nicknameOf(player.id) ? `<span class="ps-nick">${escapeForPage(nicknameOf(player.id) ?? '')}</span>` : ''}</span>` +
    `${player.alliance ? sources.tagPill(player.alliance) : ''}</button>`;
}

function noteMarkup(text: string): string {
  return `<p class="ps-note">${escapeForPage(text)}</p>`;
}

// Names (or, on the map, nicknames) that start with what was typed first, then names that hold it; six at most. Both are compared as plain letters
// (plain-name.ts), so "ace" finds A҉c҉e҉ ⓪⓪⑦ and "kat" finds Ƙ ᗩ Ƭ (Roxanne, 10 Dec).
function matchesOf(typed: string, people: FoundPlayer[], onMap = false): FoundPlayer[] {
  const wanted = plainName(typed);
  if (!wanted) return [];
  // On the map a player's nickname is searched as their name is (Roxanne, 11 Dec: "when I look for Boom next");
  // nicknames are only for the maps ("that's the only place we display it").
  const plain = people.map(one => ({ one, names: [plainName(one.name), onMap ? plainName(nicknameOf(one.id) ?? '') : ''].filter(Boolean) }));
  const starts = plain.filter(entry => entry.names.some(name => name.startsWith(wanted))).map(entry => entry.one);
  const holds = plain.filter(entry => !entry.names.some(name => name.startsWith(wanted)) && entry.names.some(name => name.includes(wanted)))
    .map(entry => entry.one);
  return [...starts, ...holds].slice(0, 6);
}

// The state's players with the players on the transfer lists who are not among them.
function withListed(state: FoundPlayer[], listed: FoundPlayer[]): FoundPlayer[] {
  const known = new Set(state.map(one => one.id));
  return [...state, ...listed.filter(one => one.id && !known.has(one.id))];
}

function showList(box: HTMLElement, search: SearchState): void {
  const list = box.querySelector<HTMLElement>('.ps-list');
  if (!list) return;
  list.innerHTML = search.listMarkup;
  list.hidden = !search.listMarkup || !!search.chosen;
  // The first player listed is lit; the arrows move the light and Enter picks it (her, 16 Dec 13:20).
  list.querySelector('.ps-option')?.classList.add('active');
  // Near the bottom of the screen the list opens upwards, so none of it is cut.
  const room = window.innerHeight - box.getBoundingClientRect().bottom;
  list.classList.toggle('up', !list.hidden && room < list.offsetHeight + 16);
}

// The one matcher for every typed name (her, 15 Dec 03:02): a name typed and not picked is tied to a state player's
// in-game ID when exactly one player has that name; otherwise it stays text. A written tag ("[TAG]Name") is only where
// the player was then: players move between alliances (her, 15 Dec 04:00), so the tag only decides between players who
// share the name. Used by every search box that saves a name.
export function matchTypedName(typed: string, people: FoundPlayer[] | null): FoundPlayer | null {
  const written = typed.trim().match(/^\[([^\]]+)\]\s*(.*)$/);
  const tag = written ? written[1].toUpperCase() : null;
  const name = (written ? written[2] : typed).trim();
  if (!name || !people) return null;
  const one = (found: FoundPlayer[]) => new Set(found.map(player => player.id)).size === 1 ? found[0] : null;
  const named = people.filter(player => !player.isAlliance && player.name.trim() === name);
  return one(named) ?? (tag ? one(named.filter(player => (player.alliance ?? '').toUpperCase() === tag)) : null);
}

function fillHidden(box: HTMLElement, search: SearchState, sources?: PlayerSources): void {
  const set = (selector: string, value: string) => {
    const field = box.querySelector<HTMLInputElement>(selector);
    if (field) field.value = value;
  };
  const matched = search.chosen ?? (sources ? matchTypedName(search.typed, sources.statePlayers()) : null);
  set('[data-player-search-text]', search.chosen ? asGameWrites(search.chosen) : search.typed);
  set('[data-player-search-id]', matched?.id ?? '');
  set('[data-player-search-avatar]', matched?.avatar ?? '');
}

// Typing in a search box: the list under it follows what is typed.
export function handlePlayerSearchInput(target: HTMLElement, sources: PlayerSources): boolean {
  if (!(target instanceof HTMLInputElement) || !target.matches('[data-player-search-input]')) return false;
  const box = target.closest<HTMLElement>('[data-player-search]');
  if (!box) return false;
  const key = box.dataset.playerSearch as string;
  const search: SearchState = searches.get(key) ??
    { typed: '', chosen: null, listed: [], listMarkup: '', lookUpId: '', timer: 0, origin: box.dataset.origin ?? '' };
  searches.set(key, search);
  search.typed = target.value;
  search.chosen = null;
  window.clearTimeout(search.timer);
  const picture = box.querySelector<HTMLElement>(':scope > .ps-pic');
  if (picture) picture.innerHTML = '';
  const typed = target.value.trim();
  search.listed = [];
  if (!typed) search.listMarkup = '';
  else if (/^\d+$/.test(typed)) {
    // An in-game ID: looked up in the game once it is whole.
    search.listMarkup = /^\d{8,10}$/.test(typed) ? noteMarkup('Looking for this ID in the game.') : '';
    if (/^\d{8,10}$/.test(typed)) {
      search.lookUpId = typed;
      search.timer = window.setTimeout(() => {
        void sources.lookUp(typed).catch(() => null).then(found => {
          if (search.lookUpId !== typed || search.typed.trim() !== typed) return;
          search.listed = found ? [found] : [];
          search.listMarkup = found ? optionMarkup(found, sources) : noteMarkup('The game has no player with this ID.');
          const shownBox = document.querySelector<HTMLElement>(`[data-player-search="${CSS.escape(key)}"]`);
          if (shownBox) showList(shownBox, search);
        });
      }, 350);
    }
  } else {
    const isContact = box.hasAttribute('data-contact');
    const state = sources.statePlayers();
    const people = state && isContact ? withListed(state, sources.listedPlayers?.() ?? []) : state;
    if (!people) search.listMarkup = noteMarkup('Reading the state\'s players.');
    else {
      // A contact: the alliances whose tag or name starts with what is typed come first.
      const wanted = plainName(typed);
      const teams: FoundPlayer[] = isContact && wanted ? (sources.stateAlliances?.() ?? [])
        .filter(one => plainName(one.tag).startsWith(wanted) || plainName(one.name).startsWith(wanted)).slice(0, 3)
        .map(one => ({ id: 'alliance:' + one.tag, name: one.name || one.tag, avatar: null, alliance: one.tag, isAlliance: true })) : [];
      const onMap = box.closest('.bt-map') !== null;
      search.listed = [...teams, ...matchesOf(typed, people, onMap)].slice(0, 6);
      search.listMarkup = search.listed.length ? search.listed.map(one => optionMarkup(one, sources, onMap)).join('')
        : noteMarkup(isContact ? 'No player or alliance of the state has this name. Type the in-game ID instead.'
          : 'No player of the state has this name. Type the in-game ID instead.');
    }
  }
  showList(box, search);
  fillHidden(box, search, sources);
  return true;
}

// A player picked from the list. Returns the search's key, or null when the tap was not
// on a player in a list.
export function handlePlayerSearchClick(target: HTMLElement): string | null {
  const option = target.closest<HTMLElement>('[data-player-pick]');
  const box = option?.closest<HTMLElement>('[data-player-search]');
  if (!option || !box) {
    // A tap anywhere else closes an open list.
    for (const list of Array.from(document.querySelectorAll<HTMLElement>('.player-search .ps-list:not([hidden])'))) {
      if (!list.parentElement?.contains(target)) list.hidden = true;
    }
    return null;
  }
  const key = box.dataset.playerSearch as string;
  const search = searches.get(key);
  const player = search?.listed.find(one => one.id === option.dataset.playerPick);
  if (!search || !player) return null;
  search.chosen = player;
  search.typed = player.isAlliance ? player.alliance ?? '' : box.hasAttribute('data-game-writing') ? asGameWrites(player) : player.name;
  const field = box.querySelector<HTMLInputElement>('[data-player-search-input]');
  if (field) field.value = search.typed;
  const picture = box.querySelector<HTMLElement>(':scope > .ps-pic');
  if (picture) picture.innerHTML = player.isAlliance ? '' : pictureOf(player.avatar, player.name);
  showList(box, search);
  fillHidden(box, search);
  return key;
}

// The arrows move the lit player in an open list, Enter picks it (her, 16 Dec 13:20). True when the key was used.
export function handlePlayerSearchKeys(event: KeyboardEvent): boolean {
  const field = event.target;
  if (!(field instanceof HTMLInputElement) || !field.matches('[data-player-search-input]')) return false;
  const list = field.closest('[data-player-search]')?.querySelector<HTMLElement>('.ps-list:not([hidden])');
  const options = list ? Array.from(list.querySelectorAll<HTMLElement>('.ps-option')) : [];
  if (!options.length || !['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return false;
  const lit = Math.max(0, options.findIndex(one => one.classList.contains('active')));
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.key === 'Enter') { options[lit].click(); return true; }
  const next = (lit + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length;
  options.forEach((one, index) => one.classList.toggle('active', index === next));
  options[next].scrollIntoView({ block: 'nearest' });
  return true;
}
