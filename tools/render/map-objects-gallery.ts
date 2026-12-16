// Pictures of every Hive map object in every state, drawn by the real classes in src/ui/map-objects.ts on the map's
// ice ground, for her to check (16 Dec). Built and shot by map-objects-gallery.py. Each sheet: one row per object,
// one column per state; a tile is 150 pixels across, as close as her phone shows the game.
import {
  type MapObject, type State, type Zoom, type Tile, Building, Territory, NoPorting, City, MapGrid, PICTURES, TILE_WIDTH, at
} from '../../src/ui/map-objects.ts';
import { imageUrl } from '../../src/ui/event-icon.ts';

const OURS = '#4FA3FF', PURPLE = '#8E5CFF', YELLOW = '#F0C419';
const COLOURS: Record<string, string> = { dvl: OURS, 'dvl-academy': OURS, gal: PURPLE, other: YELLOW };
const colourOf = (owner?: string) => COLOURS[owner ?? ''] ?? '#8C96A8';
const TILE_PIXELS = 150;
const UNIT = TILE_PIXELS / TILE_WIDTH;

// The ground: her ice field, one copy about 10 tiles across, as the map draws it.
const GROUND_W = 1190 / 115 * TILE_WIDTH, GROUND_H = GROUND_W * 2576 / 1190;
// Each picture has its own ground pattern, so hiding one never takes the ground from the others.
let grounds = 0;
const ground = (id: string) => `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${GROUND_W}" height="${GROUND_H}">` +
  `<image href="${imageUrl('map/ice-field')}" width="${GROUND_W}" height="${GROUND_H}" preserveAspectRatio="none"/></pattern></defs>`;

interface Scene { objects: { object: MapObject; state: State; blocked?: Tile[] }[]; centre: Tile; tilesAcross: number; tilesUp: number; zoom: Zoom; rise?: number }

function sceneSvg(scene: Scene): string {
  const [cx, cy] = at(scene.centre.x, scene.centre.y);
  const width = scene.tilesAcross * TILE_WIDTH, height = scene.tilesUp;
  const x = cx - width / 2, y = cy - height * 0.52 - (scene.rise ?? 0);
  const drawn = scene.objects.map(one => ({ ...one.object.draw(one.state, scene.zoom, colourOf, one.blocked),
    depth: at(one.object.x + one.object.size / 2, one.object.y + one.object.size / 2)[1], ghost: one.state.startsWith('placing') }));
  const territory = new MapGrid(scene.objects.map(one => one.object)).territoryMarkup(scene.zoom, colourOf);
  // Areas under everything; then marks; then pictures from the back to the front, the one being placed on top.
  const pictures = drawn.slice().sort((a, b) => (+a.ghost - +b.ghost) || a.depth - b.depth);
  const groundId = `ice-${++grounds}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${(width * UNIT).toFixed(0)}" height="${(height * UNIT).toFixed(0)}"` +
    ` viewBox="${x} ${y} ${width} ${height}">${ground(groundId)}<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#${groundId})"/>` +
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

const style = `body{margin:0;background:#1B2030;font-family:Roboto,sans-serif;color:#E8ECF6}section{padding:16px;display:inline-block}
h2{margin:0 0 8px;font-size:20px}table{border-spacing:8px}th{font-weight:500;font-size:15px;text-align:left}th.name{width:120px;vertical-align:middle}
td svg{display:block;border-radius:6px}`;
document.head.insertAdjacentHTML('beforeend', `<style>${style}</style>`);
document.body.innerHTML = sheets.join('') +
  `<section data-sheet="Territory zoomed in"><h2>Territory zoomed in</h2>${territoryScene('near', 22, 15, 0.67)}</section>` +
  `<section data-sheet="Territory zoomed out"><h2>Territory zoomed out</h2>${territoryScene('far', 44, 30, 0.25)}</section>`;
