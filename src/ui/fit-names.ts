// Names always whole (her, 28 Dec: "make sure the names fit"): one wider than its place is written smaller until it fits,
// down to LEAST_NAME_SIZE of its size; longer still, it goes on two lines. Read first, then written, so the page is
// measured once.
const LEAST_NAME_SIZE = 0.72;

export function fitNames(names: HTMLElement[]): void {
  for (const name of names) {
    if (name.style.fontSize) { name.style.fontSize = ''; name.style.lineHeight = ''; }
    name.classList.remove('two-lines');
  }
  const fits = names.map(name => {
    const share = name.clientWidth / (name.scrollWidth || 1);
    if (!share || share >= 1) return null;
    const style = getComputedStyle(name);
    return { size: parseFloat(style.fontSize), line: style.lineHeight, share };
  });
  names.forEach((name, index) => {
    const fit = fits[index];
    if (!fit) return;
    const share = fit.share * 0.98;
    name.style.fontSize = fit.size * Math.max(LEAST_NAME_SIZE, share) + 'px';
    // One line keeps its height, so the number under it stays level with the others.
    if (share >= LEAST_NAME_SIZE) name.style.lineHeight = fit.line;
    name.classList.toggle('two-lines', share < LEAST_NAME_SIZE);
  });
}
