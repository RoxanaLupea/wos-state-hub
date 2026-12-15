// The Hive map (her, 15 Dec 13:15-13:43, notes/pages/map.md): the whole state, 1200 by 1200 tiles, drawn as the game
// draws it, a diamond with tile 0,0 at the bottom point and the tiles at the game's angle (1.56 wide to 1 high). It
// moves like any map (map-pan-zoom.ts) and opens on the alliance's area: where most of its members' cities are. For
// now it shows the current positions from the game data; the elements at the side (HQ, banners, traps, cities, water,
// mountains, mills) are dragged onto it once their places can be saved.
import './hive-map.css';
import { escapeForPage } from './escape.ts';
import { TILE_WIDTH_TO_HEIGHT } from './battle-map.ts';
import { startMapView } from './map-pan-zoom.ts';
import { imageUrl } from './event-icon.ts';

export interface MapCity { id: string; name: string; tag: string; x: number; y: number }

const SIDE = 1200;
const HALF_WIDTH = TILE_WIDTH_TO_HEIGHT / 2, HALF_HEIGHT = 0.5;
// A tile's corner on the drawing: x to the upper right, y to the upper left.
const at = (x: number, y: number) => [(x - y) * HALF_WIDTH, -(x + y) * HALF_HEIGHT];
const corners = (x: number, y: number, size: number) =>
  [at(x, y), at(x + size, y), at(x + size, y + size), at(x, y + size)].map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`).join(' ');
const MAP_KEY = 'hive-map';
// One copy of her ice field (1190 x 2576): in her screenshots at the same size a tile is about 115 pixels across.
const GROUND_W = +(1190 / 115 * TILE_WIDTH_TO_HEIGHT).toFixed(3), GROUND_H = +(GROUND_W * 2576 / 1190).toFixed(3);
const BASE = { x: -SIDE * HALF_WIDTH, y: -SIDE, width: SIDE * TILE_WIDTH_TO_HEIGHT, height: SIDE };

// The elements to place: her pictures (public/images/map, 15 Dec), each with its size in tiles where she gave it.
// Banners belong to an alliance; one is shown per alliance she sent a banner for.
interface MapElement { id: string; picture: string; label: string; size?: number }
const ELEMENT_GROUPS: [string, MapElement[]][] = [
  ['Banners', [
    { id: 'banner-dvl-yellow', picture: 'map/banner-dvl-yellow', label: 'DVL', size: 1 },
    { id: 'banner-dvl-red', picture: 'map/banner-dvl-red', label: 'dvl', size: 1 },
    { id: 'banner-gal', picture: 'map/banner-gal', label: 'GAL', size: 1 }
  ]],
  ['Alliance resources', [
    { id: 'alliance-coal-mine', picture: 'map/alliance-coal-mine', label: 'Coal', size: 2 },
    { id: 'alliance-woodmill', picture: 'map/alliance-woodmill', label: 'Wood', size: 2 },
    { id: 'alliance-farm', picture: 'map/alliance-farm', label: 'Food', size: 2 },
    { id: 'alliance-iron-mine', picture: 'map/alliance-iron-mine', label: 'Iron', size: 2 }
  ]],
  ['Facilities', [1, 2, 3, 4].map(level => ({ id: `facility-${level}`, picture: `map/facility-${level}`, label: `Lv. ${level}`, size: 3 }))],
  ['Forts', [
    { id: 'fortress', picture: 'map/fortress', label: 'Fortress' },
    { id: 'stronghold', picture: 'map/stronghold', label: 'Stronghold' }
  ]]
];

// Sunfire Castle as the game has it (her screenshots, 15 Dec 15:19; bottom corners): the castle at X:597 Y:597, the
// Southwing Turret at X:594 Y:594, the red zone (Relic) from X:586 Y:586, the grey area (Ruins) out to X:554 Y:554,
// where it fades into the lighter ground. All of it centred on the state's middle, so the other turrets and the far
// corners mirror these.
const CASTLE = { x: 597, y: 597, size: 6 };
// Turrets are 2x2 (her, 15:22); the others mirror the Southwing Turret around the middle.
const TURRET_SIZE = 2;
const TURRETS = [[594, 594], [594, 604], [604, 594], [604, 604]];
const CASTLE_SQUARE = { x: 594, y: 594, size: 12 };
const RED_ZONE = { x: 586, y: 586, size: 28 };
const RUINS = { x: 554, y: 554, size: 92 };
// A picture standing on its footprint as on the castle map: its base fits the footprint's diamond, centred on it.
function standing(x: number, y: number, size: number, picture: string, heightToWidth: number, fit: number): { depth: number; markup: string } {
  const [middleX, middleY] = at(x + size / 2, y + size / 2);
  const width = size * TILE_WIDTH_TO_HEIGHT * fit, height = width * heightToWidth;
  const bottom = middleY + width / TILE_WIDTH_TO_HEIGHT / 2;
  return { depth: middleY, markup: `<image href="${imageUrl(picture)}" x="${(middleX - width / 2).toFixed(2)}" y="${(bottom - height).toFixed(2)}"` +
    ` width="${width.toFixed(2)}" height="${height.toFixed(2)}" pointer-events="none"/>` };
}
function castleMarkup(): string {
  const buildings = TURRETS.map(([x, y]) => standing(x, y, TURRET_SIZE, 'map/turret', 640 / 553, 0.9));
  buildings.push(standing(CASTLE.x, CASTLE.y, CASTLE.size, 'map/sunfire-castle', 1024 / 991, 0.9));
  // From the back (top of the map) to the front, so the nearer ones stand in front.
  // The grey area darkens the ground and fades out at its edge; the red zone is red over it with a hard edge; the
  // square between the turrets is the darkest.
  return `<defs><filter id="hm-fade" x="-0.1" y="-0.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="2.5"/></filter></defs>` +
    `<polygon class="hm-ruins" points="${corners(RUINS.x, RUINS.y, RUINS.size)}" filter="url(#hm-fade)"/>` +
    // The red zone is the ring around the castle's square, not the square itself (her, 15:23).
    `<path class="hm-red-zone" fill-rule="evenodd" d="M${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}Z M${corners(CASTLE_SQUARE.x, CASTLE_SQUARE.y, CASTLE_SQUARE.size)}Z"/>` +
    `<polygon class="hm-red-edge" points="${corners(RED_ZONE.x, RED_ZONE.y, RED_ZONE.size)}"/>` +
    `<polygon class="hm-castle-ground" points="${corners(CASTLE_SQUARE.x, CASTLE_SQUARE.y, CASTLE_SQUARE.size)}"/>` +
    buildings.sort((a, b) => a.depth - b.depth).map(one => one.markup).join('');
}

// The middle of an alliance's members (the median of their x and of their y), so a few far cities do not pull it.
function middleOf(cities: MapCity[]): [number, number] {
  const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  return [middle(cities.map(one => one.x)), middle(cities.map(one => one.y))];
}

export function hiveMapPage(cities: MapCity[] | null, ourTag: string, colourOf: (tag: string) => string): string {
  if (!cities) return '<div class="work-page hive-page"><p class="empty">Reading the state\'s cities.</p></div>';
  const byTag = new Map<string, MapCity[]>();
  // Tags as the game writes them: DVL and dvl are two alliances.
  for (const city of cities) byTag.set(city.tag, [...(byTag.get(city.tag) ?? []), city]);
  // Opens on the alliance's area, about 70 tiles across.
  // The view is kept per alliance, started once its tag is known.
  const mapKey = MAP_KEY + '|' + ourTag;
  const ours = ourTag ? byTag.get(ourTag) : undefined;
  if (ours?.length) {
    const [x, y] = middleOf(ours);
    const [middleX, middleY] = at(x + 1, y + 1);
    const width = 70 * TILE_WIDTH_TO_HEIGHT, height = width * BASE.height / BASE.width;
    startMapView(mapKey, { x: middleX - width / 2, y: middleY - height / 2, width, height });
  }
  const cityShapes = cities.map(city => `<polygon class="hm-city" points="${corners(city.x, city.y, 2)}" style="--tag-colour: ${colourOf(city.tag)}">` +
    `<title>${escapeForPage(city.tag ? `[${city.tag}]` : '')}${escapeForPage(city.name)} · X:${city.x} Y:${city.y}</title></polygon>`).join('');
  // Zoomed out, the alliances' names where most of their members are (her: "we should see names, not the castles").
  const names = Array.from(byTag.entries()).filter(([tag, members]) => tag && members.length >= 3).map(([tag, members]) => {
    const [x, y] = middleOf(members);
    const [a, b] = at(x + 1, y + 1);
    return `<text class="hm-name" x="${a.toFixed(1)}" y="${b.toFixed(1)}" style="--tag-colour: ${colourOf(tag)}">${escapeForPage(tag)}</text>`;
  }).join('');
  const map = `<svg class="hm-map" data-pan-key="${escapeForPage(mapKey)}" data-most-zoom="150" data-base-view="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}"` +
    ` viewBox="${BASE.x} ${BASE.y} ${BASE.width} ${BASE.height}" role="img" aria-label="State map">` +
    // Her ice field (15 Dec 15:02) over the whole state, about the game's size: one copy about 10 tiles across. Her
    // picture's edges did not join, so ice-field.webp is her picture blended with itself shifted by half (edges from its
    // middle), which repeats without seams; each copy overlaps the next a little so no hairline shows between them.
    `<defs><pattern id="hm-ground" patternUnits="userSpaceOnUse" width="${GROUND_W}" height="${GROUND_H}">` +
    `<image href="${imageUrl('map/ice-field')}" width="${GROUND_W + 0.05}" height="${GROUND_H + 0.05}" preserveAspectRatio="none"/></pattern></defs>` +
    `<polygon class="hm-ground" points="${corners(0, 0, SIDE)}" fill="url(#hm-ground)"/>` +
    `<polygon class="hm-state" points="${corners(0, 0, SIDE)}"/>` +
    // The tiles' lines, only noticed when zoomed in: one line every tile along both edges of the diamond.
    `<defs><pattern id="hm-tiles" patternUnits="userSpaceOnUse" width="1" height="1"><path d="M1 0 L0 0 L0 1" class="hm-tile"/></pattern></defs>` +
    `<polygon points="0,0 ${SIDE},0 ${SIDE},${SIDE} 0,${SIDE}" fill="url(#hm-tiles)" transform="matrix(${HALF_WIDTH} ${-HALF_HEIGHT} ${-HALF_WIDTH} ${-HALF_HEIGHT} 0 0)"/>` +
    castleMarkup() + cityShapes + names + '</svg>';
  const panel = '<aside class="hm-elements"><h3 class="part-title">Elements</h3>' +
    ELEMENT_GROUPS.map(([group, elements]) => `<div class="hm-group"><h4>${escapeForPage(group)}</h4><div class="hm-group-items">` +
      elements.map(one => `<button type="button" class="hm-element" data-element="${one.id}" title="${escapeForPage(one.label)}${one.size ? ` · ${one.size}×${one.size}` : ''}">` +
        `<img src="${imageUrl(one.picture)}" alt="" draggable="false"><small>${escapeForPage(one.label)}</small></button>`).join('') +
      '</div></div>').join('') +
    '</aside>';
  return `<div class="work-page hive-page"><div class="hm-card">${map}</div>${panel}</div>`;
}
