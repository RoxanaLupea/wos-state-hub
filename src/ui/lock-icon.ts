// The site's one lock (her, 18 Dec 00:48: "Lock c everywhere"): an ice-blue body with a steel loop, as in the game.
// LOCK_DRAWING is its inside on a 24 x 24 grid, for drawings that place it themselves (the map); LOCK_ICON the whole icon.
export const LOCK_DRAWING =
  '<defs><linearGradient id="lock-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6FF"/><stop offset="1" stop-color="#2F7FD8"/></linearGradient>' +
  '<linearGradient id="lock-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F8FF"/><stop offset="1" stop-color="#8FA3C2"/></linearGradient></defs>' +
  '<path d="M8 11V8.2a4 4 0 0 1 8 0V11" fill="none" stroke="url(#lock-steel)" stroke-width="2.6" stroke-linecap="round"/>' +
  '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.8" fill="url(#lock-ice)" stroke="#DDF2FF" stroke-width="0.8"/>' +
  '<path d="M6.5 12.5h6" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1" stroke-linecap="round"/>' +
  '<circle cx="12" cy="15.2" r="1.5" fill="#123A73"/><rect x="11.35" y="15.6" width="1.3" height="2.6" rx="0.65" fill="#123A73"/>';
export const LOCK_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">${LOCK_DRAWING}</svg>`;
