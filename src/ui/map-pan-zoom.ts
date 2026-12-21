// Any map drawn as an SVG moves like a map on the web (Roxanne, 11 Dec: "This map should act like any other map, like a
// Google map. We should be able to zoom in and out and drag"), on a phone too: the wheel or a pinch zooms around the
// point under it, a drag with the mouse or one finger moves it, and a double tap (or double click) brings the whole map
// back ("double tap should bring it back to normal"), or zooms in where the whole map shows. Never smaller than the whole map, never dragged
// off it. A map takes part by carrying data-pan-key (which map it is, so its view stays across redraws) and
// data-base-view (its whole view box, "x y width height").
// main.ts calls applyMapViews after every draw, before the names are fitted, and watchMapPanZoom once.

interface View { x: number; y: number; width: number; height: number }
// A first view given by how close it is rather than how much it shows: its middle, and how many map units one screen
// pixel is; it becomes a view once the map's box has a size (the Hive map opens at a tile size, her, 16 Dec 14:02).
// bestMiddle: where to put the middle once the screen's size is known (the Hive map: where the most players fit).
interface CloseView { middleX: number; middleY: number; unitsPerPixel: number; bestMiddle?: (width: number, height: number) => [number, number] }
const closeViews = new Map<string, CloseView>();

const MOST_ZOOM = 4;
const views = new Map<string, View>();
let whenMoved: () => void = () => undefined;

function baseOf(map: SVGSVGElement): View | null {
  const numbers = (map.dataset.baseView ?? '').split(/\s+/).map(Number);
  if (numbers.length !== 4 || numbers.some(number => !Number.isFinite(number))) return null;
  return { x: numbers[0], y: numbers[1], width: numbers[2], height: numbers[3] };
}

// Keeps a view inside the whole map, between the whole map and MOST_ZOOM times closer (a map may allow more with
// data-most-zoom: the state's map is 1200 tiles across).
// A map with data-fill takes the shape of the box it sits in (the Hive map; her, 15 Dec 16:51: "the box will take the
// shape of the surface it's in, because it's just a window to look at the map"): its view has the box's proportions,
// and where the whole map is narrower than the view it sits in the middle.
function kept(view: View, base: View, map: SVGSVGElement): View {
  const most = mostOf(map);
  const aspect = map.dataset.fill && map.clientWidth && map.clientHeight ? map.clientHeight / map.clientWidth : base.height / base.width;
  const widest = map.dataset.fill ? Math.max(base.width, base.height / aspect) : base.width;
  const width = Math.min(widest, Math.max(base.width / most, view.width));
  const height = width * aspect;
  const within = (start: number, size: number, from: number, whole: number) =>
    size >= whole ? from + (whole - size) / 2 : Math.min(from + whole - size, Math.max(from, start));
  // A view asked for in another shape keeps its middle.
  const startX = view.x + (view.width - width) / 2, startY = view.y + (view.height - height) / 2;
  return { x: within(startX, width, base.x, base.width), y: within(startY, height, base.y, base.height), width, height };
}

function mostOf(map: SVGSVGElement): number {
  return Number(map.dataset.mostZoom) || MOST_ZOOM;
}

// A map's first view when it has none yet (the state's map opens on the alliance's area).
export function startMapView(key: string, view: View): void {
  if (!views.has(key)) views.set(key, view);
}

// A map with data-remember-view keeps where it was left and how close across reloads (the Hive map; her, 17 Dec 14:58:
// "save the coordinates and the zoom from my current view, it gets reset on every reload"): its middle and how many
// map units one screen pixel is, kept in this browser.
const REMEMBERED = 'map-view:';
let rememberTimer = 0;
function remember(map: SVGSVGElement, view: View): void {
  if (!map.dataset.rememberView || !map.clientWidth) return;
  window.clearTimeout(rememberTimer);
  rememberTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(REMEMBERED + (map.dataset.panKey ?? ''), JSON.stringify({ middleX: view.x + view.width / 2,
        middleY: view.y + view.height / 2, unitsPerPixel: view.width / map.clientWidth }));
    } catch { /* storage off: the view is only kept until the page reloads */ }
  }, 300);
}
function remembered(key: string): CloseView | null {
  try {
    const kept = JSON.parse(localStorage.getItem(REMEMBERED + key) ?? 'null');
    return kept && [kept.middleX, kept.middleY, kept.unitsPerPixel].every(Number.isFinite) && kept.unitsPerPixel > 0 ? kept : null;
  } catch { return null; }
}

// A map with data-slide (the Hive map; her, 18 Dec 03:47: lag) moves and zooms by sliding and scaling the picture the
// browser already drew while it is being moved, and draws itself again at the new view once it stops (or once the
// picture would grow blurry): laying out its thousands of shapes on every step of a move was the lag. The map sits in a
// box of its own that hides what slides past its edges.
const drawnViews = new Map<SVGSVGElement, View>();
const SETTLE_MS = 160;
let settleTimer = 0;
function show(map: SVGSVGElement, view: View, moving = false): void {
  views.set(map.dataset.panKey ?? '', view);
  remember(map, view);
  const drawn = drawnViews.get(map);
  if (moving && map.dataset.slide && drawn && map.isConnected) {
    const scale = drawn.width / view.width;
    if (scale > 0.6 && scale < 1.6) {
      const pixels = map.clientWidth / view.width;
      // plain ice where the map slides in, once it is close enough that the state fills the box
      const base = baseOf(map);
      map.parentElement?.classList.toggle('sliding', !!base && view.width < base.width / 2);
      map.style.transform = `translate(${((drawn.x - view.x) * pixels).toFixed(2)}px, ${((drawn.y - view.y) * pixels).toFixed(2)}px) scale(${scale.toFixed(5)})`;
      map.dispatchEvent(new Event('mapview'));
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => { const now = views.get(map.dataset.panKey ?? ''); if (now && map.isConnected) show(map, now); }, SETTLE_MS);
      return;
    }
  }
  map.setAttribute('viewBox', `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.width.toFixed(2)} ${view.height.toFixed(2)}`);
  if (map.style.transform) { map.style.transform = ''; map.parentElement?.classList.remove('sliding'); }
  drawnViews.set(map, view);
  closeness(map, view);
}
// The map's box on the screen as laid out, not as slid: for a sliding map, the box it sits in.
export function mapBoxOf(map: SVGSVGElement): DOMRect {
  return (map.dataset.slide && map.parentElement ? map.parentElement : map).getBoundingClientRect();
}
// What the map shows now, slid or drawn.
export function shownViewOf(map: SVGSVGElement): View | null {
  return viewOf(map);
}

// What depends on how close the map is: its unit, its classes; and who listens hears that it moved.
function closeness(map: SVGSVGElement, view: View): void {
  // The map's width read once, before anything is written: a read after a write makes the browser restyle the whole map
  // first (19 Dec: most of the time spent zooming the Hive map).
  const width = map.clientWidth, height = map.clientHeight;
  if (!width) { map.dispatchEvent(new Event('mapview')); return; }
  const perPixel = view.width / width;
  // How far zoomed in: 1 fully zoomed out on any screen, 2 at twice that (the widest view kept() allows over this view).
  const base = baseOf(map);
  const widest = base ? (map.dataset.fill && height ? Math.max(base.width, base.height / (height / width)) : base.width) : view.width;
  const zoom = widest / view.width;
  // How many of the map's units one screen pixel is, so its labels can keep their size on the screen at any zoom. Set
  // in steps of 3%, and only when it changes: each change restyles every label (the step is too small to see).
  const unit = String(Math.exp(Math.round(Math.log(perPixel) / 0.03) * 0.03));
  if (map.style.getPropertyValue('--map-unit') !== unit) map.style.setProperty('--map-unit', unit);
  // A map can show its small labels only when close enough (data-close-below: map units per screen pixel), the same on a
  // phone as on a monitor.
  if (map.dataset.closeBelow) map.classList.toggle('close-view', perPixel <= Number(map.dataset.closeBelow));
  // And it can know when it is closer than a given closeness (data-very-close-below), as the Hive map past its opening zoom.
  if (map.dataset.veryCloseBelow) map.classList.toggle('very-close', perPixel < Number(map.dataset.veryCloseBelow));
  // And when it is farther than a given closeness (data-very-far-above), as the Hive map where a tile is a few pixels.
  if (map.dataset.veryFarAbove) map.classList.toggle('very-far', perPixel > Number(map.dataset.veryFarAbove));
  // And any other steps of closeness it names (data-steps="class:units per pixel,..."): the class is on past that point.
  if (map.dataset.steps) for (const step of map.dataset.steps.split(',')) {
    const [name, above] = step.split(':');
    map.classList.toggle(name, perPixel > Number(above));
  }
  // And any fades it names (data-fades="name:start:full,...", in map units a screen pixel or zoom levels): --name goes from 0 where the
  // fade starts to 1 where it is full, in steps of 5% (each change restyles what uses it); the class name-on is set
  // once it has started and name-full once it is full (the Hive map's ground layers, 21 Dec).
  // data-fades-by="zoom": the fades' points are zoom levels (1 fully zoomed out), the same steps on every screen (her,
  // 21 Dec 17:49: "it should depend on the zoom level of course"); otherwise map units a screen pixel.
  const measure = map.dataset.fadesBy === 'zoom' ? zoom : perPixel;
  if (map.dataset.fades) for (const fade of map.dataset.fades.split(',')) {
    const [name, start, full] = fade.split(':');
    const t = Math.min(1, Math.max(0, Math.log(measure / Number(start)) / Math.log(Number(full) / Number(start))));
    const value = String(Math.round(t * 20) / 20);
    if (map.style.getPropertyValue(`--${name}`) !== value) map.style.setProperty(`--${name}`, value);
    map.classList.toggle(`${name}-on`, t > 0);
    map.classList.toggle(`${name}-full`, t >= 1);
  }
  // Whoever shows where the map is (the Hive map's bar) hears that it moved.
  map.dispatchEvent(new Event('mapview'));
}

function viewOf(map: SVGSVGElement): View | null {
  const base = baseOf(map);
  if (!base) return null;
  return views.get(map.dataset.panKey ?? '') ?? base;
}

// A map's first view by closeness, when it has none yet: the same tile size on a phone as on a monitor.
export function startMapViewAt(key: string, close: CloseView): void {
  if (!views.has(key) && !closeViews.has(key)) closeViews.set(key, close);
}

// Moves a map so a point of its drawing is in the middle, at the same zoom (the Hive map's "go to X Y").
export function centreMapView(key: string, middleX: number, middleY: number): void {
  const view = views.get(key);
  if (!view) return;
  views.set(key, { ...view, x: middleX - view.width / 2, y: middleY - view.height / 2 });
  // Shown at once, without waiting for the page to be drawn again.
  const map = document.querySelector<SVGSVGElement>(`svg[data-pan-key="${CSS.escape(key)}"]`);
  if (map) show(map, views.get(key) as View);
}

// Shows a map whole again (its drawing changed, as when the view is switched).
export function forgetMapView(key: string): void {
  views.delete(key);
}

// Puts each map back where the person left it after the page is drawn again.
// A map whose steps go by zoom level (data-fades-by="zoom") counts again when its box changes size, as on going full
// screen: how far zoomed out it can be depends on its shape.
const watchedSizes = new WeakSet<SVGSVGElement>();
const sizeWatcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
  for (const entry of entries) {
    const map = entry.target as SVGSVGElement, drawn = drawnViews.get(map);
    if (drawn && map.isConnected) closeness(map, drawn);
  }
});
export function applyMapViews(): void {
  for (const map of Array.from(document.querySelectorAll<SVGSVGElement>('svg[data-pan-key]'))) {
    if (map.dataset.fadesBy === 'zoom' && sizeWatcher && !watchedSizes.has(map)) { watchedSizes.add(map); sizeWatcher.observe(map); }
    const base = baseOf(map);
    const key = map.dataset.panKey ?? '';
    const close = (map.dataset.rememberView && !views.has(key) ? remembered(key) : null) ?? closeViews.get(key);
    if (base && close && !views.has(key) && map.clientWidth && map.clientHeight) {
      const width = map.clientWidth * close.unitsPerPixel, height = map.clientHeight * close.unitsPerPixel;
      const [middleX, middleY] = close.bestMiddle ? close.bestMiddle(width, height) : [close.middleX, close.middleY];
      views.set(key, { x: middleX - width / 2, y: middleY - height / 2, width, height });
      closeViews.delete(key);
    }
    const view = views.get(key);
    if (base && view) show(map, kept(view, base, map));
    // A map shown whole still gets its closeness classes (the Hive map's steps).
    // (The whole base fits in the frame: its width on screen is what the tighter side leaves.)
    else if (base && map.clientWidth && map.clientHeight) closeness(map, { ...base, width: Math.max(base.width, base.height * map.clientWidth / map.clientHeight) });
  }
}

// Zooms a map around its middle (the Hive map's − and +, Ctrl + and Ctrl −).
export function zoomMapBy(map: SVGSVGElement, factor: number): void {
  const box = mapBoxOf(map);
  zoomAround(map, factor, box.left + box.width / 2, box.top + box.height / 2);
}
// Shows a map whole (the Hive map's whole-map button, Ctrl 0).
export function showWholeMap(map: SVGSVGElement): void {
  const base = baseOf(map);
  if (!base) return;
  show(map, kept({ ...base }, base, map));
  whenMoved();
}

// Zooms a map by a factor around a point on the screen.
function zoomAround(map: SVGSVGElement, factor: number, clientX: number, clientY: number, sliding = false): void {
  const base = baseOf(map);
  const view = viewOf(map);
  if (!base || !view) return;
  const box = mapBoxOf(map);
  if (!box.width) return;
  const pointX = view.x + (clientX - box.left) / box.width * view.width;
  const pointY = view.y + (clientY - box.top) / box.height * view.height;
  const width = view.width / factor;
  const height = view.height / factor;
  show(map, kept({ x: pointX - (pointX - view.x) / factor, y: pointY - (pointY - view.y) / factor, width, height }, base, map), sliding);
  whenMoved();
}

// A second tap close in time and place to the first: back to the whole map, or twice closer where it is whole.
let lastTap = { time: 0, x: 0, y: 0 };
function doubleTap(map: SVGSVGElement, event: PointerEvent): void {
  const now = event.timeStamp;
  const near = Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 30;
  if (now - lastTap.time < 350 && near) {
    lastTap = { time: 0, x: 0, y: 0 };
    const base = baseOf(map);
    const view = viewOf(map);
    if (!base || !view) return;
    if (view.width < base.width - 0.5) { show(map, kept(base, base, map)); whenMoved(); }
    else zoomAround(map, 2, event.clientX, event.clientY);
    return;
  }
  lastTap = { time: now, x: event.clientX, y: event.clientY };
}

// Fingers or the mouse on a map: where each started and the view at that moment.
const pointers = new Map<number, { x: number; y: number }>();
let held: { map: SVGSVGElement; view: View; moved: boolean; spread: number; middleX: number; middleY: number } | null = null;
let swallowClick = false;

function middleAndSpread(): { x: number; y: number; spread: number } {
  const points = Array.from(pointers.values());
  const x = points.reduce((sum, point) => sum + point.x, 0) / points.length;
  const y = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const spread = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;
  return { x, y, spread };
}

function restart(map: SVGSVGElement): void {
  const view = viewOf(map);
  if (!view) return;
  const { x, y, spread } = middleAndSpread();
  held = { map, view, moved: held?.moved ?? false, spread, middleX: x, middleY: y };
}

// Starts watching the page's maps. busy() says when something else owns the press (a player being moved on the map).
export function watchMapPanZoom(onMoved: () => void, busy: () => boolean): void {
  whenMoved = onMoved;
  document.addEventListener('wheel', event => {
    const map = (event.target as Element | null)?.closest?.<SVGSVGElement>('svg[data-pan-key]');
    if (!map) return;
    event.preventDefault();
    const lines = event.deltaMode === 1 ? 33 : 1;
    // A map that scrolls (data-wheel="scroll", the Hive map; her, 15 Dec 15:37): the wheel moves it up and down, the
    // mouse's side wheel (or Shift) left and right, and Ctrl with the wheel zooms (a touchpad pinch arrives that way too).
    if (map.dataset.wheel === 'scroll' && !event.ctrlKey) {
      const view = viewOf(map);
      const base = baseOf(map);
      const box = mapBoxOf(map);
      if (!view || !base || !box.width) return;
      // The side wheel moves it sideways, and so does Shift with the wheel, as in Figma (her, 17 Dec 21:57, in place
      // of 16 Dec 16:51).
      const sideways = event.shiftKey && !event.deltaX;
      const across = sideways ? event.deltaY : event.deltaX;
      const down = sideways ? 0 : event.deltaY;
      const unit = view.width / box.width;
      show(map, kept({ ...view, x: view.x + across * lines * unit, y: view.y + down * lines * unit }, base, map), true);
      whenMoved();
      return;
    }
    zoomAround(map, Math.exp(-event.deltaY * (event.deltaMode === 1 ? 0.05 : 0.0015)), event.clientX, event.clientY, true);
  }, { passive: false });
  document.addEventListener('pointerdown', event => {
    const map = (event.target as Element | null)?.closest?.<SVGSVGElement>('svg[data-pan-key]');
    if (!map || busy() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!held) swallowClick = false;
    restart(map);
  });
  document.addEventListener('pointermove', event => {
    if (!held || !pointers.has(event.pointerId)) return;
    if (busy()) { pointers.clear(); held = null; return; }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const base = baseOf(held.map);
    const box = mapBoxOf(held.map);
    if (!base || !box.width) return;
    const { x, y, spread } = middleAndSpread();
    if (!held.moved && Math.hypot(x - held.middleX, y - held.middleY) < 5 && Math.abs(spread - held.spread) < 5) return;
    held.moved = true;
    // A pinch zooms around the middle of the two fingers, and both drags move the map with them.
    const factor = held.spread && spread ? spread / held.spread : 1;
    const width = held.view.width / factor;
    const height = held.view.height / factor;
    const startX = held.view.x + (held.middleX - box.left) / box.width * held.view.width;
    const startY = held.view.y + (held.middleY - box.top) / box.height * held.view.height;
    const view = {
      x: startX - (x - box.left) / box.width * width,
      y: startY - (y - box.top) / box.height * height,
      width, height
    };
    show(held.map, kept(view, base, held.map), true);
    whenMoved();
  });
  const release = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId) || !held) return;
    if (held.moved) swallowClick = true;
    else if (!pointers.size) doubleTap(held.map, event);
    if (pointers.size) restart(held.map);
    else held = null;
  };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  // A drag that moved the map is not also a tap on the tile under it.
  document.addEventListener('click', event => {
    if (!swallowClick) return;
    swallowClick = false;
    if ((event.target as Element | null)?.closest?.('svg[data-pan-key]')) { event.stopPropagation(); event.preventDefault(); }
  }, true);
}
