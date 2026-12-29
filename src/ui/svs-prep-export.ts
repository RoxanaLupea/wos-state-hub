// What SvS > Preparation exports for a buff day (her, 27 Dec 15:19: "a way to export the list of ids and a way of
// exporting the available slots for each day ... copy it as text or download the image"): the reserved slots with
// their players' IDs, or the slots still available, of each of the day's lists (her words for the two, 15:55: "it's
// reserved slots and available slots and the times are time slots"). One class holds a list's export, so the plain text
// and the picture are made from the same list. The text is plain; the picture is designed to be read at a glance, with
// the title's emblem and the site's logo (her, 15:38: "the text is the plain one ... the image will have the logos").

export type ExportKind = 'ids' | 'free';
export interface ExportHolder { spot: number; name: string; id: string; tag: string; avatar?: string | null }
// What the picture shows of a list beyond its text: the title's emblem, its buffs, the day in two parts.
export interface ExportLook { emblem: string; buffs: [string, string][]; weekday: string; date: string; logo: string; state: string }

const SPOTS_A_DAY = 48;
// How many available slots stand in a row of the picture.
const SLOTS_A_ROW = 4;
// The text for the game's chat: the times that fit one of its rows, and the rows that fit one message under the titles.
const TIMES_A_ROW = 4;
const MESSAGE_ROWS = 10;
const DOT = ' • ';
export const exportClock = (spot: number) => spot >= SPOTS_A_DAY ? '24:00' : String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');
// A time is written as its slot, from its start to its end, as the list writes it: "00:30-01:00".
export const exportSlot = (from: number, until: number = from + 1) => `${exportClock(from)}-${exportClock(until)}`;
const KIND_NAME: Record<ExportKind, string> = { ids: 'Reserved slots', free: 'Available slots' };

// One list of one day: a title, its day as it is written on the page, and who holds which half hour.
export class ExportList {
  readonly title: string;
  readonly day: string;
  readonly holders: ExportHolder[];
  readonly look: ExportLook | null;
  constructor(title: string, day: string, holders: ExportHolder[], look: ExportLook | null = null) {
    this.title = title; this.day = day; this.holders = holders; this.look = look;
  }
  get heading(): string { return `${this.title}, ${this.day} (UTC)`; }
  // The confirmed players in the order of their time.
  get confirmed(): ExportHolder[] { return [...this.holders].sort((left, right) => left.spot - right.spot); }
  // The free half hours, each one on its own, never joined into a stretch (her, 27 Dec 19:00, of a free day drawn as one
  // "00:00-24:00": "why do I have open spots, only one?"; 15:55: "the times are time slots").
  get freeSlots(): number[] {
    const taken = new Set(this.holders.map(one => one.spot));
    return Array.from({ length: SPOTS_A_DAY }, (_, spot) => spot).filter(spot => !taken.has(spot));
  }
  // The text's lines under the heading. Confirmed: the time, the ID, the name and the alliance (her, 27 Dec 15:38:
  // "for the confirmed list it will be time, id, name alliance").
  lines(kind: ExportKind): string[] {
    if (kind === 'ids') return this.confirmed.map(one => [exportSlot(one.spot), one.id, one.name + (one.tag ? ` [${one.tag}]` : '')].join('  '));
    // Available: only the start times, a dot between them, four to a row (her, 29 Dec 21:46: "I only want the start time
    // with a dot in between"; 21:54, tried in the game's chat: the fifth falls on the next row, "so four per row").
    const times = this.freeSlots.map(exportClock), rows: string[] = [];
    for (let at = 0; at < times.length; at += TIMES_A_ROW) rows.push(times.slice(at, at + TIMES_A_ROW).join(DOT));
    // A message in the game takes 11 new lines, two of them after the titles. On an almost free day the last rows run on
    // after a dot instead: the game itself starts a new row after the fourth time.
    return rows.length > MESSAGE_ROWS ? [...rows.slice(0, MESSAGE_ROWS - 1), rows.slice(MESSAGE_ROWS - 1).join(DOT)] : rows;
  }
  // What stands in place of the lines when there are none.
  empty(kind: ExportKind): string { return kind === 'ids' ? 'No reserved slots.' : 'No available slots.'; }
  // How many half-hour slots the export is about.
  count(kind: ExportKind): number { return kind === 'ids' ? this.holders.length : SPOTS_A_DAY - new Set(this.holders.map(one => one.spot)).size; }
  text(kind: ExportKind): string {
    const lines = this.lines(kind);
    return [this.heading, ...(lines.length ? [`${KIND_NAME[kind]}:`, ...lines] : [this.empty(kind)])].join('\n');
  }
}

// A day's export as text: its lists one under the other.
export function exportText(lists: ExportList[], kind: ExportKind): string {
  return lists.map(list => list.text(kind)).join('\n\n');
}

// ---- The picture ----

// What fetches a player's picture in a form the picture may be drawn from (the game's own address may not be: its server
// does not let a page copy its pictures); null when it cannot be had.
export type PhotoFetcher = (address: string) => Promise<string | null>;
// A fetch is waited for this long, then the letter stands in, so one slow picture does not hold the export.
const PHOTO_WAIT = 8000;
const soon = <Kind>(asked: Promise<Kind | null>, wait: number): Promise<Kind | null> =>
  Promise.race([asked.catch(() => null), new Promise<null>(resolve => { window.setTimeout(() => resolve(null), wait); })]);

// A picture loaded for drawing; null when it cannot be had (a player's picture from another site may refuse).
function loadPicture(address: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!address) return Promise.resolve(null);
  return new Promise(resolve => {
    const picture = new Image();
    picture.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3000);
    picture.onload = () => { window.clearTimeout(timer); resolve(picture); };
    picture.onerror = () => { window.clearTimeout(timer); resolve(null); };
    picture.src = address;
  });
}

const INK = { back: '#0E1730', head: ['#2B4079', '#1D2C59'], line: 'rgba(255, 255, 255, 0.10)', stripe: 'rgba(255, 255, 255, 0.045)', white: '#FFFFFF',
  soft: '#C9D2E6', green: '#5FD38D', blue: '#8FB5F4', pill: 'rgba(143, 181, 244, 0.14)', pillEdge: 'rgba(143, 181, 244, 0.45)' };

function roundedBox(pen: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, radius: number): void {
  pen.beginPath();
  pen.moveTo(left + radius, top);
  pen.arcTo(left + width, top, left + width, top + height, radius);
  pen.arcTo(left + width, top + height, left, top + height, radius);
  pen.arcTo(left, top + height, left, top, radius);
  pen.arcTo(left, top, left + width, top, radius);
  pen.closePath();
}

// A text cut with a mark where its room ends.
function fitted(pen: CanvasRenderingContext2D, text: string, room: number): string {
  if (pen.measureText(text).width <= room) return text;
  let letters = Array.from(text);
  while (letters.length > 1 && pen.measureText(letters.join('') + '…').width > room) letters = letters.slice(0, -1);
  return letters.join('') + '…';
}

// The fox's colours, measured on its picture (public/images/site/fox.png): where along the number each one sits.
const FOX_COLOURS: [number, string][] = [[0, '#9FDAFE'], [0.5, '#D4EFFE'], [1, '#B1A0FE']];

// The picture's measures, in its own units; it is drawn at twice that.
const SHEET = { scale: 2, width: 600, pad: 24, headHeight: 116, rowHeight: 50, tileHeight: 46, tileGap: 10, footHeight: 76, between: 18 };
function sheetBody(list: ExportList, kind: ExportKind): number {
  const count = kind === 'ids' ? list.confirmed.length : list.freeSlots.length;
  if (!count) return SHEET.rowHeight + 16;
  return kind === 'ids' ? count * SHEET.rowHeight + 12 : Math.ceil(count / SLOTS_A_ROW) * (SHEET.tileHeight + SHEET.tileGap) + 22;
}
function sheetHeight(lists: ExportList[], kind: ExportKind): number {
  return lists.reduce((sum, list) => sum + SHEET.headHeight + sheetBody(list, kind), 0) + SHEET.between * (lists.length - 1) + SHEET.footHeight;
}
// The size the picture will have, known before it is drawn, so its place is kept and nothing jumps when it arrives.
export function exportPictureSize(lists: ExportList[], kind: ExportKind): [number, number] {
  return [SHEET.width * SHEET.scale, sheetHeight(lists, kind) * SHEET.scale];
}

// One list as a picture: the head as the list's card has it (the emblem, the title, its buffs; the weekday and the date),
// then the reserved slots in rows, in the text's own order (the time, the ID, then the player's picture, name and
// alliance), or the free half hours as tiles, four in a row, and the app's logo at the foot. The pop-up shows this very
// picture (her, 27 Dec 15:49: "the popup needs to look like the image, we are not getting a surprise image"), so it is
// narrow enough to read on a phone. Drawn on a canvas with the page's own font, twice the size.
export async function exportPicture(lists: ExportList[], kind: ExportKind, photo?: PhotoFetcher): Promise<Blob | null> {
  const { scale, width, pad, headHeight, rowHeight, tileHeight, tileGap, footHeight, between } = SHEET, columns = SLOTS_A_ROW;
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const bodyHeight = (list: ExportList) => sheetBody(list, kind);
  const height = sheetHeight(lists, kind);
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  await document.fonts?.ready;
  const emblems = await Promise.all(lists.map(list => loadPicture(list.look?.emblem)));
  const logo = await loadPicture(lists[0]?.look?.logo);
  const faces = new Map<string, HTMLImageElement | null>();
  // The players' own pictures, each fetched for drawing; where one cannot be had, the first letter of the name stands in.
  if (kind === 'ids') await Promise.all(lists.flatMap(list => list.confirmed).map(async one => {
    if (faces.has(one.id)) return;
    faces.set(one.id, null);
    faces.set(one.id, await loadPicture(one.avatar && photo ? await soon(photo(one.avatar), PHOTO_WAIT) : null));
  }));
  pen.scale(scale, scale);
  pen.fillStyle = INK.back;
  pen.fillRect(0, 0, width, height);
  pen.textBaseline = 'middle';
  let top = 0;
  lists.forEach((list, at) => {
    // The head.
    const head = pen.createLinearGradient(0, top, 0, top + headHeight);
    head.addColorStop(0, INK.head[0]);
    head.addColorStop(1, INK.head[1]);
    pen.fillStyle = head;
    pen.fillRect(0, top, width, headHeight);
    const emblem = emblems[at];
    const emblemSize = 76;
    if (emblem) pen.drawImage(emblem, pad, top + (headHeight - emblemSize) / 2, emblemSize * emblem.width / emblem.height, emblemSize);
    const textLeft = pad + (emblem ? emblemSize * emblem.width / emblem.height + 14 : 0);
    const buffs = list.look?.buffs ?? [];
    const firstLine = top + headHeight / 2 - (buffs.length ? 26 : 12);
    pen.textAlign = 'left';
    pen.fillStyle = INK.white;
    pen.font = `800 27px ${font}`;
    pen.fillText(fitted(pen, list.title, width - pad - 190 - textLeft), textLeft, firstLine);
    buffs.slice(0, 2).forEach(([name, value], line) => {
      pen.font = `700 17px ${font}`;
      pen.fillStyle = INK.soft;
      pen.fillText(name, textLeft, firstLine + 30 + line * 23);
      pen.fillStyle = INK.green;
      pen.fillText(value, textLeft + pen.measureText(name + ' ').width, firstLine + 30 + line * 23);
    });
    pen.textAlign = 'right';
    const right = width - pad;
    pen.fillStyle = INK.blue;
    pen.font = `800 15px ${font}`;
    pen.fillText((list.look?.weekday ?? list.day).toUpperCase().split('').join('\u200A'), right, top + headHeight / 2 - 30);
    pen.fillStyle = INK.white;
    pen.font = `800 24px ${font}`;
    pen.fillText(list.look?.date ?? '', right, top + headHeight / 2 - 3);
    pen.fillStyle = INK.soft;
    pen.font = `700 15px ${font}`;
    pen.fillText(`${list.count(kind)} ${KIND_NAME[kind].toLowerCase()} · UTC`, right, top + headHeight / 2 + 28);
    top += headHeight;
    // The body.
    const rows = kind === 'ids' ? list.confirmed : [];
    const slots = kind === 'free' ? list.freeSlots : [];
    if (!rows.length && !slots.length) {
      pen.textAlign = 'left';
      pen.fillStyle = INK.soft;
      pen.font = `700 20px ${font}`;
      pen.fillText(list.empty(kind), pad, top + 8 + rowHeight / 2);
    }
    // The IDs are a column as wide as the longest of them, so the names start under each other.
    pen.font = `800 20px ${font}`;
    const idColumn = rows.reduce((widest, one) => Math.max(widest, pen.measureText(one.id).width), 0);
    const idLeft = pad + pen.measureText(exportSlot(0)).width + 14;
    rows.forEach((one, row) => {
      const rowTop = top + 6 + row * rowHeight, middle = rowTop + rowHeight / 2;
      if (row % 2 === 0) { pen.fillStyle = INK.stripe; pen.fillRect(0, rowTop, width, rowHeight); }
      pen.textAlign = 'left';
      pen.fillStyle = INK.white;
      pen.font = `800 20px ${font}`;
      pen.fillText(exportSlot(one.spot), pad, middle);
      pen.fillStyle = INK.blue;
      pen.fillText(one.id, idLeft, middle);
      // The player's picture, or the first letter on the name's own colour, as on the list.
      const faceLeft = idLeft + idColumn + 14, faceSize = 30, face = faces.get(one.id) ?? null;
      pen.save();
      roundedBox(pen, faceLeft, middle - faceSize / 2, faceSize, faceSize, 8);
      pen.clip();
      if (face) pen.drawImage(face, faceLeft, middle - faceSize / 2, faceSize, faceSize);
      else {
        const hue = Array.from(one.name).reduce((sum, letter) => sum + letter.charCodeAt(0) * 7, 0) % 360;
        pen.fillStyle = `hsl(${hue} 45% 42%)`;
        pen.fillRect(faceLeft, middle - faceSize / 2, faceSize, faceSize);
        pen.fillStyle = INK.white;
        pen.textAlign = 'center';
        pen.font = `800 17px ${font}`;
        pen.fillText(one.name.trim().charAt(0).toUpperCase(), faceLeft + faceSize / 2, middle + 1);
      }
      pen.restore();
      pen.font = `700 15px ${font}`;
      const tagWidth = one.tag ? pen.measureText(one.tag).width + 9 : 0;
      const nameLeft = faceLeft + faceSize + 10;
      pen.textAlign = 'left';
      pen.fillStyle = INK.white;
      pen.font = `800 20px ${font}`;
      const name = fitted(pen, one.name, right - nameLeft - tagWidth);
      pen.fillText(name, nameLeft, middle);
      const nameWidth = pen.measureText(name).width;
      if (one.tag) { pen.fillStyle = INK.soft; pen.font = `700 15px ${font}`; pen.fillText(one.tag, nameLeft + nameWidth + 9, middle + 2); }
    });
    slots.forEach((spot, tile) => {
      const tileWidth = (width - pad * 2 - tileGap * (columns - 1)) / columns;
      const left = pad + (tile % columns) * (tileWidth + tileGap), tileTop = top + 14 + Math.floor(tile / columns) * (tileHeight + tileGap);
      roundedBox(pen, left, tileTop, tileWidth, tileHeight, 10);
      pen.fillStyle = INK.pill;
      pen.fill();
      pen.strokeStyle = INK.pillEdge;
      pen.lineWidth = 1;
      pen.stroke();
      pen.textAlign = 'center';
      pen.fillStyle = INK.white;
      pen.font = `800 17px ${font}`;
      pen.fillText(exportSlot(spot), left + tileWidth / 2, tileTop + tileHeight / 2 + 1);
    });
    top += bodyHeight(list) + (at < lists.length - 1 ? between : 0);
  });
  // The foot: the app's fox and then the site's mark, as the page's own is drawn: the state's number, STATE over HUB as
  // wide as each other (her, 27 Dec 15:59: "Use the app logo"; 16:02: "Just the fox and then the logo").
  pen.fillStyle = INK.line;
  pen.fillRect(0, top, width, 1);
  const foxHeight = 56;
  const foxWidth = logo ? foxHeight * logo.width / logo.height : 0;
  if (logo) pen.drawImage(logo, pad, top + (footHeight - foxHeight) / 2, foxWidth, foxHeight);
  const state = lists[0]?.look?.state ?? '';
  if (state) {
    const base = top + footHeight / 2 + 13, stackWidth = 46, left = pad + (logo ? foxWidth + 12 : 0);
    pen.textBaseline = 'alphabetic';
    pen.textAlign = 'left';
    pen.font = `800 36px ${font}`;
    const numberWidth = pen.measureText(state).width;
    // The number in the fox's own colours (her, 27 Dec 17:06: "can 1458 be drawn in the same way as the fox? Mainly
    // the colours"): its ice blue at the left, its pale light in the middle, its violet at the right.
    const fox = pen.createLinearGradient(left, base - 26, left + numberWidth, base);
    FOX_COLOURS.forEach(([at, colour]) => fox.addColorStop(at, colour));
    pen.fillStyle = fox;
    pen.fillText(state, left, base);
    pen.fillStyle = INK.white;
    const stack = (word: string, size: number, baseline: number) => {
      pen.font = `800 ${size}px ${font}`;
      const wide = pen.measureText(word).width;
      pen.save();
      pen.translate(left + numberWidth + 8, baseline);
      pen.scale(stackWidth / wide, 1);
      pen.fillText(word, 0, 0);
      pen.restore();
    };
    stack('STATE', 14, base - 15);
    stack('HUB', 17, base);
  }
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}
