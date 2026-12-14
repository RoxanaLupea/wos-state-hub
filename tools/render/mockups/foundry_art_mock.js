(() => {
  // Her Foundry Victory / Defeat art in place of the snowflake banners; rising above the card as far as Victory does now.
  for (const fb of Array.from(document.querySelectorAll('.fb.foundry-green'))) {
    const img = fb.querySelector('.verdict img.verdict-art'); if (!img) continue;
    const won = /victory/.test(img.src);
    img.src = img.src.replace(/results\/(victory|defeat)\./, 'results/foundry-' + (won ? 'victory' : 'defeat') + '.');
    fb.classList.add('cannon-art'); if (won) fb.classList.add('cannon-won');
    // Legion on the card, on the left under the cannons, in white (her, 13:00).
    const legion = fb.closest('.foundry-legion')?.querySelector(':scope > .legion-label');
    if (legion && !fb.querySelector('.legion-label')) fb.appendChild(legion);
  }
  const st = document.createElement('style');
  st.textContent = `
  .foundry-result .fb.cannon-art .verdict::before,.foundry-result .fb.cannon-art .verdict::after{display:none}
  .foundry-result .fb.cannon-art .verdict img.verdict-art{width:11.25rem;height:auto;max-width:none;position:relative;z-index:1}
  .foundry-result .fb.cannon-art > .legion-label{position:absolute;left:.875rem;top:3.6rem;z-index:5;color:#FFFFFF !important;transform:none}
  /* Victory: a few soft rays behind the cannons, much quieter than the game's (her, 13:00). */
  .foundry-result .fb.cannon-won .verdict::before{display:block !important;content:'';position:absolute;left:50%;top:42%;width:15rem;height:15rem;
    transform:translate(-50%,-50%);border-radius:50%;z-index:0;pointer-events:none;
    background:repeating-conic-gradient(from 0deg, rgba(255,236,170,.22) 0deg 5deg, rgba(255,236,170,0) 5deg 17deg);
    -webkit-mask:radial-gradient(circle, #000 12%, rgba(0,0,0,.55) 35%, transparent 62%);mask:radial-gradient(circle, #000 12%, rgba(0,0,0,.55) 35%, transparent 62%)}
  .foundry-result .fb.cannon-art:not(.no-rows) .sides,.foundry-result .fb.cannon-art.no-rows .sides{margin-top:2.6rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
