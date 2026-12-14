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
  .foundry-result .fb.siege-art .verdict img.verdict-art{width:var(--siege-w,8.5rem);height:auto;max-width:none;margin-top:var(--siege-top,0px)}
  .foundry-result .fb.siege-art .sides{margin-top:3.8rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
