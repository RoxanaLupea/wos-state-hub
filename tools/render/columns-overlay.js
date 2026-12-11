// Draws the frame's grid columns over the page, to see where a page's parts sit on them.
// Use as the TRIAL.js of frame-shots.py. It reads the frame from the site's own tokens (--edge, --column, --gutter),
// so a trial style file that changes them is drawn as it is. The number of columns and how many the main area takes
// come from --columns-count and --main-columns when a trial sets them; otherwise the site's frame: 16 columns, 12 for the
// main area, and the two edges drawn as columns too (a trial sets --edge-columns: 0 to leave them out).
(() => {
  const old = document.getElementById('columns-overlay');
  if (old) old.remove();
  const rootStyle = getComputedStyle(document.documentElement);
  const columnsCount = parseInt(rootStyle.getPropertyValue('--columns-count')) || 16;
  const mainColumns = parseInt(rootStyle.getPropertyValue('--main-columns')) || 12;

  // The width in pixels of one of the frame's tokens.
  const pixels = (token) => {
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;visibility:hidden;width:var(${token});`;
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  };
  const edge = pixels('--edge'), column = pixels('--column'), gutter = pixels('--gutter');

  const layer = document.createElement('div');
  layer.id = 'columns-overlay';
  layer.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none;';
  for (let number = 1; number <= columnsCount; number++) {
    const inMainArea = number <= mainColumns;
    const colour = inMainArea ? '70, 190, 255' : '255, 165, 40';
    const band = document.createElement('div');
    band.style.cssText = `position:absolute;top:0;bottom:0;left:${edge + (number - 1) * (column + gutter)}px;width:${column}px;`
      + `background:rgba(${colour},0.10);border-left:1px solid rgba(${colour},0.8);border-right:1px solid rgba(${colour},0.8);box-sizing:border-box;`;
    const label = document.createElement('div');
    label.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:26px;background:rgba(${colour},0.9);color:#0b1020;`
      + 'font:700 13px sans-serif;display:flex;align-items:center;justify-content:center;';
    label.textContent = String(number);
    band.append(label);
    layer.append(band);
  }
  if (parseInt(rootStyle.getPropertyValue('--edge-columns')) !== 0) {
    for (const left of [edge - column - gutter, edge + columnsCount * (column + gutter)]) {
      const band = document.createElement('div');
      band.style.cssText = `position:absolute;top:0;bottom:0;left:${left}px;width:${column}px;background:rgba(255,80,140,0.10);`
        + 'border-left:1px solid rgba(255,80,140,0.8);border-right:1px solid rgba(255,80,140,0.8);box-sizing:border-box;';
      const label = document.createElement('div');
      label.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:26px;background:rgba(255,80,140,0.9);color:#0b1020;'
        + 'font:700 13px sans-serif;display:flex;align-items:center;justify-content:center;';
      label.textContent = 'edge';
      band.append(label);
      layer.append(band);
    }
  }
  document.body.append(layer);
  // The numbers, for the notes: window, edge, one column, the gap, the main area and the side panel, in pixels.
  const span = (count) => Math.round(column * count + gutter * (count - 1));
  window.__columnsOverlay = `window ${innerWidth} edge ${Math.round(edge)} column ${Math.round(column)} gap ${Math.round(gutter)} `
    + `main ${span(mainColumns)} side ${span(columnsCount - mainColumns)}`;
  console.log(window.__columnsOverlay);
})();
