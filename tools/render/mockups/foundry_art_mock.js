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
  .foundry-result .fb.cannon-art > .legion-label{position:absolute;left:1.625rem;top:4.3rem;z-index:5;color:#FFFFFF !important;transform:none}
  /* Victory: the game's rays, distinct beams over a yellow aura, kept inside the picture's own area (her, 13:07). */
  .foundry-result .fb.cannon-won .verdict::before{display:block !important;content:'';position:absolute;left:50%;top:-.6rem;width:13rem;height:6.25rem;
    transform:translateX(-50%);z-index:0;pointer-events:none;
    background:radial-gradient(ellipse 45% 70% at 50% 85%, rgba(255,236,160,.75) 0%, rgba(255,220,120,.4) 45%, rgba(255,210,100,0) 100%),
      conic-gradient(from -75deg at 50% 85%, rgba(255,244,190,.95) 0deg 9deg, rgba(255,214,110,.18) 9deg 24deg, rgba(255,244,190,.95) 24deg 33deg, rgba(255,214,110,.18) 33deg 48deg, rgba(255,244,190,.95) 48deg 57deg, rgba(255,214,110,.18) 57deg 72deg, rgba(255,244,190,.95) 72deg 81deg, rgba(255,214,110,.18) 81deg 96deg, rgba(255,244,190,.95) 96deg 105deg, rgba(255,214,110,.18) 105deg 120deg, rgba(255,244,190,.95) 120deg 129deg, rgba(255,214,110,.18) 129deg 144deg, rgba(255,244,190,.95) 144deg 153deg, rgba(255,214,110,.18) 153deg 150deg, transparent 150deg 360deg);
    -webkit-mask:radial-gradient(ellipse 50% 85% at 50% 85%, #000 45%, transparent 100%);
    mask:radial-gradient(ellipse 50% 85% at 50% 85%, #000 45%, transparent 100%)}
  .foundry-result .fb.cannon-art .sides{margin-top:2.6rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
