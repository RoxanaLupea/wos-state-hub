// The loading fox, for anything that takes a bit (Roxanne, 27 Dec 19:20: "For anything that takes a bit, you put the
// loading fox"). The same fox as the one shown while the site itself arrives (index.html, which also owns its two
// movements, fox-breathe and fox-light); here it stands in the place of what is on its way. Its look is in shell.css.
const FOX = (import.meta.env?.BASE_URL ?? './') + 'icons/fox-loading.webp';

export function loadingFox(): string {
  return `<span class="fox-wait-here" aria-hidden="true" style="--fox: url('${FOX}')"><img src="${FOX}" alt=""></span>`;
}
