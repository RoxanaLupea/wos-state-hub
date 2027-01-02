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
def podium(R):
    top=R[0]['own']+(0 if R[0].get('alone') else R[0]['farm']); o=''
    for k in (1,0,2):
        p=R[k]; H=5.5; h=(p['own']+p['farm'])/top*H
        o+=f'<div class="sm-pod p{k+1} {side(p)}"><b class="nm">{e(p["n"])}</b><small class="tg">{p["t"]} #{p["s"]}</small>{pic(p)}<div class="col" style="height:{h:.2f}rem">'+(f'<s style="height:{p["farm"]/(p["own"]+p["farm"])*100:.1f}%"></s>' if p['farm'] else '')+f'<em>{k+1}</em></div><strong>{p["own"]:,}</strong>{farms(p)}</div>'
    return f'<div class="sm-podium">{o}</div>'
def rows(R,me=None):
    top=R[0]['own']+(0 if R[0].get('alone') else R[0]['farm']); o=''
    for k,p in enumerate(R[3:],4):
        o+=f'<div class="sm-row {side(p)}{" me" if p["n"]==me else ""}"><span class="rk">{k}</span>{pic(p)}<span class="wh"><b>{e(p["n"])}</b><small class="tg">{p["t"]} #{p["s"]}</small></span><span class="nr"><strong>{p["own"]:,}</strong>{farms(p)}</span>{bar(p,top)}</div>'
    return o
def hero(d,wide=False):
    sg=lambda x:"+" if x>0 else "−"; lo=lambda x:f'<span class="f">{x}</span>'
    def two(full,short): return f'<span class="f">{full}</span><span class="h">{short}</span>'
    def num(x): return two(f'{x:,}',f'{x/1e9:.2f}B')
    def gap(x): return two(f'{sg(x)}{abs(x):,}',f'{sg(x)}{abs(x)/1e6:.0f}M')
    a,b=ST[0]
    o=f'<button class="sm-score {"on" if d==0 else ""} {"won" if a>b else "lost"}"><span class="svs-totals"><strong class="{"led" if a>b else ""}">{a:,}</strong><strong class="{"led" if b>a else ""}">{b:,}</strong></span><span class="svs-split total" style="--share:{a/(a+b)*100:.1f}"></span><small>{sg(a-b)}{abs(a-b):,}</small></button><div class="sm-days">'
    for k in range(1,6):
        x,y=ST[k]; o+=f'<button class="{"on" if k==d else ""} {"won" if x>y else "lost"}"><b>{RO[k]}{"<i class=live></i>" if k==5 else ""}</b><span class="pts"><em class="{"led" if x>y else ""}">{num(x)}</em><em class="{"led" if y>x else ""}">{num(y)}</em></span><span class="mini" style="--s:{x/(x+y)*100:.1f}%"></span><small>{gap(x-y)}</small></button>'
    return o+f'</div>'+(f'<div class="sm-dayname">{DAY[d]}</div>' if d else '')
ROX={1:(38689125,55439144),2:(1435247,17936787),3:(18257592,11863433),4:(67005985,16380892),5:(6402370,7771496)}
def me(d,wf):
    own,farm=(131790319,142176564) if d==0 else ROX[d]; rk={0:21,4:13}[d]; mx=max(a+b for a,b in ROX.values())
    cols=''.join(f'<span class="{"on" if k==d or d==0 else ""}"><i style="height:{(a+b)/mx*100:.0f}%"><s style="height:{b/(a+b)*100:.0f}%"></s></i>{RO[k]}</span>' for k,(a,b) in ROX.items())
    return f'''<section class="sm-me"><div class="who">{pic(dict(n='M',av='rox'),'big')}<div><b class="nm">Mistress Rox</b><span class="big">#{rk}</span></div></div><div class="cols">{cols}</div>
<div class="mine"><strong>{own:,}</strong><small class="sm-farm">farms <b>{farm:,}</b></small></div><div class="fx">{''.join(pic(dict(n=f,av=f),'tiny') for f in foxes)}<button class="add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Add farm</button></div></section>'''
def ctl(tab,wf,scope='All',tabs=True):
    return f'<div class="sm-ctl">'+(f'<div class="tabs"><span class="{"on" if tab=="p" else ""}">Players</span><span class="{"on" if tab=="a" else ""}">Alliances</span></div>' if tabs else '')+f'<div class="sc">'+''.join(f'<span class="{"on" if s==scope else ""}">{s}</span>' for s in ('All','#1458','DVL'))+f'</div><label class="sw {"on" if wf else ""}">{"With farms" if tab=="p" else "With academy"}<i><i></i></i></label></div>'
CSS=open('/tmp/out/sm4.css').read()
def head(): return '<div class="sm-head"><img src="LOGO"><h2><em>#1458</em> vs <u>#1550</u></h2><small>SvS Preparation · Sat 2 Jan</small></div>'
def phone_(d,tab,wf,R): return head()+hero(d)+me(d,wf)+ctl(tab,wf)+f'<div class="{"al" if tab=="a" else ""}">{podium(R)}<div class="sm-list">{rows(R,"Mistress Rox")}</div></div>'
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
for d in T:
    for p in T[d]: p.update(farm=0,nf=0,fa=(),alone=True)
def laptop():
    day=[dict(p) for p in T[5]]
    L=rows(OWN[:25],"Mistress Rox"); D=rows(day)
    hd=lambda t,sub="":f'<div class="ct"><b>{t}</b><small>{sub}</small></div>'
    return f'<div class="c1">{head()}{hero(5).replace("sm-score  lost","sm-score lost on").replace("sm-score ","sm-score on ",1)}</div><div class="c4">{me(0,1)}</div><div class="c2"><h3>Players</h3>{ctl("p",0,tabs=False)}<div class="lft">{hd("Total")}{podium(OWN)}<div class="sm-list">{L}</div></div><div class="rgt">{hd("Day V","Power Boost")}{podium(day)}<div class="sm-list">{D}</div></div></div><div class="c3"><h3>Alliances</h3>{ctl("a",1,tabs=False)}<div class="ct"><b>Total</b><b class="off">Day V</b></div>{podium(B)}<div class="sm-list">{rows(B)}</div></div>'
port=8900+os.getpid()%90; shoot.serve('/tmp/rb',port)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    V=[('laptop-total-and-day',1864,950,1,laptop())]
    for n,w,h,sc,body in V:
        pg=page.open_site(b,port,w,h,sc); pg.evaluate("v=>localStorage.setItem('stateHub.preferences',v)",json.dumps(PREFS)); pg.reload(); pg.clock.run_for(3000); pg.wait_for_selector('.calendar-panel'); pg.clock.run_for(2000); pg.evaluate(L)
        pg.evaluate("()=>document.querySelector('[data-page=state]')?.click()"); pg.clock.run_for(1200); pg.evaluate("()=>document.querySelector('[data-sub-page=results],[data-subpage=results]')?.click()"); pg.clock.run_for(1500); pg.evaluate(L); pg.clock.run_for(600); pg.add_style_tag(content=CSS)
        pg.evaluate("h=>{const s=document.querySelector('.state-results');const l=s.querySelector('.history-head img')?.src||'';s.className='sm';s.innerHTML=h.replace('LOGO',l)}",body); pg.wait_for_timeout(600); pg.clock.run_for(300)
        pg.screenshot(path=f'/tmp/out/svs-prep-{n}.png',full_page=True)
        print(n,pg.evaluate("[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('.sm b,.sm strong,.sm small')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline').map(e=>e.textContent)]"))
