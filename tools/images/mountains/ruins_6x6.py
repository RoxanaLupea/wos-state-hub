# The 6x6 ruins mountain (her 22 Dec 15:59, shot 08 at X:574 Y:583, screenshots map/2026-12-22-castle-area-and-ruins-mountain).
# Same method as the 4x4 (mountain_4x4_soft.py): the whole tile diamond in the game's real colours, nothing inside cut,
# a 20 px fade past its edge, the plain ground inside fading towards the edge so no line shows on our ground.
# The shot is centred on X:574 Y:583 (as her searched shots are: the screen middle, 540,1170). A tile steps
# (+88,-62) on screen for +1 x and (-88,-62) for +1 y; the mountain's tiles are 570-575, 579-584.
import cv2, numpy as np
S='/home/claude/wos-screenshots/map/2026-12-22-castle-area-and-ruins-mountain/08.png'
I=cv2.imread(S).astype(np.float32); H,W=I.shape[:2]
ex=np.array([88.,-62.]); ey=np.array([-88.,-62.]); P=np.array([540.,1170.])
pos=lambda x,y: P+(x-574)*ex+(y-583)*ey
corners=np.array([pos(569.5,578.5),pos(575.5,578.5),pos(575.5,584.5),pos(569.5,584.5)])
print('corners',corners.round())
dia=np.zeros((H,W),np.uint8); cv2.fillPoly(dia,[corners.astype(np.int32)],255,cv2.LINE_AA); dia=(dia>127).astype(np.uint8)
FADE=20; LIGHT_FADE=110
out=cv2.distanceTransform(1-dia,cv2.DIST_L2,5); alpha=np.clip(1-out/FADE,0,1)**1.5
L=I.mean(2); rb=cv2.GaussianBlur(I[...,2]-I[...,0],(0,0),1.5)
mu=cv2.blur(L,(5,5)); sd=np.sqrt(np.maximum(cv2.blur(L*L,(5,5))-mu*mu,0))
# wreckage: dark or textured or brownish; the ground around it is smooth
wreck=((L<70)|(sd>9)|(rb>4)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(wreck,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),8)
wreck=np.isin(lab,[i for i in range(1,n) if st[i,4]>=60]).astype(np.float32)
solid=cv2.GaussianBlur(wreck,(0,0),1.2)
# the ruin ground (L about 74-81) stays; the game's own snow and dark patches (L 96 and 122) are our ground's job, so
# they go clear: only the wreckage and its dark ground are the mountain
ground=cv2.GaussianBlur(np.clip((92-L)/10,0,1).astype(np.float32),(0,0),3)
alpha=alpha*np.clip(np.maximum(solid,ground),0,1)
x0,y0,w,h=cv2.boundingRect(corners.astype(np.int32)); x0=max(0,x0-FADE); y0-=FADE; w+=2*FADE; h+=2*FADE; w=min(w,W-x0)
rgba=np.dstack([I,alpha*255]).astype(np.uint8)[y0:y0+h,x0:x0+w]
cv2.imwrite('/home/claude/wos-state-hub/tools/images/mountains/ruins-6x6.png',rgba)
print('picture',w,h,'footprint corners in it (bottom,right,top,left):',(corners[[2,1,0,3]]-[x0,y0]).round(1).tolist())
page=np.full(rgba.shape[:2]+(3,),(38,22,16),np.float32); a=rgba[...,3:]/255
cv2.imwrite('/tmp/send4/ruins mountain 6x6 on a dark page.png',(page*(1-a)+rgba[...,:3]*a).astype(np.uint8))
