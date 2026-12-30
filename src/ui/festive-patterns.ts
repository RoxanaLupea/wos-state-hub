// The festive patterns an event can carry (Christmas: snowflakes; New Year: musical notes, Roxanne, 29 Dec: "I know we use
// solid card for Christmas, but we used it with snow. So if in this one we have musical notes and that combination, then
// we should do that"). One pattern per name: its shapes along the calendar's bar, its shape as the timeline's dots, and,
// where it has one, its shapes over the card's header and tab band.
export type FestivePatternName = 'snowflakes' | 'notes';

interface FestivePattern {
  bar: string;                                          // a CSS background layer over the bar's fade
  dotClass: string;                                     // the timeline's dots (event-panel.css)
  dotColour: string;
  scatter?: (width: number, height: number) => string;  // SVG shapes over the header and band, in one drawing
  card?: string;                                        // a CSS background layer over a shop's card, faint, low in its corners
}

// In single quotes: the bar's background goes into a style="..." attribute.
const svgUrl = (picture: string) => `url('data:image/svg+xml,${encodeURIComponent(picture)}')`;

// Notes drawn round their own middle, about 20 high: an eighth note, two joined eighths, two joined sixteenths.
const EIGHTH = '<ellipse cx="-3.2" cy="7" rx="3.9" ry="2.9" transform="rotate(-20 -3.2 7)"/><path d="M-0.6 6.4V-9.5C1.2 -5.6 6.4 -4.8 5.2 1.4C4.6 -1.8 2 -2.6 1 -3V6.4Z"/>';
const JOINED = '<ellipse cx="-7.2" cy="7.6" rx="3.7" ry="2.8" transform="rotate(-20 -7.2 7.6)"/><ellipse cx="4.8" cy="5.4" rx="3.7" ry="2.8" transform="rotate(-20 4.8 5.4)"/>' +
  '<path d="M-4.7 7V-7.2L8.3 -9.8V4.8H6.7V-5L-3.1 -3V7Z"/>';
const SIXTEENTHS = '<ellipse cx="-7.2" cy="7.6" rx="3.7" ry="2.8" transform="rotate(-20 -7.2 7.6)"/><ellipse cx="4.8" cy="5.4" rx="3.7" ry="2.8" transform="rotate(-20 4.8 5.4)"/>' +
  '<path d="M-4.7 7V-8.2L8.3 -10.8V4.8H6.7V-7.6L-3.1 -5.6V7Z"/><path d="M-4 -2.6L7.6 -4.9V-2.6L-4 -0.3Z"/>';
const NOTE_GOLD = '#FFE3A0';
// The game's own notes over its points strip, a warmer gold, so they stay gold on the night purple.
const NOTE_WARM = '#FFC878';
const note = (shape: string, x: number, y: number, size: number, turn: number, strength: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" fill="${NOTE_GOLD}" fill-opacity="${strength}">${shape}</g>`;

// The stretch where a bar's name starts is left clear, so no note reads as a letter of it.
const NOTES_ON_BAR = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="24" viewBox="0 0 240 24">' +
  note(EIGHTH, 96, 9, 0.42, -8, 0.4) + note(JOINED, 119, 16, 0.4, 6, 0.34) + note(EIGHTH, 142, 8, 0.34, 10, 0.34) +
  note(SIXTEENTHS, 165, 14, 0.44, -6, 0.4) + note(EIGHTH, 188, 17, 0.32, 12, 0.3) + note(JOINED, 210, 9, 0.38, -8, 0.36) +
  note(EIGHTH, 231, 16, 0.4, 8, 0.36) + '</svg>';

const NOTES_ON_CARD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 113" preserveAspectRatio="none">' +
  note(EIGHTH, 10, 48, 0.6, -8, 0.14) + note(JOINED, 13, 69, 0.72, -10, 0.2) + note(SIXTEENTHS, 80, 63, 0.76, -4, 0.17) + '</svg>';

// Over the header and the band: a few sizes, further apart, softer than the bar's, so the name and the tabs read first.
const HEADER_NOTES: [string, number, number, number, number, number][] = [[EIGHTH, 222, 20, 0.75, 8, 0.32],
  [SIXTEENTHS, 205, 72, 1.0, -8, 0.32], [EIGHTH, 268, 24, 0.9, 12, 0.38], [JOINED, 330, 62, 1.25, -10, 0.44]];
const HEADER_NOTES_WIDTH = 400;
function headerNotes(width: number, height: number): string {
  let drawn = '';
  for (let start = 0; start < width; start += HEADER_NOTES_WIDTH) {
    for (const [shape, x, y, size, turn, strength] of HEADER_NOTES) {
      if (start + x - 16 < width && y - 16 < height) drawn += note(shape, start + x, y, size, turn, strength).replace(NOTE_GOLD, NOTE_WARM);
    }
  }
  return drawn;
}

const PATTERNS: Record<FestivePatternName, FestivePattern> = {
  // Small white snowflakes of a few sizes scattered along the bar, over its usual fade, soft enough that the name and logo
  // read as on every bar (Roxanne, 5 Dec).
  snowflakes: {
    dotClass: 'snow', dotColour: '#FFFFFF',
    bar: 'url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2796%27%20height%3D%2724%27%20viewBox%3D%270%200%2096%2024%27%3E%3Cg%20transform%3D%27translate%2810%207%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.38%27%20stroke-width%3D%270.64%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-3.2V3.2M-2.77%20-1.6L2.77%201.6M-2.77%201.6L2.77%20-1.6%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2831%2017%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.3%27%20stroke-width%3D%270.44%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-2.2V2.2M-1.91%20-1.1L1.91%201.1M-1.91%201.1L1.91%20-1.1%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2852%208%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.34%27%20stroke-width%3D%270.52%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-2.6V2.6M-2.25%20-1.3L2.25%201.3M-2.25%201.3L2.25%20-1.3%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2874%2015%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.4%27%20stroke-width%3D%270.68%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-3.4V3.4M-2.94%20-1.7L2.94%201.7M-2.94%201.7L2.94%20-1.7%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2890%205%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.28%27%20stroke-width%3D%270.36%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-1.8V1.8M-1.56%20-0.9L1.56%200.9M-1.56%200.9L1.56%20-0.9%27%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E) repeat-x left center / auto 100%'
  },
  notes: { dotClass: 'note', dotColour: NOTE_GOLD, bar: `${svgUrl(NOTES_ON_BAR)} repeat-x left center / auto 100%`, scatter: headerNotes, card: `${svgUrl(NOTES_ON_CARD)} center / 100% 100% no-repeat` }
};

export function festivePattern(name: FestivePatternName | undefined): FestivePattern | null {
  return name ? PATTERNS[name] ?? null : null;
}
