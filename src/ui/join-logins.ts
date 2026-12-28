// "Are both of these you?" (Roxanne, 28 Dec 2026): a person joins their two logins by themselves, confirmed from the
// account with their player. It names which Discord and which Google, the player and the ID; Not me joins nothing.
import './join-logins.css';
import { escapeForPage } from './escape.ts';
import { DISCORD, GOOGLE, LOGIN_MARKS } from './sign-in.ts';
import { forgetJoining, joinLogin, keptJoining, myLogins, type KnownLogin, type LoginWay } from '../data/join-logins.ts';

const LOGOS: Record<LoginWay, string> = { discord: DISCORD, google: GOOGLE, email: LOGIN_MARKS.key };
export const WAY_NAMES: Record<LoginWay, string> = { discord: 'Discord', google: 'Google', email: 'password' };
const SAID: Record<string, string> = {
  late: 'It took too long. Press the logo on your profile again.',
  'has-player': 'This login has its own player here, so it can\u2019t be joined.',
  'has-one': 'Your account already has one of these.',
  failed: 'It didn\u2019t work. Try again.'
};
export const sayWhy = (answer: string) => SAID[answer] ?? SAID.failed;

class JoinPrompt {
  private busy = false;
  private message = '';
  private box: HTMLElement | null = null;
  constructor(private secret: string, private logins: KnownLogin[], private player: { name: string; id: string }) {}

  private html(): string {
    const row = (one: KnownLogin) => `<div class="join-login ${one.way}"><i>${LOGOS[one.way]}</i><b>${escapeForPage(one.name)}</b></div>`;
    const wait = this.busy ? ' disabled' : '';
    return '<div class="leave-prompt-box glass join-logins" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="join-title">' +
      '<p class="leave-prompt-text" id="join-title">Are both of these you?</p>' +
      `<div class="join-list">${this.logins.map(row).join('')}</div>` +
      `<p class="join-player">Both will open ${this.player.name ? `<b>${escapeForPage(this.player.name)}</b>, ` : ''}ID ${escapeForPage(this.player.id)}.</p>` +
      (this.message ? `<p class="join-problem" role="alert">${escapeForPage(this.message)}</p>` : '') +
      '<div class="leave-prompt-actions">' + (this.message
        ? '<button type="button" class="ghost-button" data-join="no">Close</button>'
        : `<button type="button" class="ghost-button" data-join="no"${wait}>Not me</button><button type="button" class="primary-button" data-join="yes"${wait}>Join</button>`) +
      '</div></div>';
  }
  show(): void {
    this.box = document.createElement('div');
    this.box.className = 'leave-prompt';
    this.box.innerHTML = this.html();
    this.box.addEventListener('click', event => {
      event.stopPropagation();
      const answer = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-join]')?.dataset.join : undefined;
      if (answer === 'no') { forgetJoining(); this.box?.remove(); }
      if (answer === 'yes') void this.join();
    });
    document.body.append(this.box);
    this.box.querySelector<HTMLElement>('.join-logins')?.focus({ preventScroll: true });
  }
  private async join(): Promise<void> {
    if (this.busy || !this.box) return;
    this.busy = true;
    this.box.innerHTML = this.html();
    const answer = await joinLogin(this.secret).catch(() => 'failed' as const);
    forgetJoining();
    // The profile again, with both logos ticked.
    if (answer === 'joined') { window.location.reload(); return; }
    this.busy = false;
    this.message = sayWhy(answer);
    this.box.innerHTML = this.html();
  }
}

// Asked once the person's own player is known; nothing when no login waits to be joined.
let asked = false;
export async function askToJoin(userId: string, player: { name: string; id: string } | null): Promise<void> {
  const kept = keptJoining();
  if (asked || !player || kept?.step !== 'confirm' || kept.secondId === userId) return;
  asked = true;
  const mine = await myLogins().catch(() => []);
  new JoinPrompt(kept.secret, [...mine, ...kept.second], player).show();
}
