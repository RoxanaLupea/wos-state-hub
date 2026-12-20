// The Hive map's ground (her, 20 Dec 03:04): for each kind of ground a small set of pictures whose edges match, laid
// so no picture is seen repeating. Made by tools/images/ground/make_ground_tiles.py (main branch), in daylight, colours
// from her shots. Each kind has 16 pieces named by their four corners' kinds (top-left, top-right, bottom-right,
// bottom-left); two pieces fit side by side when the corners they share are the same kind. A piece is 12 x 12 game tiles.
import { imageUrl } from './event-icon.ts';
import { TILE_WIDTH } from './map-objects.ts';

export type GroundName = 'icefield' | 'tundra' | 'fertile' | 'ruins' | 'redzone';

// One kind of ground: its pieces laid on a grid, as one pattern for the map to fill an area with.
export class GroundKind {
  static readonly TILES = 12;                      // game tiles a piece
  static readonly GRID = 4;                        // pieces a side in the pattern: it repeats only every 48 tiles
  readonly patternId: string;
  // base: the kind's main colour, drawn under its pieces so the hairline a browser can leave where the pattern repeats
  // shows the same colour, not the ground beneath
  constructor(readonly name: GroundName, readonly base: string) { this.patternId = `hm-ground-${name}`; }

  // The kind of the grid's corner (x, y): mixed from its place, the same around the pattern's edge so it joins itself.
  private static corner(x: number, y: number): number {
    const g = GroundKind.GRID, cx = ((x % g) + g) % g, cy = ((y % g) + g) % g;
    let v = (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) >>> 0;
    v = Math.imul(v, 2654435761) >>> 0;
    return (v >>> 15) & 1;
  }

  pattern(): string {
    const w = +(GroundKind.TILES * TILE_WIDTH).toFixed(4), h = GroundKind.TILES, g = GroundKind.GRID, c = GroundKind.corner;
    let images = '';
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
      const code = `${c(x, y)}${c(x + 1, y)}${c(x + 1, y + 1)}${c(x, y + 1)}`;
      // a hair wider than the piece, so no hairline of the ground beneath shows between two pieces
      images += `<image href="${imageUrl(`map/ground/${this.name}/g-${code}`)}" x="${(x * w).toFixed(4)}" y="${y * h}" ` +
        `width="${(w + 0.03).toFixed(4)}" height="${h + 0.03}" preserveAspectRatio="none"/>`;
    }
    return `<pattern id="${this.patternId}" patternUnits="userSpaceOnUse" width="${(w * g).toFixed(4)}" height="${h * g}">${images}</pattern>`;
  }

  fill(): string { return `url(#${this.patternId})`; }

  // An area of this ground: its main colour, then its pieces over it.
  area(points: string, extra = ''): string {
    return `<polygon points="${points}" fill="${this.base}"${extra}/><polygon points="${points}" fill="${this.fill()}"${extra}/>`;
  }
}

export const GROUNDS: Record<GroundName, GroundKind> = {
  icefield: new GroundKind('icefield', '#DEE0F6'), tundra: new GroundKind('tundra', '#BAAFD2'),
  fertile: new GroundKind('fertile', '#A696C2'), ruins: new GroundKind('ruins', '#CAD2E6'), redzone: new GroundKind('redzone', '#DEE0F6'),
};
export const groundPatterns = (): string => '<defs>' + Object.values(GROUNDS).map(one => one.pattern()).join('') + '</defs>';
