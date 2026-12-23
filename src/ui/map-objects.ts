// The Hive map's objects: one main class, MapObject, and the kinds that inherit from it (her first rule, 15 Dec 22:07:
// objects first, inheritance, consistency, then no lag). Her rules are in notes/pages/map.md, "The Hive map as she
// specified it" and the notes under it. Not wired into the map yet: this is the plan for the code, waiting on her okay.

import { imageUrl } from './event-icon.ts';
import LAKE_PIECES from '../data/lake-pieces.json';
import { LOCK_DRAWING } from './lock-icon.ts';

// One spot on the map. The state is 1200 x 1200 tiles, 0,0 to 1199,1199.
export interface Tile { x: number; y: number; }

const STATE_SIDE = 1200;
const tileKey = (x: number, y: number) => y * STATE_SIDE + x;

// Which maps an object shows on. Mills, lakes, mountains, facilities, fortresses, strongholds, the castle and turrets
// are part of the game's map: on all maps, always, not decided by us; Plan takes only these from the game, everything
// else we build (her, 16 Dec 01:10).
export type Maps = 'now' | 'plan' | 'all';

// Every object has the same states, drawn the same way; only the mark's colour changes. A locked object shows a tiny
// lock icon, so a missed one is noticed (her, 16 Dec 01:10).
export type State = 'onMap' | 'hover' | 'selected' | 'placingFits' | 'placingBlocked';

// How objects look comes from the game (her video, 16 Dec 01:40, frames on the screenshots branch,
// map/2026-12-16-game-highlights; notes/pages/map.md "How the game highlights"): see Mark and AreaLook below.
// Zoomed in the map draws areas with a band along their edge; zoomed out, evenly, each square with its own thin line.
export type Zoom = 'near' | 'far';

// The state's three land zones, one inside the other (her screenshots, 16 Dec 01:25): Icefield outside, Tundra from
// X and Y 300, Fertile Land from 450 (X:299 Y:299 Icefield, X:300 Y:301 Tundra, X:449 Y:449 Tundra, X:450 Y:450 Fertile
// Land). Everything is centred, so the same on every side (her, 01:27): Tundra 300-899, Fertile 450-749,
// which matches the Tundra HQ at X:756 Y:473.
export type Zone = 'icefield' | 'tundra' | 'fertile';
export function zoneOf(tile: Tile): Zone {
  const inside = (low: number, high: number) => tile.x >= low && tile.x <= high && tile.y >= low && tile.y <= high;
  return inside(450, 749) ? 'fertile' : inside(300, 899) ? 'tundra' : 'icefield';
}

// What the map knows while deciding: which object stands on a tile, and who owns a territory tile.
export interface MapIndex {
  objectAt(tile: Tile): MapObject | undefined;
  territoryOwner(tile: Tile): string | undefined;   // alliance id
  noPortingAt(tile: Tile): MapObject | undefined;    // a facility's or the castle's area: no porting, nothing placed
  hqZone(tile: Tile): Zone;
  ownedBy(kind: string, owner: string): MapObject[];          // an alliance's objects of one kind
}

// The alliance an object belongs to when placed. A banner creates territory, so it is the alliance of the banner picked
// (each alliance's banner has its own icon; her, 16 Dec 01:27). An HQ or a bear trap asks, in the site's pop-up pick
// opened where it was placed (battle-common.ts pickChoices / typedPick, as on the SvS and Tyrant maps): the main
// alliances first, then the academies and the other known alliances, or a tag typed (her, 16 Dec 01:28).
export function allianceForPlacing(object: MapObject): string | 'ask' {
  return object.kind === 'banner' && object.owner ? object.owner : 'ask';
}

// One tile's width in map units, to its height of 1: the game's zoomed in, measured on every selected square in her
// video (16 Dec: 1.40 to 1.42, so the square root of 2). Zoomed out the game's camera is flatter (1.49 to 1.56; the
// Hive map took 1.56 from her 10 Dec screenshot at the state's corner).
export const TILE_WIDTH = Math.SQRT2;
// A dead banner's territory (her, 16 Dec 00:59: "dead, grey"; 15:12).
const DEAD_GREY = '#9AA3B5';
// A tile corner on the drawing, as the map draws it: tile 0,0 at the bottom point, x to the upper right, y to the upper left.
export const at = (x: number, y: number): [number, number] => [(x - y) * TILE_WIDTH / 2, -(x + y) / 2];

// A picture of an object: her picture file and where its base is, measured once: the middle of its widest row (the base
// diamond's middle line) and that row's width, as parts of the picture's width and height; then height / width.
// fit: how much of its tiles' width the base covers. As the game draws them (her, 16 Dec: "copy it identically, sizing,
// everything"): each picture matched against her video's frames (tools/render/fit-picture.py), which also gives the
// base point the game uses: HQ, banners, iron mine and coal mine (the coal mine partly off the screen, so its size
// is the iron mine's). Woodmill and farm take the coal and iron mines' size. A city keeps her 0.3 (her, 15 Dec 17:18: "the cities
// are too big"; the game's city pictures are other art, 0.6 of the square). Not in the video: the bear trap keeps her 0.62, the rest (0) her rule, the base half a tile
// narrower than its squares (her, 15 Dec 22:01, 16 Dec 01:10).
export interface Picture {
  file: string;            // under public/images, e.g. 'map/hq'
  baseX: number; baseY: number; baseWidth: number; heightToWidth: number;
  fit: number;
}
const picture = (file: string, baseX: number, baseY: number, baseWidth: number, heightToWidth: number, fit: number): Picture =>
  ({ file: `map/${file}`, baseX, baseY, baseWidth, heightToWidth, fit });
// No picture yet (a banner of an alliance she has not sent one for).
export const NO_PICTURE: Picture = { file: '', baseX: 0.5, baseY: 0.5, baseWidth: 1, heightToWidth: 1, fit: 0.5 };
export const PICTURES: Record<string, Picture> = {
  'banner-dvl-yellow': picture('banner-dvl-yellow', 0.460, 0.854, 0.827, 1.634, 0.372),
  'banner-dvl-red': picture('banner-dvl-red', 0.469, 0.853, 0.831, 1.637, 0.372),
  'banner-gal': picture('banner-gal', 0.459, 0.854, 0.827, 1.636, 0.372),
  hq: picture('hq', 0.498, 0.627, 0.920, 0.969, 0.641),
  'bear-trap': picture('bear-trap', 0.515, 0.615, 0.970, 0.969, 0.62),
  // Alliance resources at 80% of their first size, still centred on their 2x2 (her, 18 Dec 23:21: "they're huge").
  'alliance-coal-mine': picture('alliance-coal-mine', 0.512, 0.531, 0.997, 0.808, 0.584),
  'alliance-woodmill': picture('alliance-woodmill', 0.506, 0.636, 0.984, 0.870, 0.584),
  'alliance-farm': picture('alliance-farm', 0.500, 0.636, 0.972, 0.861, 0.584),
  'alliance-iron-mine': picture('alliance-iron-mine', 0.456, 0.553, 0.931, 0.753, 0.582),
  'facility-1': picture('facility-1', 0.502, 0.590, 0.977, 0.767, 0),
  'facility-2': picture('facility-2', 0.500, 0.633, 0.981, 0.861, 0),
  'facility-3': picture('facility-3', 0.495, 0.670, 0.986, 0.963, 0),
  'facility-4': picture('facility-4', 0.499, 0.658, 0.998, 0.941, 0),
  'castle-ally': picture('castle-ally', 0.502, 0.738, 1.000, 1.317, 0.376),
  'castle-other': picture('castle-other', 0.497, 0.791, 1.000, 1.192, 0.387),
  // Castles 1.4 times their earlier size, skins with them (her video, 19 Dec 05:34: in the game a castle is about
  // as wide as an alliance iron mine; it was half. 1.75 was too big; her 05:46: 80% of it).
  // Castles and skins measured on what is seen (her, 19 Dec 12:58: "measure what you see"): each carries the same
  // visual weight (the square root of its solid area, alpha over 160) as the default castle; it rests where 73% of
  // its solid pixels lie above, as the default castle rests on its ground; across, the middle of its lower half.
  // baseWidth is 1 and fit the share of a 2x2 spot its whole picture spans (tools/images/measure-skins.py).
  // The FC castle: every castle above furnace level 30 shows it, zoomed in (her, 19 Dec 03:14: the game's FC10
  // castle, used for all FCs). Castle skins 40% bigger than the plain castle's 0.3 (her, 19 Dec 05:15: "still too small"): her pictures (19 Dec), names from the WOS Wiki's City Skins, the city's
  // 0.3 kept; base measured with tools/images/measure-base.py.
  'castle-fc': picture('castle-fc', 0.492, 0.706, 1.000, 0.910, 0.753),
  // FC1 to FC9 castles (her pictures, 23 Dec 12:30; castle-fc above is FC10), measured the same way: the same visual
  // weight as the FC10 castle, resting where 73% of its solid pixels lie above.
  'castle-fc1': picture('castle-fc1', 0.499, 0.729, 1.000, 1.104, 0.665),
  'castle-fc2': picture('castle-fc2', 0.499, 0.758, 1.000, 1.059, 0.662),
  'castle-fc3': picture('castle-fc3', 0.498, 0.712, 1.000, 1.023, 0.608),
  'castle-fc4': picture('castle-fc4', 0.499, 0.762, 1.000, 1.182, 0.665),
  'castle-fc5': picture('castle-fc5', 0.499, 0.781, 1.000, 1.260, 0.618),
  'castle-fc6': picture('castle-fc6', 0.498, 0.741, 1.000, 1.154, 0.653),
  'castle-fc7': picture('castle-fc7', 0.498, 0.760, 1.000, 1.164, 0.605),
  'castle-fc8': picture('castle-fc8', 0.500, 0.757, 1.000, 1.070, 0.653),
  'castle-fc9': picture('castle-fc9', 0.500, 0.738, 1.000, 1.035, 0.695),
  'castle-skin-dreamheart': picture('castle-skin/dreamheart', 0.515, 0.773, 1.000, 1.243, 0.585), // Dreamheart
  'castle-skin-knight-of-the-watch': picture('castle-skin/knight-of-the-watch', 0.501, 0.785, 1.000, 1.246, 0.656), // Knight of the Watch
  'castle-skin-cloud-fantasy': picture('castle-skin/cloud-fantasy', 0.516, 0.701, 1.000, 1.034, 0.813), // Cloud Fantasy
  'castle-skin-sporehaven': picture('castle-skin/sporehaven', 0.480, 0.713, 1.000, 1.004, 0.679), // Sporehaven
  'castle-skin-treasure-stronghold': picture('castle-skin/treasure-stronghold', 0.502, 0.714, 1.000, 0.930, 0.685), // Treasure Stronghold
  'castle-skin-golden-kingdom-ruins': picture('castle-skin/golden-kingdom-ruins', 0.500, 0.693, 1.000, 1.020, 0.624), // Golden Kingdom Ruins (her 1 Dec game screenshot)
  'castle-skin-winter-of-plenty': picture('castle-skin/winter-of-plenty', 0.484, 0.766, 1.000, 1.399, 0.624), // Winter of Plenty (her game screenshot, 19 Dec 23:29)
  'castle-skin-ring-rumble': picture('castle-skin/ring-rumble', 0.499, 0.723, 1.000, 1.313, 0.591), // Ring Rumble (her game screenshot, 19 Dec 06:15)
  'castle-skin-miracle-wanderer': picture('castle-skin/miracle-wanderer', 0.517, 0.734, 1.000, 1.058, 0.636), // Miracle Wanderer (her game screenshot, 19 Dec 06:15)
  'castle-skin-stormhold-fortress': picture('castle-skin/stormhold-fortress', 0.541, 0.750, 1.000, 1.082, 0.660), // Stormhold Fortress (her game screenshot, 19 Dec 23:29)
  'castle-skin-high-diver': picture('castle-skin/high-diver', 0.544, 0.721, 1.000, 0.994, 0.786), // High Diver (WOS Wiki, matched by picture; her picture 19 Dec 06:32)
  'castle-skin-dragon-invasion': picture('castle-skin/dragon-invasion', 0.501, 0.752, 1.000, 1.290, 0.538), // Dragon Invasion
  'castle-skin-snowy-bells': picture('castle-skin/snowy-bells', 0.492, 0.748, 1.000, 1.213, 0.615), // Snowy Bells
  'castle-skin-dream-of-atlantis': picture('castle-skin/dream-of-atlantis', 0.504, 0.711, 1.000, 1.018, 0.633), // Dream of Atlantis
  'castle-skin-fantasy-circus': picture('castle-skin/fantasy-circus', 0.452, 0.730, 1.000, 1.028, 0.713), // Fantasy Circus
  'castle-skin-nightmare-mansion': picture('castle-skin/nightmare-mansion', 0.499, 0.750, 1.000, 1.118, 0.645), // Nightmare Mansion
  'castle-skin-pyrois': picture('castle-skin/pyrois', 0.493, 0.773, 1.000, 1.182, 0.654), // Pyrois
  'castle-skin-bountiful-banqueter': picture('castle-skin/bountiful-banqueter', 0.497, 0.711, 1.000, 1.087, 0.632), // Bountiful Banqueter
  'castle-skin-windmill-village': picture('castle-skin/windmill-village', 0.519, 0.740, 1.000, 0.895, 0.687), // Windmill Village
  'castle-skin-lost-city': picture('castle-skin/lost-city', 0.505, 0.740, 1.000, 1.108, 0.684), // Lost City
  'castle-skin-forgetown': picture('castle-skin/forgetown', 0.523, 0.773, 1.000, 1.085, 0.632), // Forgetown
  'castle-skin-arena-of-stars': picture('castle-skin/arena-of-stars', 0.478, 0.710, 1.000, 0.789, 0.715), // Arena of Stars
  'castle-skin-dragonhold': picture('castle-skin/dragonhold', 0.500, 0.756, 1.000, 1.501, 0.532), // Dragonhold
  'castle-skin-winter-watcher': picture('castle-skin/winter-watcher', 0.500, 0.738, 1.000, 1.213, 0.559), // Winter Watcher
  // Frost Sphere I-III (her see-through pictures, 19 Dec 04:49): base = the light ring's widest row; I about a castle's
  // size, II and III slightly bigger (her 04:58), the globe 4% bigger each step.
  'castle-skin-frost-sphere-1': picture('castle-skin/frost-sphere-1', 0.519, 0.700, 1.000, 1.116, 0.597), // Frost Sphere I
  'castle-skin-frost-sphere-2': picture('castle-skin/frost-sphere-2', 0.497, 0.668, 1.000, 0.984, 0.649), // Frost Sphere II
  'castle-skin-frost-sphere-3': picture('castle-skin/frost-sphere-3', 0.494, 0.645, 1.000, 1.036, 0.700), // Frost Sphere III
  'castle-skin-crystal-christmas-tree': picture('castle-skin/crystal-christmas-tree', 0.493, 0.832, 1.000, 1.459, 0.603), // Crystal Christmas Tree (WOS Wiki)
  'castle-skin-deep-connection': picture('castle-skin/deep-connection', 0.510, 0.699, 1.000, 1.047, 0.627), // Deep Connection (WOS Wiki)
  'castle-skin-sweet-memories': picture('castle-skin/sweet-memories', 0.510, 0.682, 1.000, 0.988, 0.569), // Sweet Memories (WOS Wiki)
  'castle-skin-childrens-wonderland': picture('castle-skin/childrens-wonderland', 0.477, 0.715, 1.000, 1.326, 0.617), // Children's Wonderland (WOS Wiki)
  'castle-skin-celestial-wonders': picture('castle-skin/celestial-wonders', 0.406, 0.697, 1.000, 1.008, 0.534), // Celestial Wonders (name from her game, 19 Dec)
  'castle-skin-world-duet': picture('castle-skin/world-duet', 0.523, 0.727, 1.000, 1.193, 0.584), // World Duet (name from her game, 19 Dec)
  'castle-skin-umbral-labyrinth': picture('castle-skin/umbral-labyrinth', 0.501, 0.715, 1.000, 1.024, 0.600), // Umbral Labyrinth (name from her game, 19 Dec)
  'castle-skin-icebear-saga': picture('castle-skin/icebear-saga', 0.502, 0.717, 1.000, 1.113, 0.664), // Icebear Saga (name from her game, 19 Dec)
  'castle-skin-football-king': picture('castle-skin/football-king', 0.551, 0.754, 1.000, 1.076, 0.552), // Football King (name from her game, 19 Dec)
  'castle-skin-mystic-waltz': picture('castle-skin/mystic-waltz', 0.481, 0.765, 1.000, 0.990, 0.789), // Mystic Waltz (name from her game, 19 Dec)
  'castle-skin-easter-egg-plant': picture('castle-skin/easter-egg-plant', 0.501, 0.723, 1.000, 0.918, 0.611), // Easter Egg-Plant
  'castle-skin-emperor-penguin-slopes': picture('castle-skin/emperor-penguin-slopes', 0.466, 0.705, 1.000, 1.191, 0.566), // Emperor Penguin Slopes
  'castle-skin-abundance-farm': picture('castle-skin/abundance-farm', 0.466, 0.721, 1.000, 1.043, 0.676), // Abundance Farm
  'castle-skin-helios-outpost': picture('castle-skin/helios-outpost', 0.508, 0.742, 1.000, 1.140, 0.613), // Helios Outpost
  'castle-skin-phantom-waltz': picture('castle-skin/phantom-waltz', 0.508, 0.682, 1.000, 0.885, 0.690), // Phantom Waltz
  'castle-skin-gacha-rocket': picture('castle-skin/gacha-rocket', 0.502, 0.707, 1.000, 1.108, 0.589), // Gacha Rocket
  'castle-skin-fiery-melody': picture('castle-skin/fiery-melody', 0.441, 0.677, 1.000, 0.902, 0.703), // Fiery Melody
  'castle-skin-bountiful-dream': picture('castle-skin/bountiful-dream', 0.499, 0.689, 1.000, 1.365, 0.548), // Bountiful Dream
  'castle-skin-leaping-koi': picture('castle-skin/leaping-koi', 0.481, 0.754, 1.000, 1.030, 0.618), // Leaping Koi
  'castle-skin-spring-watcher': picture('castle-skin/spring-watcher', 0.508, 0.707, 1.000, 1.034, 0.614), // Spring Watcher
  'castle-skin-nimbus-citadel': picture('castle-skin/nimbus-citadel', 0.562, 0.650, 1.000, 0.953, 0.761), // Nimbus Citadel
  'castle-skin-dancing-lion': picture('castle-skin/dancing-lion', 0.498, 0.723, 1.000, 1.153, 0.596), // Dancing Lion
  'castle-skin-snowman-rhapsody': picture('castle-skin/snowman-rhapsody', 0.493, 0.670, 1.000, 0.924, 0.705), // Snowman Rhapsody
  'castle-skin-celebratory-pudding': picture('castle-skin/celebratory-pudding', 0.494, 0.742, 1.000, 1.306, 0.544), // Celebratory Pudding
  'castle-skin-frostflame-knight': picture('castle-skin/frostflame-knight', 0.504, 0.746, 1.000, 1.391, 0.598), // Frostflame Knight
  // Measured 16 Dec from the pictures' widest row (the fortress by its ground's corners: its widest row is its
  // towers); not on the map yet.
  fortress: picture('fortress', 0.492, 0.68, 0.984, 0.978, 0),
  stronghold: picture('stronghold', 0.495, 0.554, 0.984, 0.798, 0),
  'sunfire-castle': picture('sunfire-castle', 0.500, 0.660, 0.970, 0.964, 0),   // her clean picture, 23 Dec
  turret: picture('turret', 0.499, 0.681, 0.998, 1.157, 0)
};

// ---------------------------------------------------------------------------------------------------------------
// The main class. Its X Y is its bottom tile; it covers the tiles up and to the right of it (her: "the anchor is the
// bottom point"). No one ports onto its tiles and nothing is placed on them. Its picture sits inside its tiles with a
// little padding, never overflowing.
export abstract class MapObject {
  constructor(
    readonly kind: string,
    public x: number,
    public y: number,
    readonly size: number,
    readonly picture: Picture,
    public owner: string | undefined, // alliance id, or none
    public locked: boolean,
    readonly maps: Maps,
    readonly fromGame: boolean        // cities come from the game data; everything else is placed by us
  ) {}

  tiles(): Tile[] {
    const all: Tile[] = [];
    for (let dx = 0; dx < this.size; dx++) for (let dy = 0; dy < this.size; dy++) all.push({ x: this.x + dx, y: this.y + dy });
    return all;
  }

  // No porting and nothing placed on its own tiles.
  blocks(tile: Tile): boolean {
    return tile.x >= this.x && tile.x < this.x + this.size && tile.y >= this.y && tile.y < this.y + this.size;
  }

  // Where the picture goes, in map units: its base centred on the middle of its tiles, as wide as fit says, the height
  // rising above (her, 16 Dec 01:10: the base, not the whole picture, sits in the squares, never overflowing).
  // The picture it shows (a city's skin, when it has one).
  get shownPicture(): Picture { return this.picture; }

  pictureBox(): { x: number; y: number; width: number; height: number } {
    const picture = this.shownPicture;
    const [middleX, middleY] = at(this.x + this.size / 2, this.y + this.size / 2);
    const fit = picture.fit || (this.size - 0.5) / this.size;
    const width = this.size * TILE_WIDTH * fit / picture.baseWidth, height = width * picture.heightToWidth;
    return { x: middleX - picture.baseX * width, y: middleY - picture.baseY * height, width, height };
  }

  // Its label on the map, one or two lines, with the alliance's tag: "DVL BT1" and "DVL BT2" for its bear traps,
  // "DVL Alliance HQ" with "Tundra" or "Icefield" under it for its HQs (her, 16 Dec 01:27). Others have none.
  label(_tag?: string): string[] | undefined { return undefined; }

  // Why its alliance cannot have one more of it (undefined: it can).
  limitProblem(_map: MapIndex): string | undefined { return undefined; }

  canLock(): boolean { return true; }
  canMove(view: 'now' | 'plan'): boolean { return !this.locked && (view === 'plan' || !this.fromGame); }

  // Why it cannot stand at x,y (undefined: it can). Every kind adds its own rules on top of this one.
  placingProblem(x: number, y: number, map: MapIndex): string | undefined {
    for (let dx = 0; dx < this.size; dx++) for (let dy = 0; dy < this.size; dy++) {
      const tile = { x: x + dx, y: y + dy };
      const other = map.objectAt(tile);
      if (other && other !== this) return 'Something stands there.';
      const area = map.noPortingAt(tile);
      if (area && area !== this) return 'No one can port there.';
    }
    return undefined;
  }

  // The style its mark takes in a state; a kind changes it only where its rules say so (a facility never "does not fit").
  markStyle(state: State): MarkStyle | undefined { return state === 'onMap' ? undefined : MARK_STYLES[state]; }

  // The marks under it: one over its whole square; while placing, one per tile, each blue where that tile fits and red
  // where it does not (her, 15 Dec 22:01: "placing where it fits blue squares with a blue line").
  marks(state: State, blockedTiles: Tile[] = []): Mark[] {
    const style = this.markStyle(state);
    if (!style) return [];
    if (state !== 'placingFits' && state !== 'placingBlocked') return [new Mark(this.x, this.y, this.size, style)];
    return this.tiles().map(tile => new Mark(tile.x, tile.y, 1,
      blockedTiles.some(one => one.x === tile.x && one.y === tile.y) ? this.markStyle('placingBlocked') ?? style : MARK_STYLES.placingFits));
  }

  // Its area, under every object (none for kinds without one).
  areaMarkup(_state: State, _zoom: Zoom, _colourOf: (owner?: string) => string): string { return ''; }

  pictureMarkup(): string {
    if (!this.shownPicture.file) return '';
    const box = this.pictureBox();
    return `<image class="mo-picture" href="${imageUrl(this.shownPicture.file)}" x="${box.x.toFixed(3)}" y="${box.y.toFixed(3)}"` +
      ` width="${box.width.toFixed(3)}" height="${box.height.toFixed(3)}" preserveAspectRatio="none"/>`;
  }

  // The one drawing for every kind, in the map's layers: its area, then its mark, then its picture (her, 15 Dec 22:01:
  // territory always under every object; the mark on the ground under the picture, never over it).
  draw(state: State, zoom: Zoom, colourOf: (owner?: string) => string, blockedTiles: Tile[] = []): { area: string; mark: string; picture: string } {
    return { area: this.areaMarkup(state, zoom, colourOf), mark: this.marks(state, blockedTiles).map(one => one.markup()).join(''),
      picture: this.pictureMarkup() };
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Only its own tiles: bear trap 3x3 (two per alliance, BT1 and BT2), alliance resources 2x2 (coal, wood, food, iron), fortress and stronghold 6x6 (on
// all maps; her, 16 Dec 01:14). Inherits everything, overrides nothing.
export class Building extends MapObject {
  trapNumber?: 1 | 2;
  // Fortresses 1 to 12 and strongholds 1 to 4, named as the game names them: "Fortress No. 1" (her, 16 Dec 17:27-17:29).
  fortNumber?: number;
  override label(tag?: string): string[] | undefined {
    const fortName = this.kind === 'stronghold' ? 'Stronghold' : this.kind === 'fortress' ? 'Fortress' : '';
    if (fortName) return [this.fortNumber ? `${fortName} No. ${this.fortNumber}` : fortName];
    return this.trapNumber ? [`${tag ?? ''} BT${this.trapNumber}`.trim()] : undefined;
  }
  override limitProblem(map: MapIndex): string | undefined {
    if (this.kind !== 'bear-trap' || !this.owner) return undefined;
    return map.ownedBy('bear-trap', this.owner).filter(one => one !== this).length >= 2 ? 'An alliance has two bear traps.' : undefined;
  }
}

// Mountains, lakes, alliance mills: its tiles can be any shape, placed several at once; no porting on them. Drawn for
// now as a red see-through patch with a tiny icon (her, 15 Dec 20:43). On all maps. When placed, the site asks whether
// to lock it, normally yes at once (her, 16 Dec 01:10).
export class Block extends MapObject {
  readonly asksToLock = true;
  constructor(kind: string, readonly shape: Tile[], picture: Picture, locked: boolean) {
    super(kind, shape[0].x, shape[0].y, 1, picture, undefined, locked, 'all', false);
  }
  override tiles(): Tile[] { return this.shape; }
  override blocks(tile: Tile): boolean { return this.shape.some(one => one.x === tile.x && one.y === tile.y); }
  // Water and mountains, which cannot be occupied, are selected in red, as the game marks such a tile (her, 17 Dec 15:05).
  override markStyle(state: State): MarkStyle | undefined {
    return state === 'selected' && (this.kind === 'lake' || this.kind === 'mountain') ? BLOCKED_SELECTED_STYLE : super.markStyle(state);
  }
}

// A lake as the game draws it (her screenshots, 17 Dec): every tile holds one piece, chosen by which of its 4 corners
// are ice. A corner is ice when all 4 tiles touching it are lake tiles, so a selected area gets its shore all round,
// the shore half a tile inside the selection, and full ice inside. Pieces: public/images/map/lake, named by their
// corners top, right, bottom, left (1 = ice). Each has an open-ice mask (open-<name>), where the lake surface with its
// cracks shows (lakeSurface in hive-map.ts).
export interface LakePiece { x: number; y: number; file: string; }
// One choice for a lake tile: its piece, which of its corners become land, and how it and its 8 neighbours would look.
export interface LakeOption { piece: string; land: Tile[]; ice: Tile[]; neighbours: (Tile & { piece: string })[]; around: LakePiece[]; isShown: boolean; }
export class LakeShape {
  private readonly lake: Set<string>;
  private readonly land: Set<string>;
  private readonly iceByHand: Set<string>;
  // landCorners: corners turned by hand (lake_corners): to land where the game has more land than the rule gives, or,
  // with ice, to ice where it sits between 2 water tiles across it (the game's neck at 759:547, her 18 Dec 00:58).
  // byHand: a tile's piece picked by hand ("x,y" -> piece name), where the game uses another of the shapes that fit.
  constructor(private readonly tiles: Tile[], private readonly landCorners: (Tile & { ice?: boolean })[] = [], private readonly byHand = new Map<string, string>()) {
    this.lake = new Set(tiles.map(one => `${one.x},${one.y}`));
    this.land = new Set(landCorners.filter(one => !one.ice).map(one => `${one.x},${one.y}`));
    this.iceByHand = new Set(landCorners.filter(one => one.ice).map(one => `${one.x},${one.y}`));
  }
  private has(x: number, y: number): boolean { return this.lake.has(`${x},${y}`); }
  // Corner x,y is the bottom point of tile x,y. It can be ice when all 4 tiles touching it are lake tiles.
  canBeIce(x: number, y: number): boolean {
    return this.has(x - 1, y - 1) && this.has(x, y - 1) && this.has(x - 1, y) && this.has(x, y);
  }
  // It may be turned to ice by hand when 2 water tiles face each other across it (her, 18 Dec 00:58: "it should be in
  // between 2 water tiles"): the water passes through the point, as the game's necks.
  mayBeIce(x: number, y: number): boolean {
    return this.canBeIce(x, y) || (this.has(x - 1, y - 1) && this.has(x, y)) || (this.has(x, y - 1) && this.has(x - 1, y));
  }
  // An edge of tile x,y (TR, RB, BL, LT) that ends at a corner turned to ice by hand: there the game's neck lets its
  // ice touch the edge even where land is across it (759:547 beside 760:547, her screenshots 18 Dec 00:55).
  endsAtNeck(x: number, y: number, side: string): boolean {
    const ends: Record<string, number[]> = { TR: [0, 1], RB: [1, 2], BL: [2, 3], LT: [3, 0] };
    const corners = LakeShape.cornersOf(x, y);
    return (ends[side] ?? []).some(bit => {
      const corner = corners[bit];
      return this.iceByHand.has(`${corner.x},${corner.y}`) && this.iceAt(corner.x, corner.y);
    });
  }
  private iceAt(x: number, y: number): boolean {
    const key = `${x},${y}`;
    return (this.canBeIce(x, y) || (this.iceByHand.has(key) && this.mayBeIce(x, y))) && !this.land.has(key);
  }
  // A tile's 4 corners: top, right, bottom, left.
  static cornersOf(x: number, y: number): Tile[] {
    return [{ x: x + 1, y: y + 1 }, { x: x + 1, y }, { x, y }, { x, y: y + 1 }];
  }
  private codeOf(ice: boolean[]): string {
    const code = ice.map(one => (one ? '1' : '0')).join('');
    // No ice corner (a single tile, a line one tile wide): a small puddle, so placed water always shows (her, 14:48).
    return code === '0000' ? 'puddle' : code;
  }
  // The piece on one lake tile (only lake tiles have one).
  pieceAt(x: number, y: number): string | null {
    if (!this.has(x, y)) return null;
    return this.codeOf(LakeShape.cornersOf(x, y).map(one => this.iceAt(one.x, one.y)));
  }
  // The pieces that fit a lake tile (her, 15:00: "only those that fit"): any of its corners that can be ice may be
  // land instead; none that cannot be ice may be ice. The first is the algorithm's own.
  fittingAt(x: number, y: number): string[] {
    if (!this.has(x, y)) return [];
    const possible = LakeShape.cornersOf(x, y).map(one => this.canBeIce(one.x, one.y));
    const fitting = new Set<string>([this.codeOf(possible)]);
    for (let mask = 15; mask >= 0; mask--) {
      const ice = possible.map((can, bit) => can && !!(mask & (8 >> bit)));
      fitting.add(this.codeOf(ice));
    }
    return Array.from(fitting);
  }
  // Every lake tile's piece. The corners decide which pieces fit; among those, the one whose edges meet the pieces
  // around it (the ice crosses each shared edge at the same spots; a tile with no piece has no ice on that edge);
  // where several meet equally, the one the game shows most (her, 17 Dec 17:43: "make one the default").
  // Tiles with no ice corner get no piece: they are drawn as a puddle (puddleTiles).
  chosenPieces(): Map<string, LakePieceFacts> {
    const chosen = new Map<string, LakePieceFacts>(), options = new Map<string, LakePieceFacts[]>();
    for (const key of Array.from(this.lake)) {
      const [x, y] = key.split(',').map(Number);
      const code = this.pieceAt(x, y);
      let fits = code && code !== 'puddle' ? LakePieceSet.withCorners(code) : [];
      const picked = fits.find(one => one.name === this.byHand.get(key));
      if (picked) fits = [picked];                                 // picked by hand: stays
      if (fits.length) { options.set(key, fits); chosen.set(key, fits[0]); }
    }
    const misfit = (x: number, y: number, piece: LakePieceFacts) => LAKE_EDGES.reduce((sum, [edge, dx, dy, theirs]) => {
      const other = chosen.get(`${x + dx},${y + dy}`);
      return sum + LakePieceSet.difference(piece.edgeBits[edge], other ? other.edgeBits[theirs] : null);
    }, 0);
    const keys = Array.from(options.keys()).sort();
    for (let sweep = 0; sweep < 6; sweep++) {
      let changed = false;
      for (const key of keys) {
        const [x, y] = key.split(',').map(Number);
        const fits = options.get(key)!;
        let best = fits[0], bestCost = misfit(x, y, best);           // ties: the default
        for (const piece of fits.slice(1)) {
          const cost = misfit(x, y, piece);
          if (cost < bestCost) { best = piece; bestCost = cost; }
        }
        if (best !== chosen.get(key)) { chosen.set(key, best); changed = true; }
      }
      if (!changed) break;
    }
    return chosen;
  }
  pieces(): LakePiece[] {
    return Array.from(this.chosenPieces()).map(([key, piece]) => {
      const [x, y] = key.split(',').map(Number);
      return { x, y, file: `map/lake/v2/${piece.name}` };
    });
  }
  // What a lake tile may show instead (the picker, her 17 Dec 19:57): every piece that could go on it - the game's
  // other shapes for its corners, and its corners turned to land - kept only when, with the tiles around it
  // re-chosen, every joint in the tile and its 8 neighbours still meets and no tile there is left without a piece.
  // The one shown now comes first.
  optionsAt(x: number, y: number): LakeOption[] {
    if (!this.has(x, y)) return [];
    const key = `${x},${y}`, corners = LakeShape.cornersOf(x, y);
    const notMine = this.landCorners.filter(one => !corners.some(c => c.x === one.x && c.y === one.y));
    const before = this.chosenPieces(), now = before.get(key)?.name;
    // the centre, then the tiles sharing a side with it, then the diagonal ones
    const around: Tile[] = [{ x, y }, { x: x + 1, y }, { x, y: y - 1 }, { x: x - 1, y }, { x, y: y + 1 },
      { x: x + 1, y: y + 1 }, { x: x + 1, y: y - 1 }, { x: x - 1, y: y - 1 }, { x: x - 1, y: y + 1 }];
    const inside = new Set(around.map(t => `${t.x},${t.y}`));
    const possible = corners.map(one => this.canBeIce(one.x, one.y));
    const extra = corners.map(one => !this.canBeIce(one.x, one.y) && this.mayBeIce(one.x, one.y));
    // a set bit turns the corner from what the rule gives: to land where the rule gives ice, to ice where it may be
    const landNow = corners.reduce((m, c, bit) => m | (this.land.has(`${c.x},${c.y}`) || this.iceByHand.has(`${c.x},${c.y}`) ? 8 >> bit : 0), 0);
    // the rule's own piece for this tile (no corner turned by hand, no pick): always the first choice
    const rule = new LakeShape(this.tiles, notMine, new Map(Array.from(this.byHand).filter(([k]) => k !== key))).chosenPieces().get(key)?.name;
    const found: (LakeOption & { order: number })[] = [], seen = new Set<string>();
    for (let mask = 0; mask < 16; mask++) {
      if (corners.some((_, bit) => !possible[bit] && !extra[bit] && (mask & (8 >> bit)))) continue;
      const land = corners.filter((_, bit) => possible[bit] && (mask & (8 >> bit)));
      const ice = corners.filter((_, bit) => extra[bit] && (mask & (8 >> bit)));
      const trial = new LakeShape(this.tiles, [...notMine, ...land, ...ice.map(one => ({ ...one, ice: true }))]);
      const code = trial.pieceAt(x, y);
      if (!code || code === 'puddle') continue;                    // a water tile here always shows ice
      for (const [rank, piece] of LakePieceSet.withCorners(code).entries()) {
        const placed = new Map<string, LakePieceFacts>([[key, piece]]);
        const facing = (t: Tile, dx: number, dy: number) => {
          const k = `${t.x + dx},${t.y + dy}`;
          return inside.has(k) ? placed.get(k) : before.get(k);
        };
        const fitsAll = (t: Tile, one: LakePieceFacts, strict: boolean) => LAKE_EDGES.every(([side, dx, dy]) => {
          const k = `${t.x + dx},${t.y + dy}`;
          if (!strict && inside.has(k) && !placed.has(k)) return true; // not chosen yet: checked at the end
          const across = facing(t, dx, dy);
          return LakePieceSet.meets(one, side, across) || (!across && trial.endsAtNeck(t.x, t.y, side));
        });
        // each tile around takes the first of its pieces that meets what is already there (its own first)
        let fine = true;
        for (const t of around.slice(1)) {
          const k = `${t.x},${t.y}`, code2 = trial.pieceAt(t.x, t.y);
          if (!code2 || code2 === 'puddle') { if (before.has(k)) fine = false; continue; }  // never ice lost to a puddle
          const own = this.byHand.get(k) ?? before.get(k)?.name;
          const choices = LakePieceSet.withCorners(code2).sort((a, b) => Number(b.name === own) - Number(a.name === own));
          const pick = choices.find(one => fitsAll(t, one, false));
          if (!pick) { fine = false; break; }
          placed.set(k, pick);
        }
        if (!fine || !around.every(t => !placed.has(`${t.x},${t.y}`) || fitsAll(t, placed.get(`${t.x},${t.y}`)!, true))) continue;
        const look = around.map(t => placed.get(`${t.x},${t.y}`)?.name ?? '-').join('|');
        if (seen.has(look)) continue;
        seen.add(look);
        found.push({ piece: piece.name, land, ice,
          neighbours: around.slice(1).filter(t => placed.has(`${t.x},${t.y}`)).map(t => ({ ...t, piece: placed.get(`${t.x},${t.y}`)!.name })),
          around: around.filter(t => placed.has(`${t.x},${t.y}`)).map(t => ({ ...t, file: `map/lake/v2/${placed.get(`${t.x},${t.y}`)!.name}` })),
          isShown: piece.name === now && mask === landNow,
          order: mask === 0 && piece.name === rule ? -1 : mask * 100 + rank });
      }
    }
    // a fixed order, whatever is picked now (her, 17 Dec 20:27: "keep it fixed and select the one that needs selecting")
    return found.sort((a, b) => a.order - b.order);
  }
  // Water with no ice corner yet (1-3 tiles, a line one tile wide): drawn as one puddle that follows the tiles, so
  // placed water always shows (her, 17 Dec 18:34).
  puddleTiles(): Tile[] {
    return Array.from(this.lake).map(key => key.split(',').map(Number)).filter(([x, y]) => this.pieceAt(x, y) === 'puddle')
      .map(([x, y]) => ({ x, y }));
  }
}

// The game's lake pieces, cut from her screenshots (tools/images/lake-from-shots, export_lake_pieces.py): each
// piece's corners, how often the game showed it, and along each edge where its ice touches (48 spots, 1 = ice).
export interface LakePieceFacts { name: string; corners: string; copies: number; edgeBits: Record<string, Uint8Array>;
  fits: Record<string, Set<string>>; open: Set<string>;
}
// Each edge of a tile, the neighbour across it (dx, dy) and that neighbour's same edge, walked the same way.
const LAKE_EDGES: [string, number, number, string][] = [['TR', 1, 0, 'LB'], ['RB', 0, -1, 'TL'], ['BL', -1, 0, 'RT'], ['LT', 0, 1, 'BR']];
export class LakePieceSet {
  private static readonly all: LakePieceFacts[] = (LAKE_PIECES as { name: string; corners: string; copies: number; edges: Record<string, string>;
    fits: Record<string, string[]>; open: string[] }[])
    .map(one => ({ name: one.name, corners: one.corners, copies: one.copies, open: new Set(one.open),
      fits: Object.fromEntries(Object.entries(one.fits).map(([side, names]) => [side, new Set(names)])),
      edgeBits: Object.fromEntries(Object.entries(one.edges).map(([edge, bits]) => [edge, Uint8Array.from(bits, bit => (bit === '1' ? 1 : 0))])) }));
  // The pieces with these corners, the one the game shows most first.
  static withCorners(code: string): LakePieceFacts[] {
    return LakePieceSet.all.filter(one => one.corners === code).sort((a, b) => b.copies - a.copies);
  }
  // Whether the piece is the one the algorithm gives its corners anyway (the game's most common).
  static isDefault(name: string): boolean {
    const piece = LakePieceSet.all.find(one => one.name === name);
    return !piece || LakePieceSet.withCorners(piece.corners)[0].name === name;
  }
  // From the table made with the pieces: piece meets what faces its side (nothing: no lake piece there).
  static meets(piece: LakePieceFacts, side: string, facing: LakePieceFacts | undefined): boolean {
    return facing ? piece.fits[side].has(facing.name) : piece.open.has(side);
  }
  // How many of the 48 spots along an edge disagree (no neighbour piece: it has no ice there).
  static difference(mine: Uint8Array, theirs: Uint8Array | null): number {
    let count = 0;
    for (let i = 0; i < mine.length; i++) count += mine[i] !== (theirs ? theirs[i] : 0) ? 1 : 0;
    return count;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Has an area around its tiles. The area always sits under every object, in its owner's colour; when its object is
// hovered, selected or being placed, the area shows its edge and is a little stronger (her, 15 Dec 20:40).
export type AreaEffect = 'territory' | 'noPorting' | 'buff';

export abstract class AreaObject extends MapObject {
  abstract readonly effect: AreaEffect;
  abstract reach(): number;   // tiles past its own tiles on each side; 0 = no area

  areaTiles(): Tile[] {
    const reach = this.reach(), side = this.size + reach * 2, all: Tile[] = [];
    for (let dx = 0; dx < side; dx++) for (let dy = 0; dy < side; dy++) all.push({ x: this.x - reach + dx, y: this.y - reach + dy });
    return all;
  }

  // Its own square of area, as the game draws a banner's (zoomed out each banner's square shows as its own diamond).
  // The tiles of its area it actually holds; for territory the map works this out (Territory.held), the rest hold all.
  heldTiles(): Tile[] { return this.areaTiles(); }

  areaSquare(): { x: number; y: number; size: number } { const reach = this.reach(); return { x: this.x - reach, y: this.y - reach, size: this.size + reach * 2 }; }

  // Territory is drawn once per alliance by the map (MapGrid.territoryMarkup), so overlapping squares make one area.
  // A banner or an HQ adds its own square when selected, with the dotted border (her, 16 Dec 12:45: "a selected
  // object that gives territory has the dotted border"), or when being placed, a little more intense (15 Dec 20:40).
  override areaMarkup(state: State, zoom: Zoom, colourOf: (owner?: string) => string): string {
    if (this.reach() === 0) return '';
    if (this.effect === 'territory' && state !== 'selected' && state !== 'placingFits' && state !== 'placingBlocked') return '';
    const placing = state === 'placingFits' || state === 'placingBlocked';
    // A dead banner's territory is grey, selected too (her, 16 Dec 15:12: "Dead banners have gray territory").
    const colour = !placing && this instanceof Territory && this.isDead() ? DEAD_GREY : colourOf(this.owner);
    return new AreaLook(this.effect, colour, this.areaTiles(), [placing ? this.areaTiles() : this.heldTiles()], zoom, state).markup();
  }
}

// Gives territory: banner 1x1 (7x7), HQ 3x3 (15x15). Always shown, one even faint colour, dotted edge; ours blue
// (with the alliances connected to us), others their colour. Where two alliances' squares overlap, the tile goes to the
// banner or HQ placed first (her, 16 Dec 12:55: "The banner placed first gets the territory"). A banner whose
// territory does not touch, even corner to corner, territory leading back to its alliance's HQ is dead, grey
// (her, 16 Dec 00:59). Territories of different alliances do not share tiles; a city cannot port onto another
// alliance's territory with even one of its tiles (her, 15 Dec 14:14).
export class Territory extends AreaObject {
  readonly effect = 'territory';
  placedAt = 0;       // when it was placed (any rising count); earlier holds the overlap with another alliance
  connected = true;   // worked out for the whole map each time a banner or HQ is placed, moved or removed
  needed = true;      // false: a banner whose removal would change no tile's alliance (MapGrid.rebuildTerritory)
  held?: Tile[];      // the tiles of its square its alliance holds (MapGrid.rebuildTerritory); none known: the square
  // An alliance has an Icefield HQ, only in the Icefield, and a Tundra HQ, only in the Tundra; none on Fertile Land
  // (her, 16 Dec 01:25).
  constructor(kind: 'banner' | 'hq', x: number, y: number, owner: string, picture: Picture, readonly hqZone?: 'icefield' | 'tundra') {
    super(kind, x, y, kind === 'hq' ? 3 : 1, picture, owner, false, 'now', false);
  }
  reach(): number { return this.kind === 'hq' ? 6 : 3; }
  isDead(): boolean { return this.kind === 'banner' && !this.connected; }
  // Being placed it is not on the map yet, so it shows its whole square; on the map, what its alliance holds.
  override heldTiles(): Tile[] { return this.held ?? this.areaTiles(); }
  override label(tag?: string): string[] | undefined {
    return this.kind !== 'hq' ? undefined : [`${tag ?? ''} Alliance HQ`.trim(), this.zoneName()];
  }
  zoneName(): string { return this.hqZone === 'tundra' ? 'Tundra' : 'Icefield'; }
  // One HQ of each zone per alliance.
  override limitProblem(map: MapIndex): string | undefined {
    if (this.kind !== 'hq' || !this.owner) return undefined;
    const taken = map.ownedBy('hq', this.owner).some(one => one !== this && one instanceof Territory && one.hqZone === this.hqZone);
    return taken ? `The alliance has its ${this.zoneName()} HQ.` : undefined;
  }
  override placingProblem(x: number, y: number, map: MapIndex): string | undefined {
    const problem = super.placingProblem(x, y, map);
    if (problem || this.kind !== 'hq') return problem;
    for (let dx = 0; dx < this.size; dx++) for (let dy = 0; dy < this.size; dy++)
      if (map.hqZone({ x: x + dx, y: y + dy }) !== this.hqZone) return `The ${this.zoneName()} HQ goes only in the ${this.zoneName()}.`;
    return undefined;
  }
}

// An area no one can port into and nothing is placed in: facility 3x3 (15x15); the castle's dark square with the
// castle in it, and 4 turrets 2x2 in its corners (her, 16 Dec 01:10). A facility is placed and locked by her, so it has
// no "placing where it does not fit" (her, 15 Dec 22:01). On all maps.
export class NoPorting extends AreaObject {
  readonly effect = 'noPorting';
  constructor(kind: string, x: number, y: number, size: number, private readonly areaReach: number, picture: Picture,
    owner: string | undefined, readonly level?: number, readonly facilityType?: string) {
    super(kind, x, y, size, picture, owner, kind.startsWith('facility'), 'all', !kind.startsWith('facility'));
  }
  reach(): number { return this.areaReach; }
  // A facility's name kept short so it does not crowd the map (her, 17 Dec): "Lv. 3 Tech", its alliance's tag under it.
  override label(tag?: string): string[] | undefined {
    if (!this.kind.startsWith('facility')) return undefined;
    return [`Lv. ${this.level ?? ''} ${this.facilityType ?? ''}`.replace(/\s+/g, ' ').trim(), ...(tag ? [tag] : [])];
  }
  override blocks(tile: Tile): boolean {
    const reach = this.reach();
    return tile.x >= this.x - reach && tile.x < this.x + this.size + reach && tile.y >= this.y - reach && tile.y < this.y + this.size + reach;
  }
  override markStyle(state: State) { return super.markStyle(state === 'placingBlocked' && this.kind.startsWith('facility') ? 'placingFits' : state); }
}

// A city, 2x2, from the game. Never locked; moves only on Plan. With a globe it has a buff area: levels I-II reach 2,
// III-V reach 4, VI reach 6 (sizes not known in game yet). Globes can sit next to each other; where domains overlap
// only the highest level counts, so the smaller buff is lost there; the map shows the areas so they are placed well
// (her, 16 Dec 01:10). Its owner gives the buff to the players sitting in it.
// A castle shows its own FC level's castle (her, 23 Dec 12:30-12:31: FC1 to FC9, FC10 already in use; only when the
// player has no castle skin of their own). The game's furnace number: 30, then four steps (30-1 to 30-4, 31-34), FC1 at
// 35, and so on, five a level, FC10 at 80.
function fcLevel(furnace: number | null): number {
  if (furnace === null || furnace < 35) return 0;
  return Math.min(10, Math.floor((furnace - 30) / 5));
}
export class City extends AreaObject {
  readonly effect = 'buff';
  globeLevel = 0;
  // A player's castle skin, to come (her, 16 Dec 14:07: "we'll be able to set castle skins for players too, but
  // later"): its name, whose picture (PICTURES['castle-skin-<name>']) replaces the plain castle once she sends it.
  skin = '';
  constructor(readonly playerId: string, readonly name: string, x: number, y: number, owner: string | undefined, picture: Picture,
    readonly furnace: number | null = null) {
    super('city', x, y, 2, picture, owner, false, 'now', true);
  }
  // Its skin when it has one; else its FC level's castle; else the plain castle (her, 19 Dec 03:08-03:14; 23 Dec 12:31).
  override get shownPicture(): Picture {
    if (this.skin === 'plain') return this.picture;
    if (this.skin === 'fc') return PICTURES['castle-fc'];
    const skin = this.skin && PICTURES[`castle-skin-${this.skin}`];
    if (skin) return skin;
    const level = fcLevel(this.furnace);
    if (level === 0) return this.picture;
    return level === 10 ? PICTURES['castle-fc'] : PICTURES[`castle-fc${level}`];
  }
  reach(): number { return this.globeLevel === 0 ? 0 : [2, 2, 4, 4, 4, 6][this.globeLevel - 1]; }
  override canLock(): boolean { return false; }
  override canMove(view: 'now' | 'plan'): boolean { return view === 'plan'; }
  // A city may stand outside territory, but not on another alliance's territory, not on blocks, not on buildings.
  override placingProblem(x: number, y: number, map: MapIndex): string | undefined {
    const problem = super.placingProblem(x, y, map);
    if (problem) return problem;
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) {
      const owner = map.territoryOwner({ x: x + dx, y: y + dy });
      if (owner && owner !== this.owner) return 'Another alliance\'s territory.';
    }
    return undefined;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// No lag: the map is drawn in four layers, once (areas, marks, pictures, names); an object only moves after that.
// Hover reuses one mark that moves. What stands on a tile and who owns it are kept in two grids, built once and
// updated when something is placed, moved or removed, so every check is one lookup. Territory and the banners'
// connection are worked out again only when a banner or HQ changes. Zoomed in, only what is on screen is drawn.
// A list of tiles told apart cheaply: how many, and two sums of their places.
function tilesKey(tiles: Tile[]): string {
  let sum = 0, mixed = 0;
  for (const tile of tiles) { const code = tileKey(tile.x, tile.y); sum += code; mixed = (mixed + code * code) % 1000000007; }
  return `${tiles.length}.${sum}.${mixed}`;
}
// Territory pieces already drawn, by what they draw.
const drawnPieces = new Map<string, string>();

export class MapGrid implements MapIndex {
  private readonly standing = new Map<number, MapObject>();
  private readonly owners = new Map<number, string>();
  private readonly noPorting = new Map<number, MapObject>();
  private readonly buffLevel = new Map<number, number>();

  constructor(private readonly objects: MapObject[]) { this.rebuild(); }

  rebuild(): void {
    this.standing.clear();
    this.noPorting.clear();
    for (const one of this.objects) {
      for (const tile of one.tiles()) this.standing.set(tileKey(tile.x, tile.y), one);
      if (one instanceof NoPorting) for (const tile of one.areaTiles()) this.noPorting.set(tileKey(tile.x, tile.y), one);
    }
    this.rebuildBuffs();
    this.rebuildTerritory();
  }

  // Each tile to the territory placed first; a banner counts only once it is connected to its HQ.
  rebuildTerritory(): void {
    const territories = this.objects.filter((one): one is Territory => one instanceof Territory);
    const connected = connectedOf(territories);
    for (const one of territories) one.connected = connected.has(one);
    this.owners.clear();
    const onRuins = (key: number) => this.noPorting.has(key) && this.noPorting.get(key)?.kind.startsWith('facility') === true;
    holdersOf(territories, connected, onRuins).forEach((owner, key) => this.owners.set(key, owner));
    // What each territory holds: the tiles of its square that are its alliance's. Squares of one alliance overlap
    // freely and both keep the shared tiles; where two alliances' squares overlap, the tile is the one placed first's, and
    // the other's border goes round it (her, 16 Dec 12:51: "we're doing it when 2 alliances intersect").
    for (const one of territories) one.held = one.isDead() ? one.areaTiles().filter(tile => !this.owners.has(tileKey(tile.x, tile.y)) && !onRuins(tileKey(tile.x, tile.y)))
      : one.areaTiles().filter(tile => this.owners.get(tileKey(tile.x, tile.y)) === one.owner);
    // A banner is not needed when the map without it gives every tile to the same alliance as now: its whole square
    // is held by its alliance's other banners and HQ, and no banner reaches the HQ only through it (her, 16 Dec 15:25).
    for (const one of territories) {
      one.needed = true;
      if (one.kind !== 'banner' || one.isDead()) continue;
      const others = territories.filter(other => other !== one);
      const without = holdersOf(others, connectedOf(others), onRuins);
      one.needed = without.size !== this.owners.size || Array.from(this.owners.entries()).some(([key, owner]) => without.get(key) !== owner);
    }
  }

  // Each tile's buff: the highest globe level whose domain covers it.
  rebuildBuffs(): void {
    this.buffLevel.clear();
    for (const one of this.objects) if (one instanceof City && one.globeLevel > 0) for (const tile of one.areaTiles()) {
      const key = tileKey(tile.x, tile.y);
      this.buffLevel.set(key, Math.max(this.buffLevel.get(key) ?? 0, one.globeLevel));
    }
  }
  buffAt(tile: Tile): number { return this.buffLevel.get(tileKey(tile.x, tile.y)) ?? 0; }

  // Every alliance's territory, once each: its tiles as the map gives them, and each of its squares as far as it holds
  // them (zoomed out the game draws each banner's square with its own line).
  // selected: the banner or HQ selected, if any: along its border its alliance's line gives way to its dots.
  // eachSquare: every banner's and HQ's square drawn on its own (her Squares view, 16 Dec 16:44); otherwise each
  // alliance's territory as one, at every zoom.
  territoryMarkup(zoom: Zoom, colourOf: (owner?: string) => string, selected?: MapObject, eachSquare = zoom === 'far'): string {
    return this.territoryPieces(zoom, colourOf, selected, eachSquare).join('');
  }
  // The same, one piece per alliance (and one for the dead banners' grey), each with ids of its own and kept while its
  // tiles, colour and selection stay the same: a banner moved draws again only its alliance's piece (her, 19 Dec 02:29).
  territoryPieces(zoom: Zoom, colourOf: (owner?: string) => string, selected?: MapObject, eachSquare = zoom === 'far'): string[] {
    const byAlliance = new Map<string, Tile[]>();
    this.owners.forEach((owner, key) => {
      const list = byAlliance.get(owner) ?? [];
      list.push({ x: key % STATE_SIDE, y: Math.floor(key / STATE_SIDE) });
      byAlliance.set(owner, list);
    });
    const live = this.objects.filter((one): one is Territory => one instanceof Territory && !one.isDead());
    // A dead banner (not reaching its alliance's HQ) still shows its square, grey (her, 16 Dec 00:59), on tiles no
    // live territory holds.
    const dead = this.objects.filter((one): one is Territory => one instanceof Territory && one.isDead());
    const deadTiles = new Map<number, Tile>();
    for (const one of dead) for (const tile of one.heldTiles()) if (!this.owners.has(tileKey(tile.x, tile.y))) deadTiles.set(tileKey(tile.x, tile.y), tile);
    const deadPieces = dead.map(one => one.areaTiles().filter(tile => deadTiles.has(tileKey(tile.x, tile.y))));
    const prefix = lookPrefix;
    const piece = (name: string, colour: string, tiles: Tile[], pieces: Tile[][], dotted: Tile[] | undefined) => {
      const key = [prefix, name, colour, zoom, eachSquare, tilesKey(tiles), pieces.map(tilesKey).join('/'), dotted ? tilesKey(dotted) : ''].join('|');
      let markup = drawnPieces.get(key);
      if (markup === undefined) {
        markup = withOwnLookIds(`${prefix}-${name.replace(/[^\w-]/g, '_')}`, () => new AreaLook('territory', colour, tiles, pieces, zoom, 'onMap', dotted).markup());
        if (drawnPieces.size > 400) drawnPieces.clear();
        drawnPieces.set(key, markup);
      }
      return `<g>${markup}</g>`;
    };
    const grey = deadTiles.size ? [piece('dead', DEAD_GREY, Array.from(deadTiles.values()), eachSquare ? deadPieces : [Array.from(deadTiles.values())],
      selected instanceof Territory && selected.isDead() ? deadPieces[dead.indexOf(selected)] : undefined)] : [];
    return [...grey, ...Array.from(byAlliance.entries()).map(([owner, tiles]) => piece(owner, colourOf(owner), tiles,
      eachSquare ? live.filter(one => one.owner === owner).map(one => one.heldTiles()) : [tiles],
      selected instanceof Territory && selected.owner === owner ? selected.heldTiles() : undefined))];
  }

  objectAt(tile: Tile): MapObject | undefined { return this.standing.get(tileKey(tile.x, tile.y)); }
  territoryOwner(tile: Tile): string | undefined { return this.owners.get(tileKey(tile.x, tile.y)); }
  noPortingAt(tile: Tile): MapObject | undefined { return this.noPorting.get(tileKey(tile.x, tile.y)); }
  hqZone(tile: Tile): Zone { return zoneOf(tile); }
  ownedBy(kind: string, owner: string): MapObject[] { return this.objects.filter(one => one.kind === kind && one.owner === owner); }
}

// The territories that count: every HQ, and every banner whose area touches, even corner to corner, the area of a
// counted territory of its alliance.
function connectedOf(territories: Territory[]): Set<Territory> {
  const connected = new Set(territories.filter(one => one.kind === 'hq'));
  let changed = true;
  while (changed) {
    changed = false;
    for (const banner of territories) {
      if (connected.has(banner)) continue;
      if (territories.some(other => connected.has(other) && other.owner === banner.owner && areasTouch(banner, other))) {
        connected.add(banner); changed = true;
      }
    }
  }
  return connected;
}

// Each tile's alliance: the counted territory placed first that covers it.
// No territory on a facility's ruins: next to a facility a banner holds the ground only up to them (her, 16 Dec 18:36).
function holdersOf(territories: Territory[], connected: Set<Territory>, blocked: (key: number) => boolean = () => false): Map<number, string> {
  const holders = new Map<number, string>();
  const ordered = territories.filter(one => connected.has(one)).sort((a, b) => a.placedAt - b.placedAt);
  for (const one of ordered) for (const tile of one.areaTiles()) {
    const key = tileKey(tile.x, tile.y);
    if (!holders.has(key) && one.owner && !blocked(key)) holders.set(key, one.owner);
  }
  return holders;
}

// Two areas touch when they overlap or meet at an edge or a corner.
function areasTouch(first: AreaObject, second: AreaObject): boolean {
  const a = first.reach(), b = second.reach();
  const firstLow = { x: first.x - a, y: first.y - a }, firstHigh = { x: first.x + first.size + a - 1, y: first.y + first.size + a - 1 };
  const secondLow = { x: second.x - b, y: second.y - b }, secondHigh = { x: second.x + second.size + b - 1, y: second.y + second.size + b - 1 };
  return firstLow.x <= secondHigh.x + 1 && secondLow.x <= firstHigh.x + 1 && firstLow.y <= secondHigh.y + 1 && secondLow.y <= firstHigh.y + 1;
}

// ---------------------------------------------------------------------------------------------------------------
// The look, as the game draws it (her video, 16 Dec; "build it like that, like it is in game").

const diamond = (x: number, y: number, size: number) =>
  [at(x, y), at(x + size, y), at(x + size, y + size), at(x, y + size)].map(([a, b]) => `${a.toFixed(3)},${b.toFixed(3)}`).join(' ');

// Every size below is measured from her video frames (16 Dec), where a tile is about 260 phone pixels across: the
// game's selected HQ (33 s, against 32 s before it was selected), the city at 10 frames a second, the territory
// zoomed in (36 s) and out (26 s). Distances are kept in those pixels and turned into map units by the tile's width,
// so they grow and shrink with the map as the game's do. The game's lines do not: zoomed in they are 5 to 8 phone
// pixels, zoomed out 4, so lines are drawn in screen pixels (one CSS pixel = 2.8125 phone pixels on her phone).
const GAME_TILE_PIXELS = 260;
const gamePixels = (pixels: number) => pixels * TILE_WIDTH / GAME_TILE_PIXELS;   // phone pixels to map units
const screenPixels = (phonePixels: number) => (phonePixels / 2.8125).toFixed(2); // phone pixels to CSS pixels
const LINE = 'vector-effect="non-scaling-stroke"';
let lookCount = 0;
let lookPrefix = 'mo-area';
// The ids of the map's masks and gradients start again with each build of the map, so a part drawn the same has the
// same text and need not be put in again (hive-map patchPage); what is drawn between builds (the ghost under the
// pointer) takes ids of its own.
export function startLookIds(): void { lookCount = 0; lookPrefix = 'mo-area'; sharedStops = new Set(); }
export function withOwnLookIds<T>(prefix: string, draw: () => T): T {
  const [count, before, stops] = [lookCount, lookPrefix, sharedStops];
  lookCount = 0; lookPrefix = prefix; sharedStops = new Set();
  try { return draw(); } finally { lookCount = count; lookPrefix = before; sharedStops = stops; }
}
// A facility glow's colour stops, written once per colour in each drawing and shared by every glow of that colour.
let sharedStops = new Set<string>();

// A diamond scaled about its own middle, and one moved inwards by a distance (map units) on every side.
function scaledDiamond(x: number, y: number, size: number, scale: number): string {
  const middle = size / 2, half = size * scale / 2;
  return diamond(x + middle - half, y + middle - half, size * scale);
}
function perpendicular(size: number): number {   // from the middle to an edge, map units
  const across = size * TILE_WIDTH / 2, up = size / 2;
  return across * up / Math.hypot(across, up);
}
const rgb = (colour: [number, number, number], strength: number) =>
  `rgb(${colour.map(one => Math.round(one * strength)).join(',')})`;

// The mark's colours in each state. Selected is the game's, as measured; the game has no hover and the video shows no
// placing, so those keep the same build in her colours: hover white and still, placing blue where it fits, red not.
export interface MarkStyle {
  name: string;
  glow: [number, number, number];   // the light added to the ground (screen blend, as the game's glow adds light)
  glowStrength: number;
  line: string;                     // the thin line on the edge
  lineFaint: number;                // how faint the line starts when selected, then beats (1 = steady)
  ring: boolean;                    // selected: a ring leaves the edge again and again
  ringLight?: [number, number, number]; // the ring's colour (the game's lavender-blue unless given)
}
export const MARK_STYLES: Record<Exclude<State, 'onMap'>, MarkStyle> = {
  // Glow: the ground gains green and blue; next to the edge the game's ground (179,186,214) turns (178,208,252),
  // its HQ's (218,214,217) turns (216,233,254). Line (116,228,251) at its strongest.
  selected: { name: 'selected', glow: [0, 118, 255], glowStrength: 1, line: '#74E4FB', lineFaint: 0.45, ring: true },
  hover: { name: 'hover', glow: [255, 255, 255], glowStrength: 0.3, line: '#FFFFFF', lineFaint: 1, ring: false },
  placingFits: { name: 'fits', glow: [0, 90, 255], glowStrength: 0.8, line: '#3D8FFF', lineFaint: 1, ring: false },
  placingBlocked: { name: 'blocked', glow: [255, 40, 40], glowStrength: 0.6, line: '#FF4B4B', lineFaint: 1, ring: false }
};
// Selected water or a mountain (her, 17 Dec 15:05: "areas that cannot be occupied ... should be red"): the selected
// mark, ring and all, in the game's red.
export const BLOCKED_SELECTED_STYLE: MarkStyle = { name: 'selected-blocked', glow: [255, 40, 40], glowStrength: 0.8, line: '#FF4B4B', lineFaint: 0.45, ring: true,
  ringLight: [255, 40, 40] };  // the ring red too (her, 17 Dec 22:46: "the animation that goes out, it's still blue")
// A banner that is not needed (her, 16 Dec 15:25): the same mark, steady, in amber; not a game look.
export const NOT_NEEDED_STYLE: MarkStyle = { name: 'not-needed', glow: [255, 150, 0], glowStrength: 0.55, line: '#FFB020', lineFaint: 1, ring: false };

// How strong the glow is at a distance inside the edge (phone pixels): full for the first 20, then fading to half in
// the middle (the city's: full to 22, 0.55 at 50; the HQ's 0.8 at 60); past the line it still lights the ground for
// about 15 pixels (the city's ground gains 20 in blue there).
const glowAt = (pixels: number) => pixels < 20 ? 1 : 0.5 + 0.5 * Math.exp(-(pixels - 20) / 35);

// The game's selected ring, the same on every object (her, 16 Dec 12:36: "all of them are selected in the same way and
// they have that animation"). Measured at 10 frames a second on the city: it leaves the line (7 px out), slows as it
// goes (13.5, 18, 21.5, 24.5, 27, 29, 29.5 px, one frame each), brightest just after it leaves and fading all the way
// (its light 0.89, 1, 1, 0.91, 0.83, 0.75, 0.65, 0.57), about 9 px wide; then it is gone for three frames before the
// next one: once a second. Its distance grows with the object, so it is the square itself scaled about its middle,
// 1.045 at the start to 1.20 at the end: her other frames are moments of the same ring (HQ at 0.55 s, iron mine 0.27,
// coal mine 0.59, city 0.39).
const RING_SCALES = [1.045, 1.086, 1.117, 1.144, 1.164, 1.185, 1.199, 1.202];
const RING_LIGHT = [0.89, 1, 1, 0.91, 0.83, 0.75, 0.65, 0.57];
// The line's strength through the same second, from the ring leaving it (her city frames 7 to 16).
const LINE_BEAT = [0.94, 0.97, 1, 0.97, 0.94, 0.89, 0.81, 0.79, 0.79, 0.89, 0.94];

// The mark on the ground of a square, as the game's selected HQ and city: light added to the ground, strongest along
// the inside of the edge and a little past it; a thin bright line on the edge that beats with the ring; and the ring.
export class Mark {
  constructor(readonly x: number, readonly y: number, readonly size: number, readonly style: MarkStyle) {}

  markup(): string {
    const { x, y, size, style } = this, reach = perpendicular(size);
    // The glow: squares from the outside in, each a little weaker, the whole added to the ground at once.
    const steps: string[] = [];
    for (const [outside, strength] of [[16, 0.2], [12, 0.35], [8, 0.45], [4, 0.7]] as const)
      steps.push(`<polygon points="${scaledDiamond(x, y, size, 1 + gamePixels(outside) / reach)}" fill="${rgb(style.glow, strength * style.glowStrength)}"/>`);
    for (let inside = 0; inside < 100; inside += 4) {
      const scale = 1 - gamePixels(inside) / reach;
      if (scale <= 0.02) break;
      steps.push(`<polygon points="${scaledDiamond(x, y, size, scale)}" fill="${rgb(style.glow, glowAt(inside + 2) * style.glowStrength)}"/>`);
    }
    const glow = `<g style="mix-blend-mode: screen">${steps.join('')}</g>`;
    const edge = diamond(x, y, size);
    // The line beats with the ring, once a second: strongest just after the ring leaves it, weakest while the ring is
    // gone (the city's line: red 116 at its strongest, 131 at its weakest, on ground of 179). When the object is
    // first selected the line comes in over half a second, from under half its strength (the city's first frames,
    // the HQ's frame just after it was selected).
    const pulse = style.lineFaint < 1
      ? `<animate attributeName="opacity" values="${LINE_BEAT.join(';')}" keyTimes="${LINE_BEAT.map((_, i) => (i / 10).toFixed(1)).join(';')}" dur="1s" repeatCount="indefinite"/>` : '';
    const fadeIn = style.lineFaint < 1 ? `<animate attributeName="opacity" values="${style.lineFaint};1" dur="0.5s" fill="freeze"/>` : '';
    const line = `<g>${fadeIn}<g>${pulse}<polygon points="${edge}" fill="none" stroke="${style.line}" stroke-opacity="0.35" stroke-width="${screenPixels(9)}" ${LINE}/>` +
      `<polygon points="${edge}" fill="none" stroke="${style.line}" stroke-width="${screenPixels(4.5)}" ${LINE}/></g></g>`;
    return `<g class="mo-mark mo-${style.name}" pointer-events="none">${glow}${line}${style.ring ? this.ring(style.ringLight) : ''}</g>`;
  }

  // The ring: about 10 phone pixels wide (at half its light; 9.5 on the city, 11.5 on the HQ) and soft, the game's light lavender-blue added to the ground.
  ring(colour: [number, number, number] = [20, 100, 255]): string {
    const { x, y, size } = this;
    const times = RING_SCALES.map((_, i) => (i / 10).toFixed(2)).concat(['0.75', '1']);
    const shapes = RING_SCALES.concat([RING_SCALES[7], RING_SCALES[7]]).map(scale => scaledDiamond(x, y, size, scale)).join(';');
    const light = RING_LIGHT.concat([0, 0]).join(';');
    const animate = `<animate attributeName="points" values="${shapes}" keyTimes="${times.join(';')}" dur="1s" repeatCount="indefinite"/>`;
    const layer = (width: number, strength: number) =>
      `<polygon points="${scaledDiamond(x, y, size, RING_SCALES[0])}" fill="none" stroke="${rgb(colour, strength)}" stroke-width="${screenPixels(width)}" ${LINE}>${animate}</polygon>`;
    return `<g style="mix-blend-mode: screen"><animate attributeName="opacity" values="${light}" keyTimes="${times.join(';')}" dur="1s" repeatCount="indefinite"/>` +
      layer(14, 0.35) + layer(10, 0.7) + layer(5.5, 1) + '</g>';
  }
}

// The outline of a set of tiles as closed loops, each tile side with no tile of the set beyond it, walked so the
// inside is always on the same side (corners joined cleanly, no overlaps where two sides meet).
function outline(tiles: Tile[]): [number, number][][] {
  const inSet = new Set(tiles.map(one => tileKey(one.x, one.y)));
  // Each corner's outgoing sides, with the tile each belongs to: where two tiles meet only at a corner, two sides leave
  // the same corner, and the walk keeps to the tile it came along, so the loops never cross there (her, 16 Dec 18:23).
  const next = new Map<string, { to: [number, number]; tile: number }[]>();
  const key = (x: number, y: number) => `${x},${y}`;
  const add = (from: string, to: [number, number], tile: number) => {
    const list = next.get(from) ?? [];
    list.push({ to, tile });
    next.set(from, list);
  };
  for (const { x, y } of tiles) {
    const tile = tileKey(x, y);
    if (!inSet.has(tileKey(x, y - 1))) add(key(x, y), [x + 1, y], tile);
    if (!inSet.has(tileKey(x + 1, y))) add(key(x + 1, y), [x + 1, y + 1], tile);
    if (!inSet.has(tileKey(x, y + 1))) add(key(x + 1, y + 1), [x, y + 1], tile);
    if (!inSet.has(tileKey(x - 1, y))) add(key(x, y + 1), [x, y], tile);
  }
  const loops: [number, number][][] = [];
  while (next.size) {
    const [startKey] = Array.from(next.keys());
    let [cx, cy] = startKey.split(',').map(Number);
    let tile = -1;
    const loop: [number, number][] = [];
    for (let guard = 0; guard < 100000; guard++) {
      const list = next.get(key(cx, cy));
      if (!list?.length) break;
      const index = Math.max(0, list.findIndex(one => one.tile === tile));
      const [step] = list.splice(index, 1);
      if (!list.length) next.delete(key(cx, cy));
      // Keep only the corners where the outline turns.
      if (loop.length >= 2) {
        const [ax, ay] = loop[loop.length - 2], [bx, by] = loop[loop.length - 1];
        if ((bx - ax) * (cy - by) === (by - ay) * (cx - bx)) loop.pop();
      }
      loop.push([cx, cy]);
      tile = step.tile;
      [cx, cy] = step.to;
    }
    loops.push(loop);
  }
  return loops;
}
// Territory borders, dotted or not, are rounded at every corner, not sharp (her, 16 Dec 13:52; the game's yellow and
// purple corners, 36 s: about 5 phone pixels round, growing with the map).
const CORNER_PIXELS = 5;
function pathOf(loops: [number, number][][]): string {
  const round = gamePixels(CORNER_PIXELS), text = (point: number[]) => point.map(one => one.toFixed(3)).join(',');
  return loops.map(loop => {
    const points = loop.map(([x, y]) => at(x, y));
    const count = points.length;
    const cut = (from: number[], to: number[]) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy), part = Math.min(round, length / 2) / length;
      return [from[0] + dx * part, from[1] + dy * part];
    };
    const before = (i: number) => cut(points[i], points[(i - 1 + count) % count]);
    const after = (i: number) => cut(points[i], points[(i + 1) % count]);
    let path = `M${text(after(0))}`;
    for (let i = 1; i <= count; i++) {
      const at = i % count;
      path += `L${text(before(at))}Q${text(points[at])} ${text(after(at))}`;
    }
    return path + 'Z';
  }).join('');
}

// The band of colour along the inside of a territory's edge, as the game's (purple, 36 s): strongest at the line and
// fading to nothing about 72 phone pixels in, faster at first (0.8 of its colour at the line, 0.46 at 20 px, 0.2 at
// 40, 0.04 at 60). Built as 40 see-through strokes along the edge, clipped to the inside.
// How strong a territory's tint is: faint but there (her, 16 Dec 15:17).
const TINT = 0.12;
// The clear ground between a border and its tile edge, CSS pixels: 1 phone pixel (her: "at least 1px"; the game's two
// lines leave 1.5 phone pixels of ground between them).
const EDGE_GAP = 1 / 2.8125;
const BAND_PIXELS = 72, BAND_LAYERS = 40, BAND_LAYER = 1 - Math.pow(0.2, 1 / 40);
const bandWidths = Array.from({ length: BAND_LAYERS }, (_, i) => {
  const strength = 1 - Math.pow(1 - BAND_LAYER, i + 1);
  return gamePixels(BAND_PIXELS * (1 - Math.pow(Math.min(strength, 0.8) / 0.8, 1 / 1.7))) * 2;
});

// An area around an object: territory, an area no one can port into, a globe's buff. Every area is see-through and
// sits under every object (her, 15 Dec 20:40).
// Territory zoomed in (36 s): a thin line in the alliance's colour (5 phone pixels) and the band inside; the middle keeps the ground's own colour. Zoomed out (26 s): every square on its own, its
// line (as light as 2.5 phone pixels of its colour at 75%) and its band, which is then only a few pixels wide, and a very faint fill (6%).
// A facility's area: darker ground with the tint of the alliance holding it (her, 15 Dec 20:43, 22:01).
// A globe's domain: its owner's colour, faint, with a thin dashed line.
export class AreaLook {
  // tiles: the whole area; pieces: each square's own tiles, as far as its alliance holds them (zoomed out every square
  // is drawn on its own; a selected banner's or HQ's dotted border follows what it holds).
  // dotted: a selected banner's or HQ's tiles; along their border the line is left out, as only the dots show there.
  constructor(readonly effect: AreaEffect, readonly colour: string, readonly tiles: Tile[],
    readonly pieces: Tile[][], readonly zoom: Zoom, readonly state: State, readonly dotted?: Tile[]) {}

  // Territories never touch: the game leaves a thin gap of ground between two alliances' lines (36 s, where yellow
  // meets purple), so every border here sits inside its area, at least 1 pixel from the tile edge (her, 16 Dec
  // 12:55). Each line, band and row of dashes is laid through a mask that keeps that first pixel clear.
  private gap(path: string): string { return `<path d="${path}" fill="none" stroke="#000000" stroke-width="${(EDGE_GAP * 2).toFixed(2)}" ${LINE}/>`; }

  // The strokes build how strong the colour is (a mask), and the colour is laid once through it: many faint layers of
  // the colour itself would shift its shade as each layer is rounded.
  private band(path: string, lift: number): string {
    const id = `${lookPrefix}-${++lookCount}`;
    const layers = bandWidths.map(width => `<path d="${path}" fill="none" stroke="#FFFFFF" stroke-opacity="${(BAND_LAYER + lift / 8).toFixed(4)}"` +
      ` stroke-width="${width.toFixed(3)}" stroke-linejoin="round"/>`).join('');
    return `<clipPath id="${id}-c"><path d="${path}"/></clipPath><mask id="${id}-m">${layers}${this.gap(path)}</mask>` +
      `<path d="${path}" fill="${this.colour}" mask="url(#${id}-m)" clip-path="url(#${id}-c)"/>`;
  }

  // The line in the alliance's colour, inside the edge, from the gap. Not a hard stripe: the game's (36 s, where purple
  // meets yellow) is a full core about 3.5 phone pixels wide, softening over a pixel into the ground on the outside and
  // over about 9 pixels into the band on the inside (the strokes widen only inwards: the gap keeps the outside).
  private edge(path: string, phonePixels: number, strength = 1): string {
    const id = `${lookPrefix}-${++lookCount}`;
    const core = phonePixels * 0.7, soft = 4.5;
    const width = (pixels: number) => ((EDGE_GAP + Number(screenPixels(pixels))) * 2).toFixed(2);
    const stroke = (pixels: number, light: number) =>
      `<path d="${path}" fill="none" stroke="#FFFFFF" stroke-opacity="${light}" stroke-width="${width(pixels)}" stroke-linejoin="round" ${LINE}/>`;
    const dottedPath = this.dotted?.length ? pathOf(outline(this.dotted)) : '';
    const leaveOut = dottedPath ? `<path d="${dottedPath}" fill="none" stroke="#000000" stroke-width="${width(core + soft * 2 + 1)}" ${LINE}/>` : '';
    return `<clipPath id="${id}-c"><path d="${path}"/></clipPath><mask id="${id}-m">` +
      stroke(core + 9, 0.15) + stroke(core + 6, 0.3) + stroke(core + 4, 0.5) + stroke(core + 2, 0.75) + stroke(core, 1) +
      this.softGap(path) + leaveOut + '</mask>' +
      `<path d="${path}" fill="${this.colour}" fill-opacity="${strength}" mask="url(#${id}-m)" clip-path="url(#${id}-c)"/>`;
  }

  // A glow along the inside of the edge whose strength at each distance in (in tiles) follows strength(): strokes of
  // the colour through a mask, the widest first, each adding what the next step in needs (as band()).
  private glow(path: string, reach: number, strength: (inTiles: number) => number, colour: string, steps = 36): string {
    const id = `${lookPrefix}-${++lookCount}`;
    let before = 0, layers = '';
    for (let i = steps; i >= 1; i--) {
      const inTiles = reach * (i - 0.5) / steps, wanted = Math.min(0.98, strength(inTiles));
      const add = wanted <= before ? 0 : 1 - (1 - wanted) / (1 - before);
      before = Math.max(before, wanted);
      if (add > 0.001) layers += `<path d="${path}" fill="none" stroke="#FFFFFF" stroke-opacity="${add.toFixed(4)}" stroke-width="${(reach * i / steps * TILE_WIDTH * 2).toFixed(3)}" stroke-linejoin="round"/>`;
    }
    return `<clipPath id="${id}-c"><path d="${path}"/></clipPath><mask id="${id}-m">${layers}</mask>` +
      `<path d="${path}" fill="${colour}" mask="url(#${id}-m)" clip-path="url(#${id}-c)"/>`;
  }

  // The same glow on a square area (a facility's), cheaply (her, 18 Dec 03:23: lag in full screen): four bands, one
  // along each edge, each filled with one gradient laid in the tiles' own directions, so it runs straight in from its
  // edge; no mask. Null for an area of another shape.
  private squareGlow(strength: (inTiles: number) => number, lip: (inTiles: number) => number, colour: string): string | null {
    const xs = this.tiles.map(one => one.x), ys = this.tiles.map(one => one.y);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), size = Math.max(...xs) - x0 + 1;
    if (Math.max(...ys) - y0 + 1 !== size || this.tiles.length !== size * size) return null;
    const depth = Math.min(1.75, size / 2), id = `${lookPrefix}-${++lookCount}`;
    const mix = (light: number) => {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16) || 0).map(one => Math.round(one + (255 - one) * light));
      return `rgb(${r}, ${g}, ${b})`;
    };
    const stopsId = `${lookPrefix}-glow-${colour.replace(/[^0-9a-zA-Z]/g, '')}`;
    const stops = sharedStops.has(stopsId) ? '' : Array.from({ length: 13 }, (_, i) => {
      const inTiles = depth * i / 12, white = lip(inTiles), alpha = strength(inTiles);
      // the pale lip over the colour: the two laid one on the other
      const opacity = 1 - (1 - alpha) * (1 - white), light = opacity ? white / opacity : 0;
      return `<stop offset="${(i / 12).toFixed(3)}" stop-color="${mix(light)}" stop-opacity="${opacity.toFixed(3)}"/>`;
    }).join('');
    // the stops once, in a gradient of their own the four sides point to
    const shared = stops ? `<linearGradient id="${stopsId}">${stops}</linearGradient>` : '';
    sharedStops.add(stopsId);
    // at() as a matrix: the gradient is given in tiles
    const matrix = `matrix(${TILE_WIDTH / 2} -0.5 ${-TILE_WIDTH / 2} -0.5 0 0)`;
    const x1 = x0 + size, y1 = y0 + size;
    const point = (x: number, y: number) => at(x, y).map(one => one.toFixed(3)).join(',');
    const sides: [number[][], number[]][] = [
      [[[x0, y0], [x1, y0], [x1 - depth, y0 + depth], [x0 + depth, y0 + depth]], [0, y0, 0, y0 + depth]],
      [[[x1, y0], [x1, y1], [x1 - depth, y1 - depth], [x1 - depth, y0 + depth]], [x1, 0, x1 - depth, 0]],
      [[[x1, y1], [x0, y1], [x0 + depth, y1 - depth], [x1 - depth, y1 - depth]], [0, y1, 0, y1 - depth]],
      [[[x0, y1], [x0, y0], [x0 + depth, y0 + depth], [x0 + depth, y1 - depth]], [x0, 0, x0 + depth, 0]]];
    return shared + sides.map(([corners, [ax, ay, bx, by]], i) =>
      `<linearGradient id="${id}-${i}" href="#${stopsId}" gradientUnits="userSpaceOnUse" gradientTransform="${matrix}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>` +
      `<path d="M${corners.map(([x, y]) => point(x, y)).join('L')}Z" fill="url(#${id}-${i})"/>`).join('');
  }

  // The gap of ground before the line, its own edge soft too.
  private softGap(path: string): string {
    return `<path d="${path}" fill="none" stroke="#000000" stroke-opacity="0.5" stroke-width="${(EDGE_GAP * 2 + Number(screenPixels(1))).toFixed(2)}" ${LINE}/>` +
      this.gap(path);
  }

  // A selected banner's or HQ's own territory, as the game's (yellow, 36 s; blue, 9 s): its colour laid faintly over
  // it (16%) and a row of dashes along the inside of its edge, in place of the line (her, 16 Dec 14:00: "it's just
  // dotted"), 8 px thick, 30 px long with
  // 12.5 px gaps and round ends (the dash is 22 px and its round ends add 4 px each), in the alliance's colour, growing and shrinking with the map like the band. It follows the tiles the
  // object holds: where another alliance holds part of its square, the border goes round that part (her video, 9 s;
  // her, 16 Dec 12:51).
  private dots(piece: Tile[]): string {
    const path = pathOf(outline(piece)), id = `${lookPrefix}-${++lookCount}`;
    const lineWidth = EDGE_GAP * 2;
    return `<path d="${path}" fill="${this.colour}" fill-opacity="0.16"/><clipPath id="${id}-c"><path d="${path}"/></clipPath>` +
      `<mask id="${id}-m"><path d="${path}" fill="#FFFFFF"/><path d="${path}" fill="none" stroke="#000000" stroke-width="${lineWidth.toFixed(2)}" ${LINE}/></mask>` +
      `<g mask="url(#${id}-m)"><path d="${path}" fill="none" stroke="${this.colour}" stroke-width="${gamePixels(16).toFixed(3)}" clip-path="url(#${id}-c)"` +
      ` stroke-dasharray="${gamePixels(22).toFixed(3)} ${gamePixels(20.5).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  markup(): string {
    const { colour, state } = this;
    if (!this.tiles.length && !this.pieces.some(one => one.length)) return '';
    const placing = state === 'placingFits' || state === 'placingBlocked';
    const lift = placing ? 0.04 : 0;
    const path = this.tiles.length ? pathOf(outline(this.tiles)) : '';
    let body = '';
    if (this.effect === 'noPorting') {
      // As the game draws a facility held by an alliance (her screenshot, 18 Dec 02:11; her 17 Dec: "more intense on the
      // edges and almost disappear towards the building"): the darker ground, and inside its edge the alliance's
      // colour, strong for about 0.6 of a tile and gone at 1.7 tiles in, lightest right at the edge (a pale lip about a
      // quarter of a tile wide), with a fine dashed line on the edge.
      const strong = (inTiles: number) => inTiles < 0.6 ? 0.8 : 0.8 * Math.pow(Math.max(0, 1 - (inTiles - 0.6) / 1.1), 1.3);
      const lip = (inTiles: number) => 0.5 * Math.max(0, 1 - inTiles / 0.35);
      // the darker ground is the ground's ruins zone now (map-ground.ts; her, 22 Dec 16:21)
      body = (lift ? `<path d="${path}" fill="${colour}" fill-opacity="${lift}"/>` : '') +
        (this.squareGlow(strong, lip, colour) ?? this.glow(path, 1.75, strong, colour, 10) + this.glow(path, 0.4, lip, '#FFFFFF', 4)) +
        `<path d="${path}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="${screenPixels(2.5)}" stroke-dasharray="${screenPixels(9)} ${screenPixels(6)}" ${LINE}/>`;
    } else if (this.effect === 'buff') {
      body = `<path d="${path}" fill="${colour}" fill-opacity="${0.1 + lift}"/>` +
        `<path d="${path}" fill="none" stroke="${colour}" stroke-opacity="0.8" stroke-width="${screenPixels(4)}" stroke-dasharray="4 3" ${LINE}/>`;
    } else if (this.effect === 'territory' && state === 'selected') {
      body = this.pieces.filter(one => one.length).map(one => this.dots(one)).join('');
    } else if (this.zoom === 'far') {
      const shapes = this.pieces.filter(one => one.length).map(one => pathOf(outline(one)));
      // Far out, where a tile is a few pixels, the territory is one even colour: no border, no squares (her, 16 Dec
      // 17:08: "we should just see blue territory"); the map shows .mo-solid in place of the details then.
      const whole = this.tiles.length ? pathOf(outline(this.tiles)) : '';
      // Zoomed out the game draws each alliance's territory as a faint fill of its colour with a fine line of it (her
      // screenshots, 16 Dec 17:27: yellow, blue, purple, pink), no glow.
      // Far out it is one see-through shape: a fine line of the same colour round it closes the pinches where squares
      // touch only at a corner, so a chain of banners reads as one band (her, 16 Dec 18:47: "a mess").
      body = `<g class="mo-solid" opacity="0.3"><path d="${whole}" fill="${colour}" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" ${LINE}/></g><g class="mo-detail">` +
        shapes.map(shape => `<path d="${shape}" fill="${colour}" fill-opacity="${0.18 + lift}"/>`).join('') +
        shapes.map(shape => this.edge(shape, 1.25, 0.8)).join('') + '</g>';
    } else {
      // A faint tint of its colour over the whole territory (her, 16 Dec 15:17: "faint but there"); the map hides it
      // only when closer than its opening zoom, unless a banner or HQ is being placed, selected or moved (.mo-tint).
      body = `<path class="mo-tint" d="${path}" fill="${colour}" fill-opacity="${TINT}"/>` +
        (placing ? `<path d="${path}" fill="${colour}" fill-opacity="0.08"/>` : '') + this.band(path, lift) + this.edge(path, 5);
    }
    return `<g class="mo-area mo-${this.effect}" pointer-events="none">${body}</g>`;
  }
}

// A locked object shows a tiny lock at its square's right corner (her, 16 Dec 01:10), only while it is selected (her,
// 18 Dec 01:02: "showing the lock only when things are selected is a general thing").
export function lockMarkup(object: MapObject): string {
  const [x, y] = at(object.x + object.size, object.y);
  return `<g class="mo-lock" transform="translate(${(x - 0.32).toFixed(3)} ${(y - 0.36).toFixed(3)}) scale(0.02)" pointer-events="none">${LOCK_DRAWING}</g>`;
}
