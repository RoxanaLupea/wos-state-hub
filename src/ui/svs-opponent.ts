// The SvS opponent, set on the SvS timeline's Matchmaking line (Roxanne, 29 Nov: "the opponent in svs will be set from
// the timeline in the matchmaking line ... the edit button on the right and we put in the state"). Once set, the line
// says who we face under its name, the opponent's boards are read (supabase/svs-opponent-state.sql), and the State
// page's Leaderboards show them beside ours. It is the same opponent as in the SvS's Results.
import './svs-opponent.css';
import { escapeForPage } from './escape.ts';
import { cancelWord, saveWord } from './data-table.ts';
import { editButton } from './edit-forms.ts';
import type { FirstRowPlan } from './event-panel.ts';

export const SVS_OPPONENT_FORM_ID = 'svs-opponent';

export interface SvsOpponentOptions {
  runDate: string;
  resultId: string;
  opponentState: number | null;
  mayEdit: boolean;
  isEditing: boolean;
}

export function svsOpponentEdit(runDate: string): string {
  return 'svs-opponent|' + runDate;
}

export function svsOpponentFirstRow(options: SvsOpponentOptions): FirstRowPlan | undefined {
  // Edit on Matchmaking's line, "VS #1252" under it, the state in red and bigger; while it is set, Cancel and Save on
  // that second line, at its right (Roxanne, 29 Nov: "Edit has to be on the same line as matchmaking ... vs #state is
  // underneath and cancel and save will align with it"; "#1252 should be red and bigger").
  if (options.isEditing && options.mayEdit) {
    const save = saveWord('Save').replace('type="submit"', `type="submit" form="${SVS_OPPONENT_FORM_ID}"`);
    return {
      button: '', banner: '',
      after: '<span class="svs-opponent-line">' +
        `<form class="svs-opponent editing" id="${SVS_OPPONENT_FORM_ID}" data-form="svs-opponent"` +
        ` data-key="${escapeForPage(options.runDate + '|' + options.resultId)}"><span class="svs-opponent-vs">VS</span>` +
        '<span class="svs-opponent-state">#<input class="svs-opponent-field" name="opponent_state" inputmode="numeric"' +
        ` autocomplete="off" maxlength="5" value="${options.opponentState ?? ''}" aria-label="Opponent's state"></span>` +
        '<p class="form-message" data-form-message></p></form>' +
        `<span class="svs-opponent-actions">${cancelWord()}${save}</span></span>`
    };
  }
  if (!options.opponentState && !options.mayEdit) return undefined;
  return {
    button: options.mayEdit ? editButton(svsOpponentEdit(options.runDate)).replace('class="edit-button"', 'class="edit-button svs-opponent-edit"') : '',
    banner: '',
    after: options.opponentState ? `<span class="svs-opponent"><span class="svs-opponent-vs">VS</span>` +
      `<span class="svs-opponent-state">#${options.opponentState}</span></span>` : ''
  };
}
