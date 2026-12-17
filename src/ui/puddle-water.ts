// Small water (her, 18 Dec 00:09-00:12: puddles side by side "connect them", "in a nicer way"): the puddles and the
// water joining them, and joining a puddle to the lake beside it, as one soft shape. Each puddle and each join adds to
// a smooth field; where the field is strong enough there is water, so joins narrow and widen like real water instead
// of straight pipes. Made once per shape as a picture in the browser and kept.

export interface TilePoint { u: number; v: number; }          // a point in tiles (the game's x and y)
export interface WaterPicture { href: string; left: number; top: number; width: number; height: number; }

const WATER = [111, 149, 179];                                  // the puddle picture's own water
const SHORE = [143, 148, 162];                                  // and its grey shore
const PIXELS_PER_UNIT = 96;                                     // picture detail: map units are one tile high

export class PuddleWater {
  private static made = new Map<string, WaterPicture>();

  // blobs: puddle middles; joins: the water between two points (puddle to puddle, puddle to the lake's ice).
  // halfWidth, halfHeight: half a tile on the map, as the map draws tiles.
  static picture(blobs: TilePoint[], joins: [TilePoint, TilePoint][], halfWidth: number, halfHeight: number): WaterPicture | null {
    if (!blobs.length || typeof document === 'undefined') return null;
    const key = JSON.stringify([blobs, joins]);
    const kept = PuddleWater.made.get(key);
    if (kept) return kept;
    const made = PuddleWater.draw(blobs, joins, halfWidth, halfHeight);
    if (made) PuddleWater.made.set(key, made);
    return made;
  }

  private static draw(blobs: TilePoint[], joins: [TilePoint, TilePoint][], halfWidth: number, halfHeight: number): WaterPicture | null {
    const toMap = (u: number, v: number) => [(u - v) * halfWidth, -(u + v) * halfHeight];
    const points = blobs.concat(joins.flat());
    const corners = points.flatMap(one => [toMap(one.u - 0.8, one.v - 0.8), toMap(one.u + 0.8, one.v + 0.8), toMap(one.u - 0.8, one.v + 0.8), toMap(one.u + 0.8, one.v - 0.8)]);
    const left = Math.min(...corners.map(one => one[0])), right = Math.max(...corners.map(one => one[0]));
    const top = Math.min(...corners.map(one => one[1])), bottom = Math.max(...corners.map(one => one[1]));
    const width = Math.ceil((right - left) * PIXELS_PER_UNIT), height = Math.ceil((bottom - top) * PIXELS_PER_UNIT);
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context || !width || !height) return null;
    const image = context.createImageData(width, height);
    // A soft bump: 1 at its middle, 0 at its reach.
    const bump = (distance: number, reach: number) => distance >= reach ? 0 : (1 - (distance / reach) ** 2) ** 2;
    const toSegment = (u: number, v: number, a: TilePoint, b: TilePoint) => {
      const du = b.u - a.u, dv = b.v - a.v, length = du * du + dv * dv;
      const t = length ? Math.max(0, Math.min(1, ((u - a.u) * du + (v - a.v) * dv) / length)) : 0;
      return Math.hypot(u - (a.u + t * du), v - (a.v + t * dv));
    };
    const LEVEL = 0.32, SHORE_BAND = 0.1, SOFT = 0.04;
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const mapX = left + (column + 0.5) / PIXELS_PER_UNIT, mapY = top + (row + 0.5) / PIXELS_PER_UNIT;
        const difference = mapX / halfWidth, sum = -mapY / halfHeight;
        const u = (sum + difference) / 2, v = (sum - difference) / 2;
        let field = 0;
        for (const blob of blobs) field += bump(Math.hypot(u - blob.u, v - blob.v), 0.5);
        for (const [a, b] of joins) field += 0.75 * bump(toSegment(u, v, a, b), 0.36);
        if (field <= LEVEL - SOFT) continue;
        const edge = Math.min(1, (field - (LEVEL - SOFT)) / (2 * SOFT));        // soft outer edge
        const inner = Math.max(0, Math.min(1, (field - LEVEL) / SHORE_BAND));   // shore to water
        const at = (row * width + column) * 4;
        for (let channel = 0; channel < 3; channel++) image.data[at + channel] = Math.round(SHORE[channel] + (WATER[channel] - SHORE[channel]) * inner);
        image.data[at + 3] = Math.round(255 * edge * (0.75 + 0.25 * inner));
      }
    }
    context.putImageData(image, 0, 0);
    return { href: canvas.toDataURL('image/png'), left, top, width: right - left, height: bottom - top };
  }
}
