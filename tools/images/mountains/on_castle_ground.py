import cv2, numpy as np, sys
GW=GH=30*np.sqrt(2)
tex=cv2.imread('/tmp/m4/castle-ground.webp')
TH,TW=tex.shape[:2]
at=lambda x,y: np.array([(x-y)*np.sqrt(.5), -(x+y)*.5])
k=286/np.sqrt(2); Wc,Hc=1500,1000
cen=at(624,564)
uu,vv=np.meshgrid(np.arange(Wc),np.arange(Hc))
ux=cen[0]+(uu-Wc/2)/k; uy=cen[1]+(vv-Hc/2)/k
mx=((ux%GW)/GW*TW).astype(np.float32); my=((uy%GH)/GH*TH).astype(np.float32)
scene=cv2.remap(tex,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP).astype(np.float32)
toc=lambda p: (p-cen)*k+[Wc/2,Hc/2]
rgba=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED).astype(np.float32)
c=np.load('cornerpts.npy').astype(np.float32)   # crop corners: (621.5,561.5),(625.5,561.5),(625.5,565.5),(621.5,565.5) as tile centres -> block edges
dst=np.float32([toc(at(622,562)),toc(at(626,562)),toc(at(626,566))])
M=cv2.getAffineTransform(c[:3],dst)
warp=cv2.warpAffine(rgba,M,(Wc,Hc),flags=cv2.INTER_LINEAR,borderValue=(0,0,0,0))
a=warp[...,3:4]/255.
out=scene*(1-a)+warp[...,:3]*a
cv2.imwrite(sys.argv[2],out.astype(np.uint8))
