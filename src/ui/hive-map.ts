// The Hive map (her, 15 Dec 13:15-13:43, notes/pages/map.md): the whole state, 1200 by 1200 tiles, drawn as the game
// draws it, a diamond with tile 0,0 at the bottom point and the tiles at the game's angle (1.56 wide to 1 high). It
// moves like any map (map-pan-zoom.ts) and opens on the alliance's area: where most of its members' cities are. It
// shows the current positions from the game data, Sunfire Castle, and the items placed from the panel (map_elements).
import './hive-map.css';
import { escapeForPage } from './escape.ts';
import { TILE_WIDTH_TO_HEIGHT } from './battle-map.ts';
import { startMapView } from './map-pan-zoom.ts';
import { imageUrl } from './event-icon.ts';
import { type PlacedElement, readMapElements, placeMapElement, moveMapElement, removeMapElement } from '../data/map-elements.ts';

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
    perAlliance('hqs', 'Alliance HQs', 'hq', 3, () => 'map/hq', 'map/hq'),
    // Bear traps (her picture, 16:05): 3x3, no territory (her, 15 Dec 13:20), an alliance's own.
    perAlliance('traps', 'Bear traps', 'bear-trap', 3, () => 'map/bear-trap', 'map/bear-trap'),
    ...FIXED_CATEGORIES
  ];
}
const baseKind = (kind: string) => kind.split(':')[0];
const optionOf = (item: PlacedElement): PlaceOption | undefined => categories().flatMap(one => one.options)
  .find(one => one.kind === baseKind(item.kind) && (!one.allianceId || one.allianceId === item.allianceId));
const labelOf = (item: PlacedElement): string => {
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
}
let hooks: HiveHooks | null = null;
let placed: PlacedElement[] | null = null;
let placedAsked = false;
let openCategory = '';
let chosen: PlaceOption | null = null;
let selectedId = '';
let moving = false;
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
  'banner-gal': [0.523, 0.837, 0.827, 1.636], hq: [0.518, 0.694, 0.920, 0.969], 'bear-trap': [0.515, 0.615, 0.970, 0.969],
  'alliance-coal-mine': [0.498, 0.603, 0.997, 0.808], 'alliance-woodmill': [0.506, 0.636, 0.984, 0.870],
  'alliance-farm': [0.500, 0.636, 0.972, 0.861], 'alliance-iron-mine': [0.506, 0.602, 0.931, 0.753],
  'facility-1': [0.502, 0.590, 0.977, 0.767], 'facility-2': [0.500, 0.633, 0.981, 0.861],
  'facility-3': [0.495, 0.670, 0.986, 0.963], 'facility-4': [0.499, 0.658, 0.998, 0.941],
  'castle-ally': [0.498, 0.758, 0.991, 1.317], 'castle-other': [0.495, 0.733, 0.988, 1.192]
};
// How much of its tiles' width a picture's base covers: a building's base sits just inside its tiles, so they show
// round it; its towers may rise above (her, 17:20: "when we place it we place the base"). A banner's stand is smaller,
// as in the game; a city small as in the game, its name under it.
// The bear trap as she placed it with the sliders (her, 15 Dec 17:44: bear-trap 0.620 0.615 0.515). (her, 15 Dec 17:15: no element
// overflows its squares).
const baseFit = (picture: string) => picture.startsWith('map/banner') ? 0.6 : picture.startsWith('map/castle') ? 0.3 : picture === 'map/bear-trap' ? 0.62 : 0.9;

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
    const outline = one.id === selectedId ? glowTile(one.x, one.y, size, 'chosen') : '';
    if (!pictureOf(one)) {
      return { depth: middleY, markup: `<polygon class="hm-hq" data-placed="${escapeForPage(one.id)}" points="${corners(one.x, one.y, size)}"` +
        ` style="--tag-colour: ${colourFor(one.allianceId ?? '') ?? '#8C96A8'}"><title>${escapeForPage(labelOf(one))} · X:${one.x} Y:${one.y}</title></polygon>` + outline };
    }
    // Every element's tiles are marked under its picture (her, 17:15: "i should see the edges of the 3x3"; 17:44: "this
    // goes for all the elements").
    const footprint = pictureOf(one) ? `<polygon class="hm-footprint" points="${corners(one.x, one.y, size)}" filter="url(#hm-glow)"` +
      `${one.allianceId ? ` style="--tag-colour: ${colourFor(one.allianceId) ?? '#9AD4FF'}"` : ''}/>` : '';
    return { depth: middleY, markup: footprint + outline + `<image class="hm-placed" data-placed="${escapeForPage(one.id)}" href="${imageUrl(pictureOf(one))}"` +
      ` ${box} preserveAspectRatio="xMidYMid meet"><title>${escapeForPage(labelOf(one))} · X:${one.x} Y:${one.y}</title></image>` };
  }).sort((a, b) => a.depth - b.depth).map(one => one.markup).join('');
  const picked = pickedTile ? glowTile(pickedTile[0], pickedTile[1], 1, 'chosen') : '';
  // Territory shows only while a banner is chosen, carried or selected (her, 17:46: "the banner view should only be
  // activated when we select a banner").
  const selectedItem = items.find(one => one.id === selectedId);
  const bannerView = chosen?.kind === 'banner' || carrying?.kind === 'banner' || selectedItem?.kind === 'banner';
  return (bannerView ? territory : '') + areas + pictures + picked;
}

// An item's picture in the panel; one with no picture yet (the HQs) is its tiles in the alliance's colour.
function pictureMarkup(picture: string, allianceId?: string): string {
  if (picture) return `<img src="${imageUrl(picture)}" alt="" draggable="false">`;
  const colour = colourFor(allianceId ?? '') ?? '#8C96A8';
  return `<svg class="hm-tile-picture" viewBox="-1.3 -1.1 2.6 1.6" aria-hidden="true"><polygon points="0,0.4 1.17,-0.35 0,-1.1 -1.17,-0.35" fill="${colour}" fill-opacity="0.85" stroke="rgba(0,0,0,0.5)" stroke-width="0.04"/></svg>`;
}

// The panel: the categories; the open one's items; the chosen item's place (tap a tile, or type X and Y); a placed
// item's own place and removal.
// Now and Plan sit on the map's corner, not in the column: the column holds only the elements (her, 16:24).
function viewsMarkup(): string {
  return `<div class="hm-views"><button type="button" class="hm-view${viewIsPlan() ? '' : ' open'}" data-hm-action="view-now">Now</button>` +
    `<button type="button" class="hm-view${viewIsPlan() ? ' open' : ''}" data-hm-action="view-plan">Plan</button></div>`;
}

function fittingMarkup(picture: string): string {
  if (!picture || !BASES[picture.replace('map/', '')]) return '';
  const [fit, baseY, baseX] = settingsOf(picture);
  const slider = (name: string, label: string, value: number, min: number, max: number) =>
    `<label class="hm-fit-row">${label}<input type="range" class="hm-fit" data-fit="${name}" min="${min}" max="${max}" step="0.005" value="${value}"></label>`;
  return `<div class="hm-fitting">${slider('size', 'Size', fit, 0.2, 1.4)}${slider('up', 'Up / down', 1.2 - baseY, 0.2, 0.9)}` +
    `${slider('side', 'Left / right', 1 - baseX, 0.2, 0.8)}<code class="hm-fit-numbers">${picture.replace('map/', '')} ${fit.toFixed(3)} ${baseY.toFixed(3)} ${baseX.toFixed(3)}</code>` +
    `<button type="button" class="edit-button" data-hm-action="copy-fit"><span><span class="words">Copy</span></span></button></div>`;
}

function panelMarkup(): string {
  // The categories down the side; the open one's choices right under it, small, two per row.
  const list = categories().map(category => {
    const head = `<button type="button" class="hm-element${category.id === openCategory ? ' open' : ''}" data-hm-category="${category.id}" title="${escapeForPage(category.label)}">` +
      `${pictureMarkup(category.picture)}<small>${escapeForPage(category.label)}</small></button>`;
    if (category.id !== openCategory) return head;
    const types = category.id === 'facilities' ? `<select class="hm-type" aria-label="Facility type"><option value="">Type</option>` +
      FACILITY_TYPES.map(one => `<option${one === facilityType ? ' selected' : ''}>${one}</option>`).join('') + '</select>' : '';
    const options = category.options.map((one, index) => {
      const allowed = hooks?.canPlace(one.allianceId ?? null) ?? false;
      const isChosen = chosen?.kind === one.kind && chosen?.allianceId === one.allianceId;
      return `<button type="button" class="hm-option${isChosen ? ' open' : ''}" data-hm-option="${index}"${allowed ? '' : ' disabled'}` +
        ` title="${escapeForPage(one.label)} · ${one.size}×${one.size}">${pictureMarkup(one.picture, one.allianceId)}` +
        `<small>${escapeForPage(one.label)}</small></button>`;
    }).join('');
    // The choices open beside their category, not under it (her, 17:04: "they should come next to the banner").
    return `<div class="hm-group">${head}<div class="hm-flyout">${types}<div class="hm-options">${options}</div></div></div>`;
  }).join('');
  const where = (x: string, y: string, action: string, words: string) => '<div class="hm-where">' +
    `<label>X <input type="number" min="0" max="1199" class="hm-x" value="${x}"></label>` +
    `<label>Y <input type="number" min="0" max="1199" class="hm-y" value="${y}"></label>` +
    `<button type="button" class="edit-button" data-hm-action="${action}"><span><span class="words">${words}</span></span></button></div>`;
  const choosing = chosen ? `<p class="hm-hint">Tap a tile on the map, or give its X and Y.</p>${where('', '', 'place', 'Place')}`
    : pickedTile ? `<p class="hm-hint">X:${pickedTile[0]} Y:${pickedTile[1]}. Pick what goes here.</p>` : '';
  const item = placed?.find(one => one.id === selectedId);
  const selected = item ? `<div class="hm-selected-item">${pictureMarkup(pictureOf(item), item.allianceId ?? undefined)}<span>${escapeForPage(labelOf(item))}</span></div>` +
    (hooks?.canPlace(item.allianceId) ? where(String(item.x), String(item.y), 'move', 'Move') +
      '<div class="hm-where"><button type="button" class="edit-button" data-hm-action="remove"><span><span class="words">Remove</span></span></button></div>' +
      fittingMarkup(pictureOf(item)) : '') : '';
  return `<aside class="hm-elements"><div class="hm-categories">${list}</div>${choosing}${selected}` +
    (problem ? `<p class="hm-problem">${escapeForPage(problem)}</p>` : '') + '</aside>';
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
// and out of a facility's area (her, 15 Dec 15:44). An item is refused when any of its tiles is (her, 16:51: "as soon as
// one of the tiles is on an invalid area, that particular tile will be red").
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
    if (insideArea({ x: one.x, y: one.y, size }, x, y)) return 'That tile is taken.';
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

function whyNotHere(kind: string, x: number, y: number, ignoreId = ''): string {
  const size = categories().flatMap(one => one.options).find(one => one.kind === baseKind(kind))?.size ?? 1;
  for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) {
    const why = tileProblem(baseKind(kind), x + dx, y + dy, ignoreId);
    if (why) return why;
  }
  return '';
}

// The ghost of the chosen item under the mouse (her, 16:51): its picture, each of its tiles blue where it fits and red
// where it does not, and for a banner or an HQ the territory it would take, so it shows before it is placed.
function ghostMarkup(option: PlaceOption, x: number, y: number, ignoreId = ''): string {
  // The ghost takes its alliance's colour, the same as its territory (her, 17:47: "if the territory is purple then the
  // banner tile is purple too").
  const tint = option.allianceId ? ` style="--tag-colour: ${colourFor(option.allianceId) ?? '#5AA8FF'}"` : '';
  const tiles: string[] = [];
  for (let dx = 0; dx < option.size; dx++) for (let dy = 0; dy < option.size; dy++) {
    tiles.push(`<polygon class="hm-ghost-tile${tileProblem(option.kind, x + dx, y + dy, ignoreId) ? ' bad' : ''}" points="${corners(x + dx, y + dy, 1)}" filter="url(#hm-glow)"${tint}/>`);
  }
  // The territory it would take: a quiet blue zone drawn like the castle's red one (her, 17:03), a soft tint deeper towards
  // its edge, a fine edge line, and the tiles' lines barely there.
  let reach = '';
  if ((option.kind === 'banner' || option.kind === 'hq') && option.allianceId) {
    const owners = territoryOwners((placed ?? []).filter(one => inThisView(one) && one.id !== ignoreId));
    const [from, side] = option.kind === 'hq' ? [HQ_REACH, 3 + HQ_REACH * 2] : [BANNER_REACH, 1 + BANNER_REACH * 2];
    for (let tx = x - from; tx < x - from + side; tx++) for (let ty = y - from; ty < y - from + side; ty++) {
      if (tx < 0 || ty < 0 || tx >= SIDE || ty >= SIDE || owners.has(`${tx},${ty}`)) continue;
      reach += `<polygon class="hm-ghost-reach" points="${corners(tx, ty, 1)}"${tint}/>`;
    }
    const zone = corners(x - from, y - from, side);
    reach += `<clipPath id="hm-reach-clip"><polygon points="${zone}"/></clipPath>` +
      `<filter id="hm-reach-glow" x="-0.2" y="-0.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="${(side * 0.06).toFixed(2)}"/></filter>` +
      `<polygon class="hm-reach-glow" points="${zone}" clip-path="url(#hm-reach-clip)" filter="url(#hm-reach-glow)" style="stroke-width: ${(side * 0.22).toFixed(2)}; --tag-colour: ${colourFor(option.allianceId) ?? '#5AA8FF'}"/>` +
      territoryEdges(new Map(Array.from({ length: side * side }, (_, index) =>
        [`${x - from + (index % side)},${y - from + Math.floor(index / side)}`, 'new'] as [string, string])), colourFor(option.allianceId));
  }
  const picture = option.picture ? `<image class="hm-ghost-picture" href="${imageUrl(option.picture)}" ${onItsBase(option.picture, x, y, option.size)} preserveAspectRatio="xMidYMid meet"/>` : '';
  return reach + tiles.join('') + picture;
}

async function place(x: number, y: number): Promise<void> {
  if (!hooks || !chosen) return;
  const option = chosen;
  const refused = whyNotHere(option.kind, x, y);
  if (refused) { problem = refused; hooks.redraw(); return; }
  try {
    const kind = option.kind.startsWith('facility-') && facilityType ? `${option.kind}:${facilityType}` : option.kind;
    const item = await placeMapElement(hooks.stateNumber, { kind, x, y, allianceId: option.allianceId ?? null, map: option.map === 'both' ? 'both' : viewIsPlan() ? 'plan' : 'current' });
    placed = [...(placed ?? []), item];
    // Build mode stays on, so the next one can go down at once (Esc or a right click ends it).
    problem = '';
  } catch (error) {
    problem = `Not placed: ${(error as Error).message}`;
  }
  hooks.redraw();
}

async function move(x: number, y: number): Promise<void> {
  const item = placed?.find(one => one.id === selectedId);
  if (!hooks || !item) return;
  const refused = whyNotHere(item.kind, x, y, item.id);
  if (refused) { problem = refused; moving = false; hooks.redraw(); return; }
  try {
    await moveMapElement(item.id, x, y);
    item.x = x;
    item.y = y;
    problem = '';
  } catch (error) {
    problem = `Not moved: ${(error as Error).message}`;
  }
  moving = false;
  hooks.redraw();
}

function typedTile(from: Element): [number, number] | null {
  const box = from.closest('.hm-elements');
  const x = Number((box?.querySelector('.hm-where .hm-x') as HTMLInputElement | null)?.value);
  const y = Number((box?.querySelector('.hm-where .hm-y') as HTMLInputElement | null)?.value);
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < SIDE && y < SIDE ? [x, y] : null;
}

// Dragging a placed item to move it (her, 16:16: "select and drag"), as in the game: press on it, drag, let go on the
// new tile. While an item is held the map does not pan (hiveCarries, given to map-pan-zoom as busy).
let dragging: { id: string; from: [number, number]; to: [number, number]; map: SVGSVGElement } | null = null;
let skipClick = false;
let carrying: PlaceOption | null = null;
let pressed: { index: number; x: number; y: number } | null = null;
export function hiveCarries(): boolean {
  return dragging !== null || carrying !== null;
}

// The X and Y box sits just beside the pointer and goes with it (her, 16:51 and 17:12: the coordinates in a small box,
// not on the tiles, and "that box follows the mouse").
function follow(readout: HTMLElement, clientX: number, clientY: number): void {
  const card = readout.parentElement?.getBoundingClientRect();
  if (!card) return;
  const left = Math.min(clientX - card.left + 16, card.width - readout.offsetWidth - 4);
  const top = Math.min(clientY - card.top + 18, card.height - readout.offsetHeight - 4);
  readout.style.left = `${left}px`;
  readout.style.top = `${top}px`;
}

let watching = false;
function watchClicks(): void {
  if (watching) return;
  watching = true;
  document.addEventListener('pointerdown', event => {
    const target = event.target as Element | null;
    const map = target?.closest?.<SVGSVGElement>('svg.hm-map');
    if (!map || chosen || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const tile = tileAt(map, event.clientX, event.clientY);
    const id = target?.getAttribute?.('data-placed') ?? (tile ? itemOnTile(...tile)?.id : undefined);
    if (!id) return;
    const item = placed?.find(one => one.id === id);
    if (!item || !tile || !(hooks?.canPlace(item.allianceId) ?? false)) return;
    dragging = { id, from: tile, to: tile, map };
  }, true);
  // The tile under the pointer (her, 16:51): its X and Y in the small readout on the map's corner, and, so she knows where
  // she is, the numbers of it and the ring around it in the bottom half of each tile, not over the middle. In build mode
  // the chosen item's ghost follows the pointer, each tile blue where it fits and red where it does not, with the
  // territory it would take.
  const showUnder = (map: SVGSVGElement, clientX: number, clientY: number, mouse: boolean) => {
    const layer = map.querySelector<SVGGElement>('.hm-hover');
    const readout = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout) follow(readout, clientX, clientY);
    if (!layer) return;
    const tile = tileAt(map, clientX, clientY);
    if (!tile) { layer.innerHTML = ''; layer.dataset.tile = ''; if (readout) readout.textContent = ''; return; }
    const key = tile.join(',') + (carrying ? '|c' : '');
    if (layer.dataset.tile === key) return;
    layer.dataset.tile = key;
    if (readout) readout.textContent = `X ${tile[0]}  Y ${tile[1]}`;
    const option = carrying ?? chosen;
    void mouse;
    // Over a placed item or a city, its whole footprint lights up, never one of its tiles (her, 17:17).
    const under = option ? undefined : itemOnTile(tile[0], tile[1]);
    const city = option || under || viewIsPlan() ? undefined : shownCities.find(one => insideArea({ x: one.x, y: one.y, size: 2 }, tile[0], tile[1]));
    let markup = option ? ghostMarkup(option, tile[0], tile[1])
      : under ? glowTile(under.x, under.y, optionOf(under)?.size ?? 1, 'hover')
      : city ? glowTile(city.x, city.y, 2, 'hover') : glowTile(tile[0], tile[1], 1, 'hover');
    layer.innerHTML = markup;
  };
  const clearUnder = (map: SVGSVGElement) => {
    const layer = map.querySelector<SVGGElement>('.hm-hover');
    if (layer) { layer.innerHTML = ''; layer.dataset.tile = ''; }
    const readout = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout) readout.textContent = '';
  };
  const isOver = (map: SVGSVGElement, clientX: number, clientY: number) => {
    const box = map.getBoundingClientRect();
    return clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom;
  };
  document.addEventListener('pointermove', event => {
    if (dragging) return;
    const map = document.querySelector<SVGSVGElement>('.hive-page svg.hm-map');
    if (!map) return;
    const over = isOver(map, event.clientX, event.clientY);
    // An item carried from the column follows the finger or the mouse; otherwise only a mouse that is not dragging the map.
    if (over && (carrying || (event.pointerType === 'mouse' && !event.buttons))) showUnder(map, event.clientX, event.clientY, event.pointerType === 'mouse');
    else if (!over || event.buttons) clearUnder(map);
  });
  // Carrying an item from the column onto the map (her, 16:51: "drag it from the left side"): press on it and drag, and it
  // goes down where it is let go; a plain tap chooses it instead (build mode: it then follows the mouse).
  document.addEventListener('pointerdown', event => {
    const option = (event.target as Element | null)?.closest?.<HTMLButtonElement>('.hive-page [data-hm-option]');
    if (!option || option.disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pressed = { index: Number(option.dataset.hmOption), x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointermove', event => {
    if (!pressed || carrying) return;
    if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 8) return;
    carrying = categories().find(one => one.id === openCategory)?.options[pressed.index] ?? null;
    if (carrying) document.body.classList.add('hm-carrying');
  });
  document.addEventListener('pointerup', event => {
    const held = carrying;
    pressed = null;
    if (!held) return;
    carrying = null;
    document.body.classList.remove('hm-carrying');
    skipClick = true;
    const map = document.querySelector<SVGSVGElement>('.hive-page svg.hm-map');
    if (!map) return;
    const tile = isOver(map, event.clientX, event.clientY) ? tileAt(map, event.clientX, event.clientY) : null;
    clearUnder(map);
    if (!tile) return;
    const before = chosen;
    chosen = held;
    void place(...tile).then(() => { chosen = before; hooks?.redraw(); });
  });
  // Escape or a right click ends build mode, and puts back an item being dragged (her, 16:51).
  const cancel = (): boolean => {
    if (!chosen && !moving && !dragging && !carrying && !pickedTile) return false;
    if (dragging) dragging.map.querySelector(`[data-placed="${CSS.escape(dragging.id)}"]`)?.removeAttribute('transform');
    chosen = null; moving = false; dragging = null; carrying = null; pressed = null; pickedTile = null; problem = '';
    document.body.classList.remove('hm-carrying');
    hooks?.redraw();
    return true;
  };
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.querySelector('.hive-page')) cancel(); });
  document.addEventListener('contextmenu', event => {
    if ((event.target as Element | null)?.closest?.('.hive-page svg.hm-map') && cancel()) event.preventDefault();
  });
  document.addEventListener('pointermove', event => {
    if (!dragging) return;
    const tile = tileAt(dragging.map, event.clientX, event.clientY);
    if (!tile || (tile[0] === dragging.to[0] && tile[1] === dragging.to[1])) return;
    dragging.to = tile;
    // The item follows the pointer tile by tile, its ghost (tiles and territory) where it would land.
    const [dx, dy] = [tile[0] - dragging.from[0], tile[1] - dragging.from[1]];
    const [shiftX, shiftY] = at(dx, dy);
    const shown = dragging.map.querySelector<SVGElement>(`[data-placed="${CSS.escape(dragging.id)}"]`);
    shown?.setAttribute('transform', `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`);
    const item = placed?.find(one => one.id === dragging?.id);
    const option = item ? optionOf(item) : undefined;
    const layer = dragging.map.querySelector<SVGGElement>('.hm-hover');
    const readout = dragging.map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
    if (readout && item) { readout.textContent = `X ${item.x + dx}  Y ${item.y + dy}`; follow(readout, event.clientX, event.clientY); }
    if (layer && item && option) { layer.dataset.tile = ''; layer.innerHTML = ghostMarkup({ ...option, allianceId: item.allianceId ?? undefined }, item.x + dx, item.y + dy, item.id); }
  });
  const letGo = () => {
    if (!dragging) return;
    const { id, from, to } = dragging;
    dragging = null;
    if (from[0] === to[0] && from[1] === to[1]) return;
    skipClick = true;
    const item = placed?.find(one => one.id === id);
    if (!item) return;
    selectedId = id;
    void move(item.x + to[0] - from[0], item.y + to[1] - from[1]);
  };
  document.addEventListener('input', event => {
    const input = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-fit');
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
    // Only the pictures move; the sliders stay where her finger is.
    document.querySelectorAll<SVGImageElement>(`.hive-page image[href*="${name}"]`).forEach(image => {
      const owner = placed?.find(one => one.id === image.getAttribute('data-placed'));
      if (!owner) return;
      const box = onItsBase(picture, owner.x, owner.y, optionOf(owner)?.size ?? 1).match(/[\d.-]+/g) ?? [];
      ['x', 'y', 'width', 'height'].forEach((key, index) => image.setAttribute(key, box[index]));
    });
    const numbers = document.querySelector('.hive-page .hm-fit-numbers');
    if (numbers) numbers.textContent = `${name} ${next[0].toFixed(3)} ${next[1].toFixed(3)} ${next[2].toFixed(3)}`;
  });
  document.addEventListener('change', event => {
    const select = (event.target as Element | null)?.closest?.<HTMLSelectElement>('.hive-page .hm-type');
    if (select) facilityType = select.value;
  });
  document.addEventListener('pointerup', letGo);
  document.addEventListener('pointercancel', letGo);
  document.addEventListener('click', event => {
    const target = event.target as Element | null;
    if (!target?.closest?.('.hive-page')) return;
    if (skipClick) { skipClick = false; return; }
    const category = target.closest<HTMLElement>('[data-hm-category]');
    if (category) {
      openCategory = openCategory === category.dataset.hmCategory ? '' : category.dataset.hmCategory ?? '';
      chosen = null;
      hooks?.redraw();
      return;
    }
    const option = target.closest<HTMLButtonElement>('[data-hm-option]');
    if (option && !option.disabled) {
      const picked = categories().find(one => one.id === openCategory)?.options[Number(option.dataset.hmOption)] ?? null;
      selectedId = '';
      moving = false;
      // A tile already picked: the building goes there at once.
      if (pickedTile && picked) {
        chosen = picked;
        const [x, y] = pickedTile;
        pickedTile = null;
        void place(x, y);
        return;
      }
      chosen = chosen && picked && chosen.kind === picked.kind && chosen.allianceId === picked.allianceId ? null : picked;
      hooks?.redraw();
      return;
    }
    const action = target.closest<HTMLElement>('[data-hm-action]')?.dataset.hmAction;
    if (action === 'place' || action === 'move') {
      const tile = typedTile(target);
      if (!tile) { problem = 'X and Y are whole numbers from 0 to 1199.'; hooks?.redraw(); return; }
      void (action === 'place' ? place(...tile) : move(...tile));
      return;
    }
    if (action === 'copy-fit') {
      const text = document.querySelector('.hive-page .hm-fit-numbers')?.textContent ?? '';
      void navigator.clipboard?.writeText(text).catch(() => undefined);
      return;
    }
    if (action === 'move-tap') { moving = !moving; hooks?.redraw(); return; }
    if (action === 'view-now' || action === 'view-plan') {
      try { window.localStorage.setItem(VIEW_KEY, action === 'view-plan' ? 'plan' : 'now'); } catch { /* this view only */ }
      selectedId = '';
      moving = false;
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
    if (!map) return;
    const placedId = (target as Element).getAttribute?.('data-placed');
    if (placedId && !chosen && !moving) {
      selectedId = selectedId === placedId ? '' : placedId;
      hooks?.redraw();
      return;
    }
    const tile = tileAt(map, (event as MouseEvent).clientX, (event as MouseEvent).clientY);
    if (!tile) return;
    const under = !chosen && !moving ? itemOnTile(...tile) : undefined;
    if (under) {
      selectedId = selectedId === under.id ? '' : under.id;
      pickedTile = null;
      hooks?.redraw();
      return;
    }
    if (chosen) void place(...tile);
    else if (moving) void move(...tile);
    else {
      // No building chosen yet: the tap picks the tile (tap it again to let it go).
      selectedId = '';
      pickedTile = pickedTile && pickedTile[0] === tile[0] && pickedTile[1] === tile[1] ? null : tile;
      problem = '';
      hooks?.redraw();
    }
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
  // Opens on the alliance family's hive, most of it in view (her, 16:51: "the default zoom of the map should be something
  // that covers most of our hive"): the middle 80% of the family's castles, with a little room around them.
  // The view is kept per alliance, started once its tag is known.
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
    const width = Math.max(30 * TILE_WIDTH_TO_HEIGHT, (right - left) * 1.3, (bottom - top) * 1.3 * TILE_WIDTH_TO_HEIGHT);
    const height = width / TILE_WIDTH_TO_HEIGHT;
    startMapView(mapKey, { x: (left + right) / 2 - width / 2, y: (top + bottom) / 2 - height / 2, width, height });
  }
  // Castles as her pictures (16:05), blue for our alliance's family, orange for everyone else, drawn the way the game
  // puts them on its map (her, 16:07): a small castle in the middle of its 2x2 with the player's name under it; the
  // names show once the map is close enough to read them (her, 16:08). Drawn from the back (top) to the front.
  const allies = new Set(given.allyTags);
  const sorted = [...cities].sort((a, b) => (b.x + b.y) - (a.x + a.y));
  const cityShapes = sorted.map(city => {
    // Inside its own 2x2 like every element (her, 17:18: "the cities are too big").
    return `<image class="hm-castle" href="${imageUrl(allies.has(city.tag) ? 'map/castle-ally' : 'map/castle-other')}" ${onItsBase(allies.has(city.tag) ? 'map/castle-ally' : 'map/castle-other', city.x, city.y, 2)}` +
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
  return `<div class="work-page hive-page${chosen || moving ? ' placing' : ''}"><div class="hm-card">${map}${viewsMarkup()}<div class="hm-readout" aria-live="off"></div></div>${panel}</div>`;
}
