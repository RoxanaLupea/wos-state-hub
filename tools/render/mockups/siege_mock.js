(() => {
  // Winter Siege in its event colours (#5B7FD9 to #4D5E9D, one piece) with her castle Victory / Defeat (her, 18:03).
  for (const fb of Array.from(document.querySelectorAll('.winter-siege-banner .fb'))) {
    const img = fb.querySelector('.verdict img.verdict-art'); if (!img) continue;
    const won = fb.classList.contains('won');
    img.src = img.src.replace(/results\/[a-z-]+\./, 'results/siege-' + (won ? 'victory' : 'defeat') + '.');
    fb.classList.add('siege-art');
    fb.classList.add('blend');
    const vals = Array.from(fb.querySelectorAll('.totals .ws-v'));
    // ours: stars, power; theirs: power, stars.
    if (vals.length === 4) { const pairs = [[vals[0], vals[3]], [vals[1], vals[2]]];
      const amount = (t) => { const m = /([0-9][0-9,]*(?:\.[0-9]+)?)\s*([KMB]?)/i.exec(t || ''); if (!m) return null;
        return Number(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] || 1); };
      for (const [a, b] of pairs) { const x = amount(a.textContent), y = amount(b.textContent);
        if (x === null || y === null || x === y) continue; a.classList.add(x > y ? 'mm-won' : 'mm-lost'); b.classList.add(x > y ? 'mm-lost' : 'mm-won'); } }
    if (!fb.querySelector('.mm-gears')) { const g = document.createElement('div'); g.className = 'mm-gears';
      const star = fb.querySelector('img.ws-star'); g.innerHTML = `<img src="${star ? star.src.replace('siege-star', 'siege-gear') : ''}" alt="">+1`;
      (fb.querySelector('.totals') || fb).after(g); }
  }
  const st = document.createElement('style');
  st.textContent = `
  .foundry-result .fb.siege-art .verdict::before,.foundry-result .fb.siege-art .verdict::after{display:none}
  /* No VS; the castle bigger, its Defeat / Victory plate in the card where VS was (her, 18:17). */
  .foundry-result .fb.siege-art .verdict img.verdict-art{width:8rem;height:auto;max-width:none;margin-top:0}
  .foundry-result .fb.siege-art .vs{visibility:hidden}
  .foundry-result .fb.siege-art .sides{margin-top:1.3rem}
  /* Boxes in shades that go with the cobalt card; numbers white (her, 18:17). */
  /* Both boxes on the card's dark glass, as Showdown's on its days' blue; numbers yellow where won, grey where lost (her, 18:56). */
  .foundry-result .fb.siege-art .totals strong.ours,.foundry-result .fb.siege-art .totals strong.theirs{background:rgba(12,16,52,.42);color:#C3CCDA}
  .foundry-result .fb.siege-art .ws-v.mm-won{color:#F8D068}
  .foundry-result .fb.siege-art .ws-v.mm-lost{color:#C3CCDA}
  /* Our tier change in gears, under the boxes (her, 18:56). SAMPLE value: not saved anywhere yet. */
  .foundry-result .fb.siege-art .mm-gears{display:flex;justify-content:center;align-items:center;gap:.4rem;margin:.6rem .875rem 0;
    min-height:1.9375rem;border-radius:.5rem;background:rgba(12,16,52,.42);font-size:1rem;font-weight:900;color:#F8D068}
  .foundry-result .fb.siege-art .mm-gears img{width:1.375rem;height:1.375rem;object-fit:contain}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
