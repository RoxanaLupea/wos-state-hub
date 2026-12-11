// Trial (11 Dec, second): the Frostdragon Tyrant schedule page on a computer, over the real Tyrant page (first tab).
// Facts: data/captures/frostdragon-tyrant.md (the game's rules; WoSTools for skill costs and Dragonite amounts).
// Made up, to show where they go: the Spire rounds' start (11:00, every hour) and the Dragonite targets.
(() => {
  const img = name => 'https://raw.githubusercontent.com/RoxanaLupea/wos-state-hub/main/public/images/frostdragon-tyrant/' + name + '.webp';
  const pic = (name, small) => `<img src="${img(name)}" alt=""${small ? ' class="ts-small"' : ''}>`;
  const phase = (when, name, length, body, now = false) =>
    `<section class="ts-phase${now ? ' ts-now' : ''}"><div class="ts-when">${when}</div><h3>${name}<span>${length}</span></h3>${body}</section>`;
  const glyph = path => `<span class="ts-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
  const enter = glyph('<path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>');
  const move = glyph('<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>');
  const flag = glyph('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>');
  const four = pic('shield-spire');
  // Battle day, Sun 20. Shot at 12:40: the moment now is the 12:30 Escorts.
  const moment = (time, icon, title, line = '', cls = '') => `<div class="ts-moment ${cls}"><b>${time}</b>${icon}<div><strong>${title}</strong>${line ? `<small>${line}</small>` : ''}</div></div>`;
  const battle = '<div class="ts-moments">' +
    moment('11:00', enter, 'Teleport in', 'You land at a random spot') +
    moment('11:05', move, 'Move to our spots', 'Teleporting is open; we have until 12:00') +
    moment('12:00', pic('capital'), 'Capital opens', 'Rallies on the Capital start', 'ts-big') +
    moment('', four, 'Spires open: round 1') +
    moment('', pic('frostdragon-escort'), 'Escorts appear', '<em>300</em> Dragonite each') +
    moment('12:15', pic('dragonite-ore-large'), 'Dragonite appears', 'Ores of <em>600</em> and <em>1,200</em>') +
    moment('12:30', pic('frostdragon-escort'), 'Escorts again', '', 'ts-moment-now') +
    moment('12:45', pic('dragonite-ore-large'), 'Dragonite again') +
    moment('13:00', four, 'Spires: round 2', 'Escorts and Dragonite keep coming every 30 min') +
    moment('14:00', four, 'Spires: round 3') +
    moment('15:00', four, 'Spires: round 4') +
    moment('16:00', four, 'Spires: round 5') +
    moment('17:00', pic('capital'), 'Capital closes', 'No more Crystal Skills', 'ts-big') +
    moment('18:00', flag, 'Battlefield closes') + '</div>';
  const before = '<div class="ts-line ts-ends">' +
    phase('Mon 14<br>00:00', 'Alliance sign-up', '2 days',
      '<div class="ts-key">In the alliance <em>before Tuesday\u2019s reset</em></div>' +
      '<div class="ts-sub"><b>Tue 24:00 UTC.</b> Join later and you can\u2019t be picked to fight.</div>') +
    phase('Wed 16<br>00:00', 'Combatant dispatch', '2 days',
      '<div class="ts-key">Back in the alliance <em>a few hours before Thursday\u2019s reset</em></div>' +
      '<div class="ts-sub">So we can register you. Reset is <b>Thu 24:00 UTC</b>.</div>') +
    phase('Fri 18<br>00:00', 'Predictions', 'until Sun 11:00',
      '<div class="ts-pred"><b>Tyrant</b><span>Back up to 3 alliances, <em>1,000</em> Dragonmarks each.</span>' +
      '<span>Right: <em>10,000</em>. Wrong: <em>500</em> back.</span></div>' +
      '<div class="ts-pred"><b>Trivia</b><span>5 free questions.</span><span><em>1,000</em> Dragonmarks for each right answer.</span></div>') +
    phase('Sun 20<br>11:00', 'Battle', '7 hours', '<div class="ts-key">Sunday <em>11:00 to 18:00 UTC</em></div>', true) +
    phase('Sun 20<br>18:00', 'Rearmament', '2 days 7 h',
      '<div class="ts-boosts"><div><b>+500%</b><span>Healing speed</span></div><div><b>\u221230%</b><span>Healing cost</span></div></div>' +
      '<div class="ts-sub">The Tyrant may host the feast.</div>') +
    '<div class="ts-cap">Wed 23<br>01:00</div></div>';
  const after = '<div class="ts-day"><div class="ts-dayhead">Battle day<span>Sunday 20</span></div>' + battle + '</div>';
  const schedule = `<div class="ts-col ts-schedule">${before}${after}</div>`;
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
