import sys; sys.path.insert(0,'/tmp/ec'); import numpy as np,cv2
from straight import straight_runs
m=np.load(sys.argv[1]); t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
# small holes inside shapes in the Tundra (round ones from the shrunk shots) are filled
n,l,st,_=cv2.connectedComponentsWithStats((~m).astype(np.uint8),connectivity=4)
sm=np.zeros(n,bool); sm[1:]=st[1:,4]<250; m=np.where(sm[l]&(reach<335)&(reach>150),True,m)
rng=np.random.default_rng(7); noise=np.zeros((1200,1200),np.float32)
for s,a in [(24,1.0),(10,0.6),(4,0.35)]:
  g=cv2.GaussianBlur(rng.standard_normal((1200,1200)).astype(np.float32),(0,0),s); noise+=a*g/g.std()
noise/=noise.std()
for it in range(4):
  segs=[(a,b,L) for a,b,L in straight_runs(m,12) if (abs(a[0]-b[0])<2 or abs(a[1]-b[1])<2) and max(abs((a[0]+b[0])/2-600),abs((a[1]+b[1])/2-600))<350]
  print('pass',it,len(segs))
  if not segs: break
  reg=np.zeros((1200,1200),np.uint8)
  for a,b,L in segs: cv2.line(reg,tuple(map(int,a)),tuple(map(int,b)),255,2)
  w=cv2.GaussianBlur(cv2.dilate(reg,np.ones((3,3)),iterations=14).astype(np.float32)/255,(0,0),4)
  f=cv2.GaussianBlur(m.astype(np.float32),(0,0),3)+0.35*noise*np.clip(w*1.5,0,1)
  m=np.where(w>0.05,f>0.5,m)
for flip in (False,True):
  mm=~m if flip else m
  n,l,st,_=cv2.connectedComponentsWithStats(mm.astype(np.uint8),connectivity=4)
  sm=np.zeros(n,bool); sm[1:]=st[1:,4]<(25 if not flip else 40); m=np.where(sm[l]&(reach<345),flip,m)
m[reach<150]=False
np.save(sys.argv[2],m)
for r0 in (150,170,200,230,260,290,310): print(r0, round(m[(reach>=r0)&(reach<r0+10)].mean()*100))
