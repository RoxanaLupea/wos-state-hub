// "Ask an admin", on both sides (Roxanne, 26 Dec 2026). The player who adds an ID another login has asks for it to be
// moved to his own, and types the code he got in the game (LinkRequest); the admin finds the request in his inbox and
// makes the code he sends there (HelpNotice).
import './sign-in.css';
import './login-help.css';
import { escapeForPage } from './escape.ts';
import { LOGIN_MARKS } from './sign-in.ts';
import { askLink, makeHelpCode, useLink } from '../data/password-login.ts';

let redraw: () => void = () => undefined;
let linked: () => void = () => undefined;

// What both sides share: one thing done at a time, and what went wrong said in its place.
abstract class HelpPart {
  protected busy = false;
  protected message = '';
  protected async doing(work: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true; this.message = ''; redraw();
    try { await work(); } catch (problem) { this.message = problem instanceof Error ? problem.message : String(problem); }
    this.busy = false; redraw();
  }
  protected button(words: string, icon: string, press: string): string {
    return `<button type="button" class="login-button ours" data-login-help="${press}"${this.busy ? ' disabled' : ''}>${icon}<span>${words}</span></button>`;
  }
  protected note(): string { return `<p class="login-message" role="alert">${escapeForPage(this.message)}</p>`; }
}

class LinkRequest extends HelpPart {
  private id = '';
  private asked = false;
  code = '';
  offer(id: string): void { if (id !== this.id) { this.asked = false; this.code = ''; } this.id = id; this.message = ''; }
  isFor(id: string): boolean { return id !== '' && id === this.id; }
  html(name: string): string {
    const who = escapeForPage(name || this.id);
    return '<div class="login login-help">' + (this.asked
      ? `<p class="login-say"><b>Check your game chat</b>An admin sends a code to ${who}.</p>` +
        `<label class="login-field">${LOGIN_MARKS.key}<input type="text" data-login-help-code placeholder="Code from the game" aria-label="Code from the game"` +
        ` value="${escapeForPage(this.code)}" autocomplete="off" spellcheck="false"></label>` + this.note() + this.button('Link this ID', LOGIN_MARKS.tick, 'link')
      : `<p class="login-say"><b>This ID already has an account</b>Is it yours? An admin will write to ${who} in the game.</p>` +
        this.note() + this.button('Ask an admin', LOGIN_MARKS.chat, 'ask') +
        '<button type="button" class="login-word" data-login-help="have">I have the code</button>') + '</div>';
  }
  readonly presses: Record<string, () => void> = {
    ask: () => { void this.doing(async () => { await askLink(this.id); this.asked = true; }); },
    have: () => { this.asked = true; redraw(); },
    link: () => { void this.doing(async () => { await useLink(this.id, this.code); linked(); }); }
  };
}
export const linkRequest = new LinkRequest();

// A request in an admin's inbox: who asks, and the code once it is made. The code is known only here, until the page
// is loaded again; making another replaces it.
interface HelpDetails { request?: number; player?: string; name?: string; about?: string; made?: string; closed?: boolean }
// A code works for 3 days; until then nobody makes another, and none once the request is over (her, 28 Dec 23:34).
const CODE_WORKS = 3 * 86400000;
class HelpNotice extends HelpPart {
  private code = '';
  private copied = false;
  constructor(private request: number) { super(); }
  // The part of the notice's card that makes and copies the code (inbox.ts).
  html(details: HelpDetails): string {
    const name = escapeForPage(String(details.name ?? details.player ?? ''));
    if (!this.code && details.closed) return '<p>This request is closed.</p>';
    if (!this.code && details.made && Date.now() - Date.parse(details.made) < CODE_WORKS) return '';
    return '<div class="login login-notice-act">' + (this.code
      ? `<div class="login-code"><b>${this.code}</b></div><p class="login-say">Send this code to ${name} in the game. It works once, for 3 days.</p>` +
        this.button(this.copied ? 'Copied' : 'Copy the code', LOGIN_MARKS.tick, `copy|${this.request}`)
      : this.button('Make a code', LOGIN_MARKS.key, `make|${this.request}`)) + this.note() + '</div>';
  }
  readonly presses: Record<string, () => void> = {
    make: () => { void this.doing(async () => { this.code = (await makeHelpCode(this.request)).code; }); },
    copy: () => { void this.doing(async () => { await navigator.clipboard.writeText(this.code); this.copied = true; }); }
  };
}
const notices = new Map<number, HelpNotice>();
export function helpNotice(details: HelpDetails): string {
  const request = Number(details.request) || 0;
  if (!notices.has(request)) notices.set(request, new HelpNotice(request));
  return notices.get(request)!.html(details);
}

// whenLinked: the person's accounts are read again.
export function startLoginHelp(drawPage: () => void, whenLinked: () => void): void {
  redraw = drawPage;
  linked = whenLinked;
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-login-help]') : null;
    if (!button) return;
    const [what, request] = (button.dataset.loginHelp ?? '').split('|');
    (request ? notices.get(Number(request)) : linkRequest)?.presses[what]?.();
  });
  document.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement && event.target.matches('[data-login-help-code]')) linkRequest.code = event.target.value;
  });
}
