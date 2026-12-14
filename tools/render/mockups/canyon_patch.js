(() => {
  // Canyon's colours; each card's drawing gets ids of its own (a copied panel keeps Foundry's ids otherwise).
  let n = 0;
  for (const fb of Array.from(document.querySelectorAll('.fb.canyon-orange'))) {
    const svg = fb.querySelector('svg.art'); if (!svg) continue;
    n += 1;
    for (const def of Array.from(svg.querySelectorAll('[id]'))) {
      if (def.id.indexOf('-cc') !== -1) continue;
      const old = def.id, fresh = old + '-cc' + n;
      def.id = fresh;
      for (const user of Array.from(svg.querySelectorAll('[fill="url(#' + old + ')"]'))) user.setAttribute('fill', 'url(#' + fresh + ')');
      for (const user of Array.from(svg.querySelectorAll('[clip-path="url(#' + old + ')"]'))) user.setAttribute('clip-path', 'url(#' + fresh + ')');
    }
    const g = svg.querySelector('linearGradient[id^="fb-blend-"]');
    if (g) g.innerHTML = '<stop offset="0" stop-color="#E08A45" stop-opacity="0.62"/><stop offset="0.4" stop-color="#E4985B" stop-opacity="0.56"/><stop offset="1" stop-color="#E9AB79" stop-opacity="0.52"/>';
  }
  // Winter Siege in its event colours, one piece (her, 18:03).
  for (const fb of Array.from(document.querySelectorAll('.fb.siege-art'))) {
    const g = fb.querySelector('svg.art linearGradient[id^="fb-blend-"]');
    if (g) g.innerHTML = '<stop offset="0" stop-color="#4463C3" stop-opacity="0.62"/><stop offset="1" stop-color="#3048A6" stop-opacity="0.58"/>';
  }
  for (const fb of Array.from(document.querySelectorAll('.fb.showdown-colours'))) {
    const g = fb.querySelector('svg.art linearGradient[id^="fb-blend-"]');
    if (g) g.innerHTML = '<stop offset="0" stop-color="#2673B7" stop-opacity="0.62"/><stop offset="1" stop-color="#175796" stop-opacity="0.58"/>';
  }
  // Foundry and Championship as full as the others (her, 18:25: "i like the more fuller card").
  for (const fb of Array.from(document.querySelectorAll('.fb.foundry-green, .fb.champ-podium'))) {
    const g = fb.querySelector('svg.art linearGradient[id^="fb-blend-"]');
    if (!g) continue;
    g.innerHTML = fb.classList.contains('foundry-green')
      ? '<stop offset="0" stop-color="#9CC07A" stop-opacity="0.62"/><stop offset="0.5" stop-color="#7FAA62" stop-opacity="0.56"/><stop offset="1" stop-color="#9CC07A" stop-opacity="0.62"/>'
      : '<stop offset="0" stop-color="rgb(79,120,200)" stop-opacity="0.62"/><stop offset="0.5" stop-color="rgb(120,95,160)" stop-opacity="0.52"/><stop offset="1" stop-color="rgb(190,60,46)" stop-opacity="0.58"/>';
  }
  if (!window.__ccAll) { const d = document.querySelector('.fb-sub-card.canyon-orange details'); if (d) d.open = true; }
})();
