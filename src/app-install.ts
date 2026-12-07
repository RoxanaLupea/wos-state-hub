// "Install app" in the menu under the player's photo (Roxanne, 3 Dec: "I want us to be able to install it from
// the menu"). Chrome's own install pop-up is turned off ("I don't want that pop-up from Chrome to show up"): the
// browser's install box opens only from the menu. Browsers that let no site install itself (Safari on iPhone and
// Mac, Firefox on Android) get a pop-up with the steps instead, so people know it is an option. Where the site is
// already installed, or the browser cannot install it at all (Firefox on a computer), the item is not shown.

// What Chrome hands the site when it could install it; kept so the menu can open the install box later.
interface InstallOffer extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type StepsKind = 'iphone' | 'mac-safari' | 'firefox-android';

let installOffer: InstallOffer | null = null;
let installed = false;

function runsAsApp(): boolean {
  const iphoneApp = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return iphoneApp || window.matchMedia('(display-mode: standalone)').matches;
}

// The browsers that can install the site only by the person's own taps.
function stepsKind(): StepsKind | null {
  const agent = navigator.userAgent;
  const iPadAsMac = /Macintosh/.test(agent) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(agent) || iPadAsMac) return 'iphone';
  if (/Android/.test(agent) && /Firefox/.test(agent)) return 'firefox-android';
  const otherMacBrowser = /Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|OPR/.test(agent);
  if (/Macintosh/.test(agent) && /Safari/.test(agent) && !otherMacBrowser) return 'mac-safari';
  return null;
}

// Starts listening for the browser's install offer and for the app being installed. `changed` redraws the page,
// so the menu item appears or goes when that happens.
export function watchInstall(changed: () => void): void {
  installed = runsAsApp();
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();                 // no Chrome pop-up: the menu offers it
    installOffer = event as InstallOffer;
    changed();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installOffer = null;
    changed();
  });
}

// Whether the menu shows "Install app".
export function installOffered(): boolean {
  if (installed) return false;
  return installOffer !== null || stepsKind() !== null;
}

// The menu item was tapped: the browser's install box where the browser has one, otherwise the steps.
export function installApp(): void {
  if (installOffer) {
    const offer = installOffer;
    void offer.prompt().then(() => offer.userChoice).then(choice => {
      if (choice.outcome === 'accepted') installOffer = null;   // the browser offers it only once
    }).catch(() => undefined);
    return;
  }
  const kind = stepsKind();
  if (kind) showSteps(kind);
}

const SHARE_ICON = '<svg class="install-steps-icon" width="1.0625rem" height="1.0625rem" viewBox="0 0 24 24" fill="none"' +
  ' stroke="currentColor" stroke-width="0.125rem" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/>' +
  '<path d="M7 10H5.5A1.5 1.5 0 0 0 4 11.5v8A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 18.5 10H17"/></svg>';

const STEPS: Record<StepsKind, string[]> = {
  iphone: [
    `In Safari, tap ${SHARE_ICON} <b>Share</b> (on newer iPhones it is in the ⋯ menu).`,
    'Tap <b>Add to Home Screen</b>, then <b>Add</b>.'
  ],
  'mac-safari': [
    'In the menu bar, choose <b>File</b>, then <b>Add to Dock</b>.',
    'Click <b>Add</b>.'
  ],
  'firefox-android': [
    'Tap <b>⋮</b>, the menu button.',
    'Tap <b>Add to Home Screen</b>, then <b>Add</b>.'
  ]
};

// The steps, in the site's own pop-up. It sits outside the page that redraws, so a redraw does not close it;
// Got it or a tap outside the box closes it.
function showSteps(kind: StepsKind): void {
  document.querySelector('.install-prompt')?.remove();
  const steps = STEPS[kind].map(step => `<li>${step}</li>`).join('');
  document.body.insertAdjacentHTML('beforeend',
    '<div class="leave-prompt install-prompt"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    '<p class="leave-prompt-text">Install State Hub</p>' +
    `<ol class="install-steps">${steps}</ol>` +
    '<div class="leave-prompt-actions"><button type="button" class="primary-button" data-install-close>Got it</button>' +
    '</div></div></div>');
  const prompt = document.querySelector<HTMLElement>('.install-prompt');
  prompt?.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    event.stopPropagation();               // the page's own tap handling never sees taps in here
    if (target.closest('[data-install-close]') || !target.closest('.leave-prompt-box')) prompt.remove();
  });
}
