// Trial (11 Dec): the Frostdragon Tyrant schedule page on a computer, over the real Tyrant page (opened on its first tab).
// Facts from data/captures/frostdragon-tyrant.md: the game's rules, and WoSTools for skill costs and Dragonite amounts.
// Dragonite targets on the battle day are made up, to show where they go.
(() => {
  const img = name => 'https://raw.githubusercontent.com/RoxanaLupea/wos-state-hub/main/public/images/frostdragon-tyrant/' + name + '.webp';
  const phase = (when, name, length, text, extra = '', now = false) =>
    `<section class="ts-phase${now ? ' ts-now' : ''}"><div class="ts-when">${when}</div><h3>${name}<span>${length}</span></h3>` +
    (text ? `<p>${text}</p>` : '') + extra + '</section>';
  const step = (time, words, kind = '') => `<div class="ts-step ${kind}"><b>${time}</b><span>${words}</span></div>`;
  const spireRounds = [11, 12, 13, 14, 15, 16, 17].map((hour, index) =>
    step(hour + ':00', `Spire round ${index + 1}, open until ${hour}:30`)).slice(0, 2);
  const battleSteps = '<div class="ts-steps">' +
    step('11:00', 'Enter. Cities land at random in the Border Region') +
    step('11:05', 'Preparation over: teleport, attack, scout, garrison') +
    spireRounds[0] +
    step('12:00', 'Capital opens; Frostdragon Escorts appear') +
    spireRounds[1].replace('ts-step ', 'ts-step ts-step-now ') +
    step('12:15', 'Dragonite Ores appear; both refresh every 30 min') +
    step('13:00', '<em>40,000</em> Dragonite: Dragonblood Ward', 'ts-target') +
    step('13:00', 'Spire round 3; then every hour to 17:00') +
    step('14:00', '<em>50,000</em> Dragonite: Drakecrest Banner', 'ts-target') +
    step('17:00', 'Capital closes; no more Crystal Skills') +
    step('18:00', 'Battlefield closes') + '</div>';
  const schedule = '<div class="ts-col ts-schedule"><div class="ts-line">' +
    phase('Mon 14<br>00:00', 'Sign-up', '48 h', 'R4s register the alliance. Whoever is in it when sign-up ends can fight for it.') +
    phase('Wed 16<br>00:00', 'Combatant dispatch', '48 h', 'Pick up to 60 combatants. Anyone who joins after sign-up can’t be picked.') +
    phase('Fri 18<br>00:00', 'Eve of battle', '59 h', 'Rosters are set. Predictions open.') +
    phase('Sun 20<br>11:00', 'Battle', '7 h', '', battleSteps, true) +
    phase('Sun 20<br>18:00', 'Rearmament', '55 h', 'Healing speed +500%, cost −30%. The Tyrant may host the feast.') +
    '</div></div>';
  const spires = [['life-spire', 'Life', '+50% Health'], ['dragonbane-spire', 'Dragonbane', '+50% Lethality'],
    ['shield-spire', 'Shield', '+50% Defense'], ['blade-spire', 'Blade', '+50% Attack']];
  const skills = [
    ['dragonic-revival', 'Dragonic Revival', 'Half of the troops lost attacking a City survive, injured', '10,000', '30 min', '10 min'],
    ['wyrmbreath-hold', 'Wyrmbreath Hold', 'Defending Cities: 50% more kills, 50% fewer injured', '20,000', '30 min', '10 min'],
    ['swift-emberwing', 'Swift Emberwing', 'Solo marches +100% speed', '20,000', '30 min', '10 min'],
    ['dragonclaw-rupture', 'Dragonclaw Rupture', 'Gather Dragonite 50% faster', '20,000', '30 min', '10 min'],
    ['dragonbone-shackle', 'Dragonbone Shackle', 'A City we beat is sent to the border, no teleport', '35,000', '20 min', '10 min'],
    ['dragonblood-ward', 'Dragonblood Ward', 'Half of the injured in Capital and Spire wins healed', '40,000', '60 min', '10 min'],
    ['dragonscale-aegis', 'Dragonscale Aegis', 'Capital and Spire defenders +15% Attack and Defense', '50,000', '60 min', '30 min'],
    ['drakecrest-banner', 'Drakecrest Banner', 'Rally capacity +30%', '50,000', '60 min', '30 min']];
  const info = '<div class="ts-col ts-info">' +
    '<h2>Crystal Skills</h2><p class="ts-sub">Only an R4 or R5 on the battlefield can use them, until the Capital closes.</p>' +
    '<table class="ts-skills"><thead><tr><th>Skill</th><th>Dragonite</th><th>Cooldown</th><th>Lasts</th></tr></thead><tbody>' +
    skills.map(([file, name, effect, cost, cooldown, lasts]) => `<tr><td><div class="ts-skill"><img src="${img('skills/' + file)}" alt="">` +
      `<div><b>${name}</b><small>${effect}</small></div></div></td><td class="ts-cost">${cost}</td><td>${cooldown}</td><td>${lasts}</td></tr>`).join('') +
    '</tbody></table>' +
    '<h2>Dragonite</h2><div class="ts-dragonite">' +
    `<div><img src="${img('dragonite-ore-small')}" alt=""><b>600</b><span>Ore Lv. 1</span></div>` +
    `<div><img src="${img('dragonite-ore-large')}" alt=""><b>1,200</b><span>Ore Lv. 2</span></div>` +
    `<div><img src="${img('frostdragon-escort')}" alt=""><b>300</b><span>Escort</span></div></div></div>`;
  const spot = (cls, file, name, bonus, left, top) =>
    `<div class="ts-spot ${cls}" style="left:${left}%;top:${top}%"><img src="${img(file)}" alt=""><b>${name}</b>${bonus ? `<span>${bonus}</span>` : ''}</div>`;
  const map = '<div class="ts-col ts-map"><div class="ts-board"><div class="ts-ground"></div><div class="ts-crypt"></div>' +
    '<div class="ts-beam h"></div><div class="ts-beam v"></div>' +
    spot('ts-spire', 'life-spire', 'Life', '+50% Health', 50, 27) +
    spot('ts-spire', 'dragonbane-spire', 'Dragonbane', '+50% Lethality', 18, 50) +
    spot('ts-spire', 'shield-spire', 'Shield', '+50% Defense', 82, 50) +
    spot('ts-spire', 'blade-spire', 'Blade', '+50% Attack', 50, 73) +
    spot('ts-capital', 'capital', 'Capital', '', 50, 48) + '</div></div>';
  const roster = document.querySelector('.tyrant-roster');
  const holder = roster.parentElement;
  holder.innerHTML = `<div class="ts-page">${schedule}${info}${map}</div>`;
  const controls = document.querySelector('.tr-controls');
  if (controls) controls.style.display = 'none';
  const names = { roster: 'Schedule', plan: 'Alliances', 'battle-map': 'Plan' };
  document.querySelectorAll('[data-sub-page]').forEach(tab => {
    const label = tab.querySelector('.words') || tab; const word = names[tab.dataset.subPage];
    if (word) label.textContent = word;
  });
})();
