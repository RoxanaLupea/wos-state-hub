// A trial of the top bar with the special events card's cutout (Roxanne, 8 Dec: "what if we used the same thing we do
// for the special events card?", "It doesn't have to be solid, just the cutout"): the bar keeps its own faint tone, and
// the open section is a hole in it, shaped as the card's open tab (main.ts, drawTabBands and its BAND_TAB_ sizes).
// The bar's lower line follows the hole's edge, and the open section's own line under its name goes.
// With TAB_LOGOS=1 (columns-trial.py) the sections that are not open show only their logo, and the open one its logo
// and full name (her, 8 Dec: "try one with just logos and the selected one gets the full names"); a section with no
// logo of its own keeps its name.
// Her, 8 Dec, on the first pictures: "maybe the tabs should be aligned to the bottom of the logo and the cutout less
// tall": the sections' names and logos stand on the line of the site logo's lower edge, and the hole starts 12px below
// the bar's top (it was the card's 4px; the 12 is Claude's, to confirm).
// Use as TRIAL_JS of columns-trial.py. Nothing in the site changes.
(() => {
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const bar = document.querySelector('.top-bar');
  const open = document.querySelector('.main-nav .nav-tab[aria-current="page"]');
  if (!bar || !open) return;
  for (const tab of Array.from(document.querySelectorAll('.main-nav .nav-tab'))) {
    const logo = (window.__sectionLogos || {})[tab.dataset.page];
    if (tab === open || !logo) continue;
    tab.innerHTML = `<img class="event-icon" src="${logo}" alt="" style="width:1.625rem;height:1.625rem;object-fit:contain;flex:none;`
      + 'filter:drop-shadow(1px 0.125rem 0.125rem rgba(0,0,0,0.55));">';
  }
  // Every section stands on the site logo's lower edge: its name's baseline and its logo's lower edge.
  const siteLogo = document.querySelector('.brand .logo');
  for (const tab of Array.from(document.querySelectorAll('.main-nav .nav-tab'))) {
    tab.style.alignItems = 'baseline';
    const probe = document.createElement('span');
    probe.style.cssText = `display:inline-block;width:0;height:0;margin-left:-${getComputedStyle(tab).columnGap};`;
    tab.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;
    probe.remove();
    if (siteLogo) tab.style.transform = `translateY(${siteLogo.getBoundingClientRect().bottom - baseline}px)`;
  }
  const width = innerWidth, height = bar.getBoundingClientRect().bottom;
  const top = 12 * unit, round = 9 * unit, foot = 7 * unit, inset = 3 * unit;
  const left = open.getBoundingClientRect().left + inset, right = open.getBoundingClientRect().right - inset;
  // The hole's edge, from the band's lower edge right of the open section, over its top, to the lower edge left of it.
  const edge = `H${right + foot}C${right + foot * 0.45} ${height} ${right} ${height - foot * 0.45} ${right} ${height - foot}V${top + round}`
    + `C${right} ${top + round * 0.45} ${right - round * 0.45} ${top} ${right - round} ${top}H${left + round}`
    + `C${left + round * 0.45} ${top} ${left} ${top + round * 0.45} ${left} ${top + round}V${height - foot}`
    + `C${left} ${height - foot * 0.45} ${left - foot * 0.45} ${height} ${left - foot} ${height}H0`;
  const style = document.createElement('style');
  style.textContent = 'body::before { background: none !important; border-bottom: none !important; }'
    + ' .nav-tab[aria-current="page"] { box-shadow: none !important; }';
  document.head.append(style);
  const band = document.createElement('div');
  band.style.cssText = `position:fixed;top:0;left:0;width:${width}px;height:${height}px;pointer-events:none;z-index:0;`;
  band.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
    + `<path fill="rgba(255,255,255,0.05)" d="M0 0H${width}V${height}${edge}Z"/>`
    + `<path fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="1" d="M${width} ${height - 0.5}${edge.replaceAll(` ${height} `, ` ${height - 0.5} `)}"/></svg>`;
  document.body.prepend(band);
})();
