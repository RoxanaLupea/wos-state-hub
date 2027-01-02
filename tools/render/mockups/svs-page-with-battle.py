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
CSS=open('/tmp/out/sm3.css').read()

ALT=parse(AD[0],0,1); ALD={p['t']+str(p['s']):p for p in parse(AD[5],5,1)}
M1=lambda v:f'+{v/1e6:.1f}M'
foxes=('sleepy','grumpy','doc','happy','sneezy','bashful','dopey')
tg=lambda p:'' if p['t']==p['n'] else f'<small class="tg">{p["t"]}</small>'
def dayl(p):
    d=ALD.get(p['t']+str(p['s'])); return f'<div class="dl">{"<small>"+M1(d["plus"])+"</small>" if d["plus"] else ""}<strong>{d["own"]:,}</strong></div>' if d else ''

SH={k:'data:image/png;base64,'+base64.b64encode(open(f'/home/claude/wos-state-hub/public/images/results/podium-{k}.png','rb').read()).decode() for k in (1,2,3)}
CROWN='<svg class="cw" viewBox="0 0 32 20"><path d="M3 18 1 5l8 5.5L16 1l7 9.5L31 5l-2 13z" fill="#F4CF63" stroke="#8A5A12" stroke-width="1.2" stroke-linejoin="round"/></svg>'
WITH={'DVL':'+ dvl','TOP':'+ top + CAT','RUU':'+ ruu','SKY':'+ abc'}
def joined(R,day=0):
    for p in R:
        if p['plus']: p['own']+=p['plus']; p['plus']=0; p['add']=WITH[p['t']].replace(' + CAT','') if day else WITH[p['t']]
    return sorted(R,key=lambda p:-p['own'])
def podium3(R,al,H=0):
    o='<div class="stg">'
    for k in (1,0,2):
        p=R[k]; who=p['t']+(' '+p['add'] if p.get('add') else '')
        o+=f'<div class="sd d{k+1} {side(p)}"><div class="fa">{pic(p)}</div><span class="plc">{k+1}</span><div class="nm5"><b>{e(p["n"])}</b></div><small class="tg wh">{who or "&nbsp;"}</small><strong>{p["own"]:,}</strong></div>'
    return o+'</div>'
def line(k,p):
    al='logo' in p; who=p['t']+(' '+p['add'] if p.get('add') else '')
    return f'<div class="rr {side(p)}{" al" if al else ""}{" mine" if p["t"]=="DVL" else ""}"><span class="rk">{k}</span>{pic(p)}<span class="nn"><b>{e(p["n"])}</b>{"" if al else f"<small class=tg>{who}</small>"}</span><small class="{"tg" if al else "pls"}">{who if al else ""}</small><strong>{p["own"]:,}</strong></div>'
def lst(R,al,n=99): return podium3(R,al)+''.join(line(k,p) for k,p in enumerate(R[3:n],4))
def score(d):
    a,b=ST[d]; df=a-b; sg="+" if df>0 else "−"
    inner=f'<div class="nu"><strong class="{"led" if df>0 else ""}">{a:,}</strong><strong class="{"led" if df<0 else ""}">{b:,}</strong></div><div class="mini" style="--s:{a/(a+b)*100:.1f}%"></div><em>{sg}{abs(df):,}</em>'
    if d==0: return f'<div class="hero {"won" if df>0 else "lost"}">{inner}</div>'
    return f'<div class="dy {"won" if df>0 else "lost"}{" on" if d==5 else ""}"><h4>{RO[d]}{"<i class=live></i>" if d==5 else ""}<small>{DAY[d]}</small></h4>{inner}</div>'
def my(d):
    rk,own,fa=ME[d]
    return f'<div class="my"><b>{f"#{rk}" if rk else "–"}</b><strong>{f"{own:,}" if own else "&nbsp;"}</strong><small>+{fa:,}</small></div>'
HOLDS=[('ours','DVL',14015),('theirs','THE',3606),('ours','ICE',367)]
t=lambda x:f'{x//3600:02d}:{x%3600//60:02d}:{x%60:02d}'
EV='file:///home/claude/wos-state-hub/public/images/'
IM=lambda f,m:'data:image/'+m+';base64,'+base64.b64encode(open('/home/claude/wos-state-hub/public/images/'+f,'rb').read()).decode()
battle=f'<div class="bt"><div class="cs"><img src="{IM("map/sunfire-castle.webp","webp")}"><div><b class="win">Win</b></div></div><h5>Castle</h5><div class="svs-holds">'+''.join(f'<div class="svs-hold {sd}{" first" if k==0 else ""}"><span class="svs-rank">{k+1}</span><span class="fort-spot-tag svs-pill {sd}">{tag}</span><span class="svs-track"><i style="--share:{x/14015*100:.1f}"></i></span><time>{t(x)}</time></div>' for k,(sd,tag,x) in enumerate(HOLDS))+f'</div><h5>Supreme President</h5><div class="pz"><img src="{IM("events/supreme-president.png","png")}"><b>Jazz</b><small class="tg">TOP</small></div></div>'
words=lambda w:'<span class="sc">'+''.join(f'<span class="{"on" if k==0 else ""}">{x}</span>' for k,x in enumerate(w))+'</span>'
sw=lambda w,on:f'<label class="sw {"on" if on else ""}">{w}<i><i></i></i></label>'
LOGO='<img class="lg" src="LOGO">'
body=f'<div class="g1"><div class="ti">{LOGO}<div><h2><em>#1458</em> vs <u>#1550</u></h2><small>Sat 2 Jan</small></div><div class="ph">SvS Preparation</div></div>{score(0)}<div class="d5">{"".join(score(d) for d in range(1,6))}</div></div>'
body+=f'<div class="g2"><div class="mw">{pic(dict(n="M",av="rox"),"mb")}<div><b>Mistress Rox</b><div class="fx">{"".join(pic(dict(n=f,av=f),"tiny") for f in foxes)}<span class="nf">7 farms</span><button class="add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Add farm</button></div></div></div>{my(0)}<div class="d5">{"".join(my(d) for d in range(1,6))}</div></div>'
def withfarms(R,G):
    have={p['n']:p for p in R}
    for n,t,own,farm,nf in G:
        p=have.get(n) or dict(n=n,t=t,s=US,own=own,plus=0,av='boombastic' if 'Boomb' in n else None)
        if n not in have: R.append(p)
        p['own']=own+farm; p['add']=f'+ {nf} farms' if nf>1 else '+ 1 farm'
    for p in R: p['plus']=0
    return sorted([p for p in R if p['t']!='dvl'],key=lambda p:-p['own'])
P0=withfarms(parse(PL[0],0,0),[('Mr Boombastic','DVL',101784044,492661419,9),('DATE army 主 DATE','RUU',124675514,439530720,13),('Lȏ̈яᴅ DαԀԀყ Tıғ','DVL',251133229,87918039,4),('Mistress Rox','DVL',131790319,142176564,7)])
P5=withfarms(parse(PL[5],5,0),[('Mr Boombastic','DVL',4577479,41659298,9),('DATE army 主 DATE','RUU',7166352,20443855,13),('Lȏ̈яᴅ DαԀԀყ Tıғ','DVL',28628160,10274005,4)])
AT=joined(parse(AD[0],0,1)); AV5=joined(parse(AD[5],5,1),5)
body+=f'<div class="g4"><section><header><h3>Alliances</h3>{sw("With academy",1)}</header><h5>Total</h5>{lst(AT,1,10)}<h5>Day V<small>Power Boost</small></h5>{"".join(line(k,p) for k,p in enumerate(AV5[:6],1))}</section><section class="w2"><header><h3>Players</h3>{words(["All","#1458","DVL"])}{sw("With farms",1)}</header><div><div><h5>Total</h5>{lst(P0,0,17)}</div><div><h5>Day V<small>Power Boost</small></h5>{lst(P5,0,17)}</div></div></section><section class="be"><header><h3>Battle</h3></header>{battle}</section></div>'
CSS+="""
.sm.dz{display:block}.sm .mini{height:.25rem;border-radius:1rem;background:linear-gradient(90deg,var(--ours-deep),var(--ours) var(--s),var(--theirs) var(--s),var(--theirs-deep))}.won em{color:#9DBDF5}.lost em{color:#F2A0A3}.sm strong{font-variant-numeric:tabular-nums}
.g1,.g2{display:grid;grid-template-columns:15rem 24.5rem minmax(0,1fr);column-gap:1.25rem;align-items:center}.d5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));column-gap:.375rem}
.ti{display:grid;grid-template-columns:auto 1fr;column-gap:.625rem;align-items:center}.ti .lg{width:2.75rem;height:2.75rem;object-fit:contain}.ti h2{margin:0;font-size:1.25rem;font-weight:900;line-height:1.15;white-space:nowrap}.ti h2 em{color:#8EC5FF}.ti h2 u{color:#F2A0A0}.ti small{font-size:.8125rem;font-weight:600;color:var(--text-muted)}.ph{grid-column:1/-1;display:flex;gap:1.25rem;margin-top:.5rem;font-size:.9375rem;font-weight:800;color:var(--text-muted)}.ph .on{color:#fff;box-shadow:0 .1875rem 0 -.0625rem var(--section)}
.hero .nu{display:flex;justify-content:space-between;align-items:baseline}.hero strong{font-size:1.5625rem;font-weight:900;line-height:1.1;color:var(--text-muted)}.hero strong.led{color:#fff}.hero .mini{height:.625rem;margin:.4375rem 0 .375rem}.hero em{display:block;text-align:center;font-size:1.25rem;font-weight:900;line-height:1.1}
.dy{padding:.4375rem .375rem;border-radius:.625rem;text-align:center}.dy.on{background:rgba(139,183,244,.16);box-shadow:inset 0 0 0 .0938rem rgba(139,183,244,.55)}.dy h4{margin:0 0 .25rem;font-size:.9375rem;font-weight:900;color:#fff;line-height:1.1;white-space:nowrap}.dy h4 small{margin-left:.375rem;font-size:.75rem;font-weight:700;color:var(--text-muted)!important}.sm .live{position:static;display:inline-block;margin-left:.1875rem;vertical-align:.3125rem}.dy .nu{display:flex;justify-content:space-between}.dy strong{font-size:.765625rem;letter-spacing:-.01em;font-weight:800;color:var(--text-muted)}.dy strong.led{color:#fff}.dy .mini{margin:.1875rem 0 .25rem}.dy em{font-size:.875rem;font-weight:800;line-height:1.1}
.g2{margin-top:.5rem;padding:.3125rem 0;border-radius:.875rem;background:linear-gradient(100deg,rgba(154,108,207,.40),rgba(92,143,232,.20))}.g2 .mw{display:flex;align-items:center;gap:.625rem;padding-left:.5rem}.g2 .mw b{display:block;font-size:.9375rem;font-weight:800;color:#fff;line-height:1.2}.sm-pic.mb{width:2.625rem;height:2.625rem}.g2 .fx{display:flex;align-items:center}.g2 .sm-pic.tiny{width:1.25rem;height:1.25rem}.g2 .add{margin-left:.75rem}
.my{text-align:center}.my p{margin:0;display:flex;justify-content:center;align-items:baseline;gap:.5rem}.my b{font-size:1rem;font-weight:900;color:#F4CF63}.my strong{font-size:.875rem;font-weight:800;color:#fff}.my small{font-size:.75rem;font-weight:600;color:#A9C6F7;font-variant-numeric:tabular-nums}.g2>.my b{font-size:1.375rem}.g2>.my strong{font-size:1.125rem}
.g3{display:grid;grid-template-columns:minmax(0,31fr) minmax(0,69fr);column-gap:3rem;margin-top:.875rem}.g3 header{display:flex;align-items:center;gap:1.25rem;padding-bottom:.25rem;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--section) 50%,transparent)}.sm .g3 h3{margin:0;font-size:1rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--section)}.g3 .sc,.g3 .sw{font-size:.875rem}.pc{display:grid;grid-template-columns:1fr 1fr;column-gap:2rem}.sm .pc h5{margin:.375rem 0 0;font-size:.9375rem;font-weight:900;color:#fff;line-height:1.2}.pc h5 small{margin-left:.5rem;font-size:.8125rem;font-weight:700;color:var(--text-muted)}
.pp3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:.375rem;align-items:end;margin:.375rem 0 .375rem}.sa .pp3{grid-template-columns:1fr 1.22fr 1fr}.sa .q1 .ab .sm-pic{width:3.875rem}.sa .ab{padding-left:.25rem;gap:.375rem}.hl{display:flex;gap:1rem;margin-top:.375rem;font-size:.9375rem;line-height:1.2;color:var(--text-muted);font-weight:800}.hl b{font-weight:900;color:#fff}.dl{display:flex;justify-content:flex-end;align-items:baseline;gap:.3125rem;padding:.1875rem .5rem 0 0;line-height:1.1}.dl strong{font-size:.84375rem;font-weight:800;color:var(--text-muted)}.dl small{font-size:.6875rem;font-weight:700;color:#A9C6F7}.ab{display:flex;align-items:flex-end;gap:.5rem;padding-left:.5rem}.ab .sm-pic{width:4rem;height:4rem;margin-bottom:-.75rem;z-index:1;box-shadow:0 .125rem .375rem rgba(0,0,0,.45)}.q1 .ab .sm-pic{width:5rem;height:5rem}.ab .sm-pic.logo{box-shadow:none}.ab span:last-child{min-width:0;padding-bottom:.25rem}.ab b{display:block;font-size:.84375rem;font-weight:800;line-height:1.15;color:#fff;overflow-wrap:break-word}.us .tg{color:#9DBDF5}.them .tg{color:#F2A0A3}.tg{font-size:.75rem;font-weight:700}
.sp{display:flex;align-items:flex-end;gap:.375rem;padding:0 .5rem .1875rem;border-radius:.5rem .5rem .1875rem .1875rem;background:linear-gradient(180deg,var(--ours),var(--ours-deep));overflow:hidden}.them .sp{background:linear-gradient(180deg,var(--theirs),var(--theirs-deep))}.sp i{font-size:1rem;font-weight:900;line-height:1.2;color:rgba(255,255,255,.85)}.q1 .sp i{color:#FFE08A;font-size:1.25rem;line-height:1.1}.sp strong{margin-left:auto;font-size:1.0625rem;font-weight:900;color:#fff;line-height:1.15;text-shadow:0 1px .125rem rgba(0,0,0,.45)}.q1 .sp strong{font-size:1.1875rem}.sp small{position:absolute;font-size:.75rem;font-weight:800;color:#fff}.sp{position:relative}.sp small{right:.5rem;top:.1875rem}.sa .sp strong{font-size:.9375rem}.sa .q1 .sp strong{font-size:1rem}
.rr{display:grid;grid-template-columns:1.5rem 1.625rem minmax(0,11.25rem) 5.75rem minmax(0,1fr);column-gap:.5rem;align-items:center;height:2.0625rem;border-radius:.4375rem}.rk{text-align:right;font-size:.8125rem;font-weight:800;color:var(--text-muted)}.rr .sm-pic,.ra .sm-pic{width:1.625rem;height:1.625rem}.rr .sm-pic i,.ra .sm-pic i{font-size:.625rem}.nn{display:flex;align-items:baseline;gap:.375rem;min-width:0}.nn b{font-size:.90625rem;font-weight:800;color:#fff;white-space:nowrap}.rr>strong{text-align:right;font-size:.9375rem;font-weight:800;color:#fff}.br{display:flex;align-items:center;gap:.5rem;padding-right:.5rem}.br u{display:block;height:.625rem;border-radius:.1875rem 1rem 1rem .1875rem;background:linear-gradient(90deg,var(--ours-deep),var(--ours));flex:none;max-width:100%}.them .br u{background:linear-gradient(90deg,var(--theirs-deep),var(--theirs))}.br small{font-size:.75rem;font-weight:700;color:#A9C6F7;white-space:nowrap}
.mine{background:rgba(154,108,207,.24)}
.ra{display:grid;grid-template-columns:1.5rem 1.625rem minmax(0,1fr) 6.5rem 5.75rem;column-gap:.5rem;align-items:center;height:2.0625rem;border-radius:.4375rem;padding-right:.5rem}.ra.hd{height:1.125rem}.ra.hd em{text-align:right;font-size:.75rem;font-weight:800;color:var(--text-muted)}.two{text-align:right;line-height:1}.two strong{display:block;font-size:.90625rem;font-weight:800;color:#fff;line-height:1.1}.ra .two:last-child strong{color:var(--text-muted);font-size:.84375rem}.two small{font-size:.6875rem;font-weight:700;color:#A9C6F7;line-height:1}
.ph{margin-top:.25rem!important;font-size:.875rem!important}
.g2{padding:.25rem 0!important}.my{display:flex;justify-content:center;align-items:baseline;gap:.4375rem}.my small{font-weight:700}
.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:2.5rem;margin-top:1rem}.w2{grid-column:span 2}.w2>div{display:grid;grid-template-columns:1fr 1fr;column-gap:2.5rem}.w2 header .sc{margin-left:0!important}.g4 header{display:flex;align-items:center;gap:1rem;height:1.75rem;padding-bottom:.25rem;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--section) 50%,transparent)}.sm .g4 h3{margin:0;font-size:1rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--section)}.g4 header .sc{margin-left:auto;gap:.875rem;font-size:.875rem}.g4 .sw{font-size:.875rem}.sm .g4 h5{margin:.5rem 0 0;font-size:.9375rem;font-weight:900;color:#fff;line-height:1.2}.g4 h5 small{margin-left:.5rem;font-size:.8125rem;font-weight:700;color:var(--text-muted)}
.pp3{grid-template-columns:1fr 1.1fr 1fr!important;column-gap:.25rem!important;text-align:center;margin:.125rem 0 .5rem!important}.pp3>div{display:flex;flex-direction:column;align-items:center;min-width:0}.pp3 b{font-size:.84375rem;font-weight:800;line-height:1.1;color:#fff;overflow-wrap:break-word;max-width:100%}.pp3 .tg{line-height:1.3}.pp3 .tg i{color:#A9C6F7}.pw{position:relative;z-index:1;line-height:0}.pw .sm-pic{width:4rem;height:4rem;margin-bottom:-1rem;box-shadow:0 .125rem .375rem rgba(0,0,0,.45)}.q1 .pw .sm-pic{width:5rem;height:5rem}.pw .sm-pic.logo{box-shadow:none}.pw>i{position:absolute;left:-.5rem;top:-.125rem;min-width:1.25rem;height:1.25rem;border-radius:1rem;display:flex;align-items:center;justify-content:center;font-size:.8125rem;font-weight:900;color:#1b1a22;background:#D5DEEE;z-index:2}.q1 .pw>i{background:#F4CF63}.q3 .pw>i{background:#E3A77C}
.pp3 .sp{width:100%;justify-content:center;padding:0 0 .125rem;margin-top:0;min-height:2.25rem;border-radius:.5rem .5rem .1875rem .1875rem}.pp3 .sp strong,.pp3 .q1 .sp strong{margin:0;font-size:.9375rem!important;line-height:1.2}.pp3 .q1 .sp strong{font-size:1rem!important}
.rr{grid-template-columns:1.375rem 1.625rem minmax(0,1fr) auto auto!important;column-gap:.5rem;height:1.9375rem;padding-right:.375rem}.rr .pls{font-size:.75rem;font-weight:700;color:#A9C6F7}.rr>strong{font-size:.9375rem}
.cs{display:flex;align-items:center;gap:1rem;margin-top:.5rem}.cs img{width:9.5rem;height:auto;filter:drop-shadow(0 .25rem .5rem rgba(0,0,0,.5))}.cs .win{font-size:2rem;font-weight:900;color:#9DBDF5;line-height:1}.bt .svs-holds{margin-top:.5rem;gap:.625rem}.bt h5{margin-top:1rem!important}.pz{display:flex;align-items:center;gap:.625rem;margin-top:.375rem}.pz img{height:2.75rem}.pz b{font-size:1.0625rem;font-weight:800;color:#fff}.pz .tg{color:#9DBDF5;font-size:.875rem}
.shs{display:grid;grid-template-columns:1fr 1.16fr 1fr;align-items:end;margin:-.875rem -.375rem .5rem;column-gap:0}.sh{display:flex;flex-direction:column;align-items:center;min-width:0;text-align:center}.fr{position:relative;width:7.125rem}.s1 .fr{width:9.5rem;z-index:2}.fr .bg{display:block;width:100%;filter:drop-shadow(0 .25rem .375rem rgba(0,0,0,.5))}.fc{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;clip-path:polygon(20% 15%,33% 15%,39% 27%,61% 27%,67% 15%,80% 15%,80.5% 82%,50% 92.5%,19.5% 82%)}.s1 .fc{clip-path:polygon(23.5% 15%,38.5% 15%,43% 25.5%,57.5% 25.5%,62% 15%,76% 15%,76% 82%,50% 92%,23.5% 82%)}.fc img{position:absolute;left:18%;top:14%;width:64%;height:79%;object-fit:cover}.s1 .fc img{left:22.5%;top:14%;width:55%;height:79%}.fc.lg2{clip-path:none}.fc.lg2 img,.s1 .fc.lg2 img{position:static;width:auto;height:60%;margin-top:11%;object-fit:contain;filter:drop-shadow(0 .125rem .25rem rgba(0,0,0,.6))}.fc b{margin-top:14%;font-size:1.25rem;font-weight:900;color:#fff;text-shadow:0 1px .1875rem rgba(0,0,0,.6)}.s1 .fc b{font-size:1.625rem}
.nm4{display:flex;align-items:baseline;justify-content:center;gap:.3125rem;max-width:100%;margin-top:.1875rem;white-space:nowrap;line-height:1.2}.nm4{letter-spacing:-.005em}.nm4 b{font-size:.8125rem;font-weight:800;color:#fff}.nm4 small{font-size:.71875rem;font-weight:700}.nm4 .plus{color:#A9C6F7}.sh>strong{font-size:.9375rem;font-weight:800;line-height:1.2;color:#9DBDF5}.sh.them>strong{color:#F2A0A3}.s1 .nm4 b{font-size:.90625rem}.al3s .sh:not(.s1) .tg{display:none}.s1>strong{font-size:1.125rem;font-weight:900}
.stg{display:grid;grid-template-columns:1fr 1.12fr 1fr;align-items:end;margin:-.75rem 0 .25rem}.sd{--m:201,214,238;display:flex;flex-direction:column;align-items:center;min-width:0;text-align:center}.sd.d1{--m:244,207,99}.sd.d3{--m:226,160,112}
.fa{position:relative}.fa .sm-pic{width:4rem;height:4rem;box-shadow:0 0 0 .125rem #0f1626,0 0 0 .25rem var(--ours),0 .375rem .75rem rgba(0,0,0,.5)}.them .fa .sm-pic{box-shadow:0 0 0 .125rem #0f1626,0 0 0 .25rem var(--theirs),0 .375rem .75rem rgba(0,0,0,.5)}.d1 .fa .sm-pic{width:5rem;height:5rem}.fa .sm-pic.logo{height:4.5rem}.d1 .fa .sm-pic.logo{height:5.25rem}.fa .sm-pic.logo{box-shadow:none;filter:drop-shadow(0 .25rem .375rem rgba(0,0,0,.5))}.fa .sm-pic i{font-size:1.125rem}.cw{position:absolute;left:50%;top:-.9375rem;width:1.875rem;transform:translateX(-50%);z-index:3;filter:drop-shadow(0 .0625rem .125rem rgba(0,0,0,.6))}
.nm5{display:flex;align-items:baseline;justify-content:center;gap:.3125rem;max-width:100%;margin-top:.4375rem;white-space:nowrap;line-height:1.2}.nm5 b{font-size:.84375rem;font-weight:800;color:#fff}.nm5 small{font-size:.71875rem;font-weight:700}.nm5 .plus{color:#A9C6F7}.d1 .nm5 b{font-size:.9375rem}.sd>strong{font-size:.90625rem;font-weight:800;line-height:1.2;color:#fff}.d1>strong{font-size:1.0625rem;font-weight:900}
.blk{position:relative;width:100%;margin-top:.75rem;display:flex;justify-content:center;background:linear-gradient(180deg,rgba(var(--m),.34),rgba(var(--m),.04))}.blk::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:.4375rem;background:rgba(var(--m),.72)}.blk span{font-weight:900;line-height:1;color:rgb(var(--m));text-shadow:0 .125rem .25rem rgba(0,0,0,.45)}
.d1 .blk{height:3.125rem;box-shadow:0 -.5rem 1.5rem -.5rem rgba(244,207,99,.35)}.d1 .blk span{font-size:2.5rem;margin-top:.3125rem}.d1 .blk::before{clip-path:polygon(7% 0,93% 0,100% 100%,0 100%)}.d2 .blk{height:2.125rem}.d2 .blk span{font-size:1.625rem;margin-top:.25rem}.d2 .blk::before{clip-path:polygon(10% 0,100% 0,100% 100%,0 100%)}.d3 .blk{height:1.625rem}.d3 .blk span{font-size:1.3125rem;margin-top:.1875rem}.d3 .blk::before{clip-path:polygon(0 0,90% 0,100% 100%,0 100%)}
.stg{grid-template-columns:1fr 1.32fr 1fr!important;column-gap:.3125rem!important;margin:-.625rem 0 .625rem}.sd{position:relative;padding:0 .25rem .4375rem;border-radius:1rem;background:linear-gradient(165deg,rgba(var(--m),.30),rgba(var(--m),.06) 62%),rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(var(--m),.26),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -.1875rem 0 rgba(var(--m),.75),0 .5rem 1.25rem rgba(0,0,0,.22)}
.fa{margin-top:-2rem}.d1 .fa{margin-top:-2.5rem}.fa .sm-pic,.them .fa .sm-pic{box-shadow:0 .25rem .625rem rgba(0,0,0,.45)!important}.fa .sm-pic.logo{box-shadow:none!important}.sd.d1{padding-bottom:.8125rem}.sd .nm5 b{font-size:.8125rem}.sd.d1 .nm5 b{font-size:.875rem;letter-spacing:-.005em}.nm5 .plus{letter-spacing:-.01em}.sd.d1>strong{font-size:1.1875rem}.sd.d2{padding-bottom:.5625rem}
.plc{position:absolute;left:.625rem;top:.3125rem;font-size:1.25rem;font-weight:900;line-height:1;color:rgb(var(--m))}.d1 .plc{font-size:1.625rem;top:.375rem}.nm5{margin-top:.375rem}.stg{padding-top:2.5rem}.d1 .nm5{margin-top:.5rem}
.g2 .my{display:grid;grid-template-columns:auto auto;justify-content:center;column-gap:.4375rem;row-gap:.1875rem;align-items:baseline}.g2 .my small{grid-column:2;text-align:right;font-size:.8125rem;font-weight:800;color:#A9C6F7;line-height:1.25rem}.g2>.my small{font-size:1rem}.g2 .my strong{min-height:1.25rem;text-align:right}.g2 .my b{line-height:1.25rem}.g2 .my strong{line-height:1.25rem}.nf{margin-left:.5rem;font-size:.8125rem;font-weight:800;color:#A9C6F7;white-space:nowrap}.g2 .mw b{line-height:1.25rem}.g2 .fx{margin-top:.1875rem;height:1.25rem}.g2 .add{margin-left:.625rem!important;white-space:nowrap}.g2 .sm-pic.tiny{width:1.125rem;height:1.125rem}
.stg{grid-template-columns:1fr 1.1fr 1fr!important}.wh{font-size:.75rem;font-weight:700;line-height:1.1;margin:.0625rem 0 .125rem;white-space:nowrap}.sd{padding-left:0;padding-right:0}.sd .nm5 b{letter-spacing:-.01em}.nm5{margin-top:.3125rem!important}.nn{white-space:nowrap}.nn small{flex:none}.g2 .nf{margin-left:.875rem}.g2 .my b,.g2 .my strong{min-width:0}.g2 .d5 .my{grid-template-columns:2.5rem 5.5rem}.g2 .d5 .my b{text-align:right}
.g4 section:first-child .sd.d1>strong{font-size:1.0938rem}
.rr.al{grid-template-columns:1.375rem 1.625rem minmax(0,1fr) 4rem 6.375rem!important}.rr.al>.tg{white-space:nowrap}
"""
port=8900+os.getpid()%90; shoot.serve('/tmp/rb',port)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    V=[('laptop-glass',1864,950,1,body)]
    for n,w,h,sc,body in V:
        pg=page.open_site(b,port,w,h,sc); pg.evaluate("v=>localStorage.setItem('stateHub.preferences',v)",json.dumps(PREFS)); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000); pg.evaluate(L)
        pg.evaluate("()=>document.querySelector('[data-page=state]')?.click()"); pg.clock.run_for(1200); pg.evaluate("()=>document.querySelector('[data-sub-page=results],[data-subpage=results]')?.click()"); pg.clock.run_for(1500); pg.evaluate(L); pg.clock.run_for(600); pg.add_style_tag(content=CSS)
        pg.evaluate("h=>{const s=document.querySelector('.state-results');const l=s.querySelector('.history-head img')?.src||'';s.className='sm dz';s.innerHTML=h.replace('LOGO',l)}",body); pg.wait_for_timeout(600); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/out/svs-prep-{n}.png',full_page=False)
        print(n,pg.evaluate("[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('.sm b,.sm strong,.sm small')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline').map(e=>e.textContent)]"))
