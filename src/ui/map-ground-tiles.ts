// The Hive map's far and middle ground as finished pictures (her, 23 Dec 15:17: the SVG only makes the pictures, the
// site shows pictures). Each step's layer, with its Fertile smudges, was drawn once from the site's own SVG
// (tools/images/ground/bake_ground_tiles.py, main branch) and saved as squares of the map; the map shows only the
// squares on and around the screen. The zones a zoom hides (ruins, grey, castle) are their own see-through squares,
// so hive-map.css hides them at the same zooms as before. map-ground-tiles.json: each set's square size in map units,
// where the squares start, and which exist.
import { imageUrl } from './event-icon.ts';
import TILE_INDEX from './map-ground-tiles.json';

interface SetIndex { size: number; left: number; top: number; squares: string[] }
interface Box { x: number; y: number; width: number; height: number }

// One set of squares: a step's ground, or one zone's part of it.
class GroundTileSet {
  private readonly have: Set<string>;

  constructor(readonly name: string, private readonly index: SetIndex) {
    this.have = new Set(index.squares);
  }

  // The squares a box touches, by name, each with its picture's place.
  squaresIn(box: Box): Map<string, string> {
    const { size, left, top } = this.index;
    const fromCol = Math.max(0, Math.floor((box.x - left) / size)), toCol = Math.floor((box.x + box.width - left) / size);
    const fromRow = Math.max(0, Math.floor((box.y - top) / size)), toRow = Math.floor((box.y + box.height - top) / size);
    const found = new Map<string, string>();
    // each square a picture's pixel bigger on the right and below, so no hairline shows between squares
    const drawn = (size * 513 / 512).toFixed(4);
    for (let col = fromCol; col <= toCol; col++) for (let row = fromRow; row <= toRow; row++) {
      const square = `${col}_${row}`;
      if (!this.have.has(square)) continue;
      found.set(`${this.name}/${square}`, `<image href="${imageUrl(`map/ground/tiles/${this.name}/${square}`)}" ` +
        `x="${(left + col * size).toFixed(4)}" y="${(top + row * size).toFixed(4)}" width="${drawn}" height="${drawn}" preserveAspectRatio="none"/>`);
    }
    return found;
  }
}

// A step's ground: its own squares, then each zone's over them in that zone's class.
export class GroundStepTiles {
  private readonly base: GroundTileSet;
  private readonly zones: [string, GroundTileSet][];

  constructor(readonly step: number) {
    const index = TILE_INDEX as Record<string, SetIndex>;
    this.base = new GroundTileSet(`s${step}`, index[`s${step}`]);
    this.zones = Object.keys(index).filter(name => name.startsWith(`s${step}-`))
      .map(name => [name.slice(`s${step}-`.length), new GroundTileSet(name, index[name])]);
  }

  // The empty groups the map fills (showGroundTiles below).
  markup(): string {
    return `<g class="hm-gl-tiles" data-tile-set="s${this.step}"></g>` +
      this.zones.map(([zone, set]) => `<g class="hm-gz-${zone}"><g class="hm-gl-tiles" data-tile-set="${set.name}"></g></g>`).join('');
  }

  setNamed(name: string): GroundTileSet | undefined {
    return name === this.base.name ? this.base : this.zones.find(([, set]) => set.name === name)?.[1];
  }
}

const STEPS = new Map<string, GroundStepTiles>();
export function groundStep(step: number): GroundStepTiles {
  const key = `s${step}`;
  if (!STEPS.has(key)) STEPS.set(key, new GroundStepTiles(step));
  return STEPS.get(key)!;
}

// The pictures each group shows now, so a move only adds and takes away what changed.
const shown = new WeakMap<Element, Map<string, Element>>();

// Whether a step's layer shows at the map's zoom, by the classes map-pan-zoom.ts sets (as hive-map.css shows .gl-N):
// layer 1 always, a farther one once it fades in, none once the one past it is full or a close layer covers them all.
function stepShown(map: SVGSVGElement, step: number): boolean {
  const has = (name: string) => map.classList.contains(name);
  if (!has('gl-7-on') && !has('gl-7-full')) return false;
  if (step > 1 && !has(`gl-${step}-on`) && !has(`gl-${step}-full`)) return false;
  return !has(`gl-${step + 1}-full`);
}

// Fills the map's ground groups with the squares on the screen and half a screen round it; squares far off are taken
// away. A step its zoom hides is left as it is, so nothing is downloaded for it.
export function showGroundTiles(map: SVGSVGElement, view: Box): void {
  const box = { x: view.x - view.width / 2, y: view.y - view.height / 2, width: view.width * 2, height: view.height * 2 };
  map.querySelectorAll<SVGGElement>('.hm-gl-tiles[data-tile-set]').forEach(group => {
    const name = group.dataset.tileSet!;
    if (!stepShown(map, Number(name.slice(1).split('-')[0]))) return;
    const set = groupSet(name);
    if (!set) return;
    const wanted = set.squaresIn(box);
    const now = shown.get(group) ?? new Map<string, Element>();
    shown.set(group, now);
    for (const [square, element] of Array.from(now)) if (!wanted.has(square)) { element.remove(); now.delete(square); }
    const added = Array.from(wanted).filter(([square]) => !now.has(square));
    if (!added.length) return;
    const holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    holder.innerHTML = added.map(([, picture]) => picture).join('');
    Array.from(holder.children).forEach((element, i) => { now.set(added[i][0], element); group.appendChild(element); });
  });
}

function groupSet(name: string): GroundTileSet | undefined {
  const step = Number(name.slice(1).split('-')[0]);
  return groundStep(step).setNamed(name);
}
