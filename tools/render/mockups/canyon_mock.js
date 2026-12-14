(() => {
  const foundryPanel = document.querySelector('.latest-panel[data-result-history="foundry"]');
  const all = window.__ccAll === true;
  // With every event shown, Canyon is a copy of the Foundry panel placed after it; alone, it takes Foundry's place.
  const panel = all ? foundryPanel.cloneNode(true) : foundryPanel;
  if (all) foundryPanel.after(panel);
  const champVerdict = document.querySelector('.latest-panel[data-result-history="alliance-championship"] .fb .verdict');
  if (!all) panel.removeAttribute('data-span'); panel.dataset.resultHistory = 'canyon';
  panel.style.setProperty('--event-colour', '#E08A45');
  panel.querySelector('.history-head h2').textContent = 'Canyon Clash';
  panel.querySelector('.history-head img.event-icon').src = './images/events/canyon.webp';
  const legions = panel.querySelectorAll('.foundry-legion'); if (legions[1]) legions[1].remove();
  if (all) panel.querySelectorAll('.fb.cannon-art').forEach(e => e.classList.remove('cannon-art', 'cannon-won'));
  const fb = panel.querySelector('.fb');
  fb.classList.remove('foundry-green'); fb.classList.add('canyon-orange', 'blend');
  // No second rank badge: the podium shows the place (her, 11:33).

  const badge = fb.querySelector('.ac-verdict-badge'); if (badge) badge.src = badge.src.replace('rank-1', 'rank-2');
  const pair = panel.querySelector('.foundry-pair'); if (pair && !all) pair.style.gridTemplateColumns = '1fr';
  const places = [['1','#1299','NWC','NoWomanNoCry','537,228',false],['2','#1060','xSK','SuicideKings','496,913',true],['3','#1230','LSM','TheLastSamurai','489,926',false]];
  // The game's podium shields, close together, 1 in the middle bigger and higher, each alliance written inside its
  // shield (her, 12:04-12:07).
  const order = [places[1], places[0], places[2]];
  fb.querySelector('.sides').outerHTML = '<div class="cc-podium-space"></div>';
  // Legion on the card, under the podium (her, 16:38).
  const legionLabel = panel.querySelector('.foundry-legion .legion-label');
  if (legionLabel) fb.querySelector('.cc-podium-space').after(legionLabel);
  fb.querySelector('.verdict').innerHTML = '<div class="cc-shields">' + order.map(p =>
    `<div class="cc-shield s${p[0]}${p[5]?' ours':''}"><img src="./images/results/podium-${p[0]}.webp" alt="${p[0]}">` +
    `<div class="cc-in"><b>${p[2]}</b><small>${p[3]}</small><i class="st">${p[1]}</i><strong>${p[4]}</strong></div></div>`).join('') + '</div>';
  fb.querySelector('.totals').remove();
  const stats = [['Total Fuel Used','42.0M'],['Enemy Squads Defeated','1,400'],['Occupied Buildings','110'],['Battle Speedups Used','1'],['Accelerator I Used','393'],['Accelerator II Used','136'],['Total Retreats','30'],['Total Advances','120']];
  const rows = fb.querySelector('.rows');
  const mvps = [['Fuel','Yoef','3.2M'],['Squads','kattaleya°','289'],['Buildings','Lordy','13'],['Speedups','kattaleya°','1'],['Accel. I','Stinger','97'],['Accel. II','TrunkS','28'],['Retreats','Lil Purry Paws','7'],['Advances','Search','17']];
  const pic = rows.querySelector('.fb-mvp .pic-spot').outerHTML.replace(/<b class="fb-battle-mvp">MVP<\/b>/,'');
  // As the game's mail: one line per stat, its total, then its MVP with how much they did (her, 11:32).
  const smallPic = pic.replace('class="pic-spot"', 'class="pic-spot cc-pic"');
  // The stat on the left and its total on the right; under it, smaller and centred, the MVP and how much (her, 11:43).
  if (window.__ccLayout === 'list') {
    // One line each: the MVP's picture, name above and the stat's title smaller under it, then their part of the total.
    rows.innerHTML = stats.map((st, k) => `<div class="fb-row cc-line">${smallPic}<span class="cc-who"><b>${mvps[k][1]}</b><small>${st[0]}</small></span><span class="cc-of"><strong>${mvps[k][2]}</strong><small> / ${st[1]}</small></span></div>`).join('');
  } else
  rows.innerHTML = stats.map((st, k) => `<div class="fb-row cc-stat"><em>${st[0]}</em><strong>${st[1]}</strong>` +
    `<span class="cc-mvp">${smallPic}<b>${mvps[k][1]}</b><small>${mvps[k][2]}</small></span></div>`).join('');
  const sub = panel.querySelector('.fb-sub-card'); sub.classList.remove('foundry-green'); sub.classList.add('canyon-orange');
  sub.querySelector('.count').textContent = '21';
  const people = [['kattaleya°','1.1M'],['Lordy','803,832'],['Mitzi','668,485'],['HSU','621,081'],['Search','576,545'],['Pouring Rain','484,310'],['Stinger','383,181'],['كل حبي','371,519'],['Poor_bahaa12','339,642'],['Cuffruarrrr','310,460'],['Yoef','300,581'],['TrunkS','245,463'],['Lil Purry Paws','234,716'],['MinYoung MS0924','231,200'],['Chunky','200,057'],['Boreal','177,833'],['MAZEN مازن','118,638'],['Thë Dëstrøyër','95,189'],['NomadHM','57,331'],['FOR SALE','47,499'],['Pikachuu','22,000']];
  sub.querySelector('.fb-member-list').innerHTML = people.map((p,i)=>`<div class="fb-member"><span class="rank">${i+1}</span><span class="nm">${p[0]}</span><span class="pts">${p[1]}</span></div>`).join('');
  const st = document.createElement('style');
  st.textContent = `
  
  .foundry-result .fb.canyon-orange .cc-podium{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:.375rem;margin:1.5rem .875rem .75rem}
  .foundry-result .fb.canyon-orange .cc-step{display:flex;flex-direction:column;align-items:center;text-align:center;background:rgba(10,14,26,.30);border-radius:.75rem;padding:.5rem .25rem .625rem;color:#FFE1C2;min-width:0}
  .foundry-result .fb.canyon-orange .cc-step.p1{margin-bottom:1rem}
  .foundry-result .fb.canyon-orange .cc-step .cc-rank{width:2rem;height:2rem;object-fit:contain;margin-bottom:.25rem}
  .foundry-result .fb.canyon-orange .cc-step.p1 .cc-rank{width:2.5rem;height:2.5rem}
  .foundry-result .fb.canyon-orange .cc-step b{font-size:1.15rem;font-weight:800;line-height:1.1}
  .foundry-result .fb.canyon-orange .cc-step small{font-size:.68rem;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .foundry-result .fb.canyon-orange .cc-step .st{font-style:normal;font-size:.68rem;opacity:.85}
  .foundry-result .fb.canyon-orange .cc-step strong{font-size:.95rem;font-weight:800;margin-top:.25rem}
  .foundry-result .fb.canyon-orange .cc-step.ours{color:#FFFFFF}
  /* The podium in the colours of the game's place badges: gold, silver, bronze. */
  .foundry-result .fb.canyon-orange .cc-step.p1{background:linear-gradient(180deg,rgba(242,190,70,.55),rgba(160,110,30,.45))}
  .foundry-result .fb.canyon-orange .cc-step.p2{background:linear-gradient(180deg,rgba(200,214,232,.50),rgba(110,130,160,.45))}
  .foundry-result .fb.canyon-orange .cc-step.p3{background:linear-gradient(180deg,rgba(214,150,110,.55),rgba(130,80,50,.45))}
  .foundry-result .fb.canyon-orange .cc-step.ours{box-shadow:0 0 0 2px rgba(255,255,255,.85) inset}
  .foundry-result .fb.canyon-orange .fb-row.cc-stat{display:grid;grid-template-columns:1fr auto;align-items:center;row-gap:.125rem;padding:.4rem .75rem}
  .foundry-result .fb.canyon-orange .cc-stat em{font-style:normal;text-align:left;color:#fff;font-weight:700;font-size:.85rem}
  .foundry-result .fb.canyon-orange .cc-stat strong{color:#fff;font-weight:800;font-size:1rem}
  .foundry-result .fb.canyon-orange .cc-mvp{grid-column:1 / -1;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.375rem;padding:0 .75rem;color:#FFE1C2 !important;font-size:.75rem}
  .foundry-result .fb.canyon-orange .cc-mvp b{text-align:left}
  .foundry-result .fb.canyon-orange .cc-pic,.foundry-result .fb.canyon-orange .cc-pic .pic{width:1.375rem !important;height:1.375rem !important;flex:none}
  .foundry-result .fb.canyon-orange .cc-mvp b{font-weight:700;color:#fff}
  .foundry-result .fb.canyon-orange .cc-mvp small{font-weight:700;font-size:.75rem;color:#FFE1C2}
  .foundry-result .fb.canyon-orange .cc-place{display:grid;grid-template-columns:1.5rem 1fr auto;align-items:center;gap:.5rem;background:rgba(10,14,26,.30);border-radius:.75rem;padding:.375rem .75rem;color:#FFE1C2}
  .foundry-result .fb.canyon-orange .cc-place i{font-style:normal;font-weight:800;text-align:center}
  .foundry-result .fb.canyon-orange .cc-place b{font-weight:800;font-size:.95rem;line-height:1.15}
  .foundry-result .fb.canyon-orange .cc-place b .st{font-weight:600;font-size:.8rem}
  .foundry-result .fb.canyon-orange .cc-place small{display:block;font-weight:500;font-size:.78rem}
  .foundry-result .fb.canyon-orange .cc-place strong{font-size:1.15rem;font-weight:800}
  .foundry-result .fb.canyon-orange .cc-place.ours{color:#FFFFFF;background:rgba(10,14,26,.42)}
  
  .foundry-result .fb.canyon-orange .cc-stat em{color:#fff;text-align:left}
  .foundry-result .fb.canyon-orange .cc-stat span{color:#FFFFFF !important}
  .foundry-result .fb.canyon-orange .fb-mvps-title{color:#FFE1C2}
  .foundry-result .fb.canyon-orange .fb-mvp .what,.foundry-result .fb.canyon-orange .fb-mvp .name,.foundry-result .fb.canyon-orange .fb-mvp .amount{color:#fff}
  .foundry-result .fb.canyon-orange .fb-mvps{row-gap:.625rem}
  .foundry-result .fb-sub-card.canyon-orange{background:linear-gradient(90deg,rgba(224,138,69,.80),rgba(228,152,91,.72) 40%,rgba(233,171,121,.66))}
  .foundry-result .fb-sub-card.canyon-orange .fb-members-title,.foundry-result .fb-sub-card.canyon-orange .points-list summary::after{color:#FFE1C2;border-color:#FFE1C2}
  .foundry-result .fb-sub-card.canyon-orange .count,.foundry-result .fb-sub-card.canyon-orange .fb-member{color:#fff}
  .foundry-result .fb-sub-card.canyon-orange .fb-member{display:grid;grid-template-columns:1.5rem 1fr auto;gap:.5rem;padding:.2rem .25rem}
  .latest-panel[data-result-history=canyon] .fb .legion-label{position:static !important;top:auto !important;bottom:auto !important;left:auto !important;display:block;text-align:center;transform:none !important;color:#FFFFFF !important;margin:-5px .875rem .375rem}
  .latest-panel[data-result-history=canyon] .foundry-legion{margin-top:1.5rem}`;
  st.textContent += `
  /* Darker behind each element; the stats two by two, tighter (her, 12:22). */
  .foundry-result .fb.canyon-orange .rows{display:grid !important;grid-template-columns:1fr 1fr;gap:.3rem}
  .foundry-result .fb.canyon-orange .fb-row.cc-stat{background:rgba(10,14,26,.28);margin:0;padding:.3rem .5rem;min-height:0;grid-template-columns:1fr auto;row-gap:0}
  .foundry-result .fb.canyon-orange .cc-stat em{font-size:.68rem;line-height:1.15}
  .foundry-result .fb.canyon-orange .cc-stat strong{font-size:.9rem}
  .foundry-result .fb.canyon-orange .cc-mvp{padding:0;gap:.25rem;margin-top:.15rem}
  .foundry-result .fb.canyon-orange .cc-mvp b,.foundry-result .fb.canyon-orange .cc-mvp small{font-size:.66rem}
  .foundry-result .fb.canyon-orange .cc-mvp b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
  .foundry-result .fb.canyon-orange .cc-pic,.foundry-result .fb.canyon-orange .cc-pic .pic{width:1.125rem !important;height:1.125rem !important}
  .foundry-result .fb-sub-card.canyon-orange .fb-member .rank{color:#fff !important}
  .foundry-result .fb.canyon-orange .rows:has(.cc-line){grid-template-columns:1fr;gap:.375rem}
  .foundry-result .fb.canyon-orange .fb-row.cc-line{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.5rem;background:rgba(96,46,14,.42);margin:0;padding:.5rem .625rem}
  .foundry-result .fb.canyon-orange .cc-line .cc-pic,.foundry-result .fb.canyon-orange .cc-line .cc-pic .pic{width:1.75rem !important;height:1.75rem !important}
  .foundry-result .fb.canyon-orange .cc-who{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.15}
  .foundry-result .fb.canyon-orange .cc-who b{color:#fff;font-size:.85rem;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .foundry-result .fb.canyon-orange .cc-who small{color:#FFE1C2;font-size:.66rem;font-weight:600}
  .foundry-result .fb.canyon-orange .cc-of{color:#fff !important;white-space:nowrap}
  .foundry-result .fb.canyon-orange .cc-of strong{font-size:.9rem;font-weight:800;color:#fff}
  .foundry-result .fb.canyon-orange .cc-of small{font-size:.7rem;font-weight:700;color:#FFE1C2}`;
  st.textContent += `
  .foundry-result .fb.canyon-orange .cc-podium{gap:.3rem}
  .foundry-result .fb.canyon-orange .cc-step{padding:.375rem .25rem .4rem;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.55)}
  .foundry-result .fb.canyon-orange .cc-step.p1{margin-bottom:.75rem}
  .foundry-result .fb.canyon-orange .cc-step .cc-rank,.foundry-result .fb.canyon-orange .cc-step.p1 .cc-rank{width:1.5rem;height:1.5rem;margin-bottom:.125rem}
  .foundry-result .fb.canyon-orange .cc-step b{font-size:.95rem}
  .foundry-result .fb.canyon-orange .cc-step small,.foundry-result .fb.canyon-orange .cc-step .st{font-size:.65rem;opacity:1}
  .foundry-result .fb.canyon-orange .cc-step strong{font-size:.85rem;margin-top:.125rem}
  .foundry-result .fb.canyon-orange .cc-step.p1{background:linear-gradient(180deg,rgba(176,128,30,.85),rgba(120,84,20,.80))}
  .foundry-result .fb.canyon-orange .cc-step.p2{background:linear-gradient(180deg,rgba(120,136,160,.85),rgba(80,94,116,.80))}
  .foundry-result .fb.canyon-orange .cc-step.p3{background:linear-gradient(180deg,rgba(150,96,62,.85),rgba(104,64,40,.80))}`;
  st.textContent += `
  .foundry-result .fb.canyon-orange .verdict{left:0;right:0;transform:none;width:auto}
  .foundry-result .fb.canyon-orange .verdict::before,.foundry-result .fb.canyon-orange .verdict::after{display:none}
  /* 1 rises above the card as far as Victory does on Foundry; 2 and 3 keep their places, 1 is bigger in its own. */
  .foundry-result .fb.canyon-orange .cc-shields{position:relative;height:8.5rem;margin-top:-37px}
  .foundry-result .fb.canyon-orange .cc-shield{position:absolute;top:0}
  .foundry-result .fb.canyon-orange .cc-shield img{width:100%;height:auto;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
  .foundry-result .fb.canyon-orange .cc-shield.s1{width:7.75rem;left:50%;transform:translateX(-50%);z-index:2}
  .foundry-result .fb.canyon-orange .cc-shield.s2,.foundry-result .fb.canyon-orange .cc-shield.s3{width:5.9rem;top:1.5rem}
  .foundry-result .fb.canyon-orange .cc-shield.s2{left:calc(50% - 3.625rem - .15rem - 5.9rem)}
  .foundry-result .fb.canyon-orange .cc-shield.s3{right:calc(50% - 3.625rem - .15rem - 5.9rem)}
  .foundry-result .fb.canyon-orange .cc-in{position:absolute;left:22%;right:22%;top:34%;bottom:16%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);line-height:1.1;min-width:0}
  .foundry-result .fb.canyon-orange .s1 .cc-in{left:29%;right:29%;top:30%}
  .foundry-result .fb.canyon-orange .cc-in b{font-size:.85rem;font-weight:800;color:#fff !important;font-style:normal !important}
  .foundry-result .fb.canyon-orange .s1 .cc-in b{font-size:1.15rem}
  .foundry-result .fb.canyon-orange .s1 .cc-in small,.foundry-result .fb.canyon-orange .s1 .cc-in .st{font-size:.58rem}
  .foundry-result .fb.canyon-orange .s1 .cc-in strong{font-size:.85rem}
  .foundry-result .fb.canyon-orange .cc-in small{font-size:.58rem;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .foundry-result .fb.canyon-orange .cc-in .st{font-style:normal;font-size:.58rem;opacity:.9}
  .foundry-result .fb.canyon-orange .cc-in strong{font-size:.72rem;font-weight:800;margin-top:.15rem}
  .foundry-result .fb.canyon-orange .cc-podium-space{height:2.875rem}`;
  document.head.appendChild(st);
  // Only the Canyon panel on the page.
  if (!all) { for (const other of Array.from(document.querySelectorAll('.latest-panel'))) if (other !== panel) other.style.display = 'none'; }
  else {
    // Legion 2: the same mail again, only to show two legions side by side (there is no second Canyon result).
    const legion1 = panel.querySelector('.foundry-legion');
    const legion2 = legion1.cloneNode(true); legion1.after(legion2);
    const label2 = legion2.querySelector('.legion-label'); if (label2) label2.textContent = 'Legion 2';
  }
  window.dispatchEvent(new Event('resize'));
})();
