// Trial only (9 Dec): the Arena team as hero rows (the hero's card, the widget, the 4 gear), made-up numbers, gear art as
// placeholders; one hero with two empty gear places and one empty hero place. The header gets the time zone, birthday
// and languages line and an honour by the name.
(() => {
  const pp = document.querySelector('.pp');
  if (!pp || pp.dataset.trial) return;
  pp.dataset.trial = '1';
  const art = {
    widget: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
    goggles: '<circle cx="7.5" cy="12" r="3.5"/><circle cx="16.5" cy="12" r="3.5"/><path d="M11 12h2M4 12H2.5M20 12h1.5"/>',
    gloves: '<path d="M7 21V11l-2-3V5.5M9 9V3.5M12 9V3M15 9V3.5M18 10V6.5M7 21h10v-6l1-5"/>',
    belt: '<rect x="2.5" y="8.5" width="19" height="7" rx="2"/><rect x="9.5" y="7" width="5" height="10" rx="1"/>',
    boots: '<path d="M8 3v11l-4 2.5V20h16v-3l-6-3V3z"/>'
  };
  const svg = (name) => `<svg class="ph-art" viewBox="0 0 24 24">${art[name]}</svg>`;
  const tier = (plus) => plus >= 100 ? 'red' : plus >= 80 ? 'orange' : plus >= 60 ? 'purple' : plus >= 40 ? 'blue' : 'green';
  // Per hero: the widget level, then the 4 pieces as [tile colour, enhancement, refine] or null for an empty place.
  const heroes = [
    [10, [['red', 200, 20], ['red', 179, 13], ['red', 179, 14], ['red', 199, 18]]],
    [10, [['red', 179, 14], ['red', 200, 18], ['red', 199, 18], ['red', 139, 15]]],
    [6, [['orange', 100, 10], ['red', 159, 13], ['orange', 59, 4], ['purple', 0, 0]]],
    [2, [['purple', 0, 0], null, ['orange', 39, 2], null]],
    null
  ];
  const cards = Array.from(pp.querySelectorAll('.arena .art.hero'));
  const root = (() => { const any = Array.from(document.images).map(i => i.src).find(s => s.includes('/images/')); return any.slice(0, any.indexOf('/images/') + 8);   // On a computer the two halves flow on their own: troops then the player on the left, leaderboards then the Labyrinth
  // stages on the right.
  // Updated and Refresh belong to the page's data: at the end of the page on every screen.
  const fresh = pp.querySelector('.chief .fresh.top');
  if (fresh && innerWidth >= 1000) { fresh.classList.add('page-end'); pp.querySelector('.body').insertAdjacentElement('afterend', fresh); }
  if (innerWidth >= 1000) {
    const body = pp.querySelector('.body');
    const left = document.createElement('div'); left.className = 'half left';
    const right = document.createElement('div'); right.className = 'half right';
    left.append(pp.querySelector('.person'), pp.querySelector('.troops'));
    right.append(pp.querySelector('.boards'), pp.querySelector('.stages.lab'));
    body.append(left, right);
  }
})();
  const classOf = (card) => { const src = card?.querySelector('.cm')?.getAttribute('src') ?? ''; return /lancer/.test(src) ? 'lancer' : /marks/.test(src) ? 'marksmen' : 'infantry'; };
  // The game's places: goggles and belt on the left, gloves and boots on the right, the widget under the card.
  const SLOTS = ['goggles', 'gloves', 'belt', 'boots'];
  // The site's own reward tile (event-panel.ts plainRewardTile): its colour, the item at 75%, the amount's place for
  // "Lv."; the +N badge and the class icon in the corner as the game draws them.
  const tile = (piece, slot, kind, icon) => {
    if (!piece) return `<span class="reward-tile tile-none empty ${slot}"></span>`;
    const [colour, enhancement, refine] = piece;
    const plus = colour === 'red' ? enhancement - 100 : enhancement;
    return `<span class="reward-tile tile-${colour} ${slot}"><img src="${root}gear/${kind}-${slot}.webp" alt="">` +
      (icon ? `<img class="cls" src="${icon}" alt="">` : '') +
      (plus > 0 ? `<b class="plus ${tier(plus)}">+${plus}</b>` : '') + (refine > 0 ? `<span class="tile-qty">Lv.${refine}</span>` : '') + '</span>';
  };
  const blocks = heroes.map((hero, index) => {
    const card = cards[index];
    if (!hero || !card) return '<div class="hblock"><div class="hinfo"><span></span><span class="reward-tile tile-none empty widget"></span></div><span class="hcrop none"></span>' +
      SLOTS.map(slot => `<span class="reward-tile tile-none empty ${slot}"></span>`).join('') + '</div>';
    const [widget, pieces] = hero;
    // The troop type as the game data gives it (each gear piece's troop_label); the test player's five, in order.
    const kind = ['infantry', 'lancer', 'marksmen', 'infantry', 'lancer'][index];
    const icon = card.querySelector('.cm')?.getAttribute('src') ?? '';
    const heroName = (card.querySelector('.hp')?.getAttribute('src') ?? '').replace(/.*cards\//, '').replace(/\.[a-z]+$/, '');
    // The hero's facts on the card's left: name, level, the game's stars (the site's hero card stars), then the widget.
    const display = heroName.charAt(0).toUpperCase() + heroName.slice(1);
    const stars = card.querySelector('.stars')?.outerHTML ?? '';
    const level = (card.querySelector('.hlv')?.textContent ?? '').replace('Lv.', '').trim();
    const widgetTile = `<span class="reward-tile tile-orange widget">${svg('widget').replace('ph-art', 'drawn-picture ph-art')}<b class="plus plain">+${widget}</b></span>`;
    // The widget's name, as the game data gives it for this hero (the same for every player).
    const widgetName = { gatot: 'Golden Fang', sonya: 'Mangrove Frog', hendrik: 'Abyss Diver', magnus: 'Storm Axe', fred: 'Blazebearer' }[heroName] ?? '';
    const info = `<div class="hinfo"><b class="hname">${display}</b><span class="hlvl"><i>Lv.</i>${level}</span>${stars}` +
      `<span class="hwidget">${widgetTile}<span class="wname">${widgetName.replace(' ', '<br>')}</span></span></div>`;
    return `<div class="hblock ${kind}">${info}<img class="hcrop" src="${root}heroes/${heroName}.webp" alt="">` + pieces.map((piece, slot) => tile(piece, SLOTS[slot], kind, icon)).join('') + '</div>';
  });
  const arena = pp.querySelector('.arena');
  arena.insertAdjacentHTML('beforeend', `<div class="heroes">${blocks.join('')}</div>`);
  // Honours are game data: under the name, only when the player has one.
  const id = Array.from(pp.querySelectorAll('.chief .who .id'))[0];
  if (false) id?.insertAdjacentHTML('afterend', '<p class="honour"><svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>President · SvS 5 Dec</p>');
  // The person: what they tell us, in the right column (on a phone, after the account).
  const icon = (path) => `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;
  const item = (label, value, path) => `<div class="info-item">${icon(path)}<span><i>${label}</i><b>${value}</b></span></div>`;
  // Preferred times: the hours they can play as the wide band, their ideal hours inside it, over 24 hours in their own time.
  const band = (label, can, ideal) => `<div class="pt-row"><span class="pt-label">${label}</span><div class="pt-track">` +
    `<i class="can" style="left:${can[0] / 24 * 100}%;width:${(can[1] - can[0]) / 24 * 100}%"></i>` +
    `<i class="ideal" style="left:${ideal[0] / 24 * 100}%;width:${(ideal[1] - ideal[0]) / 24 * 100}%"></i></div>` +
    `<span class="pt-hours">${ideal[0]}:00 – ${ideal[1]}:00</span></div>`;
  const person = '<section class="person"><h2>Player</h2><div class="info">' +
    item('Time zone', 'UTC+2', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2') +
    item('Birthday', '14 March', 'M4 20h16v-7H4zM12 13V9M12 6.5c1-1 1-2 0-3-1 1-1 2 0 3zM4 16.5c2.5 1.5 5.5 1.5 8 0s5.5-1.5 8 0') +
    item('Languages', 'English, Română', 'M4 5h16v11H9l-5 4z') + '</div>' +
    '<h3>Preferred times</h3>' + band('Weekdays', [17, 23], [19, 22]) + band('Weekend', [9, 24], [14, 20]) +
    '<div class="pt-scale"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></section>';
  pp.querySelector('.troops').insertAdjacentHTML('beforebegin', person);
  // The Arena team: the right column on a computer, one hero card under another; on a phone after the player.
  if (innerWidth >= 1000) pp.insertBefore(arena, pp.querySelector('.body')); else pp.querySelector('.troops').insertAdjacentElement('afterend', arena);
  // On a phone the Arena team opens and closes like the Labyrinth stages, with the same arrow.
  const chevron = pp.querySelector('.stages-title svg')?.outerHTML ?? '';
  const title = arena.querySelector('h2');
  if (title) title.innerHTML = `<button type="button" class="arena-title">Arena team${chevron}</button>`;
  // Each board: its name, its place big, its value small, and a line for how high the place sits in the top 100.
  for (const board of Array.from(pp.querySelectorAll('.boards .board'))) {
    const name = board.querySelector('.cap')?.textContent ?? '';
    const rank = parseInt((board.querySelector('.r')?.textContent ?? '').replace('#', ''), 10);
    const value = (board.querySelector('.v')?.childNodes[0]?.textContent ?? '').trim();
    board.innerHTML = `<span class="cap">${name}</span><span class="line"><b class="rk">#${rank}</b><span class="val">${value}</span></span>` +
      `<i class="bar" style="--p:${Math.max(0.03, (101 - rank) / 100)}"></i>`;
  }
  // The Labyrinth stages beside the troops: their own part of the page.
  const stages = pp.querySelector('.boards .stages');
  if (stages) { stages.classList.add('lab'); pp.querySelector('.boards').insertAdjacentElement('afterend', stages); }
  // On a computer the two halves flow on their own: troops then the player on the left, leaderboards then the Labyrinth
  // stages on the right.
  // Updated and Refresh belong to the page's data: at the end of the page on every screen.
  const fresh = pp.querySelector('.chief .fresh.top');
  if (fresh && innerWidth >= 1000) { fresh.classList.add('page-end'); pp.querySelector('.body').insertAdjacentElement('afterend', fresh); }
  if (innerWidth >= 1000) {
    const body = pp.querySelector('.body');
    const left = document.createElement('div'); left.className = 'half left';
    const right = document.createElement('div'); right.className = 'half right';
    left.append(pp.querySelector('.person'), pp.querySelector('.troops'));
    right.append(pp.querySelector('.boards'), pp.querySelector('.stages.lab'));
    body.append(left, right);
  }
})();
