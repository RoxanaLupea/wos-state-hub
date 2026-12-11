// Every pop-up that opens from the bottom of a phone (the filter lists, the Invites details and profiles) closes when it
// is dragged down: from its grab bar at any time, or from anywhere on it once its list is scrolled to the top (Roxanne,
// 29 Nov: "When i have a pop-up open from the bottom on the phone, closing it by dragging it down from the top doesn't
// work"). It follows the finger; let go far or fast enough and it slides away and closes as a tap outside it does,
// otherwise it slides back.

const SHEETS = '.filters-sheet, .sheet-wrap > .sheet';
const PHONE = '(max-width: 999px)';
// The grab bar's strip at the top of a sheet.
const HANDLE_HEIGHT = 44;

let drag: {
  sheet: HTMLElement; scroller: HTMLElement; startX: number; startY: number; startTime: number;
  fromHandle: boolean; moving: boolean; distance: number;
} | null = null;

// What a tap outside the sheet would hit: the shade behind a filter list, the wrap around an Invites sheet.
function closerOf(sheet: HTMLElement): HTMLElement | null {
  const shade = sheet.previousElementSibling;
  if (shade instanceof HTMLElement && shade.matches('.filters-shade')) return shade;
  const wrap = sheet.parentElement;
  return wrap && wrap.matches('.sheet-wrap') ? wrap : null;
}

// What scrolls under the finger: the nearest box between the finger and the sheet that scrolls up and down (a
// profile scrolls inside its sheet, not the sheet itself), else the sheet's list (Roxanne, 11 Dec, a video of a profile
// on the phone: scrolling back up closed the profile instead of scrolling).
function scrollerOf(sheet: HTMLElement, touched: HTMLElement): HTMLElement {
  for (let box: HTMLElement | null = touched; box && box !== sheet.parentElement; box = box.parentElement) {
    const overflow = getComputedStyle(box).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && box.scrollHeight > box.clientHeight + 1) return box;
  }
  return sheet.querySelector<HTMLElement>(':scope > .filters-scroll') ?? sheet;
}

function slide(sheet: HTMLElement, to: string, then?: () => void): void {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  sheet.style.transition = still ? 'none' : 'transform 180ms ease-out';
  sheet.style.transform = to;
  window.setTimeout(() => {
    if (then) then();
    else { sheet.style.transition = ''; sheet.style.transform = ''; }
  }, still ? 0 : 190);
}

export function watchSheetDrags(isBusy: () => boolean): void {
  document.addEventListener('touchstart', event => {
    drag = null;
    if (!window.matchMedia(PHONE).matches || event.touches.length !== 1 || isBusy()) return;
    const sheet = (event.target as HTMLElement).closest<HTMLElement>(SHEETS);
    if (!sheet || !closerOf(sheet)) return;
    const touch = event.touches[0];
    drag = {
      sheet, scroller: scrollerOf(sheet, event.target as HTMLElement), startX: touch.clientX, startY: touch.clientY, startTime: Date.now(),
      fromHandle: touch.clientY - sheet.getBoundingClientRect().top < HANDLE_HEIGHT, moving: false, distance: 0
    };
  }, { passive: true });

  document.addEventListener('touchmove', event => {
    if (!drag || isBusy()) return;
    const touch = event.touches[0];
    const down = touch.clientY - drag.startY;
    if (!drag.moving) {
      const across = Math.abs(touch.clientX - drag.startX);
      // A pull down that is not a scroll of the list: from the grab bar, or with the list already at its top.
      if (down > 6 && down > across && (drag.fromHandle || drag.scroller.scrollTop <= 0)) {
        drag.moving = true;
        drag.startY = touch.clientY;
      } else if (Math.abs(down) > 6 || across > 6) { drag = null; return; }
      else return;
    }
    event.preventDefault();
    drag.distance = Math.max(0, touch.clientY - drag.startY);
    drag.sheet.style.transition = 'none';
    drag.sheet.style.transform = `translateY(${drag.distance}px)`;
  }, { passive: false });

  const end = () => {
    if (!drag) return;
    const { sheet, moving, distance, startTime } = drag;
    drag = null;
    if (!moving) return;
    const speed = distance / Math.max(1, Date.now() - startTime);
    if (distance > Math.min(160, sheet.offsetHeight * 0.25) || (distance > 30 && speed > 0.6)) {
      slide(sheet, 'translateY(100%)', () => closerOf(sheet)?.click());
    } else slide(sheet, 'translateY(0)');
  };
  document.addEventListener('touchend', end);
  document.addEventListener('touchcancel', end);
}
