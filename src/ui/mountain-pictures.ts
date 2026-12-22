// Her mountain pictures (20-21 Dec): one picture per size, laid on the mountain's tiles by the four corners of its
// tile diamond, measured in the picture from the red tiles in her shots. A mountain whose tiles make no full
// rectangle of a size with a picture keeps the plain stand-in shape.
import { imageUrl } from './event-icon.ts';

type Point = [number, number];
type Tile = { x: number; y: number };

export class MountainPicture {
  // across: tiles along x; deep: tiles along y. corners: in the picture's pixels, the tile corners
  // (first x, first y), (past last x, first y), (past last x, past last y), (first x, past last y).
  constructor(readonly across: number, readonly deep: number, readonly file: string,
              readonly width: number, readonly height: number, readonly corners: Point[]) {}

  // The picture on the map over the tiles from (x, y), drawn with `at` (a tile corner on the drawing).
  markup(x: number, y: number, at: (x: number, y: number) => number[]): string {
    const zone = MountainPicture.zoneOf(x + this.across / 2, y + this.deep / 2);
    const [p0, p1, , p3] = this.corners;
    const q0 = at(x, y), q1 = at(x + this.across, y), q3 = at(x, y + this.deep);
    // The picture's two diamond sides onto the map's two sides: p → q0 + M (p - p0).
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], vx = p3[0] - p0[0], vy = p3[1] - p0[1];
    const det = ux * vy - uy * vx;
    const Ax = q1[0] - q0[0], Ay = q1[1] - q0[1], Bx = q3[0] - q0[0], By = q3[1] - q0[1];
    const a = (Ax * vy - Bx * uy) / det, c = (Bx * ux - Ax * vx) / det;
    const b = (Ay * vy - By * uy) / det, d = (By * ux - Ay * vx) / det;
    const e = q0[0] - a * p0[0] - c * p0[1], f = q0[1] - b * p0[0] - d * p0[1];
    const m = [a, b, c, d, e, f].map(one => +one.toFixed(6)).join(' ');
    return `<image class="hm-mountain-picture" href="${imageUrl(`${this.file}-${zone}`)}" width="${this.width}" height="${this.height}" transform="matrix(${m})" preserveAspectRatio="none"/>`;
  }

  static readonly ALL: MountainPicture[] = [
    new MountainPicture(4, 4, 'map/mountains/mountain-4x4', 1185, 849, [[592.4, 828.7], [1164.4, 424.7], [592.4, 20.7], [20.4, 424.7]]),
    new MountainPicture(5, 5, 'map/mountains/mountain-5x5', 1046, 751, [[522.5, 730.5], [1025.0, 375.5], [522.5, 20.5], [20.0, 375.5]]),
    new MountainPicture(5, 3, 'map/mountains/mountain-5x3', 597, 418, [[192.5, 488.2], [700.0, 130.8], [398.5, -82.2], [-109.0, 275.2]]),
    new MountainPicture(4, 6, 'map/mountains/mountain-4x6', 811, 548, [[507.8, 574.2], [910.8, 295.6], [304.4, -126.1], [-98.6, 152.5]]),
    new MountainPicture(6, 6, 'map/mountains/mountain-6x6', 901, 655, [[439.9, 706.0], [967.2, 333.0], [439.9, -40.0], [-87.4, 333.0]]),
    new MountainPicture(8, 8, 'map/mountains/mountain-8x8', 1626, 1198, [[785.5, 1217.9], [1684.4, 580.5], [785.5, -56.9], [-113.4, 580.5]]),
  ];

  // The zone a mountain stands in, by its middle (the state's squares round the castle, as the ground's zones): its
  // snow takes that zone's colour (her, 22 Dec 16:04; tools/images/mountains/snow_by_zone.py).
  static zoneOf(x: number, y: number): 'icefield' | 'tundra' | 'fertile' {
    const reach = Math.max(Math.abs(x - 600), Math.abs(y - 600));
    return reach >= 300 ? 'icefield' : reach >= 150 ? 'tundra' : 'fertile';
  }

  // The 6x6 ruins mountain (her shot 08, 22 Dec 15:59; tools/images/mountains/ruins_6x6.py): the two 6x6 mountains by the
  // castle are ruins in the game (her 15:59), drawn with it instead of the snowy 6x6.
  static readonly RUINS = new MountainPicture(6, 6, 'map/mountains/ruins-6x6', 1080, 785, [[540, 764], [1068, 392], [540, 20], [12, 392]]);
  static readonly RUINS_AT: Point[] = [[570, 579], [621, 595]];

  // The picture for a mountain: its tiles must fill a rectangle of a size with a picture.
  static forTiles(tiles: Tile[]): { picture: MountainPicture; x: number; y: number } | null {
    const xs = tiles.map(one => one.x), ys = tiles.map(one => one.y);
    const x = Math.min(...xs), y = Math.min(...ys), across = Math.max(...xs) - x + 1, deep = Math.max(...ys) - y + 1;
    if (across * deep !== new Set(tiles.map(one => `${one.x},${one.y}`)).size) return null;
    const ruins = MountainPicture.RUINS_AT.some(([rx, ry]) => rx === x && ry === y) ? MountainPicture.RUINS : undefined;
    const picture = ruins && ruins.across === across && ruins.deep === deep ? ruins
      : MountainPicture.ALL.find(one => one.across === across && one.deep === deep);
    return picture ? { picture, x, y } : null;
  }

  // Mountain tiles grouped into mountains: tiles that touch by a side.
  static mountainsOf(tiles: Tile[]): Tile[][] {
    const byKey = new Map<string, Tile>(tiles.map(one => [`${one.x},${one.y}`, one])), seen = new Set<string>(), groups: Tile[][] = [];
    for (const start of tiles) {
      const startKey = `${start.x},${start.y}`; if (seen.has(startKey)) continue;
      const group: Tile[] = [], queue = [start]; seen.add(startKey);
      while (queue.length) {
        const one = queue.pop() as Tile; group.push(one);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = `${one.x + dx},${one.y + dy}`, next = byKey.get(key);
          if (next && !seen.has(key)) { seen.add(key); queue.push(next); }
        }
      }
      groups.push(group);
    }
    return groups;
  }
}
