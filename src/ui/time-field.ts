// One box for every time and duration typed on the site (Roxanne, 28 Nov: "I should be able to
// input the hour, then it's gonna jump to the next pair of 2, and then to the next pair of 2, and
// the columns should stay in place"). The colons are always drawn; each pair of digits is its own
// spot on a phone's number pad, tapped on its own; a full pair jumps to the next one. The value
// the form saves travels in a hidden field as HH:MM or HH:MM:SS, so the code that reads it is
// the same as before.
import { escapeForPage } from './escape.ts';
import './time-field.css';

export interface TimeFieldOptions {
  name?: string;
  value: string;
  // A duration (a time held, a control time) has seconds; a time of day has not.
  withSeconds?: boolean;
  // A time of day stops at 23:59; a duration's hours go to 99.
  isDuration?: boolean;
  // The box's own classes where it sits (svs-field, fb-box, text-input...).
  className: string;
  label: string;
  // More attributes for the hidden field, such as data-times-box="...".
  extra?: string;
  isRequired?: boolean;
}

const PART_NAMES = ['Hours', 'Minutes', 'Seconds'];

function pairsOf(value: string, count: number): string[] {
  const pieces = value.trim().split(':');
  const pairs = pieces.length >= 2
    ? pieces.slice(0, count).map(piece => piece.replace(/\D/g, '').slice(-2))
    : [];
  while (pairs.length < count) pairs.push('');
  return pairs;
}

export function timeField(options: TimeFieldOptions): string {
  const count = options.withSeconds ? 3 : 2;
  const pairs = options.value.trim() ? pairsOf(options.value, count) : Array<string>(count).fill('');
  const parts = pairs.map((pair, index) =>
    `<input class="tf-part" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="--" value="${escapeForPage(pair)}"` +
    ` data-tf-part="${index}" aria-label="${PART_NAMES[index]}">`);
  return `<span class="time-field ${options.className}" role="group" aria-label="${escapeForPage(options.label)}"` +
    ` data-time-field="${options.isDuration ? 'duration' : 'clock'}">` +
    `<input type="hidden"${options.name ? ` name="${escapeForPage(options.name)}"` : ''} value="${escapeForPage(hiddenValue(pairs))}"` +
    `${options.isRequired ? ` data-required="${escapeForPage(options.label)}"` : ''}${options.extra ?? ''}>` +
    parts.join('<i aria-hidden="true">:</i>') + '</span>';
}

// Empty when nothing is typed; otherwise every pair with its two digits.
function hiddenValue(pairs: string[]): string {
  if (pairs.every(pair => !pair)) return '';
  return pairs.map(pair => pair.padStart(2, '0')).join(':');
}

function partsOf(box: Element): HTMLInputElement[] {
  return Array.from(box.querySelectorAll<HTMLInputElement>('.tf-part'));
}

// The highest a pair can be: hours stop at 23 on a clock, minutes and seconds at 59.
function highest(box: HTMLElement, index: number): number {
  if (index > 0) return 59;
  return box.dataset.timeField === 'duration' ? 99 : 23;
}

// The hidden field takes the new value and tells the page it changed, as a typed box would.
function saveValue(box: HTMLElement): void {
  const hidden = box.querySelector<HTMLInputElement>('input[type="hidden"]');
  if (!hidden) return;
  const value = hiddenValue(partsOf(box).map(part => part.value));
  if (hidden.value === value) return;
  hidden.value = value;
  hidden.dispatchEvent(new Event('input', { bubbles: true }));
}

function moveTo(part: HTMLInputElement | undefined): void {
  if (!part) return;
  part.focus();
  part.select();
}

// Digits only. A pair that is full, or whose first digit can only be its first one (a 7 in the
// minutes is 07), is done and the next pair is picked.
export function handleTimeFieldInput(target: HTMLElement): void {
  if (!(target instanceof HTMLInputElement) || !target.classList.contains('tf-part')) return;
  const box = target.closest<HTMLElement>('.time-field');
  if (!box) return;
  const parts = partsOf(box);
  const index = parts.indexOf(target);
  let digits = target.value.replace(/\D/g, '').slice(0, 2);
  const top = highest(box, index);
  if (digits.length === 1 && Number(digits) * 10 > top) digits = '0' + digits;
  if (digits.length === 2 && Number(digits) > top) digits = String(top);
  target.value = digits;
  saveValue(box);
  if (digits.length === 2) moveTo(parts[index + 1]);
}

// Tapping a pair picks all of it, so what is typed replaces it.
export function handleTimeFieldFocus(target: HTMLElement): void {
  if (target instanceof HTMLInputElement && target.classList.contains('tf-part')) target.select();
}

// A single digit left in a pair becomes 0 and that digit when the pair is left.
export function handleTimeFieldBlur(target: HTMLElement): void {
  if (!(target instanceof HTMLInputElement) || !target.classList.contains('tf-part')) return;
  if (target.value.length === 1) target.value = '0' + target.value;
  const box = target.closest<HTMLElement>('.time-field');
  if (box) saveValue(box);
}

// Deleting from an empty pair goes back to the pair before; a colon or a full stop goes on
// to the next pair, for keyboards that have them.
export function handleTimeFieldKeys(event: KeyboardEvent): void {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.classList.contains('tf-part')) return;
  const box = target.closest<HTMLElement>('.time-field');
  if (!box) return;
  const parts = partsOf(box);
  const index = parts.indexOf(target);
  if (event.key === 'Backspace' && !target.value && index > 0) {
    event.preventDefault();
    const before = parts[index - 1];
    before.value = before.value.slice(0, -1);
    before.focus();
    // Focusing picks the whole pair; here the cursor stays after what is left of it.
    before.setSelectionRange(before.value.length, before.value.length);
    saveValue(box);
  } else if ((event.key === ':' || event.key === '.') && index < parts.length - 1) {
    event.preventDefault();
    moveTo(parts[index + 1]);
  }
}

// A whole time pasted into any pair (19:00, 1900, 00:43:51) fills every pair.
export function handleTimeFieldPaste(event: ClipboardEvent): void {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.classList.contains('tf-part')) return;
  const box = target.closest<HTMLElement>('.time-field');
  const text = event.clipboardData?.getData('text') ?? '';
  if (!box || text.replace(/\D/g, '').length <= 2) return;
  event.preventDefault();
  const parts = partsOf(box);
  const pairs = text.includes(':')
    ? pairsOf(text, parts.length)
    : (text.replace(/\D/g, '').match(/\d{1,2}/g) ?? []);
  parts.forEach((part, index) => {
    const pair = (pairs[index] ?? '').padStart(pairs[index] ? 2 : 0, '0');
    part.value = pair && Number(pair) > highest(box, index) ? String(highest(box, index)) : pair;
  });
  saveValue(box);
  moveTo(parts[Math.min(parts.length - 1, pairs.length)]);
}
