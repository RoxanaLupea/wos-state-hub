// The Hive map's ground (her, 20 Dec 03:04): for each kind of ground a small set of pictures whose edges match, laid
// so no picture is seen repeating. Made by tools/images/ground/make_ground_tiles.py (main branch), colours from her
// shots. Each kind has 16 pieces a level, named by their four corners' kinds (top-left, top-right, bottom-right,
// bottom-left); two pieces fit side by side when the corners they share are the same kind.
// Three levels, as the game (her, 20 Dec 04:55): zoomed in the near pieces, then the middle ones, zoomed far out the
// far ones; the map shows one level at a time (CSS: .ground-middle, .ground-far on the map, set by its zoom).
import { imageUrl } from './event-icon.ts';
import { TILE_WIDTH } from './map-objects.ts';

export type GroundName = 'icefield' | 'tundra' | 'fertile' | 'ruins';
export type GroundLevel = 'near' | 'middle' | 'far';
export const GROUND_LEVELS: Record<GroundLevel, number> = { near: 12, middle: 24, far: 1200 };   // game tiles a piece
// The far level is one picture for the whole state (her, 20 Dec 05:49: small repeating patches zoomed out looked
// horrible), so nothing repeats; near and middle are matching pieces.
const SIDE = 1200;

// Where the map swaps levels, in map units a screen pixel: middle once a tile is under 40 pixels, far under 10.
export const GROUND_MIDDLE_ABOVE = TILE_WIDTH / 40;
export const GROUND_FAR_ABOVE = TILE_WIDTH / 10;

// One kind of ground: at each level its pieces laid on a grid, as one pattern for the map to fill an area with.
export class GroundKind {
  static readonly GRID = 4;                        // pieces a side in a pattern: it repeats only every 4 pieces
  // base: the kind's main colour, drawn under its pieces so the hairline a browser can leave where the pattern repeats
  // shows the same colour, not the ground beneath
  constructor(readonly name: GroundName, readonly base: string) {}

  patternId(level: GroundLevel): string { return `hm-ground-${this.name}-${level}`; }
  get className(): string { return `hm-gk-${this.name}`; }

  // The kind of the grid's corner (x, y): mixed from its place, the same around the pattern's edge so it joins itself.
  private static corner(x: number, y: number): number {
    const g = GroundKind.GRID, cx = ((x % g) + g) % g, cy = ((y % g) + g) % g;
    let v = (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) >>> 0;
    v = Math.imul(v, 2654435761) >>> 0;
    return (v >>> 15) & 1;
  }

  pattern(level: GroundLevel): string {
    if (level === 'far') {
      const w = +(SIDE * TILE_WIDTH).toFixed(4), left = -(SIDE * TILE_WIDTH / 2).toFixed(4);
      return `<pattern id="${this.patternId(level)}" patternUnits="userSpaceOnUse" x="${left}" y="${-SIDE}" width="${w}" height="${SIDE}">` +
        `<image href="${imageUrl(`map/ground/${this.name}/far`)}" width="${w}" height="${SIDE}" preserveAspectRatio="none"/></pattern>`;
    }
    const tiles = GROUND_LEVELS[level], w = +(tiles * TILE_WIDTH).toFixed(4), h = tiles, g = GroundKind.GRID, c = GroundKind.corner;
    const over = tiles / 400;                      // a hair wider than the piece, so no hairline shows between two pieces
    let images = '';
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
      const code = `${c(x, y)}${c(x + 1, y)}${c(x + 1, y + 1)}${c(x, y + 1)}`;
      images += `<image href="${imageUrl(`map/ground/${this.name}/${level}/g-${code}`)}" x="${(x * w).toFixed(4)}" y="${y * h}" ` +
        `width="${(w + over).toFixed(4)}" height="${(h + over).toFixed(4)}" preserveAspectRatio="none"/>`;
    }
    return `<pattern id="${this.patternId(level)}" patternUnits="userSpaceOnUse" width="${(w * g).toFixed(4)}" height="${h * g}">${images}</pattern>`;
  }

  // The fill: the near pattern; the map's CSS swaps it for the middle or far one by its zoom (groundLevelStyle).
  fill(): string { return `url(#${this.patternId('near')})`; }

  // An area of this ground (a square of tiles), its pieces over its main colour. With fade, it fades in from its edge
  // (her, 20 Dec 03:45: the game's zones go softly into each other) through a soft-edged mask picture laid on the tiles
  // (grid: the map's tile-to-map matrix), smooth and with no filter, so the map stays as quick to move.
  area(square: { x: number; y: number; size: number }, corners: (x: number, y: number, size: number) => string, extra = '', fade?: { grid: string }): string {
    const points = corners(square.x, square.y, square.size);
    const body = `<polygon points="${points}" fill="${this.base}"/><polygon class="${this.className}" points="${points}" fill="${this.fill()}"/>`;
    if (!fade) return `<g${extra}>${body}</g>`;
    const id = `hm-fade-${this.name}`;
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000">` +
      `<image href="${imageUrl(`map/ground/fade-${square.size}`)}" x="${square.x}" y="${square.y}" width="${square.size}" height="${square.size}" ` +
      `preserveAspectRatio="none" transform="${fade.grid}"/></mask><g mask="url(#${id})"${extra}>${body}</g>`;
  }
}

export const GROUNDS: Record<GroundName, GroundKind> = {
  icefield: new GroundKind('icefield', '#D7DAF0'), tundra: new GroundKind('tundra', '#B5BDD7'),
  fertile: new GroundKind('fertile', '#A0A9C4'), ruins: new GroundKind('ruins', '#6F7390'),
};
const LEVELS: GroundLevel[] = ['near', 'middle', 'far'];
export const groundPatterns = (): string =>
  '<defs>' + Object.values(GROUNDS).map(one => LEVELS.map(level => one.pattern(level)).join('')).join('') + '</defs>' +
  // which level's pattern each kind shows, by the map's zoom classes
  '<style>' + Object.values(GROUNDS).map(one =>
    `.hm-map.ground-middle .${one.className}{fill:url(#${one.patternId('middle')})}` +
    `.hm-map.ground-far .${one.className}{fill:url(#${one.patternId('far')})}`).join('') + '</style>';
