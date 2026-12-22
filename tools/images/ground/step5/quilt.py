# Step 5 (layer 1, closest): step 1's ground at 0.14 its size. So small a size would repeat one picture every 168 tiles,
# so blocks of the game's traced layers (5, 4, 3, 6 each different), turned and flipped at random, are joined by
# graph cuts where they overlap (no straight seams).
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2,maxflow
SCALE=float(sys.argv[1]); out=sys.argv[2]; rng=np.random.default_rng(int(sys.argv[3]))
srcs=[]
for L in (5,):
  s=load(f'/tmp/orig-layers/layer-{L}.svg').astype(np.uint8)*255
  srcs.append(cv2.resize(s,None,fx=SCALE,fy=SCALE,interpolation=cv2.INTER_AREA)>127)
B=64; O=18; step=B-O
m=np.zeros((1200+B,1200+B),bool); done=np.zeros_like(m)
def cut(a,b,fa,fb):
  diff=np.abs(a.astype(np.float32)-b)+0.02
  g=maxflow.Graph[float](); n=g.add_grid_nodes(diff.shape)
  rt=np.zeros_like(diff); rt[:,:-1]=diff[:,:-1]+diff[:,1:]; dn=np.zeros_like(diff); dn[:-1]=diff[:-1]+diff[1:]
  g.add_grid_edges(n,weights=rt,structure=np.array([[0,0,0],[0,0,1],[0,0,0]]),symmetric=True)
  g.add_grid_edges(n,weights=dn,structure=np.array([[0,0,0],[0,0,0],[0,1,0]]),symmetric=True)
  g.add_grid_tedges(n,np.where(fa,1e9,0),np.where(fb,1e9,0)); g.maxflow()
  return np.where(~g.get_grid_segments(n),a,b)
for y in range(0,1200,step):
  for x in range(0,1200,step):
    best=None
    for _ in range(40):
      s=srcs[rng.integers(len(srcs))]; s=np.rot90(s,rng.integers(4)); 
      oy,ox=rng.integers(0,s.shape[0]-B,2); c=s[oy:oy+B,ox:ox+B]
      have=done[y:y+B,x:x+B]; e=(c[have]!=m[y:y+B,x:x+B][have]).mean() if have.any() else 0
      e+=abs(c.mean()-0.46)*0.3
      if best is None or e<best[0]: best=(e,c)
    c=best[1]; have=done[y:y+B,x:x+B]
    if have.any():
      old=m[y:y+B,x:x+B]; fb=have.copy()
      # inside the overlap the old is forced only at the far edge; the new block's own part is forced new
      ii,jj=np.mgrid[0:B,0:B]; fa=~have
      fb=have&(((ii<2)&(y>0))|((jj<2)&(x>0)))
      c=cut(c,old,fa,fb)
    m[y:y+B,x:x+B]=c; done[y:y+B,x:x+B]=True
np.save(out,m[:1200,:1200]); print('block',B,'overlap',O,'dark',round(m[:1200,:1200].mean()*100))
