// SvS > Battle map (Roxanne, 3 Dec; the accepted laptop mockup: tools/render/mockups/svs-battle-map.py,
// screenshots branch svs/2026-12-03-battle-map-laptop-mockup-accepted.png). The SvS rules on the
// left as her Discord post has them; the castle map on the right, taking more than half the space,
// drawn isometric like the game: each cell one player's 2x2 spot, the square between the four
// turrets empty, the alliances' areas in their colour (deeper near the castle), names on the
// spots, the leads in bold. The map changes over the battle: the planners set when people swap
// spots in 15-minute steps, and its snapshots sit in the map's empty top right corner.
// The rules are the president's, the map the battle planners'; each is drafted and published
// on its own.
import './battle-map.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { playerSearchField } from './player-search.ts';
import { pictureOf } from './player-profile.ts';
import { TICK } from './invite-row.ts';
import { nicknameOf } from '../data/nicknames.ts';
import { eventTypeColor } from '../data/catalog.ts';
import { nicknameMarkup } from './nickname-field.ts';
import { evenName, mapWords } from './plain-name.ts';
import type { DraftContent, BattlePart } from '../data/battle-drafts.ts';
import {
  type PartView, contentOf, openDraftOf, editBar, richText, clock, newId, addButton, textField,
  textArea, pickMenu, CANCEL_ICON, typedPick, pageTabs, sunfireLogo, iconButton, UP_ICON, DOWN_ICON, ATTACK_PICTURE, DEFENCE_PICTURE
} from './battle-common.ts';

// The map as her example draws it: 14 x 14 spots; spot (row, column), row growing down-left,
// column down-right, the top corner (0, 0). The castle's square, between the turrets, is empty.
export const SPOTS_PER_SIDE = 14;
const CASTLE_FIRST = 4;
const CASTLE_LAST = 9;
const TURRETS = [[4, 4], [4, 9], [9, 4], [9, 9]];
const CELL_WIDTH = 104;
// The game's angle (measured 10 Dec from her screenshot of the state's corner, tools/map/measure-angle.py): a tile is
// 1.56 times as wide as it is tall, its edges about 32.5 degrees from the horizontal (it was 60, 30 degrees, flatter
// than the game). Roxanne, 10 Dec: "Can we fix the angle for the map we already have?"
export const TILE_WIDTH_TO_HEIGHT = 1.56;
const CELL_HEIGHT = CELL_WIDTH / TILE_WIDTH_TO_HEIGHT;
const BATTLE_START = 720;
const BATTLE_END = 1020;

export type Side = 'nw' | 'ne' | 'se' | 'sw';
// The turrets as the game names them: North at the top, East right, South bottom, West left.
const SIDES: [Side, string][] = [['nw', 'North–West'], ['ne', 'North–East'], ['se', 'South–East'], ['sw', 'South–West']];

export function inCastle(row: number, column: number): boolean {
  return row >= CASTLE_FIRST && row <= CASTLE_LAST && column >= CASTLE_FIRST && column <= CASTLE_LAST;
}

// The map split at the corners (her, 3 Dec): the borders run from the turrets to the map's corners.
// The spots on a border line belong to one side each, going round, so every side has the same
// number of spots and none is left out (3 Dec: the North–West side left out its border spots).
export function sideOf(row: number, column: number): Side {
  const across = column - row;
  const down = row + column - (SPOTS_PER_SIDE - 1);
  if (across >= 0 && down < 0) return 'ne';
  if (across > 0 && down >= 0) return 'se';
  if (across <= 0 && down > 0) return 'sw';
  return 'nw';
}

// 0 next to the castle's square, growing outwards: the areas are deeper near the castle.
function nearness(row: number, column: number): number {
  const low = Math.min(row, column);
  const high = Math.max(row, column);
  return Math.max(low < CASTLE_FIRST ? CASTLE_FIRST - low - 1 : 0, high > CASTLE_LAST + 1 ? high - CASTLE_LAST - 1 : 0);
}

const object = (value: unknown) => (value && typeof value === 'object' ? value : {}) as Record<string, any>;

// An area the planners define (her, 3 Dec: "we should be able to define these areas ourselves then use
// them"): its spots and who holds it, one of our alliances or the opponent.
interface Area { id: string; order: number; owner: string; tiles: string[]; colour: string; picked: string; label: string }
export interface SpotPlayer { name: string; id?: string; avatar?: string; lead?: boolean; empty?: boolean }

interface MapData {
  areas: Area[];
  areaOfTile: (row: number, column: number) => Area | null;
  times: number[];
  playerAt: (time: number, row: number, column: number) => SpotPlayer | null;
  changedAt: (time: number, row: number, column: number) => SpotPlayer | null;
}

// Every area its own colour from the start (her, 3 Dec: "If we have 4 areas, they have to be 4 different colors, even
// if we don't assign one alliance to them. We might not want to assign alliances like that, only states"); an area
// held by one of our alliances takes the alliance's colour.
// The opponent is red and 1458 blue (her, 3 Dec: "The opponent is red ofc, we're blue"), the site's own state colours;
// any area's colour can be picked by hand, as some alliances are red too.
const AREA_COLOURS = ['#9A6CCF', '#4FB36B', '#E3B53B', '#4FB3B0', '#E08A4F', '#D66FB0', '#8F9AB8', '#5582E0'];
const OURS_COLOUR = '#4F78C8';
const THEIRS_COLOUR = '#C24A52';
export const PICKABLE_COLOURS: [string, string][] = [[OURS_COLOUR, 'Blue'], [THEIRS_COLOUR, 'Red'], ['#9A6CCF', 'Purple'], ['#4FB36B', 'Green'],
  ['#E3B53B', 'Gold'], ['#4FB3B0', 'Teal'], ['#E08A4F', 'Orange'], ['#D66FB0', 'Pink'], ['#8F9AB8', 'Grey']];

export function mapOf(content: DraftContent, allianceColour: (tag: string) => string | null, theirState: number | null, ourState = 0): MapData {
  const areas: Area[] = [];
  const spots = new Map<string, { time: number; player: SpotPlayer }[]>();
  for (const [key, raw] of Object.entries(content)) {
    if (raw === null || raw === undefined) continue;
    if (key.startsWith('area:')) {
      const value = object(raw);
      const owner = String(value.owner ?? '');
      areas.push({ id: key.slice(5), order: Number(value.order) || 0, owner, tiles: Array.isArray(value.tiles) ? value.tiles.map(String) : [],
        colour: '', picked: typeof value.colour === 'string' ? value.colour : '', label: owner === 'opponent' ? String(theirState ?? 'Opponent') : owner === 'ours' ? String(ourState || 'Us') : owner });
    } else if (key.startsWith('spot:')) {
      const [, time, where] = key.split(':');
      const list = spots.get(where) ?? [];
      list.push({ time: Number(time), player: object(raw) as SpotPlayer });
      spots.set(where, list);
    }
  }
  areas.sort((left, right) => left.order - right.order);
  let unheld = 0;
  areas.forEach(area => {
    const alliance = area.owner && area.owner !== 'ours' && area.owner !== 'opponent' ? allianceColour(area.owner) : null;
    area.colour = area.picked || (area.owner === 'opponent' ? THEIRS_COLOUR : area.owner === 'ours' ? OURS_COLOUR : alliance) ||
      AREA_COLOURS[unheld++ % AREA_COLOURS.length];
  });
  for (const list of Array.from(spots.values())) list.sort((left, right) => left.time - right.time);
  const times = new Set<number>([BATTLE_START]);
  for (const list of Array.from(spots.values())) for (const one of list) times.add(one.time);
  const byTile = new Map<string, Area>();
  for (const area of areas) for (const tile of area.tiles) byTile.set(tile, area);
  return {
    areas,
    areaOfTile: (row, column) => byTile.get(row + '-' + column) ?? null,
    times: Array.from(times).sort((left, right) => left - right),
    playerAt: (time, row, column) => {
      const list = spots.get(row + '-' + column) ?? [];
      let found: SpotPlayer | null = null;
      for (const one of list) if (one.time <= time) found = one.player;
      return found && !found.empty && found.name ? found : null;
    },
    changedAt: (time, row, column) => (spots.get(row + '-' + column) ?? []).find(one => one.time === time)?.player ?? null
  };
}

// Moves a name so its lines, one or two, sit with their middle on the spot's middle.
function centreOn(text: SVGTextElement, spotMiddle: number): void {
  const box = text.getBBox();
  const shift = spotMiddle - (box.y + box.height / 2);
  text.setAttribute('y', (spotMiddle + shift).toFixed(2));
}

// The places a name may break: after a space, an underscore or a dot, or before a capital after a small letter
// (Jump|Mstr). Returns the letter positions where a new word starts.
function wordStarts(letters: string[]): number[] {
  const starts: number[] = [];
  letters.forEach((letter, index) => {
    if (index === 0 || /\s/.test(letter)) return;
    if (/\s/.test(letters[index - 1]) || /[_.]/.test(letters[index - 1]) ||
      (/\p{Lu}/u.test(letter) && /\p{Ll}/u.test(letters[index - 1]))) starts.push(index);
  });
  return starts;
}

// The rules' card as tall as the map beside it (Roxanne, 11 Dec: "make the panel the same height"). Run after every
// draw and when the window changes size.
export function matchRulesToMap(): void {
  for (const page of Array.from(document.querySelectorAll<HTMLElement>('.bt-map-page'))) {
    const map = page.querySelector<SVGSVGElement>('svg.bt-castle-map');
    if (map) page.style.setProperty('--map-height', map.getBoundingClientRect().height + 'px');
  }
}

// The spot's card sits on the map above the spot tapped (below it when there is no room above), kept inside the map;
// placed again after every draw and every zoom or drag.
let shownCardSpot: string | null = null;

export function placeSpotCard(): void {
  if (!document.querySelector('.bt-spot-card')) shownCardSpot = null;
  for (const card of Array.from(document.querySelectorAll<HTMLElement>('.bt-spot-card'))) {
    // On a phone the card is under the map, often below the screen: a spot newly tapped brings its card into view.
    if (getComputedStyle(card).position === 'static') {
      card.style.left = '';
      card.style.top = '';
      if (card.dataset.spotCard !== shownCardSpot) card.scrollIntoView({ block: 'nearest' });
      shownCardSpot = card.dataset.spotCard ?? null;
      continue;
    }
    const frame = card.closest<HTMLElement>('.bt-map-frame');
    const tile = frame?.querySelector<SVGElement>(`[data-bt-tile="${card.dataset.spotCard}"]`);
    const map = frame?.querySelector<SVGSVGElement>('svg.bt-castle-map');
    if (!frame || !tile || !map) continue;
    const place = frame.getBoundingClientRect();
    const spot = tile.getBoundingClientRect();
    const edges = map.getBoundingClientRect();
    const gap = 8;
    let left = spot.left + spot.width / 2 - card.offsetWidth / 2;
    left = Math.max(edges.left + gap, Math.min(edges.right - gap - card.offsetWidth, left));
    let top = spot.top - card.offsetHeight - gap;
    if (top < edges.top + gap) top = spot.bottom + gap;
    card.style.left = (left - place.left) + 'px';
    card.style.top = (top - place.top) + 'px';
  }
}

// Names on the castle map, each as big as its spot allows: a short name fills its spot; a longer one shows the
// nickname battle planners set; else its words go on two lines, or it is written whole and smaller; never cut with "…".
// The full name shows on hover (Roxanne, 10 Dec: "if we have Izzy or Zike, which are short names, we are gonna make
// them bigger ... DVL Baby, they can be 2 rows ... I don't think we want to do the 3 dots after"). Run after every
// draw and when the window changes size.
export function fitMapNames(): void {
  const rootPixels = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  for (const map of Array.from(document.querySelectorAll<SVGSVGElement>('svg.bt-castle-map'))) {
    const drawnWidth = map.getBoundingClientRect().width;
    if (!drawnWidth) continue;
    const scale = drawnWidth / map.viewBox.baseVal.width;
    const smallest = 0.875 * rootPixels / scale;
    // A tile's room for a name: a diamond narrows away from its middle, a grid square does not.
    const square = mapView === 'grid';
    const biggest = square ? GRID_SIDE * 0.3 : tileHeight() * 0.36;
    // How wide a line can be inside the diamond when its letters reach this far above or below the spot's middle.
    const roomAt = (reach: number) => square ? (reach * 2 <= GRID_SIDE * 0.9 ? GRID_SIDE * 0.86 : 0)
      : CELL_WIDTH * (1 - 2 * reach / tileHeight()) * 0.9;
    const texts = Array.from(map.querySelectorAll<SVGTextElement>('text.bt-spot-name'));
    for (const text of texts) {
      const full = text.dataset.full ?? '';
      const x = text.getAttribute('x') ?? '0';
      const title = text.querySelector('title');
      if (!text.dataset.middle) text.dataset.middle = text.getAttribute('y') ?? '0';
      const spotMiddle = parseFloat(text.dataset.middle);
      text.setAttribute('y', spotMiddle.toFixed(2));
      text.removeAttribute('dy');
      // Measures lines at size 1 and finds the biggest size, up to the spot's own limit, at which they fit.
      const sizeFor = (lines: string[]) => {
        text.style.fontSize = '100px';
        text.replaceChildren(...(title ? [title] : []));
        const widths = lines.map(words => {
          const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
          span.textContent = words;
          text.appendChild(span);
          return span.getComputedTextLength() / 100;
        });
        let size = biggest;
        while (size > 1) {
          const reach = size * 1.12 * lines.length / 2;
          if (widths.every(width => width * size <= roomAt(reach))) break;
          size -= 0.25;
        }
        return size;
      };
      // The full name, its decoration dropped (mapWords), on one line when it fits at the site's name size. Else the
      // player's nickname when a battle planner set one (Rox, Cathy). Else every word is kept: two words on two lines,
      // one long word broken before a capital (Jump|Mstr) or written whole, smaller, never cut (Roxanne, 11 Dec).
      const words = (text.dataset.words || full).split(' ');
      const nickname = nicknameOf(text.dataset.player ?? '');
      let lines = [words.join(' ')];
      let size = sizeFor(lines);
      if (size < smallest && nickname) {
        lines = [nickname];
        size = sizeFor(lines);
      } else if (size < smallest && words.length > 1) {
        let split = 1;
        let best = Infinity;
        for (let index = 1; index < words.length; index++) {
          const difference = Math.abs(words.slice(0, index).join(' ').length - words.slice(index).join(' ').length);
          if (difference < best) { best = difference; split = index; }
        }
        lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
        size = sizeFor(lines);
      } else if (size < smallest) {
        const letters = Array.from(words[0]);
        const breaks = wordStarts(letters);
        const split = breaks.length ? breaks.reduce((closest, one) => Math.abs(one - letters.length / 2) < Math.abs(closest - letters.length / 2) ? one : closest) : -1;
        const twoSize = split > 0 ? sizeFor([letters.slice(0, split).join(''), letters.slice(split).join('')]) : 0;
        if (twoSize > size) {
          lines = [letters.slice(0, split).join(''), letters.slice(split).join('')];
          size = twoSize;
        } else {
          size = sizeFor(lines);
        }
      }
      text.replaceChildren(...(title ? [title] : []));
      text.style.fontSize = size.toFixed(2) + 'px';
      const lineHeight = size * 1.12;
      lines.forEach((words, index) => {
        const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        span.setAttribute('x', x);
        span.setAttribute('dy', (index === 0 ? -(lines.length - 1) * lineHeight / 2 : lineHeight).toFixed(2));
        span.textContent = words;
        text.appendChild(span);
      });
      centreOn(text, spotMiddle);
    }
  }
}

// How the map is looked at (Roxanne, 11 Dec: "can we swap the view for the maps? So it turns from the isometric map
// into a plane from above view, and maybe even rotated. So we have squares"): the game's angle; from above, still
// turned so a corner points up (square tiles standing on a corner); from above, not turned (a plain grid of squares,
// rows across, columns down). Only these few functions know the angle.
export type MapView = 'game' | 'above' | 'grid';
// The view each person last picked, kept in their browser (Roxanne, 11 Dec: "I want a switch").
const VIEW_KEPT = 'state-hub:map-view';
let mapView: MapView = (() => {
  try { return localStorage.getItem(VIEW_KEPT) === 'grid' ? 'grid' : 'game'; } catch { return 'game'; }
})();
export function setMapView(view: MapView, keep = false): void {
  mapView = view;
  if (keep) { try { localStorage.setItem(VIEW_KEPT, view); } catch { /* the browser keeps nothing: the view lasts the visit */ } }
}
export function shownMapView(): MapView {
  return mapView;
}
// A grid tile's side: the same area as a turned square tile, so the whole map is the same size either way.
const GRID_SIDE = CELL_WIDTH / Math.SQRT2;
// How tall a tile is drawn: squashed at the game's angle, a full square from above.
function tileHeight(): number {
  return mapView === 'game' ? CELL_HEIGHT : CELL_WIDTH;
}
function mapWidth(): number {
  return mapView === 'grid' ? GRID_SIDE * SPOTS_PER_SIDE : CELL_WIDTH * SPOTS_PER_SIDE;
}
function mapHeight(): number {
  return mapView === 'grid' ? GRID_SIDE * SPOTS_PER_SIDE : tileHeight() * SPOTS_PER_SIDE;
}

function corner(row: number, column: number): [number, number] {
  if (mapView === 'grid') return [column * GRID_SIDE, row * GRID_SIDE];
  return [SPOTS_PER_SIDE * CELL_WIDTH / 2 + (column - row) * CELL_WIDTH / 2, (column + row) * tileHeight() / 2];
}

function diamond(row: number, column: number, size = 1): string {
  return [corner(row, column), corner(row, column + size), corner(row + size, column + size), corner(row + size, column)]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function centre(row: number, column: number, size = 1): [number, number] {
  return corner(row + size / 2, column + size / 2);
}

export function mapSvg(data: MapData, time: number, editing: boolean, selected: string | null, brushTiles: Set<string> | null): string {
  const shapes: string[] = [];
  const names: string[] = [];
  for (let row = 0; row < SPOTS_PER_SIDE; row++) {
    for (let column = 0; column < SPOTS_PER_SIDE; column++) {
      if (inCastle(row, column)) continue;
      // An area's colour lies light over the ground, which shows through it (Roxanne, 10 Dec: "the blue, purple, red ...
      // they are gonna be light, like transparent. They're just gonna sit on top of that texture"); a spot of no area
      // shows only its outline.
      const area = data.areaOfTile(row, column);
      const fill = area ? `color-mix(in srgb, ${area.colour}, #FFFFFF ${14 * nearness(row, column)}%)` : 'transparent';
      shapes.push(`<polygon points="${diamond(row, column)}" fill="${fill}" fill-opacity="${area ? 0.42 : 0}"` +
        ` stroke="rgba(255,255,255,${area ? 0.55 : 0.16})" stroke-width="1.2"${editing ? ` data-bt-tile="${row}-${column}" class="bt-tile"` : ''}/>`);
      if (brushTiles?.has(row + '-' + column)) {
        shapes.push(`<polygon points="${diamond(row, column)}" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="6 5" pointer-events="none"/>`);
      }
      // No player is shown on the opponent's side: we never place anyone there (Roxanne, 10 Dec).
      const player = area?.owner === 'opponent' ? null : data.playerAt(time, row, column);
      const [x, y] = centre(row, column);
      if (player) {
        // At a fixed size on screen whatever the map's size, shortened to its spot by fitMapNames once drawn (Roxanne,
        // 10 Dec: "I need to be able to read those things"); the full name on hover.
        const name = evenName(player.name);
        const words = mapWords(player.name).join(' ');
        names.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.35em" text-anchor="middle"` +
          ` data-full="${escapeForPage(name)}" data-words="${escapeForPage(words)}" data-player="${escapeForPage(String(player.id ?? ''))}" class="bt-spot-name${player.lead ? ' lead' : ''}"${area ? ` style="--area: ${area.colour}"` : ''}>` +
          `<title>${escapeForPage(name)}</title><tspan>${escapeForPage(name)}</tspan></text>`);
      }
    }
  }
  if (selected) {
    const [row, column] = selected.split('-').map(Number);
    shapes.push(`<polygon points="${diamond(row, column)}" fill="none" stroke="#FFFFFF" stroke-width="5" pointer-events="none"/>`);
  }
  // The castle's ground: a darker grey over the texture (Roxanne, 10 Dec), then the turrets on its four corners and the
  // castle in its middle, drawn from the back to the front so the nearer ones stand in front.
  const castleSize = CASTLE_LAST - CASTLE_FIRST + 1;
  shapes.push(`<polygon points="${diamond(CASTLE_FIRST, CASTLE_FIRST, castleSize)}" fill="rgba(16, 18, 32, 0.42)" pointer-events="none"/>`);
  // Each building stands inside its own spots and no further (Roxanne, 10 Dec: "they're not fitting in their spaces"):
  // the picture's base, as wide as the picture, fits inside the footprint's diamond (a round base touches its sides at
  // 0.71 of its width), centred on the footprint's middle. The castle is half the square's width: a symbol in the
  // middle (Roxanne, 10 Dec: "make the castle smaller too. It's just a symbol in the middle"). The turrets stay small enough that they never stand over
  // the spots behind them, where names go (Roxanne, 10 Dec: "let's not cover our tiles").
  const standing = (row: number, column: number, size: number, picture: string, heightToWidth: number, fit: number) => {
    const [x, y] = centre(row, column, size);
    const width = (mapView === 'grid' ? GRID_SIDE * 1.2 : CELL_WIDTH) * size * fit;
    const height = width * heightToWidth;
    // The base is drawn at the game's angle, so its middle sits half its own height above the picture's bottom; seen
    // from above the picture stands upright on the spot's middle, as a symbol.
    const bottom = mapView === 'game' ? y + width / TILE_WIDTH_TO_HEIGHT / 2 : y + height / 2;
    return { y, markup: `<image href="${imageUrl(picture)}" x="${(x - width / 2).toFixed(1)}" y="${(bottom - height).toFixed(1)}"` +
      ` width="${width.toFixed(1)}" height="${height.toFixed(1)}" pointer-events="none"/>` };
  };
  const buildings = TURRETS.map(([row, column]) => standing(row, column, 1, 'map/turret', 640 / 553, 0.55));
  buildings.push(standing(CASTLE_FIRST + 1, CASTLE_FIRST + 1, castleSize - 2, 'map/sunfire-castle', 1024 / 991, 0.5));
  for (const building of buildings.sort((left, right) => left.y - right.y)) shapes.push(building.markup);
  // An area's name on each side it holds (her, 3 Dec: one name in the middle of two sides is not a good place), on
  // the empty spot nearest the middle of its part of that side; the opponent's bigger.
  for (const area of data.areas) {
    // Nothing is written on the opponent's side, not even its name (Roxanne, 10 Dec: "we will never have anything there,
    // not even the two stupid opponent names").
    if (!area.label || area.owner === 'opponent') continue;
    const bySide = new Map<Side, [number, number][]>();
    for (const tile of area.tiles) {
      const [row, column] = tile.split('-').map(Number);
      const list = bySide.get(sideOf(row, column)) ?? [];
      list.push([row, column]);
      bySide.set(sideOf(row, column), list);
    }
    for (const part of Array.from(bySide.values())) {
      if (part.length < 3) continue;
      const middleRow = part.reduce((sum, one) => sum + one[0], 0) / part.length;
      const middleColumn = part.reduce((sum, one) => sum + one[1], 0) / part.length;
      const free = part.filter(([row, column]) => !data.playerAt(time, row, column));
      const [row, column] = (free.length ? free : part).slice().sort((left, right) =>
        Math.hypot(left[0] - middleRow, left[1] - middleColumn) - Math.hypot(right[0] - middleRow, right[1] - middleColumn))[0];
      const [x, y] = centre(row, column);
      const big = area.owner === 'opponent';
      names.push(`<text x="${x.toFixed(1)}" y="${(y + (big ? 15 : 10)).toFixed(1)}" text-anchor="middle" class="bt-area-tag${big ? ' theirs' : ''}">` +
        `${escapeForPage(area.label)}</text>`);
    }
  }
  // The map's area on the page is the same in every view (Roxanne, 11 Dec: "I don't want that map area to change"): as
  // wide and tall as the game's view. From above, the square map fits its height under the map's tools and sits in its
  // middle, the ground going on at its sides; zooming in fills the area with the map ("when we zoom in ... the thing
  // gets full").
  const areaWidth = CELL_WIDTH * SPOTS_PER_SIDE;
  const areaHeight = CELL_HEIGHT * SPOTS_PER_SIDE;
  const square = mapView === 'game' ? null : mapWidth();
  const toolsRoom = areaHeight * 0.085;
  // The same band of plain ground under the map as above it (Roxanne, 11 Dec: "one row above and below").
  const scale = square === null ? 1 : (areaHeight - toolsRoom * 2) / mapHeight();
  const left = square === null ? 0 : -(areaWidth / scale - square) / 2;
  const top = square === null ? 0 : -toolsRoom / scale;
  const width = areaWidth / scale;
  const height = areaHeight / scale;
  const view = `${left.toFixed(1)} ${top.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`;
  // The ground texture over the whole rectangle, outside the planned spots too (Roxanne, 10 Dec: "We are gonna have the
  // texture that I sent you over all of this ... in rectangle"); her picture is 2048 square, laid at half size.
  // The label behind a name: a light, slightly see-through box with crisp rounded corners and the name dark on it, so it
  // reads on every colour without dark patches over the map (Roxanne, 10 Dec: dark shades "look muddy ... like it's
  // dirty"). The box is the name's own box with room around it; blurring it and cutting the blur sharp again rounds its
  // corners.
  // Her texture does not join at its edges, so from above, where the area is taller than one copy of it, it is laid
  // once over the whole area instead of repeated (Roxanne, 11 Dec: "It has to be continuous").
  const groundSize = square === null ? 1024 : Math.max(width, height);
  const ground = `<defs><pattern id="bt-ground" patternUnits="userSpaceOnUse" x="${left.toFixed(1)}" y="${top.toFixed(1)}"` +
    ` width="${groundSize.toFixed(1)}" height="${groundSize.toFixed(1)}">` +
    `<image href="${imageUrl('map/ground-texture')}" width="${groundSize.toFixed(1)}" height="${groundSize.toFixed(1)}"/></pattern>` +
    `<filter id="bt-name-band" x="-0.14" y="-0.32" width="1.28" height="1.64"><feFlood flood-color="#F4F6FB" result="box"/>` +
    `<feGaussianBlur in="box" stdDeviation="2.4" result="soft"/>` +
    `<feComponentTransfer in="soft" result="rounded"><feFuncA type="linear" slope="3" intercept="-1.1"/></feComponentTransfer>` +
    `<feComponentTransfer in="rounded" result="label"><feFuncA type="linear" slope="0.9"/></feComponentTransfer>` +
    `<feMerge><feMergeNode in="label"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    `<rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" fill="url(#bt-ground)" pointer-events="none"/>`;
  return `<svg class="bt-castle-map${editing ? ' editing' : ''}${editing && !brushTiles ? ' players' : ''}" viewBox="${view}" data-pan-key="castle" data-base-view="${view}" xmlns="http://www.w3.org/2000/svg">` +
    ground + shapes.join('') + `<g pointer-events="none">${names.join('')}</g></svg>`;
}

// The map's tools while a draft is open: who sits where at the time picked, or the areas.
// The map's edit tools, as map editors lay them out (Roxanne, 11 Dec: "look like how a real interface looks"): what
// goes on the one toolbar row (Players | Areas, + Time), what goes under it (the areas' own tools), and the card that
// opens on the map next to the spot tapped (the player there, their nickname, Lead, Remove, Swap in).
interface MapTools { toolbar: string; below: string; card: string }

function mapTools(data: MapData, options: BattleMapOptions, time: number): MapTools {
  const mode = pageTabs('bt-map-mode', [['players', 'Players'], ['areas', 'Areas']], options.mode);
  if (options.mode === 'areas') {
    const chips = data.areas.map((area, index) => `<button type="button" class="work-choice${options.brush === area.id ? ' on' : ''}"` +
      ` data-bt="brush|map|${area.id}"><i class="bt-dot" style="background: ${area.colour}"></i>${escapeForPage(area.label || 'Area ' + (index + 1))}</button>`).join('');
    const picked = data.areas.find(area => area.id === options.brush);
    let edit = '<p class="bt-tool-word">Pick an area, then tap spots to add or take them off.</p>';
    if (picked) {
      const owner = picked.owner === 'opponent' ? `Opponent ${options.theirState ?? ''}`.trim() : picked.owner === 'ours' ? String(options.ourState) : picked.owner;
      const colourPick = 'colour:' + picked.id;
      const swatch = (colour: string) => `<i class="bt-dot" style="background: ${colour}"></i>`;
      edit = `<div class="bt-tool-line"><span class="bt-tool-word">Held by</span>${typedPick('owner|' + picked.id, owner, 'A state or an alliance')}` +
        `<span class="bt-pick-at"><button type="button" class="row-word" data-bt="pick|map|${colourPick}">${swatch(picked.colour)}Colour</button>` +
        (options.openPick === colourPick ? pickMenu('map', colourPick, [
          ...PICKABLE_COLOURS.map(([colour, word]) => ({ value: colour, label: word, icon: swatch(colour), on: colour === picked.picked })),
          ...(picked.picked ? [{ value: '', label: 'As it was', remove: true }] : [])]) : '') + '</span>' +
        `<button type="button" class="quiet-word remove" data-bt="unarea|map|${picked.id}"><span class="words">Delete area</span></button></div>` +
        `<div class="bt-tool-line">${SIDES.map(([side, word]) => `<button type="button" class="row-word" data-bt="side|map|${side}">${word}</button>`).join('')}</div>` +
        '<p class="bt-tool-word">Tap spots to add or take them off; a side adds all its spots.</p>';
    }
    return { toolbar: mode, below: `<div class="bt-map-tools"><div class="bt-tool-line">${chips}${addButton('area|map|', 'Area')}</div>${edit}</div>`, card: '' };
  }
  const minutes: number[] = [];
  for (let minute = BATTLE_START + 15; minute < BATTLE_END; minute += 15) if (!data.times.includes(minute)) minutes.push(minute);
  const addTime = `<span class="bt-pick-at"><button type="button" class="bt-add" data-bt="pick|map|time">+ Time</button>` +
    (options.openPick === 'time' ? pickMenu('map', 'time', minutes.map(minute => ({ value: String(minute), label: clock(minute) })), 'bt-time-menu') : '') + '</span>';
  let card = '';
  if (options.selectedSpot) {
    const [row, column] = options.selectedSpot.split('-').map(Number);
    const where = `${time}:${options.selectedSpot}`;
    const player = data.playerAt(time, row, column);
    // The spot's card (Roxanne, 11 Dec: "why do we have a pop-up thing if we still have to guess"): who is on the spot
    // at the time shown, with their picture and nickname; what can be done, each written as what it does: Lead on or
    // off, swap someone in, remove the name from the spot ("I need to be able to clear a name from a tile"). An empty
    // spot only offers to put a player on it. The cross closes it.
    const close = `<button type="button" class="quiet-word cancel bt-card-close" data-bt="unspot|map|" aria-label="Close">${CANCEL_ICON}</button>`;
    const search = (words: string) => `<label class="bt-card-row"><span class="bt-card-word">${words}</span>` +
      playerSearchField({ key: 'btspot|' + where, shown: null, placeholder: 'Search a player', label: words,
        className: 'bt-search', fieldClass: 'svs-field' }) + '</label>';
    card = `<div class="bt-spot-card" data-spot-card="${options.selectedSpot}">` + (player
      ? `<div class="bt-card-head"><span class="bt-card-pic">${pictureOf(player.avatar ?? null, player.name)}</span>` +
        `<span class="bt-card-who"><b class="bt-spot-who">${escapeForPage(player.name)}</b>` +
        nicknameMarkup(String(player.id ?? ''), true, 'bt-nick', false) + `</span>${close}</div>` +
        search('Swap in') +
        // Lead is ticked or not, as the site's other boxes you tick are (predictions.ts checkBox).
        `<div class="bt-card-row bt-card-acts"><button type="button" role="checkbox" aria-checked="${Boolean(player.lead)}" class="filter-check"` +
        ` data-bt="spotlead|map|${where}"><span class="check-box">${TICK}</span>Lead</button>` +
        `<button type="button" class="quiet-word remove" data-bt="spotempty|map|${where}">${CANCEL_ICON}<span class="words">Remove from spot</span></button></div>`
      : `<div class="bt-card-head"><span class="bt-card-who"><b class="bt-spot-who">Empty spot</b></span>${close}</div>` + search('Put a player')) +
      '</div>';
  }
  return { toolbar: mode + addTime, below: '', card };
}

// The rules' icons, drawn (her, 3 Dec: "a pin for location, the sunfire logo for battle rules or a battle
// logo, and something else for others, like global rules"); whoever makes them picks one.
// Location, battle and other are her own pictures (29 Dec 02:08).
const rulePicture = (name: string) => () => `<img class="bt-drawn bt-logo" src="${imageUrl('rules/' + name)}" alt="">`;
const RULE_ICONS: Record<string, () => string> = { location: rulePicture('location'), sunfire: sunfireLogo, battle: rulePicture('battle'),
  attack: () => ATTACK_PICTURE, defence: () => DEFENCE_PICTURE,
  global: rulePicture('other'), other: rulePicture('other'),
  // The Frostdragon Tyrant's own pictures (12 Dec): its Dragonite and its Escorts.
  dragonite: () => `<img class="bt-drawn bt-logo" src="${imageUrl('frostdragon-tyrant/dragonite-ore-large')}" alt="">`,
  escort: () => `<img class="bt-drawn bt-logo" src="${imageUrl('frostdragon-tyrant/frostdragon-escort')}" alt="">`,
  // The game's beast, for hunting (her, 12 Dec 14:53: "both Dragonite tiles and the beast").
  beast: () => `<img class="bt-drawn bt-logo" src="${imageUrl('festival/quest-beasts')}" alt="">` };
const RULE_ICON_WORDS: [string, string][] = [['location', 'Location'], ['sunfire', 'Sunfire Castle'], ['battle', 'Battle'],
  ['attack', 'Attack'], ['defence', 'Defence'], ['global', 'Global'], ['dragonite', 'Dragonite'], ['beast', 'Beast'], ['escort', 'Escort'], ['', 'No icon']];

interface RuleSection { key: string; order: number; icon: string; title: string; text: string }

function rulesOf(content: DraftContent): { theirs: number | null; sections: RuleSection[] } {
  const sections: RuleSection[] = [];
  for (const [key, raw] of Object.entries(content)) {
    if (!raw || !key.startsWith('section:')) continue;
    const value = object(raw);
    let title = String(value.title ?? ''), text = String(value.text ?? '');
    // A section kept as one paragraph of notes (the Tyrant instructions' first drafts, 12 Dec): its bold start is its
    // title and each sentence a line, so nothing written there is hidden.
    const notes = String(value.notes ?? '');
    if (!title && !text && notes) {
      const start = notes.match(/^\*\*(.+?)\.?\*\*\.?\s*/);
      title = start ? start[1] : '';
      text = notes.slice(start ? start[0].length : 0).split(/\n+/).flatMap(part => part.split(/(?<=\.)\s+(?=[A-Z*])/)).map(line => line.trim()).filter(Boolean).join('\n');
    }
    sections.push({ key, order: Number(value.order ?? value.start) || 0, icon: String(value.icon ?? ''), title, text });
  }
  const heading = object(content.heading);
  return { theirs: heading.theirs ? Number(heading.theirs) : null, sections: sections.sort((left, right) => left.order - right.order) };
}

// A new rules draft with nothing published before it: her Discord post's rules (23 May,
// her-pictures/svs/2026-05-23-rules-post-1060-vs-1175.png), for the president to change.
export function firstRulesEntries(): [string, unknown][] {
  return [
    ['section:' + newId(), { order: 0, icon: 'location', title: 'Location', text: '**1458 NORTH - <state> SOUTH**\n' +
      'Teleport issues must be handled by R4/R5.\nIf not resolved within **5 mins**, cities placed incorrectly **may be attacked**.' }],
    ['section:' + newId(), { order: 1, icon: 'battle', title: 'Battle', text: '**City and tile attacks allowed at all times.**\n' +
      '**RED** & **GREY** zone attacks are **forbidden** from 11 UTC until 15 mins after the castle is shielded.' }],
    ['section:' + newId(), { order: 2, icon: 'global', title: 'Other', text: 'Presidents may not use **CEASEFIRE** or **RANDOM TP**.\n' +
      '**Respect all players. No offensive or inappropriate language.**\n' +
      'Both states have access to all ministries except **Minister of Interior** and **Battle Titles** during events.' }]
  ];
}

export function ruleSectionEntry(content: DraftContent): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('section:') && value).map(([, value]) => Number(object(value).order) || 0);
  return ['section:' + newId(), { order: orders.length ? Math.max(...orders) + 1 : 0, icon: '', title: '', text: '' }];
}

export function areaEntry(content: DraftContent): [string, unknown] {
  const orders = Object.entries(content).filter(([key, value]) => key.startsWith('area:') && value).map(([, value]) => Number(object(value).order) || 0);
  return ['area:' + newId(), { order: orders.length ? Math.max(...orders) + 1 : 0, owner: '', tiles: [] }];
}

// Every spot of a side, outside the castle's square.
export function sideTiles(side: Side): string[] {
  const tiles: string[] = [];
  for (let row = 0; row < SPOTS_PER_SIDE; row++) {
    for (let column = 0; column < SPOTS_PER_SIDE; column++) if (!inCastle(row, column) && sideOf(row, column) === side) tiles.push(row + '-' + column);
  }
  return tiles;
}

function rulesMarkup(view: PartView, ourState: number, theirState: number | null, openPick: string | null): string {
  const bar = editBar(view, 'No rules yet.');
  const content = contentOf(view);
  // On a phone an editor's bar sits above the card; on a computer inside it, as the map's is inside the map (her, 28 Dec
  // 13:55: "it should be inside the card like it is for the map"). A player's word is always inside.
  const isAbove = view.canEdit && !view.loading && window.matchMedia('(max-width: 999px)').matches;
  const above = isAbove ? bar : '';
  const inside = isAbove ? '' : bar;
  if (!content) return `<div class="bt-rules-side">${above}${inside ? `<section class="bt-rules glass">${inside}</section>` : ''}</div>`;
  const editing = view.editing && Boolean(openDraftOf(view));
  const rules = rulesOf(content);
  const theirs = rules.theirs ?? theirState;
  const heading = `<h2 class="bt-rules-heading">SvS RULES <span><i class="ours">${ourState}</i><img class="bt-vs" src="${imageUrl('rules/vs')}" alt="vs">` +
    (editing ? `<input type="number" inputmode="numeric" class="svs-field bt-field bt-state" data-bt-field="rules|heading|theirs" value="${theirs ?? ''}" aria-label="Their state">`
      : `<i class="theirs">${theirs ?? '?'}</i>`) + '</span></h2>';
  const sections = ruleSectionsMarkup('rules', content, editing, openPick);
  return `<div class="bt-rules-side">${above}<section class="bt-rules glass">${inside}${heading}${sections}${editing ? addButton('section|rules|', 'Section') : ''}</section></div>`;
}

// The rules' items (icon, title, one point per line), shared by the SvS rules and the Tyrant instructions (her, 12 Dec).
export function ruleSectionsMarkup(part: BattlePart, content: DraftContent, editing: boolean, openPick: string | null): string {
  const rules = rulesOf(content);
  return rules.sections.map((section, at) => {
    if (editing) {
      // Up and down move the section (her, 4 Dec); the first has no up, the last no down.
      const moves = (at > 0 ? iconButton(`ruleup|${part}|${section.key}`, UP_ICON, 'Move up') : '') +
        (at < rules.sections.length - 1 ? iconButton(`ruledown|${part}|${section.key}`, DOWN_ICON, 'Move down') : '');
      const pick = 'icon:' + section.key;
      const menu = openPick === pick ? pickMenu(part, pick, RULE_ICON_WORDS.map(([value, word]) =>
        ({ value, label: word, icon: value ? RULE_ICONS[value]() : '', on: value === section.icon }))) : '';
      return `<section class="bt-rule-section editing"><h3><span class="bt-pick-at"><button type="button" class="bt-rule-icon bt-icon-pick"` +
        ` data-bt="pick|${part}|${pick}">${section.icon ? RULE_ICONS[section.icon]?.() ?? '' : '+'}</button>${menu}</span>` +
        `${textField(part, section.key, 'title', section.title, 'Title', 'bt-grow')}${moves}</h3>` +
        textArea(part, section.key, 'text', section.text, 'One rule per line, **bold**', Math.max(2, section.text.split('\n').length)) +
        `<button type="button" class="quiet-word remove" data-bt="unsection|${part}|${section.key}"><span class="words">Delete section</span></button></section>`;
    }
    const lines = section.text.split('\n').map(line => line.trim()).filter(Boolean);
    return `<section class="bt-rule-section"><h3>${section.icon ? `<span class="bt-rule-icon">${RULE_ICONS[section.icon]?.() ?? ''}</span>` : ''}` +
      `${escapeForPage(section.title)}</h3><ul>${lines.map(line => /^_.+_$/.test(line)
      // A line written _like this_ is a note in italics, without a bullet (her Discord posts' notes, 12 Dec).
      ? `<li class="bt-note-line">${richText(line.slice(1, -1))}</li>` : `<li>${richText(line)}</li>`).join('')}</ul></section>`;
  }).join('');
}

export interface BattleMapOptions {
  map: PartView;
  rules: PartView;
  ourState: number;
  theirState: number | null;
  allianceColour: (tag: string) => string | null;
  // The snapshot shown (a minute of the day), null for the one in force now, or the first.
  time: number | null;
  // Minute of the day now on the battle day, null on any other day.
  nowOfDay: number | null;
  mode: 'players' | 'areas';
  brush: string;
  selectedSpot: string | null;
  // Times added to the snapshots but with no change yet.
  extraTimes: number[];
  // The pop-up pick open, if any.
  openPick: string | null;
}

// The snapshot in force at a minute: the last change at or before it.
function snapshotAt(times: number[], minute: number): number {
  let found = times[0];
  for (const time of times) if (time <= minute) found = time;
  return found;
}

// The snapshot shown, for the page and for dragging on it.
export function shownTime(content: DraftContent, options: { time: number | null; nowOfDay: number | null; extraTimes: number[] }, editing: boolean): number {
  const data = mapOf(content, () => null, null);
  const times = Array.from(new Set([...data.times, ...(editing ? options.extraTimes : [])])).sort((left, right) => left - right);
  const now = options.nowOfDay !== null && options.nowOfDay >= BATTLE_START ? snapshotAt(times, options.nowOfDay) : null;
  return options.time !== null && times.includes(options.time) ? options.time : now ?? times[0];
}

// The map's own tools for anyone looking at it: the game's view or the view from above, side by side as the site's
// other two-way choices (Roxanne, 11 Dec: "I want a switch"), and Export, a picture of the map as it is shown, in the
// view shown, without any tool on it ("If I make an export from one view, that's what is gonna export").
function viewTools(): string {
  // The views as the site's tabs, the same element as Players | Areas, no box around them (Roxanne, 11 Dec: "Stop
  // adding boxes over boxes ... Use what we've already defined").
  const view = (value: MapView, word: string) => `<button type="button" class="info-tab" role="tab" aria-selected="${mapView === value}"` +
    ` data-bt="mapview|map|${value}">${word}</button>`;
  return `<div class="bt-view-tools"><div class="info-tabs bt-page-tabs" role="tablist" aria-label="View" style="--tab-color:${eventTypeColor('svs')}">` +
    view('game', 'Game view') + view('grid', 'From above') + '</div></div>';
}

// Export on every map: in the map's bottom-right corner, over the map (her, 12 Dec: "on all the maps it's gonna go in the
// bottom right corner. Make sure it's visible"). part: which map it exports.
export function exportCorner(part: string): string {
  return `<button type="button" class="row-word bt-export bt-export-corner" data-bt="export|${part}|">${EXPORT_ICON}<span>Export</span></button>`;
}

export const EXPORT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" fill="none"' +
  ' stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The properties a map's drawing takes from the site's styles; a picture of it carries them written on each element,
// since a picture is drawn without the site's styles.
export const DRAWN_STYLES = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linejoin', 'paint-order', 'opacity',
  'font-family', 'font-size', 'font-weight', 'font-stretch', 'letter-spacing', 'text-anchor', 'dominant-baseline', 'display', 'visibility'];

// A file turned into text a picture can carry (a data address).
export async function asDataAddress(address: string): Promise<string> {
  const response = await fetch(address);
  const blob = await response.blob();
  return await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

// The site's name font (Roboto, its common letters) carried in the picture, so the names look as on the site; the
// site serves its own fonts (public/fonts), so a picture never depends on Google Fonts (Roxanne, 11 Dec: "It's not
// acceptable to render with another font").
export async function nameFontRules(): Promise<string> {
  const font = await asDataAddress(`${import.meta.env.BASE_URL}fonts/roboto-latin-wdth-normal.woff2`);
  return `@font-face { font-family: 'Roboto'; font-style: normal; font-weight: 100 900; font-stretch: 75% 100%; src: url(${font}) format('woff2'); }`;
}

// A picture (PNG) of the map in the view shown, the whole map at the time shown, without tools, the spot picked or the
// edit outlines; saved, or offered to the phone's share menu (Discord among them).
export async function exportMap(options: BattleMapOptions): Promise<void> {
  const content = contentOf(options.map) ?? {};
  const data = mapOf(content, options.allianceColour, options.theirState, options.ourState);
  const shown = shownTime(content, options, false);
  // Drawn out of sight at a large size, so the names are fitted to it as on a big screen.
  const holder = document.createElement('div');
  holder.style.cssText = 'position: fixed; left: -20000px; top: 0; width: 2400px; pointer-events: none;';
  holder.innerHTML = mapSvg(data, shown, false, null, null);
  document.body.appendChild(holder);
  try {
    const drawn = holder.querySelector<SVGSVGElement>('svg.bt-castle-map');
    if (!drawn) return;
    drawn.removeAttribute('data-pan-key');
    drawn.style.cssText = 'width: 2400px; height: auto; max-height: none; border: none; border-radius: 0; box-shadow: none;';
    fitMapNames();
    const picture = drawn.cloneNode(true) as SVGSVGElement;
    const originals = Array.from(drawn.querySelectorAll<SVGElement>('*'));
    Array.from(picture.querySelectorAll<SVGElement>('*')).forEach((element, index) => {
      const computed = getComputedStyle(originals[index]);
      const style = DRAWN_STYLES.map(name => `${name}: ${computed.getPropertyValue(name)}`).join('; ');
      element.setAttribute('style', style + '; ' + (element.getAttribute('style') ?? ''));
    });
    for (const image of Array.from(picture.querySelectorAll('image'))) {
      const address = image.getAttribute('href');
      if (address && !address.startsWith('data:')) image.setAttribute('href', await asDataAddress(address));
    }
    const fonts = await nameFontRules();
    if (fonts) picture.insertAdjacentHTML('afterbegin', `<style>${fonts}</style>`);
    // The picture holds the map itself: from above, the square without the ground at its sides.
    const box = mapView === 'game' ? drawn.viewBox.baseVal : { width: mapWidth(), height: mapHeight() };
    if (mapView !== 'game') picture.setAttribute('viewBox', `0 0 ${mapWidth().toFixed(1)} ${mapHeight().toFixed(1)}`);
    const width = 2400;
    const height = Math.round(width * box.height / box.width);
    picture.setAttribute('width', String(width));
    picture.setAttribute('height', String(height));
    picture.setAttribute('style', '');
    const text = new XMLSerializer().serializeToString(picture);
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('The map could not be drawn as a picture.'));
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const name = `SvS map ${mapView === 'grid' ? 'from above' : 'game view'} ${clock(shown).replace(':', '')}.png`;
    await savePicture(blob, name);
  } finally {
    holder.remove();
  }
}

// Event > Rules (her, 3 Dec: the page is named Rules, "and the location is there too for now"): the SvS rules
// on the left, the map on the right, always there, empty until one is published.
export function battleMapPage(options: BattleMapOptions): string {
  const rules = rulesMarkup(options.rules, options.ourState, options.theirState, options.openPick);
  const bar = editBar(options.map, '');
  const content = contentOf(options.map) ?? {};
  const editing = options.map.editing && Boolean(openDraftOf(options.map));
  const data = mapOf(content, options.allianceColour, options.theirState, options.ourState);
  const times = Array.from(new Set([...data.times, ...(editing ? options.extraTimes : [])])).sort((left, right) => left - right);
  const now = options.nowOfDay !== null && options.nowOfDay >= BATTLE_START ? snapshotAt(times, options.nowOfDay) : null;
  const shown = shownTime(content, options, editing);
  const snapshots = times.length > 1 || editing ? '<div class="bt-snapshots">' + times.map(time => {
    const kind = now === null ? '' : time < now ? ' past' : time === now ? ' now' : ' next';
    return `<button type="button" class="bt-snapshot${kind}${time === shown ? ' on' : ''}" data-bt="time|map|${time}">${clock(time)}</button>`;
  }).join('') + '</div>' : '';
  const brushTiles = editing && options.mode === 'areas' ? new Set(data.areas.find(area => area.id === options.brush)?.tiles ?? []) : null;
  const tools = editing ? mapTools(data, options, shown) : null;
  // On a phone the areas' tools go inside the frame, after the toolbar (battle-map.css).
  const onPhone = window.matchMedia('(max-width: 999px)').matches;
  // One row above the map, as wide as the map: the draft, the edit tools, the times, and the draft's actions at its end.
  // The map's tools float inside the map, in its top corners where there are no tiles, as map apps do (Roxanne,
  // 11 Dec: the map has to fit, with no dead rows above it): the draft and the tools top-left, its actions top-right.
  return `<div class="work-page bt-page bt-map-page">${rules}<section class="bt-map">` +
    `${onPhone ? '' : tools?.below ?? ''}<div class="bt-map-frame">` +
    `${mapSvg(data, shown, editing, editing && options.mode === 'players' ? options.selectedSpot : null, brushTiles)}` +
    `<div class="bt-map-toolbar">${tools?.toolbar ?? ''}${snapshots}${viewTools()}${bar}</div>${onPhone ? tools?.below ?? '' : ''}${tools?.card ?? ''}${exportCorner('map')}</div>` +
    '</section></div>';
}

// A map's picture handed over: a phone offers its share menu; a computer saves the file. Used by every map's Export.
export async function savePicture(blob: Blob, name: string): Promise<void> {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file] }); return; } catch { /* closed without sharing: save it instead */ }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}
