// Google and Discord added to the account that is signed in, whichever way it signs in: a password (Roxanne, 26 Dec 2026:
// "they also need a way of doing that"; "they should be just the logos"), or one of the two, so both open the same
// account (her yes, 28 Dec). On a computer after the characters' plus; on a phone on Refresh's line at
// the end of the profile. A plus: not connected yet; a green tick: connected. Only on the person's own profile.
import './connect-login.css';
import { connectWith, signInWith, type SignInProvider } from '../data/auth.ts';
import { forgetJoining, rememberHome, settleJoining } from '../data/join-logins.ts';
import { sayWhy } from './join-logins.ts';
import { DISCORD, GOOGLE } from './sign-in.ts';
import { escapeForPage } from './escape.ts';

const PLUS = '<i class="plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></i>';
const TICK = '<i class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i>';

class Provider {
  constructor(readonly id: SignInProvider, readonly name: string, private logo: string) {}
  html(connected: boolean): string {
    const words = connected ? `${this.name} connected` : `Connect ${this.name}`;
    return `<button type="button" class="connect-logo ${this.id}" data-connect-login="${this.id}" aria-label="${words}" title="${words}"` +
      `${connected ? ' disabled' : ''}>${this.logo}${connected ? TICK : PLUS}</button>`;
  }
}
const PROVIDERS = [new Provider('google', 'Google', GOOGLE), new Provider('discord', 'Discord', DISCORD)];

// ---- Coming back from Google or Discord ------------------------------------------------------------------------------
// Read as the page's code loads, before the sign-in looks at the address: an answer that it could not be connected (the
// person pressed Cancel, or that Discord has its own account here) would otherwise sign them out.
const CONNECTING = 'state-hub:connecting';
let message = '';
// The login pressed has its own account here: the person signs in with it once, then joins the two (join-logins.ts).
let hasOwnAccount: SignInProvider | null = null;
(function comeBack(): void {
  let provider: Provider | undefined;
  try {
    const kept = sessionStorage.getItem(CONNECTING);
    sessionStorage.removeItem(CONNECTING);
    provider = PROVIDERS.find(one => one.id === kept);
  } catch { return; }
  if (!provider) return;
  const address = new URL(window.location.href);
  const said = new URLSearchParams(address.hash.replace(/^#/, ''));
  const problem = address.searchParams.get('error_code') ?? said.get('error_code') ?? address.searchParams.get('error') ?? said.get('error');
  if (problem) {
    for (const name of ['error', 'error_code', 'error_description', 'sb']) address.searchParams.delete(name);
    address.hash = '';
    if (problem === 'identity_already_exists') hasOwnAccount = provider.id;
    else if (problem !== 'access_denied') message = 'It didn\u2019t work. Try again.';
  }
  // Back to the profile, where they started.
  address.searchParams.set('page', 'player');
  history.replaceState(history.state, '', address.toString());
})();

// ---- On the profile --------------------------------------------------------------------------------------------------
// ways: how the person can sign in ('email' is the password), as the login itself keeps them.
let ways: string[] = [];
export function setSignInWays(found: string[]): void { ways = found; }
export function connectLogin(): string {
  if (!ways.length) return '';
  return '<span class="connect-login">' + (message ? `<span class="connect-message" role="alert">${escapeForPage(message)}</span>` : '') +
    PROVIDERS.map(one => one.html(ways.includes(one.id))).join('') + '</span>';
}

// Read as the page starts, before anything else is: goes on with a login that has its own account, or comes back from it.
// Answers true when the browser is leaving for Google or Discord.
export async function goOnConnecting(): Promise<boolean> {
  if (hasOwnAccount) {
    const provider = hasOwnAccount;
    hasOwnAccount = null;
    try {
      await rememberHome(provider);
      await goTo(provider);
      return true;
    } catch { forgetJoining(); message = 'It didn\u2019t work. Try again.'; return false; }
  }
  const why = await settleJoining().catch(() => 'failed' as const);
  if (why) message = sayWhy(why);
  return false;
}
// To Google or Discord to sign in, coming back to the profile whatever the answer.
export async function goTo(provider: SignInProvider): Promise<void> {
  try { sessionStorage.setItem(CONNECTING, provider); } catch { /* storage off: they come back to the calendar */ }
  await signInWith(provider);
}

let busy = false;
export function startConnectLogin(redraw: () => void): void {
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-connect-login]') : null;
    if (!button || button.disabled || busy) return;
    const provider = button.dataset.connectLogin as SignInProvider;
    busy = true;
    try { sessionStorage.setItem(CONNECTING, provider); } catch { /* storage off: they come back to the calendar */ }
    connectWith(provider).catch(() => {
      busy = false;
      message = 'It didn\u2019t work. Try again.';
      try { sessionStorage.removeItem(CONNECTING); } catch { /* storage off */ }
      redraw();
    });
  });
  // Back with the browser's own Back button: the logos can be pressed again.
  window.addEventListener('pageshow', () => { busy = false; });
}
