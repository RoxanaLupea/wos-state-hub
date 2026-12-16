// The Hive map's objects: one main class, MapObject, and the kinds that inherit from it (her first rule, 15 Dec 22:07:
// objects first, inheritance, consistency, then no lag). Her rules are in notes/pages/map.md, "The Hive map as she
// specified it" and the notes under it. Not wired into the map yet: this is the plan for the code, waiting on her okay.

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

// The mark under an object's picture: the colour stronger at its edges, fading (not to nothing) towards the middle,
// and one thin line on the edge. Hover white, selected blue (a moderate step, not near black: her, 16 Dec 00:37),
// placing blue where it fits, red where it does not. The exact strengths are hers to approve on a picture.
const MARK_COLOUR: Record<Exclude<State, 'onMap'>, string> = {
  hover: 'white', selected: 'blue', placingFits: 'blue', placingBlocked: 'red'
};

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

// A picture of an object: a 2D drawing with a base and a height. Measured once per picture, in its own pixels.
export interface Picture {
  file: string;
  width: number; height: number;   // the whole picture
  baseWidth: number;               // the base's left-to-right width
  baseCentreY: number;             // how far down the picture the base's middle is
}

// The base fits its diamond with a little padding, so the tile's colour and its fade show around it: a 3x3 object's
// base is 2.5 tiles wide, not 3 and not 1; the base (not the whole picture) is centred on the object's tiles, and the
// height rises above (her, 16 Dec 01:10).
const BASE_PADDING_TILES = 0.5;
export const TILE_WIDTH = 1.56;   // one tile's width in map units, to its height of 1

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

  // Where the picture goes, in map units: its base, size - 0.5 tiles wide, centred on the middle of its tiles.
  pictureBox(middleX: number, middleY: number): { x: number; y: number; width: number; height: number } {
    const scale = (this.size - BASE_PADDING_TILES) * TILE_WIDTH / this.picture.baseWidth;
    const width = this.picture.width * scale, height = this.picture.height * scale;
    return { x: middleX - width / 2, y: middleY - this.picture.baseCentreY * scale, width, height };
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

  markColour(state: State): string | undefined { return state === 'onMap' ? undefined : MARK_COLOUR[state]; }

  // The one drawing for every kind: the mark under the picture, then the picture.
  draw(state: State): { mark?: string; picture: Picture; lockIcon: boolean } {
    return { mark: this.markColour(state), picture: this.picture, lockIcon: this.locked };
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

  areaStronger(state: State): boolean { return state !== 'onMap'; }

  override draw(state: State) { return { ...super.draw(state), area: this.areaTiles(), areaStronger: this.areaStronger(state) }; }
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
  override markColour(state: State) { return state === 'placingBlocked' && this.kind.startsWith('facility') ? MARK_COLOUR.placingFits : super.markColour(state); }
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
