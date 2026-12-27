// What SvS > Preparation exports for a buff day (her, 27 Dec 15:19: "a way to export the list of ids and a way of
// exporting the available slots for each day ... copy it as text or download the image"): the confirmed players with
// their IDs, or the slots still free, of each of the day's lists. One class holds a list's export, so the text and the
// picture are written from the same lines.

export type ExportKind = 'ids' | 'free';
export interface ExportHolder { spot: number; name: string; id: string }

const SPOTS_A_DAY = 48;
const clock = (spot: number) => spot >= SPOTS_A_DAY ? '24:00' : String(Math.floor(spot / 2)).padStart(2, '0') + ':' + (spot % 2 ? '30' : '00');

// One list of one day: a title, its day as it is written on the page, and who holds which half hour.
export class ExportList {
  readonly title: string;
  readonly day: string;
  readonly holders: ExportHolder[];
  constructor(title: string, day: string, holders: ExportHolder[]) { this.title = title; this.day = day; this.holders = holders; }
  get heading(): string { return `${this.title}, ${this.day} (UTC)`; }
  // The confirmed players in the order of their time.
  get confirmed(): ExportHolder[] { return [...this.holders].sort((left, right) => left.spot - right.spot); }
  // The free time, each stretch of half hours in a row as one: [from, until), in half hours.
  get freeRanges(): [number, number][] {
    const taken = new Set(this.holders.map(one => one.spot));
    const ranges: [number, number][] = [];
    for (let spot = 0; spot < SPOTS_A_DAY; spot++) {
      if (taken.has(spot)) continue;
      const last = ranges[ranges.length - 1];
      if (last && last[1] === spot) last[1] = spot + 1; else ranges.push([spot, spot + 1]);
    }
    return ranges;
  }
  // The rows of an export: each row's parts, which the text joins with spaces and the picture sets in columns.
  rows(kind: ExportKind): string[][] {
    if (kind === 'ids') return this.confirmed.map(one => [clock(one.spot), one.name, one.id]);
    return this.freeRanges.map(([from, until]) => [`${clock(from)} - ${clock(until)}`]);
  }
  // What stands in place of the rows when there are none.
  empty(kind: ExportKind): string { return kind === 'ids' ? 'No one confirmed yet.' : 'No free slots.'; }
  text(kind: ExportKind): string {
    const rows = this.rows(kind);
    return [this.heading, ...(kind === 'free' && rows.length ? ['Free slots:'] : []), ...(rows.length ? rows.map(row => row.join('  ')) : [this.empty(kind)])].join('\n');
  }
}

// A day's export as text: its lists one under the other.
export function exportText(lists: ExportList[], kind: ExportKind): string {
  return lists.map(list => list.text(kind)).join('\n\n');
}

// The same as a picture, in the site's colours: each list's title and day, then its rows in columns. Drawn straight on
// a canvas with the page's own font, twice the size for a sharp picture.
export async function exportPicture(lists: ExportList[], kind: ExportKind): Promise<Blob | null> {
  const scale = 2, width = 720, pad = 36, rowHeight = 40, headHeight = 92, gapBetween = 28;
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const columns = kind === 'free' ? 3 : 1;
  const heightOf = (list: ExportList) => headHeight + Math.max(1, Math.ceil(list.rows(kind).length / columns)) * rowHeight;
  const height = pad * 2 + lists.reduce((sum, list) => sum + heightOf(list), 0) + gapBetween * (lists.length - 1);
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  await document.fonts?.ready;
  pen.scale(scale, scale);
  const back = pen.createLinearGradient(0, 0, 0, height);
  back.addColorStop(0, '#16233F');
  back.addColorStop(1, '#0B1222');
  pen.fillStyle = back;
  pen.fillRect(0, 0, width, height);
  pen.textBaseline = 'middle';
  let top = pad;
  for (const list of lists) {
    pen.textAlign = 'left';
    pen.fillStyle = '#FFFFFF';
    pen.font = `800 30px ${font}`;
    pen.fillText(list.title, pad, top + 22);
    pen.fillStyle = '#B9C2D9';
    pen.font = `700 18px ${font}`;
    pen.fillText(`${list.day} · UTC · ${kind === 'ids' ? 'Confirmed' : 'Free slots'}`, pad, top + 58);
    pen.fillStyle = 'rgba(255, 255, 255, 0.18)';
    pen.fillRect(pad, top + headHeight - 12, width - pad * 2, 1);
    top += headHeight;
    const rows = list.rows(kind);
    if (!rows.length) {
      pen.fillStyle = '#EEF1F8';
      pen.font = `600 20px ${font}`;
      pen.fillText(list.empty(kind), pad, top + rowHeight / 2);
    }
    rows.forEach((row, at) => {
      const middle = top + Math.floor(at / columns) * rowHeight + rowHeight / 2;
      if (kind === 'free') {
        const cell = (width - pad * 2) / columns;
        pen.textAlign = 'left';
        pen.fillStyle = '#FFFFFF';
        pen.font = `700 22px ${font}`;
        pen.fillText(row[0], pad + (at % columns) * cell, middle);
        return;
      }
      const [time, name, id] = row;
      pen.textAlign = 'left';
      pen.fillStyle = '#B9C2D9';
      pen.font = `700 20px ${font}`;
      pen.fillText(time, pad, middle);
      pen.fillStyle = '#FFFFFF';
      pen.font = `800 22px ${font}`;
      // A long name gives way to the ID: it is cut with a mark where the ID begins.
      pen.font = `700 20px ${font}`;
      const idWidth = pen.measureText(id).width;
      pen.font = `800 22px ${font}`;
      const room = width - pad * 2 - 96 - idWidth - 20;
      let shown = name;
      while (shown.length > 1 && pen.measureText(shown).width > room) shown = Array.from(shown).slice(0, -2).join('') + '…';
      pen.fillText(shown, pad + 96, middle);
      pen.textAlign = 'right';
      pen.fillStyle = '#8FD0FF';
      pen.font = `700 20px ${font}`;
      pen.fillText(id, width - pad, middle);
    });
    top += Math.max(1, Math.ceil(rows.length / columns)) * rowHeight + gapBetween;
  }
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}
