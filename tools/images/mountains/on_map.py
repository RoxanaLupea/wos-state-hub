import cv2, numpy as np, sys
GW=1190/115*np.sqrt(2); GH=GW*2576/1190
tex=cv2.imread('/home/claude/wos-state-hub/public/images/map/ice-field.webp')
at=lambda x,y: np.array([(x-y)*np.sqrt(.5), -(x+y)*.5])
k=286/np.sqrt(2); Wc,Hc=1500,1000
cen=at(624,564)
uu,vv=np.meshgrid(np.arange(Wc),np.arange(Hc))
ux=cen[0]+(uu-Wc/2)/k; uy=cen[1]+(vv-Hc/2)/k
mx=((ux%GW)/GW*1190).astype(np.float32); my=((uy%GH)/GH*2576).astype(np.float32)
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
