// Turns the site into an app on the phone: installs the worker that keeps the site on the device (public/sw.js).
// Not on the local renders (localhost), so screenshots always show the fresh build.
export function startAppWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
