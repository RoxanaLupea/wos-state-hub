(() => {
  // Alliance Showdown in its event colours (#4F86C6 to #3E63A8), one piece; it keeps its snowflake Victory / Defeat (her, 18:10).
  for (const fb of Array.from(document.querySelectorAll('.showdown-banner:not(.winter-siege-banner) .fb'))) {
    fb.classList.add('showdown-colours', 'blend');
  }
  const st = document.createElement('style');
  // Numbers as Foundry's (her, 18:52): ours light (here light azure), theirs light red; labels, alliances, MVPs white;
  // both totals on the days' dark blue.
  st.textContent = `
  .foundry-result .fb.showdown-colours{--ours:#BCDCF6;--theirs:#FFA999}
  .foundry-result .fb.showdown-colours .totals strong.ours,.foundry-result .fb.showdown-colours .fb-row span:first-child{color:var(--ours)}
  .foundry-result .fb.showdown-colours .totals strong.theirs,.foundry-result .fb.showdown-colours .fb-row span:last-child{color:var(--theirs)}
  .foundry-result .fb.showdown-colours .fb-row em,.foundry-result .fb.showdown-colours .sd-one-mvp > b,.foundry-result .fb.showdown-colours .fb-row.sd-one-mvp span.name,
  .foundry-result .fb.showdown-colours .fb-mvp .what,.foundry-result .fb.showdown-colours .fb-mvp .name{color:#fff}
  .foundry-result .fb.showdown-colours .fb-row.sd-one-mvp span.name.theirs{color:var(--theirs)}
  /* The MVP band on the same background as the day rows (her, 19:03). */
  .foundry-result .fb.showdown-colours .fb-row.sd-one-mvp{background:rgba(10,14,26,.40)}
`;
  document.head.appendChild(st);
  // An MVP from the other side in their light red, as Foundry's (the Showdown code has no 'theirs' mark yet).
  for (const name of Array.from(document.querySelectorAll('.fb.showdown-colours .sd-one-mvp span.name'))) {
    const tag = (/^\[([^\]]+)\]/.exec(name.textContent || '') || [])[1];
    if (tag && tag.toUpperCase() !== 'DVL') name.classList.add('theirs');
  }
  // The totals on the same dark blue as the day rows (the short card has none: the same value).
  for (const fb of Array.from(document.querySelectorAll('.fb.showdown-colours'))) {
    const row = fb.querySelector('.fb-row:not(.sd-one-mvp)');
    const bg = row ? getComputedStyle(row).backgroundColor : 'rgba(10, 14, 26, 0.40)';
    for (const box of Array.from(fb.querySelectorAll('.totals strong'))) box.style.setProperty('background', bg, 'important');
  }
  window.dispatchEvent(new Event('resize'));
})();
