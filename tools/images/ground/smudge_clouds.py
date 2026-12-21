# Fertile Land's smudges as the game draws them (her shots 03-05): soft mauve-brown clouds fixed on the ground, about
# 15-35 tiles across, spread over the whole of Fertile Land, drawn from the same game shapes as the dark patches,
# softened. Made in tile space and laid onto the map's diamond, so they stay put and grow with the zoom.
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2
from PIL import Image
src=load('/tmp/orig-layers/layer-5.svg').astype(np.float32)
P=6                                   # picture pixels per tile while drawing
R=200                                 # half-size of the drawn square in tiles (Fertile is 150)
T=np.zeros((2*R*P,2*R*P),np.float32)
rng=np.random.default_rng(int(sys.argv[1]) if len(sys.argv)>1 else 4)
pts=[]
tries=0
while len(pts)<int(sys.argv[2] if len(sys.argv)>2 else 42) and tries<20000:
  tries+=1; x,y=rng.uniform(-135,135,2)
  if max(abs(x),abs(y))<42: continue                      # the castle
  if all(np.hypot(x-a,y-b)>44 for a,b in pts): pts.append((x,y))
for x,y in pts:
  size=rng.uniform(40,75)                                 # tiles across
  for _ in range(50):
    sx,sy=rng.integers(60,1140-60,2); w=src[sy-30:sy+30,sx-30:sx+30]
    if 0.35<w.mean()<0.7: break
  w=cv2.resize(w,(int(size*P),int(size*P)),interpolation=cv2.INTER_LINEAR)
  yy,xx=np.mgrid[0:w.shape[0],0:w.shape[1]]; c=(w.shape[0]-1)/2
  fall=np.exp(-2.8*(np.hypot(xx-c,yy-c)/c)**2)
  b=cv2.GaussianBlur(w*fall,(0,0),size*P*0.05)
  b=np.clip((b-0.08)/0.45,0,1)*rng.uniform(0.6,1.0)
  b=cv2.GaussianBlur(b,(0,0),size*P*0.02)
  px,py=int((x+R)*P-b.shape[1]/2),int((R-y)*P-b.shape[0]/2)
  T[py:py+b.shape[0],px:px+b.shape[1]]=np.maximum(T[py:py+b.shape[0],px:px+b.shape[1]],b)
# tile square -> the map's diamond (picture 2048 px for 304 tile widths, castle in the middle)
S=2048; k=S/304; c=S/2
# tile (dx,dy) -> picture (c+(dx-dy)*k/2, c-(dx+dy)*k/4); drawing pixel (u,v): dx=u/P-R, dy=R-v/P
M=np.array([[k/(2*P), k/(2*P), c-(R*k/2)-(R*k/2)+0],[-k/(4*P), k/(4*P), 0]],np.float32)
# exact: px = c + (u/P-R - (R-v/P))*k/2 = c + (u+v)/P*k/2 - R*k ; py = c - (u/P-R + R-v/P)*k/4 = c - (u-v)/P*k/4
M=np.array([[k/(2*P), k/(2*P), c-R*k],[-k/(4*P), k/(4*P), c]],np.float32)
A=cv2.warpAffine(T,M,(S,S),flags=cv2.INTER_LINEAR)
img=np.zeros((S,S,4),np.uint8); img[...,0]=168; img[...,1]=138; img[...,2]=140
img[...,3]=np.clip(A*0.67*255,0,255).astype(np.uint8)
Image.fromarray(img).save(sys.argv[3] if len(sys.argv)>3 else '/tmp/sm/ground.webp',quality=90)
bg=Image.new('RGBA',(S,S),(161,170,199,255)); bg.alpha_composite(Image.fromarray(img).point(lambda v:v))
v=np.array(bg)[...,:3][...,::-1].copy(); cv2.imwrite('/tmp/cmp/smp.jpg',cv2.resize(v,(1024,1024)))
print(len(pts),'smudges')
