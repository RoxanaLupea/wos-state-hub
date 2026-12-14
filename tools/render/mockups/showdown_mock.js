(() => {
  // Alliance Showdown in its event colours (#4F86C6 to #3E63A8), one piece; it keeps its snowflake Victory / Defeat (her, 18:10).
  for (const fb of Array.from(document.querySelectorAll('.showdown-banner:not(.winter-siege-banner) .fb'))) {
    fb.classList.add('showdown-colours', 'blend');
  }
  const st = document.createElement('style');
  st.textContent = `.foundry-result .fb.showdown-colours .totals strong.ours{background:rgba(8,44,96,.70)}
  .foundry-result .fb.showdown-colours .totals strong.theirs{background:rgba(196,58,64,.50)}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
