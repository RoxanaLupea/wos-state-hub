// Setting the alliance a player belongs to (Roxanne, 29 Dec 21:37: "I also want r4s to be able to set the alliance for
// anyone"), for R4s and admins: Edit under the alliance's logo on a profile, and a small panel right under it (21:53: "put the
// 4 main alliances there only, and thing for more ... it wouldn't have to be a centered pop-up, just a thing under that
// button"). One tap on an alliance saves it.
import type { Alliance } from '../data/alliances.ts';
import { EDIT_ICON } from './edit-icon.ts';
import { escapeForPage } from './escape.ts';
import { imageUrl } from './event-icon.ts';

// What the panel needs: the player, the state's alliances in the site's order, the one the player is in, and whether the
// panel is open (on the main alliances, or on all of them).
export interface AllianceSetting { playerId: string; alliances: Alliance[]; current: string | null; open: 'closed' | 'main' | 'all'; saving: boolean }

const MORE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';

function tile(alliance: Alliance, setting: AllianceSetting): string {
  const colour = alliance.accentColor ?? alliance.baseColor;
  const picture = alliance.logoFile ? `<img src="${imageUrl('alliances/' + alliance.logoFile.replace(/\.png$/, ''))}" alt="">` : `<i>${escapeForPage(alliance.tag.charAt(0))}</i>`;
  const picked = alliance.tag === setting.current;
  return `<button type="button" class="set-alliance-tile${picked ? ' picked' : ''}" data-set-alliance="${escapeForPage(setting.playerId)}|${escapeForPage(alliance.tag)}"` +
    ` aria-pressed="${picked}"${colour ? ` style="--tile: ${escapeForPage(colour)}"` : ''}${setting.saving ? ' disabled' : ''}>${picture}<b>${escapeForPage(alliance.tag)}</b></button>`;
}

export function allianceSettingMarkup(setting: AllianceSetting): string {
  const button = `<button type="button" class="edit-button" data-set-alliance-open="${escapeForPage(setting.playerId)}" aria-expanded="${setting.open !== 'closed'}"` +
    ` aria-label="Edit alliance">${EDIT_ICON}<span><span class="words">Edit</span></span></button>`;
  if (setting.open === 'closed') return button;
  const main = setting.alliances.filter(one => one.isMain);
  const shown = setting.open === 'all' ? [...main, ...setting.alliances.filter(one => !one.isMain)] : main;
  const more = setting.open === 'main' && setting.alliances.length > main.length
    ? `<button type="button" class="set-alliance-tile" data-set-alliance-more>${MORE_ICON}<b>More</b></button>` : '';
  return button + `<div class="set-alliance-panel"><div class="set-alliance-tiles">${shown.map(one => tile(one, setting)).join('')}${more}</div>` +
    '<small class="player-note" data-note-for="set-alliance"></small></div>';
}
