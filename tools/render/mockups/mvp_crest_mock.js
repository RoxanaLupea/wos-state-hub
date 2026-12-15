(() => {
  // Mockup (her, 15 Dec 04:14-04:18): her MVP crest where the one MVP is: the band's "MVP" word, Foundry's KO label;
  // and on each day's MVP, over the picture.
  const src = (document.querySelector('img.verdict-art')||{src:''}).src.replace(/results\/[a-z-]+\./, 'results/mvp-crest.');
  for (const b of Array.from(document.querySelectorAll('.sd-one-mvp > b'))) b.innerHTML = `<img src="${src}" alt="MVP" style="height:1.75rem;width:auto;display:block;margin:-.35rem 0">`;
  for (const b of Array.from(document.querySelectorAll('.fb-battle-mvp'))) { b.innerHTML = `<img src="${src}" alt="MVP" style="width:2.1rem;height:auto;display:block">`; b.style.background='none'; b.style.padding='0'; b.style.bottom='-.35rem'; }
  for (const cell of Array.from(document.querySelectorAll('.showdown-colours .fb-mvp'))) {
    const spot = cell.querySelector('.pic-spot'); if (!spot || spot.querySelector('.mm-crest')) continue;
    spot.style.position = 'relative';
    spot.insertAdjacentHTML('beforeend', `<img class="mm-crest" src="${src}" alt="MVP" style="position:absolute;left:50%;bottom:-.55rem;transform:translateX(-50%);width:2.1rem;height:auto">`);
  }
  window.dispatchEvent(new Event('resize'));
})();
