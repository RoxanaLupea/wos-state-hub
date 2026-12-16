// The Hive map's objects: one main class, MapObject, and the kinds that inherit from it (her first rule, 15 Dec 22:07:
// objects first, inheritance, consistency, then no lag). Her rules are in notes/pages/map.md, "The Hive map as she
// specified it" and the notes under it. Not wired into the map yet: this is the plan for the code, waiting on her okay.

import './map-objects.css';
import { imageUrl } from './event-icon.ts';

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

export const TILE_WIDTH = 1.56;   // one tile's width in map units, to its height of 1
// A tile corner on the drawing, as the map draws it: tile 0,0 at the bottom point, x to the upper right, y to the upper left.
export const at = (x: number, y: number): [number, number] => [(x - y) * TILE_WIDTH / 2, -(x + y) / 2];

// A picture of an object: her picture file and where its base is, measured once: the middle of its widest row (the base
// diamond's middle line) and that row's width, as parts of the picture's width and height; then height / width.
// fit: how much of its tiles' width the base covers: her slider numbers where she gave them (trap 0.62, HQ 0.56,
// 15 Dec 17:44 and 18:55), banners and cities small as in the game (as the map draws them today); 0 for the rest,
// which take her rule: the base half a tile narrower than its squares, so nothing overflows (her, 15 Dec 22:01, 16 Dec 01:10).
export interface Picture {
  file: string;            // under public/images, e.g. 'map/hq'
  baseX: number; baseY: number; baseWidth: number; heightToWidth: number;
  fit: number;
}
const picture = (file: string, baseX: number, baseY: number, baseWidth: number, heightToWidth: number, fit: number): Picture =>
  ({ file: `map/${file}`, baseX, baseY, baseWidth, heightToWidth, fit });
export const PICTURES: Record<string, Picture> = {
  'banner-dvl-yellow': picture('banner-dvl-yellow', 0.524, 0.837, 0.827, 1.634, 0.42),
  'banner-dvl-red': picture('banner-dvl-red', 0.533, 0.836, 0.831, 1.637, 0.42),
  'banner-gal': picture('banner-gal', 0.523, 0.837, 0.827, 1.636, 0.42),
  hq: picture('hq', 0.505, 0.605, 0.920, 0.969, 0.56),
  'bear-trap': picture('bear-trap', 0.515, 0.615, 0.970, 0.969, 0.62),
  'alliance-coal-mine': picture('alliance-coal-mine', 0.498, 0.603, 0.997, 0.808, 0),
  'alliance-woodmill': picture('alliance-woodmill', 0.506, 0.636, 0.984, 0.870, 0),
  'alliance-farm': picture('alliance-farm', 0.500, 0.636, 0.972, 0.861, 0),
  'alliance-iron-mine': picture('alliance-iron-mine', 0.506, 0.602, 0.931, 0.753, 0),
  'facility-1': picture('facility-1', 0.502, 0.590, 0.977, 0.767, 0),
  'facility-2': picture('facility-2', 0.500, 0.633, 0.981, 0.861, 0),
  'facility-3': picture('facility-3', 0.495, 0.670, 0.986, 0.963, 0),
  'facility-4': picture('facility-4', 0.499, 0.658, 0.998, 0.941, 0),
  'castle-ally': picture('castle-ally', 0.498, 0.758, 0.991, 1.317, 0.3),
  'castle-other': picture('castle-other', 0.495, 0.733, 0.988, 1.192, 0.3),
  // Measured 16 Dec from the pictures' widest row (the fortress by its ground's corners: its widest row is its
  // towers); not on the map yet.
  fortress: picture('fortress', 0.492, 0.68, 0.984, 0.978, 0),
  stronghold: picture('stronghold', 0.495, 0.554, 0.984, 0.798, 0),
  'sunfire-castle': picture('sunfire-castle', 0.505, 0.660, 0.989, 1.033, 0),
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
  pictureBox(): { x: number; y: number; width: number; height: number } {
    const [middleX, middleY] = at(this.x + this.size / 2, this.y + this.size / 2);
    const fit = this.picture.fit || (this.size - 0.5) / this.size;
    const width = this.size * TILE_WIDTH * fit / this.picture.baseWidth, height = width * this.picture.heightToWidth;
    return { x: middleX - this.picture.baseX * width, y: middleY - this.picture.baseY * height, width, height };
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
    const box = this.pictureBox();
    return `<image class="mo-picture" href="${imageUrl(this.picture.file)}" x="${box.x.toFixed(3)}" y="${box.y.toFixed(3)}"` +
      ` width="${box.width.toFixed(3)}" height="${box.height.toFixed(3)}" preserveAspectRatio="none"/>` +
      (this.locked ? lockMarkup(this) : '');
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
  override label(tag?: string): string[] | undefined { return this.trapNumber ? [`${tag ?? ''} BT${this.trapNumber}`.trim()] : undefined; }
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
  areaSquare(): { x: number; y: number; size: number } { const reach = this.reach(); return { x: this.x - reach, y: this.y - reach, size: this.size + reach * 2 }; }

  // Territory is drawn once per alliance by the map (MapGrid.territoryMarkup), so overlapping squares make one area;
  // a banner or an HQ adds only its own square when selected (bold dashes) or being placed (a little more intense).
  override areaMarkup(state: State, zoom: Zoom, colourOf: (owner?: string) => string): string {
    if (this.reach() === 0) return '';
    if (this.effect === 'territory' && state !== 'selected' && state !== 'placingFits' && state !== 'placingBlocked') return '';
    const tiles = this.effect === 'territory' && state === 'selected' ? [] : this.areaTiles();
    return new AreaLook(this.effect, colourOf(this.owner), tiles, [this.areaSquare()], zoom, state).markup();
  }
}

// Gives territory: banner 1x1 (7x7), HQ 3x3 (15x15). Always shown, one even faint colour, dotted edge; ours blue
// (with the alliances connected to us), others their colour. A tile goes to the territory with the lowest order; we
// set the order to match the game, putting one banner on top of another (her, 16 Dec 00:57). A banner whose
// territory does not touch, even corner to corner, territory leading back to its alliance's HQ is dead, grey
// (her, 16 Dec 00:59). Territories of different alliances do not share tiles; a city cannot port onto another
// alliance's territory with even one of its tiles (her, 15 Dec 14:14).
export class Territory extends AreaObject {
  readonly effect = 'territory';
  order = 0;          // lower holds the overlap
  connected = true;   // worked out for the whole map each time a banner or HQ is placed, moved or removed
  // An alliance has an Icefield HQ, only in the Icefield, and a Tundra HQ, only in the Tundra; none on Fertile Land
  // (her, 16 Dec 01:25).
  constructor(kind: 'banner' | 'hq', x: number, y: number, owner: string, picture: Picture, readonly hqZone?: 'icefield' | 'tundra') {
    super(kind, x, y, kind === 'hq' ? 3 : 1, picture, owner, false, 'now', false);
  }
  reach(): number { return this.kind === 'hq' ? 6 : 3; }
  isDead(): boolean { return this.kind === 'banner' && !this.connected; }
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
export class City extends AreaObject {
  readonly effect = 'buff';
  globeLevel = 0;
  constructor(readonly playerId: string, readonly name: string, x: number, y: number, owner: string | undefined, picture: Picture) {
    super('city', x, y, 2, picture, owner, false, 'now', true);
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

  // Each tile to the territory with the lowest order; a banner counts only once it is connected to its HQ.
  rebuildTerritory(): void {
    const territories = this.objects.filter((one): one is Territory => one instanceof Territory);
    for (const one of territories) one.connected = one.kind === 'hq';
    // A banner connects when its area touches, even corner to corner, the area of a connected territory of its alliance.
    let changed = true;
    while (changed) {
      changed = false;
      for (const banner of territories) {
        if (banner.connected) continue;
        if (territories.some(other => other.connected && other.owner === banner.owner && areasTouch(banner, other))) {
          banner.connected = true; changed = true;
        }
      }
    }
    this.owners.clear();
    const ordered = territories.filter(one => !one.isDead()).sort((a, b) => a.order - b.order);
    for (const one of ordered) for (const tile of one.areaTiles()) {
      const key = tileKey(tile.x, tile.y);
      if (!this.owners.has(key) && one.owner) this.owners.set(key, one.owner);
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

  // Every alliance's territory, once each: its tiles as the map gives them, and each of its squares (zoomed out the
  // game draws each banner's square with its own line).
  territoryMarkup(zoom: Zoom, colourOf: (owner?: string) => string): string {
    const byAlliance = new Map<string, Tile[]>();
    this.owners.forEach((owner, key) => {
      const list = byAlliance.get(owner) ?? [];
      list.push({ x: key % STATE_SIDE, y: Math.floor(key / STATE_SIDE) });
      byAlliance.set(owner, list);
    });
    const live = this.objects.filter((one): one is Territory => one instanceof Territory && !one.isDead());
    return Array.from(byAlliance.entries()).map(([owner, tiles]) => new AreaLook('territory', colourOf(owner), tiles,
      live.filter(one => one.owner === owner).map(one => one.areaSquare()), zoom, 'onMap').markup()).join('');
  }

  objectAt(tile: Tile): MapObject | undefined { return this.standing.get(tileKey(tile.x, tile.y)); }
  territoryOwner(tile: Tile): string | undefined { return this.owners.get(tileKey(tile.x, tile.y)); }
  noPortingAt(tile: Tile): MapObject | undefined { return this.noPorting.get(tileKey(tile.x, tile.y)); }
  hqZone(tile: Tile): Zone { return zoneOf(tile); }
  ownedBy(kind: string, owner: string): MapObject[] { return this.objects.filter(one => one.kind === kind && one.owner === owner); }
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

// The mark's colours and strengths in each state. One construction, only these change (her, 15 Dec 21:31):
// selected the game's light cyan with its bright edge (sampled from the frames: edge #AFE9FF, glow cyan); hover
// the same in white, toned down, still; placing blue where it fits, red where it does not.
export interface MarkStyle {
  name: string;
  glow: string;          // the colour of the fill and of the glow inside the edge
  edge: string;          // the thin bright line on the edge
  fill: number;          // how strong the colour is in the middle (faint, never nothing)
  glowStep: number;      // each of the glow's five steps towards the edge adds this much
  edgeStrength: number;
  second: number;        // the fainter second line just outside the edge
  ripple: boolean;       // selected: the second line moves out and fades, again and again; the edge pulses
}
export const MARK_STYLES: Record<Exclude<State, 'onMap'>, MarkStyle> = {
  selected: { name: 'selected', glow: '#56CDFF', edge: '#B4ECFF', fill: 0.10, glowStep: 0.09, edgeStrength: 1, second: 0.8, ripple: true },
  hover: { name: 'hover', glow: '#FFFFFF', edge: '#FFFFFF', fill: 0.07, glowStep: 0.05, edgeStrength: 0.6, second: 0.28, ripple: false },
  placingFits: { name: 'fits', glow: '#3D8FFF', edge: '#7DB8FF', fill: 0.14, glowStep: 0.07, edgeStrength: 0.95, second: 0.4, ripple: false },
  placingBlocked: { name: 'blocked', glow: '#FF3434', edge: '#FF7B7B', fill: 0.14, glowStep: 0.07, edgeStrength: 0.95, second: 0.4, ripple: false }
};

// The mark on the ground of a square: the colour strongest along the inside of the edge, fading to almost clear in the
// middle (five steps), a thin bright line on the edge and a fainter one just outside it. Selected, the outer line
// leaves the edge and fades as it goes out to about three times its gap, every 0.65 s, while the edge gently pulses
// (her video at 10 frames a second). The same on every size: the gap and the glow's depth are in tiles, not in parts
// of the square, so a 1x1 banner and a 6x6 fortress look alike.
export class Mark {
  static readonly GAP = 0.09;             // the second line's distance from the edge, in tiles
  constructor(readonly x: number, readonly y: number, readonly size: number, readonly style: MarkStyle) {}

  glowDepth(): number { return Math.min(this.size * 0.3, 0.16 + this.size * 0.08); }

  markup(): string {
    const { x, y, size, style } = this, depth = this.glowDepth(), gap = Mark.GAP;
    const ring = (part: number) => `M${diamond(x, y, size)}Z M${diamond(x + depth * part, y + depth * part, size - depth * part * 2)}Z`;
    const glow = [1, 0.8, 0.6, 0.4, 0.2].map(part => `<path d="${ring(part)}" fill-rule="evenodd" fill="${style.glow}" fill-opacity="${style.glowStep}"/>`).join('');
    const grow = (size + gap * 6) / (size + gap * 2);
    return `<g class="mo-mark mo-${style.name}" pointer-events="none">` +
      `<polygon points="${diamond(x, y, size)}" fill="${style.glow}" fill-opacity="${style.fill}"/>${glow}` +
      `<polygon class="mo-second${style.ripple ? ' mo-ripple' : ''}" points="${diamond(x - gap, y - gap, size + gap * 2)}" fill="none"` +
      ` stroke="${style.edge}" stroke-opacity="${style.second}" stroke-width="0.03" style="--grow: ${grow.toFixed(3)}"/>` +
      `<polygon class="mo-edge${style.ripple ? ' mo-pulse' : ''}" points="${diamond(x, y, size)}" fill="none" stroke="${style.edge}"` +
      ` stroke-opacity="${style.edgeStrength}" stroke-width="0.04"/></g>`;
  }
}

// An area around an object: territory, an area no one can port into, a globe's buff. Every area is see-through and
// sits under every object (her, 15 Dec 20:40).
// Zoomed in, territory as the game draws it (36 s): a strong band of its colour along the inside of the edge, fading
// inwards, the middle almost clear, a solid line on the edge. Zoomed out (25-28 s): evenly faint, each square with its
// own thin line in the alliance's colour. A selected banner or HQ shows its own square in bold dashes (9-12 s); one
// being placed is a little more intense, so it stands out (her, 15 Dec 20:40).
// A facility's area: darker ground with the tint of the alliance holding it, clearly visible (her, 15 Dec 20:43, 22:01).
// A globe's domain: its owner's colour, faint, with a thin line.
let areaCount = 0;
export class AreaLook {
  constructor(readonly effect: AreaEffect, readonly colour: string, readonly tiles: Tile[],
    readonly squares: { x: number; y: number; size: number }[], readonly zoom: Zoom, readonly state: State) {}

  // The outer edge of a set of tiles, as lines: every tile side with no tile of the set beyond it.
  edges(): [number, number, number, number][] {
    const inSet = new Set(this.tiles.map(one => tileKey(one.x, one.y)));
    const lines: [number, number, number, number][] = [];
    for (const { x, y } of this.tiles) {
      const sides: [number, number, Tile, Tile][] = [[x - 1, y, { x, y }, { x, y: y + 1 }], [x + 1, y, { x: x + 1, y }, { x: x + 1, y: y + 1 }],
        [x, y - 1, { x, y }, { x: x + 1, y }], [x, y + 1, { x, y: y + 1 }, { x: x + 1, y: y + 1 }]];
      for (const [nx, ny, from, to] of sides) if (!inSet.has(tileKey(nx, ny))) lines.push([...at(from.x, from.y), ...at(to.x, to.y)]);
    }
    return lines;
  }

  markup(): string {
    const { colour, state } = this;
    const placing = state === 'placingFits' || state === 'placingBlocked', selected = state === 'selected';
    const lift = placing ? 0.07 : 0;
    const shape = this.tiles.map(one => `<polygon points="${diamond(one.x, one.y, 1)}"/>`).join('');
    const lines = (style: string) => this.edges().map(([x1, y1, x2, y2]) =>
      `<line x1="${x1.toFixed(3)}" y1="${y1.toFixed(3)}" x2="${x2.toFixed(3)}" y2="${y2.toFixed(3)}"${style}/>`).join('');
    const squareLines = (style: string) => this.squares.map(one => `<polygon points="${diamond(one.x, one.y, one.size)}" fill="none"${style}/>`).join('');
    // Selected: its own square in bold dashes, as the game shows a selected banner's (her video, 9-12 s).
    const dashes = selected && this.effect === 'territory'
      ? squareLines(` stroke="#2E86FF" stroke-width="0.11" stroke-dasharray="0.42 0.3" stroke-linecap="butt"`) : '';
    let body = '';
    if (!this.tiles.length) {
      body = '';
    } else if (this.effect === 'noPorting') {
      body = `<g fill="#101220" fill-opacity="0.42">${shape}</g><g fill="${colour}" fill-opacity="${0.2 + lift}">${shape}</g>` +
        lines(` stroke="${colour}" stroke-opacity="0.85" stroke-width="0.05" stroke-linecap="square"`);
    } else if (this.effect === 'buff') {
      body = `<g fill="${colour}" fill-opacity="${0.1 + lift}">${shape}</g>` +
        lines(` stroke="${colour}" stroke-opacity="0.75" stroke-width="0.035" stroke-dasharray="0.12 0.1"`);
    } else if (this.zoom === 'far') {
      body = `<g fill="${colour}" fill-opacity="${0.16 + lift}">${shape}</g>` +
        squareLines(` stroke="${colour}" stroke-opacity="0.9" stroke-width="0.07"`);
    } else {
      const id = `mo-area-${++areaCount}`;
      const band = [1.6, 1.35, 1.1, 0.85, 0.6, 0.35].map(width =>
        `<g stroke="${colour}" stroke-opacity="${0.075 + lift / 4}" stroke-width="${width}" stroke-linecap="square">${lines('')}</g>`).join('');
      body = `<clipPath id="${id}">${shape}</clipPath><g fill="${colour}" fill-opacity="${0.07 + lift}">${shape}</g>` +
        `<g clip-path="url(#${id})">${band}</g>` + lines(` stroke="${colour}" stroke-opacity="0.95" stroke-width="0.07" stroke-linecap="square"`);
    }
    return `<g class="mo-area mo-${this.effect}" pointer-events="none">${body}${dashes}</g>`;
  }
}

// A locked object shows a tiny lock, so a missed one is noticed (her, 16 Dec 01:10): at its square's right corner.
function lockMarkup(object: MapObject): string {
  const [x, y] = at(object.x + object.size, object.y);
  return `<g class="mo-lock" transform="translate(${(x - 0.32).toFixed(3)} ${(y - 0.36).toFixed(3)}) scale(0.022)" pointer-events="none">` +
    '<rect x="2" y="10" width="16" height="12" rx="2" fill="#FFFFFF" stroke="#1C2236" stroke-width="1.6"/>' +
    '<path d="M6 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#FFFFFF" stroke-width="2.6"/>' +
    '<path d="M6 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#1C2236" stroke-width="1"/></g>';
}
