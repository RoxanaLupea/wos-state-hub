(open) => {
  // Her, 15 Dec 02:50: the threshold starts where ICE's card starts, whatever the columns; Add becomes "Add player" and
  // "Add alliance"; Add player asks for the player, then the alliance and the role (the same picks as an Attendance row).
  const controls = document.querySelector('.section-side > .tr-controls');
  const n = document.querySelectorAll('.tyrant-roster > .tr-alliance').length;
  if (n === 3) controls.style.width = 'calc(var(--column) * 8 + var(--gutter) * 7)';
  const add = controls.querySelector('[data-tyrant="adding"]');
  if (add && !controls.querySelector('.mm-adds')) {
    const icon = add.querySelector('svg') ? add.querySelector('svg').outerHTML : '';
    const button = (words, extra) => `<button type="button" class="edit-button${extra}">${icon}<span><span class="words">${words}</span></span></button>`;
    const box = document.createElement('span'); box.className = 'mm-adds'; box.style.cssText = 'display:inline-flex;gap:1.25rem;position:relative';
    box.innerHTML = button('Add player', ' mm-add-player') + button('Add alliance', '');
    add.replaceWith(box);
  }
  if (!open) return;
  const tags = Array.from(document.querySelectorAll('.tyrant-roster > .tr-alliance .tr-title')).map(t => (t.textContent.match(/[A-Z]{2,5}/) || [''])[0]);
  const pick = (words, cls) => `<button type="button" class="tr-pick${cls}">${words}</button>`;
  const people = Array.from(document.querySelectorAll('.tr-attendance .att-row:not(.att-head)')).slice(0, 40)
    .map(r => r.querySelector('.att-name, b') ? r.querySelector('.att-name, b').textContent.trim() : '').filter(t => /^Ka/i.test(t)).slice(0, 3);
  const options = people.map(name => `<button type="button" class="ps-option"><span class="ps-who"><span class="ps-pic"><span class="mm-letter">${name[0]}</span></span><span class="ps-name">${name}</span></span></button>`).join('');
  const panel = document.createElement('div'); panel.className = 'mm-add-panel glass';
  panel.innerHTML = `<p class="mm-label">Player</p>
    <span class="player-search with-picture"><span class="ps-pic"></span><input class="info-field ps-field" value="Ka" placeholder="Name or in-game ID">
      <span class="ps-list">${options}</span></span>
    <p class="mm-label">Alliance</p><span class="tr-group">${tags.map((t, i) => pick(t, i === 0 ? ' on' : '')).join('')}</span>
    <p class="mm-label">Role</p><span class="tr-group">${pick('Combatant', ' on')}${pick('Filler', '')}</span>
    <span class="mm-actions"><button type="button" class="quiet-word"><span class="words">Cancel</span></button>
      <button type="button" class="edit-button mm-confirm"><span><span class="words">Add</span></span></button></span>`;
  document.querySelector('.mm-adds').appendChild(panel);
  const st = document.createElement('style');
  st.textContent = `.mm-add-panel{position:absolute;right:0;top:calc(100% + .5rem);z-index:30;width:17.5rem;padding:.875rem;border-radius:.75rem;
      display:grid;gap:.375rem;background:rgba(18,30,48,.96);box-shadow:0 .75rem 2rem rgba(0,0,0,.45)}
    .mm-add-panel .mm-label{margin:.375rem 0 0;font-size:.6875rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
    .mm-add-panel .mm-label:first-child{margin-top:0}
    .mm-add-panel .tr-group{justify-self:start;gap:.375rem}
    .mm-add-panel .player-search .ps-list{position:static;margin-top:.375rem;display:block}
    .mm-add-panel .mm-letter{font-size:.75rem;font-weight:800;color:var(--text)}
    .mm-add-panel .mm-actions{display:flex;justify-content:flex-end;gap:1rem;margin-top:.625rem}`;
  document.head.appendChild(st);
}
