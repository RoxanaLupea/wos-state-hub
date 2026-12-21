# Tundra thinning by wearing each shape from its own edges (keeps the ragged outline), more towards Fertile Land and
# unevenly (a broad noise), then pieces under 150 square tiles go. Holes stay.
import sys,numpy as np,cv2
m=np.load(sys.argv[1]); out=sys.argv[2]; amt=float(sys.argv[3]); seed=int(sys.argv[4])
t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
S=4; big=cv2.resize(m.astype(np.uint8),(4800,4800),interpolation=cv2.INTER_NEAREST)
depth=cv2.resize(cv2.distanceTransform(big,cv2.DIST_L2,5)/S,(1200,1200),interpolation=cv2.INTER_AREA)
rng=np.random.default_rng(seed)
z=cv2.GaussianBlur(rng.standard_normal((1200,1200)).astype(np.float32),(0,0),30); z/=z.std()
w=np.clip((205-reach)/(205-150),0,1)**1.2*amt*np.clip(1+0.45*z,0.3,1.8)
k=(m&(depth>w)&(reach>=150))|(m&(reach<60))
n,l,st,_=cv2.connectedComponentsWithStats(k.astype(np.uint8),connectivity=8)
sm=np.zeros(n,bool); sm[1:]=st[1:,4]<150; k=np.where(sm[l]&(reach<330)&(reach>=60),False,k)
np.save(out,k); print(amt,seed,[round(k[(reach>=r)&(reach<r+10)].mean()*100) for r in (150,170,200,230,260,290)])
