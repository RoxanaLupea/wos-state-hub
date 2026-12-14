(() => {
  // Winter Siege in its event colours (#5B7FD9 to #4D5E9D, one piece) with her castle Victory / Defeat (her, 18:03).
  for (const fb of Array.from(document.querySelectorAll('.winter-siege-banner .fb'))) {
    const img = fb.querySelector('.verdict img.verdict-art'); if (!img) continue;
    const won = fb.classList.contains('won');
    img.src = img.src.replace(/results\/[a-z-]+\./, 'results/siege-' + (won ? 'victory' : 'defeat') + '.');
    fb.classList.add('siege-art');
    fb.classList.add('blend');
  }
  const st = document.createElement('style');
  st.textContent = `
  .foundry-result .fb.siege-art .verdict::before,.foundry-result .fb.siege-art .verdict::after{display:none}
  /* No VS; the castle bigger, its Defeat / Victory plate in the card where VS was (her, 18:17). */
  .foundry-result .fb.siege-art .verdict img.verdict-art{width:8rem;height:auto;max-width:none;margin-top:0}
  .foundry-result .fb.siege-art .vs{visibility:hidden}
  .foundry-result .fb.siege-art .sides{margin-top:1.3rem}
  /* Boxes in shades that go with the cobalt card; numbers white (her, 18:17). */
  .foundry-result .fb.siege-art .totals strong{color:#fff}
  .foundry-result .fb.siege-art .totals strong.ours{background:rgba(28,30,104,.72)}
  .foundry-result .fb.siege-art .totals strong.theirs{background:rgba(160,40,96,.50)}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
