(() => {
  // Her Foundry Victory / Defeat art in place of the snowflake banners; rising above the card as far as Victory does now.
  for (const fb of Array.from(document.querySelectorAll('.latest-panel[data-result-history="foundry"] .fb.foundry-green, .history-panel .fb.foundry-green, [data-in-order] .fb.foundry-green'))) {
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
  /* Her Victory with its rays: the cannons the same size and place as before, the rays above them. */
  .foundry-result .fb.cannon-won .verdict img.verdict-art{width:10.14rem;margin-top:0}
  .foundry-result .fb.cannon-art > .legion-label{position:absolute;left:1.625rem;top:4.3rem;z-index:5;color:#FFFFFF !important;transform:none}
  /* Victory: the game's rays (her picture, 13:00): wide beams with clear gaps, a bright core behind the big cannon and a
     warm aura over the whole picture; kept inside the picture's own area (her, 13:07, 13:34). */
  .foundry-result .fb.cannon-won .verdict::before{display:block !important;content:'';position:absolute;left:50%;top:-1.25rem;width:12.5rem;height:8rem;
    transform:translateX(-50%);z-index:0;pointer-events:none;filter:blur(.6px);
    background:radial-gradient(ellipse 24% 32% at 50% 55%, rgba(255,255,235,1) 0%, rgba(255,238,160,.8) 45%, rgba(255,220,120,0) 100%),
      conic-gradient(from -60deg at 50% 62%, rgba(255,232,150,1) 0deg 12deg, rgba(255,232,150,0) 12deg 22deg, rgba(255,232,150,1) 22deg 34deg, rgba(255,232,150,0) 34deg 44deg, rgba(255,232,150,1) 44deg 56deg, rgba(255,232,150,0) 56deg 66deg, rgba(255,232,150,1) 66deg 78deg, rgba(255,232,150,0) 78deg 88deg, rgba(255,232,150,1) 88deg 100deg, rgba(255,232,150,0) 100deg 110deg, rgba(255,232,150,1) 110deg 122deg, rgba(255,232,150,0) 122deg 120deg, transparent 120deg 360deg),
      radial-gradient(ellipse 50% 50% at 50% 60%, rgba(255,205,100,.65) 0%, rgba(190,140,70,.4) 60%, rgba(150,110,60,0) 100%);
    -webkit-mask:radial-gradient(ellipse 50% 52% at 50% 62%, #000 55%, rgba(0,0,0,.6) 80%, transparent 100%);
    mask:radial-gradient(ellipse 50% 52% at 50% 62%, #000 55%, rgba(0,0,0,.6) 80%, transparent 100%)}
  .foundry-result .fb.cannon-won .verdict::before{display:none !important}
  .foundry-result .fb.cannon-art .sides{margin-top:2.6rem}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
