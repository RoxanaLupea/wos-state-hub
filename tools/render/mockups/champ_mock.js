(() => {
  // Championship: the game's podium (top 3 from its saved Ranking Details) in place of the rank badge (her, 17:33-17:35).
  const panel = document.querySelector('.latest-panel[data-result-history="alliance-championship"]'); if (!panel) return;
  const fb = panel.querySelector('.fb'); fb.classList.add('champ-podium');
  const top3 = [['1','#1458','DVL','DEVILEMPIRE','15 pts',true],['2','#1277','ROU','1277一白熊團','12 pts',false],['3','#1490','GOM','CrazyBearHunters','6 pts',false]];
  const order = [top3[1], top3[0], top3[2]];
  fb.querySelector('.verdict').innerHTML = '<div class="cc-shields">' + order.map(p =>
    `<div class="cc-shield s${p[0]}${p[5]?' ours':''}"><img src="./images/results/podium-${p[0]}.webp" alt="${p[0]}">` +
    `<div class="cc-in"><b>${p[2]}</b><small>${p[3]}</small><i class="st">${p[1]}</i><strong>${p[4]}</strong></div></div>`).join('') + '</div>';
  const first = fb.querySelector('.verdict').nextElementSibling;
  const space = document.createElement('div'); space.className = 'cc-podium-space'; fb.querySelector('.verdict').after(space);
  const st = document.createElement('style');
  st.textContent = `
  /* Our row in Ranking details in the WIN's yellow, not blue (her, 19:37). */
  .ac-rank > .us, .ac-rank > .us.who{color:#F8D068 !important}
  .ac-rank > .us.who small{color:color-mix(in srgb,#F8D068 70%,transparent) !important}
  /* Lanes: golden for a lane we won, neutral for one we lost, not blue and red (her, 19:03). */
  .ac-lane.o{background:linear-gradient(90deg,#D9A93E,#F8D068) !important}
  .ac-lane.t{background:linear-gradient(90deg,#D3D8E0,#B4BAC6) !important}
  .foundry-result .fb.champ-podium .verdict{left:0;right:0;transform:none;width:auto}
  .foundry-result .fb.champ-podium .verdict::before,.foundry-result .fb.champ-podium .verdict::after{display:none}
  /* 1 rises above the card as far as Victory does on Foundry; 2 and 3 keep their places, 1 is bigger in its own. */
  .foundry-result .fb.champ-podium .cc-shields{position:relative;height:8.5rem;margin-top:-14px}
  .foundry-result .fb.champ-podium .cc-shield{position:absolute;top:0}
  .foundry-result .fb.champ-podium .cc-shield img{width:100%;height:auto;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
  .foundry-result .fb.champ-podium .cc-shield.s1{width:7.75rem;left:50%;transform:translateX(-50%);z-index:2}
  .foundry-result .fb.champ-podium .cc-shield.s2,.foundry-result .fb.champ-podium .cc-shield.s3{width:5.9rem;top:1.5rem}
  .foundry-result .fb.champ-podium .cc-shield.s2{left:calc(50% - 3.625rem - .15rem - 5.9rem)}
  .foundry-result .fb.champ-podium .cc-shield.s3{right:calc(50% - 3.625rem - .15rem - 5.9rem)}
  .foundry-result .fb.champ-podium .cc-in{position:absolute;left:22%;right:22%;top:34%;bottom:16%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);line-height:1.1;min-width:0}
  .foundry-result .fb.champ-podium .s1 .cc-in{left:29%;right:29%;top:30%}
  .foundry-result .fb.champ-podium .cc-in b{font-size:.85rem;font-weight:800;color:#fff !important;font-style:normal !important}
  .foundry-result .fb.champ-podium .s1 .cc-in b{font-size:1.15rem}
  .foundry-result .fb.champ-podium .s1 .cc-in small,.foundry-result .fb.champ-podium .s1 .cc-in .st{font-size:.58rem}
  .foundry-result .fb.champ-podium .s1 .cc-in strong{font-size:.85rem}
  .foundry-result .fb.champ-podium .cc-in small{font-size:.58rem;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .foundry-result .fb.champ-podium .cc-in .st{font-style:normal;font-size:.58rem;opacity:.9}
  .foundry-result .fb.champ-podium .cc-in strong{font-size:.72rem;font-weight:800;margin-top:.15rem}
  
  .foundry-result .fb.champ-podium .cc-podium-space{height:51px}
  .foundry-result .fb.champ-podium .ac-rounds-part > .part-title{text-align:center;justify-content:center;margin-left:0;margin-right:0;padding-left:0;padding-right:0}
  .foundry-result .fb.champ-podium .ac-round{padding-top:.3rem;padding-bottom:.3rem}
  .foundry-result .fb.champ-podium .ac-rounds-title, .foundry-result .fb.champ-podium .rounds-title{margin-top:0}`;
  document.head.appendChild(st);
  window.dispatchEvent(new Event('resize'));
})();
