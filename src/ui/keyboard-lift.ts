// The phone's keyboard and whatever is open over the page with a box to type in (her, 26 Dec 00:33 and 00:36: "when
// that keyboard rises ... move the panel upwards so it's above the keyboard"; "every pop-up ... It has to be above the
// keyboard. Can we make that a generic thing?"). One rule for the whole site: while the keyboard is up, the pop-up that
// holds the box being typed in is moved up just far enough to end above the keyboard, smoothly; one that is not covered
// does not move. A pop-up too tall for what is left of the screen moves until its box shows.
const FIELDS = 'input, textarea, select, [contenteditable="true"]';
const GAP = 8;
let lifted: HTMLElement | null = null, liftedBy = 0;

// The pop-up a box is in: one named as such, or the nearest thing that stays on the screen while the page scrolls.
function popOf(field: HTMLElement): HTMLElement | null {
  const named = field.closest<HTMLElement>('.sp-pop-card, dialog, [role="dialog"], [role="alertdialog"]');
  if (named) return named;
  for (let at = field.parentElement; at && at !== document.body; at = at.parentElement) if (getComputedStyle(at).position === 'fixed') return at;
  return null;
}

function lift(): void {
  const screen = window.visualViewport;
  if (!screen) return;
  // Not while the page is zoomed, and not for the address bar coming and going.
  const covered = screen.scale > 1.01 ? 0 : Math.round(window.innerHeight - screen.height - screen.offsetTop);
  const field = document.activeElement;
  const pop = covered >= 80 && field instanceof HTMLElement && field.matches(FIELDS) ? popOf(field) : null;
  if (lifted && lifted !== pop) {
    if (lifted.isConnected) lifted.style.translate = '';
    lifted = null; liftedBy = 0;
  }
  if (!pop || !(field instanceof HTMLElement)) return;
  const had = pop === lifted ? liftedBy : 0, edge = screen.offsetTop + screen.height - GAP;
  const box = pop.getBoundingClientRect();
  const fits = box.height <= edge - GAP;
  const need = Math.max(0, Math.round((fits ? box.bottom : field.getBoundingClientRect().bottom + GAP) + had - edge));
  // A pop-up drawn again while the keyboard is up is put where it was at once; a keyboard rising or falling moves it smoothly.
  pop.style.transition = pop === lifted ? 'translate 180ms ease-out' : 'none';
  pop.style.translate = need ? `0 ${-need}px` : '';
  lifted = pop; liftedBy = need;
}

export function startKeyboardLift(): void {
  const screen = window.visualViewport;
  if (!screen) return;
  screen.addEventListener('resize', lift);
  screen.addEventListener('scroll', lift);
  document.addEventListener('focusin', lift);
  document.addEventListener('focusout', () => window.setTimeout(lift, 0));
  // The page draws itself again while one types: what is drawn anew is put back before it is shown.
  new MutationObserver(() => { if (lifted && !lifted.isConnected) lift(); }).observe(document.body, { childList: true, subtree: true });
}
