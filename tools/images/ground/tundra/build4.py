# The Tundra's dark patches as their own layer (her, 21 Dec 20:19): as many as the Icefield at its edge, thinning only
# towards Fertile Land, smaller going inwards. Game shapes (the layer's own traced shots) at three sizes, joined band to
# band and to the Icefield by graph cuts; thinned by dropping the thin parts first (level of the shapes' own blur).
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2,maxflow
old=load('/tmp/l5-ring7.svg'); src=load('/tmp/orig-layers/layer-5.svg')
t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
big=np.block([[src,src[:,::-1]],[src[::-1],src[::-1,::-1]]]).astype(np.uint8)   # 2400 square, mirrored
_c={}
def at_size(s,ox,oy):
  if s not in _c:
    b=cv2.resize(big,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    _c[s]=np.tile(b,(2,2)) if b.shape[0]<2400 else b
  b=_c[s]
  return b[oy:oy+1200,ox:ox+1200]>0  # resize of a 0/1 mask: kept where over half
def cut(a,b,a_where,b_where):
  # graph cut: a forced where a_where, b forced where b_where, the line goes where they agree
  diff=np.abs(a.astype(np.float32)-b)+0.02
  g=maxflow.Graph[float](); n=g.add_grid_nodes(diff.shape)
  rt=np.zeros_like(diff); rt[:,:-1]=diff[:,:-1]+diff[:,1:]; dn=np.zeros_like(diff); dn[:-1]=diff[:-1]+diff[1:]
  g.add_grid_edges(n,weights=rt,structure=np.array([[0,0,0],[0,0,1],[0,0,0]]),symmetric=True)
  g.add_grid_edges(n,weights=dn,structure=np.array([[0,0,0],[0,0,0],[0,1,0]]),symmetric=True)
  g.add_grid_tedges(n,np.where(a_where,1e9,0),np.where(b_where,1e9,0)); g.maxflow()
  return np.where(~g.get_grid_segments(n),a,b)
seed=int(sys.argv[1]) if len(sys.argv)>1 else 1; rng=np.random.default_rng(seed)
def pick(s,ref,band,span,tries=160):
  # the offset whose shapes agree most with ref across the band where they are joined
  best=None
  for ox,oy in rng.integers(0,span,(tries,2)):
    c=at_size(s,ox,oy); e=(c[band]!=ref[band]).mean()
    if best is None or e<best[0]: best=(e,c)
  return best[1]
A=pick(1.0,old,(reach>=300)&(reach<338),1100)
ang=np.degrees(np.arctan2(Y-600,X-600)); sect=((ang+180)//45).astype(int)
mid=(reach>=170)&(reach<278)
def pickB(tries=400):
  best=None
  for ox,oy in rng.integers(0,800,(tries,2)):
    c=at_size(0.85,ox,oy); band=(reach>=245)&(reach<278)
    dens=np.array([c[mid&(sect==k)].mean() for k in range(8)])
    e=(c[band]!=A[band]).mean()+2*dens.std()+abs(dens.mean()-0.47)
    if best is None or e<best[0]: best=(e,c,dens)
  print('sector dark',np.round(best[2]*100).astype(int)); return best[1]
B=pickB()
m=cut(B,A,reach<245,reach>=278)          # big on the outskirts
m=cut(m,old,reach<300,reach>=338)        # joined to the Icefield as it is
# thinning: the thin parts go first (blur level), more towards Fertile Land; nothing inside 150
f=cv2.GaussianBlur(m.astype(np.float32),(0,0),4)
aim=lambda r: np.interp(r,[150,165,200,250,300],[0.0,0.06,0.2,0.34,0.46])
thr=np.where(reach<150,1.5,0.0).astype(np.float32)
for r0 in range(150,330,6):
  ring=(reach>=r0)&(reach<r0+6); want=aim(r0+3)
  if r0>=300: break
  lo,hi=0.0,1.0
  for _ in range(18):
    mid=(lo+hi)/2; d=(m[ring]&(f[ring]>mid)).mean()
    lo,hi=(mid,hi) if d>want else (lo,mid)
  thr[ring]=mid
thr=cv2.GaussianBlur(thr,(0,0),6); thr[reach>=300]=0; thr[reach<150]=2
k=m.copy()
for flip in (False,True):
  mm=~k if flip else k
  n,l,st,_=cv2.connectedComponentsWithStats(mm.astype(np.uint8),connectivity=4)
  sm=np.zeros(n,bool); sm[1:]=st[1:,4]<(150 if not flip else 30); k=np.where(sm[l]&(reach<330),flip,k)

np.save(f'/tmp/tb/t{seed}.npy',k)
for r0 in (150,170,200,230,260,290,310,340,380): print(r0, round(k[(reach>=r0)&(reach<r0+10)].mean()*100))
