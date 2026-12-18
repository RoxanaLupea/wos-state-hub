// Cracks and light on a lake's ice, as the game draws them (her, 17 Dec 18:45-19:23; tools/images/lake-from-shots/
// cracks.py is the look she approved). Drawn in the browser from the lake's own shape, so they follow every lake and
// redraw when tiles are placed:
// - plates of ice split by connected cracks that run on across tile edges; bigger plates where the ice is wider
// - lines straight with a kink every so often, thin, white only on some cracks, fading but never vanishing: where a
//   line fades, a green-turquoise band stays on one side of it (depth: the crack goes down through thick ice)
// - each plate its own tone, some lighter and greener, some darker blue
// - narrow parts darker toward the banks, lighter in the middle
// - nothing on the shore itself: the pieces' own shore stays as the game drew it
// Colours were measured on her screenshots (tools/images/lake-from-shots/crack_style.json).

// The pictures are worked out in a worker, off the page, one lake at a time, so the map keeps answering while they are
// made (her, 18 Dec 06:24: the page stopped answering). The worker's code is this one function, written out whole as
// its source: it uses nothing from outside itself.
export interface LakePiecePlace { file: string; left: number; top: number; width: number; height: number; }
function crackWorker(): void {
  type Rgb = [number, number, number];
  const PLAIN: Rgb = [105, 143, 177], LINE: Rgb = [143, 175, 200], BRIGHT: Rgb = [220, 228, 236], TEAL: Rgb = [127, 165, 188];
  const NARROW: Rgb[] = [[99, 134, 174], [98, 135, 174], [101, 139, 175], [103, 141, 176], [105, 144, 177], [106, 145, 177],
    [107, 145, 178], [108, 146, 178], [107, 146, 178], [107, 145, 178], [106, 145, 177]];

  // Lengths below are in the pictures' pixels at zoom 1 (a tile is 390 high); SCALE turns them into this drawing's.
  const DRAW_PER_TILE = 260;                   // drawing pixels per tile height: enough for thin lines, quick to work out
  const K = DRAW_PER_TILE / 390;


  // A small random generator, the same numbers every time for the same lake (so the cracks do not jump on redraw).
  function randomFrom(seed: number): () => number {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // Distance from every "true" cell to the nearest "false" cell (two passes, close to round distance).
  function distanceTo(inside: Uint8Array, w: number, h: number): Float32Array {
    const far = 1e9, d = new Float32Array(w * h), a = 1, b = Math.SQRT2;
    for (let i = 0; i < w * h; i++) d[i] = inside[i] ? far : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!d[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + a); else v = Math.min(v, a);
      if (y > 0) { v = Math.min(v, d[i - w] + a); if (x > 0) v = Math.min(v, d[i - w - 1] + b); if (x < w - 1) v = Math.min(v, d[i - w + 1] + b); } else v = Math.min(v, a);
      d[i] = v;
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x; if (!d[i]) continue;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + a); else v = Math.min(v, a);
      if (y < h - 1) { v = Math.min(v, d[i + w] + a); if (x < w - 1) v = Math.min(v, d[i + w + 1] + b); if (x > 0) v = Math.min(v, d[i + w - 1] + b); } else v = Math.min(v, a);
      d[i] = v;
    }
    return d;
  }

  // The largest value within `reach` cells (a square), done along rows then columns.
  function nearbyMax(values: Float32Array, w: number, h: number, reach: number): Float32Array {
    const rows = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = 0; for (let dx = -reach; dx <= reach; dx += 3) { const xx = x + dx; if (xx >= 0 && xx < w) m = Math.max(m, values[y * w + xx]); }
      rows[y * w + x] = m;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = 0; for (let dy = -reach; dy <= reach; dy += 3) { const yy = y + dy; if (yy >= 0 && yy < h) m = Math.max(m, rows[yy * w + x]); }
      out[y * w + x] = m;
    }
    return out;
  }

  // Smooth random values: random points on a coarse grid, straight steps between them (this also gives the kinks).
  function coarseNoise(w: number, h: number, spacing: number, random: () => number): (x: number, y: number) => number {
    const gw = Math.ceil(w / spacing) + 2, gh = Math.ceil(h / spacing) + 2, grid = new Float32Array(gw * gh);
    for (let i = 0; i < grid.length; i++) grid[i] = random() * 2 - 1;
    return (x, y) => {
      const gx = x / spacing, gy = y / spacing, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
      const at = (i: number, j: number) => grid[Math.min(gh - 1, j) * gw + Math.min(gw - 1, i)];
      return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    };
  }

  // Fill gaps narrower than 2 x reach: grow the ice by reach, then shrink it back (square steps).
  function closeGaps(cells: Uint8Array, w: number, h: number, reach: number): void {
    const grow = (from: Uint8Array, value: number): Uint8Array => {
      const rows = new Uint8Array(w * h), out = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let hit = 0; for (let d = -reach; d <= reach && !hit; d++) { const xx = x + d; if (xx >= 0 && xx < w && from[y * w + xx] === value) hit = 1; }
        rows[y * w + x] = hit ? value : 1 - value;
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let hit = 0; for (let d = -reach; d <= reach && !hit; d++) { const yy = y + d; if (yy >= 0 && yy < h && rows[yy * w + x] === value) hit = 1; }
        out[y * w + x] = hit ? value : 1 - value;
      }
      return out;
    };
    const closed = grow(grow(cells, 1), 0);
    cells.set(closed);
  }

  const images = new Map<string, Promise<ImageBitmap>>();
  function loaded(url: string): Promise<ImageBitmap> {
    if (!images.has(url)) images.set(url, fetch(url).then(answer => answer.blob()).then(blob => createImageBitmap(blob)));
    return images.get(url)!;
  }
  async function make(places: LakePiecePlace[], box: { left: number; top: number; width: number; height: number }, unitsPerTile: number, whole: boolean): Promise<Blob | null> {
      const perUnit = DRAW_PER_TILE / unitsPerTile;
      const w = Math.ceil(box.width * perUnit), h = Math.ceil(box.height * perUnit);
      const canvas = new OffscreenCanvas(w, h);
      const pen = canvas.getContext('2d', { willReadFrequently: true })!;
      const pictures = await Promise.all(places.map(p => loaded(p.file)));
      places.forEach((p, i) => pen.drawImage(pictures[i], (p.left - box.left) * perUnit, (p.top - box.top) * perUnit, p.width * perUnit, p.height * perUnit));
      // far out (a small picture): the pieces only; cracks that small would only whiten the water
      if (unitsPerTile > 1) return canvas.convertToBlob({ type: 'image/png' });
      const pixels = pen.getImageData(0, 0, w, h).data;
      // the ice: where the pieces are solid and blue (the white crack lines of the pieces count as ice too)
      const ice = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) ice[i] = pixels[i * 4 + 3] > 60 && pixels[i * 4 + 2] - pixels[i * 4] > 40 ? 1 : 0;
      // close the thin gaps along tile edges, where neighbouring pieces' soft edges meet: one lake, not one per tile
      closeGaps(ice, w, h, 3);
      const shore = distanceTo(ice, w, h);
      const half = nearbyMax(shore, w, h, Math.round(100 * K));
      const random = randomFrom(Math.round(box.left * 1000) ^ Math.round(box.top * 7919));
      // plate centres, spaced by the ice's width there
      const seeds: [number, number][] = [];
      const spots: number[] = []; for (let i = 0; i < w * h; i++) if (ice[i] && shore[i] > 18 * K) spots.push(i);
      for (let n = 0; n < Math.min(spots.length, 40000); n++) {
        const i = spots[Math.floor(random() * spots.length)], x = i % w, y = (i - x) / w;
        const r = Math.min(Math.max(half[i] * 2.9, 290 * K), 1000 * K) * 0.85;
        if (seeds.every(([sx, sy]) => (sx - x) ** 2 + (sy - y) ** 2 > r * r)) seeds.push([x, y]);
      }
      if (!seeds.length) return whole ? canvas.convertToBlob({ type: 'image/png' }) : null;
      const kinkX = coarseNoise(w, h, 70 * K, random), kinkY = coarseNoise(w, h, 70 * K, random);
      const plate = new Int32Array(w * h).fill(-1);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (!ice[i]) continue;
        const px = x + kinkX(x, y) * 14 * K, py = y + kinkY(x, y) * 10 * K;
        let best = 0, bestD = Infinity;
        for (let s = 0; s < seeds.length; s++) { const d = (seeds[s][0] - px) ** 2 + (seeds[s][1] - py) ** 2; if (d < bestD) { bestD = d; best = s; } }
        plate[i] = best;
      }
      // cracks: where two plates meet, away from the shore
      const notCrack = new Uint8Array(w * h).fill(1), notLitSide = new Uint8Array(w * h).fill(1);
      const shiftX = Math.round(5 * K) || 1, shiftY = Math.round(4 * K) || 1;
      for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
        const i = y * w + x;
        if (ice[i] && shore[i] > 6 * K && plate[i] >= 0 && ((plate[i + 1] >= 0 && plate[i + 1] !== plate[i]) || (plate[i + w] >= 0 && plate[i + w] !== plate[i]))) {
          notCrack[i] = 0;
          const lx = x + shiftX, ly = y + shiftY; if (lx < w && ly < h) notLitSide[ly * w + lx] = 0;
        }
      }
      const toCrack = distanceTo(notCrack, w, h), toLitSide = distanceTo(notLitSide, w, h);
      const crispNoise = coarseNoise(w, h, 180 * K, random), widthNoise = coarseNoise(w, h, 90 * K, random);
      const tone = Array.from({ length: seeds.length }, () => random() * 2 - 1);
      const out = pen.createImageData(w, h), o = out.data;
      for (let i = 0; i < w * h; i++) {
        if (!ice[i]) continue;
        const x = i % w, y = (i - x) / w, d = shore[i];
        const inside = Math.min(Math.max((d - 26 * K) / (20 * K), 0), 1);
        if (inside <= 0) continue;
        // plain ice; in narrow parts darker at the banks, lighter in the middle
        const narrowness = Math.min(Math.max((260 * K - half[i]) / (90 * K), 0), 1);
        const along = Math.min(Math.max(d / Math.max(half[i], 1) * 10, 0), 10), lo = Math.floor(along), hi = Math.min(lo + 1, 10), t = along - lo;
        const colour = [0, 1, 2].map(c => PLAIN[c] * (1 - narrowness) + (NARROW[lo][c] * (1 - t) + NARROW[hi][c] * t) * narrowness);
        // each plate its own tone
        const plateTone = tone[plate[i] < 0 ? 0 : plate[i]];
        for (let c = 0; c < 3; c++) colour[c] += plateTone > 0 ? (TEAL[c] - PLAIN[c]) * 0.45 * plateTone : -(TEAL[c] - PLAIN[c]) * 0.25 * -plateTone;
        // the crack: how crisp here, how wide here
        const crisp = Math.min(Math.max(crispNoise(x, y) * 0.6 + 0.45, 0), 1) * Math.min(Math.max(half[i] / (260 * K), 0.55), 1);
        const depthLeft = Math.max(crisp, 0.35);
        const band = Math.exp(-toLitSide[i] / (22 * K)) * depthLeft;
        for (let c = 0; c < 3; c++) colour[c] += (TEAL[c] - PLAIN[c]) * Math.min(band * 1.3, 1.3);
        const shadow = 1 - 0.07 * Math.exp(-toCrack[i] / (2.5 * K + 0.5)) * depthLeft;
        const halfWidth = Math.max((0.9 + 1.6 * Math.min(Math.max(widthNoise(x, y) * 0.5 + 0.5, 0), 1)) * K, 0.45);
        const core = Math.min(Math.max(1 - (toCrack[i] - halfWidth) / Math.max(1.1 * K, 0.6), 0), 1) * Math.min(Math.max((crisp - 0.45) / 0.4, 0), 1) * 0.8;
        const lineColour = [0, 1, 2].map(c => LINE[c] + (BRIGHT[c] - LINE[c]) * crisp * crisp);
        for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.round(Math.min(255, (colour[c] * shadow) * (1 - core) + lineColour[c] * core));
        // never outside the pieces themselves: the picture is cut to their exact outline
        o[i * 4 + 3] = Math.round(255 * inside * (pixels[i * 4 + 3] / 255));
      }
      if (!whole) { pen.putImageData(out, 0, 0); return canvas.convertToBlob({ type: 'image/png' }); }
      // the cracks laid over the pieces still drawn on the canvas
      const cracks = new OffscreenCanvas(w, h);
      cracks.getContext('2d')!.putImageData(out, 0, 0);
      pen.drawImage(cracks, 0, 0);
      return canvas.convertToBlob({ type: 'image/png' });
  }
  const worker = self as unknown as { onmessage: (event: MessageEvent) => void; postMessage: (message: unknown) => void };
  // one lake at a time, in the order asked
  let queue = Promise.resolve();
  worker.onmessage = event => {
    const { id, places, box, unitsPerTile, whole } = event.data;
    queue = queue.then(() => make(places, box, unitsPerTile, whole).then(blob => worker.postMessage({ id, blob }), () => worker.postMessage({ id, blob: null })));
  };
}

// Two workers: the small far-out pictures never wait behind the big close-up ones (her, 19 Dec 00:03).
const workers = new Map<string, Worker>();
const waiting = new Map<number, (blob: Blob | null) => void>();
let nextId = 0;
function inWorker(places: LakePiecePlace[], box: { left: number; top: number; width: number; height: number }, unitsPerTile: number, whole: boolean): Promise<Blob | null> {
  const lane = unitsPerTile > 1 ? 'far' : 'near';
  let worker = workers.get(lane);
  if (!worker) {
    worker = new Worker(URL.createObjectURL(new Blob([`(${crackWorker.toString()})()`], { type: 'text/javascript' })));
    worker.onmessage = event => { const done = waiting.get(event.data.id); waiting.delete(event.data.id); done?.(event.data.blob); };
    workers.set(lane, worker);
  }
  const id = nextId++;
  // the worker reads the pictures by their full address
  const absolute = places.map(p => ({ ...p, file: new URL(p.file, location.href).href }));
  return new Promise(done => { waiting.set(id, done); worker!.postMessage({ id, places: absolute, box, unitsPerTile, whole }); });
}

export class LakeCracks {
  private static made = new Map<string, string>();      // lake (its pieces and places) -> the finished picture

  // The picture for these pieces if it is ready; otherwise null, and it starts being made (then `whenReady` runs).
  // Whole: the pieces too, under the cracks, so a locked lake is one picture (her, 18 Dec 05:33).
  static picture(places: LakePiecePlace[], unitsPerTile: number, whenReady: () => void, whole = false): { href: string; left: number; top: number; width: number; height: number } | null {
    if (!places.length) return null;
    const left = Math.min(...places.map(p => p.left)), top = Math.min(...places.map(p => p.top));
    const right = Math.max(...places.map(p => p.left + p.width)), bottom = Math.max(...places.map(p => p.top + p.height));
    const key = (whole ? 'whole|' : '') + unitsPerTile + '|' + places.map(p => `${p.file}@${p.left.toFixed(3)},${p.top.toFixed(3)}`).sort().join('|');
    const href = LakeCracks.made.get(key);
    const box = { left, top, width: right - left, height: bottom - top };
    if (href !== undefined) return href ? { href, ...box } : null;
    LakeCracks.made.set(key, '');                         // being made
    inWorker(places, box, unitsPerTile, whole).then(blob => { if (blob) { LakeCracks.made.set(key, URL.createObjectURL(blob)); whenReady(); } }).catch(() => undefined);
    return null;
  }
}
