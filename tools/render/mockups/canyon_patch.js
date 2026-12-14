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
    if (g) g.innerHTML = '<stop offset="0" stop-color="#E08A45" stop-opacity="0.80"/><stop offset="0.4" stop-color="#E4985B" stop-opacity="0.72"/><stop offset="1" stop-color="#E9AB79" stop-opacity="0.66"/>';
  }
  if (!window.__ccAll) { const d = document.querySelector('.fb-sub-card.canyon-orange details'); if (d) d.open = true; }
})();
