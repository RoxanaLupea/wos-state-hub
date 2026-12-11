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
  // Battle day, Sun 20, on the same timeline (her, 11 Dec 21:04: "I need a fucking timeline"): after the Battle row, an entry
  // per half hour with its own smaller dot and time. Every half hour the Spires open or close; Escorts on the hour and half
  // hour, Dragonite 15 minutes after (WoSTools). Shot at 12:40: the 12:30 entry is now.
  const item = (icon, title, line = '', cls = '') => `<div class="ts-item ${cls}">${icon}<div><strong>${title}</strong>${line ? `<small>${line}</small>` : ''}</div></div>`;
  const step = (time, items, cls = '') => `<section class="ts-step ${cls}"><div class="ts-when">${time}</div><div class="ts-items">${items}</div></section>`;
  const spireOpen = n => item(pic('shield-spire'), 'Spires open', `Round ${n}`, 'ts-open-spires');
  const spireClosed = item(pic('shield-spire'), 'Spires close', '', 'ts-closed-spires');
  const escorts = (minute, amount) => item(pic('frostdragon-escort'), `Escorts`, amount ? '<em>300</em> each' : '');
  const dragonite = (minute, amount) => item(pic('dragonite-ore-large'), `${minute} Dragonite`, amount ? '<em>600</em> and <em>1,200</em> Ores' : '');
  const steps = [];
  steps.push(step('11:00', item(enter, 'Teleport in', 'You land at a random spot')));
  steps.push(step('11:05', item(move, 'Move to our spots', 'We have until 12:00')));
  steps.push(step('12:00', item(pic('capital'), 'Capital opens', '', 'ts-capital-item') + spireOpen(1) + escorts('00', true) + dragonite('12:15', true)));
  steps.push(step('12:30', spireClosed + escorts(30) + dragonite('12:45'), 'ts-step-now'));
  for (let hour = 13; hour <= 16; hour++) {
    steps.push(step(hour + ':00', spireOpen(hour - 11) + escorts('00') + dragonite(hour + ':15')));
    steps.push(step(hour + ':30', spireClosed + escorts(30) + dragonite(hour + ':45')));
  }
  steps.push(step('17:00', item(pic('capital'), 'Capital closes', 'No more Crystal Skills', 'ts-capital-item')));
  steps.push(step('18:00', item(flag, 'Battlefield closes')));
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
    phase('Sun 20<br>11:00', 'Battle', '7 hours', '<div class="ts-key">Sunday <em>11:00 to 18:00 UTC</em></div>', true) + steps.join('') +
    phase('Sun 20<br>18:00', 'Rearmament', '2 days 7 h',
      '<div class="ts-boosts"><div><b>+500%</b><span>Healing speed</span></div><div><b>\u221230%</b><span>Healing cost</span></div></div>' +
      '<div class="ts-sub">The Tyrant may host the feast.</div>') +
    '<div class="ts-cap">Wed 23<br>01:00</div></div>';
  const schedule = `<div class="ts-col ts-schedule">${before}</div>`;
  // The site's line icons (invite-row.ts lineIcon): one stroke from the page's colour into white.
  let iconCount = 0;
  const lineIcon = path => { const id = 'ts-icon-' + (iconCount++);
    return `<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" style="stop-color: var(--section)"/><stop offset="1" style="stop-color: var(--text)"/></linearGradient></defs>` +
      `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const cooldownPath = 'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5';
  const lastsPath = 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9';
  const skills = [['dragonic-revival', 'Dragonic Revival', '10,000', '30', '10'], ['wyrmbreath-hold', 'Wyrmbreath Hold', '20,000', '30', '10'],
    ['swift-emberwing', 'Swift Emberwing', '20,000', '30', '10'], ['dragonclaw-rupture', 'Dragonclaw Rupture', '20,000', '30', '10'],
    ['dragonbone-shackle', 'Dragonbone Shackle', '35,000', '20', '10'], ['dragonblood-ward', 'Dragonblood Ward', '40,000', '60', '10'],
    ['dragonscale-aegis', 'Dragonscale Aegis', '50,000', '60', '30'], ['drakecrest-banner', 'Drakecrest Banner', '50,000', '60', '30']];
  const skillCol = '<div class="ts-col ts-skillcol"><div class="ts-colhead">Crystal Skills</div><div class="ts-skills">' + skills.map(([file, name, cost, cd, last]) =>
    `<div class="ts-skill">${pic('skills/' + file)}<b>${cost}</b><small>${name}</small>` +
    `<div class="ts-times"><span>${lineIcon(cooldownPath)}${cd}m</span><span>${lineIcon(lastsPath)}${last}m</span></div></div>`).join('') + '</div></div>';
  const spot = (cls, file, name, left, top, bonus = '') => `<div class="ts-spot ${cls}" style="left:${left}%;top:${top}%">${pic(file)}<b>${name}</b>${bonus ? `<span>${bonus}</span>` : ''}</div>`;
  // A building's footprint on the map, as a diamond: centre and half sizes in % of the map.
  const footprints = { capital: [49.2, 55, 15, 11], shield: [49.2, 22, 7.5, 5.5], blade: [18.8, 54, 7.5, 5.5], dragonbane: [80, 54, 7.5, 5.5], life: [49.2, 85, 7.5, 5.5] };
  const side = (tag, colour, building, which, depth = 7) => {
    const [cx, cy, hx, hy] = footprints[building];
    const corner = { N: [cx, cy - hy], S: [cx, cy + hy], W: [cx - hx, cy], E: [cx + hx, cy] };
    const [one, two] = [corner[which[0]], corner[which[1]]];
    const out = [which[1] === 'W' ? -1 : 1, which[0] === 'N' ? -1 : 1];
    const length = Math.hypot(hx, hy); const push = [out[0] * hy / length * depth, out[1] * hx / length * depth];
    // The band starts a little off the side (in front of it) and reaches outward.
    const at = (p, k) => [p[0] + push[0] * k, p[1] + push[1] * k];
    const points = [at(one, 0.25), at(two, 0.25), at(two, 1.25), at(one, 1.25)];
    const middle = at([(one[0] + two[0]) / 2, (one[1] + two[1]) / 2], 0.75);
    return `<polygon points="${points.map(p => p.join(',')).join(' ')}" style="--pin:${colour}"/>` +
      `<text x="${middle[0]}" y="${middle[1]}" style="--pin:${colour}">${tag}</text>`;
  };
  const circle = (tag, colour, x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 2144 / 1907}" style="--pin:${colour}"/><text x="${x}" y="${y}" style="--pin:${colour}">${tag}</text>`;
  const areas = '<svg class="ts-areas" viewBox="0 0 100 100" preserveAspectRatio="none">' +
    side('ICE', '#9DDCF0', 'capital', 'NW', 8) + side('TFS', '#F2B36B', 'shield', 'NE', 7) + circle('DVL', '#C9A2F5', 66, 56, 5) + '</svg>';
  const exportIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>';
  const addIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4.5v15M4.5 12h15"/></svg>';
  const mapCol = '<div class="ts-col ts-mapcol"><div class="ts-colhead">Where we go<span style="display:flex;gap:0.875rem">' +
    `<span class="ts-action">${addIcon}Add</span><span class="ts-action">${exportIcon}Export</span></span></div>` +
    '<div class="ts-board"><img src="' + img('map-background-cross') + '" alt="">' +
    spot('ts-spire', 'shield-spire', 'Shield', 49.2, 21.2, '+50% Defense') + spot('ts-spire', 'blade-spire', 'Blade', 18.8, 53.3, '+50% Attack') +
    spot('ts-spire', 'dragonbane-spire', 'Dragonbane', 80, 53.3, '+50% Lethality') + spot('ts-spire', 'life-spire', 'Life', 49.2, 84.2, '+50% Health') +
    spot('ts-capital', 'capital', 'Capital', 49.2, 53.3) +
    areas + '</div></div>';

  document.querySelector('.tyrant-roster').outerHTML = `<div class="ts-page">${schedule}${skillCol}${mapCol}</div>`;
  const controls = document.querySelector('.tr-controls');
  if (controls) controls.style.display = 'none';
  const names = { roster: 'Schedule', plan: 'Alliances', 'battle-map': 'Plan' };
  document.querySelectorAll('[data-sub-page]').forEach(tab => {
    const label = tab.querySelector('.words') || tab; const word = names[tab.dataset.subPage];
    if (word) label.textContent = word;
  });
})();
