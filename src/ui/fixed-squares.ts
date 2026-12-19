// What never changes on the map, drawn once into squares (her, 19 Dec 01:07: "they could just be built in the map"):
// the alliance resources. The map is cut into squares of its own drawing; each square is one picture, made in a worker
// the first time it comes on the screen and kept. Two sets: sharp for close up, light for farther out. The screen
// then draws a few dozen pictures in place of thousands.

import { readKept, keep, forgetKept } from '../data/kept.ts';

export interface SquarePiece { file: string; x: number; y: number; width: number; height: number; }
interface Made { href: string; left: number; top: number; size: number; }

// The worker: draws the pieces given onto one square and hands back the picture. Its code is this one function,
// written out whole as its source: it uses nothing from outside itself.
function squareWorker(): void {
  const images = new Map<string, Promise<ImageBitmap>>();
  const loaded = (url: string) => {
    if (!images.has(url)) images.set(url, fetch(url).then(answer => answer.blob()).then(blob => createImageBitmap(blob)));
    return images.get(url)!;
  };
  const worker = self as unknown as { onmessage: (event: MessageEvent) => void; postMessage: (message: unknown) => void };
  let queue = Promise.resolve();
  worker.onmessage = event => {
    const { id, pieces, left, top, size, pixels } = event.data as { id: number; pieces: SquarePiece[]; left: number; top: number; size: number; pixels: number };
    queue = queue.then(async () => {
      try {
        const perUnit = pixels / size;
        const canvas = new OffscreenCanvas(pixels, pixels);
        const pen = canvas.getContext('2d')!;
        const pictures = await Promise.all(pieces.map(piece => loaded(piece.file)));
        pieces.forEach((piece, index) => pen.drawImage(pictures[index], (piece.x - left) * perUnit, (piece.y - top) * perUnit, piece.width * perUnit, piece.height * perUnit));
        worker.postMessage({ id, blob: await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 }) });
      } catch { worker.postMessage({ id, blob: null }); }
    });
  };
}

// One set of squares: a size (in the map's units) and how many pixels a square is drawn at.
export class SquareSet {
  private readonly made = new Map<string, Made>();
  private readonly asked = new Set<string>();
  private pieces = new Map<string, SquarePiece[]>();
  private worker: Worker | null = null;
  private readonly waiting = new Map<number, (blob: Blob | null) => void>();
  private nextId = 0;
  private piecesKey = '';

  constructor(readonly className: string, readonly size: number, readonly pixels: number) {}

  // The pieces to draw, each put in every square its picture touches; new pieces start the squares over. Says
  // whether they were new, so the squares on the screen are asked for again.
  setPieces(key: string, all: SquarePiece[]): boolean {
    if (key === this.piecesKey) return false;
    this.piecesKey = key;
    this.pieces = new Map();
    for (const piece of all) {
      const fromX = Math.floor(piece.x / this.size), toX = Math.floor((piece.x + piece.width) / this.size);
      const fromY = Math.floor(piece.y / this.size), toY = Math.floor((piece.y + piece.height) / this.size);
      for (let sx = fromX; sx <= toX; sx++) for (let sy = fromY; sy <= toY; sy++) {
        const square = `${sx},${sy}`;
        if (!this.pieces.has(square)) this.pieces.set(square, []);
        this.pieces.get(square)!.push(piece);
      }
    }
    for (const one of Array.from(this.made.values())) URL.revokeObjectURL(one.href);
    this.made.clear(); this.asked.clear();
    // squares kept for older resources are let go
    forgetKept(`${this.className}|`, name => name.startsWith(`${this.className}|${key}|`));
    return true;
  }

  // The squares made so far, as the map's pictures.
  markup(): string {
    return Array.from(this.made.values()).map(one =>
      `<image class="${this.className}" href="${one.href}" x="${one.left}" y="${one.top}" width="${one.size}" height="${one.size}" preserveAspectRatio="none"/>`).join('');
  }

  // The squares a view touches are made, if not yet; whenReady runs once one is.
  askFor(view: { x: number; y: number; width: number; height: number }, whenReady: () => void): void {
    const fromX = Math.floor(view.x / this.size), toX = Math.floor((view.x + view.width) / this.size);
    const fromY = Math.floor(view.y / this.size), toY = Math.floor((view.y + view.height) / this.size);
    for (let sx = fromX; sx <= toX; sx++) for (let sy = fromY; sy <= toY; sy++) {
      const square = `${sx},${sy}`;
      const pieces = this.pieces.get(square);
      if (!pieces || this.asked.has(square)) continue;
      this.asked.add(square);
      const left = sx * this.size, top = sy * this.size, key = this.piecesKey;
      // kept from an earlier visit, or drawn now and kept
      const keptName = `${this.className}|${key}|${square}`;
      readKept<Blob>(keptName).then(kept => kept ?? this.draw(pieces, left, top).then(blob => { if (blob) keep(keptName, blob); return blob; })).then(blob => {
        if (!blob || key !== this.piecesKey) return;
        this.made.set(square, { href: URL.createObjectURL(blob), left, top, size: this.size });
        whenReady();
      });
    }
  }

  private draw(pieces: SquarePiece[], left: number, top: number): Promise<Blob | null> {
    if (!this.worker) {
      this.worker = new Worker(URL.createObjectURL(new Blob([`(${squareWorker.toString()})()`], { type: 'text/javascript' })));
      this.worker.onmessage = event => { const done = this.waiting.get(event.data.id); this.waiting.delete(event.data.id); done?.(event.data.blob); };
    }
    const id = this.nextId++;
    // the worker reads the pictures by their full address
    const absolute = pieces.map(piece => ({ ...piece, file: new URL(piece.file, location.href).href }));
    return new Promise(done => { this.waiting.set(id, done); this.worker!.postMessage({ id, pieces: absolute, left, top, size: this.size, pixels: this.pixels }); });
  }
}
