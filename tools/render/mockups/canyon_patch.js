(() => {
  const fb = document.querySelector('.fb.canyon-orange'); const svg = fb.querySelector('svg.art');
  const g = svg.querySelector('linearGradient[id^="fb-blend-"]');
  g.innerHTML = '<stop offset="0" stop-color="#E08A45" stop-opacity="0.80"/><stop offset="0.4" stop-color="#E4985B" stop-opacity="0.72"/><stop offset="1" stop-color="#E9AB79" stop-opacity="0.66"/>';
  const d = document.querySelector('.fb-sub-card.canyon-orange details'); if (d) d.open = true;
})();
