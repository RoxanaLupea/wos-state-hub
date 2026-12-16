// Pictures of every Hive map object in every state, drawn by the real classes in src/ui/map-objects.ts on the map's
// ice ground, for her to check (16 Dec). Built and shot by map-objects-gallery.py. Each sheet: one row per object,
// one column per state; a tile is 260 phone pixels across, as in her video
// of the game; the first sheets set the game's frames beside ours at the same size.
import {
  type MapObject, type State, type Zoom, type Tile, Building, Territory, NoPorting, City, MapGrid, PICTURES, TILE_WIDTH, at
} from '../../src/ui/map-objects.ts';
import { imageUrl } from '../../src/ui/event-icon.ts';

// The game's colours in her video: our blue (the dashes at 9 s), the purple and yellow alliances' lines (36 s).
const OURS = '#28B8FA', PURPLE = '#7B41EF', YELLOW = '#DEC919';
const COLOURS: Record<string, string> = { dvl: OURS, 'dvl-academy': OURS, gal: PURPLE, other: YELLOW };
const colourOf = (owner?: string) => COLOURS[owner ?? ''] ?? '#8C96A8';
// The game's size: a tile 260 phone pixels across, shown on her phone at 2.8125 phone pixels a CSS pixel.
const TILE_PIXELS = 260 / 2.8125;
let UNIT = TILE_PIXELS / TILE_WIDTH;

// The ground: her ice field, one copy about 10 tiles across, as the map draws it.
const GROUND_W = 1190 / 115 * TILE_WIDTH, GROUND_H = GROUND_W * 2576 / 1190;
// Each picture has its own ground pattern, so hiding one never takes the ground from the others.
let grounds = 0;
const ground = (id: string) => `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${GROUND_W}" height="${GROUND_H}">` +
  `<image href="${imageUrl('map/ice-field')}" width="${GROUND_W}" height="${GROUND_H}" preserveAspectRatio="none"/></pattern></defs>`;

interface Scene { objects: { object: MapObject; state: State; blocked?: Tile[] }[]; centre: Tile; tilesAcross: number; tilesUp: number; zoom: Zoom; rise?: number; ground?: string; time?: number }

function sceneSvg(scene: Scene): string {
  const [cx, cy] = at(scene.centre.x, scene.centre.y);
  const width = scene.tilesAcross * TILE_WIDTH, height = scene.tilesUp;
  const x = cx - width / 2, y = cy - height * 0.52 - (scene.rise ?? 0);
  // The map first: it decides which alliance holds each tile, which the borders follow.
  const territory = new MapGrid(scene.objects.filter(one => !one.state.startsWith('placing')).map(one => one.object)).territoryMarkup(scene.zoom, colourOf,
    scene.objects.find(one => one.state === 'selected')?.object);
  const drawn = scene.objects.map(one => ({ ...one.object.draw(one.state, scene.zoom, colourOf, one.blocked),
    depth: at(one.object.x + one.object.size / 2, one.object.y + one.object.size / 2)[1], ghost: one.state.startsWith('placing') }));
  // Areas under everything; then marks; then pictures from the back to the front, the one being placed on top.
  const pictures = drawn.slice().sort((a, b) => (+a.ghost - +b.ghost) || a.depth - b.depth);
  const groundId = `ice-${++grounds}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" data-time="${scene.time ?? 0.3}" width="${(width * UNIT).toFixed(0)}" height="${(height * UNIT).toFixed(0)}"` +
    ` viewBox="${x} ${y} ${width} ${height}">${ground(groundId)}<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${scene.ground ?? `url(#${groundId})`}"/>` +
    territory + drawn.map(one => one.area).join('') + pictures.map(one => one.mark + one.picture).join('') + '</svg>';
}

const STATES: { state: State; label: string }[] = [
  { state: 'onMap', label: 'On the map' }, { state: 'hover', label: 'Hover' }, { state: 'selected', label: 'Selected' },
  { state: 'placingFits', label: 'Placing, fits' }, { state: 'placingBlocked', label: 'Placing, does not fit' }
];

// One object in one state. Placing where it does not fit: it is dragged over a coal mine already on the map, so the
// tile it shares turns red (a facility never shows red: she places and locks them).
function cell(make: (x: number, y: number) => MapObject, state: State, span: number, up: number, rise = 0, zoom: Zoom = 'near'): string {
  const object = make(100, 100);
  const objects: Scene['objects'] = [];
  let blocked: Tile[] | undefined;
  if (state === 'placingBlocked') {
    const coal = new Building('alliance-coal-mine', object.x + object.size - 1, object.y + object.size - 1, 2, PICTURES['alliance-coal-mine'], undefined, false, 'all', false);
    objects.push({ object: coal, state: 'onMap' });
    blocked = object.tiles().filter(tile => coal.blocks(tile));
  }
  objects.push({ object, state, blocked });
  // A banner's territory counts only when it reaches its alliance's HQ: one stands out of sight to the left.
  if (object instanceof Territory && object.kind === 'banner') objects.push({ object: new Territory('hq', object.x - 12, object.y, object.owner ?? '', PICTURES.hq, 'tundra'), state: 'onMap' });
  return sceneSvg({ objects, centre: { x: object.x + object.size / 2, y: object.y + object.size / 2 }, tilesAcross: span, tilesUp: up, zoom, rise });
}

interface Row { name: string; make: (x: number, y: number) => MapObject; states?: State[] }
function sheet(title: string, rows: Row[], span: number, up: number, rise = 0): string {
  const used = STATES.filter(one => rows.some(row => (row.states ?? STATES.map(s => s.state)).includes(one.state)));
  const head = `<tr><th></th>${used.map(one => `<th>${one.label}</th>`).join('')}</tr>`;
  const body = rows.map(row => `<tr><th class="name">${row.name}</th>` + used.map(one =>
    `<td>${(row.states ?? STATES.map(s => s.state)).includes(one.state) ? cell(row.make, one.state, span, up, rise) : ''}</td>`).join('') + '</tr>').join('');
  return `<section data-sheet="${title}"><h2>${title}</h2><table>${head}${body}</table></section>`;
}

const building = (kind: string, size: number, locked = false) => (x: number, y: number) =>
  new Building(kind, x, y, size, PICTURES[kind], 'dvl', locked, 'all', false);
const banner = (picture: string, owner: string) => (x: number, y: number) => new Territory('banner', x + 1, y + 1, owner, PICTURES[picture]);
const hq = (x: number, y: number) => new Territory('hq', x, y, 'dvl', PICTURES.hq, 'tundra');
const facility = (level: number) => (x: number, y: number) =>
  new NoPorting(`facility-${level}`, x, y, 3, 6, PICTURES[`facility-${level}`], 'dvl', level, 'Construction');
const city = (picture: string, owner: string, globe = 0) => (x: number, y: number) => {
  const one = new City('p', 'City', x, y, owner, PICTURES[picture]);
  one.globeLevel = globe;
  return one;
};
const fromGame = (kind: string, picture: string, size: number) => (x: number, y: number) =>
  new NoPorting(kind, x, y, size, 0, PICTURES[picture], undefined);
const notPlaced: State[] = ['onMap', 'hover', 'selected'];

const sheets = [
  sheet('Banners', [{ name: 'DVL banner', make: banner('banner-dvl-yellow', 'dvl') }, { name: 'DVL academy banner', make: banner('banner-dvl-red', 'dvl-academy') },
    { name: 'GAL banner (another alliance)', make: banner('banner-gal', 'gal') }], 9.5, 8.6),
  sheet('Alliance HQ and bear trap', [{ name: 'Alliance HQ', make: hq }, { name: 'Bear trap', make: building('bear-trap', 3) }], 6.5, 4.6),
  sheet('Alliance resources', [{ name: 'Coal mine', make: building('alliance-coal-mine', 2) }, { name: 'Woodmill', make: building('alliance-woodmill', 2) },
    { name: 'Farm', make: building('alliance-farm', 2) }, { name: 'Iron mine', make: building('alliance-iron-mine', 2) }], 4.2, 3.2),
  sheet('Facilities (locked)', [1, 2, 3, 4].map(level => ({ name: `Facility Lv. ${level}`, make: facility(level),
    states: ['onMap', 'hover', 'selected', 'placingFits'] as State[] })), 6.5, 4.6),
  sheet('Cities', [{ name: 'Our city', make: city('castle-ally', 'dvl') }, { name: 'Another alliance\'s city', make: city('castle-other', 'gal') },
    { name: 'Our city with a globe, Lv. III', make: city('castle-ally', 'dvl', 3) }], 10, 6),
  sheet('Fortress and stronghold', [{ name: 'Fortress', make: building('fortress', 6) }, { name: 'Stronghold', make: building('stronghold', 6) }], 8, 8.6, 1.2),
  sheet('Sunfire Castle and a turret', [{ name: 'Sunfire Castle', make: fromGame('castle', 'sunfire-castle', 6), states: notPlaced },
    { name: 'Turret', make: fromGame('turret', 'turret', 2), states: notPlaced }], 9, 10.5, 1.6)
];

// Territory as the game shows it: our HQ and banners blue, a purple and a yellow alliance next to us, zoomed in (a band
// along the edge) and zoomed out (even, each square with its own line). The yellow alliance's banners use GAL's picture:
// the site has banner pictures only for DVL, its academy and GAL.
function territoryScene(zoom: Zoom, across: number, up: number, scale: number): string {
  const objects: Scene['objects'] = [
    { object: new Territory('hq', 100, 100, 'dvl', PICTURES.hq, 'tundra'), state: 'onMap' },
    { object: new Territory('banner', 109, 101, 'dvl', PICTURES['banner-dvl-yellow']), state: 'onMap' },
    { object: new Territory('banner', 101, 109, 'dvl', PICTURES['banner-dvl-yellow']), state: 'onMap' },
    { object: new Territory('banner', 116, 101, 'gal', PICTURES['banner-gal']), state: 'onMap' },
    { object: new Territory('banner', 116, 108, 'gal', PICTURES['banner-gal']), state: 'onMap' },
    { object: new Territory('banner', 113, 115, 'gal', PICTURES['banner-gal']), state: 'onMap' },
    { object: new Territory('banner', 101, 117, 'other', PICTURES['banner-gal']), state: 'onMap' },
    { object: new Territory('banner', 95, 120, 'other', PICTURES['banner-gal']), state: 'onMap' },
    { object: new Territory('hq', 121, 104, 'gal', PICTURES.hq, 'tundra'), state: 'onMap' },
    { object: new Territory('hq', 90, 126, 'other', PICTURES.hq, 'tundra'), state: 'onMap' },
    { object: new Building('bear-trap', 96, 104, 3, PICTURES['bear-trap'], 'dvl', false, 'now', false), state: 'onMap' },
    { object: new Building('alliance-coal-mine', 106, 96, 2, PICTURES['alliance-coal-mine'], 'dvl', false, 'all', false), state: 'onMap' }
  ];
  // Each alliance's territory once, as the map has it (overlapping tiles to the first); every square's own line zoomed out.
  const svg = sceneSvg({ objects: objects.map(one => ({ ...one, object: one.object })), centre: { x: 108, y: 108 }, tilesAcross: across, tilesUp: up, zoom });
  return `<div style="zoom:${scale}">${svg}</div>`;
}

// The game beside ours: her frame cut around the object, and ours drawn at the same tile size on the game's ground
// colour there, the ring stopped at the frame's moment (measured from how far the ring is from the line).
interface Compare { title: string; frame: string; frameWidth: number; centreX: number; centreY: number; tile: number; across: number; up: number;
  ground: string; time: number; objects: Scene['objects']; centre: Tile; zoom?: Zoom }
function compare(one: Compare): string {
  const keep = UNIT;
  UNIT = one.tile / 2.8125 / TILE_WIDTH;
  const width = one.across * one.tile, height = one.up * one.tile / TILE_WIDTH;
  const ours = sceneSvg({ objects: one.objects, centre: one.centre, tilesAcross: one.across, tilesUp: one.up, zoom: one.zoom ?? 'near', ground: one.ground, time: one.time });
  UNIT = keep;
  const cut = `<div class="cut" style="width:${width / 2.8125}px;height:${height / 2.8125}px;background:url(game/${one.frame}) ` +
    `${-(one.centreX - width / 2) / 2.8125}px ${-(one.centreY - height * 0.52) / 2.8125}px / ${one.frameWidth / 2.8125}px auto no-repeat"></div>`;
  return `<section data-sheet="Game and ours - ${one.title}"><h2>${one.title}: the game, then ours</h2><div class="pair">${cut}${ours}</div></section>`;
}
const hq3 = (owner: string) => new Territory('hq', 100, 100, owner, PICTURES.hq, 'tundra');
const compares: Compare[] = [
  { title: 'Selected HQ', frame: 'full-second-33-selected-hq.jpg', frameWidth: 1080, centreX: 581.5, centreY: 1439, tile: 265, across: 3.6, up: 3.6,
    ground: 'rgb(218,214,217)', time: 0.55, objects: [{ object: hq3('other'), state: 'selected' }], centre: { x: 101.5, y: 101.5 } },
  { title: 'Selected city', frame: 'full-second-2-selected-city.jpg', frameWidth: 1080, centreX: 639, centreY: 1468, tile: 264, across: 3, up: 3.2,
    ground: 'rgb(179,186,214)', time: 0.39, objects: [{ object: new City('p', 'City', 100, 100, 'gal', PICTURES['castle-other']), state: 'selected' }], centre: { x: 101, y: 101 } },
  { title: 'Selected iron mine', frame: 'full-second-30-selected-iron-mine.jpg', frameWidth: 1080, centreX: 540, centreY: 1262.5, tile: 265, across: 2.9, up: 2.7,
    ground: 'rgb(217,220,239)', time: 0.27, objects: [{ object: new Building('alliance-iron-mine', 100, 100, 2, PICTURES['alliance-iron-mine'], 'other', false, 'all', false), state: 'selected' }], centre: { x: 101, y: 101 } },
  { title: 'Selected coal mine', frame: 'full-second-18-selected-coal-mine.jpg', frameWidth: 1080, centreX: 906, centreY: 1555, tile: 259, across: 2.6, up: 2.8,
    ground: 'rgb(158,167,198)', time: 0.59, objects: [{ object: new Building('alliance-coal-mine', 100, 100, 2, PICTURES['alliance-coal-mine'], 'dvl', false, 'all', false), state: 'selected' }], centre: { x: 101, y: 101 } },
  { title: 'Selected banner', frame: 'full-second-9-selected-banner-and-its-territory.jpg', frameWidth: 1080, centreX: 565, centreY: 932, tile: 290, across: 2.4, up: 2.8,
    ground: 'rgb(209,223,224)', time: 0.48, objects: [{ object: new Territory('banner', 100, 100, 'dvl', PICTURES['banner-dvl-yellow']), state: 'selected' }], centre: { x: 100.5, y: 100.5 } },
  // For the moving comparison: the city at the size of her 10-frames-a-second cut (tenth-*.jpg), drawn large enough
  // to cut the same piece out of it.
  { title: 'Selected city moving', frame: 'tenth-09.jpg', frameWidth: 760, centreX: 398, centreY: 469, tile: 253, across: 3.2, up: 5.2,
    ground: 'rgb(179,186,214)', time: 0, objects: [{ object: new City('p', 'City', 100, 100, 'gal', PICTURES['castle-other']), state: 'selected' }], centre: { x: 101, y: 101 } },
  // Territory zoomed in: the yellow alliance's top corner and the purple alliance's bottom corner, where they meet; the
  // yellow HQ is selected (her frame 33 just before), so its square has the dotted border.
  { title: 'Territory zoomed in', frame: 'full-second-36-territory-zoomed-in.jpg', frameWidth: 1080, centreX: 360, centreY: 1210, tile: 265, across: 2.7, up: 3.4,
    ground: 'rgb(217,219,240)', time: 0, centre: { x: 115, y: 114 }, objects: [
      { object: new Territory('hq', 106, 106, 'other', PICTURES.hq, 'tundra'), state: 'selected' },
      { object: new Territory('hq', 121, 120, 'gal', PICTURES.hq, 'tundra'), state: 'onMap' }] },
  // Zoomed out: the yellow alliance's HQ square, its left corner.
  { title: 'Territory zoomed out', frame: 'full-second-26-territory-zoomed-out.jpg', frameWidth: 1080, centreX: 330, centreY: 1000, tile: 31.3, across: 20, up: 24,
    ground: 'rgb(217,219,240)', time: 0, centre: { x: 104, y: 115 }, zoom: 'far', objects: [
      { object: new Territory('hq', 106, 106, 'other', PICTURES.hq, 'tundra'), state: 'onMap' }] }
];

// Two alliances side by side (her, 16 Dec 12:51): where their squares overlap the tile is the one placed first's (here
// GAL's), and the other's territory and border go round it; squares of one alliance just overlap.
function meeting(state: State, selected: 'dvl' | 'gal' | 'own' | null, zoom: Zoom): string {
  const dvlHq = new Territory('hq', 100, 100, 'dvl', PICTURES.hq, 'tundra');
  const dvlBanner = new Territory('banner', 110, 102, 'dvl', PICTURES['banner-dvl-yellow']);
  const dvlBanner2 = new Territory('banner', 104, 110, 'dvl', PICTURES['banner-dvl-yellow']);
  const galHq = new Territory('hq', 122, 98, 'gal', PICTURES.hq, 'tundra');
  const galBanner = new Territory('banner', 116, 105, 'gal', PICTURES['banner-gal']);
  for (const one of [galHq, galBanner]) one.placedAt = -1;   // GAL's were placed first
  const pick = selected === 'dvl' ? dvlBanner : selected === 'gal' ? galBanner : selected === 'own' ? dvlBanner2 : undefined;
  const objects = [dvlHq, dvlBanner, dvlBanner2, galHq, galBanner].map(object => ({ object, state: object === pick ? state : 'onMap' as State }));
  return sceneSvg({ objects, centre: { x: 111, y: 106 }, tilesAcross: zoom === 'far' ? 30 : 17, tilesUp: zoom === 'far' ? 16 : 10, zoom });
}
const meetings = `<section data-sheet="Two alliances meeting"><h2>Two alliances meeting: GAL's banner, placed first, holds the overlap</h2><table>` +
  `<tr><th>On the map</th><th>Our banner selected (GAL holds part of its square)</th><th>Our other banner selected (overlaps only our own)</th><th>GAL's banner selected</th></tr>` +
  `<tr><td>${meeting('onMap', null, 'near')}</td><td>${meeting('selected', 'dvl', 'near')}</td><td>${meeting('selected', 'own', 'near')}</td><td>${meeting('selected', 'gal', 'near')}</td></tr>` +
  `<tr><td colspan="4"><div style="zoom:0.5">${meeting('onMap', null, 'far')}</div> Zoomed out</td></tr></table></section>`;

const style = `body{margin:0;background:#1B2030;font-family:Roboto,sans-serif;color:#E8ECF6}section{padding:16px;display:inline-block}
h2{margin:0 0 8px;font-size:20px}table{border-spacing:8px}th{font-weight:500;font-size:15px;text-align:left}th.name{width:120px;vertical-align:middle}
td svg{display:block;border-radius:6px}.pair{display:flex;gap:12px}.cut{border-radius:6px}`;
document.head.insertAdjacentHTML('beforeend', `<style>${style}</style>`);
document.body.innerHTML = compares.map(compare).join('') + meetings + sheets.join('') +
  `<section data-sheet="Territory zoomed in"><h2>Territory zoomed in</h2>${territoryScene('near', 22, 15, 0.67)}</section>` +
  `<section data-sheet="Territory zoomed out"><h2>Territory zoomed out</h2>${territoryScene('far', 44, 30, 0.25)}</section>`;
