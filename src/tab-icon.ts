// The fox in the browser tab: dark on a light browser, light on a dark one (Roxanne, 3 Dec). favicon.svg switches by
// itself on a computer, but Chrome on Android shows its dark fox even on a dark browser (her screenshot, 3 Dec). The
// page knows the browser's mode on every device, so it picks the one-tone file itself and swaps it when the mode
// changes.
const DARK_BROWSER = window.matchMedia('(prefers-color-scheme: dark)');

function showTabIcon(): void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return;
  // Raise ?v= with the icon files' own (index.html), so browsers drop old copies.
  link.href = `/icons/favicon-${DARK_BROWSER.matches ? 'light' : 'dark'}.svg?v=4`;
}

export function startTabIcon(): void {
  showTabIcon();
  DARK_BROWSER.addEventListener('change', showTabIcon);
}
