import numpy as np,cv2
from skimage import measure
def straight_runs(m,minlen=10):
  found,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); segs=[]
  for c in found:
    p=c[:,0,:].astype(float)
    if len(p)<8: continue
    q=measure.approximate_polygon(np.vstack([p,p[:1]]),tolerance=0.7)
    for a,b in zip(q[:-1],q[1:]):
      L=np.hypot(*(b-a))
      if L>=minlen and not (a[0] in (0,1199) or a[1] in (0,1199)): segs.append((a,b,L))
  return segs
if __name__=='__main__':
  m=np.load('/tmp/ec/c0.npy'); s=straight_runs(m)
  t=np.arange(1200)+.5
  for a,b,L in sorted(s,key=lambda z:-z[2]):
    mid=(a+b)/2; r=max(abs(mid[0]-600),abs(mid[1]-600))
    print(a.astype(int),b.astype(int),int(L),'reach',int(r))
