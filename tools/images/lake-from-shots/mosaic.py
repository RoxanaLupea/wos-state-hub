# One picture of the whole second lake, built only from real game pixels:
# each spot is taken from the shots where it is NOT under the red selection.
import json, numpy as np, cv2
exec(open('uimask.py').read())
D=json.load(open('detect.json')); P={int(k):v for k,v in json.load(open('lake2_positions.json')).items()}
S=1.02; A,B=275*S,194.5*S
UI=ui_mask(2340,1080); Y,X=np.mgrid[0:2340,0:1080].astype(np.float32)
OFF=json.load(open('lake2_offsets.json'))
pos={k:((u-v)*A,-(u+v)*B) for k,(u,v) in P.items()}
minx=min(p[0] for p in pos.values())-900; miny=min(p[1] for p in pos.values())-1400
W=int(max(p[0] for p in pos.values())-minx+900); H=int(max(p[1] for p in pos.values())-miny+1400)
shots={}
for k in sorted(P):
    d=D[k]; cx,cy=d['cx'],d['cy']
    raw=cv2.imread(f"/mnt/user-data/uploads/{d['file']}-image.png")[:2340,:1080]
    r,b=raw[...,2].astype(int),raw[...,0].astype(int)
    ur=np.abs(X-cx)/A+np.abs(Y-cy)/B
    ok=UI & (ur>1.12) & (r<b-4)                      # not red, not a button
    ok=cv2.erode(ok.astype(np.uint8),np.ones((9,9),np.uint8))
    w=np.minimum(cv2.distanceTransform(ok,cv2.DIST_L2,5),80)/80
    shots[k]=[raw.astype(np.float32),w,int(round(OFF[str(k)][0]-minx)),int(round(OFF[str(k)][1]-miny))]
def build(skip=None):
    acc=np.zeros((H,W,3),np.float32); ws=np.zeros((H,W),np.float32)
    for k,(raw,w,ox,oy) in shots.items():
        if k==skip: continue
        acc[oy:oy+2340,ox:ox+1080]+=raw*w[...,None]; ws[oy:oy+2340,ox:ox+1080]+=w
    return acc,ws
acc,ws=build()
# second look: pixels that disagree with the others (a passing march, a timer, red glow) count less
mean=acc/np.maximum(ws,1e-6)[...,None]
acc2=np.zeros_like(acc); ws2=np.zeros_like(ws)
for k,(raw,w,ox,oy) in shots.items():
    diff=np.abs(raw-mean[oy:oy+2340,ox:ox+1080]).max(axis=2)
    w2=w*np.exp(-(diff/22)**2)
    acc2[oy:oy+2340,ox:ox+1080]+=raw*w2[...,None]; ws2[oy:oy+2340,ox:ox+1080]+=w2
acc,ws=np.where((ws2>0.05)[...,None],acc2,acc),np.where(ws2>0.05,ws2,ws)
# where no shot shows a spot without red, use that tile's own untinted pixels
fa=np.zeros((H,W,3),np.float32); fw=np.zeros((H,W),np.float32)
for k,(raw,w,ox,oy) in shots.items():
    d=D[k]; clean=cv2.imread(f"s{k:02d}_clean_full.png")[:2340,:1080].astype(np.float32)
    ok=(UI&((np.abs(X-d['cx'])/A+np.abs(Y-d['cy'])/B)<0.93)).astype(np.uint8)
    w2=np.minimum(cv2.distanceTransform(ok,cv2.DIST_L2,5),30)/30
    fa[oy:oy+2340,ox:ox+1080]+=clean*w2[...,None]; fw[oy:oy+2340,ox:ox+1080]+=w2
img=(acc/np.maximum(ws,1e-6)[...,None])
fill=(fa/np.maximum(fw,1e-6)[...,None])
mix=np.clip(ws/0.15,0,1)[...,None]
img=(img*mix+fill*(1-mix)).clip(0,255).astype(np.uint8); # still empty: take it from her full picture of the lake (shot 98)
G=json.load(open('lake2_grid.json')); ov=cv2.imread(f"/mnt/user-data/uploads/{D[98]['file']}-image.png")
f=0.395; ocx,ocy=D[98]['cx'],D[98]['cy']
eu,ev=np.array(G['eu']),np.array(G['ev']); c0=np.array(G['c0'])-[minx,miny]
# mosaic point = c0 + Lmat @ lattice ; overview point = (ocx,ocy) + f*(275,194.5 grid) @ lattice
Lm=np.column_stack([eu,ev]); Lo=f*np.array([[275.,-275.],[-194.5,-194.5]])
T=Lo@np.linalg.inv(Lm)                      # mosaic offset -> overview offset
Mo=np.hstack([T,(np.array([ocx,ocy])-T@c0)[:,None]]).astype(np.float32)
big=cv2.warpAffine(ov,Mo,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
empty=(ws<1e-6)&(fw<1e-6)
img[empty]=big[empty]
cv2.imwrite('overview_on_mosaic.png',big)
cv2.imwrite('mosaic2.png',img)
json.dump({'minx':minx,'miny':miny,'A':A,'B':B,'shift':{k:[v[2],v[3]] for k,v in shots.items()}},open('mosaic2.json','w'))
