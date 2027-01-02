import sys,os,json,html,base64,io
sys.path.insert(0,'/home/claude/wos-state-hub/tools/render')
os.environ['RENDER_USER_ID']='00000000-0000-0000-0000-00000000aaaa'; os.environ['RENDER_TIME']='2027-01-02T00:41:00Z'
import shoot,page
from playwright.sync_api import sync_playwright
L="()=>{const e=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Later');e&&e.click()}"
PREFS={'categories':['state','alliance','personal','deals'],'hiddenEvents':[],'followedScheduleIds':[],'calendarView':'month','timeMode':'game','myAllianceId':'dvl'}
e=html.escape
def uri(p): return 'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
AV=lambda k:uri(f'/tmp/out/av/{k}.png'); LG=lambda k:uri(f'/home/claude/wos-state-hub/public/images/alliances/{k}.png')
ST={0:(11680255202,12013923643),1:(3026963535,3113527143),2:(1353712510,1506593254),3:(2081350448,2103451044),4:(3551882907,3442141484),5:(1666345802,1848210718)}
DAY={0:'All days',1:'City Construction',2:'Basic Skills Up',3:'Beast Slay',4:'Hero Development',5:'Power Boost'}; RO=['All','I','II','III','IV','V']
US,TH=1458,1550
def P(n,t,s,own,farm=0,nf=0,av=None,fa=()): return dict(n=n,t=t,s=s,own=own,farm=farm,nf=nf,av=av,fa=fa)
foxes=('sleepy','grumpy','doc','happy','sneezy','bashful','dopey')
WF=[P('Mr Boombastic','DVL',US,101784044,492661419,9,'boombastic',('boom7','boom8','gato')),P('DATE army 主 DATE','RUU',US,124675514,439530720,13),P('Tokemi Don','TOP',US,449082986,av='tokemi'),P('Lȏ̈яᴅ DαԀԀყ Tıғ','DVL',US,251133229,87918039,3,'tif'),P('Mistress Rox','DVL',US,131790319,142176564,7,'rox',foxes[:3]),P('JumpMstr','DVL',US,260378076,av='jump'),P('Fʀαɴкiє ᵀᴺᵀ','TNT',TH,255692397,av='frankie'),P('NoelAthena ᴸᴱᴼᴺᴵ','HMB',TH,227129793),P('bear8i','KMA',TH,203332274),P('おふろード','RUU',US,194202749,av='furo'),P('Lil Orión Lu','tnt',TH,190861240),P('Glühzeidi','HMB',TH,190800779)]
W2=WF+[P('FoxyCarrot','HMB',TH,185717519),P("I'm ugly Terry",'TOP',US,179972541),P('hamillᴺᵉʳᵈ','HMB',TH,167756828,av='hamill'),P('tigress','HMB',TH,153122675),P('Chef#1','DVL',US,150595228,av='chef'),P('AJ〆','TNT',TH,147452253),P('Princess Letters','tnt',TH,142400243),P('Feeds96 ᴵᵀᴬ','TOP',US,139409373),P('ʚ ViVi ɞ 仙女姊姊要睡覺','TOP',US,136732502),P('Broarnaᴺᵉˢᵗᵃ','KMA',TH,133529414),P('Princess Donutt','TNT',TH,131224176,av='donutt'),P('Big Gina','KMB',TH,130281985),P('New_St¡tch','DVL',US,127983108,av='stitch')]
W2[7]['own']=227135877
D4=[P('Tokemi Don','DVL',US,159056146,av='tokemi'),P('Lil Orión Lu','tnt',TH,144564265),P('Fʀαɴкiє ᵀᴺᵀ','TNT',TH,125447020,av='frankie'),P('lil lil Orion','tnt',TH,116185334),P('JumpMstr','DVL',US,108192192,av='jump'),P('Mr Boom 8','dvl',US,89533959,av='boom8'),P('Mr Boom 7','dvl',US,89084696,av='boom7'),P('Glühzeidi','HMB',TH,81439639),P('El Gato','dvl',US,79005875,av='gato'),P('JUNNY','SKY',US,72338528),P('SmollJazz','TOP',US,69704996),P('FoxyCarrot','HMB',TH,67968114)]
AL=[('DEVILEMPIRE','DVL',US,5000112392),('HoldMyBeer','HMB',TH,3587892000),('KissMyAsterisk','KMA',TH,3418285596),('TermiNaTors','TNT',TH,2884169413),('TOP','TOP',US,2723188681),('なちゅらるぅELT島','RUU',US,1426072140),('LoveAndPeace','SKY',US,1068073519),('KissMyButtercups','KMB',TH,670939546),('tnt','tnt',TH,654415816),('babydvl','dvl',US,619809411),('HoldMyCoconut','HMC',TH,613451366),('TOPacademy','top',US,492440375)]
LO={'DVL':'dvl','TOP':'top','RUU':'ruu','SKY':'sky','dvl':'dvl-academy','top':'top-academy'}
A=[dict(n=n,t=t,s=s,own=v,farm=0,nf=0,av=None,fa=(),logo=LO.get(t) if s==US else None) for n,t,s,v in AL]
B=[dict(n=n,t=t,s=st,own=v,farm=f,nf=0,av=None,fa=(),acad=ac,logo=LO.get(t) if st==US else None) for n,t,st,v,ac,f in [('DEVILEMPIRE','DVL',US,5001682161,'dvl',619809411),('HoldMyBeer','HMB',TH,3591420191,'',0),('TOP','TOP',US,2725135671,(('top',496025777),('CAT',314860173)),810885950),('KissMyAsterisk','KMA',TH,3418465210,'',0),('TermiNaTors','TNT',TH,2889076158,'',0),('なちゅらるぅELT島','RUU',US,1426087256,'ruu',4917370),('LoveAndPeace','SKY',US,1068173988,'abc',7583476),('KissMyButtercups','KMB',TH,671332557,'',0),('tnt','tnt',TH,654606564,'',0),('HoldMyCoconut','HMC',TH,613451366,'',0),('HATTRICKTRINITY','JSV',US,113416034,'',0),('セカンドライフ','ARS',US,46201954,'',0),('Kote','KOT',US,35908447,'',0),('AnE','AnE',US,30386708,'',0)]]
LO['JSV']='jsv'
for x in B: x['logo']=LO.get(x['t']) if x['s']==US else None
import copy
OWN=sorted([p for p in W2 if p['n'] not in('Mr Boombastic','DATE army 主 DATE')]+[P('Mr Boom 7','dvl',US,134421490,av='boom7'),P('Mr Boom 8','dvl',US,128900703,av='boom8')],key=lambda p:-p['own'])
OWN=[dict(p,alone=True) for p in OWN]
assert OWN[20]['n']=='Mistress Rox'
def pic(p,c=''):
    src=LG(p['logo']) if p.get('logo') else AV(p['av']) if p['av'] else ''; ini=next((x for x in p['n'] if x.isalnum()),'?').upper() if 'logo' not in p else p['t']
    return f'<span class="sm-pic {"logo" if p.get("logo") else ""} {c}">{f"<img src={src}>" if src else f"<i>{e(ini)}</i>"}</span>'
side=lambda p:'us' if p['s']==US else 'them'
def bar(p,top): return f'<span class="sm-bar"><u style="width:{p["own"]/top*100:.1f}%"></u>'+(f'<s style="width:{p["farm"]/top*100:.1f}%"></s>' if p['farm'] and not p.get('alone') else '')+'</span>'
def farms(p):
    if isinstance(p.get('acad'),tuple): return ''.join(f'<small class="sm-farm">{a} <b>{v:,}</b></small>' for a,v in p['acad'])
    if p.get('acad'): return f'<small class="sm-farm">{p["acad"]} <b>{p["farm"]:,}</b></small>'
    return f'<small class="sm-farm">{p["nf"]} farms <b>{p["farm"]:,}{"+" if p["nf"]==13 else ""}</b></small>' if p['farm'] else ''
F={'Tokemi':'tokemi','JumpMstr':'jump','Fʀ':'frankie','Lȏ̈я':'tif','おふろ':'furo','hamill':'hamill','Bahaa':'bahaa','Chef':'chef','ChOb':'chobabi','Mr Boom 8':'boom8','Mr Boom 7':'boom7','El Gato':'gato','Princess D':'donutt','Pinocchio':'pinocchio','tommy':'tommy'}

exec(open('/tmp/out/dense_data.py').read())
ST={0:(11697607622,12026630321),1:(3026963535,3113527143),2:(1353712510,1506593254),3:(2081350448,2103451044),4:(3551882907,3442141484),5:(1683698222,1860917396)}
ME={0:(21,131790319,142176564),1:(24,38689125,55439144),2:(None,None,17936787),3:(55,18257592,11863433),4:(13,67005985,16380892),5:(178,6402370,7771496)}
FA={(0,'Lȏ̈яᴅ DαԀԀყ Tıғ'):87918039,(0,'Mistress Rox'):142176564,(5,'Lȏ̈яᴅ DαԀԀყ Tıғ'):10274005}
def parse(txt,d,al):
    o=[]
    for l in txt.split('\n'):
        f=l.split('|'); p=dict(n=f[0],t=f[1],s=int(f[2]),own=int(f[3]),plus=int(f[4]) if len(f)>4 else FA.get((d,f[0]),0),av=next((a for k,a in list(F.items())+[('Mistress','rox'),('New_','stitch')] if f[0].startswith(k)),None) if not al else None)
        if al: p['logo']=LO.get(f[1]) if p['s']==US else None
        o.append(p)
    return o
def lst(R,al):
    val=lambda p:p['own']+(p['plus'] if al else 0); top=max(val(p) for p in R); o=f'<div class="pd3 {"al3" if al else ""}">'
    plus=lambda p:f'<small class="pl">+{p["plus"]/1e6:.1f}M</small>' if p['plus'] else ''
    for k in (1,0,2):
        p=R[k]; o+=f'<div class="{side(p)} q{k+1}"><b>{e(p["n"])}</b><span class="pw">{pic(p)}<i>{k+1}</i></span><div class="st" style="height:{1.875+val(p)/top*.375:.2f}rem"><strong>{p["own"]:,}</strong>{plus(p)}</div></div>'
    o+='</div>'
    for k,p in enumerate(R[3:],4):
        o+=f'<div class="ln {side(p)}{" me" if p["n"]=="Mistress Rox" else ""}"><u style="width:{val(p)/top*100:.1f}%"></u><span class="rk">{k}</span>{pic(p)}<b>{e(p["n"])}</b><small class="tg">{p["t"]}</small>{plus(p)}<strong>{p["own"]:,}</strong></div>'
    return o
def tile(d):
    a,b=ST[d]; df=a-b; rk,own,fa=ME[d]
    return f'<div class="tl {"won" if df>0 else "lost"}{" on" if d==5 else ""}{" tt" if d==0 else ""}"><h4>{"Total" if d==0 else RO[d]}{"<i class=live></i>" if d==5 else ""}<small>{DAY[d] if d else ""}</small></h4><div class="pr"><span class="{"led" if df>0 else ""}">{a:,}</span><span class="{"led" if df<0 else ""}">{b:,}</span></div><div class="mini" style="--s:{a/(a+b)*100:.1f}%"></div><em>{"+" if df>0 else "−"}{abs(df):,}</em></div>'
def mine(d):
    rk,own,fa=ME[d]
    return f'<div class="mi"><b>{f"#{rk}" if rk else "–"}</b><strong>{f"{own:,}" if own else "–"}</strong><small>farms {fa:,}</small></div>'
def ctl(tab,wf,scope='All',tabs=True):
    return f'<div class="sm-ctl">'+(f'<div class="tabs"><span class="{"on" if tab=="p" else ""}">Players</span><span class="{"on" if tab=="a" else ""}">Alliances</span></div>' if tabs else '')+f'<div class="sc">'+''.join(f'<span class="{"on" if s==scope else ""}">{s}</span>' for s in ('All','#1458','DVL'))+f'</div><label class="sw {"on" if wf else ""}">{"With farms" if tab=="p" else "With academy"}<i><i></i></i></label></div>'
CSS=open('/tmp/out/sm3.css').read()

CSS+="""
.sm.dz{display:block}.bd{display:grid;grid-template-columns:minmax(0,1.28fr) repeat(6,minmax(0,1fr));column-gap:.625rem;align-items:stretch}.bd .lf{display:flex;flex-direction:column;justify-content:space-between}.bd .sm-head{margin:0}.bd .mw{display:flex;align-items:center;gap:.625rem}.bd .mw .sm-pic.mb{width:2.875rem;height:2.875rem}.bd .mw b{display:block;font-size:.9375rem;font-weight:800;color:#fff}.bd .mw .fx{display:flex;align-items:center}
.tl{padding:.4375rem .5rem 0;border-radius:.75rem;text-align:center;display:flex;flex-direction:column}.tl.on,.tl.tt{background:linear-gradient(90deg,rgba(92,143,232,.30),rgba(224,106,110,.26))}.tl.on{box-shadow:inset 0 0 0 .09375rem rgba(255,255,255,.45)}.tl h4{margin:0;font-size:1rem;font-weight:900;color:#fff;line-height:1.1;position:relative}.tl h4 small{font-size:.75rem;font-weight:700;color:var(--text-muted);margin-left:.4375rem}.tl .live{position:static;display:inline-block;margin-left:.25rem;vertical-align:.3125rem}.tl .pr{display:flex;justify-content:space-between;font-size:.8125rem;font-weight:800;color:var(--text-muted);font-variant-numeric:tabular-nums;margin-top:.25rem}.tl .led{color:#fff}.tl .mini{height:.25rem;border-radius:1rem;margin:.125rem 0 .25rem;background:linear-gradient(90deg,var(--ours-deep),var(--ours) var(--s),var(--theirs) var(--s),var(--theirs-deep))}.tl em{font-size:.8125rem;font-weight:800;line-height:1.1}.won em{color:#9DBDF5}.lost em{color:#F2A0A3}
.tl .mi{margin:.4375rem -.5rem 0;padding:.3125rem .5rem;border-radius:0 0 .75rem .75rem;background:rgba(92,143,232,.20);display:grid;grid-template-columns:auto 1fr;align-items:baseline;text-align:left}.mi b{font-size:.9375rem;font-weight:900;color:#F4CF63}.mi strong{text-align:right;font-size:.875rem;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.mi small{grid-column:1/-1;text-align:right;font-size:.75rem;font-weight:600;color:#A9C6F7;font-variant-numeric:tabular-nums}
.ft{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:1.5rem;margin-top:.875rem}.hh{display:flex;align-items:center;gap:1rem;grid-column:span 2}.hh h3{margin:0;font-size:1rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--section)}.hh .sm-ctl{flex:1;flex-wrap:nowrap}.hh .sm-ctl .sc{white-space:nowrap}
.lc h5{margin:.375rem 0 0;padding-bottom:.25rem;font-size:.9375rem;font-weight:900;color:#fff;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--section) 55%,transparent)}.lc h5 small{font-size:.8125rem;font-weight:700;color:var(--text-muted);margin-left:.5rem}
.pd3{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:.375rem;align-items:end;margin:.5rem 0 .375rem;text-align:center}.pd3>div{display:flex;flex-direction:column;align-items:center;min-width:0}.pd3 b{font-size:.8125rem;font-weight:800;line-height:1.1;color:#fff;overflow-wrap:anywhere;margin-bottom:.1875rem}.pd3 .sm-pic{width:4rem;height:4rem;margin-bottom:-.5rem;z-index:1;box-shadow:0 .125rem .375rem rgba(0,0,0,.45)}.pd3 .sm-pic.logo{box-shadow:none}.pd3 .q1 .sm-pic{width:5rem;height:5rem}.pd3 .st{width:100%;border-radius:.5rem .5rem .1875rem .1875rem;background:linear-gradient(180deg,var(--ours),var(--ours-deep));position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:.1875rem}.pd3 .them .st{background:linear-gradient(180deg,var(--theirs),var(--theirs-deep))}.pd3 .st i{position:absolute;left:.4375rem;top:.1875rem;font-size:1rem;font-weight:900;color:#fff;text-shadow:0 1px .1875rem rgba(0,0,0,.6)}.pd3 .q1 .st i{color:#FFE08A;font-size:1.1875rem}.pd3 strong{font-size:.875rem;font-weight:800;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 1px .125rem rgba(0,0,0,.5);line-height:1.15}.tl .mi small{color:#A9C6F7!important}.pd3 .st strong{padding-left:.75rem}.pd3 .q1 .st strong{padding-left:0}.pd3 .pl{color:#fff;font-size:.6875rem;line-height:1.1}
.ln{position:relative;display:grid;grid-template-columns:1.375rem 1.625rem auto auto 1fr auto;column-gap:.4375rem;align-items:center;height:2.0625rem;margin-top:.125rem;padding-right:.5rem;border-radius:.4375rem;overflow:hidden;background:rgba(255,255,255,.035)}.ln u{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,rgba(79,120,200,.20),rgba(124,157,214,.38))}.ln.them u{background:linear-gradient(90deg,rgba(194,74,82,.18),rgba(224,122,127,.34))}.ln>*{position:relative}.ln u{position:absolute}.ln .rk{text-align:right;font-size:.8125rem;font-weight:800;color:var(--text-muted)}.ln .sm-pic{width:1.625rem;height:1.625rem;font-size:.625rem}.ln .sm-pic i{font-size:.625rem}.ln b{font-size:.875rem;font-weight:800;color:#fff;white-space:nowrap}.ln .tg{font-size:.75rem;font-weight:700}.ln .pl{font-size:.75rem;font-weight:700;color:#A9C6F7;text-align:right;grid-column:5}.ln strong{grid-column:6;font-size:.9375rem;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.ln.me{box-shadow:inset 0 0 0 .09375rem #F4CF63}
"""
head=lambda:'<div class="sm-head"><img src="LOGO"><h2><em>#1458</em> vs <u>#1550</u></h2><small>SvS Preparation · Sat 2 Jan</small></div>'
foxes=('sleepy','grumpy','doc','happy','sneezy','bashful','dopey')
left=head()+'<div class="ph"><span class="on">Preparation</span><span>Battle</span></div>'
who=f'<div class="mw">{pic(dict(n="M",av="rox"),"mb")}<div><b>Mistress Rox</b><div class="fx">{"".join(pic(dict(n=f,av=f),"tiny") for f in foxes)}<button class="add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Add farm</button></div></div></div>'
days='<span class="dp">'+''.join(f'<span class="{"on" if k==5 else ""}">{RO[k]}{"<i class=live></i>" if k==5 else ""}</span>' for k in range(1,6))+'</span>'
tot='<span class="dp"><span class="on">Total</span></span>'
def scp(words): return '<span class="sc">'+''.join(f'<span class="{"on" if k==0 else ""}">{w}</span>' for k,w in enumerate(words))+'</span>'
sw=lambda w,on:f'<label class="sw {"on" if on else ""}">{w}<i><i></i></i></label>'
def col(day,R,al):
    hd=f'{days}{sw("With academy",1) if al else sw("With farms",0)}' if day else f'<strong class="nm3">{"Alliances" if al else "Players"}</strong>{tot}{scp(["All","#1458"] if al else ["All","#1458","DVL"])}'
    return f'<div class="lc"><h5>{hd}</h5>{lst(R,al)}</div>'
al_ctl=ctl("a",1,tabs=False).replace('<span class="">DVL</span>',"")
body=f'<div class="bd"><div class="lf">{left}</div>{"".join(tile(d) for d in range(6))}</div><div class="bd mc">{who}{"".join(mine(d) for d in range(6))}</div><div class="ft">'+col(0,parse(AD[0],0,1),1)+col(5,parse(AD[5],5,1),1)+col(0,parse(PL[0],0,0),0)+col(5,parse(PL[5],5,0),0)+'</div>'
CSS+="""
.mi{display:grid;grid-template-columns:auto 1fr;align-items:baseline}.mi strong{text-align:right;font-size:.9375rem;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}.mi small{grid-column:1/-1;text-align:right;font-size:.75rem;font-weight:600;color:#A9C6F7;font-variant-numeric:tabular-nums}.mi b{font-weight:900;color:#F4CF63}
.sm .lc h5{display:flex;align-items:baseline;gap:1rem}.nm3{font-size:1rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--section)}.lc h5 .sc{margin-left:auto;gap:.875rem;font-size:.84375rem}.lc h5 .sw{font-size:.84375rem;align-self:center}
.tl{padding-bottom:.4375rem}.tl.tt{background:none}.bd .lf{gap:.375rem;justify-content:center}.ph{display:flex;gap:1.25rem;font-size:.9375rem;font-weight:800;color:var(--text-muted);padding-left:3.125rem}.ph .on{color:#fff;box-shadow:0 .1875rem 0 -.0625rem var(--section)}
.mc{margin-top:.375rem;padding:.25rem 0;border-radius:.875rem;background:linear-gradient(100deg,rgba(154,108,207,.42),rgba(92,143,232,.26));box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}.mc .mw{padding-left:.5rem}.bd .mw .sm-pic.mb{width:2.5rem;height:2.5rem}.mc .mi:nth-child(n+3){box-shadow:inset .0625rem 0 0 rgba(255,255,255,.14)}.mc .mi{margin:0;padding:0 .5rem;background:none;align-content:center}.mc .mi small{line-height:1.2}.mi b{font-size:1.0625rem}
.ft{margin-top:.5rem}.lc h5{margin:.25rem 0 0;padding-bottom:.1875rem}.dp{display:inline-flex;gap:1.125rem;color:var(--text-muted);font-weight:800}.dp .on{color:#fff;font-weight:900}.dp .live{position:static;display:inline-block;margin-left:.1875rem;vertical-align:.3125rem}.dp+small{float:right}.lc h5 .dp span.on{box-shadow:0 .3125rem 0 -.0625rem #fff}
.pd3{margin:.375rem 0 .25rem}.pw{position:relative;display:block;z-index:1;line-height:0}.pd3 .sm-pic,.pd3 .q1 .sm-pic{margin-bottom:-1.1875rem}.pd3 .pw i{position:absolute;left:-.375rem;top:-.25rem;min-width:1.25rem;height:1.25rem;border-radius:1rem;display:flex;align-items:center;justify-content:center;font-size:.8125rem;font-weight:900;line-height:1;color:#1b1a22;background:#D5DEEE;z-index:2}.pd3 .q1 .pw i{background:#F4CF63;min-width:1.4375rem;height:1.4375rem;font-size:.9375rem}.pd3 .q3 .pw i{background:#E3A77C}.pd3 .sm-pic i{position:static!important;background:none!important;color:#fff!important;font-size:.8125rem!important}.pd3 .st strong{padding-left:0!important}.pd3 .st{padding-bottom:.125rem}
.pd3 .sm-pic{margin-bottom:-.875rem!important}.pd3 .st{flex-direction:row;align-items:flex-end;justify-content:center;gap:.25rem;padding-bottom:.0625rem}.pd3 .st strong{font-size:.875rem;line-height:1.25}.pd3 .st .pl{font-size:.6875rem;line-height:1.45;font-weight:700}.al3{grid-template-columns:1fr 1fr 1fr!important;gap:.25rem!important}.al3 .st strong{font-size:.8125rem;letter-spacing:-.01em}.al3 .st{gap:.1875rem}.al3 .st .pl{font-size:.65625rem;letter-spacing:-.02em}.pd3 b{margin-bottom:.125rem}
"""
port=8900+os.getpid()%90; shoot.serve('/tmp/rb',port)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    V=[('laptop-four',1864,950,1,body)]
    for n,w,h,sc,body in V:
        pg=page.open_site(b,port,w,h,sc); pg.evaluate("v=>localStorage.setItem('stateHub.preferences',v)",json.dumps(PREFS)); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000); pg.evaluate(L)
        pg.evaluate("()=>document.querySelector('[data-page=state]')?.click()"); pg.clock.run_for(1200); pg.evaluate("()=>document.querySelector('[data-sub-page=results],[data-subpage=results]')?.click()"); pg.clock.run_for(1500); pg.evaluate(L); pg.clock.run_for(600); pg.add_style_tag(content=CSS)
        pg.evaluate("h=>{const s=document.querySelector('.state-results');const l=s.querySelector('.history-head img')?.src||'';s.className='sm dz';s.innerHTML=h.replace('LOGO',l)}",body); pg.wait_for_timeout(600); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/out/svs-prep-{n}.png',full_page=False)
        print(n,pg.evaluate("[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('.sm b,.sm strong,.sm small')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline').map(e=>e.textContent)]"))
