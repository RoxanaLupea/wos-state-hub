# on_map.py PICTURE CORNERS.npy X0 Y0 N TILE_PX OUT [ground.webp] : the picture on our castle ground, block X0..X0+N-1
import cv2, numpy as np, sys
pic,cp,X0,Y0,N,TP,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5],float(sys.argv[6]),sys.argv[7]
NW,NH=(int(v) for v in (N.split('x') if 'x' in N else (N,N)))
tex=cv2.imread(sys.argv[8] if len(sys.argv)>8 else '/tmp/m4/castle-ground.webp'); TH,TW=tex.shape[:2]
GW=GH=30*np.sqrt(2)
if 'ice-field' in (sys.argv[8] if len(sys.argv)>8 else ''): GW=1190/115*np.sqrt(2); GH=GW*TH/TW
at=lambda x,y: np.array([(x-y)*np.sqrt(.5), -(x+y)*.5])
k=TP/np.sqrt(2); Wc,Hc=1500,1000
cen=at(X0+NW/2,Y0+NH/2)
uu,vv=np.meshgrid(np.arange(Wc),np.arange(Hc))
ux=cen[0]+(uu-Wc/2)/k; uy=cen[1]+(vv-Hc/2)/k
scene=cv2.remap(tex,((ux%GW)/GW*TW).astype(np.float32),((uy%GH)/GH*TH).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype(np.float32)
toc=lambda p:(p-cen)*k+[Wc/2,Hc/2]
rgba=cv2.imread(pic,cv2.IMREAD_UNCHANGED).astype(np.float32); c=np.load(cp).astype(np.float32)
dst=np.float32([toc(at(X0,Y0)),toc(at(X0+NW,Y0)),toc(at(X0+NW,Y0+NH))])
w=cv2.warpAffine(rgba,cv2.getAffineTransform(c[:3],dst),(Wc,Hc),borderValue=(0,0,0,0)); a=w[...,3:]/255.
cv2.imwrite(out,(scene*(1-a)+w[...,:3]*a).astype(np.uint8))
