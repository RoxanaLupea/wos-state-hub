// Draws the frame's grid columns over the page, to see where a page's parts sit on them.
// Use as the TRIAL.js of frame-shots.py. It reads the frame from the site's own tokens (--edge, --column, --gutter),
// so a trial style file that changes them is drawn as it is. The number of columns and how many the main area takes
// come from --columns-count and --main-columns when a trial sets them; otherwise the site's frame: 16 columns, 12 for the
// main area, and the two edges drawn as columns too (a trial sets --edge-columns: 0 to leave them out).
// To show how a page's parts sit on the grid, set window.__columnSpans before adding this script: a list of
// { from, to, name }, e.g. [{ from: 1, to: 9, name: 'Attendance' }, { from: 10, to: 12, name: 'Combatants' },
// { from: 13, to: 13, name: 'space' }, { from: 14, to: 16, name: 'Combatants' }]. Each part gets its own colour and
// a band naming it and its columns; a part named 'space' is drawn grey.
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
  const spans = Array.isArray(window.__columnSpans) ? window.__columnSpans : [];
  const spanColours = ['70, 190, 255', '255, 165, 40', '120, 220, 140', '200, 140, 255', '255, 220, 90'];
  // The colour of a column: its part's when parts are given (grey for a space), otherwise main area or side.
  const colourOf = (number) => {
    const index = spans.findIndex(one => number >= one.from && number <= one.to);
    if (index < 0) return spans.length ? '150, 150, 160' : number <= mainColumns ? '70, 190, 255' : '255, 165, 40';
    if (spans[index].name === 'space') return '150, 150, 160';
    const coloured = spans.slice(0, index + 1).filter(one => one.name !== 'space').length - 1;
    return spanColours[coloured % spanColours.length];
  };
  for (let number = 1; number <= columnsCount; number++) {
    const colour = colourOf(number);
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
  // One band per part, above the column numbers: its name and its columns.
  for (const one of spans) {
    const colour = colourOf(one.from);
    const band = document.createElement('div');
    band.style.cssText = `position:absolute;bottom:30px;height:24px;left:${edge + (one.from - 1) * (column + gutter)}px;`
      + `width:${(one.to - one.from + 1) * column + (one.to - one.from) * gutter}px;background:rgba(${colour},0.9);color:#0b1020;`
      + 'font:700 13px sans-serif;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;';
    band.textContent = one.from === one.to ? `${one.name} ${one.from}` : `${one.name} ${one.from}–${one.to}`;
    layer.append(band);
  }
  document.body.append(layer);
  // The numbers, for the notes: window, edge, one column, the gap, the main area and the side panel, in pixels.
  const span = (count) => Math.round(column * count + gutter * (count - 1));
  window.__columnsOverlay = `window ${innerWidth} edge ${Math.round(edge)} column ${Math.round(column)} gap ${Math.round(gutter)} `
    + `main ${span(mainColumns)} side ${span(columnsCount - mainColumns)}`;
  console.log(window.__columnsOverlay);
})();
