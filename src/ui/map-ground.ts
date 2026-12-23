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
import { groundStep } from './map-ground-tiles.ts';

type Level = 'near' | 'middle' | 'far';
// The patterns' sizes: the pictures' pixels a tile, as made, and their size in pixels.
const PATTERN: Record<Level, { pxPerTile: number; size: number }> = { near: { pxPerTile: 24, size: 2176 }, middle: { pxPerTile: 24, size: 2176 }, far: { pxPerTile: 4, size: 1360 } };
const SMUDGE = { pxPerTile: 24, size: 768 };
// Fertile Land's smudges in the game's four stages, one to a layer as the Icefield's and Tundra's shapes (her Fertile
// shots 21 Dec, X:691 Y:685, 01 close to 06 far; her 17:24). Sizes kept as they look on her screen in each shot, at our
// layer's zoom; how many on a screen as there, spread evenly (her 17:34: not on one half only); strength by eye
// (hive-map.css). Picture, size (times its 32-tile square).
//   1 layer 1 (shot 01): a few small crisp reddish streaks, the strongest
//   2 layer 2-3 (shot 02): small soft smudges, faint
//   3 layer 4 (shots 03-04): bigger soft smudges, few, medium
//   4 layer 5 (shot 05): the big ones very faint; none by layer 6 (shot 06)
const SMUDGE_STEPS: { file: string; times: number; size?: number; centred?: boolean }[] = [
  // steps 5-6, closest (her shot 01; her 17:42): short soft streaks, strongest, a seamless floor of 48 tiles on the screen's
  // plane (tools/images/ground/smudge_floor.py)
  { file: 'smudge-fertile-streaks', times: 24 * 48 / 1024, size: 1024 },
  // steps 3-4 (her shot 02): small soft smudges, many, faint, a floor of 160 tiles
  { file: 'smudge-fertile-small', times: 24 * 160 / 1024, size: 1024 },
  // step 2 (her shots 03-04): bigger soft clouds round the castle, 2048 px for 360 tile widths
  { file: 'smudge-fertile-ground', times: 4.21875, size: 2048, centred: true },
  // step 1, fully out
  { file: 'smudge-fertile-far', times: 9.5, centred: true },
];
const SIDE = 1200;
// Where the map swaps versions, in map units a screen pixel: middle once a tile is under 40 pixels, far under 10.
export const GROUND_MIDDLE_ABOVE = TILE_WIDTH / 40;
export const GROUND_FAR_ABOVE = TILE_WIDTH / 10;

// One see-through pattern from a picture, repeating, at its true size on the map.
function pattern(id: string, file: string, pxPerTile: number, size: number, centred = false): string {
  const w = (size / pxPerTile * TILE_WIDTH).toFixed(4);
  // centred: one of its squares sits on the state's middle (map units 0, -600), so what it holds lies evenly round the
  // castle (her, 21 Dec 19:19: Fertile Land's smudges placed more balanced)
  const at = centred ? ` x="${(-Number(w) / 2).toFixed(4)}" y="${(-SIDE / 2 - Number(w) / 2).toFixed(4)}"` : '';
  return `<pattern id="${id}" patternUnits="userSpaceOnUse"${at} width="${w}" height="${w}"><image href="${imageUrl(file)}" width="${w}" height="${w}" preserveAspectRatio="none"/></pattern>`;
}
// A picture laid over the whole state's tiles (grid: the map's tile-to-map matrix).
const onTiles = (file: string, grid: string, extra = '') =>
  `<image href="${imageUrl(file)}" x="0" y="0" width="${SIDE}" height="${SIDE}" preserveAspectRatio="none" transform="${grid}"${extra}/>`;

// Every zone has the game's own layers now (LayeredGround below), so the old shade pictures are left out.
const SHADES: Record<Level, string[]> = { near: [], middle: [], far: [] };
// middle shares near's base colours and areas
const AREAS: Record<Level, 'near' | 'far'> = { near: 'near', middle: 'near', far: 'far' };

// One of the ground's layers as the game draws it (her, 21 Dec): its shapes, the same in every zone (her border shots:
// the shapes cross a zone's edge, only their colours change). Going out, the layer above fades in over it as a whole
// picture (shapes in both stay full dark, shapes only in the going one turn lighter, only in the coming one darker: the
// game's fade, measured on her shots). The file is the shapes in white, in tile units, used as a mask.
class GroundLayer {
  // fadeIn: how close the map is (map units a screen pixel) where this layer starts to show and where it covers the
  // one below; null for the closest layer, always there.
  // repeat: a square of this many tiles laid over the whole map like a tiled floor (step 6's small shapes, too many for
  // one picture of the state); without it one picture of the whole state.
  constructor(readonly file: string, readonly fadeIn: [number, number] | null, readonly repeat?: number) {}

  shapes(i: number, area: string, grid: string): string {
    const id = `hm-gl-shapes-${i + 1}`;
    if (!this.repeat) return `<mask id="${id}" maskUnits="userSpaceOnUse" ${area}>` +
      `<image href="${imageUrl(this.file)}" x="0" y="0" width="${SIDE}" height="${SIDE}" preserveAspectRatio="none" transform="${grid}"/></mask>`;
    const n = this.repeat;
    return `<pattern id="${id}-floor" patternUnits="userSpaceOnUse" width="${n}" height="${n}">` +
      `<image href="${imageUrl(this.file)}" width="${n}" height="${n}" preserveAspectRatio="none"/></pattern>` +
      `<mask id="${id}" maskUnits="userSpaceOnUse" ${area}><rect x="0" y="0" width="${SIDE}" height="${SIDE}" fill="url(#${id}-floor)" transform="${grid}"/></mask>`;
  }

  // The layer drawn from the zones' fields of colour (tools/images/ground/bake_zone_fields.py; her, 23 Dec 12:46: the map
  // must be fast): the light field, the dark field under its shapes.
  drawn(i: number, fields: (kind: string) => string): string {
    return fields('light') + `<g mask="url(#hm-gl-shapes-${i + 1})">${fields('dark')}</g>`;
  }
}

// The site draws the SVG only to make the ground's pictures (her, 23 Dec 15:17); the address ?ground=drawn draws it,
// for tools/images/ground/bake_ground_tiles.py.
const GROUND_DRAWN = typeof location !== 'undefined' && new URLSearchParams(location.search).get('ground') === 'drawn';

// A far or middle layer shown as its finished pictures (map-ground-tiles.ts), with its Fertile smudges in them; drawn
// from its shapes only for making those pictures.
class TiledGroundLayer extends GroundLayer {
  constructor(readonly step: number, file: string, fadeIn: [number, number] | null) {
    super(file, fadeIn);
  }

  override shapes(i: number, area: string, grid: string): string {
    return GROUND_DRAWN ? super.shapes(i, area, grid) : '';
  }

  override drawn(i: number, fields: (kind: string) => string): string {
    return GROUND_DRAWN ? super.drawn(i, fields) : groundStep(this.step).markup();
  }
}

// A layer with a second, toned-down shade of patch between the light and the dark (her, 23 Dec 03:13: "different
// shades when you zoom in, much more toned down"; her Tundra shot 02 at X758 Y491: dark 28% of the ground, the toned-down
// shade 38%, round and beside the dark ones, light 34%). The second shade is its own floor, drawn under the dark.
class TonedGroundLayer extends GroundLayer {
  constructor(file: string, fadeIn: [number, number] | null, repeat: number, readonly tonedFile: string) {
    super(file, fadeIn, repeat);
  }

  override shapes(i: number, area: string, grid: string): string {
    const toned = new GroundLayer(this.tonedFile, null, this.repeat).shapes(i, area, grid).split(`hm-gl-shapes-${i + 1}`).join(`hm-gl-toned-${i + 1}`);
    return super.shapes(i, area, grid) + toned;
  }

  override drawn(i: number, fields: (kind: string) => string): string {
    return fields('light') + `<g mask="url(#hm-gl-toned-${i + 1})">${fields('toned')}</g>` +
      `<g mask="url(#hm-gl-shapes-${i + 1})">${fields('dark')}</g>`;
  }
}

// A zone's two colours, measured on her game shots, and where it is (zone-NAME.webp, tools/images/ground/
// make_zone_weights.py: 1 inside the game's square for the zone, sliding to the next zone's over about 90 tiles at the
// border as in her border shots).
class GroundZone {
  // toned: the toned-down shade close up (TonedGroundLayer); a zone without one shows its dark there, as before.
  constructor(readonly name: string, readonly light: string, readonly dark: string, readonly tonedShade?: string) {}
  get toned(): string { return this.tonedShade ?? this.dark; }
  get where(): string { return `hm-gl-${this.name}-where`; }
}

// The ground's layers, close to far, coloured by zone. Made by tools/images/ground (main branch): quilt_layer.py
// (close) and quilt_screen.py from her game shots, make_zone_layers.py for the files.
class LayeredGround {
  constructor(readonly layers: GroundLayer[], readonly zones: GroundZone[]) {}

  // The map's fades for its data-fades: name, where it starts, where it is full.
  fades(): string[] {
    return this.layers.flatMap((layer, i) => layer.fadeIn ? [`${LayeredGround.name(i)}:${layer.fadeIn[0].toFixed(5)}:${layer.fadeIn[1].toFixed(5)}`] : []);
  }

  // Each layer is three fields of colour laid once (her, 23 Dec 12:46: speed; before, each of the six zones was masked
  // and filled three times for every layer): the zones' colours blended by their weights. The zones a zoom hides or
  // fades keep their own see-through field and class (hive-map.css .hm-gz-grey and the others), over the rest.
  markup(grid: string, area: string): { defs: string; body: string } {
    const defs = this.layers.map((layer, i) => layer.shapes(i, area, grid)).join('');
    const fields = (kind: string) => onTiles(`map/ground/field-${kind}-base`, grid) +
      LayeredGround.OWN.map(name => `<g class="hm-gz-${name}">${onTiles(`map/ground/field-${kind}-${name}`, grid)}</g>`).join('');
    const body = this.layers.map((layer, i) =>
      `<g class="hm-gl ${LayeredGround.name(i)}" pointer-events="none">${layer.drawn(i, fields)}</g>`).join('');
    return { defs, body };
  }
  // The zones a zoom hides or fades, each its own field (tools/images/ground/bake_zone_fields.py OWN), in their order.
  private static readonly OWN = ['grey', 'ruins', 'castle'];

  private static name(i: number): string { return `gl-${i + 1}`; }
}

// Map units a screen pixel where a tile is this many of her phone's pixels across (her shots: a phone of 384 x 832
// screen pixels at 2.8125 of its own pixels each; the map counts screen pixels).
const PHONE_SCALE = 2.8125;
const tileOf = (phonePixels: number) => TILE_WIDTH / (phonePixels / PHONE_SCALE);
// The layers change by zoom level, 1 fully zoomed out, the same on every screen (her, 21 Dec 17:49). Each layer's zoom
// is where it was on her monitor in the full-screen editor, where fully zoomed out is 0.8665 map units a pixel (step 1,
// as she approved it at 14:10).
const FULL_OUT_ON_HER_MONITOR = 0.8665;
const zoomOf = (phonePixels: number) => FULL_OUT_ON_HER_MONITOR / tileOf(phonePixels);
// Each fade where her shots catch it (21 Dec: Tundra X:360 Y:360 and Icefield X:222 Y:130 zoom steps, zooms read on
// the minimap). Close to the next layer: not seen in her shots yet (a guess, 30 to 20 pixels a tile).
// Zones (her PNG shots 21 Dec): Icefield and Tundra; Fertile Land and the grey area keep their old ground until shot.
const GROUND = new LayeredGround([
  new TiledGroundLayer(1, 'map/ground/layers/layer-1.svg', null),
  new TiledGroundLayer(2, 'map/ground/layers/layer-2.svg', [zoomOf(30), zoomOf(20)]),
  new TiledGroundLayer(3, 'map/ground/layers/layer-3.svg', [zoomOf(8.6), zoomOf(7.6)]),
  new TiledGroundLayer(4, 'map/ground/layers/layer-4.svg', [zoomOf(7.1), zoomOf(6.5)]),
  // Far out the game's shapes are bigger and wider (her, 21 Dec 12:17): the same shapes as layer 3, 2.5 and 5 times as
  // big, until her far shots teach the game's own far layers
  // full by the whole-state view (a tile about 4.6 of her phone's pixels), so every dark spot there is the zone's own dark
  // colour, never a mix of two layers between dark and snow (her, 21 Dec 14:08)
  new TiledGroundLayer(5, 'map/ground/layers/layer-5.svg', [zoomOf(5.4), zoomOf(4.8)]),
  new TiledGroundLayer(6, 'map/ground/layers/layer-6.svg', [zoomOf(3.6), zoomOf(2.6)]),
  // Closer than step 5, listed last so the farther layers keep their names; each drawn over the one before and fading
  // OUT as the map zooms out (hive-map.css .gl-7, .gl-8): small game shapes laid as a repeating floor of 128 tiles.
  // Step 5b (her 17:39: the jump from step 5 was too big): pieces twice step 6's, from her shot 05's zoom.
  new GroundLayer('map/ground/layers/layer-7', [zoomOf(58), zoomOf(48)], 128),
  // Step 6, the closest zooms (her Tundra shot 03, about 111 of her phone's pixels a tile); pieces a little bigger than
  // the first try (her 17:44).
  // Her shot 02 at X758 Y491 (23 Dec): the dark patches 28% of the ground, 4.5 in 100 tiles, about 3 tiles each; the
  // toned-down shade round and beside them, 38%.
  new TonedGroundLayer('map/ground/layers/layer-8', [zoomOf(95), zoomOf(78)], 128, 'map/ground/layers/layer-8-toned'),
], [
  // toned (step 6): the Tundra's measured on her shot 02 at X758 Y491 (169,177,204, two thirds of the way from its dark
  // to its light); the Icefield's at the same place between its two, until she has an Icefield shot at that zoom
  new GroundZone('icefield', 'rgb(216,220,240)', 'rgb(199,205,227)', 'rgb(210,215,236)'),
  new GroundZone('tundra', 'rgb(181,189,214)', 'rgb(144,153,182)', 'rgb(169,177,204)'),
  // Fertile Land is plain, no dark shapes, only its reddish smudges on top (her shots 21 Dec, X:691 Y:685, all zooms).
  // The grey area round the castle (the Ruins) has the shapes again, in its own two greys (her shot 15 Dec,
  // map/2026-12-15-28-castle-grey-area); the red zone is this ground under its red glass.
  new GroundZone('fertile', 'rgb(161,170,199)', 'rgb(161,170,199)'),
  // no toned-down shade in the castle's ground (her castle shots): there step 6's toned patches are its light ground, and
  // its textured patches are picked from them (castle_craters.py)
  new GroundZone('grey', 'rgb(111,115,139)', 'rgb(89,91,112)', 'rgb(111,115,139)'),
  // The ruins round every fortress, stronghold and facility (her, 22 Dec 16:20-16:21): the Tundra's shapes in the ruins'
  // two greys, a plain soft fade at the edge (tools/images/ground/make_ruins_weight.py; her Tundra shot 06's facility).
  new GroundZone('ruins', 'rgb(116,119,141)', 'rgb(94,96,116)', 'rgb(116,119,141)'),   // none here either (her video, Stronghold No. 3)
  // The castle's own dark ground round its rings (her castle shot, 23 Dec; tools/images/castle/castle_centre.py): the
  // ground 57,57,67 on about 70% of it, lighter blotches 70,71,86 (here the patches are the lighter ones)
  new GroundZone('castle', 'rgb(57,57,67)', 'rgb(70,71,86)', 'rgb(57,57,67)'),
]);
export const GROUND_FADES = GROUND.fades().join(',');

// The box on the map, in its units, round the tiles from..to on both axes (a tile x, y lies at ((x - y) * TILE_WIDTH / 2,
// -(x + y) / 2)).
function tileBox(from: number, to: number): string {
  const half = TILE_WIDTH / 2;
  return `x="${((from - to) * half).toFixed(2)}" y="${(-(to + to) / 2).toFixed(2)}" width="${((to - from) * 2 * half).toFixed(2)}" height="${(to - from).toFixed(2)}"`;
}

// Everything of the ground, for the map's SVG: box is the state's box in map units, grid its tile matrix.
export function groundMarkup(grid: string, box: { x: number; y: number; width: number; height: number }): string {
  const area = `x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}"`;
  let defs = '', body = '', smudges = '';
  for (const level of ['near', 'middle', 'far'] as Level[]) {
    let layer = onTiles(`map/ground/base-${AREAS[level]}`, grid);
    for (const kind of SHADES[level]) {
      const id = `hm-ground-${kind}-${level}`;
      defs += pattern(id, `map/ground/shade-${kind}-${level}`, PATTERN[level].pxPerTile, PATTERN[level].size) +
        `<mask id="${id}-where" maskUnits="userSpaceOnUse" ${area}>${onTiles(`map/ground/weight-${kind}-${AREAS[level]}`, grid)}</mask>`;
      layer += `<rect ${area} fill="url(#${id})" mask="url(#${id}-where)"/>`;
    }
    body += `<g class="hm-ground hm-ground-${level}" pointer-events="none">${layer}</g>`;
  }
  // Fertile Land's reddish smudges on top of the layers, swapped with the layers as the map zooms out: bigger, fewer
  // and dimmer when zoomed out, as in her Fertile shots (21 Dec, X:691 Y:685: on her screen they stay
  // about the same size at every zoom) and as the Icefield's and Tundra's shapes do (her, 21 Dec 13:45).
  // Speed (her, 23 Dec 12:46): the smudges and the castle's texture are drawn only over the tiles where they can be
  // (smudge-where.webp: tiles 455-744; zone-grey-not-castle.webp: 550-649), not over the whole map.
  const smudgeBox = tileBox(455, 745), castleBox = tileBox(550, 650);
  defs += `<mask id="hm-ground-smudge-where" maskUnits="userSpaceOnUse" ${smudgeBox}>${onTiles('map/ground/smudge-where', grid)}</mask>`;   // only where the ground is Fertile Land's (her 17:40): its weight without the castle's and the forts' ruins
  // Shown as pictures, the far and middle steps hold their smudges; only the closest stage is drawn, over the close
  // layers (hive-map.css).
  SMUDGE_STEPS.forEach((step, i) => {
    if (!GROUND_DRAWN && i > 0) return;
    defs += pattern(`hm-ground-smudge-${i + 1}`, `map/ground/${step.file}`, SMUDGE.pxPerTile / step.times, step.size ?? SMUDGE.size, step.centred === true);
    smudges += `<g class="hm-smudge hm-smudge-${i + 1}" pointer-events="none"><rect ${smudgeBox} fill="url(#hm-ground-smudge-${i + 1})" mask="url(#hm-ground-smudge-where)"/></g>`;
  });
  // The castle's darker kind of patch up close (her, 22 Dec 18:43-18:58; her shots 01-03; tools/images/ground/
  // castle_craters.py): about a third of step 6's own dark patches turn darker and show the craters and wreckage cut
  // from her shots; farther out they are the plain patches. The texture is a floor of 32 tiles; where it shows is a
  // floor of 128 tiles laid exactly over step 6's shapes, within the castle's grey area. Texture: castle_craters.py.
  // the texture is in the screen's own plane, as her shots are (48 px a tile width; the craters stay round)
  defs += pattern('hm-castle-texture', 'map/ground/castle-wreckage', 48, 1536) +
    `<pattern id="hm-castle-textured-floor" patternUnits="userSpaceOnUse" width="128" height="128">` +
    `<image href="${imageUrl('map/ground/castle-textured')}" width="128" height="128" preserveAspectRatio="none"/></pattern>` +
    `<mask id="hm-castle-textured-where" maskUnits="userSpaceOnUse" ${castleBox}><rect x="0" y="0" width="${SIDE}" height="${SIDE}" fill="url(#hm-castle-textured-floor)" transform="${grid}"/></mask>` +
    `<mask id="hm-castle-wreckage-where" maskUnits="userSpaceOnUse" ${castleBox}>${onTiles('map/ground/zone-grey-not-castle', grid)}</mask>`;   // not on the castle's own ground
  smudges += `<g class="hm-castle-wreckage" pointer-events="none" mask="url(#hm-castle-wreckage-where)"><g mask="url(#hm-castle-textured-where)">` +
    `<rect ${castleBox} fill="url(#hm-castle-texture)"/></g></g>`;
  const layered = GROUND.markup(grid, area);
  return `<defs>${defs}${layered.defs}</defs>` + body + layered.body + smudges;
}
