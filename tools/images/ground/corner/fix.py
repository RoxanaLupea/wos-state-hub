import sys; sys.path.insert(0,'/tmp/ec'); import numpy as np,cv2
from straight import straight_runs
m=np.load(sys.argv[1] if len(sys.argv)>1 else '/tmp/ec/c0.npy'); t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
# leftovers: loose pieces inside the Tundra
n,l,st,cen=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8)
for i in range(1,n):
  if st[i,4]<400 and max(abs(cen[i][0]-600),abs(cen[i][1]-600))<300: m[l==i]=False; print('removed piece at',cen[i].astype(int),st[i,4])
# straight runs (axis-aligned, inside the reworked ring) get a natural edge
rng=np.random.default_rng(7); noise=np.zeros((1200,1200),np.float32)
for s,a in [(24,1.0),(10,0.6),(4,0.35)]:
  g=cv2.GaussianBlur(rng.standard_normal((1200,1200)).astype(np.float32),(0,0),s); noise+=a*g/g.std()
noise/=noise.std()
for it in range(3):
  segs=[(a,b,L) for a,b,L in straight_runs(m,12) if (abs(a[0]-b[0])<2 or abs(a[1]-b[1])<2) and max(abs((a[0]+b[0])/2-600),abs((a[1]+b[1])/2-600))<345]
  print('pass',it,'straight runs',len(segs))
  if not segs: break
  reg=np.zeros((1200,1200),np.uint8)
  for a,b,L in segs: cv2.line(reg,tuple(map(int,a)),tuple(map(int,b)),255,2)
  w=cv2.GaussianBlur(cv2.dilate(reg,np.ones((3,3)),iterations=14).astype(np.float32)/255,(0,0),4)
  f=cv2.GaussianBlur(m.astype(np.float32),(0,0),3)+0.30*noise*np.clip(w*1.5,0,1)
  m=np.where(w>0.05,f>0.5,m)
# crumbs and pinholes in the Tundra
for flip in (False,True):
  mm=~m if flip else m
  n,l,st,_=cv2.connectedComponentsWithStats(mm.astype(np.uint8),connectivity=4)
  sm=np.zeros(n,bool); sm[1:]=st[1:,4]<40
  m=np.where(sm[l]&(reach<345),flip,m)
np.save('/tmp/ec/fixed.npy',m)
v=cv2.cvtColor(np.where(m,70,235).astype(np.uint8),cv2.COLOR_GRAY2BGR); cv2.rectangle(v,(300,300),(899,899),(0,160,0),2)
for x,y,nm in [(800,597,'S4'),(597,400,'S3'),(400,597,'S2'),(597,800,'S1')]: cv2.putText(v,nm,(x,y),0,0.8,(0,0,255),2)
cv2.imwrite('/tmp/cmp/fixed.png',cv2.resize(v[150:1050,150:1050],(800,800),interpolation=cv2.INTER_AREA))
