import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2
old=load('/tmp/l5-ring4.svg'); src=load('/tmp/orig-layers/layer-5.svg')
t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
CX,CY,R=870,330,125
y0,y1,x0,x1=CY-R,CY+R,CX-R,min(1200,CX+R)
dist=np.hypot(X-CX,Y-CY)[y0:y1,x0:x1]; rr=reach[y0:y1,x0:x1]; o=old[y0:y1,x0:x1].astype(float)
rim=(dist>90)&(dist<R)
inner=(dist<95)&(rr<300)&(rr>=195)
res=[]
for rot in range(4):
  for fl in (0,1):
    s=np.rot90(src,rot); s=s[:, ::-1] if fl else s
    for sy in range(R,1200-R,15):
      for sx in range(R,1200-R,15):
        w=s[sy-R:sy+R,sx-R:sx+R][:, :x1-x0].astype(float)
        if w.shape!=o.shape: continue
        rimerr=np.abs(w-o)[rim].mean(); frac=w[inner].mean(); deep=w[(rr<185)&(dist<R)].mean()
        res.append((rimerr+abs(frac-0.45)*0.8+deep*2,rot,fl,sx,sy,rimerr,frac))
res.sort(); import json
json.dump([list(map(float,r)) for r in res[:12]],open('/tmp/ec/top.json','w'))
for r in res[:12]: print([round(v,3) for v in r])
