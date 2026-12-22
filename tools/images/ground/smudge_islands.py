# Fertile Land's smudges (her, 22 Dec 04:57: "It's the oval shape, it's not ok"): each smudge is one whole island of the
# game's ground shapes (its own ragged outline, no oval), scaled to 20-65 tiles, softened a little, uneven strength,
# spread over all of Fertile Land. Drawn in tile space and laid onto the map's diamond, fixed on the ground.
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2
from PIL import Image
P=6; R=200
rng=np.random.default_rng(int(sys.argv[1])); N=int(sys.argv[2]); out=sys.argv[3]
isl=[]
for L in (5,4,3,2):
  s=load(f'/tmp/orig-layers/layer-{L}.svg').astype(np.uint8)
  n,l,st,_=cv2.connectedComponentsWithStats(s,connectivity=8)
  for i in range(1,n):
    x,y,w,h,a=st[i]
    if 150<a<5000 and x>1 and y>1 and x+w<1199 and y+h<1199 and 0.4<w/h<2.5 and a/(w*h)>0.3:
      isl.append((l[y:y+h,x:x+w]==i).astype(np.float32))
print(len(isl),'islands to draw from')
T=np.zeros((2*R*P,2*R*P),np.float32); pts=[]; tries=0
while len(pts)<N and tries<30000:
  tries+=1; x,y=rng.uniform(-168,168,2)
  if max(abs(x),abs(y))<40: continue
  if all(np.hypot(x-a,y-b)>30 for a,b in pts): pts.append((x,y))
for x,y in pts:
  p=isl[rng.integers(len(isl))]; p=np.rot90(p,rng.integers(4))
  if rng.random()<0.5: p=p[:, ::-1]
  size=rng.uniform(20,65); f=size*P/max(p.shape)
  b=cv2.resize(p,None,fx=f,fy=f,interpolation=cv2.INTER_AREA)
  b=np.pad(b,int(size*P*0.15)); b=cv2.GaussianBlur(b,(0,0),size*P*0.025)
  b=np.clip(b,0,1)*rng.uniform(0.5,1.0)
  px,py=int((x+R)*P-b.shape[1]/2),int((R-y)*P-b.shape[0]/2)
  T[py:py+b.shape[0],px:px+b.shape[1]]=np.maximum(T[py:py+b.shape[0],px:px+b.shape[1]],b)
S=2048; k=S/360; c=S/2
V=k/(2*np.sqrt(2))   # a tile is sqrt(2) wide to 1 high on the map (map-objects.ts TILE_WIDTH)
M=np.array([[k/(2*P), k/(2*P), c-R*k],[-V/P, V/P, c]],np.float32)
A=cv2.warpAffine(T,M,(S,S),flags=cv2.INTER_LINEAR)
img=np.zeros((S,S,4),np.uint8); img[...,0]=168; img[...,1]=138; img[...,2]=140; img[...,3]=np.clip(A*0.67*255,0,255).astype(np.uint8)
Image.fromarray(img).save(out,quality=90); print(len(pts),'smudges')
