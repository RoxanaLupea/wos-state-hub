// The sign-in page (Roxanne, 26 Dec 2026, from her mockups): in-game ID or username and password first, Google and
// Discord under them, all on one page. Sign up, the recovery code, a new password and "Ask an admin" are its other
// screens. One class per screen, all drawn and pressed the same way; one per field and button.
import './sign-in.css';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';
import { signInWith, type SignInProvider } from '../data/auth.ts';
import { wholePictureAddress } from './broken-picture.ts';
import { askAdmin, keepSession, lookUpPlayer, setPassword, signInWithPassword, signUp, type FoundPlayer, type LoginSession } from '../data/password-login.ts';

const mark = (drawing: string) => `<svg class="login-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"` +
  ` stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg>`;
export const LOGIN_MARKS = {
  person: mark('<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-3.9 4.3-5.7 8-5.7s6.8 1.8 8 5.7"/>'),
  card: mark('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14.5 10H18M14.5 14H18"/>'),
  lock: mark('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
  key: mark('<circle cx="8" cy="15.5" r="4.5"/><path d="M11.3 12.2 20 3.5M16 7.5l3 3"/>'),
  picture: mark('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4"/>'),
  chat: mark('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
  tick: mark('<path d="m5 12.5 4.5 4.5L19 7.5"/>')
};
export const GOOGLE = '<svg viewBox="0 0 256 262" aria-hidden="true"><path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg>';
export const DISCORD = '<svg viewBox="0 0 256 199" aria-hidden="true"><path fill="#fff" d="M216.856 16.597A208.5 208.5 0 0 0 164.042 0c-2.275 4.113-4.933 9.645-6.766 14.046q-29.538-4.442-58.533 0c-1.832-4.4-4.55-9.933-6.846-14.046a207.8 207.8 0 0 0-52.855 16.638C5.618 67.147-3.443 116.4 1.087 164.956c22.169 16.555 43.653 26.612 64.775 33.193A161 161 0 0 0 79.735 175.3a136.4 136.4 0 0 1-21.846-10.632a109 109 0 0 0 5.356-4.237c42.122 19.702 87.89 19.702 129.51 0a132 132 0 0 0 5.355 4.237a136 136 0 0 1-21.886 10.653c4.006 8.02 8.638 15.67 13.873 22.848c21.142-6.58 42.646-16.637 64.815-33.213c5.316-56.288-9.08-105.09-38.056-148.36M85.474 135.095c-12.645 0-23.015-11.805-23.015-26.18s10.149-26.2 23.015-26.2s23.236 11.804 23.015 26.2c.02 14.375-10.148 26.18-23.015 26.18m85.051 0c-12.645 0-23.014-11.805-23.014-26.18s10.148-26.2 23.014-26.2c12.867 0 23.236 11.804 23.015 26.2c0 14.375-10.148 26.18-23.015 26.18"/></svg>';

// ---- What is typed and found, kept while the page is drawn again ----------------------------------------------------
type FieldName = 'name' | 'id' | 'password' | 'username' | 'code';
const typed: Record<FieldName, string> = { name: '', id: '', password: '', username: '', code: '' };
let found: FoundPlayer | null = null;
let foundFor = '';
let busy = false;
let message = '';
let redraw: () => void = () => undefined;
// A new account's or a new password's: its code is shown first, and the page is signed in by Continue.
let made: { session: LoginSession | null; code: string } | null = null;

// ---- Fields and buttons ---------------------------------------------------------------------------------------------
class Field {
  constructor(readonly name: FieldName, private icon: string, private words: string,
    private kind: { type?: string; complete?: string; digits?: boolean; optional?: boolean } = {}) {}
  html(): string {
    return `<label class="login-field">${this.icon}<input type="${this.kind.type ?? 'text'}" id="login-${this.name}" name="${this.name}" data-login-field="${this.name}"` +
      ` placeholder="${this.words}" aria-label="${this.words}" value="${escapeForPage(typed[this.name])}" autocomplete="${this.kind.complete ?? 'off'}"` +
      ` autocapitalize="none" spellcheck="false"${this.kind.digits ? ' inputmode="numeric"' : ''}${this.kind.optional ? '' : ' required'}></label>`;
  }
}
const NAME = new Field('name', LOGIN_MARKS.person, 'In-game ID or username', { complete: 'username' });
const ID = new Field('id', LOGIN_MARKS.card, 'In-game ID', { digits: true });
// To sign up the ID is a must, and says so (her, 28 Dec 22:29).
const REQUIRED_ID = new Field('id', LOGIN_MARKS.card, 'In-game ID (required)', { digits: true });
const PASSWORD = new Field('password', LOGIN_MARKS.lock, 'Password', { type: 'password', complete: 'current-password' });
const CHOSEN_PASSWORD = new Field('password', LOGIN_MARKS.lock, 'Password', { type: 'password', complete: 'new-password' });
const NEW_PASSWORD = new Field('password', LOGIN_MARKS.lock, 'New password', { type: 'password', complete: 'new-password' });
const USERNAME = new Field('username', LOGIN_MARKS.person, 'Username (optional)', { complete: 'username', optional: true });
const CODE = new Field('code', LOGIN_MARKS.key, 'Recovery code');

const foxMark = () => `<img src="${imageUrl('site/fox-dark')}" alt="">`;
// The site's own button, in the fox's colours: submits the screen, or does what it names.
export const oursButton = (words: string, icon: string, press = '') =>
  `<button type="${press ? 'button' : 'submit'}" class="login-button ours"${press ? ` data-login="${press}"` : ''}${busy ? ' disabled' : ''}>${icon}<span>${words}</span></button>`;
const lineButton = (words: string, press: string) => `<button type="button" class="login-button line" data-login="${press}"><span>${words}</span></button>`;
const wordButton = (words: string, press: string) => `<button type="button" class="login-word" data-login="${press}">${words}</button>`;
const step = (icon: string, title: string, words: string, done = false) =>
  `<div class="login-step${done ? ' done' : ''}"><i>${icon}</i><p><b>${title}</b>${words}</p></div>`;

// The player an ID belongs to, as the game shows him.
function playerFound(under: string): string {
  if (!found || foundFor !== typed.id) return '';
  const picture = found.avatar ? `<img src="${escapeForPage(wholePictureAddress(found.avatar))}" alt="">` : `<span>${escapeForPage(found.name.slice(0, 1))}</span>`;
  return `<div class="login-player">${picture}<p><b>${escapeForPage(found.name)}</b>${under}</p></div>`;
}

// ---- The screens ----------------------------------------------------------------------------------------------------
abstract class Screen {
  protected title = '';
  protected head(): string { return `<div class="login-head"><img src="${imageUrl('site/fox')}" alt=""><h2>${this.title}</h2></div>`; }
  protected abstract body(): string;
  // The player the typed ID belongs to, on the screens that ask for one.
  foundPlayer(): string { return ''; }
  // What its own button does; nothing on a screen that only tells.
  async submit(): Promise<void> { /* nothing to send */ }
  html(): string {
    return `<form class="sign-in glass login" data-login-form novalidate>${this.head()}${this.body()}</form>`;
  }
  // The box that must be filled before anything is sent, and what is said when it is empty.
  mustHave: { field: FieldName; words: string } | null = null;
  protected note(): string { return `<p class="login-message" role="alert">${escapeForPage(message)}</p>`; }
}

class FrontDoor extends Screen {
  protected override head(): string { return `<img class="login-logo" src="${imageUrl('site/logo')}" alt="State Hub">`; }
  protected body(): string {
    return NAME.html() + PASSWORD.html() + this.note() +
      `<div class="login-two">${oursButton('Sign in', foxMark())}${lineButton('Sign up', 'go|signUp')}</div>` +
      wordButton('Forgot password?', 'go|newPassword') +
      `<div class="login-others"><button type="button" class="login-button google" data-login="with|google">${GOOGLE}<span>Sign in with Google</span></button>` +
      `<button type="button" class="login-button discord" data-login="with|discord">${DISCORD}<span>Sign in with Discord</span></button></div>` +
      '<button type="button" class="login-word" data-page="calendar">Continue as a guest</button>';
  }
  override async submit(): Promise<void> {
    if (!typed.name || !typed.password) throw new Error('Type your ID or username and your password.');
    await enter(await signInWithPassword(typed.name, typed.password));
  }
}

class SignUp extends Screen {
  protected override title = 'Sign up';
  override mustHave = { field: 'id' as FieldName, words: 'Type your in-game ID to make an account.' };
  override foundPlayer(): string { return playerFound(found ? escapeForPage(`${found.alliance ? `[${found.alliance}] ` : ''}${found.state ?? ''}`) : ''); }
  protected body(): string {
    return REQUIRED_ID.html() + this.foundPlayer() +
      CHOSEN_PASSWORD.html() + USERNAME.html() + this.note() + oursButton('Sign up', foxMark()) + wordButton('Back to sign in', 'go|frontDoor');
  }
  override async submit(): Promise<void> {
    made = await signUp(typed.id, typed.password, typed.username);
    go('yourCode');
  }
}

class YourCode extends Screen {
  protected override title = 'Your recovery code';
  protected body(): string {
    return `<div class="login-code"><b>${escapeForPage(made?.code ?? '')}</b></div>` +
      '<p class="login-say">Forgot your password one day? This code sets a new one. You see it only now, so keep it.</p>' + this.note() +
      oursButton('Save as picture', LOGIN_MARKS.picture, 'saveCode') + lineButton('Continue', 'enter');
  }
}

class NewPassword extends Screen {
  protected override title = 'Set a new password';
  protected body(): string {
    return NAME.html() + CODE.html() + NEW_PASSWORD.html() + this.note() + oursButton('Set password', foxMark()) +
      lineButton('I don\u2019t have the code', 'go|askAdmin') + wordButton('Back to sign in', 'go|frontDoor');
  }
  override async submit(): Promise<void> {
    made = await setPassword(typed.name, typed.code, typed.password);
    go('yourCode');
  }
}

class AskAdmin extends Screen {
  protected override title = 'Ask an admin';
  override foundPlayer(): string { return playerFound('We\u2019ll write to this account'); }
  protected body(): string {
    return '<p class="login-say">An admin will write to you in the game.</p>' + ID.html() + this.foundPlayer() +
      this.note() + oursButton('Ask an admin', LOGIN_MARKS.chat) + wordButton('Back to sign in', 'go|frontDoor');
  }
  override async submit(): Promise<void> {
    await askAdmin(typed.id);
    typed.name = typed.id;
    go('asked');
  }
}

class Asked extends Screen {
  protected override title = 'Check your game chat';
  protected body(): string {
    const name = escapeForPage(found && foundFor === typed.id ? found.name : typed.id);
    return step(LOGIN_MARKS.tick, 'Request sent', `for ${name}`, true) +
      step(LOGIN_MARKS.chat, 'An admin writes to you in the game', `They send a new code to ${name}.`) +
      step(LOGIN_MARKS.key, 'Come back with the code', 'Use it here to set a new password.') +
      oursButton('I have the code', LOGIN_MARKS.key, 'go|newPassword') + wordButton('Back to sign in', 'go|frontDoor');
  }
}

const SCREENS = { frontDoor: new FrontDoor(), signUp: new SignUp(), yourCode: new YourCode(), newPassword: new NewPassword(),
  askAdmin: new AskAdmin(), asked: new Asked() };
type ScreenName = keyof typeof SCREENS;
let open: ScreenName = 'frontDoor';

export function signInPage(): string { return SCREENS[open].html(); }
// A new code stays on the screen until Continue, whatever else asks for the page to be drawn.
function go(name: ScreenName): void {
  open = name;
  message = '';
  if (name !== 'newPassword') typed.code = '';
  typed.password = '';
  redraw();
}

// Signed in: the page starts again as that person, as it does coming back from Discord or Google.
async function enter(session: LoginSession | null): Promise<void> {
  if (!session) { made = null; go('frontDoor'); return; }
  await keepSession(session);
  window.location.assign(window.location.origin + window.location.pathname);
}

async function doing(work: () => Promise<void>): Promise<void> {
  if (busy) return;
  busy = true;
  message = '';
  showState();
  try { await work(); } catch (problem) { message = problem instanceof Error ? problem.message : String(problem); }
  busy = false;
  showState();
}

// Being sent, and what went wrong, shown on the form as it stands: nothing typed is touched.
function showState(): void {
  const form = document.querySelector<HTMLElement>('[data-login-form]');
  if (!form) return;
  for (const button of Array.from(form.querySelectorAll<HTMLButtonElement>('.login-button'))) button.disabled = busy;
  const note = form.querySelector('.login-message');
  if (note) note.textContent = message;
}

// ---- The code as a picture ------------------------------------------------------------------------------------------
async function saveCodePicture(code: string, about: string): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1080;
  const paint = canvas.getContext('2d');
  if (!paint) return;
  const page = paint.createLinearGradient(0, 0, 1080, 1080);
  page.addColorStop(0, '#16264A'); page.addColorStop(0.5, '#1B1F42'); page.addColorStop(1, '#14333B');
  paint.fillStyle = page; paint.fillRect(0, 0, 1080, 1080);
  const logo = new Image();
  logo.src = imageUrl('site/logo');
  await logo.decode().then(() => paint.drawImage(logo, 540 - 200, 90, 400, 400 * logo.naturalHeight / logo.naturalWidth)).catch(() => undefined);
  paint.textAlign = 'center'; paint.fillStyle = '#EEF1F8';
  paint.font = '700 44px Roboto, sans-serif'; paint.fillText('Recovery code', 540, 640);
  if (about) { paint.font = '600 40px Roboto, sans-serif'; paint.fillText(about, 540, 900); }
  const shine = paint.createLinearGradient(160, 0, 920, 0);
  shine.addColorStop(0, '#6FA8F5'); shine.addColorStop(0.52, '#9DDCF0'); shine.addColorStop(1, '#C9A9F5');
  paint.fillStyle = shine; paint.font = '800 100px Roboto, sans-serif'; paint.fillText(code, 540, 780);
  const picture = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/png'));
  if (!picture) throw new Error('It didn\u2019t work. Take a screenshot.');
  const file = new File([picture], 'state-hub-recovery-code.png', { type: 'image/png' });
  // A phone saves it through its own sheet; a computer downloads it.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] }).catch(problem => { if ((problem as Error).name !== 'AbortError') throw problem; });
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// ---- Pressing and typing --------------------------------------------------------------------------------------------
const PRESSES: Record<string, (what: string) => void> = {
  go: what => go(what as ScreenName),
  with: what => { void doing(() => signInWith(what as SignInProvider)); },
  enter: () => { void doing(() => enter(made?.session ?? null)); },
  saveCode: () => { void doing(() => saveCodePicture(made?.code ?? '', typed.id || typed.name)); }
};

// The player found and what went wrong, put on the form without drawing it again: a box replaced while it is typed in can
// lose a phone's keyboard, and backspace then does nothing (a player signing up, 28 Dec 2026).
function showFound(): void {
  const form = document.querySelector<HTMLElement>('[data-login-form]');
  if (!form) return;
  form.querySelector('.login-player')?.remove();
  form.querySelector('[data-login-field="id"]')?.closest('.login-field')?.insertAdjacentHTML('afterend', SCREENS[open].foundPlayer());
  showState();
}

let looking = 0;
// What the last look-up said was wrong: only that goes away when a player is found, never what Sign up answered.
let notFound = '';
function lookUpTyped(): void {
  window.clearTimeout(looking);
  const id = typed.id;
  if (id.length < 8 || id === foundFor) return;
  looking = window.setTimeout(() => {
    lookUpPlayer(id).then(player => { if (typed.id === id) { found = player; foundFor = id; if (message === notFound) message = ''; notFound = ''; showFound(); } })
      .catch(problem => { if (typed.id === id) { found = null; message = notFound = (problem as Error).message; showFound(); } });
  }, 600);
}

export function startSignIn(drawPage: () => void): void {
  // Drawn again, the page keeps the field being typed in and where in it.
  redraw = () => {
    const at = document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
    const name = at?.dataset.loginField, from = at?.selectionStart ?? null, to = at?.selectionEnd ?? null;
    drawPage();
    const again = name ? document.querySelector<HTMLInputElement>(`[data-login-field="${name}"]`) : null;
    if (again) { again.focus({ preventScroll: true }); if (from !== null) again.setSelectionRange(from, to); }
  };
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>('.login [data-login]') : null;
    if (!button) return;
    const [what, about = ''] = (button.dataset.login ?? '').split('|');
    PRESSES[what]?.(about);
  });
  document.addEventListener('input', event => {
    const input = event.target instanceof HTMLInputElement && event.target.matches('.login [data-login-field]') ? event.target : null;
    if (!input) return;
    const name = input.dataset.loginField as FieldName;
    if (name === 'id') { const digits = input.value.replace(/\D/g, '').slice(0, 15); if (digits !== input.value) input.value = digits; }
    typed[name] = input.value;
    if (input.value && input.hasAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); message = ''; showState(); }
    if (name === 'id') lookUpTyped();
  });
  document.addEventListener('submit', event => {
    if (!(event.target instanceof HTMLFormElement) || !event.target.matches('[data-login-form]')) return;
    event.preventDefault();
    // What a phone or a password manager filled in counts as typed.
    for (const box of Array.from(event.target.querySelectorAll<HTMLInputElement>('[data-login-field]'))) typed[box.dataset.loginField as FieldName] = box.value;
    const must = SCREENS[open].mustHave;
    if (must && !typed[must.field].trim()) {
      message = must.words;
      showState();
      const box = event.target.querySelector<HTMLInputElement>(`[data-login-field="${must.field}"]`);
      box?.setAttribute('aria-invalid', 'true');
      box?.focus();
      return;
    }
    void doing(() => SCREENS[open].submit());
  });
}
