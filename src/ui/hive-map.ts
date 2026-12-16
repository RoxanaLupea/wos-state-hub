// The Hive map (her, 15 Dec 13:15-13:43, notes/pages/map.md): the whole state, 1200 by 1200 tiles, drawn as the game
// draws it, a diamond with tile 0,0 at the bottom point and the tiles at the game's angle (1.56 wide to 1 high). It
// moves like any map (map-pan-zoom.ts) and opens on the alliance's area: where most of its members' cities are. It
// shows the current positions from the game data, Sunfire Castle, and the items placed from the panel (map_elements).
import './hive-map.css';
import { escapeForPage } from './escape.ts';
import { TILE_WIDTH_TO_HEIGHT } from './battle-map.ts';
import { centreMapView, startMapViewAt } from './map-pan-zoom.ts';

// How wide a tile is on the screen when the map opens, CSS pixels (her screenshot, 16 Dec 14:02).
const OPENING_TILE_PIXELS = 76;
import { imageUrl } from './event-icon.ts';
import { type PlacedElement, readMapElements, placeMapElement, moveMapElement, removeMapElement, setMapElementAlliance } from '../data/map-elements.ts';

export interface MapCity { id: string; name: string; tag: string; x: number; y: number }

const SIDE = 1200;
const HALF_WIDTH = TILE_WIDTH_TO_HEIGHT / 2, HALF_HEIGHT = 0.5;
// A tile's corner on the drawing: x to the upper right, y to the upper left.
const at = (x: number, y: number) => [(x - y) * HALF_WIDTH, -(x + y) * HALF_HEIGHT];
const corners = (x: number, y: number, size: number) =>
  [at(x, y), at(x + size, y), at(x + size, y + size), at(x, y + size)].map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');
const MAP_KEY = 'hive-map';
// One copy of her ice field (1190 x 2576): in her screenshots at the same size a tile is about 115 pixels across.
const GROUND_W = +(1190 / 115 * TILE_WIDTH_TO_HEIGHT).toFixed(3), GROUND_H = +(GROUND_W * 2576 / 1190).toFixed(3);
// One copy of the castle zones' ground: about 30 tiles across, so its patches are a few tiles wide as in her
// screenshots of the red zone (her, 15:43: the pattern was too dense at the SvS castle map's 10 tiles).
const CASTLE_GROUND = +(30 * TILE_WIDTH_TO_HEIGHT).toFixed(3);
const BASE = { x: -SIDE * HALF_WIDTH, y: -SIDE, width: SIDE * TILE_WIDTH_TO_HEIGHT, height: SIDE };

// The items to place (her, 15 Dec 15:32): one entry per category; picking a category shows which ones it holds, and
// picking one of those places it. Her pictures (public/images/map); sizes in tiles as she gave them. Forts are left
// out until their size is known.
interface PlaceOption { kind: string; picture: string; label: string; size: number; allianceId?: string; map: string }
interface Category { id: string; label: string; picture: string; options: PlaceOption[] }
// A banner belongs to an alliance: one option per alliance she sent a banner for. Saved as kind 'banner' with the alliance.
const BANNER_PICTURES: Record<string, string> = { dvl: 'map/banner-dvl-yellow', 'dvl-academy': 'map/banner-dvl-red', gal: 'map/banner-gal' };
// Resources and facilities are the same for every alliance; banners, HQs and traps are one per alliance, the viewer's
// own family at the top (her, 16:21), built from the site's alliances on each draw.
const FIXED_CATEGORIES: Category[] = [
  { id: 'resources', label: 'Alliance resources', picture: 'map/alliance-coal-mine', options: [
    { kind: 'alliance-coal-mine', picture: 'map/alliance-coal-mine', label: 'Coal', size: 2, map: 'both' },
    { kind: 'alliance-woodmill', picture: 'map/alliance-woodmill', label: 'Wood', size: 2, map: 'both' },
    { kind: 'alliance-farm', picture: 'map/alliance-farm', label: 'Food', size: 2, map: 'both' },
    { kind: 'alliance-iron-mine', picture: 'map/alliance-iron-mine', label: 'Iron', size: 2, map: 'both' }
  ] },
  { id: 'facilities', label: 'Facilities', picture: 'map/facility-1',
    options: [1, 2, 3, 4].map(level => ({ kind: `facility-${level}`, picture: `map/facility-${level}`, label: `Lv. ${level}`, size: 3, map: 'both' })) }
];
// A facility's type (her, 16:21: "we also want to set the type"), the ones in her notes on a complete set; saved with
// its level as 'facility-<level>:<type>'.
const FACILITY_TYPES = ['Construction', 'Tech', 'Defense', 'Weapons', 'Training', 'Expedition', 'Production', 'Gathering'];
let facilityType = '';
function categories(): Category[] {
  const list = hooks?.alliances ?? [];
  const perAlliance = (id: string, label: string, kind: string, size: number, picture: (allianceId: string) => string, cover: string): Category => ({
    id, label, picture: cover,
    options: list.map(one => ({ kind, picture: picture(one.id), label: one.tag, size, allianceId: one.id, map: 'current' }))
  });
  return [
    perAlliance('banners', 'Banners', 'banner', 1, id => BANNER_PICTURES[id] ?? '', 'map/banner-dvl-yellow'),
    // HQs (her, 15 Dec 15:52): 3x3, two per alliance; the territory is 15x15, 6 tiles on each side (DVL's HQ at X:186
    // Y:724 holds X:180 Y:718 at its bottom corner). Her HQ picture (16:04).
    // One HQ and one bear trap, not one per alliance (her, 19:07): dragged onto the map, they take the alliance whose
    // territory they stand on, or ask.
    { id: 'hqs', label: 'Alliance HQ', picture: 'map/hq', options: [{ kind: 'hq', picture: 'map/hq', label: 'HQ', size: 3, map: 'current' }] },
    // Bear traps (her picture, 16:05): 3x3, no territory (her, 15 Dec 13:20).
    { id: 'traps', label: 'Bear trap', picture: 'map/bear-trap', options: [{ kind: 'bear-trap', picture: 'map/bear-trap', label: 'Bear trap', size: 3, map: 'current' }] },
    ...FIXED_CATEGORIES
  ];
}
const baseKind = (kind: string) => kind.split(':')[0];
const optionOf = (item: PlacedElement): PlaceOption | undefined => categories().flatMap(one => one.options)
  .find(one => one.kind === baseKind(item.kind) && (!one.allianceId || one.allianceId === item.allianceId));
const labelOf = (item: PlacedElement): string => {
  if (item.kind === 'hq' || item.kind === 'bear-trap') {
    const tag = hooks?.alliances.find(one => one.id === item.allianceId)?.tag;
    return `${tag ?? 'No alliance yet'} ${item.kind === 'hq' ? 'HQ' : 'bear trap'}`;
  }
  const type = item.kind.split(':')[1];
  return (optionOf(item)?.label ?? item.kind) + (type ? ` ${type}` : '') + (item.kind === 'hq' ? ' HQ' : item.kind === 'bear-trap' ? ' bear trap' : '');
};
const pictureOf = (item: PlacedElement): string => item.kind === 'banner' ? BANNER_PICTURES[item.allianceId ?? ''] ?? '' : `map/${baseKind(item.kind)}`;
// A banner's territory: 7x7 centred on it; a facility's no-teleport area: 15x15 with the facility in the middle.
const BANNER_REACH = 3;
const HQ_REACH = 6;
const FACILITY_REACH = 6;

// What the page needs from the rest of the site, given on every draw.
export interface HiveHooks {
  stateNumber: number;
  redraw: () => void;
  // Whether the signed-in person may place, move or remove an item of this alliance (null: no alliance).
  canPlace: (allianceId: string | null) => boolean;
  allianceColour: (allianceId: string) => string;
  // The tags of the viewer's alliance family: their castles are drawn as allies.
  allyTags: string[];
  // The alliances an item can belong to, the viewer's family first.
  alliances: { id: string; tag: string }[];
  // Every alliance in the site's order (main alliances, then academies), for choosing whose an HQ or a trap is.
  pickList: { id: string; tag: string; name: string }[];
}
let hooks: HiveHooks | null = null;
let placed: PlacedElement[] | null = null;
let placedAsked = false;
let openCategory = '';
let chosen: PlaceOption | null = null;
let selectedId = '';
// A city selected on the map (its id), as its whole 2x2 (her, 18:00).
let selectedCity = '';
// A tile picked on the map before choosing what goes there (her, 16:15: click selects a 1x1 square, then a building).
let pickedTile: [number, number] | null = null;
let problem = '';
const SIDE_KEY = 'hiveControlsRight';
// Two views (her, 15 Dec 16:15): Now, the castles where they are in the game; Plan, where the territory is rebuilt.
// Banners, HQs and traps belong to the view they are placed on; resources and facilities ('both') show on both.
const VIEW_KEY = 'hiveView';
function viewIsPlan(): boolean {
  try { return window.localStorage.getItem(VIEW_KEY) === 'plan'; } catch { return false; }
}
const inThisView = (item: PlacedElement) => item.map === 'both' || item.map === (viewIsPlan() ? 'plan' : 'current');
function controlsRight(): boolean {
  try { return window.localStorage.getItem(SIDE_KEY) === 'yes'; } catch { return false; }
}

// Sunfire Castle as the game has it (her screenshots, 15 Dec 15:19; bottom corners): the castle at X:597 Y:597, the
// Southwing Turret at X:594 Y:594, the red zone (Relic) from X:586 Y:586, the grey area (Ruins) out to X:554 Y:554,
// where it fades into the lighter ground. All of it centred on the state's middle, so the other turrets and the far
// corners mirror these.
const CASTLE = { x: 597, y: 597, size: 6 };
// Turrets are 2x2 (her, 15:22); the others mirror the Southwing Turret around the middle.
const TURRET_SIZE = 2;
const TURRETS = [[594, 594], [594, 604], [604, 594], [604, 604]];
const CASTLE_SQUARE = { x: 594, y: 594, size: 12 };
const RED_ZONE = { x: 586, y: 586, size: 28 };
const RUINS = { x: 554, y: 554, size: 92 };
// Where each picture's base is (measured from the pictures): the middle of its widest row, which is the middle line of
// the base's diamond, and that row's width, as parts of the picture's width and height; then height / width.
const BASES: Record<string, [number, number, number, number]> = {
  'banner-dvl-yellow': [0.524, 0.837, 0.827, 1.634], 'banner-dvl-red': [0.533, 0.836, 0.831, 1.637],
  'banner-gal': [0.523, 0.837, 0.827, 1.636], hq: [0.505, 0.605, 0.920, 0.969], 'bear-trap': [0.515, 0.615, 0.970, 0.969],
  'alliance-coal-mine': [0.498, 0.603, 0.997, 0.808], 'alliance-woodmill': [0.506, 0.636, 0.984, 0.870],
  'alliance-farm': [0.500, 0.636, 0.972, 0.861], 'alliance-iron-mine': [0.506, 0.602, 0.931, 0.753],
  'facility-1': [0.502, 0.590, 0.977, 0.767], 'facility-2': [0.500, 0.633, 0.981, 0.861],
  'facility-3': [0.495, 0.670, 0.986, 0.963], 'facility-4': [0.499, 0.658, 0.998, 0.941],
  'castle-ally': [0.498, 0.758, 0.991, 1.317], 'castle-other': [0.495, 0.733, 0.988, 1.192]
};
// How much of its tiles' width a picture's base covers: a building's base sits just inside its tiles, so they show
// round it; its towers may rise above (her, 17:20: "when we place it we place the base"). A banner's stand is smaller,
// as in the game; a city small as in the game, its name under it.
// The bear trap and the HQ as she placed them with the sliders (her, 15 Dec 17:44: bear-trap 0.620 0.615 0.515;
// 18:55: hq 0.560 0.605 0.505). (her, 15 Dec 17:15: no element
// overflows its squares).
const baseFit = (picture: string) => picture.startsWith('map/banner') ? 0.42 : picture.startsWith('map/castle') ? 0.3 : picture === 'map/bear-trap' ? 0.62 : picture === 'map/hq' ? 0.56 : 0.9;

// The box a picture is drawn in so that its base sits in the middle of its tiles.
// Her own placing of a picture in its tiles (her, 17:33: "a way for me to place it in the 3x3"): size, up/down and
// left/right from the sliders, kept in this browser only until she sends the numbers and they go into BASES.
const TRY_KEY = 'hivePictureTry';
function tried(): Record<string, [number, number, number]> {
  try { return JSON.parse(window.localStorage.getItem(TRY_KEY) ?? '{}') as Record<string, [number, number, number]>; } catch { return {}; }
}
function settingsOf(picture: string): [number, number, number] {
  const name = picture.replace('map/', '');
  const [baseX, baseY] = BASES[name] ?? [0.5, 0.75];
  return tried()[name] ?? [baseFit(picture), baseY, baseX];
}

function onItsBase(picture: string, x: number, y: number, size: number): string {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  const [, , baseWidth, heightToWidth] = BASES[picture.replace('map/', '')] ?? [0.5, 0.75, 1, 1];
  const [fit, baseY, baseX] = settingsOf(picture);
  const width = size * TILE_WIDTH_TO_HEIGHT * fit / baseWidth, height = width * heightToWidth;
  return `x="${(middleX - baseX * width).toFixed(2)}" y="${(middleY - baseY * height).toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}"`;
}

// A picture standing on its footprint as on the castle map: its base fits the footprint's diamond, centred on it.
function standing(x: number, y: number, size: number, picture: string, heightToWidth: number, fit: number): { depth: number; markup: string } {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  const width = size * TILE_WIDTH_TO_HEIGHT * fit, height = width * heightToWidth;
  const bottom = middleY + width / TILE_WIDTH_TO_HEIGHT / 2;
  return { depth: middleY, markup: `<image href="${imageUrl(picture)}" x="${(middleX - width / 2).toFixed(2)}" y="${(bottom - height).toFixed(2)}"` +
    ` width="${width.toFixed(2)}" height="${height.toFixed(2)}" pointer-events="none"/>` };
}
function castleMarkup(): string {
  const buildings = TURRETS.map(([x, y]) => standing(x, y, TURRET_SIZE, 'map/turret', 640 / 553, 0.9));
  buildings.push(standing(CASTLE.x, CASTLE.y, CASTLE.size, 'map/sunfire-castle', 1024 / 991, 0.9));
  // From the back (top of the map) to the front, so the nearer ones stand in front.
  // The grey area darkens the ground and fades out at its edge; the red zone is red over it with a hard edge; the
  // square between the turrets is the darkest.
  // Her darker ground (the SvS castle map's texture, made to repeat without seams: castle-ground.webp) under the castle
  // zones, as the game draws them (her, 15 Dec 15:37: "use the texture you had for the castle area"). The grey area
  // (Ruins) fades into the ice at its edge; the red zone is the same ground under a red glass, deeper red towards its
  // edge, with a crisp red line; the square between the turrets is the darkest.
  const ring = `M${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}Z M${corners(CASTLE_SQUARE.x, CASTLE_SQUARE.y, CASTLE_SQUARE.size)}Z`;
  return `<defs><pattern id="hm-castle-ground" patternUnits="userSpaceOnUse" width="${CASTLE_GROUND}" height="${CASTLE_GROUND}">` +
    `<image href="${imageUrl('map/castle-ground')}" width="${CASTLE_GROUND + 0.05}" height="${CASTLE_GROUND + 0.05}" preserveAspectRatio="none"/></pattern>` +
    `<filter id="hm-fade" x="-0.2" y="-0.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="3"/></filter>` +
    `<mask id="hm-ruins-fade" maskUnits="userSpaceOnUse" x="${BASE.x}" y="${BASE.y}" width="${BASE.width}" height="${BASE.height}">` +
    `<polygon fill="#FFFFFF" points="${corners(RUINS.x + 2, RUINS.y + 2, RUINS.size - 4)}" filter="url(#hm-fade)"/></mask>` +
    `<clipPath id="hm-red-ring"><path fill-rule="evenodd" clip-rule="evenodd" d="${ring}"/></clipPath>` +
    `<filter id="hm-red-glow" x="-0.1" y="-0.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="1.6"/></filter>` +
    `<filter id="hm-glow" x="-0.5" y="-0.5" width="2" height="2"><feGaussianBlur stdDeviation="0.09" result="soft"/>` +
    `<feMerge><feMergeNode in="soft"/><feMergeNode in="soft"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    `<polygon fill="url(#hm-castle-ground)" points="${corners(RUINS.x, RUINS.y, RUINS.size)}" mask="url(#hm-ruins-fade)" pointer-events="none"/>` +
    `<path class="hm-red-zone" fill-rule="evenodd" d="${ring}"/>` +
    `<polygon class="hm-red-glow" points="${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}" clip-path="url(#hm-red-ring)" filter="url(#hm-red-glow)"/>` +
    `<polygon class="hm-red-edge" points="${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}"/>` +
    `<polygon class="hm-castle-ground" points="${corners(CASTLE_SQUARE.x, CASTLE_SQUARE.y, CASTLE_SQUARE.size)}"/>` +
    buildings.sort((a, b) => a.depth - b.depth).map(one => one.markup).join('');
}

// A chosen tile as the game marks it (her, 16:30): a soft glowing light-blue diamond with a fainter second edge just
// outside it; the tile under the pointer the same in a quiet grey.
// What is selected shows as its ground, under its picture, in light blue with a crisp edge, never a shine over it (her,
// 19:07: "instead of just being the land under it").
function selectedGround(x: number, y: number, size: number): string {
  return `<polygon class="hm-selected-ground" points="${corners(x, y, size)}"/>`;
}
function glowTile(x: number, y: number, size: number, kind: 'chosen' | 'hover'): string {
  const out = 0.1;
  return `<g class="hm-glow ${kind}"><polygon class="hm-glow-fill" points="${corners(x, y, size)}"/>` +
    `<polygon class="hm-glow-outer" points="${corners(x - out, y - out, size + out * 2)}"/>` +
    `<polygon class="hm-glow-edge" points="${corners(x, y, size)}" filter="url(#hm-glow)"/></g>`;
}

// Who holds each tile: territory starts at the HQs and spreads through the banners; each tile goes to whoever claimed it
// first.
function territoryOwners(items: PlacedElement[]): Map<string, string> {
  const ordered = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const owner = new Map<string, string>();
  const claims = [...ordered.filter(one => one.kind === 'hq'), ...ordered.filter(one => one.kind === 'banner')].filter(one => one.allianceId);
  for (const claim of claims) {
    const [fromX, fromY, side] = claim.kind === 'hq' ? [claim.x - HQ_REACH, claim.y - HQ_REACH, 3 + HQ_REACH * 2]
      : [claim.x - BANNER_REACH, claim.y - BANNER_REACH, 1 + BANNER_REACH * 2];
    for (let x = fromX; x < fromX + side; x++) {
      for (let y = fromY; y < fromY + side; y++) {
        if (x < 0 || y < 0 || x >= SIDE || y >= SIDE || owner.has(`${x},${y}`)) continue;
        owner.set(`${x},${y}`, claim.allianceId as string);
      }
    }
  }
  return owner;
}

// Our own alliances are blue, as everyone sees theirs in the game; every other alliance keeps its own colour (her, 17:48).
const OWN_BLUE = '#4FA3FF';
function colourFor(allianceId: string): string {
  const tag = hooks?.alliances.find(one => one.id === allianceId)?.tag;
  if (tag && hooks?.allyTags.includes(tag)) return OWN_BLUE;
  return hooks?.allianceColour(allianceId) ?? '#8C96A8';
}

// The edge of each alliance's territory, as the game draws it (her in-game pictures, 15 Dec 17:37): a light dashed line
// along the outside of the zone, the inside only faintly tinted.
function territoryEdges(owner: Map<string, string>, colour?: string): string {
  const lines: string[] = [];
  owner.forEach((allianceId, tile) => {
    const [x, y] = tile.split(',').map(Number);
    const sides: [number, number, [number, number], [number, number]][] = [
      [x - 1, y, [x, y], [x, y + 1]], [x + 1, y, [x + 1, y], [x + 1, y + 1]],
      [x, y - 1, [x, y], [x + 1, y]], [x, y + 1, [x, y + 1], [x + 1, y + 1]]];
    sides.forEach(([nx, ny, from, to]) => {
      if (owner.get(`${nx},${ny}`) === allianceId) return;
      const [x1, y1] = at(...from), [x2, y2] = at(...to);
      lines.push(`<line class="hm-territory-edge" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"` +
        ` style="--tag-colour: ${colour ?? colourFor(allianceId) ?? '#8C96A8'}"/>`);
    });
  });
  return lines.join('');
}

// The placed items: banners' territory first (each tile to the banner placed first), facilities' dark areas, then
// every picture standing on its tiles, from the back to the front.
function placedMarkup(items: PlacedElement[]): string {
  const ordered = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const owner = territoryOwners(items);
  const territory = Array.from(owner.entries()).map(([tile, allianceId]) => {
    const [x, y] = tile.split(',').map(Number);
    return `<polygon class="hm-territory" points="${corners(x, y, 1)}" style="--tag-colour: ${colourFor(allianceId) ?? '#8C96A8'}"/>`;
  }).join('') + territoryEdges(owner);
  const areas = ordered.filter(one => one.kind.startsWith('facility-')).map(one =>
    `<polygon class="hm-no-teleport" points="${corners(one.x - FACILITY_REACH, one.y - FACILITY_REACH, 3 + FACILITY_REACH * 2)}"/>`).join('');
  const pictures = ordered.map(one => {
    const size = optionOf(one)?.size ?? 1;
    const [, middleY] = at(one.x + size / 2, one.y + size / 2);
    // Every picture's base stays inside its own tiles (her, 17:15: "no element will overflow their squares").
    const box = onItsBase(pictureOf(one), one.x, one.y, size);
    const outline = '';
    if (!pictureOf(one)) {
      return { depth: middleY, markup: `<polygon class="hm-hq" data-placed="${escapeForPage(one.id)}" points="${corners(one.x, one.y, size)}"` +
        ` style="--tag-colour: ${colourFor(one.allianceId ?? '') ?? '#8C96A8'}"><title>${escapeForPage(labelOf(one))} · X:${one.x} Y:${one.y}</title></polygon>` + outline };
    }
    // Every element's tiles are marked under its picture (her, 17:15: "i should see the edges of the 3x3"; 17:44: "this
    // goes for all the elements").
    // An element that is not selected shows no square (her, 18:03).
    const footprint = '';
    return { depth: middleY, markup: footprint + outline + `<image class="hm-placed" data-placed="${escapeForPage(one.id)}" href="${imageUrl(pictureOf(one))}"` +
      ` ${box} preserveAspectRatio="xMidYMid meet"><title>${escapeForPage(labelOf(one))} · X:${one.x} Y:${one.y}</title></image>` };
  }).sort((a, b) => a.depth - b.depth).map(one => one.markup).join('');
  // Territory shows while a banner or an HQ is chosen, carried, selected or being given its alliance (her, 17:46, 19:07).
  const selectedItem = items.find(one => one.id === selectedId);
  const claims = (kind?: string) => kind === 'banner' || kind === 'hq';
  const territoryView = claims(chosen?.kind) || claims(carrying?.kind) || claims(selectedItem?.kind) || !!pickingFor;
  const city = shownCities.find(one => one.id === selectedCity);
  const ground = selectedItem ? selectedGround(selectedItem.x, selectedItem.y, optionOf(selectedItem)?.size ?? 1)
    : city ? selectedGround(city.x, city.y, 2) : pickedTile ? selectedGround(pickedTile[0], pickedTile[1], 1) : '';
  return (territoryView ? territory : '') + areas + ground + pictures;
}

// An item's picture in the column.
function pictureMarkup(picture: string, allianceId?: string): string {
  if (picture) return `<img src="${imageUrl(picture)}" alt="" draggable="false">`;
  const colour = colourFor(allianceId ?? '') ?? '#8C96A8';
  return `<svg class="hm-tile-picture" viewBox="-1.3 -1.1 2.6 1.6" aria-hidden="true"><polygon points="0,0.4 1.17,-0.35 0,-1.1 -1.17,-0.35" fill="${colour}" fill-opacity="0.85" stroke="rgba(0,0,0,0.5)" stroke-width="0.04"/></svg>`;
}

// Now and Plan sit on the map's corner, not in the column: the column holds only the elements (her, 16:24).
function viewsMarkup(): string {
  return `<div class="hm-views"><button type="button" class="hm-view${viewIsPlan() ? '' : ' open'}" data-hm-action="view-now">Now</button>` +
    `<button type="button" class="hm-view${viewIsPlan() ? ' open' : ''}" data-hm-action="view-plan">Plan</button></div>`;
}

// Her sliders for placing a picture in its tiles (17:33).
function fittingMarkup(picture: string): string {
  if (!picture || !BASES[picture.replace('map/', '')]) return '';
  const [fit, baseY, baseX] = settingsOf(picture);
  const slider = (name: string, label: string, value: number, min: number, max: number) =>
    `<label class="hm-fit-row">${label}<input type="range" class="hm-fit" data-fit="${name}" min="${min}" max="${max}" step="0.005" value="${value}"></label>`;
  return `<div class="hm-fitting">${slider('size', 'Size', fit, 0.2, 1.4)}${slider('up', 'Up / down', 1.2 - baseY, 0.2, 0.9)}` +
    `${slider('side', 'Left / right', 1 - baseX, 0.2, 0.8)}<code class="hm-fit-numbers">${picture.replace('map/', '')} ${fit.toFixed(3)} ${baseY.toFixed(3)} ${baseX.toFixed(3)}</code>` +
    `<button type="button" class="edit-button" data-hm-action="copy-fit"><span><span class="words">Copy</span></span></button></div>`;
}

// What the X and Y boxes do (her, 19:07: one line, plain boxes, X then Enter, Y then Enter): with an element chosen they
// place it there; with a placed element selected they move it there; otherwise they go to that tile and select it.
function coordinatesAction(): 'place' | 'move' | 'go' {
  if (chosen) return 'place';
  if (selectedId && (hooks?.canPlace(placed?.find(one => one.id === selectedId)?.allianceId ?? null) ?? false)) return 'move';
  return 'go';
}
let typedX = '';
let typedY = '';

function panelMarkup(): string {
  // The categories down the side. A category with one element (HQ, bear trap) is that element: tap it, or drag it onto
  // the map. The others open their choices beside them, two per row (her, 17:04).
  const list = categories().map(category => {
    const single = category.options.length === 1;
    const isChosen = (one: PlaceOption) => chosen?.kind === one.kind && chosen?.allianceId === one.allianceId;
    const allowed = (one: PlaceOption) => hooks?.canPlace(one.allianceId ?? null) ?? false;
    const head = single
      ? `<button type="button" class="hm-element${isChosen(category.options[0]) ? ' open' : ''}" data-hm-pick="${category.id}:0"` +
        `${allowed(category.options[0]) ? '' : ' disabled'} title="${escapeForPage(category.label)}">` +
        `${pictureMarkup(category.picture)}<small>${escapeForPage(category.label)}</small></button>`
      : `<button type="button" class="hm-element${category.id === openCategory ? ' open' : ''}" data-hm-category="${category.id}" title="${escapeForPage(category.label)}">` +
        `${pictureMarkup(category.picture)}<small>${escapeForPage(category.label)}</small></button>`;
    if (single || category.id !== openCategory) return head;
    const types = category.id === 'facilities' ? `<select class="hm-type" aria-label="Facility type"><option value="">Type</option>` +
      FACILITY_TYPES.map(one => `<option${one === facilityType ? ' selected' : ''}>${one}</option>`).join('') + '</select>' : '';
    const options = category.options.map((one, index) =>
      `<button type="button" class="hm-option${isChosen(one) ? ' open' : ''}" data-hm-pick="${category.id}:${index}"${allowed(one) ? '' : ' disabled'}` +
      ` title="${escapeForPage(one.label)} · ${one.size}×${one.size}">${pictureMarkup(one.picture, one.allianceId)}` +
      `<small>${escapeForPage(one.label)}</small></button>`).join('');
    return `<div class="hm-group">${head}<div class="hm-flyout">${types}<div class="hm-options">${options}</div></div></div>`;
  }).join('');
  const action = coordinatesAction();
  const coordinates = `<div class="hm-coordinates"><span class="hm-coordinates-what">${action === 'place' ? 'Place at' : action === 'move' ? 'Move to' : 'Go to'}</span>` +
    `<input type="text" inputmode="numeric" maxlength="4" class="hm-x text-input" placeholder="X" value="${escapeForPage(typedX)}" aria-label="X">` +
    `<input type="text" inputmode="numeric" maxlength="4" class="hm-y text-input" placeholder="Y" value="${escapeForPage(typedY)}" aria-label="Y"></div>`;
  const item = placed?.find(one => one.id === selectedId);
  const city = shownCities.find(one => one.id === selectedCity);
  const takesAlliance = item && (item.kind === 'hq' || item.kind === 'bear-trap');
  const selected = item ? `<div class="hm-selected-item">${pictureMarkup(pictureOf(item), item.allianceId ?? undefined)}<span>${escapeForPage(labelOf(item))}</span>` +
      `<small>X:${item.x} Y:${item.y}</small></div>` +
      (hooks?.canPlace(item.allianceId) ? (takesAlliance ? '<button type="button" class="hm-text-button" data-hm-action="alliance">Change alliance</button>' : '') +
        '<button type="button" class="hm-text-button" data-hm-action="remove">Remove</button>' + fittingMarkup(pictureOf(item)) : '')
    : city ? `<div class="hm-selected-item"><span>${escapeForPage(city.tag ? `[${city.tag}]` : '')}${escapeForPage(city.name)}</span><small>X:${city.x} Y:${city.y}</small></div>`
    : pickedTile ? `<div class="hm-selected-item"><small>X:${pickedTile[0]} Y:${pickedTile[1]}</small></div>` : '';
  return `<aside class="hm-elements"><div class="hm-categories">${list}</div>${coordinates}${selected}` +
    (problem ? `<p class="hm-problem">${escapeForPage(problem)}</p>` : '') + '</aside>';
}

// The alliance an HQ or a trap belongs to, asked after it is placed when the territory under it does not say (her,
// 19:07): a search box and the alliances in the site's order, main alliances first, then academies.
let pickingFor = '';
let pickSearch = '';
function pickerMarkup(): string {
  const item = placed?.find(one => one.id === pickingFor);
  if (!item || !hooks) return '';
  const words = pickSearch.trim().toLowerCase();
  const matches = hooks.pickList.filter(one => !words || one.tag.toLowerCase().includes(words) || one.name.toLowerCase().includes(words));
  const rows = matches.map(one => `<button type="button" class="hm-pick-alliance" data-hm-alliance="${escapeForPage(one.id)}">` +
    `<b>${escapeForPage(one.tag)}</b><span>${escapeForPage(one.name)}</span></button>`).join('') ||
    '<p class="hm-pick-none">No alliance with that name on the site.</p>';
  return `<div class="hm-picker" role="dialog" aria-label="Alliance"><p class="hm-picker-title">Whose ${item.kind === 'hq' ? 'HQ' : 'bear trap'} is this?</p>` +
    `<input type="text" class="hm-pick-search text-input" placeholder="Type a tag or name" value="${escapeForPage(pickSearch)}" aria-label="Search alliances">` +
    `<div class="hm-pick-list">${rows}</div></div>`;
}

// The alliance whose territory covers an item's tiles, when it is one alliance's (her, 19:07: "you're gonna assume it's
// DVL Academy or main based on what banners we have in the area").
function allianceUnder(x: number, y: number, size: number, ignoreId = ''): string | null {
  const owners = territoryOwners((placed ?? []).filter(one => inThisView(one) && one.id !== ignoreId));
  const found = new Set<string>();
  for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) {
    const owner = owners.get(`${x + dx},${y + dy}`);
    if (owner) found.add(owner);
  }
  return found.size === 1 ? Array.from(found)[0] : null;
}

// The tile under a point of the screen: the drawing's point turned back into the game's x and y.
function tileAt(map: SVGSVGElement, clientX: number, clientY: number): [number, number] | null {
  const matrix = map.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  const across = point.x / HALF_WIDTH, up = -point.y / HALF_HEIGHT;
  const x = Math.floor((up + across) / 2), y = Math.floor((up - across) / 2);
  return x >= 0 && y >= 0 && x < SIDE && y < SIDE ? [x, y] : null;
}

// Why one tile cannot take a piece of this item, or '' when it can. Every item needs free tiles: not another item's, not
// a castle's (on Now), not the castle's square. Banners also stay out of the castle area, out to the grey area's edge,
// and out of a facility's area (her, 15 Dec 15:44). An item is refused when any of its tiles is (her, 16:51).
let shownCities: MapCity[] = [];
const insideArea = (area: { x: number; y: number; size: number }, x: number, y: number) =>
  x >= area.x && y >= area.y && x < area.x + area.size && y < area.y + area.size;
function tileProblem(kind: string, x: number, y: number, ignoreId = ''): string {
  if (x < 0 || y < 0 || x >= SIDE || y >= SIDE) return 'Outside the state.';
  if (insideArea(CASTLE_SQUARE, x, y)) return 'That is Sunfire Castle.';
  if (kind === 'banner' && insideArea(RUINS, x, y)) return 'Banners cannot be built in the castle area.';
  for (const one of (placed ?? []).filter(inThisView)) {
    if (one.id === ignoreId) continue;
    const size = optionOf(one)?.size ?? 1;
    if (insideArea({ x: one.x, y: one.y, size }, x, y)) return 'Another element is there.';
    if (kind === 'banner' && one.kind.startsWith('facility-') &&
      insideArea({ x: one.x - FACILITY_REACH, y: one.y - FACILITY_REACH, size: 3 + FACILITY_REACH * 2 }, x, y)) return 'Banners cannot be built in a facility\'s area.';
  }
  if (!viewIsPlan() && shownCities.some(city => insideArea({ x: city.x, y: city.y, size: 2 }, x, y))) return 'A castle stands there.';
  return '';
}
// The placed item covering a tile on this view, if any: a placed item is picked by any of its tiles (her, 17:17).
function itemOnTile(x: number, y: number): PlacedElement | undefined {
  return (placed ?? []).filter(inThisView).find(one => insideArea({ x: one.x, y: one.y, size: optionOf(one)?.size ?? 1 }, x, y));
}
function cityOnTile(x: number, y: number): MapCity | undefined {
  return viewIsPlan() ? undefined : shownCities.find(one => insideArea({ x: one.x, y: one.y, size: 2 }, x, y));
}

function whyNotHere(kind: string, x: number, y: number, ignoreId = ''): string {
  const size = categories().flatMap(one => one.options).find(one => one.kind === baseKind(kind))?.size ?? 1;
  for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) {
    const why = tileProblem(baseKind(kind), x + dx, y + dy, ignoreId);
    if (why) return why;
  }
  return '';
}

// The ghost of the chosen item under the mouse (her, 16:51): its picture, each of its tiles in its alliance's colour
// where it fits and red where it does not, and for a banner or an HQ the territory it would take.
function ghostMarkup(option: PlaceOption, x: number, y: number, ignoreId = ''): string {
  const allianceId = option.allianceId ?? (option.kind === 'hq' ? allianceUnder(x, y, option.size, ignoreId) ?? undefined : undefined);
  const colour = allianceId ? colourFor(allianceId) : OWN_BLUE;
  const tint = ` style="--tag-colour: ${colour}"`;
  const tiles: string[] = [];
  for (let dx = 0; dx < option.size; dx++) for (let dy = 0; dy < option.size; dy++) {
    tiles.push(`<polygon class="hm-ghost-tile${tileProblem(option.kind, x + dx, y + dy, ignoreId) ? ' bad' : ''}" points="${corners(x + dx, y + dy, 1)}"${tint}/>`);
  }
  let reach = '';
  if (option.kind === 'banner' || option.kind === 'hq') {
    const owners = territoryOwners((placed ?? []).filter(one => inThisView(one) && one.id !== ignoreId));
    const [from, side] = option.kind === 'hq' ? [HQ_REACH, 3 + HQ_REACH * 2] : [BANNER_REACH, 1 + BANNER_REACH * 2];
    for (let tx = x - from; tx < x - from + side; tx++) for (let ty = y - from; ty < y - from + side; ty++) {
      if (tx < 0 || ty < 0 || tx >= SIDE || ty >= SIDE || owners.has(`${tx},${ty}`)) continue;
      reach += `<polygon class="hm-ghost-reach" points="${corners(tx, ty, 1)}"${tint}/>`;
    }
    reach += territoryEdges(new Map(Array.from({ length: side * side }, (_, index) =>
      [`${x - from + (index % side)},${y - from + Math.floor(index / side)}`, 'new'] as [string, string])), colour);
  }
  const picture = option.picture ? `<image class="hm-ghost-picture" href="${imageUrl(option.picture)}" ${onItsBase(option.picture, x, y, option.size)} preserveAspectRatio="xMidYMid meet"/>` : '';
  return reach + tiles.join('') + picture;
}

// Placing ends build mode and closes the choices, and leaves nothing selected (her, 19:07). An HQ or a trap takes the
// alliance whose territory it stands on, or asks.
async function place(option: PlaceOption, x: number, y: number): Promise<boolean> {
  if (!hooks) return false;
  const refused = whyNotHere(option.kind, x, y);
  if (refused) { problem = `Not placed at X:${x} Y:${y}: ${refused}`; hooks.redraw(); return false; }
  const takesAlliance = option.kind === 'hq' || option.kind === 'bear-trap';
  const allianceId = option.allianceId ?? (takesAlliance ? allianceUnder(x, y, option.size) : null);
  try {
    const kind = option.kind.startsWith('facility-') && facilityType ? `${option.kind}:${facilityType}` : option.kind;
    const item = await placeMapElement(hooks.stateNumber, { kind, x, y, allianceId, map: option.map === 'both' ? 'both' : viewIsPlan() ? 'plan' : 'current' });
    placed = [...(placed ?? []), item];
    chosen = null; openCategory = ''; selectedId = ''; selectedCity = ''; pickedTile = null; problem = '';
    typedX = ''; typedY = '';
    if (takesAlliance && !allianceId) {
      pickingFor = item.id; pickSearch = '';
      window.setTimeout(() => document.querySelector<HTMLInputElement>('.hive-page .hm-pick-search')?.focus(), 30);
    }
  } catch (error) {
    problem = `Not placed: ${(error as Error).message}`;
  }
  hooks.redraw();
  return true;
}

async function move(id: string, x: number, y: number): Promise<void> {
  const item = placed?.find(one => one.id === id);
  if (!hooks || !item) return;
  const refused = whyNotHere(item.kind, x, y, item.id);
  if (refused) { problem = `Not moved to X:${x} Y:${y}: ${refused}`; hooks.redraw(); return; }
  try {
    await moveMapElement(item.id, x, y);
    item.x = x;
    item.y = y;
    problem = '';
  } catch (error) {
    problem = `Not moved: ${(error as Error).message}`;
  }
  hooks.redraw();
}

// Dragging a placed item to move it (her, 16:16: "select and drag"): press on it, drag, let go on the new tile. While an
// item is held the map does not pan (hiveCarries, given to map-pan-zoom as busy).
let dragging: { id: string; from: [number, number]; to: [number, number]; map: SVGSVGElement } | null = null;
// A click right after a drag ends is the drag's own, not a tap; only that one is skipped.
let skipClickUntil = 0;
let carrying: PlaceOption | null = null;
let pressed: { option: PlaceOption; x: number; y: number } | null = null;
export function hiveCarries(): boolean {
  return dragging !== null || carrying !== null;
}

// The X and Y box sits just beside the pointer and goes with it (her, 16:51 and 17:12).
function follow(readout: HTMLElement, clientX: number, clientY: number): void {
  const card = readout.parentElement?.getBoundingClientRect();
  if (!card) return;
  const left = Math.min(clientX - card.left + 16, card.width - readout.offsetWidth - 4);
  const top = Math.min(clientY - card.top + 18, card.height - readout.offsetHeight - 4);
  readout.style.left = `${left}px`;
  readout.style.top = `${top}px`;
}

const pickOf = (value: string | undefined): PlaceOption | null => {
  const [categoryId, index] = (value ?? '').split(':');
  return categories().find(one => one.id === categoryId)?.options[Number(index)] ?? null;
};
const typedTile = (): [number, number] | null => {
  const x = Number(typedX), y = Number(typedY);
  return typedX !== '' && typedY !== '' && Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < SIDE && y < SIDE ? [x, y] : null;
};
const anythingSelected = () => !!(selectedId || selectedCity || pickedTile);

let watching = false;
function watchClicks(): void {
  if (watching) return;
  watching = true;
  const mapOf = () => document.querySelector<SVGSVGElement>('.hive-page svg.hm-map');
  const layerOf = (map: SVGSVGElement) => map.querySelector<SVGGElement>('.hm-hover');
  const clearUnder = (map: SVGSVGElement) => {
    const layer = layerOf(map);
    if (layer) { layer.innerHTML = ''; layer.dataset.tile = ''; }
    const readout = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout) readout.textContent = '';
  };
  const isOver = (map: SVGSVGElement, clientX: number, clientY: number) => {
    const box = map.getBoundingClientRect();
    return clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom;
  };
  // Under the pointer: in build mode the chosen element's ghost; otherwise, with nothing selected, a faint square, the
  // tile's or the whole element's or city's (her, 18:04). With something selected, nothing.
  const showUnder = (map: SVGSVGElement, clientX: number, clientY: number) => {
    const layer = layerOf(map);
    const readout = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout) follow(readout, clientX, clientY);
    if (!layer) return;
    const tile = tileAt(map, clientX, clientY);
    if (!tile) { clearUnder(map); return; }
    const option = carrying ?? chosen;
    const key = tile.join(',') + (option ? `|${option.kind}` : '') + (anythingSelected() ? '|s' : '');
    if (layer.dataset.tile === key) return;
    layer.dataset.tile = key;
    if (readout) readout.textContent = `X ${tile[0]}  Y ${tile[1]}`;
    if (option) { layer.innerHTML = ghostMarkup(option, tile[0], tile[1]); return; }
    if (anythingSelected()) { layer.innerHTML = ''; return; }
    const under = itemOnTile(...tile);
    const city = under ? undefined : cityOnTile(...tile);
    layer.innerHTML = under ? glowTile(under.x, under.y, optionOf(under)?.size ?? 1, 'hover')
      : city ? glowTile(city.x, city.y, 2, 'hover') : glowTile(tile[0], tile[1], 1, 'hover');
  };
  document.addEventListener('pointermove', event => {
    if (dragging) return;
    const map = mapOf();
    if (!map) return;
    const over = isOver(map, event.clientX, event.clientY) && !(event.target as Element | null)?.closest?.('.hm-picker, .hm-views');
    if (over && (carrying || (event.pointerType === 'mouse' && !event.buttons))) showUnder(map, event.clientX, event.clientY);
    else if (!over || event.buttons) clearUnder(map);
  });

  // Pressing on a placed element and dragging moves it, when nothing else is selected (look mode).
  document.addEventListener('pointerdown', event => {
    const target = event.target as Element | null;
    const map = target?.closest?.<SVGSVGElement>('svg.hm-map');
    if (!map || chosen || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const tile = tileAt(map, event.clientX, event.clientY);
    const id = target?.getAttribute?.('data-placed') ?? (tile ? itemOnTile(...tile)?.id : undefined);
    if (!id || (anythingSelected() && id !== selectedId)) return;
    const item = placed?.find(one => one.id === id);
    if (!item || !tile || !(hooks?.canPlace(item.allianceId) ?? false)) return;
    dragging = { id, from: tile, to: tile, map };
  }, true);
  document.addEventListener('pointermove', event => {
    if (!dragging) return;
    const tile = tileAt(dragging.map, event.clientX, event.clientY);
    if (!tile || (tile[0] === dragging.to[0] && tile[1] === dragging.to[1])) return;
    dragging.to = tile;
    const [dx, dy] = [tile[0] - dragging.from[0], tile[1] - dragging.from[1]];
    const [shiftX, shiftY] = at(dx, dy);
    dragging.map.querySelector<SVGElement>(`[data-placed="${CSS.escape(dragging.id)}"]`)?.setAttribute('transform', `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`);
    dragging.map.querySelector<SVGElement>('.hm-selected-ground')?.setAttribute('transform', `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`);
    const item = placed?.find(one => one.id === dragging?.id);
    const option = item ? optionOf(item) : undefined;
    const layer = layerOf(dragging.map);
    const readout = dragging.map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout && item) { readout.textContent = `X ${item.x + dx}  Y ${item.y + dy}`; follow(readout, event.clientX, event.clientY); }
    if (layer && item && option) { layer.dataset.tile = ''; layer.innerHTML = ghostMarkup({ ...option, allianceId: item.allianceId ?? undefined }, item.x + dx, item.y + dy, item.id); }
  });
  const letGo = () => {
    if (!dragging) return;
    const { id, from, to, map } = dragging;
    dragging = null;
    if (from[0] === to[0] && from[1] === to[1]) return;
    skipClickUntil = Date.now() + 250;
    clearUnder(map);
    const item = placed?.find(one => one.id === id);
    if (item) void move(id, item.x + to[0] - from[0], item.y + to[1] - from[1]);
  };
  document.addEventListener('pointerup', letGo);
  document.addEventListener('pointercancel', letGo);

  // Carrying an element from the column onto the map (her, 16:51, 19:07: "just drag the bear trap from the edge on the
  // map"): press on it and drag; it goes down where it is let go. A plain tap chooses it (build mode).
  document.addEventListener('pointerdown', event => {
    const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>('.hive-page [data-hm-pick]');
    if (!button || button.disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const option = pickOf(button.dataset.hmPick);
    if (option) pressed = { option, x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointermove', event => {
    if (!pressed || carrying) return;
    if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 8) return;
    carrying = pressed.option;
    document.body.classList.add('hm-carrying');
  });
  document.addEventListener('pointerup', event => {
    const held = carrying;
    pressed = null;
    if (!held) return;
    carrying = null;
    document.body.classList.remove('hm-carrying');
    skipClickUntil = Date.now() + 250;
    const map = mapOf();
    if (!map) return;
    const tile = isOver(map, event.clientX, event.clientY) ? tileAt(map, event.clientX, event.clientY) : null;
    clearUnder(map);
    if (tile) void place(held, ...tile);
  });

  // Escape or a right click ends what is going on: the alliance question, build mode, a drag, the selection and the open
  // choices (her, 16:51 and 18:04).
  const cancel = (): boolean => {
    if (!chosen && !dragging && !carrying && !anythingSelected() && !openCategory && !pickingFor && !problem) return false;
    if (dragging) dragging.map.querySelector(`[data-placed="${CSS.escape(dragging.id)}"]`)?.removeAttribute('transform');
    chosen = null; dragging = null; carrying = null; pressed = null; pickedTile = null; problem = '';
    selectedId = ''; selectedCity = ''; openCategory = ''; pickingFor = ''; typedX = ''; typedY = '';
    document.body.classList.remove('hm-carrying');
    const map = mapOf();
    if (map) clearUnder(map);
    hooks?.redraw();
    return true;
  };
  document.addEventListener('keydown', event => {
    if (!document.querySelector('.hive-page')) return;
    if (event.key === 'Escape') { cancel(); return; }
    // X, Enter, then Y, Enter (her, 19:07).
    const input = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-coordinates input');
    if (!input || event.key !== 'Enter') return;
    event.preventDefault();
    if (input.classList.contains('hm-x')) { document.querySelector<HTMLInputElement>('.hive-page .hm-y')?.focus(); return; }
    const tile = typedTile();
    if (!tile) { problem = 'X and Y are whole numbers from 0 to 1199.'; hooks?.redraw(); return; }
    const action = coordinatesAction();
    if (action === 'place' && chosen) void place(chosen, ...tile);
    else if (action === 'move') void move(selectedId, ...tile);
    else {
      // Go to the tile: the map moves to it and selects it.
      const [middleX, middleY] = at(tile[0] + 0.5, tile[1] + 0.5);
      const map = mapOf();
      if (map?.dataset.panKey) centreMapView(map.dataset.panKey, middleX, middleY);
      selectedId = ''; selectedCity = ''; pickedTile = tile; problem = '';
      hooks?.redraw();
    }
  });
  document.addEventListener('contextmenu', event => {
    if ((event.target as Element | null)?.closest?.('.hive-page svg.hm-map, .hive-page .hm-elements') && cancel()) event.preventDefault();
  });

  document.addEventListener('input', event => {
    const target = event.target as Element | null;
    // The X and Y boxes keep only digits; in build mode the ghost shows where the typed tile is.
    const box = target?.closest?.<HTMLInputElement>('.hive-page .hm-coordinates input');
    if (box) {
      box.value = box.value.replace(/\D/g, '').slice(0, 4);
      if (box.classList.contains('hm-x')) typedX = box.value; else typedY = box.value;
      const tile = typedTile();
      const map = mapOf();
      const layer = map ? layerOf(map) : null;
      if (layer && chosen && tile) { layer.dataset.tile = ''; layer.innerHTML = ghostMarkup(chosen, ...tile); }
      return;
    }
    const search = target?.closest?.<HTMLInputElement>('.hive-page .hm-pick-search');
    if (search) {
      pickSearch = search.value;
      const list = document.querySelector('.hive-page .hm-pick-list');
      const fresh = document.createElement('div');
      fresh.innerHTML = pickerMarkup();
      const rows = fresh.querySelector('.hm-pick-list');
      if (list && rows) list.innerHTML = rows.innerHTML;
      return;
    }
    const input = target?.closest?.<HTMLInputElement>('.hive-page .hm-fit');
    const item = placed?.find(one => one.id === selectedId);
    if (!input || !item) return;
    const picture = pictureOf(item), name = picture.replace('map/', '');
    const [fit, baseY, baseX] = settingsOf(picture);
    const value = Number(input.value);
    const next: [number, number, number] = input.dataset.fit === 'size' ? [value, baseY, baseX]
      : input.dataset.fit === 'up' ? [fit, 1.2 - value, baseX] : [fit, baseY, 1 - value];
    const all = tried();
    all[name] = next;
    try { window.localStorage.setItem(TRY_KEY, JSON.stringify(all)); } catch { /* this view only */ }
    document.querySelectorAll<SVGImageElement>(`.hive-page image[href*="${name}"]`).forEach(image => {
      const owner = placed?.find(one => one.id === image.getAttribute('data-placed'));
      if (!owner) return;
      const box = onItsBase(picture, owner.x, owner.y, optionOf(owner)?.size ?? 1).match(/[\d.-]+/g) ?? [];
      ['x', 'y', 'width', 'height'].forEach((key, index) => image.setAttribute(key, box[index]));
    });
    const numbers = document.querySelector('.hive-page .hm-fit-numbers');
    if (numbers) numbers.textContent = `${name} ${next[0].toFixed(3)} ${next[1].toFixed(3)} ${next[2].toFixed(3)}`;
  });
  document.addEventListener('keydown', event => {
    // Enter in the alliance search takes the first match.
    const search = (event.target as Element | null)?.closest?.('.hive-page .hm-pick-search');
    if (!search || event.key !== 'Enter') return;
    event.preventDefault();
    document.querySelector<HTMLButtonElement>('.hive-page .hm-pick-alliance')?.click();
  });
  document.addEventListener('change', event => {
    const select = (event.target as Element | null)?.closest?.<HTMLSelectElement>('.hive-page .hm-type');
    if (select) facilityType = select.value;
  });

  document.addEventListener('click', event => {
    const target = event.target as Element | null;
    if (!target?.closest?.('.hive-page')) return;
    if (Date.now() < skipClickUntil) { skipClickUntil = 0; return; }
    const allianceButton = target.closest<HTMLElement>('[data-hm-alliance]');
    if (allianceButton) {
      const id = pickingFor, allianceId = allianceButton.dataset.hmAlliance ?? null;
      const item = placed?.find(one => one.id === id);
      pickingFor = '';
      if (item) {
        setMapElementAlliance(id, allianceId).then(() => { item.allianceId = allianceId; problem = ''; })
          .catch(error => { problem = `Alliance not saved: ${(error as Error).message}`; }).finally(() => hooks?.redraw());
      }
      hooks?.redraw();
      return;
    }
    if (target.closest('.hm-picker')) return;
    const category = target.closest<HTMLElement>('[data-hm-category]');
    if (category) {
      openCategory = openCategory === category.dataset.hmCategory ? '' : category.dataset.hmCategory ?? '';
      chosen = null;
      hooks?.redraw();
      return;
    }
    const pick = target.closest<HTMLButtonElement>('[data-hm-pick]');
    if (pick && !pick.disabled) {
      // Choosing an element starts build mode; choosing it again ends it. A selected tile fills the X and Y, so Enter
      // places it there.
      const option = pickOf(pick.dataset.hmPick);
      const same = !!option && chosen?.kind === option.kind && chosen?.allianceId === option.allianceId;
      chosen = same ? null : option;
      if (chosen && pickedTile) { typedX = String(pickedTile[0]); typedY = String(pickedTile[1]); }
      if (!pick.closest('.hm-flyout')) openCategory = '';
      selectedId = ''; selectedCity = ''; pickedTile = null; problem = '';
      hooks?.redraw();
      return;
    }
    const action = target.closest<HTMLElement>('[data-hm-action]')?.dataset.hmAction;
    if (action === 'copy-fit') {
      const text = document.querySelector('.hive-page .hm-fit-numbers')?.textContent ?? '';
      void navigator.clipboard?.writeText(text).catch(() => undefined);
      return;
    }
    if (action === 'alliance') {
      pickingFor = selectedId; pickSearch = ''; hooks?.redraw();
      window.setTimeout(() => document.querySelector<HTMLInputElement>('.hive-page .hm-pick-search')?.focus(), 30);
      return;
    }
    if (action === 'view-now' || action === 'view-plan') {
      try { window.localStorage.setItem(VIEW_KEY, action === 'view-plan' ? 'plan' : 'now'); } catch { /* this view only */ }
      selectedId = ''; selectedCity = ''; pickedTile = null;
      hooks?.redraw();
      return;
    }
    if (action === 'side') {
      try { window.localStorage.setItem(SIDE_KEY, controlsRight() ? 'no' : 'yes'); } catch { /* kept for this view only */ }
      hooks?.redraw();
      return;
    }
    if (action === 'remove') {
      const id = selectedId;
      removeMapElement(id).then(() => {
        placed = (placed ?? []).filter(one => one.id !== id);
        selectedId = '';
        problem = '';
      }).catch(error => { problem = `Not removed: ${(error as Error).message}`; }).finally(() => hooks?.redraw());
      return;
    }
    const map = target.closest<SVGSVGElement>('svg.hm-map');
    if (!map || target.closest('.hm-views')) return;
    const tile = tileAt(map, (event as MouseEvent).clientX, (event as MouseEvent).clientY);
    if (!tile) return;
    if (chosen) { void place(chosen, ...tile); return; }
    // A selected tile, element or city stays selected until a right click or Escape (her, 18:04).
    if (anythingSelected()) return;
    const placedId = target.getAttribute?.('data-placed') ?? itemOnTile(...tile)?.id;
    const cityId = target.getAttribute?.('data-city') ?? cityOnTile(...tile)?.id;
    if (placedId) selectedId = placedId;
    else if (cityId) selectedCity = cityId;
    else pickedTile = tile;
    const item = placed?.find(one => one.id === selectedId);
    const city = shownCities.find(one => one.id === selectedCity);
    const [x, y] = item ? [item.x, item.y] : city ? [city.x, city.y] : tile;
    typedX = String(x); typedY = String(y);
    problem = '';
    clearUnder(map);
    hooks?.redraw();
  });
}

// The middle of an alliance's members (the median of their x and of their y), so a few far cities do not pull it.
function middleOf(cities: MapCity[]): [number, number] {
  const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  return [middle(cities.map(one => one.x)), middle(cities.map(one => one.y))];
}

export function hiveMapPage(cities: MapCity[] | null, ourTag: string, colourOf: (tag: string) => string, given: HiveHooks): string {
  hooks = given;
  shownCities = cities ?? [];
  watchClicks();
  if (!placedAsked) {
    placedAsked = true;
    readMapElements(given.stateNumber).then(rows => { placed = rows; hooks?.redraw(); }).catch(() => { placedAsked = false; });
  }
  if (!cities) return '<div class="work-page hive-page"><p class="empty">Reading the state\'s cities.</p></div>';
  const byTag = new Map<string, MapCity[]>();
  // Tags as the game writes them: DVL and dvl are two alliances.
  for (const city of cities) byTag.set(city.tag, [...(byTag.get(city.tag) ?? []), city]);
  // Opens on the middle of the alliance family's hive (the middle 80% of its castles), as close as her screenshot of
  // 16 Dec 14:02 ("this is the zoom I'd like it to open at, we are too zoomed out"): a tile about 76 screen pixels
  // across, on any screen. The view is kept per alliance, started once its tag is known.
  const mapKey = MAP_KEY + '|' + ourTag;
  const family = cities.filter(city => given.allyTags.includes(city.tag));
  const ours = family.length ? family : ourTag ? byTag.get(ourTag) : undefined;
  if (ours?.length) {
    const points = ours.map(city => at(city.x + 1, city.y + 1));
    const spread = (values: number[]) => {
      const sorted = [...values].sort((a, b) => a - b);
      return [sorted[Math.floor(sorted.length * 0.1)], sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))]];
    };
    const [left, right] = spread(points.map(one => one[0]));
    const [top, bottom] = spread(points.map(one => one[1]));
    startMapViewAt(mapKey, { middleX: (left + right) / 2, middleY: (top + bottom) / 2, unitsPerPixel: TILE_WIDTH_TO_HEIGHT / OPENING_TILE_PIXELS });
  }
  // Castles as her pictures (16:05), blue for our alliance's family, orange for everyone else, drawn the way the game
  // puts them on its map (her, 16:07): a small castle in the middle of its 2x2 with the player's name under it; the
  // names show once the map is close enough to read them (her, 16:08). Drawn from the back (top) to the front.
  const allies = new Set(given.allyTags);
  const sorted = [...cities].sort((a, b) => (b.x + b.y) - (a.x + a.y));
  const cityShapes = sorted.map(city => {
    // Inside its own 2x2 like every element (her, 17:18: "the cities are too big").
    return `<image class="hm-castle" data-city="${escapeForPage(city.id)}" href="${imageUrl(allies.has(city.tag) ? 'map/castle-ally' : 'map/castle-other')}" ${onItsBase(allies.has(city.tag) ? 'map/castle-ally' : 'map/castle-other', city.x, city.y, 2)}` +
      ` preserveAspectRatio="xMidYMid meet">` +
      `<title>${escapeForPage(city.tag ? `[${city.tag}]` : '')}${escapeForPage(city.name)} · X:${city.x} Y:${city.y}</title></image>`;
  }).join('') + '<g class="hm-city-names">' + sorted.map(city => {
    const [middleX, middleY] = at(city.x + 1, city.y + 1);
    return `<text class="hm-city-name${allies.has(city.tag) ? ' ally' : ''}" x="${middleX.toFixed(2)}" y="${(middleY + 0.2).toFixed(2)}">${escapeForPage(city.name)}</text>`;
  }).join('') + '</g>';
  // Zoomed out, the alliances' names where most of their members are (her: "we should see names, not the castles").
  const names = Array.from(byTag.entries()).filter(([tag, members]) => tag && members.length >= 3).map(([tag, members]) => {
    const [x, y] = middleOf(members);
    const [a, b] = at(x + 1, y + 1);
    return `<text class="hm-name" x="${a.toFixed(1)}" y="${b.toFixed(1)}" style="--tag-colour: ${colourOf(tag)}">${escapeForPage(tag)}</text>`;
  }).join('');
  const map = `<svg class="hm-map" data-fill="yes" data-wheel="scroll" data-close-below="0.045" data-pan-key="${escapeForPage(mapKey)}" data-most-zoom="150" data-base-view="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}"` +
    ` viewBox="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}" role="img" aria-label="State map">` +
    // Her ice field (15 Dec 15:02) over the whole state, about the game's size: one copy about 10 tiles across. Her
    // picture's edges did not join, so ice-field.webp is her picture blended with itself shifted by half (edges from its
    // middle), which repeats without seams; each copy overlaps the next a little so no hairline shows between them.
    `<defs><pattern id="hm-ground" patternUnits="userSpaceOnUse" width="${GROUND_W}" height="${GROUND_H}">` +
    `<image href="${imageUrl('map/ice-field')}" width="${GROUND_W + 0.05}" height="${GROUND_H + 0.05}" preserveAspectRatio="none"/></pattern></defs>` +
    `<polygon class="hm-ground" points="${corners(0, 0, SIDE)}" fill="url(#hm-ground)"/>` +
    `<polygon class="hm-state" points="${corners(0, 0, SIDE)}"/>` +
    // The tiles' lines, only noticed when zoomed in: one line every tile along both edges of the diamond.
    `<defs><pattern id="hm-tiles" patternUnits="userSpaceOnUse" width="1" height="1"><path d="M1 0 L0 0 L0 1" class="hm-tile"/></pattern></defs>` +
    `<polygon points="0,0 ${SIDE},0 ${SIDE},${SIDE} 0,${SIDE}" fill="url(#hm-tiles)" transform="matrix(${HALF_WIDTH} ${-HALF_HEIGHT} ${-HALF_WIDTH} ${-HALF_HEIGHT} 0 0)"/>` +
    castleMarkup() + placedMarkup((placed ?? []).filter(inThisView)) + (viewIsPlan() ? '' : cityShapes) + names + '<g class="hm-hover"></g></svg>';
  const panel = panelMarkup();
  return `<div class="work-page hive-page${chosen ? ' placing' : ''}"><div class="hm-card">${map}${viewsMarkup()}${pickerMarkup()}<div class="hm-readout" aria-live="off"></div></div>${panel}</div>`;
}
