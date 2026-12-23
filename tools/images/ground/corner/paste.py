import sys,json; sys.path.insert(0,'/tmp'); from l5mask import load; import numpy as np,cv2,maxflow
old=load('/tmp/l5-ring4.svg'); src=load('/tmp/orig-layers/layer-5.svg')
t=np.arange(1200)+.5; X,Y=np.meshgrid(t,t); reach=np.maximum(abs(X-600),abs(Y-600))
CX,CY,R=870,330,125
def paste(rot,fl,sx,sy):
  s=np.rot90(src,rot); s=s[:, ::-1] if fl else s
  y0,y1,x0,x1=CY-R,CY+R,CX-R,min(1200,CX+R)
  w=s[sy-R:sy+R,sx-R:sx+R][:, :x1-x0]; o=old[y0:y1,x0:x1]
  dist=np.hypot(X-CX,Y-CY)[y0:y1,x0:x1]; rr=reach[y0:y1,x0:x1]
  diff=np.abs(w.astype(float)-o)+0.02
  g=maxflow.Graph[float](); n=g.add_grid_nodes(diff.shape)
  rt=np.zeros_like(diff); rt[:,:-1]=diff[:,:-1]+diff[:,1:]; dn=np.zeros_like(diff); dn[:-1]=diff[:-1]+diff[1:]
  g.add_grid_edges(n,weights=rt,structure=np.array([[0,0,0],[0,0,1],[0,0,0]]),symmetric=True)
  g.add_grid_edges(n,weights=dn,structure=np.array([[0,0,0],[0,0,0],[0,1,0]]),symmetric=True)
  g.add_grid_tedges(n,np.where((dist<75),1e9,0),np.where((dist>=R-3)|(rr<170),1e9,0)); g.maxflow()
  new=~g.get_grid_segments(n); out=old.copy(); out[y0:y1,x0:x1]=np.where(new,w,o); return out
if __name__=='__main__':
  top=json.load(open('/tmp/ec/top.json'))[:6]; ims=[]
  for k,r in enumerate(top):
    m=paste(*map(int,r[1:5])); np.save(f'/tmp/ec/c{k}.npy',m)
    v=cv2.cvtColor(np.where(m,70,235).astype(np.uint8),cv2.COLOR_GRAY2BGR); cv2.rectangle(v,(300,300),(899,899),(0,160,0),1); cv2.circle(v,(CX,CY),R,(0,0,255),1)
    v=v[150:450,750:1050].copy(); cv2.putText(v,str(k),(5,25),0,0.8,(255,0,0),2); ims.append(v)
  cv2.imwrite('/tmp/cmp/ec.png',np.vstack([np.hstack(ims[:3]),np.hstack(ims[3:])]))
