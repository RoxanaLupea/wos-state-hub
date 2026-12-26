// The page behind "Sign in". Signed out, it is the sign-in page
// (sign-in.ts). Signed in, it is the player's own page: the account they
// are on (or the farm they opened from the photo bar), as the game shows it; before
// their first account, and from "Add account" in the menu, the way to add one.
import './pages.css';
import './forms.css';
import { signInPage } from './sign-in.ts';
import { addAccountPage, playerProfile, type AddOptions, type ProfileOptions } from './player-profile.ts';

export interface PlayerPageOptions {
  signedIn: boolean;
  // The account shown, or, while an account is being added, the form for it.
  profile: ProfileOptions | null;
  adding: AddOptions | null;
  // Set while the player is leaving with changes not saved.
  leavePrompt: boolean;
}

export function playerPage(options: PlayerPageOptions): string {
  if (!options.signedIn) return signInPage();
  const body = options.adding ? addAccountPage(options.adding) : options.profile ? playerProfile(options.profile) : '';
  return `<div class="player-page admin-page">${body}</div>` + (options.leavePrompt ? leavePromptHtml() : '');
}

// Asked when the player leaves the skill levels with changes not saved: Save keeps them,
// Cancel drops them. Tapping beside the question closes it and stays.
function leavePromptHtml(): string {
  return '<div class="leave-prompt" data-leave-answer="stay"><div class="leave-prompt-box glass" role="dialog" aria-modal="true">' +
    '<p class="leave-prompt-text">Save your changes before you leave?</p>' +
    '<div class="leave-prompt-actions">' +
    '<button type="button" class="ghost-button" data-leave-answer="cancel">Cancel</button>' +
    '<button type="button" class="primary-button" data-leave-answer="save">Save</button></div></div></div>';
}
