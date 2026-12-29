(()=>{
const svg=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const joined='M-4.7 7V-7.2L8.3 -9.8V4.8H6.7V-5L-3.1 -3V7Z',one='M-0.6 6.4V-9.5C1.2 -5.6 6.4 -4.8 5.2 1.4C4.6 -1.8 2 -2.6 1 -3V6.4Z';
const N=(x,y,k,r,c,o)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" fill="${c}" fill-opacity="${o}"><ellipse cx="-7.2" cy="7.6" rx="3.7" ry="2.8" transform="rotate(-20 -7.2 7.6)"/><ellipse cx="4.8" cy="5.4" rx="3.7" ry="2.8" transform="rotate(-20 4.8 5.4)"/><path d="${joined}"/></g>`;
const E=(x,y,k,r,c,o)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" fill="${c}" fill-opacity="${o}"><ellipse cx="-3.2" cy="7" rx="3.9" ry="2.9" transform="rotate(-20 -3.2 7)"/><path d="${one}"/></g>`;
const notes=c=>svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 127" preserveAspectRatio="none">${E(13,71,.62,-6,c,.13)}${N(17,88,.72,-10,c,.17)}${N(84,79,.8,-4,c,.13)}</svg>`);
// the snow: a thin strip along the top, dripping only at the right corner
const snow=c=>svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 12" preserveAspectRatio="none"><path fill="${c}" d="M0 0H100V10.5C97.5 10.5 96.5 8 95 6.6C93.6 5.3 92.4 4.6 90.6 5.2C89 5.8 88 6.6 86.4 5.6C84.6 4.4 83 2.9 80 2.8C60 2.3 20 2.2 0 2.9Z"/></svg>`);
const awn=(()=>{let s='';for(let i=0;i<9;i++){const x=i*62,f=i%2?'#F0924A':'#CC4640',d=i%2?'#602A0E':'#520F0A';s+=`<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d}"/><stop offset=".55" stop-color="${i%2?'#6B3416':'#581711'}"/><stop offset="1" stop-color="${f}"/></linearGradient><path fill="url(#g${i})" d="M${x} 0H${x+62}V66Q${x+31} 78 ${x} 66Z"/>`}return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="558" height="76" viewBox="0 0 558 76">${s}</svg>`)})();
const st=document.createElement('style');st.textContent=`
.event-page.band-card{background:${awn} left top/34.875rem 4.75rem repeat-x,#50161D!important;border-color:#7A1626!important}
.event-page .event-page-head{height:4.75rem;box-sizing:border-box;padding-top:.5rem!important;align-items:flex-start;margin-bottom:.5rem}
.event-page .event-page-head h2{color:#fff!important;text-shadow:0 2px 0 rgba(50,5,10,.75),0 0 5px rgba(50,5,10,.6)}
.event-page .event-page-head .event-note{color:#fff!important;text-shadow:0 1px 2px rgba(40,5,10,.95)}
.event-page .rates-i{border:.09375rem solid rgba(255,255,255,.85)!important;border-radius:.5rem!important;color:#fff!important;background:rgba(20,8,20,.55)}
.event-page .band-tabs{background:none!important;gap:.1875rem!important;padding:0 .5rem 0 .75rem!important;height:2.5rem!important}
.event-page .band-tabs>svg{display:none!important}
.event-page .band-tabs .info-tab{background:#8A272E!important;border-radius:.375rem .375rem 0 0!important;height:2.125rem!important;align-self:flex-end;flex:0 0 4.25rem!important;margin:0!important}
.event-page .band-tabs .info-tab[aria-selected=true]{background:#FFF1E2!important;height:2.5rem!important}
.event-page .band-tabs .info-tab::before,.event-page .band-tabs .info-tab::after{display:none!important}
.event-page-body{-webkit-mask:none!important;mask:none!important}
.lk{margin:-.0625rem -.4375rem .5rem;border:.25rem solid #FFF1E2;border-radius:.875rem;overflow:hidden;container-type:inline-size;background:repeating-linear-gradient(90deg,#55161C 0 1.5rem,#4C1318 1.5rem 1.625rem,#4F151A 1.625rem 3.25rem,#481116 3.25rem 3.375rem)}
.lk .panel-title{margin:0!important;padding:.6875rem 0 .625rem!important}
.lk .event-folds,.lk .points-list{padding:0!important;margin:0!important}
.lk .festival-page{padding:0!important;margin:0!important;width:auto!important;max-width:none!important}
/* the points: orange into red, one scroll at the left, the squares close over a thick track, plain numbers under it */
.lk .wish-house{position:relative;margin:0!important;padding:.5rem .625rem .4375rem 4.25rem!important;background:linear-gradient(180deg,#EE7B54,#E56847 14%,#DD5E45 32%,#D65443 52%,#D34E41 68%,#D64B42)!important}
.lk .wish-house::before{content:'';position:absolute;left:.5625rem;top:1.375rem;width:3rem;height:3rem;border-radius:50%;background:url(./images/items/new-year-points.webp) center 60%/90% no-repeat,#2A0A12;box-shadow:0 0 0 .125rem #7A1420}
.lk .wish-house::after{content:'';position:absolute;left:.5rem;top:-.4375rem;width:3.25rem;height:1.75rem;background:${svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 28">${N(13,17,.95,-8,'#FFBE73',1)}${E(37,11,.8,14,'#FFBE73',1)}</svg>`)} center/contain no-repeat}
.lk .wish-milestones{padding:0!important;gap:0!important;height:4.625rem;align-items:flex-start}
.lk .wish-milestone{gap:0!important;flex:1;height:4.625rem;position:relative;justify-content:flex-start!important}
.lk .wish-milestone .reward-tile{width:2.375rem!important;height:2.375rem!important;border-radius:.375rem!important}
.lk .wish-milestone::after{width:0!important;height:0!important;margin:0 0 0 -.25rem!important;left:50%!important;bottom:auto!important;top:2.4375rem;border-radius:0!important;background:none!important;border:.25rem solid transparent;border-top-color:#F59A5E;border-bottom:0!important}
.lk .wish-milestones::after{left:-.75rem!important;right:.25rem!important;bottom:auto!important;top:2.75rem;height:.5625rem!important;border-radius:.125rem!important;background:#7E312E!important;box-shadow:inset 0 0 0 .0625rem #6E2024}
.lk .wish-count{position:absolute;bottom:0;left:0;right:0;justify-content:center;font-size:.8125rem!important;font-weight:800!important;color:#fff!important;text-shadow:0 1px 1px rgba(90,0,10,.7)}
.lk .wish-count-icon{display:none!important}
/* the tiles */
.lk .shop-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2.9cqw 3.6cqw!important;padding:3.4cqw 3cqw 4cqw!important;margin:0!important;width:auto!important}
.lk .shop-card{width:auto!important;aspect-ratio:100/127;border:0!important;border-radius:.3125rem!important;overflow:hidden;background:${snow('#F6D9FA')} left top/100% 9.4% no-repeat,${notes('#F0C8FF')} center/100% 100% no-repeat,linear-gradient(180deg,#7139B3,#713BB5 8%,#7842B8 21%,#8046BA 34%,#8A4BBB 47%,#9754BE 60%,#A95FC3 78%)!important;box-shadow:inset 0 0 0 .0625rem rgba(238,196,250,.55)!important}
.lk .shop-card.day{background:${snow('#FFF0D2')} left top/100% 9.4% no-repeat,${notes('#FFF6C8')} center/100% 100% no-repeat,linear-gradient(180deg,#FF9C11,#FF9C11 34%,#FFA41C 44%,#FFAD2E 54%,#FFB63E 63%,#FFC452 78%)!important;box-shadow:inset 0 0 0 .0625rem rgba(255,236,190,.7)!important}
.lk .shop-cap{display:none}
.lk .shop-item{margin-top:15.5%!important}
.lk .shop-item .reward-tile{width:16.4cqw!important;height:16.4cqw!important;border-radius:2.1cqw!important;border-width:.09375rem!important}
.lk .reward-tile.tile-orange{border-color:#F9A26C!important;background:linear-gradient(180deg,#9A4F16,#AB5F24 12%,#C57D43 38%,#DD9E68 54%,#F3BA89 70%,#FFD4A5 92%)!important}
.lk .reward-tile.tile-purple{border-color:#A673E0!important;background:linear-gradient(180deg,#7831BB,#8D42CA 18%,#9458DA 36%,#B592ED 62%,#C9A1EF 80%,#DBAEFF)!important}
.lk .shop-item .tile-qty{font-size:.8125rem!important;font-weight:700!important;-webkit-text-stroke:0!important;text-shadow:0 0 .125rem rgba(70,30,20,.9),0 1px .125rem rgba(70,30,20,.8)!important;right:.3125rem!important;bottom:.1875rem!important}
.lk .wish-milestone .tile-qty{font-size:.5625rem!important;right:.1875rem!important;bottom:.125rem!important}
.lk .shop-limit{position:absolute;left:0;right:0;top:62.5%;margin:0!important;text-align:center;font-size:3.75cqw!important;font-weight:700!important;color:#F8E6FF!important;text-shadow:0 1px .125rem rgba(60,10,90,.75)!important}
.lk .day .shop-limit{color:#FFF8E6!important;text-shadow:0 1px .125rem rgba(130,60,0,.85)!important;font-size:3.6cqw!important}
.lk .shop-price{position:absolute;left:0;right:0;bottom:0;margin:0!important;height:22%!important;padding:0!important;gap:.6cqw!important;border:0!important;border-radius:0!important;backdrop-filter:none!important;background:linear-gradient(180deg,#FBE6FF 84%,#EBD2F6)!important;box-shadow:none!important;color:#6E3E70!important;text-shadow:none!important;font-size:5cqw!important;font-weight:800!important}
.lk .shop-price *{color:#6E3E70!important;text-shadow:none!important}
.lk .day .shop-price{background:linear-gradient(180deg,#FFF5E1 80%,#FCDCA9)!important}
.lk .shop-price img{width:6.1cqw!important;height:6.1cqw!important}`;
document.head.append(st);
const b=document.querySelector('.event-page-body'),t=b.querySelector('.panel-title.part-name'),f=b.querySelector('.event-folds'),k=document.createElement('div');k.className='lk';t.before(k);k.append(t,f);
const g=k.getBoundingClientRect().top-b.querySelector('.band-tabs').getBoundingClientRect().bottom;k.style.marginTop=(-g-1)+'px';
b.querySelectorAll('.shop-card').forEach(c=>{if(/Daily/.test(c.textContent))c.classList.add('day')});
const words={'1K':'1000','4K':'4000','10K':'10000'};b.querySelectorAll('.wish-count').forEach(c=>c.childNodes.forEach(n=>{if(n.nodeType===3){const t=n.textContent.trim();if(words[t])n.textContent=words[t]}else if(words[n.textContent.trim()])n.textContent=words[n.textContent.trim()]}));
[...b.querySelectorAll('.shop-card')].forEach(c=>{const i=c.querySelector('.reward-tile img')?.getAttribute('src')||'';if(/nameplate|flyaway/.test(i)){const q=c.querySelector('.reward-tile');q.classList.remove('tile-orange');q.classList.add('tile-purple')}});
b.querySelectorAll('.shop-card').forEach(c=>c.style.alignSelf='start');
return [...b.querySelectorAll('.shop-card .reward-tile')].slice(0,12).map(q=>q.className+' '+(q.querySelector('img')?.getAttribute('src')||'').split('/').pop()).join(' | ')+' ok'})()
