import re,sys,numpy as np,cv2
from skimage import measure
m=np.load(sys.argv[1]); text=open('/tmp/l5-ring4.svg').read(); d=re.search(r' d="([^"]*)"',text).group(1)
SC=4; big=cv2.resize(cv2.GaussianBlur(m.astype(np.float32),(0,0),float(sys.argv[3]) if len(sys.argv)>3 else 0.6),(1200*SC,1200*SC),interpolation=cv2.INTER_LINEAR)>0.5
found,_=cv2.findContours(big.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); paths=[]
for c in found:
  if len(c)<4: continue
  p=(c[:,0,:].astype(float)+0.5)/SC; p=measure.approximate_polygon(np.vstack([p,p[:1]]),tolerance=0.08)
  if len(p)>=4: paths.append('M'+'L'.join(f'{a:.2f} {b:.2f}' for a,b in p[:-1])+'Z')
open(sys.argv[2],'w').write(text.replace(d,''.join(paths))); print(len(paths),'outlines')
