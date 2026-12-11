// Trial (11 Dec, second): the Frostdragon Tyrant schedule page on a computer, over the real Tyrant page (first tab).
// Facts: data/captures/frostdragon-tyrant.md (the game's rules; WoSTools for skill costs and Dragonite amounts).
// Made up, to show where they go: the Spire rounds' start (11:00, every hour) and the Dragonite targets.
(() => {
  const img = name => 'https://raw.githubusercontent.com/RoxanaLupea/wos-state-hub/main/public/images/frostdragon-tyrant/' + name + '.webp';
  const pic = (name, small) => `<img src="${img(name)}" alt=""${small ? ' class="ts-small"' : ''}>`;
  // A card folds like the profile's parts (fold-title and its chevron): closed, it shows its main line; open, everything.
  const chevron = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Only the predictions and the chests fold (her, 11 Dec 21:35 and 21:40), not their cards: a title row with the chevron, the part under it.
  const fold = (title, body, closed = true) => `<div class="ts-fold${closed ? ' ts-closed' : ''}"><button class="ts-fold-title">${title}${chevron}</button><div class="ts-fold-body">${body}</div></div>`;
  const phase = (when, name, length, body, now = false, extra = '') => {
    return `<section class="ts-phase${now ? ' ts-now' : ''} ${extra}${body ? '' : ' ts-bare'}"><div class="ts-when">${when}</div>` +
      `<h3>${name}<span>${length}</span></h3>${body}</section>`; };
  const glyph = path => `<span class="ts-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
  const enter = glyph('<path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>');
  const move = glyph('<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>');
  const flag = glyph('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>');
  const four = pic('shield-spire');
  // Battle day, Sun 20, on the same timeline (her, 11 Dec 21:04: "I need a fucking timeline"): after the Battle row, an entry
  // per half hour with its own smaller dot and time. Every half hour the Spires open or close; Escorts on the hour and half
  // hour, Dragonite 15 minutes after (WoSTools). Shot at 12:40: the 12:30 entry is now.
  // Where we go decides the Spire shown on the timeline (her, 11 Dec 21:24): our area is on the Blade Spire, so its picture.
  const ours = { tag: 'ICE', building: 'blade', side: 'NE' };
  const ourSpire = ['shield', 'blade', 'dragonbane', 'life'].includes(ours.building) ? ours.building + '-spire' : 'shield-spire';
  const item = (icon, title, line = '', values = '') => `<div class="ts-item">${icon}<div><strong>${title}</strong>${line ? `<small>${line}</small>` : ''}</div>` +
    (values ? `<div class="ts-values">${values}</div>` : '') + '</div>';
  const value = (file, amount, label) => `<span>${pic(file)}<b>${amount}</b><small>${label}</small></span>`;
  const step = (time, items, cls = '') => `<section class="ts-step ${cls}"><div class="ts-when">${time}</div><div class="ts-items">${items}</div></section>`;
  const spireOpen = n => item(pic(ourSpire), 'Spires open', `Round ${n}`);
  const spireClosed = item(pic(ourSpire), 'Spires close');
  const escorts = () => item(pic('frostdragon-escort'), 'Escorts available', '', value('frostdragon-escort', '300', 'each'));
  const dragonite = () => item(pic('dragonite-ore-large'), 'Dragonite available', '',
    value('dragonite-ore-small', '600', 'Lv. 1') + value('dragonite-ore-large', '1,200', 'Lv. 2'));
  const steps = [];
  steps.push(step('11:00', item(enter, 'Enter the battlefield', 'Cities are placed at random')));
  steps.push(step('11:05', item(move, 'Take our spots', 'Rally leads clear the cities around them. Stay online and in voice, and teleport in as soon as a spot frees up.', '<span class="ts-length"><b>55</b><small>min</small></span>')));
  // Every time on its own point of the line: the hour and half hour, then the Dragonite 15 minutes later.
  steps.push(step('12:00', item(pic('capital'), 'Capital opens') + spireOpen(1) + escorts()));
  steps.push(step('12:15', dragonite()));
  steps.push(step('12:30', spireClosed + escorts(), 'ts-step-now'));
  steps.push(step('12:45', dragonite()));
  for (let hour = 13; hour <= 16; hour++) {
    steps.push(step(hour + ':00', spireOpen(hour - 11) + escorts()));
    steps.push(step(hour + ':15', dragonite()));
    steps.push(step(hour + ':30', spireClosed + escorts()));
    steps.push(step(hour + ':45', dragonite()));
  }
  steps.push(step('17:00', item(pic('capital'), 'Capital closes', 'No more Crystal Skills')));
  steps.push(step('18:00', item(flag, 'Battlefield closes')));
  const before = '<div class="ts-line ts-ends">' +
    phase('Mon 14<br>00:00', 'Alliance sign-up', '2 days',
      '<div class="ts-key">Join the alliance <em>before Tuesday\u2019s reset</em>.</div>' +
      '<div class="ts-sub">Only members in the alliance when sign-up ends can be dispatched as combatants. The top 100 alliances by power qualify.</div>') +
    phase('Wed 16<br>00:00', 'Combatant dispatch', '2 days',
      '<div class="ts-key">Join the alliance <em>before Thursday\u2019s reset</em>.</div>' +
      '<div class="ts-sub">We dispatch 60 combatants.</div>') +
    // Predictions open during dispatch (the game's rules) and close when the battle starts.
    phase('', 'Predictions', 'until the battle starts',
      '<div class="ts-key">Back up to 3 alliances and answer <em>5 free questions</em>.</div>' +
      fold('Tyrant and trivia', '<div class="ts-pred"><b>Tyrant</b><span>1,000 Dragonmarks on each alliance.</span>' +
      '<div class="ts-outcomes"><span>Right<em>10,000</em>Dragonmarks</span><span>Wrong<em>500</em>back</span></div></div>' +
      '<div class="ts-pred"><b>Trivia</b><span>Five questions, free to answer.</span>' +
      '<div class="ts-outcomes"><span>Right<em>1,000</em>Dragonmarks each</span></div></div>' +
      '<div class="ts-trivia">' + [['How long will our Zone\u2019s Frostdragon Tyrant hold the Capital?', '\u2264 2.5 hours', '> 2.5 hours'],
        ['Will the first Chief to take our Zone\u2019s Capital end up as Tyrant?', 'Yes', 'No'],
        ['How many enemy troops will our Zone\u2019s deadliest Chief defeat?', '\u2264 100M', '> 100M'],
        ['What will be the longest single hold of a Capital by a Tyrant, across all Zones?', '\u2264 0.5 hour', '> 0.5 hour'],
        ['What will be the shortest hold of a Capital by a Tyrant, across all Zones?', '\u2264 1.5 hours', '> 1.5 hours']]
        .map(([question, one, two]) => `<div class="ts-q"><span>${question}</span><p><i>${one}</i><i>${two}</i></p></div>`).join('') + '</div>') , false, 'ts-same') +
    // Champions' Eve (4 days; its days are a guess, until she says): Chief Chests and the alliance's preparation level.
    phase('', 'Champions\u2019 Eve', '4 days',
      '<div class="ts-key">Open your Chief Chests <em>in this alliance</em>.</div>' +
      fold('Chief Chests', '<div class="ts-sub">The alliance you are in when you open a chest gets its points. Furnace 16 or higher. ' +
      'Borrowed players keep their chests until they are back with us.</div>' +
      '<div class="ts-earn"><span>A chest for every <b>20,000</b> points</span><span>Gathering <b>1</b> point</span><span>Training <b>1\u201330</b> points by troop level</span></div>') +
      '<div class="ts-ladder">' + [['1', '', '', ''], ['2', '50K', '+100%', ''], ['3', '100K', '', '\u221210%'], ['4', '150K', '+150%', ''],
        ['5', '200K', '', '\u221220%'], ['6', '250K', '+200%', '\u221230%']].map(([level, points, speed, cost]) =>
        `<div class="ts-rung"><span class="ts-gain">${speed ? `<b>${speed}</b><small>speed</small>` : ''}${cost ? `<b>${cost}</b><small>cost</small>` : ''}</span>` +
        `<i></i><strong>${level}</strong><small>${points || 'start'}</small></div>`).join('') + '</div>' +
      '<div class="ts-sub">Each level is 50,000 points from the whole alliance, and raises our healing in the battle.</div>', false, 'ts-same') +
    phase('Fri 18<br>00:00', 'Eve of battle', '2 days 11 h',
      '<div class="ts-key">Last chance for predictions: they close <em>when the battle starts</em>.</div>') +
    phase('Sun 20<br>11:00', 'Battle', '7 hours', '', true) + steps.join('') +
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
  const byName = Object.fromEntries(skills.map(one => [one[0], one]));
  // As in the game's Crystal Skills screen: three on top, one each side of the crystal, three below.
  const ring = [['dragonclaw-rupture', 'dragonblood-ward', 'dragonic-revival'], ['swift-emberwing', null, 'dragonbone-shackle'],
    ['drakecrest-banner', 'dragonscale-aegis', 'wyrmbreath-hold']];
  const skillTile = file => { const [, name, cost, cd, last] = byName[file];
    return `<div class="ts-ring-skill">${pic('skills/' + file)}<b>${pic('dragonite-ore-large')}${cost}</b><small>${name}</small>` +
      `<span class="ts-times"><span>${lineIcon(cooldownPath)}${cd}m</span><span>${lineIcon(lastsPath)}${last}m</span></span></div>`; };
  const skillCol = '<div class="ts-col ts-sidecol"><div class="ts-colhead">Crystal Skills</div><div class="ts-ring">' +
    ring.flat().map(file => file ? skillTile(file) : `<div class="ts-ring-core">${pic('dragonite-ore-large')}</div>`).join('') + '</div>';
  const spot = (cls, file, name, left, top, bonus = '') => `<div class="ts-spot ${cls}" style="left:${left}%;top:${top}%">${pic(file)}<b>${name}</b>${bonus ? `<span>${bonus}</span>` : ''}</div>`;
  // Our areas (her, 11 Dec 21:06): a slice of pizza with its tip bitten off, starting under a building's side (NW, NE, SW,
  // SE) and fanning outward, strongest at the building, fading to nothing at its round edge. Between buildings: a circle
  // that fades the same way. Drawn in the map picture's own pixels (2144 x 1907).
  const footprints = { capital: [1055, 1049, 322, 210], shield: [1055, 420, 161, 105], blade: [403, 1030, 161, 105],
    dragonbane: [1715, 1030, 161, 105], life: [1055, 1621, 161, 105] };
  let areaCount = 0;
  const fade = (colour, x, y, inner, outer) => { const id = 'ts-area-' + (areaCount++);
    return [id, `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${outer}">` +
      `<stop offset="${inner / outer}" stop-color="${colour}" stop-opacity="0.7"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`]; };
  const slice = (tag, colour, building, which, reach) => {
    const [cx, cy, hx, hy] = footprints[building];
    // The cross cuts the map in four: a side is the quarter between two arms of the cross (her, 11 Dec 21:08).
    const quarter = { NE: -45, SE: 45, SW: 135, NW: -135 }[which];
    const direction = quarter * Math.PI / 180;
    const half = 45 * Math.PI / 180, inner = Math.min(hx, hy) * 0.9, outer = inner + reach;
    const at = (r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    const [a1, a2] = [direction - half, direction + half];
    const p = [at(inner, a1), at(outer, a1), at(outer, a2), at(inner, a2)];
    const path = `M${p[0]} L${p[1]} A${outer} ${outer} 0 0 1 ${p[2]} L${p[3]} A${inner} ${inner} 0 0 0 ${p[0]} Z`;
    const [id, gradient] = fade(colour, cx, cy, inner, outer);
    const label = at(inner + reach * 0.55, direction);
    return [`<defs>${gradient}</defs><path d="${path}" fill="url(#${id})"/>`, `<text x="${label[0]}" y="${label[1]}" style="--pin:${colour}">${tag}</text>`];
  };
  const circle = (tag, colour, x, y, r) => { const [id, gradient] = fade(colour, x, y, r * 0.25, r);
    return [`<defs>${gradient}</defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`, `<text x="${x}" y="${y}" style="--pin:${colour}">${tag}</text>`]; };
  const drawn = [slice(ours.tag, '#9DDCF0', ours.building, ours.side, 360), slice('TFS', '#F2B36B', 'shield', 'NE', 380), circle('DVL', '#C9A2F5', 1400, 1040, 170)];
  // The areas under the buildings, their tags over them.
  const areas = '<svg class="ts-areas" viewBox="0 0 2144 1907">' + drawn.map(one => one[0]).join('') + '</svg>';
  const tags = '<svg class="ts-areas" viewBox="0 0 2144 1907">' + drawn.map(one => one[1]).join('') + '</svg>';
  const exportIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>';
  const addIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4.5v15M4.5 12h15"/></svg>';
  const mapCol = '<div class="ts-colhead ts-maphead">Where we go<span style="display:flex;gap:0.875rem">' +
    `<span class="ts-action">${addIcon}Add</span><span class="ts-action">${exportIcon}Export</span></span></div>` +
    '<div class="ts-board"><img src="' + img('map-background-cross') + '" alt="">' + areas +
    spot('ts-spire', 'shield-spire', 'Shield', 49.2, 21.2, '+50% Defense') + spot('ts-spire', 'blade-spire', 'Blade', 18.8, 53.3, '+50% Attack') +
    spot('ts-spire', 'dragonbane-spire', 'Dragonbane', 80, 53.3, '+50% Lethality') + spot('ts-spire', 'life-spire', 'Life', 49.2, 84.2, '+50% Health') +
    spot('ts-capital', 'capital', 'Capital', 49.2, 53.3) + tags +
    '</div></div>';

  const page = `<div class="ts-page">${schedule}${skillCol}${mapCol}</div>`;
  document.querySelector('.tyrant-roster').outerHTML = page;
  if (false) document.querySelector('.tyrant-roster').outerHTML = `<div class="ts-page">${schedule}${skillCol}${mapCol}</div>`;
  const controls = document.querySelector('.tr-controls');
  if (controls) controls.style.display = 'none';
  const names = { roster: 'Schedule', plan: 'Alliances', 'battle-map': 'Plan' };
  document.querySelectorAll('[data-sub-page]').forEach(tab => {
    const label = tab.querySelector('.words') || tab; const word = names[tab.dataset.subPage];
    if (word) label.textContent = word;
  });
})();
document.addEventListener('click', event => {
  const title = event.target.closest && event.target.closest('.ts-fold-title');
  if (title) title.parentElement.classList.toggle('ts-closed');
});
