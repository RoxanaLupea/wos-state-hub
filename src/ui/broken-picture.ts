// A player's picture that fails to load shows the game's logo under a dark veil with the
// torn-picture sign, so it is clear the picture did not load (Roxanne, 27 Nov). A player
// with no picture yet keeps the first letter of their name (pictureOf).
import { escapeForPage } from './escape.ts';
import { storedPictureAddress } from '../data/database.ts';

const LOGO = (import.meta.env?.BASE_URL ?? './') + 'images/wos-logo.webp';
const TORN_PICTURE = '<svg viewBox="0 0 24 24" class="pic-torn" fill="none" stroke="currentColor" stroke-width="1.7"' +
  ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M3 5a2 2 0 0 1 2-2h9l-2 5 3 3-2 4 2 6H5a2 2 0 0 1-2-2z"/>' +
  '<path d="M17 3h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-1l-2-6 2-4-3-3 1.5-3"/>' +
  '<circle cx="8" cy="8" r="1.5"/><path d="M3 16l4-4 3 3"/></svg>';

// When each picture last failed. A failure is never final (Roxanne, 27 Dec 19:13, of a picture that had loaded before and
// whose address still answered: "If whatever we get is broken, we use the last thing that we had that wasn't broken"):
// one failed load, a moment without signal, must not leave the logo there for as long as the app stays open. So a
// picture that fails is tried once more a moment later, and after it has failed twice it is tried again on a later
// drawing; until then the next drawings show the logo straight away.
const failedAt = new Map<string, number>();
const TRIED_AGAIN_AFTER = 1500;
const DRAWN_AGAIN_AFTER = 30000;

export function brokenPicture(): string {
  return `<span class="pic-broken" title="The picture did not load"><img src="${LOGO}" alt="">` +
    `<span class="pic-veil">${TORN_PICTURE}</span></span>`;
}

// A player's picture as the game data gives it, written whole. A player who never chose one has the game's default,
// which Whiteout Stats gives as a path on its own site ("/assets/icons/hero_headpic_50000.png"); left as a path it was
// asked of this site and failed, for 164 of the state's 676 players (Roxanne, 27 Dec 19:29: "I want all the photos
// correctly").
const STATS_SITE = 'https://api.whiteoutstats.com';
export function wholePictureAddress(given: string): string {
  return given.startsWith('/assets/') ? STATS_SITE + given : given;
}

// Where the site loads a player's picture from: its own store, which fetched it once and keeps it (her, 27 Dec 19:52:
// "Do we depend on what some other site is showing instead of requesting it, getting it, storing it ourselves, and then
// only changing it when a new one shows up?"). The store holds the pictures of the game's picture server and the default
// ones; any other address is asked as it is.
const HELD = [/^https:\/\/gof-formal-avatar\.akamaized\.net\/avatar\//, /^https:\/\/api\.whiteoutstats\.com\/assets\/icons\//];
export function pictureAddress(given: string): string {
  const whole = wholePictureAddress(given);
  return HELD.some(shape => shape.test(whole)) ? storedPictureAddress(whole) : whole;
}

// A player's picture, or the logo while that picture has just failed. From the store it is asked in a way the export may
// also draw it; should the store not have it, the picture's own address is asked next (the watcher below).
export function playerPictureMarkup(given: string): string {
  const whole = wholePictureAddress(given), address = pictureAddress(given);
  const failed = failedAt.get(address);
  if (failed !== undefined && Date.now() - failed < DRAWN_AGAIN_AFTER) return brokenPicture();
  failedAt.delete(address);
  const fromStore = address !== whole;
  return `<img src="${escapeForPage(address)}" alt="" data-player-picture${fromStore ? ` crossorigin="anonymous" data-own="${escapeForPage(whole)}"` : ''}>`;
}

// Once, when the site starts: a player's picture that fails is asked again, and swapped for the logo only when every way
// has failed: the store, then the picture's own address, then that address once more a moment later.
export function watchBrokenPictures(): void {
  document.addEventListener('error', event => {
    const picture = event.target;
    if (!(picture instanceof HTMLImageElement) || !picture.hasAttribute('data-player-picture')) return;
    const asked = picture.getAttribute('src') ?? '';
    const first = picture.getAttribute('data-first') ?? asked, own = picture.getAttribute('data-own');
    if (!picture.hasAttribute('data-first')) picture.setAttribute('data-first', first);
    if (own && asked !== own) {
      picture.removeAttribute('crossorigin');
      picture.src = own;
      return;
    }
    if (!picture.hasAttribute('data-tried-again')) {
      picture.setAttribute('data-tried-again', '');
      window.setTimeout(() => { if (picture.isConnected) picture.src = asked; }, TRIED_AGAIN_AFTER);
      return;
    }
    failedAt.set(first, Date.now());
    const holder = document.createElement('template');
    holder.innerHTML = brokenPicture();
    picture.replaceWith(holder.content);
  }, true);
}
