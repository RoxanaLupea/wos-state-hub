# Replaces a region she marked with the game's own ground that is light there and meets the layer round it, joined by
# a graph cut (no straight or round cut).
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2,maxflow
old=np.load(sys.argv[1]); hull=np.load(sys.argv[2]); out_npy=sys.argv[3]
src=load('/tmp/orig-layers/layer-5.svg')
ys,xs=np.nonzero(hull); y0,y1,x0,x1=ys.min()-35,ys.max()+35,xs.min()-35,xs.max()+35
o=old[y0:y1,x0:x1]; h=hull[y0:y1,x0:x1]
dist=cv2.distanceTransform((~h).astype(np.uint8),cv2.DIST_L2,5)
rim=dist>28; H,W=o.shape; best=[]
for rot in range(4):
  for fl in (0,1):
    s=np.rot90(src,rot); s=s[:, ::-1] if fl else s
    for sy in range(0,1200-H,6):
      for sx in range(0,1200-W,6):
        w=s[sy:sy+H,sx:sx+W]
        best.append((np.abs(w.astype(float)-o)[rim].mean()+2*w[h].mean(),rot,fl,sx,sy))
best.sort(); print(best[:3])
_,rot,fl,sx,sy=best[0]; s=np.rot90(src,rot); s=s[:, ::-1] if fl else s; w=s[sy:sy+H,sx:sx+W]
diff=np.abs(w.astype(float)-o)+0.02
g=maxflow.Graph[float](); n=g.add_grid_nodes(diff.shape)
rt=np.zeros_like(diff); rt[:,:-1]=diff[:,:-1]+diff[:,1:]; dn=np.zeros_like(diff); dn[:-1]=diff[:-1]+diff[1:]
g.add_grid_edges(n,weights=rt,structure=np.array([[0,0,0],[0,0,1],[0,0,0]]),symmetric=True)
g.add_grid_edges(n,weights=dn,structure=np.array([[0,0,0],[0,0,0],[0,1,0]]),symmetric=True)
g.add_grid_tedges(n,np.where(h,1e9,0),np.where(dist>32,1e9,0)); g.maxflow()
new=~g.get_grid_segments(n); m=old.copy(); m[y0:y1,x0:x1]=np.where(new,w,o)
np.save(out_npy,m); print('dark in the circle before',int(o[h].sum()),'now',int(m[y0:y1,x0:x1][h].sum()))
