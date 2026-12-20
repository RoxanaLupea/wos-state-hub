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

const SHADES: Record<Level, string[]> = { near: ['icefield', 'tundra', 'grey'], middle: ['icefield', 'tundra', 'grey'], far: ['icefield', 'tundra', 'fertile'] };
// middle shares near's base colours and areas
const AREAS: Record<Level, 'near' | 'far'> = { near: 'near', middle: 'near', far: 'far' };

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
  return `<defs>${defs}</defs>` + body;
}
