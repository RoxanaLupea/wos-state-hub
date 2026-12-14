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
  .foundry-result .fb.cannon-art > .legion-label{position:absolute;left:1.5rem;top:5.05rem;z-index:5;color:#FFFFFF !important;transform:none}
  /* Victory: the game's yellow rays and aura, as strong, but small enough for the card (her, 13:02). */
  .foundry-result .fb.cannon-won .verdict::before{display:block !important;content:'';position:absolute;left:50%;top:38%;width:12.5rem;height:8.5rem;
    transform:translate(-50%,-50%);z-index:0;pointer-events:none;filter:blur(3px);
    background:radial-gradient(ellipse at 50% 58%, rgba(255,250,215,1) 0%, rgba(255,226,120,.85) 20%, rgba(255,200,80,.25) 42%, rgba(255,200,80,0) 60%),
      repeating-conic-gradient(from -9deg at 50% 60%, rgba(255,232,140,.95) 0deg 14deg, rgba(255,232,140,.0) 22deg 36deg, rgba(255,232,140,.95) 44deg);
    -webkit-mask:radial-gradient(ellipse 50% 50% at 50% 55%, #000 25%, rgba(0,0,0,.6) 55%, transparent 100%), linear-gradient(#000 52%, transparent 64%);
    -webkit-mask-composite:source-in;
    mask:radial-gradient(ellipse 50% 50% at 50% 55%, #000 25%, rgba(0,0,0,.6) 55%, transparent 100%), linear-gradient(#000 52%, transparent 64%);
    mask-composite:intersect}
  .foundry-result .fb.cannon-art .sides{margin-top:2.6rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
