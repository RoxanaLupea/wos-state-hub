# The biggest empty spots in the Tundra each get one smaller whole game shape (as step 1, her 21 Dec 20:38).
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2
m=np.load(sys.argv[1]); N=int(sys.argv[3]); t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
P=list(np.load('/tmp/picked.npy',allow_pickle=True)); order=[2,4,5,9,6,3,10,0]
light=(~m)&(reach>=165)&(reach<300); d=cv2.distanceTransform(light.astype(np.uint8),cv2.DIST_L2,5); d[(reach>=290)|(reach<180)]=0
near=cv2.dilate(m.astype(np.uint8),np.ones((3,3)),iterations=6)>0
for j in range(N):
  y,x=np.unravel_index(d.argmax(),d.shape); r=d[y,x]
  if r<28: break
  p=np.rot90(P[order[j%len(order)]].astype(np.uint8),j)
  for f in (1.3,1.15,1.0,0.85,0.7):
    s=f*r/max(p.shape); q=cv2.resize(p*255,None,fx=s,fy=s,interpolation=cv2.INTER_LINEAR)>127
    h,w=q.shape; y0,x0=y-h//2,x-w//2
    if not (q&near[y0:y0+h,x0:x0+w]).any(): break
  m[y0:y0+h,x0:x0+w]|=q; print('shape at',x,y,'size',w,h)
  cv2.circle(d,(x,y),int(r*1.8),0,-1)
np.save(sys.argv[2],m)
