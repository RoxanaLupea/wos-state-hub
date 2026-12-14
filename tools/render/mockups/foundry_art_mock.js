(() => {
  // Her Foundry Victory / Defeat art in place of the snowflake banners; rising above the card as far as Victory does now.
  for (const fb of Array.from(document.querySelectorAll('.fb.foundry-green'))) {
    const img = fb.querySelector('.verdict img.verdict-art'); if (!img) continue;
    const won = /victory/.test(img.src);
    img.src = img.src.replace(/results\/(victory|defeat)\./, 'results/foundry-' + (won ? 'victory' : 'defeat') + '.');
    fb.classList.add('cannon-art');
  }
  const st = document.createElement('style');
  st.textContent = `
  .foundry-result .fb.cannon-art .verdict::before,.foundry-result .fb.cannon-art .verdict::after{display:none}
  .foundry-result .fb.cannon-art .verdict img.verdict-art{width:11.25rem;height:auto;max-width:none}
  .foundry-result .fb.cannon-art:not(.no-rows) .sides,.foundry-result .fb.cannon-art.no-rows .sides{margin-top:2.6rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
