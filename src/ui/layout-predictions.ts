// The dates scroll as one sheet, like a spreadsheet: one scroll down moves every
// column together, under date heads that stay at the top. Across and down are two
// scrollers, so a swipe moves the sheet one way at a time. Every column starts at its
// top, with no empty lines added above it (Roxanne, 24 Nov), and the sheet opens with
// our group in view.

// How many ranges stay visible above the group this state is in. Near the top,
// where it is easy to read, but not pinned to the edge.
const ROWS_ABOVE = 2;

export function layoutPredictions(root: ParentNode): void {
  const strip = root.querySelector<HTMLElement>('.prediction-dates');
  const sheet = strip?.querySelector<HTMLElement>('.prediction-sheet');
  if (!strip || !sheet) return;
  // On a phone the page itself is not a fixed height, so the sheet is given the rest
  // of the screen; it then scrolls on its own, both ways, like on a computer.
  // The visible height is taken, not the window's: a phone browser's bar at the bottom
  // can sit over part of the window, and the sheet and its button would end under it.
  if (window.innerWidth < 1000) {
    strip.style.height = '';
    const top = strip.getBoundingClientRect().top + window.scrollY;
    const visibleHeight = Math.min(window.innerHeight, window.visualViewport?.height ?? window.innerHeight, visibleBottom());
    const below = pageSpaceBelow(strip);
    strip.style.height = Math.max(240, visibleHeight - top - below) + 'px';
  }
  placeSnapMarks(strip);
  const openAt = layoutStrip(strip, root);

  const columns = Array.from(sheet.querySelectorAll<HTMLElement>('.date-block-scroll'));
  const openOn = (top: number) => {
    strip.scrollLeft = openAt;
    sheet.scrollTop = top;
  };
  if (!columns.length) {
    openOn(0);
    return;
  }

  // Where our range is in the column the strip opens on (the next transfer), measured
  // from the column's top; the other columns can have it a little higher or lower.
  const nextColumn = sheet.querySelector<HTMLElement>('[data-next-transfer] .date-block-scroll');
  const openColumn = nextColumn?.querySelector('.group-row.is-us') ? nextColumn
    : columns.find(column => column.querySelector('.group-row.is-us'));
  const ourRange = openColumn?.querySelector<HTMLElement>('.group-row.is-us');
  if (!openColumn || !ourRange) {
    openOn(0);
    return;
  }
  const lowest = ourRange.getBoundingClientRect().top - openColumn.getBoundingClientRect().top;

  // Opens with a couple of ranges above our group in that column, as long as our range
  // itself stays in view.
  const headsHeight = sheet.querySelector<HTMLElement>('.date-block-top')?.offsetHeight ?? 0;
  const roomBelowHeads = sheet.clientHeight - headsHeight;
  const openingTop = openingPlace(openColumn, roomBelowHeads);
  const ourRangeHeight = ourRange.offsetHeight;
  const groupTop = Math.max(0, openingTop, lowest + ourRangeHeight - roomBelowHeads);
  openOn(groupTop);

  // The way back to our range: shown while it is out of sight above or below, at that
  // edge, and it brings the sheet back to where it opened.
  const toGroup = root.querySelector<HTMLElement>('[data-prediction-group]');
  if (toGroup) {
    toGroup.addEventListener('click', () => sheet.scrollTo({ top: groupTop, behavior: 'smooth' }));
    const place = () => {
      const isAbove = lowest + ourRangeHeight <= sheet.scrollTop + 4;
      const isBelow = lowest >= sheet.scrollTop + roomBelowHeads - 4;
      toGroup.hidden = !isAbove && !isBelow;
      toGroup.classList.toggle('on-top', isAbove);
      // Just under the date heads, when it sits at the top.
      toGroup.style.top = isAbove ? (strip.offsetTop + headsHeight + 10) + 'px' : '';
    };
    sheet.addEventListener('scroll', place, { passive: true });
    place();
  }
}

// Where the screen really ends. With its address bar at the bottom, Chrome on Android
// reports the window as tall as it would be with the bar hidden, and the bar covers the
// end of the page. Something fixed to the bottom of the screen is placed above the bar,
// so its place is the real end.
function visibleBottom(): number {
  const probe = document.createElement('div');
  probe.style.cssText = 'position: fixed; bottom: 0; left: 0; width: 1px; height: 1px; visibility: hidden;';
  document.body.appendChild(probe);
  const bottom = probe.getBoundingClientRect().bottom;
  probe.remove();
  return bottom || window.innerHeight;
}

// The places the strip settles on: one at the left edge of every date. The dates sit
// inside the sheet, which scrolls up and down, so the strip gets marks of its own.
function placeSnapMarks(strip: HTMLElement): void {
  for (const mark of Array.from(strip.querySelectorAll('.snap-mark'))) mark.remove();
  // Every column's place is read first and the marks added after: adding a mark between two reads made the
  // browser lay the whole page out again for each date, seconds on the real Timeline (10 Dec).
  const lefts = Array.from(strip.querySelectorAll<HTMLElement>('.date-block')).map(column => column.offsetLeft);
  for (const left of lefts) {
    const mark = document.createElement('div');
    mark.className = 'snap-mark';
    mark.style.left = left + 'px';
    strip.appendChild(mark);
  }
}

// How far down a column's rows its opening place is: the whole group this state is
// in, with a couple of ranges above it when there is room for both. Without such a
// group the column opens at its top.
function openingPlace(column: HTMLElement, room: number): number {
  const rows = Array.from(column.querySelectorAll<HTMLElement>('.group-row'));
  const inOurGroup = (row: HTMLElement) =>
    row.classList.contains('ours') || row.classList.contains('is-us');
  const firstIndex = rows.findIndex(inOurGroup);
  if (firstIndex < 0) return 0;

  let lastIndex = firstIndex;
  while (lastIndex + 1 < rows.length && inOurGroup(rows[lastIndex + 1])) lastIndex += 1;

  // Measured from where the rows start, below any empty lines added above them.
  const rowsTop = rows[0].getBoundingClientRect().top;
  const topOf = (row: HTMLElement) => row.getBoundingClientRect().top - rowsTop;
  const groupTop = topOf(rows[firstIndex]);
  const groupBottom = topOf(rows[lastIndex]) + rows[lastIndex].offsetHeight;

  // Take as many of the ranges above as still leave the whole group showing.
  for (let above = ROWS_ABOVE; above >= 1; above -= 1) {
    const start = topOf(rows[Math.max(0, firstIndex - above)]);
    if (groupBottom - start <= room) return Math.max(0, start);
  }
  return Math.max(0, groupTop);
}

// How much of the page lies under the strip, its padding included, so the page ends
// at the bottom of the screen instead of scrolling a little past it.
function pageSpaceBelow(strip: HTMLElement): number {
  const stripBottom = strip.getBoundingClientRect().bottom + window.scrollY;
  return Math.max(8, document.documentElement.scrollHeight - stripBottom);
}

// The strip of dates moves sideways: dragged with the mouse, scrolled with a
// trackpad or Shift and the wheel, or with the arrow keys. It is the only way across
// without a mouse that scrolls both ways, so it does not rely on one.
// Returns where across the strip opens.
function layoutStrip(strip: HTMLElement, root: ParentNode): number {
  // Open on the transfer that is next, a peek in from the left so the one before it
  // shows at the edge.
  const peek = parseFloat(getComputedStyle(strip).scrollPaddingLeft) || 0;
  const next = strip.querySelector<HTMLElement>('[data-next-transfer]');
  const openAt = next ? Math.max(0, next.offsetLeft - peek) : 0;

  // How far the pointer has to move before it counts as a drag rather than a click.
  const DRAG_THRESHOLD = 4;

  let pressedAt = 0;
  let scrollAtPress = 0;
  let isDragging = false;

  // Only a mouse is followed here. A finger already scrolls the strip by itself, and
  // moving it from here too made the two fight and the scroll slow and jumpy.
  strip.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pressedAt = event.clientX;
    scrollAtPress = strip.scrollLeft;
    isDragging = false;
  });

  strip.addEventListener('pointermove', event => {
    if (!pressedAt) return;
    const moved = event.clientX - pressedAt;
    if (!isDragging && Math.abs(moved) < DRAG_THRESHOLD) return;
    if (!isDragging) {
      isDragging = true;
      strip.classList.add('dragging');
      strip.setPointerCapture(event.pointerId);
    }
    strip.scrollLeft = scrollAtPress - moved;
    showStripFades(strip);
  });

  const letGo = () => {
    pressedAt = 0;
    if (!isDragging) return;
    isDragging = false;
    // Snapping comes back on, which settles the strip on whole columns again.
    strip.classList.remove('dragging');
  };
  strip.addEventListener('pointerup', letGo);
  strip.addEventListener('pointercancel', letGo);
  // A drag that ends over a row must not also count as a click on that row.
  strip.addEventListener('click', event => {
    if (strip.classList.contains('dragging')) event.stopPropagation();
  }, true);

  strip.addEventListener('scroll', () => showStripFades(strip), { passive: true });
  showStripFades(strip);

  const page = strip.closest<HTMLElement>('.predictions-page');
  const sheet = strip.querySelector<HTMLElement>('.prediction-sheet');
  const back = root.querySelector<HTMLElement>('[data-prediction-back]');
  if (back && next && page) {
    back.addEventListener('click', () => strip.scrollTo({ left: openAt, behavior: 'smooth' }));
    const place = () => placeWayBack(back, strip, next, page);
    strip.addEventListener('scroll', place, { passive: true });
    // Once the strip has opened on the next transfer.
    requestAnimationFrame(place);
  }
  if (page && sheet) setUpSides(page, strip, sheet);
  if (page) wakeTabsOnScroll(page, strip, sheet);
  return openAt;
}

// How many dates one arrow moves: the six the page shows (Roxanne, 7 Dec: "arrows move 6 cards at a time").
const DATES_PER_STEP = 6;

// The arrows on a computer: in the middle of the dates' height, or of the screen's when the dates are taller (Roxanne,
// 7 Dec: "the arrows centered vertically with the height of the cards when they're not screen height or bigger"). An
// arrow with no dates left on its side is gone, keeping its place.
function setUpSides(page: HTMLElement, strip: HTMLElement, sheet: HTMLElement): void {
  for (const arrow of Array.from(page.querySelectorAll<HTMLElement>('[data-prediction-step]'))) {
    // The page is not drawn again for a step: drawing again would open it back on the next transfer.
    arrow.addEventListener('click', event => {
      event.stopPropagation();
      const column = sheet.querySelector<HTMLElement>('.date-block');
      const gap = parseFloat(getComputedStyle(sheet).columnGap) || 0;
      const step = column ? column.offsetWidth + gap : strip.clientWidth;
      strip.scrollBy({ left: Number(arrow.dataset.predictionStep) * DATES_PER_STEP * step, behavior: 'smooth' });
    });
  }
  const place = () => {
    // The cards' height: the tallest date, or the sheet's when the dates are taller than the screen.
    const tallest = Math.max(0, ...Array.from(sheet.querySelectorAll<HTMLElement>('.date-block')).map(one => one.offsetHeight));
    const shownHeight = Math.min(tallest || sheet.clientHeight, sheet.clientHeight);
    const middle = strip.offsetTop + shownHeight / 2;
    for (const side of Array.from(page.querySelectorAll<HTMLElement>('.prediction-side'))) side.style.top = middle + 'px';
    const canGoLeft = strip.scrollLeft > 1;
    const canGoRight = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
    page.querySelector('[data-prediction-step="-1"]')?.classList.toggle('gone', !canGoLeft);
    page.querySelector('[data-prediction-step="1"]')?.classList.toggle('gone', !canGoRight);
  };
  strip.addEventListener('scroll', place, { passive: true });
  requestAnimationFrame(place);
}

// On a phone the ways back float over the lists: shown while the dates move and for 2 seconds after, then they fade,
// up and down as well as across (Roxanne, 7 Dec).
function wakeTabsOnScroll(page: HTMLElement, strip: HTMLElement, sheet: HTMLElement | null): void {
  let sleepTimer = 0;
  const wake = () => {
    page.classList.add('tabs-awake');
    window.clearTimeout(sleepTimer);
    sleepTimer = window.setTimeout(() => page.classList.remove('tabs-awake'), 2000);
  };
  strip.addEventListener('scroll', wake, { passive: true });
  sheet?.addEventListener('scroll', wake, { passive: true });
  wake();
}

// The way back to the next transfer: hidden while that date is on screen; otherwise
// shown, its arrow pointing to the side the date went off. On a computer it sits under
// the arrow of that side.
function placeWayBack(back: HTMLElement, strip: HTMLElement, next: HTMLElement, page: HTMLElement): void {
  const stripBox = strip.getBoundingClientRect();
  const nextBox = next.getBoundingClientRect();
  const isLeft = nextBox.right < stripBox.left + 24;
  const isRight = nextBox.left > stripBox.right - 24;
  back.hidden = !isLeft && !isRight;
  back.classList.toggle('on-left', isLeft);
  back.classList.toggle('on-right', isRight);
  // Only a computer has the side arrows; on a phone the tab stays on the page itself, which shows it (the phone hides the
  // arrows' box, and the tab with it).
  const computer = window.matchMedia('(min-width: 1000px)').matches;
  const side = page.querySelector<HTMLElement>(`.prediction-side.${isRight ? 'right' : 'left'}`);
  if (computer && side && (isLeft || isRight) && back.parentElement !== side) side.append(back);
  if (!computer && back.parentElement !== page) page.append(back);
}

function showStripFades(strip: HTMLElement): void {
  const canGoLeft = strip.scrollLeft > 1;
  const canGoRight = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
  strip.classList.toggle('can-left', canGoLeft);
  strip.classList.toggle('can-right', canGoRight);
}
