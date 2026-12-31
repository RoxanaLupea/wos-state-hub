// The festive patterns an event can carry (Christmas: snowflakes; New Year: musical notes, Roxanne, 29 Dec: "I know we use
// solid card for Christmas, but we used it with snow. So if in this one we have musical notes and that combination, then
// we should do that"). One pattern per name: its shapes along the calendar's bar, its shape as the timeline's dots, and,
// where it has one, its shapes over the card's header and tab band.
export type FestivePatternName = 'snowflakes' | 'notes' | 'hearts';

interface FestivePattern {
  bar: string;                                          // a CSS background layer over the bar's fade
  dotClass: string;                                     // the timeline's dots (event-panel.css)
  dotColour: string;
  scatter?: (width: number, height: number) => string;  // SVG shapes over the header and band, in one drawing
  card?: string;                                        // a CSS background layer over a shop's card
  dailyCard?: string;                                   // the same over its daily cards, in their own shade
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
const note = (shape: string, x: number, y: number, size: number, turn: number, strength: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" fill="${NOTE_GOLD}" fill-opacity="${strength}">${shape}</g>`;

// The stretch where a bar's name starts is left clear, so no note reads as a letter of it.
const NOTES_ON_BAR = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="24" viewBox="0 0 240 24">' +
  note(EIGHTH, 96, 9, 0.42, -8, 0.4) + note(JOINED, 119, 16, 0.4, 6, 0.34) + note(EIGHTH, 142, 8, 0.34, 10, 0.34) +
  note(SIXTEENTHS, 165, 14, 0.44, -6, 0.4) + note(EIGHTH, 188, 17, 0.32, 12, 0.3) + note(JOINED, 210, 9, 0.38, -8, 0.36) +
  note(EIGHTH, 231, 16, 0.4, 8, 0.36) + '</svg>';

// On a shop's card, traced from the game's own card (her screenshot, 31 Dec 2026: "The notes are not the same"): an eighth on
// the left, two joined ones low on the left and on the right, over five music lines that hang between them, all in a lighter
// shade of the card's colour. Drawn on the game's card, 300 by 384, which is the shape of ours.
const GAME_EIGHTH = '<path d="M128 150L160 45Q168 28 174 14Q182 48 205 72Q222 100 204 124Q194 140 178 148Q190 112 178 92Q170 82 158 78L136 150Z"/>' +
  '<ellipse cx="103" cy="147" rx="33" ry="28" transform="rotate(-15 103 147)"/>';
const GAME_JOINED = '<path d="M900 205Q900 188 915 182L985 152Q1000 148 1002 160L1016 282L994 290L986 196L918 224L927 316L905 318Z"/>' +
  '<ellipse cx="898" cy="318" rx="31" ry="27" transform="rotate(-15 898 318)"/><ellipse cx="985" cy="286" rx="31" ry="27" transform="rotate(-15 985 286)"/>';
const GAME_JOINED_LOW = '<path d="M205 262Q208 248 222 246L300 236Q310 236 309 250L286 365L266 362L284 278L214 286L190 362L172 352Z"/>' +
  '<ellipse cx="157" cy="357" rx="33" ry="26" transform="rotate(-12 157 357)"/><ellipse cx="252" cy="362" rx="35" ry="27" transform="rotate(-12 252 362)"/>';
const GAME_LINES = '<path d="M10 45C250 90 420 185 720 183S1000 170 1085 155M10 95C250 130 420 225 650 235S1000 215 1085 205' +
  'M10 155C200 185 400 290 700 295S1000 270 1085 255M10 215C200 240 400 335 700 345S1000 330 1085 320M10 265C200 290 400 385 700 402S1000 385 1085 370"/>';
const notesOnCard = (colour: string, strength: number) => `${svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 384" preserveAspectRatio="none">' +
  `<g transform="translate(0 180) scale(0.2727)" fill="${colour}"><g fill="none" stroke="${colour}" stroke-width="7" opacity="${strength * 0.5}">${GAME_LINES}</g>` +
  [GAME_EIGHTH, GAME_JOINED_LOW, GAME_JOINED].map(shape => `<g opacity="${strength}">${shape}</g>`).join('') + '</g></svg>')} center / 100% 100% no-repeat`;

// Over the header and the band: the music lines of the game's cards with its notes sitting on them, in a lighter shade of the
// night purple. They hang from the right edge and fade out towards the name, clear of the tabs' pictures (Roxanne, 31 Dec:
// "I don't like how the notes look on the top").
const centred = (shape: string, x: number, y: number) => `<g transform="scale(0.125) translate(${-x} ${-y})">${shape}</g>`;
const HEADER_EIGHTH = centred(GAME_EIGHTH, 140, 90), HEADER_JOINED = centred(GAME_JOINED, 942, 245);
const HEADER_INK = '#C9A6F2';
const HEADER_WIDTH = 240;
const HEADER_LINES = [0, 1, 2, 3, 4].map(line => `M0 ${8 + 10 * line}C70 ${12 + 10 * line} 130 ${42 + 10 * line} ${HEADER_WIDTH} ${24 + 10 * line}`).join('');
// Each note: its shape, its place on the lines, its size and turn.
const HEADER_NOTES: [string, number, number, number, number][] = [[HEADER_EIGHTH, 78, 21, 0.85, 4], [HEADER_JOINED, 142, 44, 1.15, 0], [HEADER_EIGHTH, 212, 66, 1, -4]];
function headerNotes(width: number): string {
  return `<defs><linearGradient id="lines" x1="0" x2="${HEADER_WIDTH}" y1="0" y2="0" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${HEADER_INK}" stop-opacity="0"/><stop offset="0.45" stop-color="${HEADER_INK}" stop-opacity="0.26"/>` +
    `<stop offset="1" stop-color="${HEADER_INK}" stop-opacity="0.26"/></linearGradient></defs>` +
    `<g transform="translate(${width - HEADER_WIDTH} 0)"><path d="${HEADER_LINES}" fill="none" stroke="url(#lines)" stroke-width="1"/>` +
    HEADER_NOTES.map(([shape, x, y, size, turn]) =>
      `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" fill="${HEADER_INK}" opacity="0.5">${shape}</g>`).join('') + '</g>';
}

// Valentine's: small hearts along the bar and, fading towards the name, at the right of the header (the game's own awning
// carries the same small hearts).
const HEART = '<path d="M0 6.5C-7.5 1.2 -6.6 -5.4 -3 -5.4C-1.2 -5.4 0 -4 0 -2.8C0 -4 1.2 -5.4 3 -5.4C6.6 -5.4 7.5 1.2 0 6.5Z"/>';
const heart = (x: number, y: number, size: number, turn: number, strength: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" fill="#FFD3E0" fill-opacity="${strength}">${HEART}</g>`;
const HEARTS_ON_BAR = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="24" viewBox="0 0 240 24">' +
  heart(100, 8, 0.62, -12, 0.42) + heart(124, 16, 0.5, 10, 0.34) + heart(149, 9, 0.44, 8, 0.32) + heart(174, 15, 0.66, -8, 0.42) +
  heart(200, 8, 0.48, 12, 0.34) + heart(226, 15, 0.58, -10, 0.38) + '</svg>';
const headerHearts = (width: number): string =>
  ([[190, 20, 0.7, -10, 0.12], [158, 44, 0.9, 12, 0.16], [120, 22, 1.1, 8, 0.2], [84, 50, 1, -14, 0.24], [48, 24, 1.4, -6, 0.28], [16, 56, 1.2, 12, 0.3]] as const)
    .map(([fromRight, y, size, turn, strength]) => heart(width - fromRight, y, size, turn, strength)).join('');

const PATTERNS: Record<FestivePatternName, FestivePattern> = {
  // Small white snowflakes of a few sizes scattered along the bar, over its usual fade, soft enough that the name and logo
  // read as on every bar (Roxanne, 5 Dec).
  snowflakes: {
    dotClass: 'snow', dotColour: '#FFFFFF',
    bar: 'url(data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2796%27%20height%3D%2724%27%20viewBox%3D%270%200%2096%2024%27%3E%3Cg%20transform%3D%27translate%2810%207%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.38%27%20stroke-width%3D%270.64%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-3.2V3.2M-2.77%20-1.6L2.77%201.6M-2.77%201.6L2.77%20-1.6%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2831%2017%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.3%27%20stroke-width%3D%270.44%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-2.2V2.2M-1.91%20-1.1L1.91%201.1M-1.91%201.1L1.91%20-1.1%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2852%208%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.34%27%20stroke-width%3D%270.52%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-2.6V2.6M-2.25%20-1.3L2.25%201.3M-2.25%201.3L2.25%20-1.3%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2874%2015%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.4%27%20stroke-width%3D%270.68%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-3.4V3.4M-2.94%20-1.7L2.94%201.7M-2.94%201.7L2.94%20-1.7%27%2F%3E%3C%2Fg%3E%3Cg%20transform%3D%27translate%2890%205%29%27%20stroke%3D%27white%27%20stroke-opacity%3D%270.28%27%20stroke-width%3D%270.36%27%20stroke-linecap%3D%27round%27%3E%3Cpath%20d%3D%27M0%20-1.8V1.8M-1.56%20-0.9L1.56%200.9M-1.56%200.9L1.56%20-0.9%27%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E) repeat-x left center / auto 100%'
  },
  notes: { dotClass: 'note', dotColour: NOTE_GOLD, bar: `${svgUrl(NOTES_ON_BAR)} repeat-x left center / auto 100%`, scatter: headerNotes, card: notesOnCard('#CC90F8', 0.36), dailyCard: notesOnCard('#FFF2A0', 0.5) },
  hearts: { dotClass: 'heart', dotColour: '#FFD3E0', bar: `${svgUrl(HEARTS_ON_BAR)} repeat-x left center / auto 100%`, scatter: headerHearts }
};

export function festivePattern(name: FestivePatternName | undefined): FestivePattern | null {
  return name ? PATTERNS[name] ?? null : null;
}
