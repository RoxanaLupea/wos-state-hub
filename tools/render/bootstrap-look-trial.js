// A trial, not part of the site (8 Dec): Invites with Bootstrap 5.3's own tabs, buttons and tables (dark theme), her
// pictures, troop icons and tags kept. Use with frame-shots.py as TRIAL.js, on transfers/invites. Its TRIAL.css is
// bootstrap-frame-trial.css followed by Bootstrap's full CSS (npm pack bootstrap@5.3) with ':root' written as ':scope'
// and wrapped in '@scope (.bs-mock) { ... }', plus '.section-nav, .section-side { overflow: visible !important; }'.
(() => {
  // Keeps an element looking as her styles draw it after it is moved out of the place those styles apply to.
  const freeze = (element) => {
    const all = [element, ...Array.from(element.querySelectorAll('*'))];
    const looks = all.map(one => { const computed = getComputedStyle(one); return Array.from(computed).map(name => name + ':' + computed.getPropertyValue(name)).join(';'); });
    all.forEach((one, index) => { one.setAttribute('style', looks[index]); });
    return element;
  };
  // Bootstrap's styles reach only what sits inside a .bs-mock wrapper, so the rest of the page keeps her styles.
  const bootstrap = (element) => { const wrap = document.createElement('div'); wrap.className = 'bs-mock'; wrap.style.display = 'contents';
    if (element.parentNode) element.parentNode.insertBefore(wrap, element); wrap.appendChild(element); element.setAttribute('data-bs-theme', 'dark'); return element; };

  // Tabs: Bootstrap's underline tabs.
  const tabs = document.querySelector('.section-tabs');
  tabs.className = 'nav nav-underline'; bootstrap(tabs);
  Array.from(tabs.children).forEach(tab => { tab.className = 'nav-link' + (tab.getAttribute('aria-current') ? ' active' : ''); });

  // Buttons: Bootstrap's small buttons.
  const buttons = document.querySelector('.tops'); bootstrap(buttons);
  buttons.style.cssText = 'display:flex;gap:8px;align-items:center';
  Array.from(buttons.querySelectorAll('button')).forEach((button, index) => {
    button.className = 'btn btn-sm ' + (index === 0 ? 'btn-primary' : 'btn-outline-light') + ' d-inline-flex align-items-center gap-1';
    const icon = button.querySelector('svg'); if (icon) { icon.setAttribute('width', '16'); icon.setAttribute('height', '16'); icon.removeAttribute('class'); }
  });

  // Lists: Bootstrap's card with its table inside.
  const cell = (words, right) => '<td' + (right ? ' class="text-end"' : '') + '>' + words + '</td>';
  Array.from(document.querySelectorAll('.inv .lists section.il')).forEach(list => {
    const title = list.querySelector('h2 > span').textContent;
    const card = bootstrap(document.createElement('div')); card.classList.add('card', 'mb-3');
    card.innerHTML = '<div class="card-header fw-semibold">' + title + '</div><table class="table table-hover align-middle mb-0"><thead><tr>' +
      '<th>Player</th><th class="text-end">Power</th><th>Troops</th><th class="text-end">Kills</th><th class="text-end">Labyrinth</th><th class="text-end">Score</th><th>Contact</th><th>Status</th></tr></thead><tbody></tbody></table>';
    const body = card.querySelector('tbody');
    Array.from(list.querySelectorAll('.ic')).forEach(row => {
      const text = selector => { const found = row.querySelector(selector); return found ? found.textContent : ''; };
      const line = document.createElement('tr');
      line.innerHTML = '<td><div class="d-flex align-items-center gap-2"><span data-slot="picture"></span><div><div class="fw-semibold">' + text('.nm b') +
        '</div><small class="text-secondary">' + text('.idg') + '</small></div></div></td>' + cell(text('.pwn'), true) + '<td data-slot="troops"></td>' +
        cell(text('.cn.k'), true) + cell(text('.cn.l'), true) + cell(text('.cn.t'), true) + '<td data-slot="contact"></td><td></td>';
      const move = (selector, slot) => { const found = row.querySelector(selector); if (found) line.querySelector('[data-slot="' + slot + '"]').appendChild(freeze(found)); };
      move('.av', 'picture'); move('.troops', 'troops'); move('.tag', 'contact');
      body.appendChild(line);
    });
    list.replaceWith(card.parentNode);
  });
})();
