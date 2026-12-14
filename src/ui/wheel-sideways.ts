// A row that scrolls only sideways (reward items, tabs, chips) gets no help from a mouse wheel, which scrolls up and
// down. With a mouse, turning the wheel over such a row moves it sideways until it reaches its end; then the page
// scrolls as usual. Touch screens and trackpads already scroll these rows and are left alone.

function sidewaysRowUnder(target: EventTarget | null, wheelDown: boolean): HTMLElement | null {
  let element = target instanceof Element ? target : null;
  while (element && element !== document.body) {
    if (element instanceof HTMLElement && element.scrollWidth > element.clientWidth + 1) {
      const style = getComputedStyle(element);
      const scrollsSideways = /(auto|scroll)/.test(style.overflowX);
      const scrollsDown = /(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 1;
      if (scrollsDown) return null;
      if (scrollsSideways) {
        const roomLeft = wheelDown ? element.scrollWidth - element.clientWidth - element.scrollLeft : element.scrollLeft;
        if (roomLeft > 1) return element;
      }
    } else if (element instanceof HTMLElement) {
      const style = getComputedStyle(element);
      if (/(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 1) return null;
    }
    element = element.parentElement;
  }
  return null;
}

export function letWheelScrollSidewaysRows(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.addEventListener('wheel', event => {
    if (event.shiftKey || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const row = sidewaysRowUnder(event.target, event.deltaY > 0);
    if (!row) return;
    const step = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * row.clientWidth : event.deltaY;
    row.scrollLeft += step;
    event.preventDefault();
  }, { passive: false });
}
