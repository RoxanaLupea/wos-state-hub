(() => {
  // Her, 14 Dec 18:42: the cards in between (less see-through than before, still see-through); the Members / Ranking
  // details cards in the same style; the short Foundry card with its members inside (its list cannot open); the full
  // Showdown card as tall as the others; the short cards all one height.
  const st = document.createElement('style');
  st.textContent = `
  .foundry-result .fb-sub-card.foundry-green{background:linear-gradient(90deg,rgba(156,192,122,.62),rgba(127,170,98,.56) 50%,rgba(156,192,122,.62))}
  .foundry-result .fb-sub-card.canyon-orange{background:linear-gradient(90deg,rgba(224,138,69,.62),rgba(228,152,91,.56) 40%,rgba(233,171,121,.52))}
  .foundry-result .fb-sub-card:not(.foundry-green):not(.canyon-orange){background:linear-gradient(90deg,rgba(79,120,200,.62),rgba(120,95,160,.52) 50%,rgba(190,60,46,.58))}
  .foundry-result .fb .rows.mm-members{margin-top:.75rem}
  /* Canyon's rows on the same dark glass as the other cards' rows (her, 19:10). */
  .foundry-result .fb .fb-row.cc-line{background:rgba(10,14,26,.40) !important}
  /* Canyon's name and title as the other cards': the name as the MVP band's name, the title as the rows' labels, both white (her, 19:16). */
  .foundry-result .fb.canyon-orange .cc-who b{font-size:.875rem !important;font-weight:800 !important;color:#fff !important}
  .foundry-result .fb.canyon-orange .cc-who small{font-size:.71875rem !important;font-weight:700 !important;color:#fff !important}
  /* ROUNDS and Canyon's Legion a few pixels lower, nothing else moves (her, 19:28). */
  .foundry-result .fb.champ-podium .ac-rounds-part > .part-title{translate:0 4px}
  .latest-panel[data-result-history=canyon] .fb .legion-label{translate:0 4px}
  /* The rows a little less padded so the card keeps Foundry's height. */
  .foundry-result .fb.canyon-orange .fb-row.cc-line{padding-top:.38rem !important;padding-bottom:.38rem !important}`;
  document.head.appendChild(st);
  // The short Foundry card: "ours Members theirs" as a row of the card, the Members card under it gone.
  for (const panel of Array.from(document.querySelectorAll('.latest-panel[data-result-history=foundry] .foundry-legion, .latest-panel[data-result-history=foundry]'))) {
    for (const fb of Array.from(panel.querySelectorAll('.fb.foundry-green.no-rows'))) {
      const result = fb.closest('.foundry-result');
      const sub = result && result.querySelector('.fb-sub-card');
      if (!sub || fb.querySelector('.mm-members')) continue;
      const ours = (sub.querySelector('.count') || {}).textContent || '—';
      // Their count as saved (render data): Legion 1 30, Legion 2 none.
      const theirs = /LEGION 1/i.test(fb.textContent) ? '30' : '—';
      const rows = document.createElement('div'); rows.className = 'rows mm-members';
      rows.innerHTML = `<div class="fb-row"><span>${ours.trim()}</span><em>Members</em><span>${theirs}</span></div>`;
      const old = fb.querySelector('.rows'); if (old && !old.children.length) old.remove();
      fb.appendChild(rows); sub.remove();
    }
  }
  // The Championship's Ranking details open (her, 19:28: "I wanna see the ranking details too").
  for (const d of Array.from(document.querySelectorAll('details.ac-ranking-fold'))) d.open = true;
  window.dispatchEvent(new Event('resize'));
  setTimeout(() => {
    const card = (sel) => { const f = document.querySelector(sel); return f ? f.querySelector('svg.art path').getBoundingClientRect() : null; };
    // The full Showdown card down to where the Foundry card's Members card ends: the extra shared out between its rows.
    const sd = document.querySelector('.latest-panel[data-result-history=showdown] .fb:not(.no-rows)');
    const foundryPanel = document.querySelector('.latest-panel[data-result-history=foundry] .foundry-result');
    if (sd && foundryPanel) {
      const goal = foundryPanel.getBoundingClientRect().bottom - foundryPanel.getBoundingClientRect().top;
      const mine = sd.closest('.foundry-result').getBoundingClientRect();
      const extra = goal - mine.height;
      const rows = sd.querySelector('.rows');
      if (rows && extra > 0) {
        const gaps = rows.children.length - 1;
        const gap = parseFloat(getComputedStyle(rows).rowGap) || 0;
        rows.style.rowGap = (gap + extra / gaps) + 'px';
      }
    }
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => {
      // The short cards one height: the shorter ones get room under their last line.
      const shorts = Array.from(document.querySelectorAll('.latest-panel .fb.no-rows'));
      const heights = shorts.map(f => f.querySelector('svg.art path').getBBox().height);
      const tallest = Math.max(...heights);
      shorts.forEach((f, i) => {
        const add = tallest - heights[i]; if (add < 1) return;
        // Half the room above the content, half under it, so the content sits lower (her, 18:49).
        const sides = f.querySelector('.sides');
        if (sides) sides.style.setProperty('margin-top', (parseFloat(getComputedStyle(sides).marginTop) + add / 2) + 'px', 'important');
        const last = f.querySelector('.rows') || f;
        last.style.paddingBottom = (parseFloat(getComputedStyle(last).paddingBottom) + add / 2) + 'px';
      });
      window.dispatchEvent(new Event('resize'));
      window.__uniformDone = shorts.map(f => Math.round(f.querySelector('svg.art path').getBBox().height));
    }, 700);
  }, 700);
})();
