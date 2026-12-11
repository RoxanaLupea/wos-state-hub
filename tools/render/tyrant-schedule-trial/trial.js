// Trial (11 Dec, second): the Frostdragon Tyrant schedule page on a computer, over the real Tyrant page (first tab).
// Facts: data/captures/frostdragon-tyrant.md (the game's rules; WoSTools for skill costs and Dragonite amounts).
// Made up, to show where they go: the Spire rounds' start (11:00, every hour) and the Dragonite targets.
(() => {
  const img = name => 'https://raw.githubusercontent.com/RoxanaLupea/wos-state-hub/main/public/images/frostdragon-tyrant/' + name + '.webp';
  const pic = (name, small) => `<img src="${img(name)}" alt=""${small ? ' class="ts-small"' : ''}>`;
  const phase = (when, name, length, body, now = false) =>
    `<section class="ts-phase${now ? ' ts-now' : ''}"><div class="ts-when">${when}</div><h3>${name}<span>${length}</span></h3>${body}</section>`;
  const deadline = (label, day, time) => `<div class="ts-deadline"><small>${label}</small><b>${day} ${time}<i>UTC</i></b></div>`;
  const spires = '<span class="ts-spires4">' + pic('shield-spire') + pic('blade-spire') + pic('dragonbane-spire') + pic('life-spire') + '</span>';
  const spireRow = pic('shield-spire') + pic('blade-spire') + pic('dragonbane-spire') + pic('life-spire');
  const mark = (minute, name, amount) => `<span class="ts-mark" style="left:${minute / 60 * 100}%">${pic(name)}${amount}</span>`;
  const nowHour = 12, nowMinute = 40;
  const notes = {
    11: 'Enter at a random spot. 11:05 preparation over',
    12: '<em>Capital opens.</em> Escorts come, Ores from 12:15',
    13: 'Target ' + pic('skills/dragonblood-ward') + '<em>40,000</em> Dragonblood Ward',
    14: 'Target ' + pic('skills/drakecrest-banner') + '<em>50,000</em> Drakecrest Banner',
    17: '<em>Capital closes.</em> No more skills. Battlefield closes 18:00' };
  const hour = h => {
    const now = h === nowHour ? `<span class="ts-nowline" style="left:${nowMinute / 60 * 100}%"></span>` : '';
    const first = h === 12;
    const lane = h >= 12 ? '<div class="ts-lane">' + mark(0, 'frostdragon-escort', first ? '300' : '') + mark(15, 'dragonite-ore-small', first ? '600 / 1,200' : '') +
      mark(30, 'frostdragon-escort', '') + mark(45, 'dragonite-ore-small', '') + '</div>' : '';
    return `<div class="ts-hour${h === nowHour ? ' ts-hour-now' : ''}"><b>${h}:00</b><div class="ts-trackwrap"><div class="ts-track">` +
      `<div class="ts-open">${spireRow}<span>Round ${h - 10}</span></div><div class="ts-closed">protected</div>${now}</div>${lane}</div>` +
      `<span class="ts-cap-lane${h >= 12 && h < 17 ? '' : ' off'}">${pic('capital')}</span><div class="ts-hour-note">${notes[h] || ''}</div></div>`;
  };
  const battle = '<div class="ts-hours">' + [11, 12, 13, 14, 15, 16, 17].map(hour).join('') + '</div>';
  const schedule = '<div class="ts-col ts-schedule"><div class="ts-line">' +
    phase('Mon 14<br>00:00', 'Alliance sign-up', '2 days',
      '<p>Everyone who wants to fight must be in the alliance before reset. Whoever isn\u2019t there by then can\u2019t be picked as a combatant.</p>' +
      deadline('In the alliance by', 'Tue', '24:00')) +
    phase('Wed 16<br>00:00', 'Combatant dispatch', '2 days',
      '<p>R4s pick up to 60 combatants. Stay in the alliance through Thursday\u2019s reset.</p>' + deadline('Still in by', 'Thu', '24:00')) +
    phase('Fri 18<br>00:00', 'Eve of battle', '2 days 11 h', '<p>Rosters are set. Predictions open.</p>') +
    phase('Sun 20<br>11:00', 'Battle', '7 h', battle, true) +
    phase('Sun 20<br>18:00', 'Rearmament', '2 days 7 h',
      '<div class="ts-boosts"><div><b>+500%</b><span>Healing speed</span></div><div><b>\u221230%</b><span>Healing cost</span></div></div>' +
      '<p>The Tyrant may host the feast: 5 likes a day each, every like a gift.</p>') +
    '<div class="ts-cap">Wed 23<br>01:00</div></div></div>';
  const cooldown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>';
  const lasts = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9"/></svg>';
  const skills = [['dragonic-revival', 'Dragonic Revival', '10,000', '30', '10'], ['wyrmbreath-hold', 'Wyrmbreath Hold', '20,000', '30', '10'],
    ['swift-emberwing', 'Swift Emberwing', '20,000', '30', '10'], ['dragonclaw-rupture', 'Dragonclaw Rupture', '20,000', '30', '10'],
    ['dragonbone-shackle', 'Dragonbone Shackle', '35,000', '20', '10'], ['dragonblood-ward', 'Dragonblood Ward', '40,000', '60', '10'],
    ['dragonscale-aegis', 'Dragonscale Aegis', '50,000', '60', '30'], ['drakecrest-banner', 'Drakecrest Banner', '50,000', '60', '30']];
  const skillCol = '<div class="ts-col ts-skillcol"><div class="ts-colhead">Crystal Skills</div><div class="ts-skills">' + skills.map(([file, name, cost, cd, last]) =>
    `<div class="ts-skill">${pic('skills/' + file)}<b>${cost}</b><small>${name}</small>` +
    `<div class="ts-times"><span>${cooldown}${cd}m</span><span>${lasts}${last}m</span></div></div>`).join('') + '</div>' +
    '<div class="ts-sources">' + `<div>${pic('dragonite-ore-small')}<b>600</b><span>Ore Lv. 1</span></div>` +
    `<div>${pic('dragonite-ore-large')}<b>1,200</b><span>Ore Lv. 2</span></div>` + `<div>${pic('frostdragon-escort')}<b>300</b><span>Escort</span></div></div></div>`;
  const spot = (cls, file, name, left, top, bonus = '') => `<div class="ts-spot ${cls}" style="left:${left}%;top:${top}%">${pic(file)}<b>${name}</b>${bonus ? `<span>${bonus}</span>` : ''}</div>`;
  const pin = (tag, colour, left, top, size) => `<div class="ts-pin" style="--pin:${colour};left:${left}%;top:${top}%;width:${size}%;aspect-ratio:1"><b>${tag}</b></div>`;
  const exportIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>';
  const addIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4.5v15M4.5 12h15"/></svg>';
  const mapCol = '<div class="ts-col ts-mapcol"><div class="ts-colhead">Where we go<span style="display:flex;gap:0.875rem">' +
    `<span class="ts-action">${addIcon}Add</span><span class="ts-action">${exportIcon}Export</span></span></div>` +
    '<div class="ts-board"><img src="' + img('map-background-cross') + '" alt="">' +
    spot('ts-spire', 'shield-spire', 'Shield', 49.2, 21.2, '+50% Defense') + spot('ts-spire', 'blade-spire', 'Blade', 18.8, 53.3, '+50% Attack') +
    spot('ts-spire', 'dragonbane-spire', 'Dragonbane', 80, 53.3, '+50% Lethality') + spot('ts-spire', 'life-spire', 'Life', 49.2, 84.2, '+50% Health') +
    spot('ts-capital', 'capital', 'Capital', 49.2, 53.3) +
    pin('ICE', '#9DDCF0', 30, 36, 22) + pin('TFS', '#F2B36B', 72, 74, 18) + '</div></div>';

  document.querySelector('.tyrant-roster').outerHTML = `<div class="ts-page">${schedule}${skillCol}${mapCol}</div>`;
  const controls = document.querySelector('.tr-controls');
  if (controls) controls.style.display = 'none';
  const names = { roster: 'Schedule', plan: 'Alliances', 'battle-map': 'Plan' };
  document.querySelectorAll('[data-sub-page]').forEach(tab => {
    const label = tab.querySelector('.words') || tab; const word = names[tab.dataset.subPage];
    if (word) label.textContent = word;
  });
})();
