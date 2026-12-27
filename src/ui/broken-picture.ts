// A player's picture that fails to load shows the game's logo under a dark veil with the
// torn-picture sign, so it is clear the picture did not load (Roxanne, 27 Nov). A player
// with no picture yet keeps the first letter of their name (pictureOf).
import { escapeForPage } from './escape.ts';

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

// Where a player's picture is. A player who never chose one has the game's default, which Whiteout Stats gives as a path
// on its own site ("/assets/icons/hero_headpic_50000.png"); written whole it loads, left as a path it was asked of this
// site and failed, for 164 of the state's 676 players (Roxanne, 27 Dec 19:29: "I want all the photos correctly").
const STATS_SITE = 'https://api.whiteoutstats.com';
export function pictureAddress(address: string): string {
  return address.startsWith('/assets/') ? STATS_SITE + address : address;
}

// A player's picture from the game, or the logo while that picture has just failed.
export function playerPictureMarkup(given: string): string {
  const address = pictureAddress(given);
  const failed = failedAt.get(address);
  if (failed !== undefined && Date.now() - failed < DRAWN_AGAIN_AFTER) return brokenPicture();
  failedAt.delete(address);
  return `<img src="${escapeForPage(address)}" alt="" data-player-picture>`;
}

// Once, when the site starts: a player's picture that fails is tried again, and swapped for the logo when it fails twice.
export function watchBrokenPictures(): void {
  document.addEventListener('error', event => {
    const picture = event.target;
    if (!(picture instanceof HTMLImageElement) || !picture.hasAttribute('data-player-picture')) return;
    const address = picture.getAttribute('src') ?? '';
    if (!picture.hasAttribute('data-tried-again')) {
      picture.setAttribute('data-tried-again', '');
      window.setTimeout(() => { if (picture.isConnected) picture.src = address; }, TRIED_AGAIN_AFTER);
      return;
    }
    failedAt.set(address, Date.now());
    const holder = document.createElement('template');
    holder.innerHTML = brokenPicture();
    picture.replaceWith(holder.content);
  }, true);
}
