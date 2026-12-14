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
  .foundry-result .fb.siege-art .verdict img.verdict-art{width:5.5rem;height:auto;max-width:none;margin-top:0}
  .foundry-result .fb.siege-art .sides{margin-top:1.3rem}
  /* Our box in a deep blue that holds on the blue card (her, 18:08). */
  .foundry-result .fb.siege-art .totals strong.ours{background:rgba(22,36,96,.72)}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
