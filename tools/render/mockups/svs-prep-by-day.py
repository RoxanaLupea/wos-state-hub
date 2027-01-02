import re
s=open('sm3.py').read(); pre=s[:s.index('def podium(R)')]; exec(pre)
RAW='''0|Tokemi Don|TOP|1458|449082986
0|JumpMstr|DVL|1458|260378076
0|Fʀαɴкiє ᵀᴺᵀ|TNT|1550|255692397
0|Lȏ̈яᴅ DαԀԀყ Tıғ|DVL|1458|251133229
0|NoelAthena ᴸᴱᴼᴺᴵ|HMB|1550|227135877
0|bear8i|KMA|1550|203332274
0|おふろード|RUU|1458|194202749
0|Lil Orión Lu|tnt|1550|190861240
0|Glühzeidi|HMB|1550|190800779
0|FoxyCarrot|HMB|1550|185717519
0|I'm ugly Terry|TOP|1458|179972541
0|hamillᴺᵉʳᵈ|HMB|1550|167756828
1|Tokemi Don|TOP|1458|128323224
1|Lȏ̈яᴅ DαԀԀყ Tıғ|DVL|1458|90241452
1|おふろード|RUU|1458|84307513
1|I'm ugly Terry|TOP|1458|82395686
1|JumpMstr|DVL|1458|72660876
1|bear8i|KMA|1550|70844052
1|Bahaa&Boomer|DVL|1458|70842401
1|Athena ᴸᴱᴼᴺᴵ|HMB|1550|65705280
1|Feeds96 ᴵᵀᴬ|TOP|1458|60215688
1|AJ〆|TNT|1550|60078024
1|亗 RäGñaŕ 亗|KMA|1550|58523988
1|hamillᴺᵉʳᵈ|HMB|1550|54852263
2|Doessiiee|TOP|1458|35632871
2|The Professor|TNT|1550|26732616
2|Big Gina|KMB|1550|25998953
2|Broᵀᴵᴰᴱ|HMC|1550|25418251
2|ChObAbI|DVL|1458|23026346
2|Little Light|tnt|1550|21437297
2|dog sleepover|TNT|1550|20590629
2|Corneas ᴸᴵˡʸ|KMA|1550|18493614
2|MiniMaz|HMC|1550|17829553
2|cold mo|SKY|1458|16796910
2|Bottle|TOP|1458|16626042
2|~Altesia~|KMA|1550|16598972
3|Tokemi Don|CAT|1458|124016100
3|NoelAthena ᴸᴱᴼᴺᴵ|HMB|1550|82050144
3|tigress|HMB|1550|78881654
3|Lȏ̈яᴅ DαԀԀყ Tıғ|DVL|1458|66344700
3|Nutella Jesus|TNT|1550|55677240
3|Chef#1|DVL|1458|50654151
3|bear8i|KMA|1550|49716420
3|DATE army BOSS伊達|RUU|1458|48203076
3|Glühzeidi|HMB|1550|47709170
3|Volodar|TOP|1458|40780092
3|Fʀαɴкiє ᵀᴺᵀ|TNT|1550|39794400
3|hamillᴺᵉʳᵈ|HMB|1550|39595050
4|Tokemi Don|DVL|1458|159056146
4|Lil Orión Lu|tnt|1550|144564265
4|Fʀαɴкiє ᵀᴺᵀ|TNT|1550|125447020
4|lil lil Orion|tnt|1550|116185334
4|JumpMstr|DVL|1458|108192192
4|Mr Boom 8|dvl|1458|89533959
4|Mr Boom 7|dvl|1458|89084696
4|Glühzeidi|HMB|1550|81439639
4|El Gato|dvl|1458|79005875
4|JUNNY|SKY|1458|72338528
4|SmollJazz|TOP|1458|69704996
4|FoxyCarrot|HMB|1550|67968114
5|Princess Donutt|TNT|1550|61100216
5|Pinocchio|KMA|1550|53366699
5|おふろード|RUU|1458|50470578
5|JumpMstr|DVL|1458|47503332
5|hamillᶜʸ|HMB|1550|36194086
5|Fʀαɴкiє ᵀᴺᵀ|TNT|1550|35423220
5|Bëäü|TNT|1550|32956757
5|tommy|DVL|1458|32154649
5|Chef#1|DVL|1458|31321314
5|Leo Lin|TOP|1458|30770205
5|FoxyCarrot|HMB|1550|30405564
5|Lȏ̈яᴅ DαԀԀყ Tıғ|DVL|1458|28628160'''
F={'Tokemi':'tokemi','JumpMstr':'jump','Fʀ':'frankie','Lȏ̈я':'tif','おふろ':'furo','hamill':'hamill','Bahaa':'bahaa','Chef':'chef','ChOb':'chobabi','Mr Boom 8':'boom8','Mr Boom 7':'boom7','El Gato':'gato','Princess D':'donutt','Pinocchio':'pinocchio','tommy':'tommy'}
T={k:[] for k in range(6)}
for l in RAW.split('\n'):
    d,n,t,st,v=l.split('|'); T[int(d)].append(dict(n=n,t=t,s=int(st),own=int(v),av=next((a for k,a in F.items() if n.startswith(k)),None)))
ME={0:(21,131790319,142176564),1:(24,38689125,55439144),2:(None,None,17936787),3:(55,18257592,11863433),4:(13,67005985,16380892),5:(173,6402370,7771496)}
def col(d):
    a,b=ST[d]; R=T[d]; top=R[0]['own']; df=a-b
    h=f'<div class="ch {"won" if df>0 else "lost"}"><h3>{"Total" if d==0 else RO[d]}{"<i class=live></i>" if d==5 else ""}</h3><small class="dn">{DAY[d] if d else ""}</small><div class="pr"><span class="{"led" if df>0 else ""}">{a:,}</span><span class="{"led" if df<0 else ""}">{b:,}</span></div><div class="mini" style="--s:{a/(a+b)*100:.1f}%"></div><em>{"+" if df>0 else "−"}{abs(df):,}</em></div>'
    rk,own,fa=ME[d]
    m=f'<div class="cr us me"><span class="rk">{rk or "–"}</span>{pic(dict(n="M",av="rox"))}<div><b>Mistress Rox</b><p><small>farms {fa:,}</small><strong>{f"{own:,}" if own else "–"}</strong></p></div></div>'
    pod='<div class="pd">'+''.join(f'<div class="{side(R[k])} q{k+1}">{pic(R[k])}<div class="stp" style="height:{max(1.6,R[k]["own"]/top*3.4):.2f}rem">{k+1}</div><b>{e(R[k]["n"])}</b><small>{R[k]["t"]}</small><strong>{R[k]["own"]:,}</strong></div>' for k in (1,0,2))+'</div>'
    r=''.join(f'<div class="cr {side(p)}"><span class="rk">{i}</span>{pic(p)}<div><b>{e(p["n"])}</b><p><small>{p["t"]} #{p["s"]}</small><strong>{p["own"]:,}</strong></p><u style="width:{p["own"]/top*100:.1f}%"></u></div></div>' for i,p in enumerate(R[3:],4))
    return f'<section class="cl{" tot" if d==0 else ""}">{h}{m}{pod}{r}</section>'
def ctl(tab,wf,scope='All',tabs=True):
    return f'<div class="sm-ctl">'+(f'<div class="tabs"><span class="{"on" if tab=="p" else ""}">Players</span><span class="{"on" if tab=="a" else ""}">Alliances</span></div>' if tabs else '')+f'<div class="sc">'+''.join(f'<span class="{"on" if s==scope else ""}">{s}</span>' for s in ('All','#1458','DVL'))+f'</div><label class="sw {"on" if wf else ""}">{"With farms" if tab=="p" else "With academy"}<i><i></i></i></label></div>'
CSS=open('/tmp/out/sm3.css').read()
def head(): return '<div class="sm-head"><img src="LOGO"><h2><em>#1458</em> vs <u>#1550</u></h2><small>SvS Preparation · Sat 2 Jan</small></div>'
ST={0:(11691679721,12026364746),1:(3026963535,3113527143),2:(1353712510,1506593254),3:(2081350448,2103451044),4:(3551882907,3442141484),5:(1677770321,1860651821)}
BEST=[449082986,128323224,35632871,124016100,159056146,61100216]
G=[]
for l in open('/tmp/out/grid_data.txt'):
    f=(l.rstrip('\n').split('|')+['',''])[:6]; G.append(dict(n=f[0],t=f[1],s=int(f[2]),d={int(x.split(':')[0]):(int(x.split(':')[1]),int(x.split(':')[2])) for x in f[3].split(',')},av=f[4] or None,farm=f[5]))
CSS+="""
.sm.k{display:block}.kt{display:flex;align-items:center;gap:1.75rem;margin-bottom:.75rem}.kt .sm-head{margin:0}.kt .tb{display:flex;gap:1.5rem;font-size:1.0625rem;font-weight:800;color:var(--text-muted)}.kt .tb .on{color:#fff;box-shadow:0 .25rem 0 -.0625rem var(--section)}.kt .fx2{display:flex;align-items:center;margin-left:auto}
.gr{display:grid;grid-template-columns:3rem minmax(0,1.3fr) minmax(0,1.14fr) repeat(5,minmax(0,1fr)) 0;column-gap:.875rem;align-items:center}.gr.hd{align-items:stretch;margin-bottom:.5rem}
.hc{padding:.5rem .625rem .5625rem;border-radius:.75rem .75rem .25rem .25rem;text-align:center}.hc.on{background:linear-gradient(90deg,rgba(92,143,232,.38),rgba(224,106,110,.32));box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}.hc h4{margin:0;font-size:1rem;font-weight:900;color:#fff;line-height:1.2}.hc h4 span{position:relative}.hc .pr{display:flex;justify-content:space-between;font-size:.8125rem;font-weight:800;color:var(--text-muted);font-variant-numeric:tabular-nums;margin-top:.25rem}.hc .led{color:#fff}.hc .mini{height:.3125rem;border-radius:1rem;margin:.1875rem 0 .3125rem;background:linear-gradient(90deg,var(--ours-deep),var(--ours) var(--s),var(--theirs) var(--s),var(--theirs-deep))}.hc em{font-size:.8125rem;font-weight:800}.won em{color:#9DBDF5}.lost em{color:#F2A0A3}.hc h4 small{font-size:.75rem;font-weight:700;color:var(--text-muted);margin-left:.375rem}
.hn{align-self:end;font-size:.875rem;font-weight:800;color:var(--text-muted);padding-bottom:.5rem;grid-column:1/3}
.rw{padding:.3125rem 0;position:relative}.rw .rk{text-align:center;font-size:1rem;font-weight:800;color:var(--text-muted)}.who2{display:flex;align-items:center;gap:.75rem;min-width:0}.who2 b{display:block;font-size:1rem;font-weight:800;line-height:1.2;color:#fff;overflow-wrap:anywhere}.who2 small{font-size:.8125rem;font-weight:700}.us small{color:#9DBDF5}.them small{color:#F2A0A3}.who2 .sm-pic{width:2.5rem;height:2.5rem}
.rw.t1 .sm-pic{width:5.25rem;height:5.25rem}.rw.t2 .sm-pic,.rw.t3 .sm-pic{width:4rem;height:4rem}.rw.t1 .who2 b{font-size:1.25rem}.rw.t2 .who2 b,.rw.t3 .who2 b{font-size:1.125rem}.rw.t1 .rk{font-size:2.125rem;color:#FFD76A}.rw.t2 .rk{font-size:1.75rem;color:#D5DEEE}.rw.t3 .rk{font-size:1.75rem;color:#E3A77C}
.c{min-width:0;text-align:right}.c strong{display:block;font-size:.9375rem;font-weight:800;font-variant-numeric:tabular-nums;color:#fff;line-height:1.2}.c .ln{display:flex;justify-content:space-between;align-items:baseline}.c .pl{font-size:.8125rem;font-weight:800;color:var(--text-muted)}.c .pl.g1{color:#FFD76A}.c .pl.g2{color:#D5DEEE}.c .pl.g3{color:#E3A77C}.c u{display:block;height:.25rem;border-radius:1rem;background:rgba(255,255,255,.07);margin-top:.1875rem;overflow:hidden}.c u i{display:block;height:100%;border-radius:1rem;background:linear-gradient(90deg,var(--ours-deep),var(--ours))}.them .c u i{background:linear-gradient(90deg,var(--theirs-deep),var(--theirs))}.c.no{text-align:center;color:var(--text-faint);font-weight:800}.c .fm{display:block;font-size:.75rem;font-weight:600;color:var(--text-muted)}.c .fm b{color:var(--farm);font-weight:800}.rw.t1 .c.tt strong{font-size:1.125rem}
.hc h4 small{margin-left:.5625rem!important}.rw.me{box-shadow:0 0 0 .3125rem color-mix(in srgb,var(--ours-deep) 30%,transparent);margin:.5rem 0 .75rem!important;border-radius:.75rem;background:linear-gradient(120deg,color-mix(in srgb,var(--ours-deep) 42%,transparent),rgba(154,108,207,.28));margin-bottom:.375rem}.rw.me .rk{color:#F4CF63}
"""
def hc(d):
    a,b=ST[d]; df=a-b
    return f'<div class="hc {"won" if df>0 else "lost"}{" on" if d==0 else ""}"><h4><span>{"Total" if d==0 else RO[d]}{"<i class=live></i>" if d==5 else ""}</span>{f"<small>{DAY[d]}</small>" if d else ""}</h4><div class="pr"><span class="{"led" if df>0 else ""}">{a:,}</span><span class="{"led" if df<0 else ""}">{b:,}</span></div><div class="mini" style="--s:{a/(a+b)*100:.1f}%"></div><em>{"+" if df>0 else "−"}{abs(df):,}</em></div>'
def cell(p,d):
    if d not in p['d']: return '<div class="c no">–</div>'
    r,v=p['d'][d]; fm=''
    if d==0 and p['farm']: n,f=p['farm'].split(':'); fm=f'<span class="fm">{n} farms <b>{int(f):,}</b></span>'
    pl='' if d==0 else f'<span class="pl g{r}">#{r}</span>'
    return f'<div class="c{" tt" if d==0 else ""}"><div class="ln">{pl or "<span></span>"}<strong>{v:,}</strong></div>{fm}<u><i style="width:{v/BEST[d]*100:.1f}%"></i></u></div>'
def rw(p,me=False):
    r=p['d'][0][0]
    return f'<div class="gr rw {side(p)}{f" t{r}" if r<4 else ""}{" me" if me else ""}"><span class="rk">{r}</span><div class="who2">{pic(p)}<div><b>{e(p["n"])}</b><small>{p["t"]} #{p["s"]}</small></div></div>{"".join(cell(p,d) for d in range(6))}</div>'
foxes=('sleepy','grumpy','doc','happy','sneezy','bashful','dopey')
body=f'<div class="kt">{head()}<div class="tb"><span class="on">Players</span><span>Alliances</span></div>'+ctl("p",0,tabs=False).replace('<label','<label style="margin-left:1.25rem"')+f'<div class="fx2">{"".join(pic(dict(n=f,av=f),"tiny") for f in foxes)}<button class="add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Add farm</button></div></div><div class="gr hd"><span class="hn"></span>'+''.join(hc(d) for d in range(6))+'</div>'+rw(G[-1],True)+''.join(rw(p) for p in G[:-1])
port=8900+os.getpid()%90; shoot.serve('/tmp/rb',port)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    V=[('laptop-by-day',1864,950,1,body)]
    for n,w,h,sc,body in V:
        pg=page.open_site(b,port,w,h,sc); pg.evaluate("v=>localStorage.setItem('stateHub.preferences',v)",json.dumps(PREFS)); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000); pg.evaluate(L)
        pg.evaluate("()=>document.querySelector('[data-page=state]')?.click()"); pg.clock.run_for(1200); pg.evaluate("()=>document.querySelector('[data-sub-page=results],[data-subpage=results]')?.click()"); pg.clock.run_for(1500); pg.evaluate(L); pg.clock.run_for(600); pg.add_style_tag(content=CSS)
        pg.evaluate("h=>{const s=document.querySelector('.state-results');const l=s.querySelector('.history-head img')?.src||'';s.className='sm k';s.innerHTML=h.replace('LOGO',l)}",body); pg.wait_for_timeout(600); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/out/svs-prep-{n}.png',full_page=False)
        print(n,pg.evaluate("[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('.sm b,.sm strong,.sm small')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline').map(e=>e.textContent)]"))
