# Step 2 (layer 4): the game's layer-4 shapes a little bigger (her, 21 Dec 20:49), laid so the Tundra gets as much as
# the Icefield on every side, worn only near Fertile Land; the grey area by the castle keeps its shapes.
import sys; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2
SCALE=float(sys.argv[1]); out=sys.argv[2]; seed=int(sys.argv[3])
src=load('/tmp/orig-layers/layer-4.svg').astype(np.uint8)
big=np.tile(src,(2,2))
big=cv2.resize(big*255,None,fx=SCALE,fy=SCALE,interpolation=cv2.INTER_LINEAR)>127
t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
ang=np.degrees(np.arctan2(Y-600,X-600)); sect=((ang+180)//45).astype(int)
mid=(reach>=190)&(reach<300); ice=reach>=320
rng=np.random.default_rng(seed); best=None
for ox,oy in rng.integers(0,big.shape[0]//2-1200+1200,(500,2)):
  c=big[oy:oy+1200,ox:ox+1200]
  d=np.array([c[mid&(sect==k)].mean() for k in range(8)]); di=c[ice].mean()
  e=d.std()+abs(d.mean()-di)+0.5*max(0,0.24-di)
  if best is None or e<best[0]: best=(e,c,d,di)
_,m,d,di=best; print('Tundra sides',np.round(d*100).astype(int),'Icefield',round(di*100))
np.save(out,m)
