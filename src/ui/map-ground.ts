// The Hive map's ground, in layers (her, 20 Dec 05:58), at the game's scale (her, 06:16), from her game shots:
//   base:   each area's colour, fading smoothly from one area to the next (one picture laid on the state's tiles)
//   shade:  each area's darker patches, see-through, in that area's shade colour, fading out at the area's edge as the
//           next area's fade in (each area's weight picture is its mask)
//   smudge: Fertile Land's reddish smudges
// Three versions, swapped by zoom (CSS .ground-middle, .ground-far on the map): near (her Tundra 360:360 shot close
// up, which the game keeps at middle zoom too), far (her Icefield video fully zoomed out).
// Made by tools/images/ground/make_layers.py and make_site_layers.py (main branch).
import { imageUrl } from './event-icon.ts';
import { TILE_WIDTH } from './map-objects.ts';

type Level = 'near' | 'middle' | 'far';
// The patterns' sizes: the pictures' pixels a tile, as made, and their size in pixels.
const PATTERN: Record<Level, { pxPerTile: number; size: number }> = { near: { pxPerTile: 24, size: 2176 }, middle: { pxPerTile: 24, size: 2176 }, far: { pxPerTile: 4, size: 1360 } };
const SMUDGE = { pxPerTile: 24, size: 768 };
const SIDE = 1200;
// Where the map swaps versions, in map units a screen pixel: middle once a tile is under 40 pixels, far under 10.
export const GROUND_MIDDLE_ABOVE = TILE_WIDTH / 40;
export const GROUND_FAR_ABOVE = TILE_WIDTH / 10;

// One see-through pattern from a picture, repeating, at its true size on the map.
function pattern(id: string, file: string, pxPerTile: number, size: number): string {
  const w = (size / pxPerTile * TILE_WIDTH).toFixed(4);
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${w}"><image href="${imageUrl(file)}" width="${w}" height="${w}" preserveAspectRatio="none"/></pattern>`;
}
// A picture laid over the whole state's tiles (grid: the map's tile-to-map matrix).
const onTiles = (file: string, grid: string, extra = '') =>
  `<image href="${imageUrl(file)}" x="0" y="0" width="${SIDE}" height="${SIDE}" preserveAspectRatio="none" transform="${grid}"${extra}/>`;

// The Tundra has the game's own layers now (ZoneGround below), so its old shade pictures are left out.
const SHADES: Record<Level, string[]> = { near: ['icefield', 'grey'], middle: ['icefield', 'grey'], far: ['icefield', 'fertile'] };
// middle shares near's base colours and areas
const AREAS: Record<Level, 'near' | 'far'> = { near: 'near', middle: 'near', far: 'far' };

// One of a zone's ground layers as the game draws it (her, 21 Dec): the zone's light ground and the layer's dark shapes,
// a whole picture. Going out, the layer above fades in over it (shapes in both stay full dark, shapes only in the
// going one turn lighter, only in the coming one darker: the game's fade, measured on her shots).
class GroundLayer {
  // fadeIn: how close the map is (map units a screen pixel) where this layer starts to show and where it covers the
  // one below; null for the zone's closest layer, always there.
  constructor(readonly file: string, readonly fadeIn: [number, number] | null) {}
}

// A zone's layers, close to far, made by tools/images/ground (main branch): quilt_layer.py (close) and quilt_screen.py
// from her game shots, make_zone_layers.py for the files.
class ZoneGround {
  constructor(readonly zone: string, readonly light: string, readonly layers: GroundLayer[]) {}

  // The map's fades for its data-fades: name, where it starts, where it is full.
  fades(): string[] {
    return this.layers.flatMap((layer, i) => layer.fadeIn ? [`${this.name(i)}:${layer.fadeIn[0].toFixed(5)}:${layer.fadeIn[1].toFixed(5)}`] : []);
  }

  markup(grid: string, area: string): { defs: string; body: string } {
    const where = `hm-gl-${this.zone}-where`;
    const defs = `<mask id="${where}" maskUnits="userSpaceOnUse" ${area}>${onTiles(`map/ground/weight-${this.zone}-near`, grid)}</mask>`;
    const body = this.layers.map((layer, i) =>
      `<g class="hm-gl ${this.name(i)}" mask="url(#${where})" pointer-events="none">` +
      `<rect ${area} fill="${this.light}"/>` +
      `<image href="${imageUrl(layer.file)}" x="0" y="0" width="${SIDE}" height="${SIDE}" preserveAspectRatio="none" transform="${grid}"/></g>`).join('');
    return { defs, body };
  }

  private name(i: number): string { return `gl-${this.zone}-${i + 1}`; }
}

// Map units a screen pixel where a tile is this many of her phone's pixels across (her shots: a phone of 384 x 832
// screen pixels at 2.8125 of its own pixels each; the map counts screen pixels).
const PHONE_SCALE = 2.8125;
const tileOf = (phonePixels: number) => TILE_WIDTH / (phonePixels / PHONE_SCALE);
// Tundra (her shots 21 Dec, X:360 Y:360 and Icefield X:222 Y:130 zoom steps; zooms read on the minimap): each fade
// where her shots catch it. Close to the next layer: not seen in her shots yet (a guess, 30 to 20 pixels a tile).
const TUNDRA = new ZoneGround('tundra', 'rgb(181,189,214)', [
  new GroundLayer('map/ground/tundra/layer-1.svg', null),
  new GroundLayer('map/ground/tundra/layer-2.svg', [tileOf(30), tileOf(20)]),
  new GroundLayer('map/ground/tundra/layer-3.svg', [tileOf(8.6), tileOf(7.6)]),
  new GroundLayer('map/ground/tundra/layer-4.svg', [tileOf(7.1), tileOf(6.5)]),
  new GroundLayer('map/ground/tundra/layer-5.svg', [tileOf(5.4), tileOf(4.4)]),
  new GroundLayer('map/ground/tundra/layer-6.svg', [tileOf(3.6), tileOf(2.6)]),
]);
export const GROUND_FADES = TUNDRA.fades().join(',');

// Everything of the ground, for the map's SVG: box is the state's box in map units, grid its tile matrix.
export function groundMarkup(grid: string, box: { x: number; y: number; width: number; height: number }): string {
  const area = `x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}"`;
  let defs = '', body = '';
  for (const level of ['near', 'middle', 'far'] as Level[]) {
    let layer = onTiles(`map/ground/base-${AREAS[level]}`, grid);
    for (const kind of SHADES[level]) {
      const id = `hm-ground-${kind}-${level}`;
      defs += pattern(id, `map/ground/shade-${kind}-${level}`, PATTERN[level].pxPerTile, PATTERN[level].size) +
        `<mask id="${id}-where" maskUnits="userSpaceOnUse" ${area}>${onTiles(`map/ground/weight-${kind}-${AREAS[level]}`, grid)}</mask>`;
      layer += `<rect ${area} fill="url(#${id})" mask="url(#${id}-where)"/>`;
    }
    if (level === 'near') defs += pattern('hm-ground-smudge', 'map/ground/smudge-fertile-near', SMUDGE.pxPerTile, SMUDGE.size) +
      `<mask id="hm-ground-smudge-where" maskUnits="userSpaceOnUse" ${area}>${onTiles('map/ground/weight-fertile-near', grid)}</mask>`;
    if (level !== 'far') layer += `<rect ${area} fill="url(#hm-ground-smudge)" mask="url(#hm-ground-smudge-where)"/>`;
    body += `<g class="hm-ground hm-ground-${level}" pointer-events="none">${layer}</g>`;
  }
  const tundra = TUNDRA.markup(grid, area);
  return `<defs>${defs}${tundra.defs}</defs>` + body + tundra.body;
}
