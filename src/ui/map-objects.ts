// The Hive map's objects: one main class, MapObject, and the kinds that inherit from it (her first rule, 15 Dec 22:07:
// objects first, inheritance, consistency, then no lag). Her rules are in notes/pages/map.md, "The Hive map as she
// specified it" and the notes under it. Not wired into the map yet: this is the plan for the code, waiting on her okay.

// One spot on the map. The state is 1200 x 1200 tiles, 0,0 to 1199,1199.
export interface Tile { x: number; y: number; }

const STATE_SIDE = 1200;
const tileKey = (x: number, y: number) => y * STATE_SIDE + x;

// Which maps an object shows on. Mountains, lakes and mills, set once, hold for every map (her, 15 Dec 13:22).
export type Maps = 'now' | 'plan' | 'all';

// Every object has the same states, drawn the same way; only the mark's colour changes. A locked object looks the
// same as an unlocked one (her, 16 Dec 00:57).
export type State = 'onMap' | 'hover' | 'selected' | 'placingFits' | 'placingBlocked';

// The mark under an object's picture: the colour stronger at its edges, fading (not to nothing) towards the middle,
// and one thin line on the edge. Hover white, selected blue (a moderate step, not near black: her, 16 Dec 00:37),
// placing blue where it fits, red where it does not. The exact strengths are hers to approve on a picture.
const MARK_COLOUR: Record<Exclude<State, 'onMap'>, string> = {
  hover: 'white', selected: 'blue', placingFits: 'blue', placingBlocked: 'red'
};

// What the map knows while deciding: which object stands on a tile, and who owns a territory tile.
export interface MapIndex {
  objectAt(tile: Tile): MapObject | undefined;
  territoryOwner(tile: Tile): string | undefined;   // alliance id
  noPortingAt(tile: Tile): MapObject | undefined;    // a facility's or the castle's area: no porting, nothing placed
  inRedZoneOrCastle(tile: Tile): boolean;           // the castle's zones (open: what each zone allows)
}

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
    readonly picture: string,
    readonly pictureScale: number,   // from her slider numbers; only the trap and the HQ known so far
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
  draw(state: State): { mark?: string; picture: string } { return { mark: this.markColour(state), picture: this.picture }; }
}

// ---------------------------------------------------------------------------------------------------------------
// Only its own tiles: bear trap 3x3, alliance resources 2x2 (coal, wood, food, iron), fortress, stronghold.
// Inherits everything, overrides nothing.
export class Building extends MapObject {}

// Mountains, lakes, alliance mills: its tiles can be any shape; no porting on them. Drawn for now as a red see-through
// patch with a tiny icon (her, 15 Dec 20:43). When placed, the site asks whether to lock it; locked, it shows on every
// map (her, 15 Dec 19:58).
export class Block extends MapObject {
  constructor(kind: string, readonly shape: Tile[], picture: string, locked: boolean, placedOn: 'now' | 'plan') {
    super(kind, shape[0].x, shape[0].y, 1, picture, 1, undefined, locked, locked ? 'all' : placedOn, false);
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
  constructor(kind: 'banner' | 'hq', x: number, y: number, owner: string, picture: string, pictureScale: number) {
    super(kind, x, y, kind === 'hq' ? 3 : 1, picture, pictureScale, owner, false, 'now', false);
  }
  reach(): number { return this.kind === 'hq' ? 6 : 3; }
  isDead(): boolean { return this.kind === 'banner' && !this.connected; }
  // Open: an HQ in the Icefield cannot go in the Tundra; a Tundra HQ can go in the Icefield. The zones' outline waits
  // on her zoomed-out screenshot.
}

// An area no one can port into and nothing is placed in: facility 3x3 (15x15), the castle and its turrets in their
// square. A facility is placed and locked by her, so it has no "placing where it does not fit" (her, 15 Dec 22:01).
export class NoPorting extends AreaObject {
  readonly effect = 'noPorting';
  constructor(kind: string, x: number, y: number, size: number, private readonly areaReach: number, picture: string,
    pictureScale: number, owner: string | undefined, readonly level?: number, readonly facilityType?: string) {
    super(kind, x, y, size, picture, pictureScale, owner, kind.startsWith('facility'), 'all', !kind.startsWith('facility'));
  }
  reach(): number { return this.areaReach; }
  override blocks(tile: Tile): boolean {
    const reach = this.reach();
    return tile.x >= this.x - reach && tile.x < this.x + this.size + reach && tile.y >= this.y - reach && tile.y < this.y + this.size + reach;
  }
  override markColour(state: State) { return state === 'placingBlocked' && this.kind.startsWith('facility') ? MARK_COLOUR.placingFits : super.markColour(state); }
}

// A city, 2x2, from the game. Never locked; moves only on Plan. With a globe it has a buff area: levels I-II reach 2,
// III-V reach 4, VI reach 6; where domains overlap only the highest level counts. Its owner gives the buff to the
// players sitting in it.
export class City extends AreaObject {
  readonly effect = 'buff';
  globeLevel = 0;
  constructor(readonly playerId: string, readonly name: string, x: number, y: number, owner: string | undefined, picture: string) {
    super('city', x, y, 2, picture, 1, owner, false, 'now', true);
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

  constructor(private readonly objects: MapObject[], private readonly castleZones: (tile: Tile) => boolean) { this.rebuild(); }

  rebuild(): void {
    this.standing.clear();
    this.noPorting.clear();
    for (const one of this.objects) {
      for (const tile of one.tiles()) this.standing.set(tileKey(tile.x, tile.y), one);
      if (one instanceof NoPorting) for (const tile of one.areaTiles()) this.noPorting.set(tileKey(tile.x, tile.y), one);
    }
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

  objectAt(tile: Tile): MapObject | undefined { return this.standing.get(tileKey(tile.x, tile.y)); }
  territoryOwner(tile: Tile): string | undefined { return this.owners.get(tileKey(tile.x, tile.y)); }
  noPortingAt(tile: Tile): MapObject | undefined { return this.noPorting.get(tileKey(tile.x, tile.y)); }
  inRedZoneOrCastle(tile: Tile): boolean { return this.castleZones(tile); }
}

// Two areas touch when they overlap or meet at an edge or a corner.
function areasTouch(first: AreaObject, second: AreaObject): boolean {
  const a = first.reach(), b = second.reach();
  const firstLow = { x: first.x - a, y: first.y - a }, firstHigh = { x: first.x + first.size + a - 1, y: first.y + first.size + a - 1 };
  const secondLow = { x: second.x - b, y: second.y - b }, secondHigh = { x: second.x + second.size + b - 1, y: second.y + second.size + b - 1 };
  return firstLow.x <= secondHigh.x + 1 && secondLow.x <= firstHigh.x + 1 && firstLow.y <= secondHigh.y + 1 && secondLow.y <= firstHigh.y + 1;
}
