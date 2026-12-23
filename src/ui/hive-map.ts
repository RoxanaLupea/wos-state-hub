// The Hive map (her, 15 Dec 13:15-13:43, notes/pages/map.md): the whole state, 1200 by 1200 tiles, drawn as the game
// draws it, a diamond with tile 0,0 at the bottom point and the tiles at the game's angle zoomed in (map-objects.ts). It
// moves like any map (map-pan-zoom.ts) and opens on the alliance's area: where most of its members' cities are. It
// shows the current positions from the game data, Sunfire Castle, and the items placed from the panel (map_elements).
import { PuddleWater } from './puddle-water.ts';
import './hive-map.css';
import { escapeForPage } from './escape.ts';
import { SquareSet } from './fixed-squares.ts';
import { readKept, keep } from '../data/kept.ts';
import { centreMapView, startMapViewAt, zoomMapBy, showWholeMap, mapBoxOf, shownViewOf } from './map-pan-zoom.ts';
import { bannerStyle, choiceChip } from './fortress.ts';
import { CANCEL_ICON, REMOVE_ICON, SAVE_ICON } from './data-table.ts';
import { LOCK_ICON } from './lock-icon.ts';
import { type Alliance, allianceGroups } from '../data/alliances.ts';
import { LakeCracks, type LakePiecePlace } from './lake-cracks.ts';
import { type MapObject, type Picture, type State, type Tile, type LakeOption, TILE_WIDTH, LakeShape, LakePieceSet, Block, PICTURES, NO_PICTURE, Building, lockMarkup, AreaLook, startLookIds, withOwnLookIds, Territory, NoPorting, City, MapGrid, Mark,
  MARK_STYLES, NOT_NEEDED_STYLE, zoneOf } from './map-objects.ts';

// How wide a tile is on the screen when the map opens, CSS pixels (her screenshot, 16 Dec 14:02).
const OPENING_TILE_PIXELS = 76;
import { imageUrl } from './event-icon.ts';
import { MountainPicture } from './mountain-pictures.ts';
import { groundMarkup, GROUND_MIDDLE_ABOVE, GROUND_FAR_ABOVE, GROUND_FADES } from './map-ground.ts';
import { type Corner, readLakeCorners, addLakeCorners, removeLakeCorners } from '../data/lake-corners.ts';
import { readLakePieces, saveLakePieces, removeLakePiece } from '../data/lake-pieces.ts';
import { type PlacedElement, type MapSelection, shareMapSelections, watchMapElements, readMapElements, placeMapElement, moveMapElement, removeMapElement, placeMapElements, setMapElementAlliance, setMapElementKind, setMapElementPlacedAt, setMapElementsLocked, askToUnlock, lockShape, unlockShape, setShapeLocked, importMapItems } from '../data/map-elements.ts';

export interface MapCity { id: string; name: string; tag: string; x: number; y: number; furnace: number | null; skin?: string }

const SIDE = 1200;
const HALF_WIDTH = TILE_WIDTH / 2, HALF_HEIGHT = 0.5;
// A tile's corner on the drawing: x to the upper right, y to the upper left.
const at = (x: number, y: number) => [(x - y) * HALF_WIDTH, -(x + y) * HALF_HEIGHT];
const corners = (x: number, y: number, size: number) =>
  [at(x, y), at(x + size, y), at(x + size, y + size), at(x, y + size)].map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');
const MAP_KEY = 'hive-map';
// One copy of the castle zones' ground: about 30 tiles across, so its patches are a few tiles wide as in her
// screenshots of the red zone (her, 15:43: the pattern was too dense at the SvS castle map's 10 tiles).
const CASTLE_GROUND = +(30 * TILE_WIDTH).toFixed(3);
// The whole view, with a little room round the state so its corners are never cut by the window when fully zoomed out
// (her, 21 Dec 18:14: "the bottom corner of the map is cut").
const BASE_ROOM = SIDE * 0.02;
const BASE = { x: -SIDE * HALF_WIDTH - BASE_ROOM, y: -SIDE - BASE_ROOM, width: SIDE * TILE_WIDTH + 2 * BASE_ROOM, height: SIDE + 2 * BASE_ROOM };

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
    options: [1, 2, 3, 4].map(level => ({ kind: `facility-${level}`, picture: `map/facility-${level}`, label: `Lv. ${level}`, size: 3, map: 'both' })) },
  // Fortresses and strongholds, 6x6 (her, 16 Dec 01:14), part of the game's map: on every view (her, 16 Dec 17:10);
  // one button, the two inside it (her, 16 Dec 17:18).
  // Mountains and water (her, 16 Dec 18:37): tile by tile, painted by clicking or dragging across the map until a right
  // click; the same on every view. A stand-in look until her pictures come (her, 15 Dec 20:43).
  { id: 'obstacles', label: 'Mountains and water', picture: '', options: [
    { kind: 'mountain', picture: '', label: 'Mountain', size: 1, map: 'both' },
    { kind: 'lake', picture: 'map/lake/puddle', label: 'Water', size: 1, map: 'both' }
  ] },
  { id: 'forts', label: 'Forts', picture: 'map/fortress', options: [
    { kind: 'fortress', picture: 'map/fortress', label: 'Fortress', size: 6, map: 'both' },
    { kind: 'stronghold', picture: 'map/stronghold', label: 'Stronghold', size: 6, map: 'both' }
  ] }
];
// A facility's type (her, 16:21: "we also want to set the type"), the ones in her notes on a complete set; saved with
// its level as 'facility-<level>:<type>'.
const FACILITY_TYPES = ['Construction', 'Tech', 'Defense', 'Weapons', 'Training', 'Expedition', 'Production', 'Gathering'];
// The levels each type comes in, as the state's facilities table has them (53 facilities, 15 Dec): no type has all four
// (her, 17 Dec: "some of them have only level 1 and 3 and others have only level 2 and 4").
const FACILITY_LEVELS: Record<string, number[]> = {
  Construction: [1, 3], Tech: [1, 3], Defense: [2, 4], Weapons: [2, 4], Training: [1], Expedition: [3], Production: [1], Gathering: [1]
};
let facilityType = '';
// Banners, HQs and bear traps are picked by alliance in their pop-up (her, 17 Dec).
const ALLIANCE_CATEGORIES = ['banners', 'hqs', 'traps'];
// Forts are all on the map (12 fortresses, 4 strongholds): fixed, no one places, moves or removes them (her, 17 Dec).
const isFixed = (kind?: string) => ['fortress', 'stronghold'].includes(baseKind(kind ?? ''));
// Facilities are placed, moved and removed only by the owner; others may only change who holds one (her, 17 Dec 22:28:
// "if they can change anything, it's just who holds that facility").
const isFacility = (kind?: string) => (kind ?? '').startsWith('facility');
const mayMove = (item: { kind: string; allianceId: string | null; locked?: boolean }) =>
  !isFixed(item.kind) && (!isFacility(item.kind) || !!hooks?.isOwner) && mayChange(item) && !stoppedByLock(item);
// Locks (her, 18 Dec 01:02): only what all maps share - lakes, mountains, facilities, forts, strongholds, resources.
// A lake or a mountain locks whole: every tile of its kind joined to it by a side (her, 18 Dec 01:22).
// The resources' two sets of squares: sharp up close, light farther out (CSS: .resources-light).
const RESOURCE_SQUARES = [new SquareSet('hm-squares-sharp', 16, 1024), new SquareSet('hm-squares-light', 64, 1024)];
const RESOURCES_LIGHT = 1 / 16;
// Resources stay until two strongholds and the Sunfire Castle fit across a laptop's map (her, 20 Dec 00:16): about 8
// screen pixels a tile, farther out than the castles go.
const RESOURCES_GONE = TILE_WIDTH / 7.8;
let squaresTimer = 0;
function askResourceSquares(map: SVGSVGElement): void {
  window.clearTimeout(squaresTimer);
  squaresTimer = window.setTimeout(() => {
    const view = shownViewOf(map);
    if (!view || !map.clientWidth) return;
    const perPixel = view.width / map.clientWidth;
    if (perPixel > RESOURCES_GONE && !shownWhenFar().includes('resources')) return;
    const set = RESOURCE_SQUARES[perPixel > RESOURCES_LIGHT ? 1 : 0];
    // the screen and half a screen round it, so moving shows no empty squares
    set.askFor({ x: view.x - view.width / 2, y: view.y - view.height / 2, width: view.width * 2, height: view.height * 2 }, () => soonRedrawResources());
  }, 120);
}
let resourcesRedrawTimer = 0;
function soonRedrawResources(): void {
  if (resourcesRedrawTimer) return;
  resourcesRedrawTimer = window.setTimeout(() => {
    resourcesRedrawTimer = 0;
    const group = mapOf()?.querySelector<SVGGElement>('.hm-resources');
    if (!group) return;
    group.innerHTML = RESOURCE_SQUARES.map(set => set.markup()).join('');
    forgetShownPart('hm-resources');
  }, 150);
}
const isResource = (kind: string) => categories().find(one => one.id === 'resources')?.options.some(option => option.kind === baseKind(kind)) ?? false;
const isLockable = (kind: string) => kind === 'lake' || kind === 'mountain' || isFacility(kind) || isFixed(kind) || isResource(kind);
// Keepers and admins are never stopped by a lock; anyone else is. A lake or mountain kept whole has no row per tile to
// change: it is unlocked first.
const stoppedByLock = (item: { locked?: boolean; shapeId?: string }) => !!item.shapeId || (!!item.locked && !hooks?.isMapKeeper && !hooks?.isAdmin);
function lockGroupOf(item: PlacedElement): PlacedElement[] {
  if (item.shapeId) return (placed ?? []).filter(one => one.shapeId === item.shapeId);
  if (item.kind !== 'lake' && item.kind !== 'mountain') return [item];
  const byTile = new Map((placed ?? []).filter(one => one.kind === item.kind).map(one => [`${one.x},${one.y}`, one] as [string, PlacedElement]));
  const group = new Map([[`${item.x},${item.y}`, item]]), todo = [item];
  while (todo.length) {
    const one = todo.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = `${one.x + dx},${one.y + dy}`, next = byTile.get(key);
      if (next && !group.has(key)) { group.set(key, next); todo.push(next); }
    }
  }
  return Array.from(group.values());
}
// The toolbar's own state (her, 17 Dec): the hand picked (H), Space held for the hand, the shortcuts list (?), the
// toolbars hidden (Tab).
let handTool = false;
// W: the Water tool (her, 18 Dec 23:02): picks lakes to restyle; the bar shows how many are locked and finds the next.
let waterTool = false;
let spaceHeld = false;
let shortcutsOpen = false;
let toolbarsHidden = false;
const handActive = () => handTool || spaceHeld;
// What each button last had picked: its picture and name stay on the button (her, 17 Dec, as Photoshop's tools).
const lastPicked: Record<string, PlaceOption> = {};
function categories(): Category[] {
  return [
    // One Banners element; its alliance is chosen in the placer before it is placed (her, 16 Dec 15:54).
    { id: 'banners', label: 'Banners', picture: 'map/banner-dvl-yellow', options: [{ kind: 'banner', picture: 'map/banner-dvl-yellow', label: 'Banner', size: 1, map: 'current' }] },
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
// Banners, HQs, bear traps and facilities belong to an alliance, chosen before they are placed (her, 16 Dec 15:54,
// 16:08).
const takesAlliance = (kind?: string) => ['banner', 'hq', 'bear-trap'].includes(baseKind(kind ?? '')) || baseKind(kind ?? '').startsWith('facility-');
const optionOf = (item: PlacedElement): PlaceOption | undefined => categories().flatMap(one => one.options)
  .find(one => one.kind === baseKind(item.kind));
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
  // Every alliance in the site's order, for choosing whose a banner, an HQ or a trap is (drawn as the forts' choices).
  pickList: Alliance[];
  // Adding an alliance typed by its tag (admins): its id once saved.
  addAlliance?: (tag: string) => Promise<string>;
  // The viewer's alliance: what is placed takes it unless another is chosen (her, 16 Dec 16:41).
  defaultAllianceId?: string;
  // The site's owner: the only one who places, moves or removes facilities (her, 17 Dec 22:28).
  isOwner?: boolean;
  // Who is looking: shown to others with what they select (her, 18 Dec 00:21).
  viewer?: { id: string; name: string };
  // Map keepers lock and unlock; admins are never stopped by a lock (supabase/map-locks.sql).
  isMapKeeper?: boolean;
  isAdmin?: boolean;
  // The viewer's own game accounts (in-game ids): each player sets the skin of their own castles (her, 19 Dec 03:36).
  ownPlayerIds?: string[];
  // anyone with a role on the site sets any castle's skin (her, 19 Dec 06:05: "admins, R4s, map, anything")
  setsAnySkin?: boolean;
  // Saving a castle's skin ('' for none); without it a pick lasts until the page reloads.
  saveSkin?: (playerId: string, skin: string) => Promise<void>;
  // The alliance whose plan this is (My alliance › Hive); none on State › Map.
  planOf?: string;
  // Who holds each fort now, by its code (F1-F12, SH1-SH4), from the forts planning (main.ts fortHoldersNow).
  fortHolders?: Record<string, string>;
}
let hooks: HiveHooks | null = null;
let placed: PlacedElement[] | null = null;
// Lake corners turned to land by hand (lake_corners).
let landCorners: Corner[] = [];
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
// Two maps (her, 18 Dec 23:16): State › Map, the map as it is, the same for everyone; My alliance › Hive, the alliance's
// own plan. Banners, HQs and traps belong to the map they are placed on; what the game fixes ('both') shows on both.
const viewIsPlan = () => !!hooks?.planOf;
const inThisView = (item: PlacedElement) => item.map === 'both' || (hooks?.planOf ? item.map === 'plan' && item.planOf === hooks.planOf : item.map === 'current');
// Who changes what: a plan's items its alliance's R4s and R5s; the rest as before.
const mayChange = (item: { allianceId: string | null; planOf?: string }) => !!hooks && hooks.canPlace(item.planOf ?? item.allianceId);
// Placing something new on this map: on a plan, its alliance's leaders, whoever the item is for.
const mayPlaceFor = (allianceId: string | null) => !!hooks && hooks.canPlace(hooks.planOf ?? allianceId);
function controlsRight(): boolean {
  try { return window.localStorage.getItem(SIDE_KEY) === 'yes'; } catch { return false; }
}

// Sunfire Castle as the game has it (her screenshots, 15 Dec 15:19; bottom corners): the castle at X:597 Y:597, the
// Southwing Turret at X:594 Y:594, the red zone (Relic) from X:586 Y:586, the grey area (Ruins) out to X:552 Y:552 (her
// screenshot, 16 Dec 17:31: the Ruins' bottom corner),
// where it fades into the lighter ground. All of it centred on the state's middle, so the other turrets and the far
// corners mirror these.
const CASTLE = { x: 597, y: 597, size: 6 };
// Turrets are 2x2 (her, 15:22); the others mirror the Southwing Turret around the middle.
const TURRET_SIZE = 2;
// The castle's and turrets' pictures fill their squares as the other buildings do theirs (a bear trap 62%), not
// more (her, 20 Dec 00:29: the same rule as for everything else).
const CASTLE_LOOK = 0.62;
// Before the zoomed-in fix the castle's picture filled 0.9 of its square; zoomed out it is drawn as it was then.
const CASTLE_BEFORE = 0.9;
const TURRETS = [[594, 594], [594, 604], [604, 594], [604, 604]];
// Each turret has its own picture, its gun turned to the castle as in the game (her clean pictures, 23 Dec; her castle
// shot: the north one faces down, the south one's barrel points up; her 04:34: the side ones the other way round from
// my first guess): on our map 604,604 is at the top, 604,594 left, 594,604 right, 594,594 at the bottom; [file, height
// to width].
const TURRET_PICTURES: Record<string, [string, number]> = {
  '604,604': ['map/turret-north', 640 / 619], '604,594': ['map/turret-east', 640 / 559],
  '594,604': ['map/turret-west', 640 / 576], '594,594': ['map/turret-south', 640 / 464],
};
const CASTLE_SQUARE = { x: 594, y: 594, size: 12 };
const RED_ZONE = { x: 586, y: 586, size: 28 };
const RUINS = { x: 552, y: 552, size: 96 };
const FORT_COUNTS: Record<string, number> = { fortress: 12, stronghold: 4 };
// The castle, fortresses and strongholds shrink slower than the map as it zooms out, as in the game (her videos and
// screenshots, 16 Dec 19:06): measured there, drawn width = 63.3 * (true width in CSS pixels)^0.35, never smaller than
// true; grown about the middle of their base, so they stay on their square. Their names under them at every zoom (her
// one change from the game).
const GROW_A = 63.3, GROW_POWER = 0.65;
// How fast it grows from the approved size to the old size between the close view and a tile of 13 px (see castleMarkup).
const CASTLE_CATCH_UP = (() => {
  const at13 = TILE_WIDTH / 13, old13 = (CASTLE_BEFORE / CASTLE_LOOK) * GROW_A * Math.pow(at13 / (6 * TILE_WIDTH), GROW_POWER);
  return Math.log(old13) / Math.log(at13 / 0.045);
})();
// Past the point where it is as big as its ruins it grows no more: from there it shrinks with the map, the size of its ruins.
const growOf = (size: number, most: number) => `min(${most}, max(1, calc(${GROW_A} * pow(calc(var(--map-unit, 1) / ${(size * TILE_WIDTH).toFixed(4)}), ${GROW_POWER}))))`;
function landmark(x: number, y: number, size: number, most: number, inner: string, look = 1): string {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  return `<g style="transform-origin: ${middleX.toFixed(2)}px ${middleY.toFixed(2)}px; transform: scale(calc(${look} * ${growOf(size, most)}))">${inner}</g>`;
}
// The name over the building's base, below its middle, however much it has grown.
// A fort's holder under its name, in the alliance's colour, as a facility's (her, 19 Dec 00:45).
function landmarkName(x: number, y: number, size: number, most: number, words: string, look = 1, holder?: { tag: string; colour: string }): string {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  const tag = holder?.tag ? `<tspan x="${middleX.toFixed(2)}" dy="1.15em"${holder.colour ? ` style="fill: ${holder.colour}"` : ''}>${escapeForPage(holder.tag)}</tspan>` : '';
  return `<text class="hm-city-name hm-landmark-name" x="${middleX.toFixed(2)}" y="${middleY.toFixed(2)}" dy="0.2em"` +
    ` style="transform: translateY(calc(${(size / 4).toFixed(2)}px * ${look} * ${growOf(size, most)} - var(--map-unit, 1) * 8px * var(--label-scale)))"><tspan x="${middleX.toFixed(2)}">${escapeForPage(words)}</tspan>${tag}</text>`;
}
// The fort's code in the forts planning (F1-F12, SH1-SH4) from its kind on the map ('fortress:3', 'stronghold:2').
function fortHolderOf(kind: string): string | undefined {
  const [base, number] = kind.split(':');
  if (!number) return undefined;
  return hooks?.fortHolders?.[(base === 'stronghold' ? 'SH' : 'F') + number];
}
// The ground a fort holds, 60 tiles across round it as the game has it (WOS Nerds' fort areas), in its holder's colour,
// drawn the way a facility's square is.
const FORT_AREA_REACH = 27;
function fortAreasMarkup(objects: { item: PlacedElement; object: MapObject }[], zoom: 'near' | 'far'): string {
  return objects.filter(one => FORT_COUNTS[one.object.kind]).map(one => {
    const holder = fortHolderOf(one.item.kind);
    if (!holder) return '';
    const tiles: Tile[] = [];
    const from = { x: one.object.x - FORT_AREA_REACH, y: one.object.y - FORT_AREA_REACH }, across = one.object.size + FORT_AREA_REACH * 2;
    for (let dx = 0; dx < across; dx++) for (let dy = 0; dy < across; dy++) tiles.push({ x: from.x + dx, y: from.y + dy });
    return new AreaLook('noPorting', colourFor(holder) ?? '#8C96A8', tiles, [tiles], zoom, 'onMap').markup();
  }).join('');
}
// When a fortress, grown, is as big as its ruins, the ruins go (her, 16 Dec 18:58): with the ruins 10 times its width
// (60 tiles to 6) that is a true width of 17 CSS pixels; the castle's ruins, 16 times, at 8.3 pixels. In map units per
// screen pixel:
const goneAt = (times: number) => 6 * TILE_WIDTH / Math.pow(times / GROW_A, -1 / GROW_POWER);
// How many times its own size each one's ruins are (fort 60 tiles, castle 96, both 6).
const FORT_RUINS_TIMES = 10;
// A fortress looks slightly smaller than its base would make it (her, 16 Dec 19:33: forts looked too big).
const FORTRESS_LOOK = 0.8;
const CASTLE_RUINS_TIMES = 16;
const FORT_RUINS_GONE = goneAt(FORT_RUINS_TIMES);
const CASTLE_RUINS_GONE = goneAt(CASTLE_RUINS_TIMES);
// Names shrink with the map below a tile of 31 pixels and go once they are too small to read (about 7 pixels high, a
// tile of 17 pixels; her, 19 Dec 00:42: "when we cannot display them anymore, we have to hide them"): CSS .names-gone.
// Castle names never overlap (her, 19 Dec 05:20: "max 16 characters and they should not overlap each other under no
// circumstances"): each fits the width of its own 2x2 castle, the room between two castles side by side, at every zoom.
// So the name is a fixed size on the map (NAME_SIZE map units, CSS .hm-city-name), a name wider than the room is
// squeezed into it, and names go once they are under about 7 pixels high.
const NAME_MOST_LETTERS = 16;
const NAME_SIZE = 0.2;
const NAME_ROOM = +(2 * TILE_WIDTH - 0.08).toFixed(2);
// A name's width in map units at NAME_SIZE: wide letters (CJK, fullwidth, capitals) counted wider, so it errs wide.
// A name's width as the browser draws it, in the names' bold font (measured once a name), so its bar fits it; the
// letter count estimate only where no canvas is there.
const nameWidths = new Map<string, number>();
let nameMeasurer: CanvasRenderingContext2D | null | undefined;
function nameWidth(name: string): number {
  const known = nameWidths.get(name);
  if (known !== undefined) return known;
  if (nameMeasurer === undefined) {
    nameMeasurer = document.createElement('canvas').getContext('2d');
    if (nameMeasurer) nameMeasurer.font = `700 100px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`;
  }
  let width: number;
  if (nameMeasurer) width = nameMeasurer.measureText(name).width / 100 * NAME_SIZE * 1.01;
  else {
    let ems = 0;
    for (const letter of Array.from(name)) {
      const code = letter.codePointAt(0) ?? 0;
      ems += code > 0x2E80 ? 1 : /[A-Z0-9MW@#%&]/.test(letter) ? 0.74 : 0.6;
    }
    width = ems * NAME_SIZE;
  }
  nameWidths.set(name, width);
  return width;
}
const NAMES_GONE = 1 / (7 / NAME_SIZE);
// Castles, banners, HQs and resources go together once a tile is about 13 screen pixels: the whole hive still shows with
// its castles told apart (her, 19 Dec 00:42: between the 18 px and 9 px pictures).
const CASTLES_GONE = TILE_WIDTH / 13;
// The game's ground around a fortress or stronghold, its ruins (drawn by the ground: map-ground.ts zone 'ruins'; her video,
// 16 Dec 18:19), 27 tiles out from the building all round: Fortress No. 1 at X:237 Y:828 has its ruins' bottom corner at
// X:210 Y:801, Stronghold No. 2 at X:400 Y:597 at X:373 Y:570 (her screenshots, 17:29, 17:37). Cities port into it.
// A picture standing on its footprint as on the castle map: its base fits the footprint's diamond, centred on it.
function standing(x: number, y: number, size: number, picture: string, heightToWidth: number, fit: number): { depth: number; markup: string } {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  const width = size * TILE_WIDTH * fit, height = width * heightToWidth;
  const bottom = middleY + width / TILE_WIDTH / 2;
  return { depth: middleY, markup: `<image href="${imageUrl(picture)}" x="${(middleX - width / 2).toFixed(2)}" y="${(bottom - height).toFixed(2)}"` +
    ` width="${width.toFixed(2)}" height="${height.toFixed(2)}" pointer-events="none"/>` };
}
// The ground round the castle as the game draws it (her pictures, 23 Dec: made with Gemini from her castle shot, the
// square one, with the grey ground and dark patches round the rings; her 04:34: make it from that), on the screen's own
// plane, filling the square between the turrets with a soft edge into the red zone round it. Sized from her castle shot
// (tools/images/castle/sources/game-castle-shot.png): the outer ring is 1.73 times as wide as the castle's picture
// (1030 against 595 pixels); in the picture (castle-centre-ground.webp: her 2048 square with 640 pixels of it mirrored
// round every side, so it reaches the square's corners: 3328 square) the ring is 1623 pixels wide, its middle at
// 1644, 1672.
function centreGround(): string {
  const [middleX, middleY] = at(CASTLE.x + CASTLE.size / 2, CASTLE.y + CASTLE.size / 2);
  const perPixel = 1.73 * CASTLE.size * TILE_WIDTH * CASTLE_LOOK / 1623, side = 3328 * perPixel;
  return `<mask id="hm-centre-ground-where" maskUnits="userSpaceOnUse" x="${(middleX - side).toFixed(2)}" y="${(middleY - side).toFixed(2)}" width="${(side * 2).toFixed(2)}" height="${(side * 2).toFixed(2)}">` +
    `<filter id="hm-centre-ground-fade" x="-0.1" y="-0.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="0.35"/></filter>` +
    `<polygon fill="white" points="${corners(CASTLE_SQUARE.x + 0.4, CASTLE_SQUARE.y + 0.4, CASTLE_SQUARE.size - 0.8)}" filter="url(#hm-centre-ground-fade)"/></mask>` +
    `<image href="${imageUrl('map/castle-centre-ground')}" x="${(middleX - 1644 * perPixel).toFixed(3)}" y="${(middleY - 1672 * perPixel).toFixed(3)}"` +
    ` width="${side.toFixed(3)}" height="${side.toFixed(3)}" preserveAspectRatio="none" mask="url(#hm-centre-ground-where)" pointer-events="none"/>`;
}
function castleMarkup(): string {
  // Zoomed in: the castle and the turrets at their approved size on their own tiles (her, 20 Dec 00:29). Zoomed out:
  // the castle as it was before that fix, grown as the forts are, as big as before (her, 20 Dec 07:06): whichever is
  // bigger. The turrets as before when zoomed out: they stay, the grown castle covers them.
  const buildings = TURRETS.map(([x, y]) => standing(x, y, TURRET_SIZE, ...TURRET_PICTURES[`${x},${y}`], CASTLE_LOOK));
  const castle = standing(CASTLE.x, CASTLE.y, CASTLE.size, 'map/sunfire-castle', 987 / 1024, CASTLE_LOOK);
  const [middleX, middleY] = at(CASTLE.x + CASTLE.size / 2, CASTLE.y + CASTLE.size / 2);
  // how much the castle had grown before the fix (without its floor of 1), as a share of today's picture
  const before = `min(${CASTLE_RUINS_TIMES}, calc(${GROW_A} * pow(calc(var(--map-unit, 1) / ${(CASTLE.size * TILE_WIDTH).toFixed(4)}), ${GROW_POWER})))`;
  // Zoomed in (a tile of 31 px or more, the map's close view) it keeps the approved size; from there it grows quickly
  // and is back on the old size by a tile of 13 px, then follows it all the way out.
  const catchUp = `pow(calc(var(--map-unit, 1) / ${CLOSE_BELOW}), ${CASTLE_CATCH_UP.toFixed(3)})`;
  const grown = `max(1, min(${catchUp}, calc(${(CASTLE_BEFORE / CASTLE_LOOK).toFixed(4)} * ${before})))`;
  buildings.push({ depth: castle.depth, markup: `<g style="transform-origin: ${middleX.toFixed(2)}px ${middleY.toFixed(2)}px; transform: scale(${grown})">${castle.markup}</g>` });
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
    `<filter id="hm-ragged-small" x="-0.05" y="-0.05" width="1.1" height="1.1"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="noise" scale="0.45" xChannelSelector="R" yChannelSelector="G" result="ragged"/><feGaussianBlur in="ragged" stdDeviation="0.08"/></filter>` +
    `<filter id="hm-ragged" x="-0.1" y="-0.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="3" seed="7" result="noise"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" result="ragged"/><feGaussianBlur in="ragged" stdDeviation="0.8"/></filter>` +
    `<clipPath id="hm-red-ring"><path fill-rule="evenodd" clip-rule="evenodd" d="${ring}"/></clipPath>` +
    `<filter id="hm-red-glow" x="-0.1" y="-0.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="1.6"/></filter>` +
    `<filter id="hm-glow" x="-0.5" y="-0.5" width="2" height="2"><feGaussianBlur stdDeviation="0.09" result="soft"/>` +
    `<feMerge><feMergeNode in="soft"/><feMergeNode in="soft"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    '<g class="hm-castle-zone">' + 
    // the grey and red areas' ground is drawn with the rest of the ground (map-ground.ts); the red glass over it
    `<path class="hm-red-zone" fill-rule="evenodd" d="${ring}"/>` +
    `<polygon class="hm-red-glow" points="${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}" clip-path="url(#hm-red-ring)" filter="url(#hm-red-glow)"/>` +
    `<polygon class="hm-red-edge" points="${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}"/>` +
    centreGround() + '</g>' +
    buildings.sort((a, b) => a.depth - b.depth).map(one => one.markup).join('');
}

// Who holds each tile: territory starts at the HQs and spreads through the banners; each tile goes to whoever claimed it
// first.
function territoryOwners(items: PlacedElement[]): Map<string, string> {
  const ordered = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const owner = new Map<string, string>();
  const claims = [...ordered.filter(one => baseKind(one.kind) === 'hq'), ...ordered.filter(one => one.kind === 'banner')].filter(one => one.allianceId);
  for (const claim of claims) {
    const [fromX, fromY, side] = baseKind(claim.kind) === 'hq' ? [claim.x - HQ_REACH, claim.y - HQ_REACH, 3 + HQ_REACH * 2]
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

// Our own alliance is blue, as everyone sees theirs in the game; every other alliance keeps its own colour (her, 17:48).
const OWN_BLUE = '#28B8FA';   // the game's blue for your own alliance (her video, 16 Dec, 9 s)
// Only the viewer's own alliance is blue; every other one, its academy and connected alliances too, keeps its own
// colour (her, 16 Dec 17:13: "dvl and DVL are different alliances").
function colourFor(allianceId: string): string {
  if (allianceId === hooks?.defaultAllianceId) return OWN_BLUE;
  const colour = hooks?.allianceColour(allianceId);
  return colour ? vividOnSnow(colour) : '#8C96A8';
}

// An alliance's colour as drawn on the map (her, 22 Dec 16:13-16:16): pale colours, as the academies' tints, vanish on
// the snow, so on the map every colour is made deep and vivid enough to read, keeping its family (hue); a colour near
// our own blue turns away from it, so only our alliance reads as blue. The alliance's own colour elsewhere is unchanged.
function vividOnSnow(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 2, d = max - min;
  let hue = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue *= 60;
  const ownHue = 199, away = ((hue - ownHue + 540) % 360) - 180;
  if (Math.abs(away) < 32) hue = (ownHue + (away < 0 ? -32 : 32) + 360) % 360;
  const own = d === 0 ? 0 : d / (1 - Math.abs(2 * light - 1)), sat = own < 0.15 ? own : Math.max(own, 0.62);   // greys stay grey
  const lit = Math.min(Math.max(0.28 + (light - 0.35) * 0.75, 0.34), 0.6);   // paler colours (academies) stay lighter than their main
  const c = (1 - Math.abs(2 * lit - 1)) * sat, x = c * (1 - Math.abs((hue / 60) % 2 - 1)), m = lit - c / 2;
  const [rr, gg, bb] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [rr, gg, bb].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

// Every element and city on the map is one of the map's objects (map-objects.ts: her first rule, objects first), drawn
// the way the game draws them (her video, 16 Dec): territory under everything, then areas, the mark of what is selected
// on the ground, then the pictures from the back to the front.
const pictureFor = (picture: string) => PICTURES[picture.replace('map/', '')] ?? NO_PICTURE;
function objectFor(kind: string, x: number, y: number, allianceId: string | null | undefined, order: number, type?: string, locked = false): MapObject {
  const base = baseKind(kind), owner = allianceId ?? undefined;
  const picture = pictureFor(base === 'banner' ? BANNER_PICTURES[owner ?? ''] ?? '' : `map/${base}`);
  if (base === 'banner' || base === 'hq') {
    // An HQ's zone is saved with it ('hq:tundra'), as a Tundra HQ can stand in the Icefield (her, 16 Dec 16:03);
    // without one, the zone it stands in.
    const zone = base !== 'hq' ? 'fertile' : type === 'tundra' || type === 'icefield' ? type : zoneOf({ x: x + 1, y: y + 1 });
    const territory = new Territory(base, x, y, owner ?? '', picture, zone === 'fertile' ? undefined : zone);
    territory.placedAt = order;
    return territory;
  }
  // Water and mountains: one tile each, the kind that cannot be occupied (selected in red).
  if (isObstacle(base)) return new Block(base, [{ x, y }], picture, locked);
  if (base.startsWith('facility-')) return new NoPorting(base, x, y, 3, FACILITY_REACH, picture, owner, Number(base.split('-')[1]), type);
  const size = categories().flatMap(one => one.options).find(one => one.kind === base)?.size ?? 1;
  // Locks are only for what all maps share (her, 18 Dec 01:02): forts and strongholds are fixed, so locked.
  return new Building(base, x, y, size, picture, owner, isFixed(base) || locked, 'now', false);
}
const ownerColour = (owner?: string) => owner ? colourFor(owner) : '#8C96A8';
const depthOf = (object: MapObject) => at(object.x + object.size / 2, object.y + object.size / 2)[1];

// The map's objects, their territory (MapGrid) and the layers drawn from them, kept while what is placed stays the same:
// a tap that only selects draws the layers again only when the selection changes them (her, 18 Dec 03:47: lag).
let kept: { key: string; layers: Map<string, string> } | null = null;
let keptObjects: ReturnType<typeof buildObjects> | null = null;
function buildObjects(items: PlacedElement[], cities: MapCity[]) {
  const allies = new Set(hooks?.allyTags ?? []);
  const ordered = [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const placedObjects = ordered.map((one, index) => ({ id: one.id, item: one, object: objectFor(one.kind, one.x, one.y, one.allianceId, index, one.kind.split(':')[1], one.locked) }));
  const cityObjects = cities.map(city => ({ id: city.id, city,
    object: new City(city.id, city.name, city.x, city.y, city.tag, PICTURES[allies.has(city.tag) ? 'castle-ally' : 'castle-other'], city.furnace) }));
  for (const one of cityObjects) one.object.skin = skinOf(one.city);
  // An alliance's bear traps are BT1 and BT2 in the order they were placed (her, 16 Dec 01:27).
  const traps = new Map<string, number>();
  for (const one of placedObjects) if (one.object instanceof Building && one.object.kind === 'bear-trap') {
    const count = (traps.get(one.item.allianceId ?? '') ?? 0) + 1;
    traps.set(one.item.allianceId ?? '', count);
    if (count <= 2) one.object.trapNumber = count as 1 | 2;
  }
  for (const one of placedObjects) if (one.object instanceof Building && FORT_COUNTS[one.object.kind]) one.object.fortNumber = Number(one.item.kind.split(':')[1]) || undefined;
  return { placedObjects, cityObjects, grid: new MapGrid(placedObjects.map(one => one.object)) };
}
let keptCities: MapCity[] | null = null;
// Skins picked in this visit, by player id: shown at once, before (or without) saving.
const pickedSkins = new Map<string, string>();
// Skins saved before they had their game names (her, 19 Dec 23:29), read under those names
const SKIN_RENAMED: Record<string, string> = { 'unnamed-furnace-balloons': 'winter-of-plenty', 'unnamed-ship-furnace': 'stormhold-fortress' };
let cityNameOf: ((city: MapCity) => string) | null = null;
const skinOf = (city: MapCity) => { const skin = pickedSkins.get(city.id) ?? city.skin ?? ''; return SKIN_RENAMED[skin] ?? skin; };
// The part of the map drawn: since 19 Dec 00:45 the whole map, once (region stays null); what a zoom does not show is
// hidden by the map's classes (castles-gone, names-gone), never drawn again.
interface Region { x0: number; y0: number; x1: number; y1: number; castlesGone: boolean; key: string }
let region: Region | null = null;
// Tiles x, y (size across) near the drawn part, with room around for tall pictures and areas.
function nearRegion(x: number, y: number, size: number, room = 16): boolean {
  if (!region) return true;
  const left = (x - y - size - room) * HALF_WIDTH, right = (x + size - y + room) * HALF_WIDTH;
  const top = -(x + y + 2 * size + room) * HALF_HEIGHT, bottom = -(x + y - room) * HALF_HEIGHT;
  return right >= region.x0 && left <= region.x1 && bottom >= region.y0 && top <= region.y1;
}
function objectsMarkup(items: PlacedElement[], cities: MapCity[]): string[] {
  // what the objects are built from: every placed item, the cities, the alliances and their tags
  const key = items.map(one => `${one.id}|${one.kind}|${one.x}|${one.y}|${one.allianceId}|${one.createdAt}|${one.locked}`).join(';') +
    `#${JSON.stringify(hooks?.fortHolders ?? {})}#${cities.length}#${Array.from(pickedSkins.entries()).join(',')}#${(hooks?.allyTags ?? []).join(',')}#${(hooks?.alliances ?? []).map(one => one.id + one.tag).join(',')}`;
  if (!kept || kept.key !== key || keptCities !== cities || !keptObjects) {
    keptObjects = buildObjects(items, cities);
    keptCities = cities;
    kept = { key, layers: new Map() };
  }
  const { grid } = keptObjects;
  const placedObjects = keptObjects.placedObjects.filter(one => one.id === selectedId || nearRegion(one.object.x, one.object.y, one.object.size));
  const cityObjects = region?.castlesGone ? keptObjects.cityObjects.filter(one => one.id === selectedCity)
    : keptObjects.cityObjects.filter(one => one.id === selectedCity || nearRegion(one.object.x, one.object.y, one.object.size, 4));
  const selected = placedObjects.find(one => one.id === selectedId)?.object ?? cityObjects.find(one => one.id === selectedCity)?.object;
  const stateOf = (object: MapObject): State => object === selected ? 'selected' : 'onMap';
  // Zoomed in and zoomed out are drawn once each; the map shows the one for how close it is (CSS: .close-view).
  // Territory (one shape per alliance) or Squares (each banner's and HQ's own square), at any zoom (her, 16 Dec 16:44).
  // kept per selection: the selected object's area and territory are drawn differently
  const layer = (zoom: 'near' | 'far', name: string = zoom, eachSquare = false) => {
    const layerKey = `${name}|${selectedId}|${selectedCity}|${region?.key ?? ''}`;
    let markup = kept!.layers.get(layerKey);
    if (markup === undefined) {
      // ids of its own, so a kept layer never shares one with what is drawn after it
      // one piece per alliance and per area, each with ids of its own, so a change replaces only its pieces
      const asPiece = (inner: string) => inner ? `<g class="hm-${name}">${inner}</g>` : '';
      markup = withOwnLookIds(`hm-${name}`, () => [
        ...grid.territoryPieces(zoom, ownerColour, selected, eachSquare).map(one => asPiece(one.slice(3, -4))),
        ...placedObjects.map(one => withOwnLookIds(`hm-${name}-${one.id.replace(/[^\w-]/g, '_')}`, () => asPiece(one.object.areaMarkup(stateOf(one.object), zoom, ownerColour)))),
        withOwnLookIds(`hm-${name}-forts`, () => asPiece(fortAreasMarkup(placedObjects, zoom)))
      ].filter(Boolean).join(PIECE));
      // only the last selection's layers are kept
      for (const old of Array.from(kept!.layers.keys())) if (old.startsWith(name + '|')) kept!.layers.delete(old);
      kept!.layers.set(layerKey, markup);
    }
    return markup;
  };
  // what is shared with the others: the selected thing's own tiles, never its reach
  selectedTiles = selected ? { x: selected.x, y: selected.y, size: selected.size } : pickedTile ? { x: pickedTile[0], y: pickedTile[1], size: 1 } : null;
  const mark = selected ? selected.marks('selected').map(one => one.markup()).join('') + lockedMark(selected)
    : pickedTile ? new Mark(pickedTile[0], pickedTile[1], 1, MARK_STYLES.selected).markup() : '';
  // Banners not needed, marked on the ground under their picture (her, 16 Dec 15:25).
  const notNeeded = (object: MapObject) => object instanceof Territory && !object.needed;
  const notNeededMarks = placedObjects.filter(one => notNeeded(one.object) && one.object !== selected)
    .map(one => new Mark(one.object.x, one.object.y, one.object.size, NOT_NEEDED_STYLE).markup()).join('');
  // No browser tooltips on the map (her, notes/pages/map.md; 21 Dec 18:06): the X Y box by the pointer is the only one.
  // Alliance resources never change (her, 19 Dec 00:07): built into the map as squares of pictures (fixed-squares.ts,
  // her 19 Dec 01:07), over the territory, never picked (a tap goes to the tile under them).
  const resourcePieces = keptObjects.placedObjects.filter(one => isResource(one.object.kind) && one.object.shownPicture.file)
    .sort((a, b) => depthOf(a.object) - depthOf(b.object))
    .map(one => ({ file: imageUrl(one.object.shownPicture.file), ...one.object.pictureBox() }));
  const resourcesKey = `${resourcePieces.length}|${resourcePieces.reduce((sum, one) => sum + one.x * 7 + one.y + one.width * 3 + one.height * 5, 0).toFixed(3)}`;
  // New pieces (the first read after a refresh, too): the squares on the screen are asked for at once, not at the
  // next move of the map.
  const newPieces = RESOURCE_SQUARES.map(set => set.setPieces(resourcesKey, resourcePieces)).some(Boolean);
  if (newPieces) setTimeout(() => { const map = mapOf(); if (map) askResourceSquares(map); });
  const resources = RESOURCE_SQUARES.map(set => set.markup()).join('');
  const pictures = [
    // water and mountains are drawn in their own layers and picked by their tile: nothing of theirs here
    ...placedObjects.filter(one => !isResource(one.object.kind) && !isObstacle(one.object.kind)).map(one => ({ depth: depthOf(one.object), markup: `<g class="hm-placed" data-placed="${escapeForPage(one.id)}">` +
      (isObstacle(one.object.kind) ? '' : one.object.shownPicture.file ? (FORT_COUNTS[one.object.kind] ? landmark(one.object.x, one.object.y, one.object.size, FORT_RUINS_TIMES, one.object.pictureMarkup(), one.object.kind.startsWith('fortress') ? FORTRESS_LOOK : 1) : one.object.pictureMarkup())
        : `<polygon class="hm-hq" points="${corners(one.object.x, one.object.y, one.object.size)}" style="--tag-colour: ${ownerColour(one.item.allianceId ?? undefined)}"/>`) +
      '</g>' })),
    ...cityObjects.map(one => ({ depth: depthOf(one.object), markup: `<g class="hm-castle" data-city="${escapeForPage(one.id)}">${one.object.pictureMarkup()}` +
      (cityNameOf ? `<g class="hm-city-names">${cityNameOf(one.city)}</g>` : '') + '</g>' }))
  ].sort((a, b) => a.depth - b.depth).map(one => one.markup).filter(Boolean).join(PIECE);
  // Labels under their objects with the alliance's tag (her, 16 Dec 01:27, 15:20): "DVL BT1", "DVL Alliance HQ" over
  // "Tundra"; shown with the players' names.
  // Facilities' names show zoomed out too, as in the game (her screenshots, 16 Dec 17:27); the rest with the players' names.
  const nameUnder = (one: typeof placedObjects[number]) => {
    const lines = one.object.label(hooks?.alliances.find(alliance => alliance.id === one.item.allianceId)?.tag);
    if (!lines?.length) return '';
    const [middleX, middleY] = at(one.object.x + one.object.size / 2, one.object.y + one.object.size / 2);
    const top = middleY + one.object.size * 0.42;    // under the building, not over it (her, 19 Dec 05:41)
    // In the alliance's colour (her, 16 Dec 16:05).
    // A facility's name is white as in the game, its alliance's tag under it in the alliance's colour.
    const colour = one.item.allianceId ? colourFor(one.item.allianceId) : '';
    // A fortress's name shows zoomed in, white, as the game's "Fortress No. 2" (her video, 16 Dec 18:19).
    const facility = one.object instanceof NoPorting || !!FORT_COUNTS[one.object.kind];
    return `<text class="hm-city-name hm-object-label" x="${middleX.toFixed(2)}" y="${top.toFixed(2)}"${colour && !facility ? ` style="fill: ${colour}"` : ''}>` +
      lines.map((line, index) => `<tspan x="${middleX.toFixed(2)}" dy="${index ? '1.15em' : '0'}"${facility ? (index && colour ? ` style="fill: ${colour}"` : ' style="fill: #FFFFFF"') : ''}>${escapeForPage(line)}</tspan>`).join('') + '</text>';
  };
  const landmarkNames = '<g class="hm-landmark-names">' + landmarkName(CASTLE.x, CASTLE.y, CASTLE.size, CASTLE_RUINS_TIMES, 'Sunfire Castle') +
    placedObjects.filter(one => FORT_COUNTS[one.object.kind]).map(one => {
      const holder = fortHolderOf(one.item.kind);
      return landmarkName(one.object.x, one.object.y, one.object.size, FORT_RUINS_TIMES, one.object.label()?.[0] ?? '', one.object.kind.startsWith('fortress') ? FORTRESS_LOOK : 1,
        holder ? { tag: hooks?.alliances.find(a => a.id === holder)?.tag ?? hooks?.pickList.find(a => a.id === holder)?.tag ?? '', colour: colourFor(holder) ?? '' } : undefined);
    }).join('') + '</g>';
  const labels = landmarkNames + '<g class="hm-city-names">' + placedObjects.filter(one => !(one.object instanceof NoPorting) && !FORT_COUNTS[one.object.kind]).map(nameUnder).join('') + '</g>' +
    '<g class="hm-facility-names">' + placedObjects.filter(one => one.object instanceof NoPorting).map(nameUnder).join('') + '</g>';
  // Lakes under the territory, mountains over it (her, 19 Dec 00:03).
  // Only the territory on the screen is drawn (her, 19 Dec 02:29): close, far or Squares; another is drawn when the zoom
  // or the view switches to it.
  shownTerritory = territoryOnScreen();
  const territoryLayer = (name: 'near' | 'far' | 'squares') => shownTerritory === name ? layer(name === 'squares' ? 'far' : name, name, name === 'squares') : `<g class="hm-${name}"></g>`;
  return [`<g class="hm-obstacles">${lakesMarkup(items)}</g>`, territoryLayer('near'), territoryLayer('far'), territoryLayer('squares'), `<g class="hm-mountains">${mountainsMarkup(items)}</g>`, `<g class="hm-resources">${resources}</g>`, `<g class="hm-not-needed">${notNeededMarks}</g>`,
    '<g class="hm-hover-mark"></g>', `<g class="hm-selected-mark">${mark}</g>`, `<g class="hm-others">${othersMarkup()}</g>`, pictures, labels];
}

// An item's picture in the column.
function pictureMarkup(picture: string, allianceId?: string): string {
  if (picture) return `<img src="${imageUrl(picture)}" alt="" draggable="false">`;
  const colour = colourFor(allianceId ?? '') ?? '#8C96A8';
  return `<svg class="hm-tile-picture" viewBox="-1.3 -1.1 2.6 1.6" aria-hidden="true"><polygon points="0,0.4 1.17,-0.35 0,-1.1 -1.17,-0.35" fill="${colour}" fill-opacity="0.85" stroke="rgba(0,0,0,0.5)" stroke-width="0.04"/></svg>`;
}

// The X and Y boxes at the bottom of the map, as the game has its coordinates (her, 16 Dec 14:07: "maybe you should
// add them at the bottom on the map, like in game"): the state, then X and Y, small.
function coordinatesMarkup(): string {
  // No state number: the whole site is 1458 (her, 18 Dec 23:09).
  return `<div class="hm-coordinates">` +
    `<label>X<input type="text" inputmode="numeric" maxlength="4" class="hm-x" value="${escapeForPage(typedX)}" aria-label="X"></label>` +
    `<label>Y<input type="text" inputmode="numeric" maxlength="4" class="hm-y" value="${escapeForPage(typedY)}" aria-label="Y"></label></div>`;
}

// Territory or Squares (her, 16 Dec 16:44): each alliance's territory as one, or every banner's and HQ's
// own square, for planning banners; at any zoom, kept in this browser.
const SQUARES_KEY = 'hiveSquares';
// Which territory the screen shows: Squares when picked, otherwise close or far by the zoom (CSS .close-view).
const CLOSE_BELOW = 0.045;
// Zones fade into the one around them over 24 tiles (her video, 20 Dec 03:45: soft, over many tiles; the fade-600 and
// fade-300 pictures), laid on the tiles with the map's tile matrix.
const ZONE_FADE = { grid: `matrix(${HALF_WIDTH} ${-HALF_HEIGHT} ${-HALF_WIDTH} ${-HALF_HEIGHT} 0 0)` };
let shownTerritory: 'near' | 'far' | 'squares' = 'near';
function territoryOnScreen(): 'near' | 'far' | 'squares' {
  if (squaresShown()) return 'squares';
  const map = mapOf(), view = map ? shownViewOf(map) : null;
  if (!map || !view || !map.clientWidth) return shownTerritory === 'squares' ? 'near' : shownTerritory;
  return view.width / map.clientWidth <= CLOSE_BELOW ? 'near' : 'far';
}
function squaresShown(): boolean {
  try { return window.localStorage.getItem(SQUARES_KEY) === 'yes'; } catch { return false; }
}
// Import (her, 18 Dec 23:19): on the Hive, from the State map into our plan; on the State map, from our plan onto it,
// only onto empty tiles. Chosen by kind; what was skipped is listed. For the alliance's R4s and R5s, and admins.
const IMPORT_KINDS: [string, string][] = [['banner', 'Banners'], ['hq', 'HQs'], ['bear-trap', 'Bear traps']];
const IMPORT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/></svg>';
let importOpen = false;
let importing = false;
const importAlliance = () => hooks?.planOf ?? hooks?.defaultAllianceId ?? '';
function importOnly(kind: string): void {
  const alliance = importAlliance();
  if (!hooks || !alliance || importing) return;
  importing = true; redraw();
  const word = (one: string) => IMPORT_KINDS.find(([each]) => each === one.split(':')[0])?.[1].replace(/s$/, '') ?? one;
  importMapItems(hooks.stateNumber, alliance, !!hooks.planOf, [kind]).then(skipped => {
    importOpen = false;
    problem = skipped.length ? `Skipped, the tile is taken: ${skipped.map(one => `${word(one.kind)} X:${one.x} Y:${one.y}`).join(', ')}` : '';
    return reloadPlaced();
  }).catch(error => { problem = `Not imported: ${(error as Error).message}`; }).finally(() => { importing = false; redraw(); });
}
function importMarkup(): string {
  const alliance = importAlliance();
  if (!hooks || !alliance || !hooks.canPlace(alliance)) return '';
  const title = hooks.planOf ? 'Import from the State map (E)' : 'Import from our plan (E)';
  // Our own banners, HQs or bear traps, one kind at a time (her, 18 Dec 23:50): a tap on the kind imports it.
  const list = !importOpen ? '' : '<div class="hm-import-list">' +
    IMPORT_KINDS.map(([kind, word]) => `<button type="button" class="fort-choice" data-hm-import-kind="${kind}"${importing ? ' disabled' : ''}>${word}</button>`).join('') + '</div>';
  return `<div class="hm-import"><button type="button" class="hm-strip-button hm-look${importOpen ? ' open' : ''}" data-hm-action="import" title="${title}" aria-label="${title}">${IMPORT_ICON}</button>${list}</div>`;
}
// Territory and Squares as drawn icons on the right of the bar (her, 18 Dec 23:11-23:14): territory as a few square
// blocks joined into one shape, squares as two squares overlapping.
const TERRITORY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h8v4h4V4h6v10h-4v6H8v-5H3z"/></svg>';
const SQUARES_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="1"/><rect x="10" y="10" width="11" height="11" rx="1"/></svg>';
// Show when zoomed out (her, 21 Dec 15:40): by default mountains, lakes and resources all go at the zoom the alliance
// resources always went (RESOURCES_GONE). The mountain button opens a list to tick them: a ticked one stays at every
// zoom. Nothing ticked at the start. Kept per person in this browser.
type FarKind = 'mountains' | 'lakes' | 'resources';
const FAR_KINDS: [FarKind, string][] = [['mountains', 'Mountains'], ['lakes', 'Lakes'], ['resources', 'Resources']];
const SHOW_FAR_KEY = 'hiveShowWhenFar';
let showFarOpen = false;
function shownWhenFar(): FarKind[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SHOW_FAR_KEY) ?? '[]') as string[];
    return FAR_KINDS.map(([kind]) => kind).filter(kind => saved.includes(kind));
  } catch { return []; }
}
function setShownWhenFar(kinds: FarKind[]): void {
  try { window.localStorage.setItem(SHOW_FAR_KEY, JSON.stringify(kinds)); } catch { /* kept for this visit only */ }
}
// The map's classes for what stays when zoomed out (hive-map.css: .show-far-KIND against .resources-gone).
const showFarClasses = () => shownWhenFar().map(kind => ` show-far-${kind}`).join('');
const MOUNTAIN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 19l6-10 4 6 3-4 7 8z"/></svg>';
const TICK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function showFarMarkup(): string {
  const shown = shownWhenFar();
  const list = !showFarOpen ? '' : '<div class="hm-import-list hm-show-far-list">' + FAR_KINDS.map(([kind, word]) =>
    `<button type="button" role="checkbox" aria-checked="${shown.includes(kind)}" class="filter-check" data-hm-show-far="${kind}"><span class="check-box">${TICK_ICON}</span>${word}</button>`).join('') + '</div>';
  const title = 'Show when zoomed out';
  return `<div class="hm-import hm-show-far"><button type="button" class="hm-strip-button hm-look${shown.length ? ' open' : ''}" data-hm-action="show-far" title="${title}" aria-label="${title}">${MOUNTAIN_ICON}</button>${list}</div>`;
}
function territorySquaresMarkup(): string {
  const one = (action: string, word: string, icon: string, open: boolean) =>
    `<button type="button" class="hm-strip-button hm-look${open ? ' open' : ''}" data-hm-action="${action}" aria-label="${word}" title="${word}">${icon}</button>`;
  return '<div class="hm-looks">' + one('territory', 'Territory', TERRITORY_ICON, !squaresShown()) + one('squares', 'Squares', SQUARES_ICON, squaresShown()) + '</div>';
}

// The map's bar is the game's: it shows where the map is and goes to a tile (her, 16 Dec 15:40); placing has its own
// placer. Never empty: what is selected, or the tile at the bottom middle of the map (her, 16 Dec 16:03).
function barTile(map: SVGSVGElement): [number, number] | null {
  const item = placed?.find(one => one.id === selectedId);
  const city = shownCities.find(one => one.id === selectedCity);
  if (item) return [item.x, item.y];
  if (city) return [city.x, city.y];
  if (pickedTile) return pickedTile;
  const box = mapBoxOf(map);
  return tileAt(map, box.left + box.width / 2, box.bottom - 2);
}
function showWhere(map: SVGSVGElement): void {
  const bar = map.closest('.hm-card')?.querySelector('.hm-coordinates');
  if (!bar || bar.contains(document.activeElement)) return;
  const tile = barTile(map);
  const x = bar.querySelector<HTMLInputElement>('.hm-x'), y = bar.querySelector<HTMLInputElement>('.hm-y');
  if (tile && x && y) { x.value = String(tile[0]); y.value = String(tile[1]); typedX = x.value; typedY = y.value; }
}
let typedX = '';
let typedY = '';

// What a pop-up offers as pictures: a facility type's levels, or the category's own elements.
function choicesFor(category: Category): PlaceOption[] {
  if (category.id === 'facilities') return (FACILITY_LEVELS[facilityType] ?? []).map(level => category.options[level - 1]).filter(Boolean);
  return category.options;
}
const categoryOf = (option: PlaceOption): Category | undefined =>
  categories().find(category => category.options.some(one => one.kind === option.kind));
// The pop-up beside a button. Banners, HQs and traps: the alliances as tags, with a box to type one (her, 17 Dec:
// "it's enough to have the alliance tags, not the images ... I should also be able to type in an alliance").
// Facilities: the types, then only the picked type's levels, with a way back. Others: their elements.
function flyoutMarkup(category: Category): string {
  if (ALLIANCE_CATEGORIES.includes(category.id)) return allianceChoices('data-hm-place-alliance', chosen && categoryOf(chosen)?.id === category.id ? chosen.allianceId ?? '' : '');
  const optionButton = (one: PlaceOption, index: number) =>
    `<button type="button" class="hm-option${chosen?.kind === one.kind ? ' open' : ''}" data-hm-pick="${category.id}:${index}"` +
    `${!isFixed(one.kind) && mayPlaceFor(null) ? '' : ' disabled'} title="${escapeForPage(one.label)}">` +
    `${pictureMarkup(one.picture)}<small>${escapeForPage(one.label)}</small></button>`;
  if (category.id === 'facilities') {
    if (!FACILITY_LEVELS[facilityType])
      return `<div class="fort-choices hm-type-list">${FACILITY_TYPES.map(one => choiceChip(one, one, undefined, false, 'data-hm-type')).join('')}</div>`;
    return `<button type="button" class="hm-type-back" data-hm-type="" aria-label="Back to the types"><span aria-hidden="true">‹</span>${escapeForPage(facilityType)}</button>` +
      `<div class="hm-options">${choicesFor(category).map(optionButton).join('')}</div>`;
  }
  return `<div class="hm-options">${choicesFor(category).map(optionButton).join('')}</div>`;
}

// The alliances to choose from, as the forts' choices (her, 16 Dec 15:54): tags in the site's order, a row per group,
// only those the viewer may place for; and a box to type a new alliance's tag (admins).
const placeable = () => (hooks?.pickList ?? []).filter(one => mayPlaceFor(one.id));
// Typing a tag keeps only the alliances it fits; Enter picks the one it names (or the only one left), or, for admins,
// adds a new alliance with that tag (her, 17 Dec: "there's way too many").
// The map is not a state event: no state alliance, the mains first, then the academies and the rest, four tags of one
// width on a line, the box to type under them (her, 17 Dec).
function allianceChoices(attribute: string, onId = ''): string {
  const rows = allianceGroups(placeable().filter(one => !one.isStateAlliance)).map(list => '<div class="fort-choices-row">' +
    list.map(one => choiceChip(one.id, one.tag, one, one.id === onId, attribute)).join('') + '</div>').join('');
  const typed = '<input type="text" class="hm-alliance-find text-input" maxlength="4" placeholder="Tag" aria-label="Alliance tag" autocomplete="off">';
  return `<div class="fort-choices hm-alliances">${rows}</div>${typed}`;
}
// The chips the typed tag fits; the rest hidden, and rows left empty too.
function filterAlliances(box: HTMLInputElement): HTMLElement[] {
  const typed = box.value.trim().toLowerCase();
  const list = box.parentElement?.querySelector('.hm-alliances');
  const chips = Array.from(list?.querySelectorAll<HTMLElement>('.fort-choice') ?? []);
  for (const chip of chips) chip.hidden = !!typed && !(chip.textContent ?? '').toLowerCase().includes(typed);
  for (const row of Array.from(list?.querySelectorAll<HTMLElement>('.fort-choices-row') ?? []))
    row.hidden = !Array.from(row.children).some(chip => !(chip as HTMLElement).hidden);
  return chips.filter(chip => !chip.hidden);
}

// The bar under the selected element (her, 16 Dec 17:00, 17:27, as Photoshop's contextual task bar): its alliance (tap:
// the list under it until one is picked) and a bin, which asks once before it removes. Only for who may change it.
let pickingFor = '';
let removeAsking = false;
// The page drawn again, then what sits over the map put back in place: the bar under the selection, the map's X and Y.
function redraw(): void {
  forgetMapBox();
  if (!patchPage()) hooks?.redraw();
  shareSelection();
  requestAnimationFrame(() => {
    const map = document.querySelector<SVGSVGElement>('.hive-page svg.hm-map');
    if (map) { placeObjectBar(map); showWhere(map); }
  });
}
// Only the water and mountains drawn again, the rest of the page as it is (her, 18 Dec 00:16: "can we redraw just the
// changed tiles?"): painting, a lake piece picked, or someone else's change arriving.
// Pictures finishing one after another redraw the water once for all that finished in the meantime, not once each.
let obstaclesTimer = 0;
function soonRedrawObstacles(): void {
  if (obstaclesTimer) return;
  obstaclesTimer = window.setTimeout(() => { obstaclesTimer = 0; redrawObstacles(); }, 400);
}
function redrawObstacles(): void {
  const lakes = mapOf()?.querySelector<SVGGElement>('.hm-obstacles'), mountains = mapOf()?.querySelector<SVGGElement>('.hm-mountains');
  if (!lakes || !mountains) { redraw(); return; }
  const items = (placed ?? []).filter(inThisView);
  lakes.innerHTML = lakesMarkup(items);
  mountains.innerHTML = mountainsMarkup(items);
  forgetShownPart('hm-obstacles'); forgetShownPart('hm-mountains');
}
const ON_TOP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">' +
  '<rect x="3" y="9" width="11" height="11" rx="2" opacity="0.5"/><rect x="9" y="4" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.25"/></svg>';
// The square a banner or HQ claims.
function claimOf(item: PlacedElement): { x: number; y: number; size: number } {
  return baseKind(item.kind) === 'hq' ? { x: item.x - HQ_REACH, y: item.y - HQ_REACH, size: 3 + HQ_REACH * 2 }
    : { x: item.x - BANNER_REACH, y: item.y - BANNER_REACH, size: 1 + BANNER_REACH * 2 };
}
const squaresOverlap = (a: { x: number; y: number; size: number }, b: { x: number; y: number; size: number }) =>
  a.x < b.x + b.size && b.x < a.x + a.size && a.y < b.y + b.size && b.y < a.y + a.size;
// The lock in the bar (her, 18 Dec 00:43): map keepers lock and unlock what all maps share; anyone else, on a locked
// thing, asks a keeper to unlock it. A lake or mountain locks whole.
function lockButtonOf(item: PlacedElement): string {
  if (!isLockable(item.kind) || !hooks) return '';
  // Admins are never blocked (her, 16 Dec 22:49): a lake kept whole they can unlock to change it.
  if (hooks.isMapKeeper || (hooks.isAdmin && item.shapeId)) {
    return `<button type="button" class="hm-lock${item.locked ? ' held' : ''}" data-hm-action="lock" title="${item.locked ? 'Unlock' : 'Lock'}"` +
      ` aria-label="${item.locked ? 'Unlock' : 'Lock'}" aria-pressed="${item.locked}">${LOCK_ICON}</button>`;
  }
  if (!item.locked) return '';
  return `<button type="button" class="quiet-word hm-ask-unlock" data-hm-action="ask-unlock"${askedUnlock.has(item.id) ? ' disabled' : ''}>${LOCK_ICON}` +
    `<span class="words">${askedUnlock.has(item.id) ? 'Asked' : 'Ask to unlock'}</span></button>`;
}
const askedUnlock = new Set<string>();
function objectBarMarkup(): string {
  const item = placed?.find(one => one.id === selectedId);
  if (!item || !hooks) return '';
  const lock = lockButtonOf(item);
  // A lake not yet locked: map keepers and admins change its look; its tiles never move or go (her, 18 Dec 22:40).
  if (item.kind === 'lake' && item.shapeId && !item.locked && (hooks.isMapKeeper || hooks.isAdmin))
    return `<div class="hm-object-bar" data-for="${escapeForPage(item.id)}"><div class="hm-object-row">${lock}</div>${lakePieceChoices(item)}</div>`;
  if (isFixed(item.kind) || !mayChange(item) || stoppedByLock(item)) {
    return lock ? `<div class="hm-object-bar" data-for="${escapeForPage(item.id)}"><div class="hm-object-row">${lock}</div></div>` : '';
  }
  const movable = mayMove(item);
  const alliance = item.allianceId ? hooks.pickList.find(one => one.id === item.allianceId) : undefined;
  const chip = !takesAlliance(item.kind) ? ''
    : `<button type="button" class="fort-choice held hm-placer-alliance" data-hm-action="alliance"${alliance ? ` style="${allianceStyle(alliance)}"` : ''}>` +
      `${escapeForPage(alliance?.tag ?? 'Alliance')}<span class="hm-caret" aria-hidden="true">${pickingFor === item.id ? '▴' : '▾'}</span></button><span class="hm-bar-line"></span>`;
  // On top (her, 16 Dec 18:31): a banner or HQ takes the tiles it shares with other alliances' squares.
  const onTop = item.kind === 'banner' || baseKind(item.kind) === 'hq'
    ? `<button type="button" class="hm-on-top" data-hm-action="on-top" title="On top" aria-label="On top">${ON_TOP_ICON}</button>` : '';
  const bin = `<button type="button" class="quiet-word remove${removeAsking ? ' asking' : ''}" data-hm-action="remove" aria-label="Remove">${REMOVE_ICON}` +
    (removeAsking ? '<span class="words">Remove?</span>' : '') + '</button>';
  // A fortress's or stronghold's number, typed and saved with Enter (her, 16 Dec 17:41).
  const base = baseKind(item.kind);
  const number = FORT_COUNTS[base] ? `<label class="hm-object-number">No.<input type="text" inputmode="numeric" maxlength="2" class="hm-fort-number"` +
    ` value="${escapeForPage(item.kind.split(':')[1] ?? '')}" aria-label="Number"></label><span class="hm-bar-line"></span>` : '';
  const list = pickingFor === item.id ? `<div class="hm-object-list">${allianceChoices('data-hm-alliance', item.allianceId ?? '')}</div>`
    : item.kind === 'lake' ? lakePieceChoices(item) : '';
  return `<div class="hm-object-bar" data-for="${escapeForPage(item.id)}"><div class="hm-object-row">${chip}${number}${onTop}${movable ? bin : ''}${lock}</div>${list}</div>`;
}
// A locked thing, selected: its lock at its corner; a locked lake or mountain also shows whole, its tiles red with a
// selected banner's dotted border (her, 18 Dec 01:25: "the dotted line from a banner, and make it red since it's locked").
const LOCKED_RED = '#FF2828';
function lockedMark(selected: MapObject): string {
  if (!selected.locked) return '';
  const item = placed?.find(one => one.id === selectedId);
  if (!item || (item.kind !== 'lake' && item.kind !== 'mountain')) return lockMarkup(selected);
  const tiles = lockGroupOf(item).map(one => ({ x: one.x, y: one.y }));
  // the lock at the lake's right-most point
  const right = tiles.reduce((best, one) => (one.x - one.y > best.x - best.y ? one : best), tiles[0]);
  return new AreaLook('territory', LOCKED_RED, tiles, [tiles], 'near', 'selected').markup() +
    lockMarkup({ x: right.x, y: right.y, size: 1 } as MapObject);
}
// The whole lake as drawn: water tiles of every map, with the corners turned to land by hand and the pieces picked by
// hand (lake_pieces).
const lakePicks = new Map<string, string>();
function lakeShape(): LakeShape {
  return new LakeShape((placed ?? []).filter(one => one.kind === 'lake').map(one => ({ x: one.x, y: one.y })), landCorners, lakePicks);
}
// A selected water tile offers only what can really go there (her, 17 Dec 19:57): LakeShape.optionsAt keeps the
// pieces with which every joint around still meets. Each choice shows its own piece, the one shown now marked; Auto
// gives the tile back to the rule.
let lakeOptions: LakeOption[] = [];
function lakePieceChoices(item: PlacedElement): string {
  lakeOptions = lakeShape().optionsAt(item.x, item.y);
  // each choice shows the very piece the map will draw on this tile
  const choices = lakeOptions.map((option, index) =>
    `<button type="button" class="hm-lake-piece${option.isShown ? ' held' : ''}" data-hm-action="lake-option" data-option="${index}" aria-label="Piece">` +
    `<img src="${imageUrl(`map/lake/v2/${option.piece}`)}" alt=""></button>`).join('');
  const byHand = lakePicks.has(`${item.x},${item.y}`) || LakeShape.cornersOf(item.x, item.y).some(one => landCorners.some(land => land.x === one.x && land.y === one.y));
  // her rows (17 Dec 20:27): 4 as 2x2, 5-6 as 3 a row, 7-8 as 4, 9 as 3x3, 10 as 5x2
  const count = lakeOptions.length;
  const columns = count <= 3 ? count : count === 9 ? 3 : count <= 10 ? Math.ceil(count / 2) : 4;
  return `<div class="hm-object-list hm-lake-pieces"><div class="hm-lake-grid" style="grid-template-columns: repeat(${columns}, auto)">${choices}</div><button type="button" class="fort-choice hm-lake-auto${byHand ? '' : ' held'}" data-hm-action="lake-auto">Auto</button></div>`;
}
// A choice made: its corners turned (saved, lake_corners: to land, or to ice where it may be), its piece kept; Auto: the
// tile's corners and piece back to the rule.
function setLakeOption(item: PlacedElement, option: LakeOption | null, action: 'pick' | 'auto' = 'pick'): void {
  if (!hooks) return;
  const corners = LakeShape.cornersOf(item.x, item.y), key = `${item.x},${item.y}`;
  const wanted: Corner[] = option ? [...option.land.map(c => ({ ...c, ice: false })), ...option.ice.map(c => ({ ...c, ice: true }))] : [];
  const same = (a: Corner, b: Corner) => a.x === b.x && a.y === b.y;
  const savedNow = landCorners.filter(one => corners.some(c => same(c, one)));
  // a corner whose turn changes (land to ice, or the other way) goes out first, then comes back with its new turn
  const toAdd = wanted.filter(c => !savedNow.some(one => same(one, c) && !!one.ice === !!c.ice));
  const toRemove = savedNow.filter(one => !wanted.some(c => same(one, c) && !!one.ice === !!c.ice));
  // the tile and its neighbours as the choice showed them; a tile on its default piece needs no row
  const tiles = option ? [{ x: item.x, y: item.y, piece: option.piece }, ...option.neighbours] : [];
  // The tile itself always keeps the piece picked: the game's most common piece is not always what the rule shows
  // there, as the rule picks the one whose edges meet best (734:451, her 18 Dec 02:24: "the 2nd one won't be selected").
  const isTile = (one: { x: number; y: number }) => one.x === item.x && one.y === item.y;
  const pinned = (one: { x: number; y: number; piece: string }) => (isTile(one) && action !== 'auto') || !LakePieceSet.isDefault(one.piece);
  const toSave = tiles.filter(one => pinned(one) && lakePicks.get(`${one.x},${one.y}`) !== one.piece);
  const toForget = option ? tiles.filter(one => !pinned(one) && lakePicks.has(`${one.x},${one.y}`))
    : lakePicks.has(key) ? [{ x: item.x, y: item.y, piece: '' }] : [];
  const state = hooks.stateNumber;
  // Shown at once; the database is told after.
  const before = { picks: new Map(lakePicks), corners: landCorners };
  for (const one of toSave) lakePicks.set(`${one.x},${one.y}`, one.piece);
  for (const one of toForget) lakePicks.delete(`${one.x},${one.y}`);
  landCorners = [...landCorners.filter(one => !toRemove.some(gone => same(gone, one))), ...toAdd];
  problem = '';
  redraw();
  Promise.all([removeLakeCorners(state, toRemove).then(() => addLakeCorners(state, toAdd)), saveLakePieces(state, toSave),
    ...toForget.map(one => removeLakePiece(state, one.x, one.y))]).catch(error => {
    lakePicks.clear(); for (const [key, piece] of Array.from(before.picks)) lakePicks.set(key, piece);
    landCorners = before.corners;
    problem = `Not saved: ${(error as Error).message}`;
    redraw();
  });
}

// Under the element's bottom corner, wherever the map has moved it.
function placeObjectBar(map: SVGSVGElement): void {
  const bar = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-object-bar');
  const item = placed?.find(one => one.id === bar?.dataset.for);
  const matrix = screenMatrix(map);
  const card = map.closest('.hm-card')?.getBoundingClientRect();
  if (!bar || !item || !matrix || !card) return;
  const [x, y] = at(item.x, item.y);
  const point = new DOMPoint(x, y).matrixTransform(matrix);
  bar.style.left = `${(point.x - card.left).toFixed(1)}px`;
  // Under a fortress's or castle's name, which sits under it.
  bar.style.top = `${(point.y - card.top + (FORT_COUNTS[baseKind(item.kind)] ? 26 : 8)).toFixed(1)}px`;
}

// The placer (her, 16 Dec 16:03, 16:41): the element's button in the toolbar grows into it, the toolbar keeping its
// width. The alliance is the viewer's unless changed (tapping it opens the list until one is picked); X and Y on one
// row; then the site's cross to cancel, on the left as everywhere, and its green tick to place (her, 16 Dec 16:48).
// X, Enter, Y, Enter, Enter places too, as the Tyrant map's tag box.
let listOpen = false;
let placeX = '';
let placeY = '';
let placeZone: 'icefield' | 'tundra' | '' = '';
// A fortress's or stronghold's number, picked in the placer: the first free one unless another is tapped.
let placeNumber = 0;
function freeNumbers(kind: string): number[] {
  const taken = new Set((placed ?? []).filter(one => baseKind(one.kind) === kind).map(one => Number(one.kind.split(':')[1])));
  return Array.from({ length: FORT_COUNTS[kind] ?? 0 }, (_, index) => index + 1).filter(one => !taken.has(one));
}
// The number typed in the placer (her, 16 Dec 17:38: "let me insert the number"); empty, the first free one.
function fortNumberFor(kind: string): number {
  return placeNumber || freeNumbers(kind)[0] || 0;
}
const placeTile = (): [number, number] | null => {
  const x = Number(placeX), y = Number(placeY);
  return placeX !== '' && placeY !== '' && x < SIDE && y < SIDE ? [x, y] : null;
};
const ZONE_NAMES = { icefield: 'Icefield', tundra: 'Tundra' } as const;
// The HQs an alliance can still place at a tile: none on Fertile Land; in the Tundra a Tundra HQ; in the Icefield an
// Icefield HQ, or a Tundra HQ while the alliance has none (her, 16 Dec 15:54 and 16:03).
function hqZonesAt(allianceId: string | undefined, x: number, y: number, ignoreId = ''): { offered: ('icefield' | 'tundra')[]; free: ('icefield' | 'tundra')[] } {
  const zones = new Set<string>();
  for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 3; dy++) zones.add(zoneOf({ x: x + dx, y: y + dy }));
  const offered: ('icefield' | 'tundra')[] = zones.has('fertile') ? [] : zones.has('tundra') ? ['tundra'] : ['icefield', 'tundra'];
  const taken = new Set((placed ?? []).filter(one => inThisView(one) && one.id !== ignoreId && baseKind(one.kind) === 'hq' && one.allianceId === allianceId)
    .map(one => one.kind.split(':')[1] || zoneOf({ x: one.x + 1, y: one.y + 1 })));
  return { offered, free: offered.filter(one => !taken.has(one)) };
}
function hqZoneFor(allianceId: string | undefined, x: number, y: number): { zone?: 'icefield' | 'tundra'; problem?: string } {
  const { offered, free } = hqZonesAt(allianceId, x, y);
  if (!offered.length) return { problem: 'No HQ on Fertile Land.' };
  if (!free.length) return { problem: `The alliance has its ${offered.map(one => ZONE_NAMES[one]).join(' and ')} HQ${offered.length > 1 ? 's' : ''}.` };
  return { zone: placeZone && free.includes(placeZone) ? placeZone : free[0] };
}
function zoneChoices(): string {
  const tile = placeTile();
  if (!chosen || chosen.kind !== 'hq' || !tile) return '';
  const { free } = hqZonesAt(chosen.allianceId, ...tile);
  if (free.length < 2) return '';
  const zone = hqZoneFor(chosen.allianceId, ...tile).zone;
  return free.map(one => choiceChip(one, ZONE_NAMES[one], undefined, one === zone, 'data-hm-zone')).join('');
}
// The toolbar (her, 17 Dec, as Photoshop's and Figma's): the tools down the side, one strip on top for the views, the
// picked tool's options and the zoom. Each tool is one class with its key, shown on its button.
const ARROW_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3l13 8-6 1.5L9 19z"/></svg>';
const HAND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M8 12V5.5a1.5 1.5 0 013 0V11m0-6.5a1.5 1.5 0 013 0V11m0-5a1.5 1.5 0 013 0v7c0 4-2.5 7-6 7-2.5 0-4-1.2-5.5-3.5L4 13.5a1.4 1.4 0 012.2-1.7L8 14"/></svg>';
const FULL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';

abstract class MapTool {
  constructor(readonly id: string, readonly key: string, readonly name: string) {}
  abstract icon(): string;
  // Its key or its button.
  abstract use(): void;
  // Shift and its key: the next choice in its pop-up; a tool without one is simply picked.
  next(): void { this.use(); }
  isOn(): boolean { return activeToolId() === this.id; }
  shown(): boolean { return true; }
  popUp(): string { return ''; }
  // Its button: the picture, its key in the corner, its name and key on hover; a small corner mark when it has a pop-up.
  button(): string {
    const group = this instanceof PlaceTool;
    const attribute = group ? `data-hm-category="${this.id}"` : `data-hm-tool="${this.id}"`;
    return `<div class="hm-tool-spot"><button type="button" class="hm-tool${this.isOn() || openCategory === this.id ? ' on' : ''}${group ? ' group' : ''}" ${attribute}` +
      ` aria-label="${escapeForPage(this.name)}"><kbd class="hm-key">${this.key}</kbd>${this.icon()}` +
      `<span class="hm-tool-tip">${escapeForPage(this.name)}<kbd>${this.key}</kbd></span></button>${this.popUp()}</div>`;
  }
}
// V: nothing picked; a tap selects, a drag on what is selected moves it.
class SelectTool extends MapTool {
  icon(): string { return ARROW_ICON; }
  use(): void { handTool = false; waterTool = false; if (!cancelAll()) redraw(); }
}
// H: the hand only moves the map, never touches what is on it.
class HandTool extends MapTool {
  icon(): string { return HAND_ICON; }
  use(): void { cancelAll(); handTool = true; waterTool = false; redraw(); }
}
// The game's puddle for water (her, 18 Dec 23:50).
const WATER_PICTURE = 'map/lake/puddle';
// W: water only (her, 18 Dec 23:02: no mountains, no corner arrow). Tiles are never added or taken away: a lake is the
// game's; only its look changes, and locking finishes it.
class WaterTool extends MapTool {
  icon(): string { return pictureMarkup(WATER_PICTURE); }
  use(): void { cancelAll(); handTool = false; waterTool = true; redraw(); }
}
// The tools that place: each holds one category and remembers what was last picked in it (her, 17 Dec: "if they only
// use the keyboard, that should just give them the last thing they used").
class PlaceTool extends MapTool {
  category(): Category | undefined { return categories().find(one => one.id === this.id); }
  // Alliance resources and the old water-and-mountains painter stay in the code, not shown (her, 18 Dec 23:02: keep it in
  // case the map changes).
  override shown(): boolean { return !!this.category() && !HIDDEN_PLACE_TOOLS.includes(this.id) && (this.id !== 'facilities' || !!hooks?.isOwner); }
  override icon(): string { return pictureMarkup((lastPicked[this.id] ?? this.category())?.picture ?? ''); }
  override popUp(): string {
    const category = this.category();
    return category && openCategory === this.id ? `<div class="hm-flyout">${flyoutMarkup(category)}</div>` : '';
  }
  // What its pop-up offers, in order: the alliances (banners, HQs, traps), the levels of the facility type picked, or
  // its elements.
  choices(): PlaceOption[] {
    const category = this.category();
    if (!category) return [];
    if (ALLIANCE_CATEGORIES.includes(this.id))
      return allianceGroups(placeable().filter(one => !one.isStateAlliance)).flat().map(one => withAlliance(category.options[0], one.id));
    return choicesFor(category).filter(one => !isFixed(one.kind));
  }
  use(): void {
    handTool = false;
    const last = lastPicked[this.id];
    if (last) { pickOption(last); return; }
    cancelAll(); openCategory = this.id; redraw();
  }
  override next(): void {
    const list = this.choices();
    if (!list.length) { this.use(); return; }
    const now = chosen && categoryOf(chosen)?.id === this.id ? chosen : lastPicked[this.id];
    const index = list.findIndex(one => one.kind === now?.kind && one.allianceId === now?.allianceId);
    pickOption(list[(index + 1) % list.length]);
  }
}
const HIDDEN_PLACE_TOOLS = ['resources', 'obstacles'];
let toolList: MapTool[] | null = null;
// The tools in their order; facilities' key is C, F being full screen as in Photoshop (her, 17 Dec 22:26).
function tools(): MapTool[] {
  toolList ??= [new SelectTool('select', 'V', 'Select and move'), new HandTool('hand', 'H', 'Hand (or hold Space)'),
    new PlaceTool('banners', 'B', 'Banner'), new PlaceTool('hqs', 'A', 'Alliance HQ'), new PlaceTool('traps', 'T', 'Bear trap'),
    new PlaceTool('resources', 'R', 'Alliance resources'), new PlaceTool('facilities', 'C', 'Facility'), new PlaceTool('obstacles', '', 'Water and mountains'),
    new WaterTool('water', 'W', 'Water')];
  return toolList;
}
function activeToolId(): string {
  if (handTool) return 'hand';
  if (waterTool && !chosen) return 'water';
  return chosen ? categoryOf(chosen)?.id ?? '' : 'select';
}
// An element picked, from the pop-up or by key: it is what gets placed; a tile already selected fills X and Y.
function pickOption(option: PlaceOption, focusX = false): void {
  chosen = option;
  const category = categoryOf(option);
  if (category) lastPicked[category.id] = option;
  handTool = false; waterTool = false; listOpen = false; openCategory = '';
  placeX = pickedTile ? String(pickedTile[0]) : ''; placeY = pickedTile ? String(pickedTile[1]) : ''; placeNumber = 0; placeZone = '';
  selectedId = ''; selectedCity = ''; pickedTile = null; problem = '';
  redraw();
  if (focusX) window.setTimeout(() => document.querySelector<HTMLInputElement>('.hive-page .hm-place-x')?.focus(), 30);
}

// Castle skins: a second column beside the tools, two pictures a row, for the selected castle (her, 19 Dec 04:05,
// 05:05). Each picture keeps its size on the map next to the others (her 05:10: the plain castle no bigger than it is).
// The plain castle and the FC castle first, then the Frost Spheres, then the rest by name; the castle's own is lit.
const SKIN_BOX = 40;   // one button, as the tools' 2.5rem
const SKIN_PAIRS: [string, string][] = [['deep-connection', 'sweet-memories']];
function skinChoices(): { skin: string; picture: Picture; name: string }[] {
  const named = Object.keys(PICTURES).filter(key => key.startsWith('castle-skin-')).map(key => key.slice('castle-skin-'.length));
  const spheres = named.filter(one => one.startsWith('frost-sphere-')).sort();
  const rest = named.filter(one => !spheres.includes(one)).sort();
  const words = (slug: string) => slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ').replace(/ (I+|\d)$/, (_all, n) => ' ' + (/\d/.test(n) ? 'I'.repeat(Number(n)) : n));
  const list = [{ skin: 'plain', picture: PICTURES['castle-other'], name: 'Castle' }, { skin: 'fc', picture: PICTURES['castle-fc'], name: 'FC castle' },
    ...[...spheres, ...rest].map(skin => ({ skin, picture: PICTURES[`castle-skin-${skin}`], name: words(skin) }))];
  // Skins that go together sit side by side in one row, left and right (her, 19 Dec 06:02: the blue box and the
  // pink box)
  for (const [left, right] of SKIN_PAIRS) {
    const second = list.findIndex(one => one.skin === right);
    if (second < 0) continue;
    const [moved] = list.splice(second, 1);
    let first = list.findIndex(one => one.skin === left);
    if (first < 0) { list.splice(second, 0, moved); continue; }
    // the pair starts a row: the one before it moves after it
    if (first % 2 === 1) { const [before] = list.splice(first - 1, 1); first -= 1; list.splice(first + 1, 0, before); }
    list.splice(first + 1, 0, moved);
  }
  return list;
}
// A picture's width on the map, in tiles of its 2x2: its base covers fit of the tiles, the base is baseWidth of it.
const mapWidth = (picture: Picture) => picture.fit / picture.baseWidth;
function skinsMarkup(): string {
  const city = selectedCity ? keptObjects?.cityObjects.find(one => one.id === selectedCity) : undefined;
  if (!city || !hooks) return '';
  if (!(hooks.isAdmin || hooks.isMapKeeper || hooks.setsAnySkin || (hooks.ownPlayerIds ?? []).includes(city.id))) return '';
  const choices = skinChoices();
  const scale = Math.min(...choices.map(one => (SKIN_BOX - 4) / Math.max(mapWidth(one.picture), mapWidth(one.picture) * one.picture.heightToWidth)));
  const now = city.object.skin;
  // it slides in only when it opens, not each time the castle changes
  const stays = !!document.querySelector('.hive-page .hm-skins');
  return `<div class="hm-skins${stays ? ' stays' : ''}" aria-label="Castle skin">` + choices.map(one => {
    const width = mapWidth(one.picture) * scale;
    return `<button type="button" class="hm-skin${one.skin === now ? ' open' : ''}" data-hm-action="skin" data-hm-skin="${one.skin}" title="${escapeForPage(one.name)}" aria-label="${escapeForPage(one.name)}">` +
      `<img src="${imageUrl(one.picture.file)}" alt="" style="width:${width.toFixed(1)}px"></button>`;
  }).join('') + '</div>';
}
// A skin under the pointer is shown big beside the column, at once (her, 19 Dec 05:39 and 05:52); on a phone, a finger held a second on it does the same, and
// that press picks nothing. One picture for the map, outside the column so it is not cut: beside the column, or above
// it where the column lies along the bottom (phone).
let skinBigTimer = 0, skinHoverWatched = false, skinHeldBig = false;
function showSkinBig(button: HTMLElement): void {
  const window_ = button.closest<HTMLElement>('.hm-window'), column = button.closest<HTMLElement>('.hm-skins');
  const source = button.querySelector('img')?.getAttribute('src');
  if (!window_ || !column || !source || !button.isConnected) return;
  const place = window_.getBoundingClientRect(), from = button.getBoundingClientRect(), side = column.getBoundingClientRect();
  const big = document.createElement('img');
  big.className = 'hm-skin-big'; big.src = source; big.alt = '';
  const size = Math.min(160, place.height - 16, place.width - 16);
  const along = side.width > side.height;
  const left = along ? from.left + from.width / 2 - place.left - size / 2 : side.right - place.left + 8;
  const top = along ? side.top - place.top - size - 8 : from.top + from.height / 2 - place.top - size / 2;
  big.style.left = `${Math.max(8, Math.min(place.width - size - 8, left))}px`;
  big.style.top = `${Math.max(8, Math.min(place.height - size - 8, top))}px`;
  big.style.width = big.style.height = `${size}px`;
  window_.appendChild(big);
}
function watchSkinHover(): void {
  const hide = () => { window.clearTimeout(skinBigTimer); document.querySelector('.hive-page .hm-skin-big')?.remove(); };
  const buttonOf = (event: Event) => (event.target as Element | null)?.closest?.<HTMLElement>('.hive-page .hm-skin') ?? null;
  document.addEventListener('pointerover', event => {
    const button = buttonOf(event);
    if (!button || event.pointerType !== 'mouse') return;
    hide();
    showSkinBig(button);    // at once (her, 19 Dec 05:52: "show me the big picture when I move")
  });
  document.addEventListener('pointerdown', event => {
    const button = buttonOf(event);
    skinHeldBig = false;
    if (!button || event.pointerType === 'mouse') return;
    hide();
    skinBigTimer = window.setTimeout(() => { skinHeldBig = true; showSkinBig(button); }, 1000);
  });
  for (const ending of ['pointerup', 'pointercancel'] as const) document.addEventListener(ending, event => {
    if (event.pointerType !== 'mouse') { window.clearTimeout(skinBigTimer); if (!skinHeldBig) hide(); }
  });
  // a held picture stays until the finger touches anywhere else
  document.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse' && !buttonOf(event)) hide(); }, true);
  document.addEventListener('pointerout', event => { if (buttonOf(event) && (event as PointerEvent).pointerType === 'mouse') hide(); });
  // a pick draws the buttons again, so the one left under the pointer never says it was left (her, 19 Dec 05:58):
  // the picture also goes as soon as the pointer moves anywhere off the skins
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !buttonOf(event) && document.querySelector('.hive-page .hm-skin-big')) hide();
  });
  document.addEventListener('contextmenu', event => { if (buttonOf(event)) event.preventDefault(); });
}
// Down the side: the arrow and the hand, a line, then the tools that place.
function railMarkup(): string {
  const shown = tools().filter(one => one.shown());
  const places = (one: MapTool): boolean => one instanceof PlaceTool || one instanceof WaterTool;
  return '<nav class="hm-rail" aria-label="Tools">' + shown.filter(one => !places(one)).map(one => one.button()).join('') +
    '<span class="hm-rail-line"></span>' + shown.filter(places).map(one => one.button()).join('') + '</nav>';
}
// On top: Now or Plan, Territory or Squares; then what is being placed (its picture, name, alliance, X, Y, the cross
// and the tick with their keys) or, with nothing picked, the X and Y to go to; on the right the shortcuts, the zoom,
// the whole map and full screen.
function stripMarkup(): string {
  // Territory and Squares, a gap, then the shortcuts and full screen (her, 18 Dec 23:18-23:20). No zoom buttons and no
  // whole map: the mouse and the fingers zoom (Ctrl +, Ctrl − and Ctrl 0 stay as keys).
  const end = '<div class="hm-strip-end">' + importMarkup() + territorySquaresMarkup() + showFarMarkup() +
    `<button type="button" class="hm-strip-button hm-help${shortcutsOpen ? ' on' : ''}" data-hm-action="shortcuts" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>` +
    `<button type="button" class="hm-strip-button" data-hm-action="full-screen" aria-label="Full screen" title="Full screen (F)">${FULL_ICON}</button></div>`;
  return `<div class="hm-strip">${chosen ? placingMarkup() : (waterTool ? lakeCountMarkup() : '') + coordinatesMarkup()}` +
    (problem ? `<p class="hm-problem">${escapeForPage(problem)}</p>` : '') + end + '</div>';
}
// With Water picked, before X and Y: the tool's own picture, how many lakes are locked, and a search for the next one
// still open (her, 18 Dec 22:58-23:05).
const FIND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
function lakeCountMarkup(): string {
  const lakes = lakeShapes();
  const locked = lakes.filter(one => one.locked).length;
  return `<div class="hm-lakes"><span class="hm-lakes-icon">${pictureMarkup(WATER_PICTURE)}</span><span>Locked ${locked}/${lakes.length}</span>` +
    `<button type="button" class="hm-strip-button" data-hm-action="find-lake" title="Find next" aria-label="Find next">${FIND_ICON}</button></div>`;
}
// Every lake once: its shape, whether it is locked, and its first tile.
function lakeShapes(): { shapeId: string; locked: boolean; x: number; y: number }[] {
  const seen = new Map<string, { shapeId: string; locked: boolean; x: number; y: number }>();
  for (const one of placed ?? []) {
    if (one.kind !== 'lake' || !one.shapeId) continue;
    const had = seen.get(one.shapeId);
    if (!had || one.x * 1200 + one.y < had.x * 1200 + had.y) seen.set(one.shapeId, { shapeId: one.shapeId, locked: !!one.locked, x: one.x, y: one.y });
  }
  return Array.from(seen.values()).sort((a, b) => a.x * 1200 + a.y - (b.x * 1200 + b.y));
}
function placingMarkup(): string {
  if (!chosen || !hooks) return '';
  const category = categoryOf(chosen);
  const forAlliance = !!category && ALLIANCE_CATEGORIES.includes(category.id);
  const tool = tools().find(one => one.id === category?.id);
  const name = forAlliance ? tool?.name ?? '' : chosen.kind.startsWith('facility-') ? `${chosen.label} ${facilityType}`.trim() : chosen.label;
  const alliance = chosen.allianceId ? hooks.pickList.find(one => one.id === chosen?.allianceId) : undefined;
  // The alliance: tapping it opens the tool's pop-up to choose another.
  const chip = forAlliance && category ? `<button type="button" class="fort-choice held hm-strip-alliance" data-hm-category="${category.id}"` +
    `${alliance ? ` style="${allianceStyle(alliance)}"` : ''}>${escapeForPage(alliance?.tag ?? 'Alliance')}<span class="hm-caret" aria-hidden="true">▾</span></button>`
    // A facility's alliance chosen in the top bar before it is placed (her, 18 Dec 04:18): its list opens under the chip.
    : chosen.kind.startsWith('facility-') ? `<span class="hm-strip-pick"><button type="button" class="fort-choice held hm-strip-alliance" data-hm-action="facility-alliance"` +
      `${alliance ? ` style="${allianceStyle(alliance)}"` : ''}>${escapeForPage(alliance?.tag ?? 'Alliance')}<span class="hm-caret" aria-hidden="true">${listOpen ? '▴' : '▾'}</span></button>` +
      (listOpen ? `<div class="hm-object-list hm-strip-list">${allianceChoices('data-hm-place-alliance', chosen.allianceId ?? '')}</div>` : '') + '</span>' : '';
  const boxes = `<div class="hm-placer-tile"><label>X<input type="text" inputmode="numeric" maxlength="4" class="hm-place-x" value="${escapeForPage(placeX)}" aria-label="X"></label>` +
    `<label>Y<input type="text" inputmode="numeric" maxlength="4" class="hm-place-y" value="${escapeForPage(placeY)}" aria-label="Y"></label></div>`;
  const zones = chosen.kind === 'hq' ? `<div class="fort-choices hm-placer-zones">${zoneChoices()}</div>` : '';
  const actions = '<div class="hm-placer-actions">' +
    `<button type="button" class="quiet-word cancel" data-hm-action="place-cancel" aria-label="Cancel">${CANCEL_ICON}</button><kbd class="hm-hint">Esc</kbd>` +
    `<button type="button" class="quiet-word confirm" data-hm-action="place-confirm" aria-label="Place">${SAVE_ICON}</button><kbd class="hm-hint">Enter</kbd></div>`;
  return `<div class="hm-placing">${pictureMarkup(chosen.picture)}<b class="hm-placing-name">${escapeForPage(name)}</b>${chip}` +
    `<div class="hm-placer">${boxes}${zones}${actions}</div></div>`;
}
// The ? list: every shortcut, grouped.
function shortcutsMarkup(): string {
  if (!shortcutsOpen) return '';
  const row = (what: string, keys: string[]) => `<div class="hm-sheet-row"><span>${what}</span><span>${keys.map(one => `<kbd>${one}</kbd>`).join(' ')}</span></div>`;
  const toolRows = tools().filter(one => one.shown()).map(one => row(escapeForPage(one.name), [one.key])).join('');
  return '<div class="hm-sheet" role="dialog" aria-label="Keyboard shortcuts"><h4>Tools</h4>' + toolRows + row('Next in a tool\'s pop-up', ['Shift', 'letter']) +
    '<h4>Placing</h4>' + row('Place', ['Enter']) + row('Cancel', ['Esc']) + row('Remove what is selected', ['Delete']) +
    row('Move what is selected along X / Y', ['← →', '↑ ↓']) + row('Ten tiles at a time', ['Shift', 'arrow']) + row('Undo / redo a move', ['Ctrl Z', 'Ctrl Shift Z']) +
    '<h4>Map</h4>' + row('Up and down', ['Scroll']) + row('Sideways', ['Shift', 'Scroll']) + row('Zoom', ['Ctrl', 'Scroll']) + row('Zoom in / out', ['Ctrl +', 'Ctrl −']) +
    row('Move the map while placing', ['Space', 'drag']) + row('Whole map', ['Ctrl 0']) + row('Full screen', ['F']) + row('Import', ['E']) + row('Hide the toolbars', ['Tab']) +
    row('These shortcuts', ['?']) + '</div>';
}
// Full screen: the page goes full screen and only the map's card shows, so it stays when the page is drawn again.
function toggleFullScreen(): void {
  if (document.fullscreenElement) { void document.exitFullscreen(); return; }
  const done = document.documentElement.requestFullscreen?.();
  if (!done) { problem = 'This browser cannot show the map full screen.'; redraw(); return; }
  done.catch(() => { problem = 'This browser cannot show the map full screen.'; redraw(); });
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
// Where the map's units fall on the screen, worked out from its viewBox and its box, which is kept until the page
// scrolls, resizes or is drawn again: asking the browser (getScreenCTM) on every move of the pointer made it lay out
// the whole map each time (her, 18 Dec 03:47: lag).
let followAsked = false;
let territoryAsked = false;
let mapBox: { map: SVGSVGElement; box: DOMRect } | null = null;
function forgetMapBox(): void { mapBox = null; }
window.addEventListener('scroll', forgetMapBox, true);
window.addEventListener('resize', forgetMapBox);
document.addEventListener('fullscreenchange', forgetMapBox);
function screenMatrix(map: SVGSVGElement): DOMMatrix | null {
  if (!mapBox || mapBox.map !== map || !map.isConnected) mapBox = { map, box: mapBoxOf(map) };
  // what it shows now, slid or drawn
  const box = mapBox.box, view = shownViewOf(map) ?? map.viewBox.baseVal;
  if (!view || !view.width || !view.height || !box.width || !box.height) return map.getScreenCTM();
  // the default fit (xMidYMid meet): the whole viewBox inside the box, centred
  const scale = Math.min(box.width / view.width, box.height / view.height);
  return new DOMMatrix([scale, 0, 0, scale, box.left + (box.width - view.width * scale) / 2 - view.x * scale,
    box.top + (box.height - view.height * scale) / 2 - view.y * scale]);
}
function tileAt(map: SVGSVGElement, clientX: number, clientY: number): [number, number] | null {
  const matrix = screenMatrix(map);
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
  // water or a mountain beside a locked one would change its shore
  if ((kind === 'lake' || kind === 'mountain') && !hooks?.isMapKeeper && !hooks?.isAdmin && (placed ?? []).some(one => one.kind === kind && one.locked &&
    Math.abs(one.x - x) + Math.abs(one.y - y) === 1)) return `That touches a locked ${kind}.`;
  return '';
}
// The placed item covering a tile on this view, if any: a placed item is picked by any of its tiles (her, 17:17).
function itemOnTile(x: number, y: number): PlacedElement | undefined {
  // Alliance resources are never picked: a tap on one picks the tile under it (her, 19 Dec 00:07).
  return (placed ?? []).filter(inThisView).find(one => !isResource(one.kind) && insideArea({ x: one.x, y: one.y, size: optionOf(one)?.size ?? 1 }, x, y));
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

// The ghost of the chosen item under the mouse (her, 16:51): the object being placed, as the map objects draw placing
// (each tile blue where it fits, red where it does not; a banner's or HQ's whole square of territory, a little more
// intense), with its picture.
function ghostMarkup(option: PlaceOption, x: number, y: number, ignoreId = ''): string {
  const allianceId = option.allianceId ?? (option.kind === 'hq' ? allianceUnder(x, y, option.size, ignoreId) ?? undefined : undefined);
  const zone = option.kind === 'hq' && !ignoreId ? hqZoneFor(allianceId, x, y).zone : undefined;
  const object = objectFor(option.kind, x, y, allianceId, Number.MAX_SAFE_INTEGER, zone);
  const blocked: Tile[] = object.tiles().filter(tile => tileProblem(option.kind, tile.x, tile.y, ignoreId));
  const look = withOwnLookIds('hm-ghost', () => object.draw(blocked.length ? 'placingBlocked' : 'placingFits', 'near', owner => owner ? colourFor(owner) : OWN_BLUE, blocked));
  return look.area + look.mark + `<g class="hm-ghost-picture">${look.picture}</g>`;
}

// Placing ends build mode (but for banners, which keep going until a right click) and closes the choices, and leaves
// nothing selected (her, 19:07). An HQ or a trap takes the
// alliance whose territory it stands on, or asks.
// One placing at a time: a second Enter or tap while the first is being saved placed the same banner five times on one
// tile (16 Dec, X:728 Y:478).
let placing = false;
async function place(option: PlaceOption, x: number, y: number): Promise<boolean> {
  if (!hooks || placing) return false;
  placing = true;
  try { return await placeNow(option, x, y); } finally { placing = false; }
}
async function placeNow(option: PlaceOption, x: number, y: number): Promise<boolean> {
  if (!hooks) return false;
  const refused = whyNotHere(option.kind, x, y);
  if (refused) { problem = `Not placed at X:${x} Y:${y}: ${refused}`; redraw(); return false; }
  // A banner, an HQ or a trap is placed with its alliance; one carried from the column without one takes the alliance
  // whose territory it stands on (her, 19:07).
  const allianceId = option.allianceId ?? (takesAlliance(option.kind) ? allianceUnder(x, y, option.size) : null);
  if (takesAlliance(option.kind) && !option.kind.startsWith('facility-') && !allianceId) { problem = 'Choose the alliance first.'; redraw(); return false; }
  let kind = option.kind.startsWith('facility-') && facilityType ? `${option.kind}:${facilityType}` : option.kind;
  if (FORT_COUNTS[option.kind]) {
    const number = fortNumberFor(option.kind);
    const name = option.kind === 'stronghold' ? 'Stronghold' : 'Fortress';
    if (!number) { problem = `All ${FORT_COUNTS[option.kind]} are on the map.`; redraw(); return false; }
    if (number > FORT_COUNTS[option.kind]) { problem = `${name}s go from 1 to ${FORT_COUNTS[option.kind]}.`; redraw(); return false; }
    if (!freeNumbers(option.kind).includes(number)) { problem = `${name} No. ${number} is on the map.`; redraw(); return false; }
    kind = `${option.kind}:${number}`;
  }
  if (option.kind === 'hq') {
    const { zone, problem: why } = hqZoneFor(allianceId ?? undefined, x, y);
    if (!zone) { problem = `Not placed at X:${x} Y:${y}: ${why}`; redraw(); return false; }
    kind = `hq:${zone}`;
  }
  try {
    const item = await placeMapElement(hooks.stateNumber, { kind, x, y, allianceId, map: option.map === 'both' ? 'both' : viewIsPlan() ? 'plan' : 'current', planOf: option.map === 'both' ? undefined : hooks.planOf });
    placed = [...(placed ?? []), item];
    // Banners go down one after another until a right click (her, 16 Dec 15:18: "only for banners"); everything else
    // ends build mode once placed.
    if (option.kind !== 'banner' && !isObstacle(option.kind)) chosen = null;
    // After a facility, the next starts from its type again (her, 18 Dec 04:18).
    if (option.kind.startsWith('facility-')) { facilityType = ''; delete lastPicked.facilities; }
    openCategory = ''; selectedId = ''; selectedCity = ''; pickedTile = null; problem = '';
    placeX = ''; placeY = ''; placeZone = ''; placeNumber = 0;
  } catch (error) {
    problem = `Not placed: ${(error as Error).message}`;
  }
  redraw();
  if (chosen) window.setTimeout(() => document.querySelector<HTMLInputElement>('.hive-page .hm-place-x')?.focus(), 30);
  return true;
}

// Each move's starting tile, last first: Ctrl+Z puts the last moved item back where it was (her, 16 Dec 15:30).
const moves: { id: string; x: number; y: number }[] = [];
// Moves undone, for Ctrl+Shift+Z; a new move empties it.
const redoMoves: { id: string; x: number; y: number }[] = [];
async function move(id: string, x: number, y: number, undoing = false, redoing = false): Promise<void> {
  const item = placed?.find(one => one.id === id);
  if (!hooks || !item || !mayMove(item)) return;
  const from = { id, x: item.x, y: item.y };
  const refused = whyNotHere(item.kind, x, y, item.id);
  if (refused) { problem = `Not moved to X:${x} Y:${y}: ${refused}`; redraw(); return; }
  try {
    await moveMapElement(item.id, x, y);
    item.x = x;
    item.y = y;
    if (!undoing) moves.push(from);
    if (!undoing && !redoing) redoMoves.length = 0;
    problem = '';
  } catch (error) {
    problem = `Not moved: ${(error as Error).message}`;
  }
  redraw();
}

// Dragging a placed item to move it (her, 16:16: "select and drag"): press on it, drag, let go on the new tile. While an
// item is held the map does not pan (hiveCarries, given to map-pan-zoom as busy).
let dragging: { id: string; from: [number, number]; to: [number, number]; map: SVGSVGElement } | null = null;
// A click right after a drag ends is the drag's own, not a tap; only that one is skipped.
let skipClickUntil = 0;
let carrying: PlaceOption | null = null;
let pressed: { option: PlaceOption; x: number; y: number } | null = null;
export function hiveCarries(): boolean {
  return dragging !== null || carrying !== null || painting !== null;
}
const isObstacle = (kind?: string) => kind === 'mountain' || kind === 'lake';
// A stroke of mountain or water being painted: the tiles it has crossed so far.
let painting: { map: SVGSVGElement; tiles: Map<string, [number, number]>; last?: [number, number] } | null = null;
// Mountains and water as the map draws them. Water: the game's lake pieces, one per tile (LakeShape, her screenshots
// 17 Dec). Mountains: their tiles as one shape with a soft ragged edge, stand-in colour until her pictures come.
// The lakes worked out once (her, 19 Dec 00:03): their pieces, grouped into lakes, and the puddles; worked out again
// only when a lake's tiles, corners or picked pieces change, never because the map moved.
let lakesWorked: { key: string; lakeTiles: Tile[]; pieces: ReturnType<LakeShape['pieces']>; groups: ReturnType<LakeShape['pieces']>[]; puddles: Tile[] } | null = null;
function workedLakes(items: PlacedElement[]) {
  const lakeTiles = items.filter(one => one.kind === 'lake').map(one => ({ x: one.x, y: one.y }));
  let sum = 0, mixed = 0;
  for (const one of lakeTiles) { const code = one.x * 1200 + one.y; sum += code; mixed = (mixed * 31 + code) % 1000000007; }
  const picks = Array.from(lakePicks).map(([key, piece]) => key + piece).sort().join(';');
  const key = `${lakeTiles.length}|${sum}|${mixed}|${landCorners.map(one => `${one.x},${one.y},${one.ice ? 1 : 0}`).join(';')}|${picks}`;
  if (lakesWorked?.key === key) return lakesWorked;
  const shape = new LakeShape(lakeTiles, landCorners, lakePicks);
  const pieces = shape.pieces();
  lakesWorked = { key, lakeTiles, pieces, groups: lakesOf(pieces), puddles: shape.puddleTiles() };
  return lakesWorked;
}
// The map is drawn once (her, 19 Dec 00:45): every lake is one picture, a small one for the whole map and, for the lakes
// seen up close, a sharp one over it (with the ice's cracks and light), made in workers so the page keeps answering.
// A lake whose look changes, or that is locked, gets new pictures in place of the old ones (her, 19 Dec 00:03).
const lakePlaceOf = (piece: { x: number; y: number; file: string }): LakePiecePlace => {
  const [middleX, middleY] = at(piece.x + 0.5, piece.y + 0.5);
  return { file: imageUrl(piece.file), left: middleX - HALF_WIDTH, top: middleY - HALF_HEIGHT, width: TILE_WIDTH, height: 1 };
};
// The lakes seen up close so far, by their first piece: their sharp pictures are made and kept.
const sharpLakes = new Set<string>();
const lakeKey = (group: { x: number; y: number }[]) => `${group[0].x},${group[0].y}`;
function lakesMarkup(items: PlacedElement[]): string {
  const { lakeTiles, groups, puddles } = workedLakes(items);
  const asPicture = (one: { href: string; left: number; top: number; width: number; height: number }, className: string) =>
    `<image class="${className}" href="${one.href}" x="${one.left.toFixed(3)}" y="${one.top.toFixed(3)}" width="${one.width.toFixed(3)}" height="${one.height.toFixed(3)}" preserveAspectRatio="none"/>`;
  const pictures = groups.map(group => {
    const places = group.map(lakePlaceOf);
    const small = LakeCracks.picture(places, 16, () => soonRedrawObstacles(), true);
    const sharp = sharpLakes.has(lakeKey(group)) ? LakeCracks.picture(places, 2, () => soonRedrawObstacles(), true) : null;
    return (small ? asPicture(small, 'hm-lake-small') : '') + (sharp ? asPicture(sharp, 'hm-lake-sharp') : '');
  }).join('');
  // Water too small for ice corners (1-3 tiles, a line one tile wide): the game's puddle on each tile, a shape
  // players know from the first tile (her, 18 Dec 00:03: one tile made "a rectangle instead of a puddle").
  const lake = pictures + puddlesMarkup(puddles, lakeTiles);
  return lake ? `<g class="hm-obstacle hm-lake">${lake}</g>` : '';
}
// The lakes on the screen once it is close enough to see them sharp: their sharp pictures are asked for.
let sharpTimer = 0;
function askSharpLakes(map: SVGSVGElement): void {
  window.clearTimeout(sharpTimer);
  sharpTimer = window.setTimeout(() => {
    const view = shownViewOf(map);
    if (!view || !map.clientWidth || view.width / map.clientWidth > CASTLES_GONE || !lakesWorked) return;
    let added = false;
    for (const group of lakesWorked.groups) {
      const key = lakeKey(group);
      if (sharpLakes.has(key)) continue;
      const places = group.map(lakePlaceOf);
      const left = Math.min(...places.map(p => p.left)), right = Math.max(...places.map(p => p.left + p.width));
      const top = Math.min(...places.map(p => p.top)), bottom = Math.max(...places.map(p => p.top + p.height));
      if (right < view.x || left > view.x + view.width || bottom < view.y || top > view.y + view.height) continue;
      sharpLakes.add(key); added = true;
    }
    if (added) redrawObstacles();
  }, 250);
}
// A mountain whose tiles fill a size she sent a picture for is drawn with that picture (her, 21 Dec 03:46); any other
// keeps the stand-in shape.
function mountainsMarkup(items: PlacedElement[]): string {
  const all = items.filter(one => one.kind === 'mountain').map(one => ({ x: one.x, y: one.y }));
  let pictures = '';
  const plain: { x: number; y: number }[] = [];
  for (const mountain of MountainPicture.mountainsOf(all)) {
    if (!mountain.some(one => nearRegion(one.x, one.y, 1, 12))) continue;
    const found = MountainPicture.forTiles(mountain);
    if (found) pictures += found.picture.markup(found.x, found.y, at);
    else plain.push(...mountain.filter(one => nearRegion(one.x, one.y, 1, 3)));
  }
  const mountainPath = plain.map(one => `M${corners(one.x, one.y, 1)}Z`).join(' ');
  const stand = plain.length ? `<g class="hm-obstacle hm-mountain" filter="url(#hm-ragged-small)"><path d="${mountainPath}" fill="#8C90A6" stroke="#8C90A6" stroke-width="0.06"/></g>` : '';
  return (pictures ? `<g class="hm-obstacle hm-mountain-pictures">${pictures}</g>` : '') + stand;
}

// Lake pieces grouped into lakes: pieces that touch, by a side or a corner.
function lakesOf<T extends { x: number; y: number }>(pieces: T[]): T[][] {
  const byKey = new Map<string, T>(pieces.map(one => [`${one.x},${one.y}`, one])), seen = new Set<string>(), groups: T[][] = [];
  for (const start of pieces) {
    const startKey = `${start.x},${start.y}`; if (seen.has(startKey)) continue;
    const group: T[] = [], queue = [start]; seen.add(startKey);
    while (queue.length) {
      const one = queue.pop()!; group.push(one);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const key = `${one.x + dx},${one.y + dy}`, next = byKey.get(key);
        if (next && !seen.has(key)) { seen.add(key); queue.push(next); }
      }
    }
    groups.push(group);
  }
  return groups;
}

// The game's puddle, rounder and in the middle of its tile (her, 18 Dec 00:05): drawn a little smaller than the tile,
// the middle of the water (271, 202 of its 550 x 390 picture) on the tile's middle, its corners faded into an oval
// that lies flat on the ground like the tile. Under them, one soft shape of water joins puddles side by side and a
// puddle to the lake beside it, at the lake's nearest ice (her, 00:09-00:12: "connect them", "in a nicer way").
const PUDDLE_MIDDLE = { x: 271 / 550, y: 202 / 390 }, PUDDLE_WIDTH = TILE_WIDTH * 0.855, PUDDLE_HEIGHT = 0.775;
function puddlesMarkup(tiles: Tile[], lakeTiles: Tile[]): string {
  if (!tiles.length) return '';
  const round = '<defs><radialGradient id="hm-puddle-oval" cx="0.493" cy="0.518" r="0.37"><stop offset="0.8" stop-color="#fff"/>' +
    '<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="hm-puddle-round" maskContentUnits="objectBoundingBox">' +
    '<rect width="1" height="1" fill="url(#hm-puddle-oval)"/></mask></defs>';
  const puddles = new Set(tiles.map(one => `${one.x},${one.y}`));
  const water = new Set(lakeTiles.map(one => `${one.x},${one.y}`));
  const middle = (one: Tile) => ({ u: one.x + 0.5, v: one.y + 0.5 });
  // A corner is the lake's ice where all four tiles around it are water.
  const isIce = (u: number, v: number) => [[-1, -1], [0, -1], [-1, 0], [0, 0]].every(([dx, dy]) => water.has(`${u + dx},${v + dy}`));
  const joins: [{ u: number; v: number }, { u: number; v: number }][] = [];
  for (const one of tiles) {
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const key = `${one.x + dx},${one.y + dy}`;
      if (puddles.has(key)) { if (dx + dy > 0) joins.push([middle(one), { u: one.x + dx + 0.5, v: one.y + dy + 0.5 }]); continue; }
      if (!water.has(key)) continue;
      // the lake beside it: to its nearest ice corner
      const nx = one.x + dx, ny = one.y + dy;
      const ice = [[nx, ny], [nx + 1, ny], [nx, ny + 1], [nx + 1, ny + 1]].filter(([u, v]) => isIce(u, v))
        .sort((a, b) => Math.hypot(a[0] - one.x - 0.5, a[1] - one.y - 0.5) - Math.hypot(b[0] - one.x - 0.5, b[1] - one.y - 0.5))[0];
      joins.push([middle(one), ice ? { u: ice[0], v: ice[1] } : { u: nx + 0.5, v: ny + 0.5 }]);
    }
  }
  const shape = PuddleWater.picture(tiles.map(middle), joins, HALF_WIDTH, HALF_HEIGHT);
  const channel = shape ? `<image href="${shape.href}" x="${shape.left.toFixed(3)}" y="${shape.top.toFixed(3)}" width="${shape.width.toFixed(3)}"` +
    ` height="${shape.height.toFixed(3)}" preserveAspectRatio="none"/>` : '';
  return round + channel + tiles.map(tile => {
    const [middleX, middleY] = at(tile.x + 0.5, tile.y + 0.5);
    const left = middleX - PUDDLE_MIDDLE.x * PUDDLE_WIDTH, top = middleY - PUDDLE_MIDDLE.y * PUDDLE_HEIGHT;
    return `<image href="${imageUrl('map/lake/puddle')}" x="${left.toFixed(3)}" y="${top.toFixed(3)}" width="${PUDDLE_WIDTH.toFixed(3)}"` +
      ` height="${PUDDLE_HEIGHT}" preserveAspectRatio="none" mask="url(#hm-puddle-round)"/>`;
  }).join('');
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
  const category = categories().find(one => one.id === categoryId);
  return category ? choicesFor(category)[Number(index)] ?? null : null;
};
const typedTile = (): [number, number] | null => {
  const x = Number(typedX), y = Number(typedY);
  return typedX !== '' && typedY !== '' && Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < SIDE && y < SIDE ? [x, y] : null;
};
const anythingSelected = () => !!(selectedId || selectedCity || pickedTile);
// The chosen element can go down: it has its alliance, or needs none.
const ready = () => !!chosen && (!takesAlliance(chosen.kind) || !!chosen.allianceId);
const allianceStyle = (alliance: Alliance) => bannerStyle(alliance);

function withAlliance(option: PlaceOption, allianceId: string): PlaceOption {
  return { ...option, allianceId: allianceId || undefined, picture: option.kind === 'banner' ? BANNER_PICTURES[allianceId] ?? option.picture : option.picture };
}
// The chosen element's ghost on a typed tile.
function showPlaced(tile: [number, number]): void {
  const layer = document.querySelector<SVGGElement>('.hive-page svg.hm-map .hm-hover');
  if (!layer || !chosen || !ready()) return;
  layer.dataset.tile = '';
  layer.innerHTML = ghostMarkup(chosen, ...tile);
}
function chooseAllianceFor(id: string, allianceId: string | null): void {
  const item = placed?.find(one => one.id === id);
  pickingFor = '';
  if (item) {
    setMapElementAlliance(id, allianceId).then(() => { item.allianceId = allianceId; problem = ''; })
      .catch(error => { problem = `Alliance not saved: ${(error as Error).message}`; }).finally(() => redraw());
  }
  redraw();
}

let watching = false;
// The map on the page, its hover layer and mark, and clearing what the pointer showed over it.
const mapOf = () => document.querySelector<SVGSVGElement>('.hive-page svg.hm-map');
const layerOf = (map: SVGSVGElement) => map.querySelector<SVGGElement>('.hm-hover');
const hoverOf = (map: SVGSVGElement) => map.querySelector<SVGGElement>('.hm-hover-mark');
function clearUnder(map: SVGSVGElement): void {
  const layer = layerOf(map);
  if (layer) { layer.innerHTML = ''; layer.dataset.tile = ''; }
  const hover = hoverOf(map);
  if (hover) hover.innerHTML = '';
  const readout = map.closest('.hm-card')?.querySelector<HTMLElement>('.hm-readout');
  if (readout) readout.textContent = '';
}

// The keyboard shortcuts (her, 17 Dec: single letters, as in Photoshop and Figma). Not while typing letters in a box
// (the alliance's tag); in the boxes that take only numbers (X, Y) the letters still pick tools.
function shortcut(event: KeyboardEvent): boolean {
  const field = (event.target as Element | null)?.closest?.('input, textarea, select');
  const inNumbers = field instanceof HTMLInputElement && field.inputMode === 'numeric';
  if (field && !inNumbers) return false;
  const key = event.key;
  const control = event.ctrlKey || event.metaKey;
  const map = mapOf();
  if (control) {
    if (event.altKey || !map) return false;
    if (key === '0') { showWholeMap(map); return true; }
    if (key === '=' || key === '+') { zoomMapBy(map, 1.25); return true; }
    if (key === '-') { zoomMapBy(map, 0.8); return true; }
    return false;
  }
  if (event.altKey) return false;
  if (key === '?') { shortcutsOpen = !shortcutsOpen; redraw(); return true; }
  const letter = key.length === 1 ? key.toLowerCase() : '';
  if (letter === 'f') { toggleFullScreen(); return true; }
  if (letter === 'e' && importMarkup()) { importOpen = !importOpen; redraw(); return true; }
  const tool = letter ? tools().find(one => one.key.toLowerCase() === letter && one.shown()) : undefined;
  if (tool) { if (event.shiftKey) tool.next(); else tool.use(); return true; }
  // The rest only outside the boxes, where these keys type and erase.
  if (inNumbers) return false;
  if (key === ' ') {
    if (!spaceHeld) { spaceHeld = true; document.querySelector('.hive-page .hm-card')?.classList.add('hand'); }
    return true;
  }
  if (key === 'Tab') { toolbarsHidden = !toolbarsHidden; redraw(); return true; }
  if (key === 'Enter' && chosen) { document.querySelector<HTMLElement>('.hive-page .hm-placer [data-hm-action="place-confirm"]')?.click(); return true; }
  if (key === 'Delete' || key === 'Backspace') {
    const bin = document.querySelector<HTMLElement>('.hive-page .hm-object-bar [data-hm-action="remove"]');
    if (!bin) return false;
    bin.click();
    return true;
  }
  // The arrows move what is selected along the game's X (left, right) and Y (down, up); with Shift, ten tiles.
  const steps: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const item = placed?.find(one => one.id === selectedId);
  if (steps[key] && item && mayMove(item)) {
    const far = event.shiftKey ? 10 : 1;
    void move(item.id, item.x + steps[key][0] * far, item.y + steps[key][1] * far);
    return true;
  }
  return false;
}

// Escape or a right click ends what is going on: the alliance question, build mode, a drag, the selection and the open
// choices (her, 16:51 and 18:04).
function cancelAll(): boolean {
  if (!chosen && !dragging && !carrying && !anythingSelected() && !openCategory && !pickingFor && !problem && !shortcutsOpen) return false;
  if (dragging) dragging.map.querySelector(`[data-placed="${CSS.escape(dragging.id)}"]`)?.removeAttribute('transform');
  chosen = null; dragging = null; carrying = null; pressed = null; pickedTile = null; problem = '';
  selectedId = ''; selectedCity = ''; openCategory = ''; pickingFor = ''; removeAsking = false; shortcutsOpen = false;
  placeX = ''; placeY = ''; placeZone = ''; listOpen = false;
  document.body.classList.remove('hm-carrying');
  const map = mapOf();
  if (map) clearUnder(map);
  redraw();
  return true;
}

function watchClicks(): void {
  if (watching) return;
  watching = true;
  const isOver = (map: SVGSVGElement, clientX: number, clientY: number) => {
    const box = mapBoxOf(map);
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
    const option = carrying ?? (ready() ? chosen : null);
    const key = tile.join(',') + (option ? `|${option.kind}` : '') + (anythingSelected() ? '|s' : '');
    if (layer.dataset.tile === key) return;
    layer.dataset.tile = key;
    if (readout) readout.textContent = `X ${tile[0]}  Y ${tile[1]}`;
    const hover = hoverOf(map);
    if (hover) hover.innerHTML = '';
    if (option) { layer.innerHTML = ghostMarkup(option, tile[0], tile[1]); return; }
    layer.innerHTML = '';
    if (anythingSelected() || !hover) return;
    // The hover mark sits on the ground under the pictures (her, 15 Dec 22:01).
    const under = itemOnTile(...tile);
    const city = under ? undefined : cityOnTile(...tile);
    const [x, y, size] = under ? [under.x, under.y, optionOf(under)?.size ?? 1] : city ? [city.x, city.y, 2] : [tile[0], tile[1], 1];
    hover.innerHTML = new Mark(x, y, size, MARK_STYLES.hover).markup();
  };
  document.addEventListener('pointermove', event => {
    if (dragging || painting) return;
    const map = mapOf();
    if (!map) return;
    const over = isOver(map, event.clientX, event.clientY) && !(event.target as Element | null)?.closest?.('.hm-object-bar, .hm-switches, .hm-placer, .hm-coordinates');
    if (over && (carrying || (event.pointerType === 'mouse' && !event.buttons))) showUnder(map, event.clientX, event.clientY);
    else if (!over || event.buttons) clearUnder(map);
  });

  // Mountains and water are painted (her, 16 Dec 18:37): press and drag across the tiles, or tap one; each stroke is
  // saved when let go. The map does not move while painting.
  const paint = (tile: [number, number]) => {
    if (!painting || !chosen) return;
    const key = tile.join(',');
    if (painting.tiles.has(key) || tileProblem(chosen.kind, ...tile)) return;
    painting.tiles.set(key, tile);
    const layer = layerOf(painting.map);
    if (layer) { layer.dataset.tile = 'paint'; layer.insertAdjacentHTML('beforeend', `<polygon class="hm-paint hm-paint-${chosen.kind}" points="${corners(tile[0], tile[1], 1)}"/>`); }
  };
  document.addEventListener('pointerdown', event => {
    const map = (event.target as Element | null)?.closest?.<SVGSVGElement>('svg.hm-map');
    if (!map || !chosen || !isObstacle(chosen.kind) || handActive() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const tile = tileAt(map, event.clientX, event.clientY);
    if (!tile) return;
    painting = { map, tiles: new Map(), last: tile };
    const layer = layerOf(map);
    if (layer) layer.innerHTML = '';
    paint(tile);
    event.stopPropagation();
  }, true);
  document.addEventListener('pointermove', event => {
    if (!painting) return;
    // Every tile the pointer crossed since the last move, so a quick stroke leaves no gaps.
    const tile = tileAt(painting.map, event.clientX, event.clientY);
    if (!tile) return;
    const last = painting.last ?? tile;
    const steps = Math.max(Math.abs(tile[0] - last[0]), Math.abs(tile[1] - last[1]));
    for (let step = 1; step <= steps; step++)
      paint([Math.round(last[0] + (tile[0] - last[0]) * step / steps), Math.round(last[1] + (tile[1] - last[1]) * step / steps)]);
    painting.last = tile;
  });
  document.addEventListener('pointerup', () => {
    if (!painting || !chosen || !hooks) return;
    const tiles = Array.from(painting.tiles.values()), kind = chosen.kind, map = painting.map;
    painting = null;
    skipClickUntil = Date.now() + 250;
    clearUnder(map);
    if (!tiles.length) return;
    // Shown at once, before the database answers; the saved rows take their place when it does.
    const now = new Date().toISOString();
    const waiting = tiles.map(([x, y]) => ({ id: `waiting:${kind}:${x},${y}`, map: 'both', kind, x, y, allianceId: null, createdAt: now, locked: false }));
    placed = [...(placed ?? []), ...waiting];
    redrawObstacles();
    const isWaiting = (one: PlacedElement) => waiting.some(wait => wait.id === one.id);
    placeMapElements(hooks.stateNumber, tiles.map(([x, y]) => ({ kind, x, y, map: 'both' })))
      .then(items => {
        placed = [...(placed ?? []).filter(one => !isWaiting(one)), ...items.filter(item => !(placed ?? []).some(one => one.id === item.id))];
        problem = '';
        redrawObstacles();
      })
      .catch(error => { placed = (placed ?? []).filter(one => !isWaiting(one)); problem = `Not placed: ${(error as Error).message}`; redraw(); });
  });

  // Dragging moves an element only once it is selected: select it, then press on it again and drag; pressing on
  // anything else moves the map (her, 16 Dec 16:07).
  document.addEventListener('pointerdown', event => {
    const target = event.target as Element | null;
    const map = target?.closest?.<SVGSVGElement>('svg.hm-map');
    if (!map || chosen || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const tile = tileAt(map, event.clientX, event.clientY);
    const id = target?.getAttribute?.('data-placed') ?? (tile ? itemOnTile(...tile)?.id : undefined);
    if (!id) return;
    const item = placed?.find(one => one.id === id);
    if (!item || !tile || id !== selectedId || !mayMove(item) || handActive()) return;
    dragging = { id, from: tile, to: tile, map };
    if (item.kind === 'banner' || baseKind(item.kind) === 'hq') map.closest('.hive-page')?.classList.add('territory-active');
  }, true);
  document.addEventListener('pointermove', event => {
    if (!dragging) return;
    const tile = tileAt(dragging.map, event.clientX, event.clientY);
    if (!tile || (tile[0] === dragging.to[0] && tile[1] === dragging.to[1])) return;
    dragging.to = tile;
    const [dx, dy] = [tile[0] - dragging.from[0], tile[1] - dragging.from[1]];
    const [shiftX, shiftY] = at(dx, dy);
    dragging.map.querySelector<SVGElement>(`[data-placed="${CSS.escape(dragging.id)}"]`)?.setAttribute('transform', `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`);
    dragging.map.querySelector<SVGElement>('.hm-selected-mark')?.setAttribute('transform', `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`);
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
    if (carrying.kind === 'banner' || carrying.kind === 'hq') document.querySelector('.hive-page')?.classList.add('territory-active');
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

  const cancel = cancelAll;
  document.addEventListener('keydown', event => {
    if (!document.querySelector('.hive-page')) return;
    if (event.key === 'Escape') { cancel(); return; }
    if (shortcut(event)) { event.preventDefault(); return; }
    // Ctrl+Z: the last moved item back where it was; not while typing in a box.
    // Ctrl+Shift+Z: the move undone last, done again.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !(event.target as Element | null)?.closest?.('input, textarea')) {
      if (event.shiftKey) {
        const again = redoMoves.pop();
        if (again) { event.preventDefault(); selectedId = again.id; selectedCity = ''; pickedTile = null; void move(again.id, again.x, again.y, false, true); }
        return;
      }
      const last = moves.pop();
      if (last) {
        event.preventDefault();
        const item = placed?.find(one => one.id === last.id);
        if (item) redoMoves.push({ id: item.id, x: item.x, y: item.y });
        selectedId = last.id; selectedCity = ''; pickedTile = null; void move(last.id, last.x, last.y, true);
      }
      return;
    }
    // The placer: X, Enter, Y, Enter (the map goes there and shows it, the tick is next), Enter on the tick places (her,
    // 16 Dec 16:03, 17:02).
    const box = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-place-x, .hive-page .hm-place-y, .hive-page .hm-place-number');
    if (box && event.key === 'Enter') {
      event.preventDefault();
      if (box.classList.contains('hm-place-number')) { document.querySelector<HTMLInputElement>('.hive-page .hm-place-x')?.focus(); return; }
      if (box.classList.contains('hm-place-x')) { document.querySelector<HTMLInputElement>('.hive-page .hm-place-y')?.focus(); return; }
      const tile = placeTile();
      if (!tile || !chosen) { problem = 'X and Y are whole numbers from 0 to 1199.'; redraw(); return; }
      // Y, Enter: the map goes to the tile, shows the element there, and the green tick is next; Enter on it places
      // (her, 16 Dec 17:02).
      const map = mapOf();
      if (map?.dataset.panKey) centreMapView(map.dataset.panKey, ...(at(tile[0] + chosen.size / 2, tile[1] + chosen.size / 2) as [number, number]));
      showPlaced(tile);
      document.querySelector<HTMLButtonElement>('.hive-page .hm-placer [data-hm-action="place-confirm"]')?.focus();
      return;
    }
    // A placed fortress's or stronghold's number.
    const fortBox = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-fort-number');
    if (fortBox && event.key === 'Enter') {
      event.preventDefault();
      const item = placed?.find(one => one.id === selectedId);
      const base = item ? baseKind(item.kind) : '';
      const number = Number(fortBox.value.replace(/\D/g, ''));
      if (!item || !FORT_COUNTS[base]) return;
      const name = base === 'stronghold' ? 'Stronghold' : 'Fortress';
      const takenBy = (placed ?? []).find(one => one !== item && one.kind === `${base}:${number}`);
      if (!number || number > FORT_COUNTS[base]) problem = `${name}s go from 1 to ${FORT_COUNTS[base]}.`;
      else if (takenBy) problem = `${name} No. ${number} is on the map.`;
      else {
        setMapElementKind(item.id, `${base}:${number}`).then(() => { item.kind = `${base}:${number}`; problem = ''; })
          .catch(error => { problem = `Not saved: ${(error as Error).message}`; }).finally(() => redraw());
        return;
      }
      redraw();
      return;
    }
    // A typed tag: the alliance it names, the only one it fits, or (admins) a new alliance, added then chosen.
    const typed = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-alliance-find');
    if (typed && event.key === 'Enter' && typed.value.trim()) {
      event.preventDefault();
      const tag = typed.value.trim();
      const fits = filterAlliances(typed);
      const named = fits.find(chip => chip.textContent === tag) ?? fits.find(chip => (chip.textContent ?? '').toLowerCase() === tag.toLowerCase())
        ?? (fits.length === 1 ? fits[0] : undefined);
      if (named) { named.click(); return; }
      if (!hooks?.addAlliance) return;
      typed.disabled = true;
      hooks.addAlliance(tag).then(id => {
        if (pickingFor) return chooseAllianceFor(pickingFor, id);
        const category = categories().find(one => one.id === openCategory);
        if (category && ALLIANCE_CATEGORIES.includes(category.id)) { chosen = withAlliance(category.options[0], id); lastPicked[category.id] = chosen; openCategory = ''; }
        else if (chosen) chosen = withAlliance(chosen, id);
        listOpen = false;
        redraw();
        window.setTimeout(() => document.querySelector<HTMLInputElement>('.hive-page .hm-place-x')?.focus(), 30);
      }).catch(error => { problem = `Alliance not added: ${(error as Error).message}`; redraw(); });
      return;
    }
    // The map's bar: X, Enter, Y, Enter goes to the tile and selects it (her, 19:07; 16 Dec 15:40).
    const input = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-coordinates input');
    if (!input || event.key !== 'Enter') return;
    event.preventDefault();
    if (input.classList.contains('hm-x')) { document.querySelector<HTMLInputElement>('.hive-page .hm-y')?.focus(); return; }
    const tile = typedTile();
    if (!tile) { problem = 'X and Y are whole numbers from 0 to 1199.'; redraw(); return; }
    const [middleX, middleY] = at(tile[0] + 0.5, tile[1] + 0.5);
    const map = mapOf();
    if (map?.dataset.panKey) centreMapView(map.dataset.panKey, middleX, middleY);
    (document.activeElement as HTMLElement | null)?.blur();
    selectedId = ''; selectedCity = ''; pickedTile = tile; problem = '';
    redraw();
  });
  // The bar follows the map while nothing is selected; with something selected, it shows that.
  // Space held: the hand, for as long as it is held (her, 17 Dec, as in Photoshop and Figma).
  document.addEventListener('keyup', event => {
    if (event.key !== ' ' || !spaceHeld) return;
    spaceHeld = false;
    document.querySelector('.hive-page .hm-card')?.classList.toggle('hand', handActive());
  });
  // Full screen on or off: the page shows only the map's card.
  document.addEventListener('fullscreenchange', () => document.documentElement.classList.toggle('hm-full-screen', !!document.fullscreenElement));
  document.addEventListener('mapview', event => {
    const map = (event.target as Element | null)?.closest?.<SVGSVGElement>('.hive-page svg.hm-map');
    if (!map) return;
    askSharpLakes(map);
    askResourceSquares(map);
    // crossing from close to far, or back: that territory is drawn now
    if (territoryOnScreen() !== shownTerritory && !territoryAsked) {
      territoryAsked = true;
      requestAnimationFrame(() => { territoryAsked = false; if (territoryOnScreen() !== shownTerritory) redraw(); });
    }
    // the bar and the selected thing's buttons once a frame, after the map has moved, not once per step of a zoom
    if (followAsked) return;
    followAsked = true;
    requestAnimationFrame(() => { followAsked = false; if (map.isConnected) { showWhere(map); placeObjectBar(map); } });
  }, true);
  document.addEventListener('contextmenu', event => {
    if ((event.target as Element | null)?.closest?.('.hive-page svg.hm-map, .hive-page .hm-rail, .hive-page .hm-strip') && cancel()) event.preventDefault();
  });

  document.addEventListener('input', event => {
    const target = event.target as Element | null;
    // The bar's and the placer's X and Y keep only digits; the placer's show the ghost on the typed tile.
    const box = target?.closest?.<HTMLInputElement>('.hive-page .hm-coordinates input, .hive-page .hm-place-x, .hive-page .hm-place-y, .hive-page .hm-place-number');
    if (!box) return;
    box.value = box.value.replace(/\D/g, '').slice(0, 4);
    if (box.classList.contains('hm-place-number')) { placeNumber = Number(box.value) || 0; return; }
    if (box.classList.contains('hm-x')) typedX = box.value;
    else if (box.classList.contains('hm-y')) typedY = box.value;
    else {
      if (box.classList.contains('hm-place-x')) placeX = box.value; else placeY = box.value;
     
      const tile = placeTile();
      if (tile) showPlaced(tile);
      const zones = document.querySelector('.hive-page .hm-placer-zones');
      if (zones) zones.innerHTML = zoneChoices();
    }
  });

  document.addEventListener('input', event => {
    const box = (event.target as Element | null)?.closest?.<HTMLInputElement>('.hive-page .hm-alliance-find');
    if (box) filterAlliances(box);
  });

  document.addEventListener('click', event => {
    const target = event.target as Element | null;
    if (!target?.closest?.('.hive-page')) return;
    if (Date.now() < skipClickUntil) { skipClickUntil = 0; return; }
    const allianceButton = target.closest<HTMLElement>('[data-hm-alliance]');
    if (allianceButton) { chooseAllianceFor(pickingFor, allianceButton.dataset.hmAlliance || null); return; }
    // The placer: the alliance first, then the tile (her, 16 Dec 15:54); tapping the chosen alliance chooses again.
    const placeAlliance = target.closest<HTMLElement>('[data-hm-place-alliance]');
    const allianceCategory = categories().find(one => one.id === openCategory && ALLIANCE_CATEGORIES.includes(one.id));
    if (placeAlliance && (allianceCategory || chosen)) {
      const allianceId = placeAlliance.dataset.hmPlaceAlliance ?? '';
      const kept = chosen ? [placeX, placeY] : null;
      pickOption(withAlliance(allianceCategory ? allianceCategory.options[0] : chosen!, allianceId), true);
      // Changing the alliance keeps the X and Y already typed.
      if (kept && (kept[0] || kept[1])) { placeX = kept[0]; placeY = kept[1]; redraw(); }
      return;
    }
    const zoneButton = target.closest<HTMLElement>('[data-hm-zone]');
    if (zoneButton) {
      placeZone = zoneButton.dataset.hmZone === 'tundra' ? 'tundra' : 'icefield';
      const zones = document.querySelector('.hive-page .hm-placer-zones');
      if (zones) zones.innerHTML = zoneChoices();
      const tile = placeTile();
      if (tile) showPlaced(tile);
      return;
    }
    if (target.closest('[data-hm-action="facility-alliance"]')) { listOpen = !listOpen; redraw(); return; }
    if (target.closest('.hm-placer')) {
      const placerAction = target.closest<HTMLElement>('[data-hm-action]')?.dataset.hmAction;
      if (placerAction === 'alliance-list') { listOpen = !listOpen; redraw(); }
      if (placerAction === 'place-cancel') cancel();
      if (placerAction === 'place-confirm' && chosen) {
        const tile = placeTile();
        if (tile) void place(chosen, ...tile);
        else { problem = 'X and Y are whole numbers from 0 to 1199.'; redraw(); }
      }
      return;
    }
    if (target.closest('.hm-object-bar') && !target.closest('[data-hm-action]')) return;
    // The arrow and the hand.
    const toolButton = target.closest<HTMLElement>('[data-hm-tool]');
    if (toolButton) { tools().find(one => one.id === toolButton.dataset.hmTool)?.use(); return; }
    // The strip's right end: the shortcuts, the zoom, the whole map, full screen.
    const stripAction = target.closest<HTMLElement>('.hm-strip-end [data-hm-action]:not(.hm-look):not(.hm-import-go)')?.dataset.hmAction;
    if (stripAction) {
      if (stripAction === 'shortcuts') { shortcutsOpen = !shortcutsOpen; redraw(); }
      if (stripAction === 'full-screen') toggleFullScreen();
      return;
    }
    const category = target.closest<HTMLElement>('[data-hm-category]');
    if (category) {
      // The button opens its pop-up again; what was picked in it stays until something else is picked. Another
      // button ends what was being placed.
      const id = category.dataset.hmCategory ?? '';
      openCategory = openCategory === id ? '' : id;
      handTool = false; waterTool = false; shortcutsOpen = false;
      if (chosen && categoryOf(chosen)?.id !== id) chosen = null;
      problem = '';
      redraw();
      return;
    }
    const type = target.closest<HTMLElement>('[data-hm-type]');
    if (type) { facilityType = type.dataset.hmType ?? ''; redraw(); return; }
    const pick = target.closest<HTMLButtonElement>('[data-hm-pick]');
    if (pick && !pick.disabled) {
      // Choosing an element starts build mode; choosing it again ends it. A selected tile fills the X and Y, so Enter
      // places it there.
      // X is ready for typing as soon as an element is picked with the mouse.
      const option = pickOf(pick.dataset.hmPick);
      if (option) pickOption(option, true);
      return;
    }
    const farKind = target.closest<HTMLElement>('[data-hm-show-far]')?.dataset.hmShowFar as FarKind | undefined;
    if (farKind) {
      const shown = shownWhenFar();
      setShownWhenFar(shown.includes(farKind) ? shown.filter(one => one !== farKind) : [...shown, farKind]);
      const map = mapOf();
      if (map) {
        for (const [kind] of FAR_KINDS) map.classList.toggle(`show-far-${kind}`, shownWhenFar().includes(kind));
        askResourceSquares(map);
      }
      redraw();
      return;
    }
    const importKind = target.closest<HTMLElement>('[data-hm-import-kind]')?.dataset.hmImportKind;
    if (importKind) { importOnly(importKind); return; }
    const action = target.closest<HTMLElement>('[data-hm-action]')?.dataset.hmAction;
    if (action === 'alliance') {
      pickingFor = pickingFor === selectedId ? '' : selectedId; removeAsking = false; redraw();
      return;
    }
    if (action === 'import') { importOpen = !importOpen; redraw(); return; }
    if (action === 'show-far') { showFarOpen = !showFarOpen; redraw(); return; }
    // Find next: a random lake not yet locked, never the one selected, centred and selected (her, 18 Dec 23:54:
    // "don't take them in an order", so people are not all sent to the same lake).
    if (action === 'find-lake') {
      const now = placed?.find(one => one.id === selectedId)?.shapeId;
      const open = lakeShapes().filter(one => !one.locked);
      if (!open.length) { problem = 'Every lake is locked.'; redraw(); return; }
      const others = open.length > 1 ? open.filter(one => one.shapeId !== now) : open;
      const next = others[Math.floor(Math.random() * others.length)];
      const tiles = (placed ?? []).filter(one => one.shapeId === next.shapeId);
      const middle = tiles.reduce((sum, one) => [sum[0] + one.x + 0.5, sum[1] + one.y + 0.5], [0, 0]).map(one => one / tiles.length);
      const map = mapOf();
      if (map?.dataset.panKey) centreMapView(map.dataset.panKey, ...(at(middle[0], middle[1]) as [number, number]));
      const first = tiles.find(one => one.x === next.x && one.y === next.y) ?? tiles[0];
      selectedId = first?.id ?? ''; selectedCity = ''; pickedTile = null; problem = '';
      redraw();
      return;
    }
    if (action === 'skin') {
      if (skinHeldBig) { skinHeldBig = false; return; }    // a long press showed it big: not a pick
      const skin = target.closest<HTMLElement>('[data-hm-skin]')?.dataset.hmSkin ?? '';
      const city = shownCities.find(one => one.id === selectedCity);
      if (!city) return;
      const chosen = skinOf(city) === skin ? '' : skin;     // the lit one again: back to none
      pickedSkins.set(city.id, chosen);
      redraw();
      if (hooks?.saveSkin) void hooks.saveSkin(city.id, chosen).catch(() => { problem = 'The skin was not saved.'; redraw(); });
      return;
    }
    if (action === 'territory' || action === 'squares') {
      try { window.localStorage.setItem(SQUARES_KEY, action === 'squares' ? 'yes' : 'no'); } catch { /* this view only */ }
      document.querySelector('.hive-page')?.classList.toggle('squares-view', action === 'squares');
      for (const button of Array.from(document.querySelectorAll<HTMLElement>('.hive-page [data-hm-action="territory"], .hive-page [data-hm-action="squares"]')))
        button.classList.toggle('open', button.dataset.hmAction === action);
      redraw();
      return;
    }
    if (action === 'side') {
      try { window.localStorage.setItem(SIDE_KEY, controlsRight() ? 'no' : 'yes'); } catch { /* kept for this view only */ }
      redraw();
      return;
    }
    if (action === 'on-top') {
      // Before every other alliance's banner or HQ whose square overlaps its own.
      const item = placed?.find(one => one.id === selectedId);
      if (!item) return;
      const others = (placed ?? []).filter(one => one !== item && inThisView(one) && one.allianceId !== item.allianceId &&
        (one.kind === 'banner' || baseKind(one.kind) === 'hq') && squaresOverlap(claimOf(one), claimOf(item)));
      if (!others.length) { problem = 'No other alliance\'s territory overlaps it.'; redraw(); return; }
      const first = Math.min(...others.map(one => Date.parse(one.createdAt)));
      if (Date.parse(item.createdAt) < first) { problem = ''; redraw(); return; }
      const placedAt = new Date(first - 1000).toISOString();
      setMapElementPlacedAt(item.id, placedAt).then(() => { item.createdAt = placedAt; problem = ''; })
        .catch(error => { problem = `Not saved: ${(error as Error).message}`; }).finally(() => redraw());
      return;
    }
    if (action === 'lake-option' || action === 'lake-auto') {
      const item = placed?.find(one => one.id === selectedId);
      const option = lakeOptions[Number(target.closest<HTMLElement>('[data-option]')?.dataset.option)];
      // Auto: the rule's piece, the first choice (her, 17 Dec 20:27)
      if (item) setLakeOption(item, action === 'lake-auto' ? lakeOptions[0] ?? null : option ?? null, action === 'lake-auto' ? 'auto' : 'pick');
      return;
    }
    if (action === 'lock') {
      const item = placed?.find(one => one.id === selectedId);
      if (!item || !(hooks?.isMapKeeper || (hooks?.isAdmin && item.shapeId))) return;
      const group = lockGroupOf(item), locked = !item.locked;
      // shown at once, put back if the database refuses
      for (const one of group) one.locked = locked;
      redraw();
      // A lake or mountain is kept whole once locked, one row (supabase/map-shapes.sql); unlocked, row by row again.
      const whole = item.kind === 'lake' || item.kind === 'mountain';
      const rows = group.filter(one => !one.shapeId).map(one => one.id);
      const shapes = Array.from(new Set(group.map(one => one.shapeId).filter((one): one is string => !!one)));
      const saving = !whole ? setMapElementsLocked(group.map(one => one.id), locked)
        : item.shapeId && shapes.length === 1 && !rows.length ? setShapeLocked(item.shapeId, locked)
        : locked ? lockShape(hooks.stateNumber, item.kind, rows, shapes)
        : Promise.all(shapes.map(unlockShape)).then(() => setMapElementsLocked(rows, false));
      saving.then(() => { problem = ''; if (whole) return reloadPlaced(); }).catch(error => {
        for (const one of group) one.locked = !locked;
        problem = `Not saved: ${(error as Error).message}`;
      }).finally(() => redraw());
      return;
    }
    if (action === 'ask-unlock') {
      const item = placed?.find(one => one.id === selectedId);
      if (!item || !hooks || askedUnlock.has(item.id)) return;
      askedUnlock.add(item.id);
      redraw();
      askToUnlock(hooks.stateNumber, { x: item.x, y: item.y, kind: baseKind(item.kind) }).then(() => { problem = 'Asked the map keepers.'; })
        .catch(error => { askedUnlock.delete(item.id); problem = `Not asked: ${(error as Error).message}`; }).finally(() => redraw());
      return;
    }
    if (action === 'remove') {
      // The first tap asks, the second removes, as everywhere on the site.
      if (!removeAsking) { removeAsking = true; redraw(); return; }
      removeAsking = false;
      const id = selectedId;
      removeMapElement(id).then(() => {
        placed = (placed ?? []).filter(one => one.id !== id);
        selectedId = '';
        problem = '';
      }).catch(error => { problem = `Not removed: ${(error as Error).message}`; }).finally(() => redraw());
      return;
    }
    const map = target.closest<SVGSVGElement>('svg.hm-map');
    // The hand only moves the map: a tap with it selects and places nothing.
    if (!map || target.closest('.hm-switches') || handActive()) return;
    const tile = tileAt(map, (event as MouseEvent).clientX, (event as MouseEvent).clientY);
    if (!tile) return;
    if (chosen) {
      if (ready()) void place(chosen, ...tile);
      else { problem = 'Choose the alliance first.'; redraw(); }
      return;
    }
    // Tapping selects what is there, or the tile; a selection ends with a right click or Escape (her, 18:04; 16 Dec
    // 16:03: "selecting a different one should work").
    // A fortress or stronghold drawn bigger than its tiles when zoomed out is picked by its picture too.
    const placedId = target.closest('[data-placed]')?.getAttribute('data-placed') ?? itemOnTile(...tile)?.id;
    const cityId = placedId ? undefined : cityOnTile(...tile)?.id;
    if (placedId !== selectedId) { pickingFor = ''; removeAsking = false; }
    selectedId = ''; selectedCity = ''; pickedTile = null;
    if (placedId) selectedId = placedId;
    else if (cityId) selectedCity = cityId;
    else pickedTile = tile;
    problem = '';
    clearUnder(map);
    redraw();
  });
}

// Where a screen of this size holds the most players: tried with each of the family's castles in the middle, the one
// whose screen holds the most castles of anyone; then moved to the middle of those castles.
function mostPlayers(everyone: number[][], candidates: number[][], width: number, height: number): [number, number] {
  const inside = (middle: number[], point: number[]) => Math.abs(point[0] - middle[0]) <= width / 2 && Math.abs(point[1] - middle[1]) <= height / 2;
  let best = candidates[0], most = -1;
  for (const middle of candidates) {
    const count = everyone.reduce((sum, point) => sum + (inside(middle, point) ? 1 : 0), 0);
    if (count > most) { most = count; best = middle; }
  }
  const held = everyone.filter(point => inside(best, point));
  return [held.reduce((sum, point) => sum + point[0], 0) / held.length, held.reduce((sum, point) => sum + point[1], 0) / held.length];
}

// Live editing (her, 18 Dec 00:13: "if someone else is placing them i don't see their changes unless I refresh"):
// every change from anyone arrives as it is made. Water and mountains draw only themselves again; anything else the
// whole map. A row already held (one's own change, already shown) changes nothing.
let liveStateNumber = 0;
let lakesTimer = 0;
let shapesTimer = 0;
// Everything on the map read again (a shape locked or unlocked changes many rows at once); the selection follows its
// tile when the item's id changed with it.
async function reloadPlaced(): Promise<void> {
  if (!hooks) return;
  const was = placed?.find(one => one.id === selectedId);
  const rows = await readMapElements(hooks.stateNumber);
  placed = rows;
  if (was && !rows.some(one => one.id === selectedId)) selectedId = rows.find(one => one.x === was.x && one.y === was.y && one.kind === was.kind)?.id ?? '';
  redraw();
}
function watchLive(stateNumber: number): void {
  if (liveStateNumber === stateNumber) return;
  liveStateNumber = stateNumber;
  const after = (kind: string | undefined) => { if (isObstacle(kind)) redrawObstacles(); else redraw(); };
  watchMapElements(stateNumber, {
    changed: row => {
      const list = placed ?? [];
      const held = list.find(one => one.id === row.id);
      if (held && held.kind === row.kind && held.x === row.x && held.y === row.y && held.allianceId === row.allianceId && held.map === row.map && held.locked === row.locked) return;
      // a tile of one's own painting still waiting for its row: the row takes its place
      placed = [...list.filter(one => one.id !== row.id && one.id !== `waiting:${row.kind}:${row.x},${row.y}`), row];
      after(row.kind);
    },
    removed: id => {
      const gone = placed?.find(one => one.id === id);
      if (!gone) return;
      placed = (placed ?? []).filter(one => one.id !== id);
      if (selectedId === id) selectedId = '';
      after(gone.kind);
    },
    // a lake or mountain locked or unlocked whole: its rows come and go together, read once they have settled
    shapes: () => { window.clearTimeout(shapesTimer); shapesTimer = window.setTimeout(() => void reloadPlaced(), 150); },
    // several rows change together: read once they have settled
    lakes: () => {
      window.clearTimeout(lakesTimer);
      lakesTimer = window.setTimeout(() => void Promise.all([readLakeCorners(stateNumber), readLakePieces(stateNumber)]).then(([corners, picks]) => {
        landCorners = corners;
        lakePicks.clear();
        for (const one of picks) lakePicks.set(`${one.x},${one.y}`, one.piece);
        redrawObstacles();
      }).catch(() => undefined), 150);
    }
  });
}

// Other people's selections on the map, each a dashed outline in amber with their name over it, live (her, 18 Dec
// 00:21). Only this layer is drawn again when they change.
let people: { share: (selection: { x: number; y: number; size: number } | null) => void } | null = null;
let othersSelected: MapSelection[] = [];
let lastShared = '';
let selectedTiles: { x: number; y: number; size: number } | null = null;
function watchPeople(stateNumber: number): void {
  if (people || !hooks?.viewer) return;
  people = shareMapSelections(stateNumber, hooks.viewer, list => {
    othersSelected = list;
    const layer = mapOf()?.querySelector('.hm-others');
    if (layer) { layer.innerHTML = othersMarkup(); forgetShownPart('hm-others'); }
  });
  shareSelection();
}
// What one has selected: an element (its square) or a tile; nothing otherwise.
function shareSelection(): void {
  if (!people) return;
  const selection = selectedTiles;
  const key = JSON.stringify(selection);
  if (key === lastShared) return;
  lastShared = key;
  people.share(selection);
}
function othersMarkup(): string {
  return othersSelected.map(one => {
    const [nameX, nameY] = at(one.x + one.size, one.y + one.size);
    return `<g class="hm-other" pointer-events="none"><polygon points="${corners(one.x, one.y, one.size)}" fill="rgba(255, 176, 32, 0.18)" stroke="#FFB020"` +
      ` style="stroke-width: calc(var(--map-unit, 1) * 2.5px); stroke-dasharray: calc(var(--map-unit, 1) * 6px) calc(var(--map-unit, 1) * 4px)" stroke-linejoin="round"/>` +
      `<text class="hm-name hm-other-name" x="${nameX.toFixed(2)}" y="${(nameY - 0.3).toFixed(2)}">${escapeForPage(one.name)}</text></g>`;
  }).join('');
}

// The middle of an alliance's members (the median of their x and of their y), so a few far cities do not pull it.
function middleOf(cities: MapCity[]): [number, number] {
  const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  return [middle(cities.map(one => one.x)), middle(cities.map(one => one.y))];
}

export function hiveMapPage(cities: MapCity[] | null, ourTag: string, colourOf: (tag: string) => string, given: HiveHooks): string {
  lastPage = [cities, ourTag, colourOf, given];
  built = null;
  startLookIds();
  region = null;
  hooks = given;
  shownCities = cities ?? [];
  watchClicks();
  if (!skinHoverWatched) { skinHoverWatched = true; watchSkinHover(); }
  if (!placedAsked) {
    placedAsked = true;
    // what the last visit read shows at once; the database's answer then replaces it and is kept (her, 19 Dec 05:39)
    const keptName = `map-elements|${given.stateNumber}`;
    readKept<PlacedElement[]>(keptName).then(kept => { if (kept && !placed) { placed = kept; redraw(); } });
    readMapElements(given.stateNumber).then(rows => { placed = rows; redraw(); keep(keptName, rows); }).catch(() => { placedAsked = false; });
    readLakeCorners(given.stateNumber).then(rows => { landCorners = rows; redraw(); }).catch(() => undefined);
    readLakePieces(given.stateNumber).then(rows => {
      lakePicks.clear();
      for (const one of rows) lakePicks.set(`${one.x},${one.y}`, one.piece);
      redraw();
    }).catch(() => undefined);
    watchLive(given.stateNumber);
  }
  // the person may not be known yet when the page first draws (the sign-in still loading): tried on every draw
  watchPeople(given.stateNumber);
  if (!cities) return '<div class="work-page hive-page"><p class="empty">Reading the state\'s cities.</p></div>';
  const byTag = new Map<string, MapCity[]>();
  // Tags as the game writes them: DVL and dvl are two alliances.
  for (const city of cities) byTag.set(city.tag, [...(byTag.get(city.tag) ?? []), city]);
  // Opens as close as her screenshot of 16 Dec 14:02 ("this is the zoom I'd like it to open at"): a tile about 76
  // screen pixels across on any screen, placed where the screen holds the most players (her, 14:07: "to get the most
  // players in the same screen"), among the alliance family's castles. The view is kept per alliance.
  const mapKey = MAP_KEY + '|' + (given.planOf ? ourTag : 'state');
  const family = cities.filter(city => given.allyTags.includes(city.tag));
  const ours = family.length ? family : ourTag ? byTag.get(ourTag) ?? [] : [];
  // State › Map: Sunfire Castle in the middle, a little farther out (her, 18 Dec 23:50: "because it's the state").
  if (!given.planOf) {
    const [castleX, castleY] = at(CASTLE.x + CASTLE.size / 2, CASTLE.y + CASTLE.size / 2);
    startMapViewAt(mapKey, { middleX: castleX, middleY: castleY, unitsPerPixel: TILE_WIDTH / (OPENING_TILE_PIXELS / 4) });
  } else if (ours.length) {
    const everyone = cities.map(city => at(city.x + 1, city.y + 1));
    const candidates = ours.map(city => at(city.x + 1, city.y + 1));
    startMapViewAt(mapKey, { middleX: candidates[0][0], middleY: candidates[0][1], unitsPerPixel: TILE_WIDTH / OPENING_TILE_PIXELS,
      bestMiddle: (width, height) => mostPlayers(everyone, candidates, width, height) });
  }
  // City names: shown once the map is close enough to read them (her, 16:08), our family's in blue.
  const allies = new Set(given.allyTags);
  // Each name goes with its castle, in the castle's own place among the pictures, so the castles in front cover the
  // names behind them as they cover the castles (her, 19 Dec 23:34: "the name and the castle are one object").
  cityNameOf = (city: MapCity) => {
    const [middleX, middleY] = at(city.x + 1, city.y + 1);
    const name = Array.from(city.name).slice(0, NAME_MOST_LETTERS).join('');
    const squeeze = nameWidth(name) > NAME_ROOM ? ` textLength="${NAME_ROOM}" lengthAdjust="spacingAndGlyphs"` : '';
    // on a soft see-through bar, as the game does (her, 19 Dec 05:47: a bar, the names smaller, no thick outline)
    const barWidth = Math.min(nameWidth(name), NAME_ROOM) + NAME_SIZE * 0.6, top = middleY + 0.2;
    return `<rect class="hm-name-bar" x="${(middleX - barWidth / 2).toFixed(2)}" y="${(top - NAME_SIZE * 0.18).toFixed(2)}" width="${barWidth.toFixed(2)}" height="${(NAME_SIZE * 1.36).toFixed(2)}" rx="${(NAME_SIZE * 0.35).toFixed(2)}"/>` +
      `<text class="hm-city-name${allies.has(city.tag) ? ' ally' : ''}" x="${middleX.toFixed(2)}" y="${top.toFixed(2)}"${squeeze}>${escapeForPage(name)}</text>`;
  };
  const cityNames = '';
  // Zoomed out, the alliances' names where most of their members are (her: "we should see names, not the castles").
  const names = Array.from(byTag.entries()).filter(([tag, members]) => tag && members.length >= 3).map(([tag, members]) => {
    const [x, y] = middleOf(members);
    const [a, b] = at(x + 1, y + 1);
    return `<text class="hm-name" x="${a.toFixed(1)}" y="${b.toFixed(1)}" style="--tag-colour: ${colourOf(tag)}">${escapeForPage(tag)}</text>`;
  }).join('');
  // Closer than the opening zoom the territory loses its tint (her, 16 Dec 15:17): a little past it, so the opening
  // view itself keeps it.
  const veryClose = (TILE_WIDTH / OPENING_TILE_PIXELS) * 0.97;
  const map = `<svg class="hm-map${showFarClasses()}" data-fill="yes" data-remember-view="yes" data-wheel="scroll" data-close-below="${CLOSE_BELOW}" data-very-close-below="${veryClose.toFixed(5)}" data-very-far-above="${(TILE_WIDTH / 8).toFixed(5)}" data-steps="fort-ruins-gone:${FORT_RUINS_GONE.toFixed(4)},castle-zone-gone:${CASTLE_RUINS_GONE.toFixed(4)},castles-gone:${CASTLES_GONE.toFixed(5)},resources-gone:${RESOURCES_GONE.toFixed(5)},resources-light:${RESOURCES_LIGHT.toFixed(5)},names-gone:${NAMES_GONE.toFixed(5)},ground-middle:${GROUND_MIDDLE_ABOVE.toFixed(5)},ground-far:${GROUND_FAR_ABOVE.toFixed(5)}" data-fades="${GROUND_FADES}" data-fades-by="zoom" data-pan-key="${escapeForPage(mapKey)}" data-most-zoom="150" data-base-view="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}"` +
    ` viewBox="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}" role="img" aria-label="State map">` +
    // Her ice field (15 Dec 15:02) over the whole state, about the game's size: one copy about 10 tiles across. Her
    // picture's edges did not join, so ice-field.webp is her picture blended with itself shifted by half (edges from its
    // middle), which repeats without seams; each copy overlaps the next a little so no hairline shows between them.
    // the soft see-through bar behind labels such as "DVL BT1", as behind castle names (her, 19 Dec 23:31)
    '<defs><filter id="hm-name-bar" x="-0.06" y="-0.08" width="1.12" height="1.16"><feFlood flood-color="#101626" flood-opacity="0.62"/><feComposite in="SourceGraphic" operator="over"/></filter></defs>' +
    // The ground by zone (her, 20 Dec 03:04): Icefield, then the Tundra square (300-899) and Fertile Land (450-749) on it,
    // each from its own matching pieces (map-ground.ts); a plain edge between zones until the game's blend is seen.
    groundMarkup(ZONE_FADE.grid, BASE) +
    `<polygon class="hm-state" points="${corners(0, 0, SIDE)}"/>` +
    // The tiles' lines, only noticed when zoomed in: one line every tile along both edges of the diamond.
    `<defs><pattern id="hm-tiles" patternUnits="userSpaceOnUse" width="1" height="1"><path d="M1 0 L0 0 L0 1" class="hm-tile"/></pattern></defs>` +
    `<polygon points="0,0 ${SIDE},0 ${SIDE},${SIDE} 0,${SIDE}" fill="url(#hm-tiles)" transform="matrix(${HALF_WIDTH} ${-HALF_HEIGHT} ${-HALF_WIDTH} ${-HALF_HEIGHT} 0 0)"/>` +
    mapParts(castleMarkup(), objectsMarkup((placed ?? []).filter(inThisView), viewIsPlan() ? [] : cities), viewIsPlan() ? '' : cityNames, names) + '</svg>';
  // A banner or an HQ being placed, selected or moved shows its alliance's territory tinted at any zoom.
  const claims = (kind?: string) => kind === 'banner' || baseKind(kind ?? '') === 'hq';
  const active = claims(chosen?.kind) || claims(placed?.find(one => one.id === selectedId)?.kind) || !!pickingFor;
  built = { page: `work-page hive-page${chosen ? ' placing' : ''}${squaresShown() ? ' squares-view' : ''}${active ? ' territory-active' : ''}`,
    card: `${handActive() ? 'hm-card hand' : 'hm-card'}${toolbarsHidden ? ' tools-hidden' : ''}`,
    strip: stripMarkup(), rail: railMarkup(), bar: objectBarMarkup(), shortcuts: shortcutsMarkup(), skins: skinsMarkup(), parts: builtParts };
  // drawn by the whole page: this is what will be shown
  if (!patching) shown = built;
  return `<div class="${built.page}"><div class="${built.card}">` +
    `${built.strip}${built.rail}<div class="hm-window">${map}${built.skins}</div>${built.bar}${built.shortcuts}<div class="hm-readout" aria-live="off"></div></div></div>`;
}

// What the map's page was last built of, so a change draws again only what changed (her, 18 Dec 03:47: "is it really
// efficient?"; a tap rebuilt all of the map's 16,000 shapes, about 370 ms). Each layer of the map sits in its own
// group; a tap builds the page's parts again and puts in only those that differ from what is shown.
interface BuiltPage { page: string; card: string; strip: string; rail: string; bar: string; shortcuts: string; skins: string; parts: string[]; }
let built: BuiltPage | null = null;
let shown: BuiltPage | null = null;
let builtParts: string[] = [];
let lastPage: Parameters<typeof hiveMapPage> | null = null;
let patching = false;
function mapParts(castle: string, objects: string[], cityNames: string, names: string): string {
  builtParts = [castle, ...objects, cityNames, `<g class="hm-tags">${names}</g>`, ''];
  return builtParts.map((part, index) => `<g data-part="${index}">${part.split(PIECE).join('')}</g>`).join('') + '<g class="hm-hover"></g>';
}
// A part of the map drawn again: only its pieces that changed are replaced, the rest stay as they are (her, 19 Dec
// 02:29: a banner moved should not draw the whole map again). Each piece is compared by what it draws.
// Between the pieces of a part (each one element), so a part drawn again is compared piece by piece.
const PIECE = '\u0001';
function replaceChanged(group: SVGGElement, before: string, after: string): void {
  const oldPieces = before ? before.split(PIECE) : [], newPieces = after ? after.split(PIECE) : [];
  const nodes = Array.from(group.children);
  if (nodes.length !== oldPieces.length) { group.innerHTML = newPieces.join(''); return; }
  const unused = new Map<string, Element[]>();
  const wanted = new Map<string, number>();
  for (const piece of newPieces) wanted.set(piece, (wanted.get(piece) ?? 0) + 1);
  // the pieces already drawn that stay; the others go, and are stepped over meanwhile so nothing else has to move
  const going = new Set<Element>();
  nodes.forEach((node, index) => {
    const piece = oldPieces[index];
    if ((wanted.get(piece) ?? 0) > 0) { wanted.set(piece, wanted.get(piece)! - 1); unused.set(piece, [...(unused.get(piece) ?? []), node]); } else going.add(node);
  });
  const holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  let at: Element | null = group.firstElementChild;
  for (const piece of newPieces) {
    while (at && going.has(at)) at = at.nextElementSibling;
    let placed = unused.get(piece)?.shift();
    if (!placed) { holder.innerHTML = piece; placed = holder.firstElementChild ?? undefined; }
    if (!placed) continue;
    if (at === placed) { at = at.nextElementSibling; continue; }
    group.insertBefore(placed, at);
  }
  going.forEach(node => node.remove());
}
// The map's page drawn again in place: false when it is not on the screen as built (then the whole page is drawn).
function patchPage(): boolean {
  const page = document.querySelector<HTMLElement>('.hive-page');
  const card = page?.querySelector<HTMLElement>('.hm-card');
  const map = card?.querySelector<SVGSVGElement>('svg.hm-map');
  if (!page || !card || !map || !shown || !lastPage) return false;
  patching = true;
  try { hiveMapPage(...lastPage); } finally { patching = false; }
  const fresh = built as BuiltPage | null;
  if (!fresh || fresh.parts.length !== shown.parts.length) return false;
  const groups = Array.from(map.querySelectorAll<SVGGElement>(':scope > g[data-part]'));
  if (groups.length !== fresh.parts.length) return false;
  if (page.className !== fresh.page) page.className = fresh.page;
  if (card.className !== fresh.card) card.className = fresh.card;
  fresh.parts.forEach((part, index) => {
    if (part !== shown!.parts[index]) replaceChanged(groups[index], shown!.parts[index], part);
  });
  // the bars round the map: each put back whole when it changed (the bar under the selection may come or go)
  const swap = (selector: string, before: string, after: string, beforeNode: Element | null) => {
    if (before === after) return;
    card.querySelector(selector)?.remove();
    if (after) (beforeNode ?? map).insertAdjacentHTML(beforeNode ? 'beforebegin' : 'afterend', after);
  };
  const frame = map.parentElement as HTMLElement;
  swap('.hm-strip', shown.strip, fresh.strip, card.querySelector('.hm-rail') ?? frame);
  swap('.hm-rail', shown.rail, fresh.rail, frame);
  swap('.hm-object-bar', shown.bar, fresh.bar, card.querySelector('.hm-shortcuts') ?? card.querySelector('.hm-readout'));
  swap('.hm-shortcuts', shown.shortcuts, fresh.shortcuts, card.querySelector('.hm-readout'));
  // the skin column stays where it is from one castle to the next (her, 19 Dec 05:52: it goes only when nothing, or
  // something not a castle, is selected): its buttons change, the column, its place in the list and its scroll do not
  const column = card.querySelector<HTMLElement>('.hm-skins');
  if (column && shown.skins && fresh.skins && shown.skins !== fresh.skins) {
    const holder = document.createElement('div'); holder.innerHTML = fresh.skins;
    column.innerHTML = (holder.firstElementChild as HTMLElement).innerHTML;
  } else swap('.hm-skins', shown.skins, fresh.skins, null);
  shown = fresh;
  return true;
}
// A layer drawn straight into the map by its own code (water, other people's selections): what is shown differs from
// what was built, so the next patch puts it in again.
function forgetShownPart(className: string): void {
  const index = builtParts.findIndex(part => part.startsWith(`<g class="${className}">`));
  if (shown && index >= 0) shown.parts[index] = '';
}
